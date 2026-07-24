import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage } from "@prisma/client";
import { dbStatusToFeStatus, dbRoleToFeRole } from "@/lib/quotation-utils";

function mapDbQuotationToFe(q: any) {
  const customerName = q.customer?.name || "N/A";
  const mobileNumber = q.customer?.phone || "N/A";
  const address = q.customer?.address || "";
  const city = q.customer?.city?.name || "Chennai";
  const fd = (q.formData as Record<string, any>) || {};

  const rawCat = String(q.category || "SOLAR_SYSTEM").toUpperCase();
  const feCategory = rawCat.includes("HEATER")
    ? "Solar Water Heater"
    : rawCat.includes("PUMP")
    ? "Solar Water Pump"
    : rawCat.includes("LIGHT")
    ? "Solar Street Light"
    : "Solar System";

  let feVariant = "—";
  if (feCategory === "Solar System" && q.variant && q.variant !== "N/A" && q.variant !== "—") {
    const rawVar = String(q.variant).toUpperCase();
    if (rawVar.includes("OFF")) feVariant = "Off Grid";
    else if (rawVar.includes("HYBRID")) feVariant = "Hybrid";
    else feVariant = "On Grid";
  }

  const feVersion = q.version ? `V${q.version}` : "V1";

  return {
    id: q.id,
    quotationNumber: q.quotationNumber,
    customerName,
    mobileNumber,
    address,
    city,
    ebNumber: fd.ebNumber || "",
    gstNumber: fd.gstNumber || "",
    quotationDate: q.issuedAt ? q.issuedAt.toISOString().split("T")[0] : q.createdAt.toISOString().split("T")[0],
    projectType: fd.projectType || "Residential",
    subsidyScheme: fd.subsidyScheme || "",
    category: feCategory,
    variant: feVariant,
    version: feVersion,
    systemSizeKw: Number(fd.systemKw || 0),
    panelBrand: fd.panelBrand || "",
    panelWattage: fd.panelWattage || 0,
    panelQuantity: fd.panelQuantity || 0,
    inverterBrand: fd.inverterBrand || "",
    inverterModel: fd.inverterModel || "",
    structureType: fd.structureType || "",
    batteryIncluded: fd.batteryIncluded,
    ratePerKw: Number(fd.ratePerKw || 0),
    discount: Number(q.discount || 0),
    gst: Number(q.gst || 0),
    totalAmount: Number(q.finalAmount || 0),
    paymentTerms: fd.paymentTerms || "",
    validity: fd.validity || "",
    annualGeneration: Number(fd.annualGeneration || 0),
    monthlySavings: Number(fd.monthlySavings || 0),
    paybackPeriod: Number(fd.paybackPeriod || 0),
    plantLife: fd.plantLifeYears || 0,
    notes: q.notes || "",
    internalRemarks: q.internalRemarks || "",
    template: q.templateId ? "Uploaded Template" : "Standard Template",
    createdBy: q.createdBy?.name || "System",
    createdRole: q.createdBy ? dbRoleToFeRole(q.createdBy.role) : "System",
    createdDate: q.createdAt.toISOString().split("T")[0],
    status: dbStatusToFeStatus(q.status),
    documentStatus: q.documentStatus || "NOT_GENERATED",
    approvedBy: q.approvedBy?.name || "",
    approvedDate: q.approvedAt ? q.approvedAt.toISOString().split("T")[0] : "",
    approvalNotes: q.approvalNotes || "",
  };
}

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const { id } = await props.params;

    const source = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: { customer: true },
    });

    if (!source) {
      return NextResponse.json({ error: "Quotation to duplicate not found." }, { status: 404 });
    }

    let attempts = 0;
    const maxAttempts = 5;
    let result = null;

    while (attempts < maxAttempts) {
      try {
        result = await prisma.$transaction(async (tx) => {
          const currentYear = new Date().getFullYear();
          const prefix = `Q-${currentYear}-`;

          const latest = await tx.quotation.findFirst({
            where: {
              quotationNumber: { startsWith: prefix },
            },
            orderBy: { quotationNumber: "desc" },
          });

          let nextNumberStr = "001";
          if (latest) {
            const parts = latest.quotationNumber.split("-");
            const lastNum = parseInt(parts[2], 10);
            if (!isNaN(lastNum)) {
              nextNumberStr = String(lastNum + 1).padStart(3, "0");
            }
          }
          const quotationNumber = `${prefix}${nextNumberStr}`;

          const duplicateCheck = await tx.quotation.findFirst({
            where: { quotationNumber },
          });
          if (duplicateCheck) {
            throw new Error("Duplicate number found");
          }

          const fd = (source.formData as Record<string, any>) || {};

          const duplicated = await tx.quotation.create({
            data: {
              quotationNumber,
              category: source.category,
              variant: source.variant,
              version: 1,
              isLatestVersion: true,
              amount: source.amount,
              discount: source.discount,
              gst: source.gst,
              finalAmount: source.finalAmount,
              status: "DRAFT",
              notes: source.notes ? `Duplicated from ${source.quotationNumber}. ${source.notes}` : `Duplicated from ${source.quotationNumber}.`,
              internalRemarks: source.internalRemarks,
              createdById: user.id,
              issuedAt: new Date(),
              customerId: source.customerId,
              formData: {
                ...fd,
                duplicatedFrom: source.quotationNumber,
              },
            },
            include: {
              customer: { include: { city: true } },
              createdBy: { select: { name: true, role: true } },
            },
          });

          // Log timeline history
          await tx.quotationApprovalHistory.create({
            data: {
              quotationId: duplicated.id,
              performedById: user.id,
              action: "Duplicated",
              remarks: `Quotation duplicated from source ${source.quotationNumber}`,
            },
          });

          // Log activity audit
          await tx.activityLog.create({
            data: {
              userId: user.id,
              entityType: "Quotation",
              entityId: duplicated.id,
              action: "CREATE",
              metadata: {
                quotationNumber: duplicated.quotationNumber,
                duplicatedFrom: source.quotationNumber,
              },
            },
          });

          // Customer pipeline stage
          await tx.customer.update({
            where: { id: source.customerId },
            data: { currentStage: PipelineStage.QUOTATION_DRAFTED },
          });

          return duplicated;
        });

        break;
      } catch (err: any) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw new Error("Could not generate unique quotation number for duplication: " + err.message);
        }
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 + 20));
      }
    }

    return NextResponse.json(mapDbQuotationToFe(result));
  } catch (error: any) {
    console.error("❌ Error duplicating quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to duplicate quotation." },
      { status: 500 }
    );
  }
}
