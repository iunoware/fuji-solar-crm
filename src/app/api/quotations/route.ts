import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage } from "@prisma/client";
import { dbStatusToFeStatus, feStatusToDbStatus, dbRoleToFeRole } from "@/lib/quotation-utils";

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
    priority: fd.priority || "Medium",
    status: dbStatusToFeStatus(q.status),
    documentStatus: q.documentStatus || "NOT_GENERATED",
    approvedBy: q.approvedBy?.name || "",
    approvedDate: q.approvedAt ? q.approvedAt.toISOString().split("T")[0] : "",
    approvalNotes: q.approvalNotes || "",
    comments: [],
    history: [],
  };
}

export async function GET(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    // Database Validation & Cleanup for existing invalid records (Issue 1 & Issue 2)
    try {
      await prisma.quotation.updateMany({
        where: {
          category: { not: "SOLAR_SYSTEM" },
          variant: { not: null },
        },
        data: { variant: null },
      });
      await prisma.quotation.updateMany({
        where: {
          OR: [{ version: 0 }, { version: null as any }],
        },
        data: { version: 1 },
      });
    } catch (_dbErr) {}
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";
    const createdByFilter = searchParams.get("createdBy") || "";
    const sortBy = searchParams.get("sortBy") || "newest";

    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const skip = (page - 1) * limit;

    const where: any = {
      isLatestVersion: true,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { quotationNumber: { contains: search, mode: "insensitive" } },
        { customer: { name: { contains: search, mode: "insensitive" } } },
        { customer: { phone: { contains: search, mode: "insensitive" } } },
        { createdBy: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    if (status && status !== "all") {
      where.status = feStatusToDbStatus(status);
    }

    if (startDate || endDate) {
      where.issuedAt = {};
      if (startDate) {
        where.issuedAt.gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
      }
      if (endDate) {
        where.issuedAt.lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
      }
    }

    if (createdByFilter) {
      where.createdById = createdByFilter;
    }

    const orderBy: any = {};
    if (sortBy === "oldest") {
      orderBy.createdAt = "asc";
    } else {
      orderBy.createdAt = "desc";
    }

    const [total, pendingCount, approvedCount, sentCount, items] = await Promise.all([
      prisma.quotation.count({ where }),
      prisma.quotation.count({ where: { isLatestVersion: true, deletedAt: null, status: "PENDING_APPROVAL" } }),
      prisma.quotation.count({ where: { isLatestVersion: true, deletedAt: null, status: "APPROVED" } }),
      prisma.quotation.count({ where: { isLatestVersion: true, deletedAt: null, status: "SENT" } }),
      prisma.quotation.findMany({
        where,
        include: {
          customer: { include: { city: true } },
          createdBy: { select: { name: true, role: true } },
          approvedBy: { select: { name: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    const formattedItems = items.map(mapDbQuotationToFe);
    return NextResponse.json({
      total,
      pendingCount,
      approvedCount,
      sentCount,
      page,
      limit,
      items: formattedItems,
      quotations: formattedItems,
    });
  } catch (error: any) {
    console.error("❌ Error loading quotations list:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load quotations list" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const body = await request.json();

    const {
      customerId,
      customerName,
      mobileNumber,
      systemSizeKw,
      ratePerKw,
      subtotal,
      discount,
      gst,
      additionalCharges,
      grandTotal,
      category,
      variant,
      templateId,
    } = body;

    // 1. Validation
    if (!customerId) {
      return NextResponse.json({ error: "Customer is required" }, { status: 400 });
    }

    let selectedTemplateId = templateId;
    if (!selectedTemplateId) {
      // Find active default template for category
      const defaultTpl = await prisma.quotationTemplate.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      });
      if (!defaultTpl) {
        return NextResponse.json({ error: "No active DOCX template found. Please upload a template in Template Management before creating a quotation." }, { status: 400 });
      }
      selectedTemplateId = defaultTpl.id;
    }

    const categoryStr = category || "Solar System";
    const systemKw = Number(systemSizeKw || 0);
    const rate = Number(ratePerKw || 0);
    
    if (categoryStr === "Solar System" && (!subtotal || subtotal <= 0)) {
      if (isNaN(systemKw) || systemKw <= 0) {
        return NextResponse.json({ error: "System size (KW) must be a positive number" }, { status: 400 });
      }
    }

    const disc = Number(discount || 0);
    if (isNaN(disc) || disc < 0) {
      return NextResponse.json({ error: "Discount must be a non-negative number" }, { status: 400 });
    }

    const gstRate = Number(gst || 0);
    if (isNaN(gstRate) || gstRate < 0) {
      return NextResponse.json({ error: "GST must be a non-negative number" }, { status: 400 });
    }

    // 2. Validate Customer Exists
    let customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
      },
    });

    // If customer ID is a temp ID (e.g. from frontend quick register), attempt matching by phone or name
    if (!customer) {
      if (mobileNumber) {
        customer = await prisma.customer.findFirst({
          where: { phone: mobileNumber.trim() },
        });
      }
    }

    if (!customer) {
      return NextResponse.json({ error: "Customer not found. Please register the customer as a lead first." }, { status: 400 });
    }

    // 4. Concurrency-safe unique quotation number generation with retry loop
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
              quotationNumber: {
                startsWith: prefix,
              },
            },
            orderBy: {
              quotationNumber: "desc",
            },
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

          // Extra double-check inside transaction
          const duplicateCheck = await tx.quotation.findFirst({
            where: { quotationNumber },
          });
          if (duplicateCheck) {
            throw new Error("Duplicate number found");
          }

          const baseSubtotal = subtotal !== undefined ? Number(subtotal) : (body.amount !== undefined ? Number(body.amount) : (systemKw * rate));
          const extraCharges = Number(additionalCharges || 0);

          const calculatedFinal = Math.round(
            Math.max(0, baseSubtotal - disc) * (1 + gstRate / 100) + extraCharges
          );

          const finalAmount = (grandTotal !== undefined && grandTotal > 0) 
            ? Number(grandTotal) 
            : (body.finalAmount !== undefined ? Number(body.finalAmount) : calculatedFinal);

          // Map Category Enum
          let dbCategory: any = "SOLAR_SYSTEM";
          const catUpper = String(categoryStr).toUpperCase();
          if (catUpper.includes("HEATER")) dbCategory = "SOLAR_WATER_HEATER";
          else if (catUpper.includes("PUMP")) dbCategory = "SOLAR_WATER_PUMP";
          else if (catUpper.includes("LIGHT")) dbCategory = "SOLAR_STREET_LIGHT";

          // Map Variant Enum (Strictly NULL for non-SOLAR_SYSTEM categories)
          let dbVariant: any = null;
          if (dbCategory === "SOLAR_SYSTEM") {
            if (variant && variant !== "N/A" && variant !== "—") {
              const vUpper = String(variant).toUpperCase();
              if (vUpper.includes("OFF")) dbVariant = "OFFGRID";
              else if (vUpper.includes("HYBRID")) dbVariant = "HYBRID";
              else dbVariant = "ONGRID";
            } else {
              dbVariant = "ONGRID";
            }
          }

          // ── PART 6: Automatic Template Resolution ─────────────────────────
          let resolvedTemplateId = body.templateId || null;
          if (!resolvedTemplateId) {
            const activeTpl = await tx.quotationTemplate.findFirst({
              where: {
                category: dbCategory,
                variant: dbVariant ?? undefined,
                isActive: true,
              },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = activeTpl?.id || null;
          }

          if (!resolvedTemplateId) {
            const fallbackTpl = await tx.quotationTemplate.findFirst({
              where: { category: dbCategory, isActive: true },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = fallbackTpl?.id || null;
          }

          if (!resolvedTemplateId) {
            const anyActive = await tx.quotationTemplate.findFirst({
              where: { isActive: true },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = anyActive?.id || null;
          }

          const isSuper = user.role === "SUPER_ADMIN";
          const requestedStatus = body.status ? feStatusToDbStatus(body.status) : "DRAFT";
          const statusValue = isSuper ? (requestedStatus === "DRAFT" ? "DRAFT" : "APPROVED") : requestedStatus;
          const approvedById = statusValue === "APPROVED" ? user.id : null;
          const approvedAt = statusValue === "APPROVED" ? new Date() : null;
          const isLocked = statusValue === "APPROVED";
          const lockedAt = statusValue === "APPROVED" ? new Date() : null;

          const newQuo = await tx.quotation.create({
            data: {
              quotationNumber,
              category: dbCategory,
              variant: dbVariant,
              templateId: resolvedTemplateId,
              version: 1,
              isLatestVersion: true,
              amount: baseSubtotal,
              discount: disc,
              gst: gstRate,
              finalAmount,
              status: statusValue,
              notes: body.notes || null,
              internalRemarks: body.internalRemarks || null,
              createdById: user.id,
              issuedAt: body.quotationDate ? new Date(body.quotationDate) : new Date(),
              approvedById,
              approvedAt,
              isLocked,
              lockedAt,
              customerId: customer.id,
              formData: {
                ...body,
                systemKw,
                ratePerKw: rate,
                subtotal: baseSubtotal,
                additionalCharges: extraCharges,
                grandTotal: finalAmount,
              },
            },
            include: {
              customer: { include: { city: true } },
              createdBy: { select: { name: true, role: true } },
              approvedBy: { select: { name: true } },
            },
          });

          // History log
          await tx.quotationApprovalHistory.create({
            data: {
              quotationId: newQuo.id,
              performedById: user.id,
              action: "Quotation Created",
              remarks: statusValue === "APPROVED" ? "Initial quotation created and released internally." : "Initial quotation draft created.",
            },
          });

          // ActivityLog audit
          await tx.activityLog.create({
            data: {
              userId: user.id,
              entityType: "Quotation",
              entityId: newQuo.id,
              action: "CREATE",
              metadata: { quotationNumber: newQuo.quotationNumber },
            },
          });

          // ── PART 9 & 10: Pipeline Stage Transition ───────────────────────
          // Internal Admin Approval DOES NOT move pipeline to QUOTATION_APPROVED.
          // Pipeline stage remains QUOTATION_DRAFTED until customer acceptance.
          const targetCustomerStage = PipelineStage.QUOTATION_DRAFTED;
          await tx.customer.update({
            where: { id: customer.id },
            data: { currentStage: targetCustomerStage },
          });

          await tx.pipelineHistory.create({
            data: {
              customerId: customer.id,
              fromStage: customer.currentStage,
              toStage: targetCustomerStage,
              changedById: user.id,
              note: `Quotation ${quotationNumber} created.`,
            },
          });

          return newQuo;
        });

        break;
      } catch (err: any) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw new Error("Could not generate a unique quotation number. Please try submitting again: " + err.message);
        }
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 + 20));
      }
    }

    return NextResponse.json(mapDbQuotationToFe(result));
  } catch (error: any) {
    console.error("❌ Error creating quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create quotation" },
      { status: 500 }
    );
  }
}
