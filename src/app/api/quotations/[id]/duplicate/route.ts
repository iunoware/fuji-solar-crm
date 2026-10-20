/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage } from "@prisma/client";
import { dbStatusToFeStatus, dbRoleToFeRole, formatQuotationDate } from "@/lib/quotation-utils";
import { generateNextQuotationNumber } from "@/lib/quotation-number";

function mapDbQuotationToFe(q: any) {
  const hasSnapshot = Boolean(
    q.customerName ||
      q.customerPhone ||
      (q.customerEmail !== undefined && q.customerEmail !== null) ||
      q.customerAddress ||
      q.customerCity,
  );
  const customerName =
    q.customerName || (hasSnapshot ? "" : q.customer?.name) || "N/A";
  const mobileNumber =
    q.customerPhone || (hasSnapshot ? "" : q.customer?.phone) || "N/A";
  const email =
    (q.customerEmail !== undefined && q.customerEmail !== null
      ? q.customerEmail
      : (hasSnapshot ? "" : q.customer?.email)) || "";
  const address =
    q.customerAddress ||
    q.installationAddress ||
    (hasSnapshot ? "" : q.customer?.address) ||
    "";
  const city =
    q.customerCity || (hasSnapshot ? "" : q.customer?.city?.name) || "";

  const sol = q.solarSystemQuotation || {};
  const wp = q.waterPumpQuotation || {};
  const wh = q.waterHeaterQuotation || {};
  const sl = q.streetLightQuotation || {};

  const rawCat = String(q.category || "SOLAR_SYSTEM").toUpperCase();
  const feCategory = rawCat.includes("HEATER")
    ? "Solar Water Heater"
    : rawCat.includes("PUMP")
      ? "Solar Water Pump"
      : rawCat.includes("LIGHT")
        ? "Solar Street Light"
        : "Solar System";

  let feVariant = "—";
  if (
    feCategory === "Solar System" &&
    q.variant &&
    q.variant !== "N/A" &&
    q.variant !== "—"
  ) {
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
    ebNumber: sol.ebNumber || "",
    gstNumber: q.gstNumber || q.customer?.gstNumber || "",
    quotationDate: formatQuotationDate(q.issuedAt || q.createdAt),
    projectType: sol.projectType || "Residential",
    subsidyScheme: sol.subsidyScheme || "",
    category: feCategory,
    variant: feVariant,
    version: feVersion,
    systemSizeKw: sol.systemCapacity
      ? Number(sol.systemCapacity)
      : Number(sol.systemSize || 0),
    panelBrand: sol.moduleTechnology || "",
    panelWattage: 0,
    panelQuantity: 0,
    inverterBrand: "",
    inverterModel: "",
    structureType: sol.mountingStructureTechnology || "",
    batteryIncluded: sol.batteryMake || sol.batteryQuantity ? true : false,
    ratePerKw: sol.ratePerKw ? Number(sol.ratePerKw) : 0,
    discount: Number(q.discount || 0),
    gst: Number(q.gst || 0),
    totalAmount: Number(q.finalAmount || 0),
    paymentTerms: wp.paymentTerms || wh.paymentTerms || sl.paymentTerms || "",
    validity: q.offerValidity || sol.offerValidity || wh.offerValidity || sl.offerValidity || "30 Days",
    annualGeneration: sol.forecastedSolarGeneration
      ? Number(sol.forecastedSolarGeneration)
      : 0,
    dailyGenerationPerKw: sol.dailyGenerationPerKw
      ? Number(sol.dailyGenerationPerKw)
      : null,
    monthlySavings:
      sol.ebBillBeforeSolar && sol.ebBillAfterSolar && !isNaN(Number(sol.ebBillAfterSolar))
        ? Number(sol.ebBillBeforeSolar) - Number(sol.ebBillAfterSolar)
        : 0,
    paybackPeriod: sol.forecastedPaybackMonths
      ? Number(sol.forecastedPaybackMonths)
      : 0,
    plantLife: sol.plantLife ? Number(sol.plantLife) : null,
    notes: q.notes || "",
    internalRemarks: q.internalRemarks || "",
    template: q.templateId ? "Uploaded Template" : "Standard Template",
    createdBy: q.createdBy?.name || "System",
    createdRole: q.createdBy ? dbRoleToFeRole(q.createdBy.role) : "System",
    createdDate: formatQuotationDate(q.createdAt),
    createdAt: q.createdAt ? q.createdAt.toISOString() : "",
    lastUpdated: q.updatedAt ? q.updatedAt.toISOString() : (q.createdAt ? q.createdAt.toISOString() : ""),
    updatedAt: q.updatedAt ? q.updatedAt.toISOString() : (q.createdAt ? q.createdAt.toISOString() : ""),
    status: dbStatusToFeStatus(q.status),
    documentStatus: q.documentStatus || "NOT_GENERATED",
    approvedBy: q.approvedBy?.name || "",
    approvedDate: formatQuotationDate(q.approvedAt),
    approvalNotes: q.approvalNotes || "",

    // Relational Specification Objects
    solarSystemQuotation: q.solarSystemQuotation || null,
    waterPumpQuotation: q.waterPumpQuotation || null,
    waterHeaterQuotation: q.waterHeaterQuotation || null,
    streetLightQuotation: q.streetLightQuotation || null,

    // Dynamic Components & Timelines
    components: q.components || [],
    timelines: q.timelines || [],
  };
}

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const source = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: {
        customer: true,
        solarSystemQuotation: true,
        waterPumpQuotation: true,
        waterHeaterQuotation: true,
        streetLightQuotation: true,
        components: { orderBy: { displayOrder: "asc" } },
        timelines: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!source) {
      return NextResponse.json(
        { error: "Quotation to duplicate not found." },
        { status: 404 },
      );
    }

    let attempts = 0;
    const maxAttempts = 5;
    let result = null;

    while (attempts < maxAttempts) {
      try {
        result = await prisma.$transaction(async (tx) => {
          const isRevision =
            source.status === "REJECTED" ||
            source.status === "CHANGES_REQUESTED";

          let quotationNumber = "";
          let nextVersion = 1;

          if (isRevision) {
            quotationNumber = source.quotationNumber;
            const maxVerQuo = await tx.quotation.findFirst({
              where: { quotationNumber: source.quotationNumber },
              orderBy: { version: "desc" },
              select: { version: true },
            });
            nextVersion = ((maxVerQuo?.version ?? source.version) || 1) + 1;

            await tx.quotation.updateMany({
              where: { quotationNumber: source.quotationNumber },
              data: { isLatestVersion: false },
            });
          } else {
            quotationNumber = await generateNextQuotationNumber(tx);
            nextVersion = 1;
          }

          const sol = source.solarSystemQuotation;
          const wp = source.waterPumpQuotation;
          const wh = source.waterHeaterQuotation;
          const sl = source.streetLightQuotation;

          const duplicated = await tx.quotation.create({
            data: {
              quotationNumber,
              category: source.category,
              variant: source.variant,
              templateId: source.templateId,
              version: nextVersion,
              parentQuotationId: source.id,
              isLatestVersion: true,
              amount: source.amount,
              discount: source.discount,
              gst: source.gst,
              finalAmount: source.finalAmount,
              status: "DRAFT",
              notes: source.notes
                ? `${isRevision ? "Revision" : "Duplicated"} from ${source.quotationNumber}. ${source.notes}`
                : `${isRevision ? "Revision" : "Duplicated"} from ${source.quotationNumber}.`,
              internalRemarks: source.internalRemarks,
              documentsNeeded: source.documentsNeeded,
              createdById: user.id,
              issuedAt: new Date(),
              customerId: source.customerId,

              // Duplicate Product Specifications
              ...(sol && {
                solarSystemQuotation: {
                  create: {
                    systemCapacity: sol.systemCapacity,
                    subsidyScheme: sol.subsidyScheme,
                    serialNumber: sol.serialNumber,
                    submittedTo: sol.submittedTo,
                    address: sol.address,
                    contactNumber: sol.contactNumber,
                    ebNumber: sol.ebNumber,
                    tariff: sol.tariff,
                    plantCapacity: sol.plantCapacity,
                    moduleTechnology: sol.moduleTechnology,
                    mountingStructureTechnology:
                      sol.mountingStructureTechnology,
                    projectType: sol.projectType,
                    requiredSpace: sol.requiredSpace,
                    schemeType: sol.schemeType,
                    reference: sol.reference,
                    forecastedSolarGeneration: sol.forecastedSolarGeneration,
                    dailyGenerationPerKw: sol.dailyGenerationPerKw ?? 5,
                    energyRatePerAnnum: sol.energyRatePerAnnum,
                    forecastedPaybackMonths: sol.forecastedPaybackMonths,
                    ebBillBeforeSolar: sol.ebBillBeforeSolar,
                    ebBillAfterSolar: sol.ebBillAfterSolar,
                    governmentApproval: sol.governmentApproval,
                    civilWork: sol.civilWork,
                    includingCivilWork: sol.includingCivilWork,
                    nos: sol.nos,
                    systemSize: sol.systemSize,
                    quantity: sol.quantity,
                    ratePerKw: sol.ratePerKw,
                    gst: sol.gst,
                    additionalCharges: sol.additionalCharges,
                    totalAmount: sol.totalAmount,
                    subsidyAmount: sol.subsidyAmount,
                    offerValidity: sol.offerValidity,
                    moduleProductWarranty: sol.moduleProductWarranty,
                    modulePerformanceWarranty: sol.modulePerformanceWarranty,
                    inverterWarranty: sol.inverterWarranty,
                    preparedBy: user.name,
                    batteryMake: sol.batteryMake,
                    batteryDescription: sol.batteryDescription,
                    batteryQuantity: sol.batteryQuantity,
                    acCableScope: sol.acCableScope,
                    govtApprovalScope: sol.govtApprovalScope,
                    civilWorkScope: sol.civilWorkScope,
                    wifiScope: sol.wifiScope,
                    unloadingScope: sol.unloadingScope,
                    ebSanctionLeft: sol.ebSanctionLeft,
                    ebSanctionRight: sol.ebSanctionRight,
                    bankLoan: sol.bankLoan,
                  },
                },
              }),

              ...(wp && {
                waterPumpQuotation: {
                  create: {
                    submittedTo: wp.submittedTo,
                    address: wp.address,
                    contactNumber: wp.contactNumber,
                    preparedBy: user.name,
                    pumpCapacity: wp.pumpCapacity,
                    pumpHead: wp.pumpHead,
                    pumpType: wp.pumpType,
                    phaseConnection: wp.phaseConnection,
                    headInMeters: wp.headInMeters,
                    dischargeLpd: wp.dischargeLpd,
                    motorRatingHp: wp.motorRatingHp,
                    panelWattage: wp.panelWattage,
                    panelQuantity: wp.panelQuantity,
                    pumpQuantity: wp.pumpQuantity,
                    pvModuleCapacity: wp.pvModuleCapacity,
                    controllerType: wp.controllerType,
                    annexureText: wp.annexureText,
                    unitConsists: wp.unitConsists,
                    giStructureHeight: wp.giStructureHeight,
                    giStructureSets: wp.giStructureSets,
                    civilScope: wp.civilScope,
                    plumbingScope: wp.plumbingScope,
                    paymentTerms: wp.paymentTerms,
                    warranty: wp.warranty,
                    timeRequired: wp.timeRequired,
                    spaceRequired: wp.spaceRequired,
                  },
                },
              }),

              ...(wh && {
                waterHeaterQuotation: {
                  create: {
                    submittedTo: wh.submittedTo,
                    address: wh.address,
                    contactNumber: wh.contactNumber,
                    preparedBy: user.name,
                    capacityLpd: wh.capacityLpd,
                    collectorType: wh.collectorType,
                    innerTankMaterial: wh.innerTankMaterial,
                    outerTankMaterial: wh.outerTankMaterial,
                    insulation: wh.insulation,
                    standFrame: wh.standFrame,
                    backupHeater: wh.backupHeater,
                    systemCost: wh.systemCost,
                    gst: wh.gst,
                    installationCharges: wh.installationCharges,
                    totalAmount: wh.totalAmount,
                    offerValidity: wh.offerValidity,
                    heatingCoil: wh.heatingCoil,
                    heatingCoilKw: wh.heatingCoilKw,
                    paymentTerms: wh.paymentTerms,
                    deliveryTerms: wh.deliveryTerms,
                    warranty: wh.waterHeaterWarranty || wh.warranty,
                    spaceOccupied: wh.spaceOccupied,
                    transportationCharge: wh.transportationCharge,
                    installationCharge:
                      wh.installationCharge ||
                      (wh.installationCharges != null
                        ? wh.installationCharges.toString()
                        : null),
                    packingAndForwardingCharge: wh.packingAndForwardingCharge,
                    liftingAndSiteHandlingLaborCharges: wh.liftingAndSiteHandlingLaborCharges,
                    necessaryPlumingWorks: wh.necessaryPlumingWorks,
                    waterHeaterWarranty: wh.waterHeaterWarranty || wh.warranty,
                  },
                },
              }),

              ...(sl && {
                streetLightQuotation: {
                  create: {
                    submittedTo: sl.submittedTo,
                    address: sl.address,
                    contactNumber: sl.contactNumber,
                    preparedBy: user.name,
                    unitPrice: sl.unitPrice,
                    quantity: sl.quantity,
                    gst: sl.gst,
                    totalAmount: sl.totalAmount,
                    offerValidity: sl.offerValidity,
                    lumens: sl.lumens,
                    wattage: sl.wattage,
                    pvPanelWattage: sl.pvPanelWattage,
                    pvPanelType: (sl as any).pvPanelType || "Mono",
                    poleHeight: sl.poleHeight,
                    autonomyDays: sl.autonomyDays,
                    luminaireType: sl.luminaireType,
                    paymentTerms: sl.paymentTerms,
                    warranty: sl.warranty,
                    batterySpecs: sl.batterySpecs,
                    batteryLife: sl.batteryLife,
                    ledLife: sl.ledLife,
                    transportAndInstallation: sl.transportAndInstallation,
                  },
                },
              }),

              // Duplicate components
              ...(source.components.length > 0 && {
                components: {
                  create: source.components.map((c) => ({
                    componentName: c.componentName,
                    make: c.make,
                    description: c.description,
                    quantity: c.quantity,
                    displayOrder: c.displayOrder,
                  })),
                },
              }),

              // Duplicate timelines
              ...(source.timelines.length > 0 && {
                timelines: {
                  create: source.timelines.map((t) => ({
                    stageName: t.stageName,
                    durationDays: t.durationDays,
                    displayOrder: t.displayOrder,
                  })),
                },
              }),
            },
            include: {
              customer: { include: { city: true } },
              createdBy: { select: { name: true, role: true } },
              solarSystemQuotation: true,
              waterPumpQuotation: true,
              waterHeaterQuotation: true,
              streetLightQuotation: true,
              components: { orderBy: { displayOrder: "asc" } },
              timelines: { orderBy: { displayOrder: "asc" } },
            },
          });

          // Log timeline history
          await tx.quotationApprovalHistory.create({
            data: {
              quotationId: duplicated.id,
              performedById: user.id,
              action: isRevision ? "Revision Created" : "Duplicated",
              remarks: isRevision
                ? `Revision (V${nextVersion}) created from rejected quotation ${source.quotationNumber}`
                : `Quotation duplicated from source ${source.quotationNumber}`,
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
          throw new Error(
            "Could not generate unique quotation number for duplication: " +
              err.message,
          );
        }
        await new Promise((resolve) =>
          setTimeout(resolve, Math.random() * 50 + 20),
        );
      }
    }

    return NextResponse.json(mapDbQuotationToFe(result));
  } catch (error: any) {
    console.error("❌ Error duplicating quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to duplicate quotation" },
      { status: 500 },
    );
  }
}
