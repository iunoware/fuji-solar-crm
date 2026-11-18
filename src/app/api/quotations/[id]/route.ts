/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage, QuotationStatus } from "@prisma/client";
import {
  dbStatusToFeStatus,
  feStatusToDbStatus,
  dbRoleToFeRole,
  formatQuotationDate,
  parseQuotationDateInput,
} from "@/lib/quotation-utils";
import { CommercialCalculationService } from "@/lib/commercial-engine";
import { ensureProjectForApprovedQuotation } from "@/lib/project-service";

function mapDbQuotationToFe(q: any) {
  // Historical Customer Snapshot (Primary Single Source of Truth)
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
      : hasSnapshot
        ? ""
        : q.customer?.email) || "";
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

  // Extract component specs
  const comps = q.components || [];
  const panelComp = comps.find(
    (c: any) =>
      (c.componentName || "").toLowerCase().includes("panel") ||
      (c.componentName || "").toLowerCase().includes("pv"),
  );
  const inverterComp = comps.find((c: any) =>
    (c.componentName || "").toLowerCase().includes("inverter"),
  );

  const panelBrand = sol.moduleTechnology || panelComp?.make || "";
  const panelWattage = panelComp?.description
    ? parseInt(String(panelComp.description).replace(/\D/g, ""), 10) || 0
    : 0;
  const panelQuantity = panelComp?.quantity
    ? parseInt(String(panelComp.quantity).replace(/\D/g, ""), 10) || 0
    : 0;
  const inverterBrand = inverterComp?.make || "";
  const inverterModel = inverterComp?.description || "";

  return {
    id: q.id,
    customerId: q.customerId || q.customer?.id || "",
    quotationNumber: q.quotationNumber,
    customerName,
    mobileNumber,
    email,
    address,
    city,
    leadSource: q.customer?.source || "",
    channelPartner: q.customer?.channelPartner?.name || "",
    customerType:
      q.customerType === "COMMERCIAL" ||
      String(q.customerType).toUpperCase() === "COMMERCIAL"
        ? "Commercial"
        : "Residential",
    companyName: q.companyName || q.customer?.companyName || "",
    gstNumber: q.gstNumber || q.customer?.gstNumber || "",
    contactPersonName:
      q.contactPersonName || q.customer?.contactPersonName || "",
    ebNumber: sol.ebNumber || "",
    quotationDate: formatQuotationDate(q.issuedAt || q.createdAt),
    projectType: sol.projectType || "Residential",
    subsidyScheme: q.applySubsidy
      ? q.subsidyScheme || sol.subsidyScheme || ""
      : "",
    category: feCategory,
    variant: feVariant,
    version: feVersion,
    systemSizeKw: sol.systemCapacity
      ? Number(sol.systemCapacity)
      : Number(sol.systemSize || 0),
    panelBrand,
    panelWattage:
      feCategory === "Solar Water Pump" &&
      wp.panelWattage !== undefined &&
      wp.panelWattage !== null
        ? Number(wp.panelWattage)
        : panelWattage || (sol.panelWattage ? Number(sol.panelWattage) : 0),
    panelQuantity:
      feCategory === "Solar Water Pump" &&
      wp.panelQuantity !== undefined &&
      wp.panelQuantity !== null
        ? Number(wp.panelQuantity)
        : panelQuantity || (sol.panelQuantity ? Number(sol.panelQuantity) : 0),
    inverterBrand,
    inverterModel,
    structureType: sol.mountingStructureTechnology || "",
    batteryIncluded: sol.batteryMake || sol.batteryQuantity ? true : false,
    batteryMake: sol.batteryMake || "",
    batteryDescription: sol.batteryDescription || "",
    batteryQuantity: sol.batteryQuantity || null,

    // Additional Technical Specs
    tariff: sol.tariff || "",
    plantCapacity: sol.plantCapacity || "",
    requiredSpace:
      sol.requiredSpace || wp.spaceRequired || wh.spaceRequired || "",
    schemeType: sol.schemeType || "",
    reference: sol.reference || "",
    serialNumber: sol.serialNumber || "",
    governmentApproval: sol.governmentApproval || "",
    civilWork: sol.civilWork || "",
    includingCivilWork: sol.includingCivilWork || "Yes",
    nos: sol.nos || String(q.quantity || 1).padStart(2, "0"),
    dailyGenerationPerKw: sol.dailyGenerationPerKw
      ? Number(sol.dailyGenerationPerKw)
      : null,
    energyRatePerAnnum: sol.energyRatePerAnnum
      ? Number(sol.energyRatePerAnnum)
      : null,
    ebBillBeforeSolar: sol.ebBillBeforeSolar
      ? Number(sol.ebBillBeforeSolar)
      : null,
    ebBillAfterSolar:
      sol.ebBillAfterSolar !== undefined && sol.ebBillAfterSolar !== null
        ? String(sol.ebBillAfterSolar)
        : sol.monthlySavings
          ? String(sol.monthlySavings)
          : null,
    moduleProductWarranty: sol.moduleProductWarranty || "",
    modulePerformanceWarranty: sol.modulePerformanceWarranty || "",
    inverterWarranty: sol.inverterWarranty || "",
    sanctionedLoad: sol.sanctionedLoad ? Number(sol.sanctionedLoad) : null,
    sanctionedLoadUnit: sol.sanctionedLoadUnit || "kW",
    exportConfiguration: sol.exportConfiguration || "Net Metering",
    zeroExportDevice: sol.zeroExportDevice || "",
    ebSanctionUpgradeRequired: Boolean(sol.ebSanctionUpgradeRequired),
    currentEbSanctionedLoad: sol.currentEbSanctionedLoad
      ? Number(sol.currentEbSanctionedLoad)
      : null,
    requiredEbSanctionedLoad: sol.requiredEbSanctionedLoad
      ? Number(sol.requiredEbSanctionedLoad)
      : null,
    sanctionLoadUpgradeFee: sol.sanctionLoadUpgradeFee
      ? Number(sol.sanctionLoadUpgradeFee)
      : null,
    ebBillFrequency: sol.ebBillFrequency || "Monthly",
    ebSanctionNotes: sol.ebSanctionLeft || sol.ebSanctionRight || "",
    ebSanctionLeft: sol.ebSanctionLeft ?? "",
    ebSanctionRight: sol.ebSanctionRight ?? "",
    bankLoan: Boolean(sol.bankLoan),
    acCableScope: Boolean(sol.acCableScope),
    govtApprovalScope: Boolean(sol.govtApprovalScope),
    civilWorkScope: Boolean(sol.civilWorkScope),
    wifiScope: Boolean(sol.wifiScope),
    unloadingScope: Boolean(sol.unloadingScope),

    // Water Pump Specifications
    pumpCapacity: wp.pumpCapacity || "",
    pumpHead: wp.pumpHead || "",
    pumpType: wp.pumpType || "",
    headInMeters: wp.headInMeters ? Number(wp.headInMeters) : null,
    dischargeLpd: wp.dischargeLpd ? Number(wp.dischargeLpd) : null,
    motorRatingHp: wp.motorRatingHp ? Number(wp.motorRatingHp) : null,
    pumpQuantity: wp.pumpQuantity ? Number(wp.pumpQuantity) : 1,
    phaseConnection: wp.phaseConnection || "3 Phase",
    giStructureSets: wp.giStructureSets
      ? Number(wp.giStructureSets)
      : wp.giStructureHeight
        ? 4
        : null,
    pvModuleCapacity: wp.pvModuleCapacity || "",
    controllerType: wp.controllerType || "",
    plantCost: wp.plantCost ? Number(wp.plantCost) : Number(q.amount || 0),
    solarCameraCost: wp.solarCameraCost ? Number(wp.solarCameraCost) : 0,
    annexureText: wp.annexureText || "",
    unitConsists: wp.unitConsists || "",
    giStructureHeight: wp.giStructureHeight || "",
    civilScope: wp.civilScope || "",
    plumbingScope: wp.plumbingScope || "",
    pumpWarranty: wp.warranty || "",
    pumpMotor: wp.motorRatingHp ? `${wp.motorRatingHp} HP` : "",
    pipeDetails: wp.giStructureHeight || "",
    timeRequired: wp.timeRequired || "",
    spaceRequired:
      wp.spaceRequired || wh.spaceRequired || sol.requiredSpace || "",

    // Water Heater Specifications
    capacityLpd: wh.capacityLpd ? Number(wh.capacityLpd) : null,
    heaterCapacity: wh.capacityLpd ? `${wh.capacityLpd} LPD` : "",
    collectorType: wh.collectorType || "",
    innerTankMaterial: wh.innerTankMaterial || "",
    tankType: wh.innerTankMaterial || "",
    outerTankMaterial: wh.outerTankMaterial || "",
    outerFinishColor: wh.outerFinishColor || "",
    insulation: wh.insulation || "",
    standFrame: wh.standFrame || "",
    standMaterial: wh.standFrame || "",
    backupHeater: wh.backupHeater || "",
    heatingCoil: wh.heatingCoil || "",
    heatingCoilKw: wh.heatingCoilKw ? Number(wh.heatingCoilKw) : null,
    deliveryTerms: wh.deliveryTerms || "",
    spaceOccupied: wh.spaceOccupied || "",
    waterHeaterType: wh.waterHeaterType || "",
    tankTesting: wh.tankTesting || "",
    workingPressure: wh.workingPressure || "",
    numberOfTubes: wh.numberOfTubes || "",
    tubeDimensions: wh.tubeDimensions || "",
    tubeLength: wh.tubeLength || "",
    tubeType: wh.numberOfTubes
      ? `${wh.numberOfTubes} Tubes (${wh.tubeDimensions || "58/1800mm"})`
      : wh.collectorType || "",
    selectiveCoating: wh.selectiveCoating || "",
    glassTubeConstruction: wh.glassTubeConstruction || "",
    solarAbsorbance: wh.solarAbsorbance || "",
    solarEmittance: wh.solarEmittance || "",
    vacuumPressure: wh.vacuumPressure || "",
    ratedPressure: wh.ratedPressure || "",
    stagnationTemperature: wh.stagnationTemperature || "",
    tankDiameter: wh.tankDiameter || "",
    transportationCharge:
      wh.transportationCharge != null ? String(wh.transportationCharge) : "",
    installationCharge:
      wh.installationCharge != null
        ? String(wh.installationCharge)
        : wh.installationCharges != null
          ? String(wh.installationCharges)
          : "",
    packingAndForwardingCharge:
      wh.packingAndForwardingCharge != null
        ? String(wh.packingAndForwardingCharge)
        : "",
    liftingAndSiteHandlingLaborCharges:
      wh.liftingAndSiteHandlingLaborCharges != null
        ? String(wh.liftingAndSiteHandlingLaborCharges)
        : "",
    necessaryPlumingWorks: wh.necessaryPlumingWorks || "",
    waterHeaterWarranty: wh.waterHeaterWarranty || wh.warranty || "",
    heaterWarranty: wh.waterHeaterWarranty || wh.warranty || "",

    // Street Light Specifications
    lumens: sl.lumens ? Number(sl.lumens) : null,
    wattage: sl.wattage ? Number(sl.wattage) : null,
    pvPanelWattage: sl.pvPanelWattage ? Number(sl.pvPanelWattage) : null,
    pvPanelType: sl.pvPanelType || "",
    poleHeight: sl.poleHeight || "",
    lightPole: sl.poleHeight || "",
    autonomyDays: sl.autonomyDays ? Number(sl.autonomyDays) : null,
    lightBackup: sl.autonomyDays ? `${sl.autonomyDays} Days Autonomy` : "",
    luminaireType: sl.luminaireType || "",
    lightLedWattage: sl.wattage
      ? `${sl.wattage}W LED`
      : sl.lumens
        ? `${sl.lumens} Lumens`
        : "",
    batterySpecs: sl.batterySpecs || "",
    lightBattery: sl.batterySpecs || "",
    batteryLife: sl.batteryLife || "",
    ledLife: sl.ledLife || "",
    lightPanel: sl.pvPanelWattage
      ? `${sl.pvPanelWattage}W Panel (${sl.pvPanelType || "Solar"})`
      : "",
    transportAndInstallation: sl.transportAndInstallation || "",
    // streetLightWarranty: sl.warranty || "",
    streetLightWarranty: sl.warranty || "",
    lightModel: sl.lightModel || "",
    ledDescription: sl.ledDescription || "",
    solarPanelQty: sl.solarPanelQty ?? 1,
    batteryQty: sl.batteryQty ?? 1,
    ledQty: sl.ledQty ?? 1,
    poleQty: sl.poleQty ?? 1,

    // Common / Consolidated Warranty
    warranty:
      feCategory === "Solar Water Pump"
        ? wp.warranty || ""
        : feCategory === "Solar Water Heater"
          ? wh.waterHeaterWarranty || wh.warranty || ""
          : feCategory === "Solar Street Light"
            ? sl.warranty || ""
            : sol.modulePerformanceWarranty || sol.inverterWarranty || "",
    warrantySummary:
      feCategory === "Solar Water Pump"
        ? wp.warranty || "Standard Pump Warranty"
        : feCategory === "Solar Water Heater"
          ? wh.waterHeaterWarranty ||
            wh.warranty ||
            "Standard Water Heater Warranty"
          : feCategory === "Solar Street Light"
            ? sl.warranty || "Standard Street Light Warranty"
            : sol.inverterWarranty && sol.modulePerformanceWarranty
              ? `${sol.inverterWarranty} / ${sol.modulePerformanceWarranty}`
              : sol.inverterWarranty ||
                sol.modulePerformanceWarranty ||
                "Standard System Warranty",

    // Commercial Single Source of Truth DTO (Originating ONLY from Quotation)
    subtotal: Number(q.amount || 0),
    amount: Number(q.amount || 0),
    discount: Number(q.discount || 0),
    gst: Number(q.gst || 0),
    gstAmount: Number(q.gstAmount || 0),
    additionalCharges: Number(q.additionalCharges || 0),
    applySubsidy: Boolean(q.applySubsidy),
    subsidyAmount: q.applySubsidy
      ? Number(q.subsidyAmount || sol.subsidyAmount || 0)
      : 0,
    taxableAmount: Number(
      q.taxableAmount ||
        Number(q.amount || 0) -
          Number(q.discount || 0) +
          Number(q.additionalCharges || 0),
    ),
    totalProjectCost: Number(q.totalProjectCost || 0),
    totalAmount: Number(q.finalAmount || 0),
    finalAmount: Number(q.finalAmount || 0),
    grandTotal: Number(q.finalAmount || 0),
    amountInWords: q.amountInWords || "",
    ratePerKw: Number(q.ratePerKw || sol.ratePerKw || 0),
    unitPrice: Number(q.unitPrice || 0),
    quantity: q.quantity || 1,
    paymentTerms:
      q.paymentTerms ||
      wp.paymentTerms ||
      wh.paymentTerms ||
      sl.paymentTerms ||
      "",
    annualGeneration: sol.forecastedSolarGeneration
      ? Number(sol.forecastedSolarGeneration)
      : 0,
    energyRate: sol.energyRatePerAnnum ? Number(sol.energyRatePerAnnum) : 0,
    monthlySavings: sol.monthlySavings
      ? Number(sol.monthlySavings)
      : sol.ebBillBeforeSolar &&
          sol.ebBillAfterSolar &&
          !isNaN(Number(sol.ebBillAfterSolar))
        ? Number(sol.ebBillBeforeSolar) - Number(sol.ebBillAfterSolar)
        : 0,
    paybackPeriod: sol.forecastedPaybackMonths
      ? Number(sol.forecastedPaybackMonths)
      : 0,
    forecastedPaybackMonths: sol.forecastedPaybackMonths
      ? Number(sol.forecastedPaybackMonths)
      : 0,
    plantLife: sol.plantLife ? Number(sol.plantLife) : null,
    validity:
      q.offerValidity ||
      sol.offerValidity ||
      wh.offerValidity ||
      sl.offerValidity ||
      "30 Days",
    offerValidity:
      q.offerValidity ||
      sol.offerValidity ||
      wh.offerValidity ||
      sl.offerValidity ||
      "",
    notes: q.notes || "",
    internalRemarks: q.internalRemarks || "",
    template: q.templateId ? "Uploaded Template" : "Standard Template",
    createdBy: q.createdBy?.name || "System",
    createdRole: q.createdBy ? dbRoleToFeRole(q.createdBy.role) : "System",
    createdDate: formatQuotationDate(q.createdAt),
    createdAt: q.createdAt ? q.createdAt.toISOString() : "",
    lastUpdated: q.updatedAt
      ? q.updatedAt.toISOString()
      : q.createdAt
        ? q.createdAt.toISOString()
        : "",
    updatedAt: q.updatedAt
      ? q.updatedAt.toISOString()
      : q.createdAt
        ? q.createdAt.toISOString()
        : "",
    status: dbStatusToFeStatus(q.status),
    documentStatus: q.documentStatus || "NOT_GENERATED",
    approvedBy: q.approvedBy?.name || "",
    approvedDate: formatQuotationDate(q.approvedAt),
    approvalNotes: q.approvalNotes || "",
    rejectedBy: q.rejectedBy?.name || "",
    rejectedDate: formatQuotationDate(q.rejectedAt),
    rejectionReason: q.rejectionReason || q.approvalNotes || "",
    parentQuotationId: q.parentQuotationId || null,
    parentQuotationNumber: q.parentQuotation?.quotationNumber || null,
    projectId: q.project?.id || "",
    projectName: q.project?.projectName || "",
    projectCode: q.project?.projectCode || "",
    documents: q.documents || [],

    // Relational Child Objects
    solarSystemQuotation: q.solarSystemQuotation || null,
    waterPumpQuotation: q.waterPumpQuotation || null,
    waterHeaterQuotation: q.waterHeaterQuotation || null,
    streetLightQuotation: q.streetLightQuotation || null,

    // Dynamic Components & Timelines
    components: q.components || [],
    timelines: q.timelines || [],
    documentsNeeded: (() => {
      if (Array.isArray(q.documentsNeeded)) return q.documentsNeeded;
      if (typeof q.documentsNeeded === "string" && q.documentsNeeded.trim()) {
        try {
          const parsed = JSON.parse(q.documentsNeeded);
          if (Array.isArray(parsed)) return parsed;
        } catch (_e) {
          return q.documentsNeeded
            .split(/\r?\n|;/)
            .map((s: string) => s.trim())
            .filter(Boolean);
        }
      }
      return null;
    })(),

    comments: q.comments
      ? q.comments.map((c: any) => ({
          id: c.id,
          userName: c.user?.name || "System",
          role: dbRoleToFeRole(c.user?.role || "USER"),
          time: c.createdAt
            ? new Date(c.createdAt).toLocaleString("en-US", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })
            : "",
          comment: c.comment,
        }))
      : [],
    history: q.approvalHistory
      ? q.approvalHistory.map((h: any) => ({
          id: h.id,
          action: h.action,
          user: h.performedBy?.name || "System",
          role: dbRoleToFeRole(h.performedBy?.role || "USER"),
          date: h.createdAt
            ? new Date(h.createdAt).toISOString().split("T")[0]
            : "",
          time: h.createdAt
            ? new Date(h.createdAt).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })
            : "",
          remarks: h.remarks || "",
        }))
      : [],
  };
}

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await props.params;

    const q = await prisma.quotation.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        customer: { include: { city: true } },
        createdBy: { select: { name: true, role: true } },
        approvedBy: { select: { name: true } },
        rejectedBy: { select: { name: true } },
        parentQuotation: { select: { id: true, quotationNumber: true } },
        approvalHistory: {
          include: { performedBy: { select: { name: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
        comments: {
          include: { user: { select: { name: true, role: true } } },
          orderBy: { createdAt: "asc" },
        },
        documents: {
          orderBy: { version: "desc" },
        },
        project: {
          include: {
            customer: true,
          },
        },
        solarSystemQuotation: true,
        waterPumpQuotation: true,
        waterHeaterQuotation: true,
        streetLightQuotation: true,
        components: { orderBy: { displayOrder: "asc" } },
        timelines: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!q) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 },
      );
    }

    // Build full revision chain for history timeline
    let rootId = q.parentQuotationId || q.id;
    let parentWalker: any = q;
    while (parentWalker.parentQuotationId) {
      const p: any = await prisma.quotation.findFirst({
        where: { id: parentWalker.parentQuotationId },
        select: { id: true, parentQuotationId: true },
      });
      if (!p) break;
      rootId = p.id;
      parentWalker = p;
    }

    const revisionFamily = await prisma.quotation.findMany({
      where: {
        OR: [
          { id: rootId },
          { parentQuotationId: rootId },
          { parentQuotation: { parentQuotationId: rootId } },
        ],
        deletedAt: null,
      },
      select: {
        id: true,
        quotationNumber: true,
        version: true,
        status: true,
        createdAt: true,
        rejectedAt: true,
        rejectionReason: true,
        parentQuotationId: true,
      },
      orderBy: { version: "asc" },
    });

    const mapped: any = mapDbQuotationToFe(q);
    mapped.revisionChain = revisionFamily.map((r: any) => ({
      id: r.id,
      quotationNumber: r.quotationNumber,
      version: `V${r.version}`,
      status: dbStatusToFeStatus(r.status),
      createdAt: r.createdAt
        ? new Date(r.createdAt).toISOString().split("T")[0]
        : "",
      rejectedAt: r.rejectedAt
        ? new Date(r.rejectedAt).toISOString().split("T")[0]
        : "",
      rejectionReason: r.rejectionReason || "",
      isCurrent: r.id === q.id,
    }));

    return NextResponse.json(mapped);
  } catch (error: any) {
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error?.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Forbidden access to quotation details" },
        { status: 403 },
      );
    }
    console.error("❌ Error fetching quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch quotation" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;
    const body = await request.json();

    const existing = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: {
        createdBy: { select: { role: true } },
        solarSystemQuotation: true,
        waterPumpQuotation: true,
        waterHeaterQuotation: true,
        streetLightQuotation: true,
        parentQuotation: { select: { id: true, quotationNumber: true } },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 },
      );
    }

    const {
      customerId,
      customerName,
      mobileNumber,
      systemSizeKw,
      ratePerKw,
      discount,
      gst,
    } = body;

    // Detect details edit vs workflow update
    const hasFieldEdits = Object.keys(body).some(
      (key) =>
        key !== "status" &&
        key !== "approvalNotes" &&
        key !== "rejectionReason" &&
        key !== "reason",
    );

    // Lockout logic: Prevent editing approved or rejected quotations
    if (hasFieldEdits) {
      if (existing.status === "APPROVED") {
        if (
          String(user.role) !== "SUPER_ADMIN" &&
          String(user.role) !== "MANAGER"
        ) {
          return NextResponse.json(
            { error: "Approved quotations are locked and cannot be edited." },
            { status: 403 },
          );
        }
        if (existing.pdfGeneratedAt) {
          return NextResponse.json(
            {
              error:
                "This quotation is already locked after download and cannot be edited.",
            },
            { status: 403 },
          );
        }
      }
      if (existing.status === "REJECTED") {
        return NextResponse.json(
          {
            error:
              "Rejected quotations are locked and read-only. Create a revision to make changes.",
          },
          { status: 403 },
        );
      }
      if (
        existing.status === "PENDING_APPROVAL" &&
        String(user.role) !== "SUPER_ADMIN" &&
        String(user.role) !== "MANAGER"
      ) {
        return NextResponse.json(
          { error: "Quotations pending approval are read-only." },
          { status: 403 },
        );
      }
    }

    // Validation
    if (customerId !== undefined && (!customerId || !customerId.trim())) {
      return NextResponse.json(
        { error: "Customer is required" },
        { status: 400 },
      );
    }

    const finalCustomerId =
      customerId !== undefined ? customerId : existing.customerId;
    const customerObj = await prisma.customer.findFirst({
      where: { id: finalCustomerId },
    });
    if (!customerObj) {
      return NextResponse.json(
        {
          error:
            "Customer not found. Please register the customer as a lead first.",
        },
        { status: 400 },
      );
    }

    let nextStatus: QuotationStatus = existing.status;
    let approvalNotes = existing.approvalNotes;
    let approvedById = existing.approvedById;
    let approvedAt = existing.approvedAt;
    let rejectedById = existing.rejectedById;
    let rejectedAt = existing.rejectedAt;
    let rejectionReason = existing.rejectionReason;
    let isLocked = existing.isLocked;
    let lockedAt = existing.lockedAt;

    let actionLabel = "Quotation Updated";
    let remarks = "";

    const isManagerOrAdmin =
      String(user.role) === "SUPER_ADMIN" || String(user.role) === "MANAGER";
    const isEditAndApprove = Boolean(
      isManagerOrAdmin &&
      existing.status === "PENDING_APPROVAL" &&
      (body.isEditAndApprove ||
        (body.status &&
          feStatusToDbStatus(body.status) === "APPROVED" &&
          hasFieldEdits)),
    );

    if (body.status !== undefined || body.isEditAndApprove) {
      const requestedDbStatus = body.status
        ? feStatusToDbStatus(body.status)
        : isEditAndApprove
          ? "APPROVED"
          : existing.status;

      if (requestedDbStatus !== existing.status || isEditAndApprove) {
        if (existing.status === "APPROVED" && requestedDbStatus !== "SENT") {
          return NextResponse.json(
            {
              error:
                "Approved quotations can only be marked as Sent to Customer.",
            },
            { status: 400 },
          );
        }

        if (requestedDbStatus === "SENT") {
          if (existing.status !== "APPROVED" && existing.status !== "SENT") {
            return NextResponse.json(
              {
                error: "Quotation must be approved before sending to customer.",
              },
              { status: 403 },
            );
          }
          nextStatus = "SENT";
          actionLabel = "Sent to Customer";
        } else if (requestedDbStatus === "APPROVED") {
          if (!isManagerOrAdmin) {
            return NextResponse.json(
              {
                error: "Only Super Admins and Managers can approve quotations.",
              },
              { status: 403 },
            );
          }
          if (
            existing.status !== "PENDING_APPROVAL" &&
            existing.status !== "DRAFT"
          ) {
            return NextResponse.json(
              { error: "Invalid status transition to Approved." },
              { status: 400 },
            );
          }
          nextStatus = "APPROVED";
          approvedById = user.id;
          approvedAt = new Date();
          isLocked = true;
          lockedAt = new Date();
          actionLabel = isEditAndApprove ? "Edited & Approved" : "Approved";
        } else if (
          requestedDbStatus === "REJECTED" ||
          requestedDbStatus === "CHANGES_REQUESTED"
        ) {
          if (
            String(user.role) !== "SUPER_ADMIN" &&
            String(user.role) !== "MANAGER"
          ) {
            return NextResponse.json(
              {
                error: "Only Super Admins and Managers can reject quotations.",
              },
              { status: 403 },
            );
          }
          if (
            existing.status !== "PENDING_APPROVAL" &&
            existing.status !== "DRAFT"
          ) {
            return NextResponse.json(
              { error: "Only quotations pending approval can be rejected." },
              { status: 400 },
            );
          }
          const reason =
            body.rejectionReason || body.approvalNotes || body.reason;
          if (!reason || !reason.trim()) {
            return NextResponse.json(
              {
                error:
                  "A rejection reason is required when rejecting a quotation.",
              },
              { status: 400 },
            );
          }
          nextStatus = "REJECTED";
          rejectedById = user.id;
          rejectedAt = new Date();
          rejectionReason = reason.trim();
          approvalNotes = reason.trim();
          isLocked = true;
          lockedAt = new Date();
          actionLabel = "Rejected";
          remarks = reason.trim();
        } else if (requestedDbStatus === "PENDING_APPROVAL") {
          if (
            existing.status !== "DRAFT" &&
            existing.status !== "REJECTED" &&
            existing.status !== "CHANGES_REQUESTED"
          ) {
            return NextResponse.json(
              {
                error:
                  "Only draft or rejected quotations can be submitted for approval.",
              },
              { status: 400 },
            );
          }
          nextStatus = "PENDING_APPROVAL";
          actionLabel = "Submitted For Approval";
        } else if (requestedDbStatus === "DRAFT") {
          if (
            existing.status !== "REJECTED" &&
            existing.status !== "CHANGES_REQUESTED" &&
            existing.status !== "DRAFT"
          ) {
            return NextResponse.json(
              { error: "Invalid status transition to Draft." },
              { status: 400 },
            );
          }
          nextStatus = "DRAFT";
          actionLabel = "Moved to Draft";
        }
      }
    }

    // Comprehensive logging before update
    console.log(`🔍 [AUDIT BEFORE UPDATE] Quotation ${id}:`, {
      hasFieldEdits,
      status: existing.status,
      nextStatus,
      amount: Number(existing.amount),
      gstAmount: Number(existing.gstAmount),
      totalProjectCost: Number(existing.totalProjectCost),
      finalAmount: Number(existing.finalAmount),
    });

    const updated = await prisma.$transaction(async (tx) => {
      let assignedVersion = existing.version || 1;
      if (isEditAndApprove) {
        const maxVerQuo = await tx.quotation.findFirst({
          where: {
            quotationNumber: existing.quotationNumber,
            customerId: existing.customerId,
          },
          orderBy: { version: "desc" },
          select: { version: true },
        });
        const maxVersion = Math.max(
          existing.version || 1,
          maxVerQuo?.version || 1,
        );
        assignedVersion = maxVersion + 1;
      }

      let updateData: any = {
        status: nextStatus,
        approvalNotes,
        approvedById,
        approvedAt,
        rejectedById,
        rejectedAt,
        rejectionReason,
        isLocked,
        lockedAt,
        ...(isEditAndApprove && {
          version: assignedVersion,
          pdfUrl: null,
          pdfGeneratedAt: null,
          generatedById: null,
        }),
        notes: body.notes !== undefined ? body.notes : undefined,
        internalRemarks:
          body.internalRemarks !== undefined ? body.internalRemarks : undefined,
        issuedAt: body.quotationDate
          ? parseQuotationDateInput(body.quotationDate)
          : undefined,
      };

      // Backend Commercial Validation
      const targetCustomerType =
        body.customerType !== undefined
          ? String(body.customerType).toUpperCase()
          : existing.customerType || "RESIDENTIAL";

      if (targetCustomerType === "COMMERCIAL") {
        const targetCategory = body.category || existing.category;
        const dbCategory = String(targetCategory || "SOLAR_SYSTEM")
          .toUpperCase()
          .replace(/\s+/g, "_");
        if (dbCategory !== "SOLAR_SYSTEM") {
          return NextResponse.json(
            {
              error:
                "Commercial customer type only supports Solar Power Plant (On Grid or Hybrid) quotations.",
            },
            { status: 400 },
          );
        }
        const targetVariant =
          body.variant !== undefined ? body.variant : existing.variant;
        const varUpper = String(targetVariant || "")
          .toUpperCase()
          .replace(/\s+/g, "");
        if (varUpper !== "ONGRID" && varUpper !== "HYBRID") {
          return NextResponse.json(
            {
              error:
                "Commercial Solar Power Plant quotations only support On Grid or Hybrid variants.",
            },
            { status: 400 },
          );
        }
      }

      // ONLY recalculate and update commercial & spec data if actual details fields were edited
      if (hasFieldEdits) {
        const solEx = existing.solarSystemQuotation;
        const wpEx = existing.waterPumpQuotation;
        const whEx = existing.waterHeaterQuotation;
        const slEx = existing.streetLightQuotation;

        const solBody = body.solarSystemQuotation || {};
        const wpBody = body.waterPumpQuotation || {};
        const whBody = body.waterHeaterQuotation || {};
        const slBody = body.streetLightQuotation || {};

        const parseKw = (val: any) => {
          if (val === undefined || val === null) return 0;
          if (typeof val === "number") return val;
          const match = String(val).match(/[\d.]+/);
          return match ? parseFloat(match[0]) : 0;
        };

        const systemKw =
          systemSizeKw !== undefined
            ? parseKw(systemSizeKw)
            : parseKw(
                solBody.systemCapacity ||
                  solEx?.systemCapacity ||
                  solEx?.systemSize ||
                  0,
              );

        const rate =
          ratePerKw !== undefined
            ? Number(ratePerKw)
            : Number(
                solBody.ratePerKw ||
                  solEx?.ratePerKw ||
                  existing.ratePerKw ||
                  0,
              );

        const disc =
          discount !== undefined
            ? Number(discount)
            : Number(existing.discount || 0);

        const gstRate =
          gst !== undefined ? Number(gst) : Number(existing.gst || 0);

        const addCharges =
          body.additionalCharges !== undefined
            ? Number(body.additionalCharges)
            : Number(existing.additionalCharges || 0);

        const applySubsidyVal =
          body.applySubsidy !== undefined
            ? Boolean(body.applySubsidy)
            : Boolean(existing.applySubsidy);

        const subsidySchemeVal = applySubsidyVal
          ? String(
              body.subsidyScheme ??
                existing.subsidyScheme ??
                solBody.subsidyScheme ??
                (solEx as any)?.subsidyScheme ??
                "",
            )
          : "";

        const subAmt = applySubsidyVal
          ? body.subsidyAmount !== undefined
            ? Number(body.subsidyAmount)
            : Number(
                solBody.subsidyAmount ||
                  (solEx as any)?.subsidyAmount ||
                  existing.subsidyAmount ||
                  0,
              )
          : 0;

        const plantCostVal = Number(
          wpBody.plantCost ||
            body.plantCost ||
            (wpEx as any)?.plantCost ||
            whBody.unitPrice ||
            body.unitPrice ||
            (whEx as any)?.unitPrice ||
            0,
        );
        const cameraCostVal = Number(
          wpBody.solarCameraCost ||
            body.solarCameraCost ||
            (wpEx as any)?.solarCameraCost ||
            0,
        );
        const unitPriceVal = Number(
          whBody.unitPrice ||
            slBody.rate ||
            body.unitPrice ||
            body.plantCost ||
            (whEx as any)?.unitPrice ||
            (slEx as any)?.rate ||
            0,
        );
        const subtotalVal = Number(
          body.subtotal || body.amount || existing.amount || 0,
        );

        const finalQuotedVal = Number(
          body.finalQuotedAmount ||
            body.finalAmount ||
            body.totalProjectCost ||
            existing.finalAmount ||
            existing.totalProjectCost ||
            0,
        );

        const commCalculation = CommercialCalculationService.calculate({
          category: existing.category,
          variant: existing.variant ?? undefined,
          systemSizeKw: systemKw,
          finalQuotedAmount: finalQuotedVal,
          ratePerKw: rate,
          plantCost: plantCostVal,
          solarCameraCost: cameraCostVal,
          unitPrice: unitPriceVal,
          quantity: Number(body.quantity || existing.quantity || 1),
          discount: 0,
          gstPercent: gstRate,
          additionalCharges: 0,
          applySubsidy: applySubsidyVal,
          subsidyScheme: subsidySchemeVal,
          subsidyAmount: subAmt,
          subtotal: subtotalVal,
        });

        const finalAmount = commCalculation.grandTotal;

        updateData = {
          ...updateData,
          amount: commCalculation.subtotal,
          discount: commCalculation.discount,
          gst: commCalculation.gstRate,
          gstAmount: commCalculation.gstAmount,
          additionalCharges: commCalculation.additionalCharges,
          applySubsidy: commCalculation.applySubsidy,
          subsidyScheme: commCalculation.applySubsidy
            ? commCalculation.subsidyScheme
            : null,
          subsidyAmount: commCalculation.applySubsidy
            ? commCalculation.subsidyAmount
            : 0,
          taxableAmount: commCalculation.taxableAmount,
          totalProjectCost: commCalculation.totalProjectCost,
          finalAmount: commCalculation.grandTotal,
          amountInWords: commCalculation.amountInWords,
          ratePerKw: commCalculation.ratePerKw,
          unitPrice: Number(whBody.unitPrice || slBody.rate || 0) || undefined,
          quantity: Number(body.quantity || 1),
          paymentTerms:
            body.paymentTerms ||
            wpBody.paymentTerms ||
            whBody.paymentTerms ||
            slBody.paymentTerms ||
            undefined,
          customerType:
            body.customerType !== undefined
              ? String(body.customerType).toUpperCase() === "COMMERCIAL"
                ? "COMMERCIAL"
                : "RESIDENTIAL"
              : existing.customerType,
          companyName:
            body.companyName !== undefined
              ? body.companyName
              : existing.companyName,
          gstNumber:
            body.gstNumber !== undefined ? body.gstNumber : existing.gstNumber,
          contactPersonName:
            body.contactPersonName !== undefined
              ? body.contactPersonName
              : existing.contactPersonName,
          // contactPersonDesignation:
          //   body.contactPersonDesignation !== undefined
          //     ? body.contactPersonDesignation
          //     : existing.contactPersonDesignation,
          customerId: customerObj.id,
          pdfUrl: null,
          pdfGeneratedAt: null,
          generatedById: null,
          ...(body.documentsNeeded !== undefined && {
            documentsNeeded: Array.isArray(body.documentsNeeded)
              ? JSON.stringify(
                  body.documentsNeeded
                    .map((d: any) => String(d).trim())
                    .filter(Boolean),
                )
              : body.documentsNeeded
                ? String(body.documentsNeeded)
                : null,
          }),
        };

        // Update product specification record if relevant
        if (existing.category === "SOLAR_SYSTEM") {
          await tx.solarSystemQuotation.upsert({
            where: { quotationId: id },
            create: {
              quotationId: id,
              systemCapacity: body.systemCapacity
                ? String(body.systemCapacity)
                : systemKw
                  ? String(systemKw)
                  : null,
              subsidyScheme: body.subsidyScheme || null,
              serialNumber: body.serialNumber || null,
              submittedTo: body.submittedTo || customerObj.name,
              address: body.address || customerObj.address,
              contactNumber: body.contactNumber || customerObj.phone,
              ebNumber: body.ebNumber || null,
              tariff: body.tariff || null,
              plantCapacity:
                body.plantCapacity || (systemKw ? String(systemKw) : null),
              moduleTechnology:
                body.moduleTechnology || body.panelBrand || null,
              mountingStructureTechnology:
                body.mountingStructureTechnology || body.structureType || null,
              projectType: body.projectType || "Residential",
              ebBillFrequency: body.ebBillFrequency || "Monthly",
              requiredSpace: body.requiredSpace || null,
              schemeType: body.schemeType || null,
              reference: body.reference || null,
              forecastedSolarGeneration: body.forecastedSolarGeneration
                ? Number(body.forecastedSolarGeneration)
                : null,
              dailyGenerationPerKw:
                body.dailyGenerationPerKw !== undefined &&
                body.dailyGenerationPerKw !== null &&
                body.dailyGenerationPerKw !== "" &&
                !isNaN(Number(body.dailyGenerationPerKw)) &&
                Number(body.dailyGenerationPerKw) > 0
                  ? Number(body.dailyGenerationPerKw)
                  : 5,
              energyRatePerAnnum: body.energyRatePerAnnum
                ? Number(body.energyRatePerAnnum)
                : body.energyRate
                  ? Number(body.energyRate)
                  : null,
              forecastedPaybackMonths: body.forecastedPaybackMonths
                ? Number(body.forecastedPaybackMonths)
                : null,
              plantLife: body.plantLife ? Number(body.plantLife) : 25,
              monthlySavings: body.monthlySavings
                ? Number(body.monthlySavings)
                : null,
              ebBillBeforeSolar: body.ebBillBeforeSolar
                ? Number(body.ebBillBeforeSolar)
                : null,
              ebBillAfterSolar:
                body.ebBillAfterSolar !== undefined &&
                body.ebBillAfterSolar !== null &&
                body.ebBillAfterSolar !== ""
                  ? String(body.ebBillAfterSolar)
                  : null,
              acCableScope: Boolean(body.acCableScope ?? body.acCable),
              govtApprovalScope: Boolean(
                body.govtApprovalScope ??
                body.govtApproval ??
                (typeof body.governmentApproval === "boolean"
                  ? body.governmentApproval
                  : false),
              ),
              civilWorkScope: Boolean(
                body.civilWorkScope ??
                (typeof body.civilWork === "boolean" ? body.civilWork : false),
              ),
              wifiScope: Boolean(body.wifiScope ?? body.wifi),
              unloadingScope: Boolean(body.unloadingScope ?? body.unloading),
              ebSanctionLeft:
                body.ebSanctionNotes !== undefined
                  ? String(body.ebSanctionNotes)
                  : body.ebSanctionLeft !== undefined
                    ? String(body.ebSanctionLeft)
                    : "EB sanction load 5kw",
              ebSanctionRight:
                body.ebSanctionRight !== undefined
                  ? String(body.ebSanctionRight)
                  : "NO",
              bankLoan: Boolean(body.bankLoan),
              governmentApproval: body.governmentApproval || null,
              civilWork: body.civilWork || null,
              includingCivilWork: body.includingCivilWork || "Yes",
              nos:
                body.nos ||
                (body.quantity ? String(body.quantity).padStart(2, "0") : "01"),
              systemSize:
                body.systemSize || (systemKw ? String(systemKw) : null),
              quantity: body.quantity ? Number(body.quantity) : 1,
              ratePerKw: rate ? rate : null,
              gst: gstRate ? gstRate : null,
              additionalCharges: body.additionalCharges
                ? Number(body.additionalCharges)
                : null,
              totalAmount: finalAmount,
              subsidyAmount: body.subsidyAmount
                ? Number(body.subsidyAmount)
                : null,
              offerValidity: body.offerValidity || null,
              moduleProductWarranty: body.moduleProductWarranty || null,
              modulePerformanceWarranty: body.modulePerformanceWarranty || null,
              inverterWarranty: body.inverterWarranty || null,
              preparedBy: body.preparedBy || user.name,
              batteryMake:
                existing.variant === "OFFGRID" || existing.variant === "HYBRID"
                  ? body.batteryMake || null
                  : null,
              batteryDescription:
                existing.variant === "OFFGRID" || existing.variant === "HYBRID"
                  ? body.batteryDescription || null
                  : null,
              batteryQuantity:
                existing.variant === "OFFGRID" || existing.variant === "HYBRID"
                  ? body.batteryQuantity
                    ? Number(body.batteryQuantity)
                    : null
                  : null,
            },
            update: {
              ...(body.systemCapacity !== undefined && {
                systemCapacity: String(body.systemCapacity),
              }),
              ...(body.subsidyScheme !== undefined && {
                subsidyScheme: body.subsidyScheme,
              }),
              ...(body.serialNumber !== undefined && {
                serialNumber: body.serialNumber,
              }),
              ...(body.submittedTo !== undefined && {
                submittedTo: body.submittedTo,
              }),
              ...(body.address !== undefined && { address: body.address }),
              ...(body.contactNumber !== undefined && {
                contactNumber: body.contactNumber,
              }),
              ...(body.ebNumber !== undefined && { ebNumber: body.ebNumber }),
              ...(body.tariff !== undefined && { tariff: body.tariff }),
              ...(body.plantCapacity !== undefined && {
                plantCapacity: body.plantCapacity,
              }),
              ...(body.moduleTechnology !== undefined && {
                moduleTechnology: body.moduleTechnology,
              }),
              ...(body.mountingStructureTechnology !== undefined && {
                mountingStructureTechnology: body.mountingStructureTechnology,
              }),
              ...(body.projectType !== undefined && {
                projectType: body.projectType,
              }),
              ...(body.requiredSpace !== undefined && {
                requiredSpace: body.requiredSpace,
              }),
              ...(body.schemeType !== undefined && {
                schemeType: body.schemeType,
              }),
              ...(body.reference !== undefined && {
                reference: body.reference,
              }),
              ...(body.forecastedSolarGeneration !== undefined && {
                forecastedSolarGeneration: Number(
                  body.forecastedSolarGeneration,
                ),
              }),
              ...(body.dailyGenerationPerKw !== undefined && {
                dailyGenerationPerKw:
                  body.dailyGenerationPerKw !== null &&
                  body.dailyGenerationPerKw !== "" &&
                  !isNaN(Number(body.dailyGenerationPerKw)) &&
                  Number(body.dailyGenerationPerKw) > 0
                    ? Number(body.dailyGenerationPerKw)
                    : 5,
              }),
              ...(body.energyRatePerAnnum !== undefined && {
                energyRatePerAnnum: Number(body.energyRatePerAnnum),
              }),
              ...(body.energyRate !== undefined && {
                energyRatePerAnnum: Number(body.energyRate),
              }),
              ...(body.forecastedPaybackMonths !== undefined && {
                forecastedPaybackMonths: Number(body.forecastedPaybackMonths),
              }),
              ...(body.plantLife !== undefined && {
                plantLife: Number(body.plantLife),
              }),
              ...(body.monthlySavings !== undefined && {
                monthlySavings: Number(body.monthlySavings),
              }),
              ...(body.ebBillBeforeSolar !== undefined && {
                ebBillBeforeSolar: Number(body.ebBillBeforeSolar),
              }),
              ...(body.ebBillAfterSolar !== undefined && {
                ebBillAfterSolar:
                  body.ebBillAfterSolar !== null && body.ebBillAfterSolar !== ""
                    ? String(body.ebBillAfterSolar)
                    : null,
              }),
              ...(body.acCableScope !== undefined && {
                acCableScope: Boolean(body.acCableScope),
              }),
              ...(body.acCable !== undefined &&
                body.acCableScope === undefined && {
                  acCableScope: Boolean(body.acCable),
                }),
              ...(body.govtApprovalScope !== undefined && {
                govtApprovalScope: Boolean(body.govtApprovalScope),
              }),
              ...(body.govtApproval !== undefined &&
                body.govtApprovalScope === undefined && {
                  govtApprovalScope: Boolean(body.govtApproval),
                }),
              ...(body.civilWorkScope !== undefined && {
                civilWorkScope: Boolean(body.civilWorkScope),
              }),
              ...(body.wifiScope !== undefined && {
                wifiScope: Boolean(body.wifiScope),
              }),
              ...(body.wifi !== undefined &&
                body.wifiScope === undefined && {
                  wifiScope: Boolean(body.wifi),
                }),
              ...(body.unloadingScope !== undefined && {
                unloadingScope: Boolean(body.unloadingScope),
              }),
              ...(body.unloading !== undefined &&
                body.unloadingScope === undefined && {
                  unloadingScope: Boolean(body.unloading),
                }),
              ...(body.ebSanctionNotes !== undefined && {
                ebSanctionLeft: String(body.ebSanctionNotes),
              }),
              ...(body.ebSanctionLeft !== undefined && {
                ebSanctionLeft: String(body.ebSanctionLeft),
              }),
              ...(body.ebSanctionRight !== undefined && {
                ebSanctionRight: String(body.ebSanctionRight),
              }),
              ...(body.bankLoan !== undefined && {
                bankLoan: Boolean(body.bankLoan),
              }),
              ...(body.governmentApproval !== undefined && {
                governmentApproval: body.governmentApproval,
              }),
              ...(body.civilWork !== undefined && {
                civilWork: body.civilWork,
              }),
              ...(body.includingCivilWork !== undefined && {
                includingCivilWork: body.includingCivilWork,
              }),
              ...(body.nos !== undefined && {
                nos: body.nos,
              }),
              ...(body.systemSize !== undefined && {
                systemSize: body.systemSize,
              }),
              ...(body.quantity !== undefined && {
                quantity: Number(body.quantity),
              }),
              ...(body.ratePerKw !== undefined && {
                ratePerKw: Number(body.ratePerKw),
              }),
              ...(body.gst !== undefined && { gst: Number(body.gst) }),
              ...(body.additionalCharges !== undefined && {
                additionalCharges: Number(body.additionalCharges),
              }),
              ...(body.totalAmount !== undefined && {
                totalAmount: Number(body.totalAmount),
              }),
              ...(body.subsidyAmount !== undefined && {
                subsidyAmount: Number(body.subsidyAmount),
              }),
              ...(body.offerValidity !== undefined && {
                offerValidity: body.offerValidity,
              }),
              ...(body.moduleProductWarranty !== undefined && {
                moduleProductWarranty: body.moduleProductWarranty,
              }),
              ...(body.modulePerformanceWarranty !== undefined && {
                modulePerformanceWarranty: body.modulePerformanceWarranty,
              }),
              ...(body.inverterWarranty !== undefined && {
                inverterWarranty: body.inverterWarranty,
              }),
              ...(body.preparedBy !== undefined && {
                preparedBy: body.preparedBy,
              }),
              ...(body.batteryMake !== undefined && {
                batteryMake: body.batteryMake,
              }),
              ...(body.batteryDescription !== undefined && {
                batteryDescription: body.batteryDescription,
              }),
              ...(body.batteryQuantity !== undefined && {
                batteryQuantity: Number(body.batteryQuantity),
              }),
              ...(body.sanctionedLoad !== undefined && {
                sanctionedLoad: body.sanctionedLoad
                  ? Number(body.sanctionedLoad)
                  : null,
              }),
              ...(body.sanctionedLoadUnit !== undefined && {
                sanctionedLoadUnit: body.sanctionedLoadUnit,
              }),
              ...(body.exportConfiguration !== undefined && {
                exportConfiguration: body.exportConfiguration,
              }),
              ...(body.zeroExportDevice !== undefined && {
                zeroExportDevice:
                  body.exportConfiguration === "Zero Export"
                    ? body.zeroExportDevice || "Included"
                    : body.zeroExportDevice,
              }),
              ...(body.ebSanctionUpgradeRequired !== undefined && {
                ebSanctionUpgradeRequired: Boolean(
                  body.ebSanctionUpgradeRequired,
                ),
              }),
              ...(body.currentEbSanctionedLoad !== undefined && {
                currentEbSanctionedLoad: body.currentEbSanctionedLoad
                  ? Number(body.currentEbSanctionedLoad)
                  : null,
              }),
              ...(body.requiredEbSanctionedLoad !== undefined && {
                requiredEbSanctionedLoad: body.requiredEbSanctionedLoad
                  ? Number(body.requiredEbSanctionedLoad)
                  : null,
              }),
              ...(body.sanctionLoadUpgradeFee !== undefined && {
                sanctionLoadUpgradeFee: body.sanctionLoadUpgradeFee
                  ? Number(body.sanctionLoadUpgradeFee)
                  : null,
              }),
              ...(body.ebBillFrequency !== undefined && {
                ebBillFrequency: body.ebBillFrequency,
              }),
            },
          });
        }

        if (existing.category === "SOLAR_WATER_PUMP") {
          await tx.waterPumpQuotation.upsert({
            where: { quotationId: id },
            create: {
              quotationId: id,
              submittedTo: body.submittedTo || customerObj.name,
              address: body.address || customerObj.address,
              contactNumber: body.contactNumber || customerObj.phone,
              preparedBy: body.preparedBy || user.name,
              pumpCapacity: body.pumpCapacity || null,
              pumpHead: body.pumpHead || null,
              pumpType: body.pumpType || null,
              phaseConnection: body.phaseConnection || null,
              headInMeters: body.headInMeters
                ? Number(body.headInMeters)
                : null,
              dischargeLpd: body.dischargeLpd
                ? Number(body.dischargeLpd)
                : null,
              motorRatingHp: body.motorRatingHp
                ? Number(body.motorRatingHp)
                : null,
              panelWattage: body.panelWattage
                ? Number(body.panelWattage)
                : null,
              panelQuantity: body.panelQuantity
                ? Number(body.panelQuantity)
                : null,
              pumpQuantity: body.pumpQuantity ? Number(body.pumpQuantity) : 1,
              pvModuleCapacity: body.pvModuleCapacity || null,
              controllerType: body.controllerType || null,
              plantCost: plantCostVal ? plantCostVal : null,
              solarCameraCost: cameraCostVal ? cameraCostVal : null,
              annexureText: body.annexureText || null,
              unitConsists: body.unitConsists || null,
              giStructureHeight: body.giStructureHeight || null,
              giStructureSets: body.giStructureSets
                ? Number(body.giStructureSets)
                : 4,
              civilScope: body.civilScope || null,
              plumbingScope: body.plumbingScope || null,
              paymentTerms: body.paymentTerms || null,
              warranty: body.warranty || null,
              timeRequired: body.timeRequired || null,
              spaceRequired: body.spaceRequired || null,
            },
            update: {
              ...(body.submittedTo !== undefined && {
                submittedTo: body.submittedTo,
              }),
              ...(body.address !== undefined && { address: body.address }),
              ...(body.contactNumber !== undefined && {
                contactNumber: body.contactNumber,
              }),
              ...(body.preparedBy !== undefined && {
                preparedBy: body.preparedBy,
              }),
              ...(body.pumpCapacity !== undefined && {
                pumpCapacity: body.pumpCapacity,
              }),
              ...(body.pumpHead !== undefined && {
                pumpHead: body.pumpHead,
              }),
              ...(body.pumpType !== undefined && { pumpType: body.pumpType }),
              ...(body.headInMeters !== undefined && {
                headInMeters: Number(body.headInMeters),
              }),
              ...(body.dischargeLpd !== undefined && {
                dischargeLpd: Number(body.dischargeLpd),
              }),
              ...(body.motorRatingHp !== undefined && {
                motorRatingHp: Number(body.motorRatingHp),
              }),
              ...(body.pvModuleCapacity !== undefined && {
                pvModuleCapacity: body.pvModuleCapacity,
              }),
              ...(body.controllerType !== undefined && {
                controllerType: body.controllerType,
              }),
              ...(body.panelWattage !== undefined && {
                panelWattage: Number(body.panelWattage),
              }),
              ...(body.panelQuantity !== undefined && {
                panelQuantity: Number(body.panelQuantity),
              }),
              ...(body.pumpQuantity !== undefined && {
                pumpQuantity: Number(body.pumpQuantity),
              }),
              ...(body.phaseConnection !== undefined && {
                phaseConnection: body.phaseConnection,
              }),
              ...(body.giStructureSets !== undefined && {
                giStructureSets: Number(body.giStructureSets),
              }),
              ...(plantCostVal > 0 && { plantCost: plantCostVal }),
              ...(cameraCostVal >= 0 && { solarCameraCost: cameraCostVal }),
              ...(body.annexureText !== undefined && {
                annexureText: body.annexureText,
              }),
              ...(body.unitConsists !== undefined && {
                unitConsists: body.unitConsists,
              }),
              ...(body.giStructureHeight !== undefined && {
                giStructureHeight: body.giStructureHeight,
              }),
              ...(body.civilScope !== undefined && {
                civilScope: body.civilScope,
              }),
              ...(body.plumbingScope !== undefined && {
                plumbingScope: body.plumbingScope,
              }),
              ...(body.paymentTerms !== undefined && {
                paymentTerms: body.paymentTerms,
              }),
              ...(body.warranty !== undefined && { warranty: body.warranty }),
              ...(body.timeRequired !== undefined && {
                timeRequired: body.timeRequired,
              }),
              ...(body.spaceRequired !== undefined && {
                spaceRequired: body.spaceRequired,
              }),
            },
          });
        }

        if (existing.category === "SOLAR_WATER_HEATER") {
          await tx.waterHeaterQuotation.upsert({
            where: { quotationId: id },
            create: {
              quotationId: id,
              submittedTo: body.submittedTo || customerObj.name,
              address: body.address || customerObj.address,
              contactNumber: body.contactNumber || customerObj.phone,
              preparedBy: body.preparedBy || user.name,
              capacityLpd: body.capacityLpd ? Number(body.capacityLpd) : null,
              collectorType: body.collectorType || null,
              innerTankMaterial: body.innerTankMaterial || null,
              outerTankMaterial: body.outerTankMaterial || null,
              insulation: body.insulation || null,
              standFrame: body.standFrame || null,
              backupHeater: body.backupHeater || null,
              heatingCoil: body.heatingCoil || null,
              heatingCoilKw: body.heatingCoilKw
                ? Number(body.heatingCoilKw)
                : null,
              waterHeaterType: body.waterHeaterType || null,
              outerFinishColor: body.outerFinishColor || null,
              tankTesting: body.tankTesting || null,
              workingPressure: body.workingPressure || null,
              numberOfTubes: body.numberOfTubes || null,
              tubeDimensions: body.tubeDimensions || null,
              tubeLength: body.tubeLength || null,
              selectiveCoating: body.selectiveCoating || null,
              glassTubeConstruction: body.glassTubeConstruction || null,
              solarAbsorbance: body.solarAbsorbance || null,
              solarEmittance: body.solarEmittance || null,
              vacuumPressure: body.vacuumPressure || null,
              ratedPressure: body.ratedPressure || null,
              stagnationTemperature: body.stagnationTemperature || null,
              tankDiameter: body.tankDiameter || null,
              spaceRequired: body.spaceRequired || null,
              spaceOccupied: body.spaceOccupied || null,
              paymentTerms: body.paymentTerms || null,
              deliveryTerms: body.deliveryTerms || null,
              warranty: body.waterHeaterWarranty || body.warranty || null,
              transportationCharge:
                body.transportationCharge !== undefined &&
                body.transportationCharge !== null &&
                body.transportationCharge !== ""
                  ? String(body.transportationCharge).trim()
                  : null,
              installationCharge:
                body.installationCharge !== undefined &&
                body.installationCharge !== null &&
                body.installationCharge !== ""
                  ? String(body.installationCharge).trim()
                  : body.installationCharges !== undefined &&
                      body.installationCharges !== null &&
                      body.installationCharges !== ""
                    ? String(body.installationCharges).trim()
                    : null,
              packingAndForwardingCharge:
                body.packingAndForwardingCharge !== undefined &&
                body.packingAndForwardingCharge !== null &&
                body.packingAndForwardingCharge !== ""
                  ? String(body.packingAndForwardingCharge).trim()
                  : null,
              liftingAndSiteHandlingLaborCharges:
                body.liftingAndSiteHandlingLaborCharges !== undefined &&
                body.liftingAndSiteHandlingLaborCharges !== null &&
                body.liftingAndSiteHandlingLaborCharges !== ""
                  ? String(body.liftingAndSiteHandlingLaborCharges).trim()
                  : null,
              necessaryPlumingWorks: body.necessaryPlumingWorks
                ? String(body.necessaryPlumingWorks).trim()
                : null,
              waterHeaterWarranty: body.waterHeaterWarranty
                ? String(body.waterHeaterWarranty).trim()
                : body.warranty
                  ? String(body.warranty).trim()
                  : null,
            },
            update: {
              ...(body.submittedTo !== undefined && {
                submittedTo: body.submittedTo,
              }),
              ...(body.address !== undefined && { address: body.address }),
              ...(body.contactNumber !== undefined && {
                contactNumber: body.contactNumber,
              }),
              ...(body.preparedBy !== undefined && {
                preparedBy: body.preparedBy,
              }),
              ...(body.capacityLpd !== undefined && {
                capacityLpd: body.capacityLpd ? Number(body.capacityLpd) : null,
              }),
              ...(body.collectorType !== undefined && {
                collectorType: body.collectorType,
              }),
              ...(body.innerTankMaterial !== undefined && {
                innerTankMaterial: body.innerTankMaterial,
              }),
              ...(body.outerTankMaterial !== undefined && {
                outerTankMaterial: body.outerTankMaterial,
              }),
              ...(body.insulation !== undefined && {
                insulation: body.insulation,
              }),
              ...(body.standFrame !== undefined && {
                standFrame: body.standFrame,
              }),
              ...(body.backupHeater !== undefined && {
                backupHeater: body.backupHeater,
              }),
              ...(body.heatingCoil !== undefined && {
                heatingCoil: body.heatingCoil,
              }),
              ...(body.heatingCoilKw !== undefined && {
                heatingCoilKw: body.heatingCoilKw
                  ? Number(body.heatingCoilKw)
                  : null,
              }),
              ...(body.waterHeaterType !== undefined && {
                waterHeaterType: body.waterHeaterType,
              }),
              ...(body.outerFinishColor !== undefined && {
                outerFinishColor: body.outerFinishColor,
              }),
              ...(body.tankTesting !== undefined && {
                tankTesting: body.tankTesting,
              }),
              ...(body.workingPressure !== undefined && {
                workingPressure: body.workingPressure,
              }),
              ...(body.numberOfTubes !== undefined && {
                numberOfTubes: body.numberOfTubes,
              }),
              ...(body.tubeDimensions !== undefined && {
                tubeDimensions: body.tubeDimensions,
              }),
              ...(body.tubeLength !== undefined && {
                tubeLength: body.tubeLength,
              }),
              ...(body.selectiveCoating !== undefined && {
                selectiveCoating: body.selectiveCoating,
              }),
              ...(body.glassTubeConstruction !== undefined && {
                glassTubeConstruction: body.glassTubeConstruction,
              }),
              ...(body.solarAbsorbance !== undefined && {
                solarAbsorbance: body.solarAbsorbance,
              }),
              ...(body.solarEmittance !== undefined && {
                solarEmittance: body.solarEmittance,
              }),
              ...(body.vacuumPressure !== undefined && {
                vacuumPressure: body.vacuumPressure,
              }),
              ...(body.ratedPressure !== undefined && {
                ratedPressure: body.ratedPressure,
              }),
              ...(body.stagnationTemperature !== undefined && {
                stagnationTemperature: body.stagnationTemperature,
              }),
              ...(body.tankDiameter !== undefined && {
                tankDiameter: body.tankDiameter,
              }),
              ...(body.spaceRequired !== undefined && {
                spaceRequired: body.spaceRequired,
              }),
              ...(body.spaceOccupied !== undefined && {
                spaceOccupied: body.spaceOccupied,
              }),
              ...(body.paymentTerms !== undefined && {
                paymentTerms: body.paymentTerms,
              }),
              ...(body.deliveryTerms !== undefined && {
                deliveryTerms: body.deliveryTerms,
              }),
              ...(body.warranty !== undefined && { warranty: body.warranty }),
              ...(body.waterHeaterWarranty !== undefined && {
                waterHeaterWarranty: body.waterHeaterWarranty,
                warranty: body.waterHeaterWarranty,
              }),
              ...(body.transportationCharge !== undefined && {
                transportationCharge:
                  body.transportationCharge !== null &&
                  body.transportationCharge !== ""
                    ? String(body.transportationCharge).trim()
                    : null,
              }),
              ...(body.installationCharge !== undefined && {
                installationCharge:
                  body.installationCharge !== null &&
                  body.installationCharge !== ""
                    ? String(body.installationCharge).trim()
                    : null,
                installationCharges:
                  body.installationCharge !== null &&
                  !isNaN(Number(body.installationCharge))
                    ? Number(body.installationCharge)
                    : null,
              }),
              ...(body.packingAndForwardingCharge !== undefined && {
                packingAndForwardingCharge:
                  body.packingAndForwardingCharge !== null &&
                  body.packingAndForwardingCharge !== ""
                    ? String(body.packingAndForwardingCharge).trim()
                    : null,
              }),
              ...(body.liftingAndSiteHandlingLaborCharges !== undefined && {
                liftingAndSiteHandlingLaborCharges:
                  body.liftingAndSiteHandlingLaborCharges !== null &&
                  body.liftingAndSiteHandlingLaborCharges !== ""
                    ? String(body.liftingAndSiteHandlingLaborCharges).trim()
                    : null,
              }),
              ...(body.necessaryPlumingWorks !== undefined && {
                necessaryPlumingWorks: body.necessaryPlumingWorks
                  ? String(body.necessaryPlumingWorks).trim()
                  : null,
              }),
            },
          });
        }

        if (existing.category === "SOLAR_STREET_LIGHT") {
          await tx.streetLightQuotation.upsert({
            where: { quotationId: id },
            create: {
              quotationId: id,
              submittedTo: body.submittedTo || customerObj.name,
              address: body.address || customerObj.address,
              contactNumber: body.contactNumber || customerObj.phone,
              preparedBy: body.preparedBy || user.name,
              unitPrice: body.unitPrice ? Number(body.unitPrice) : null,
              quantity: body.quantity ? Number(body.quantity) : 1,
              gst: gstRate,
              totalAmount: finalAmount,
              offerValidity: body.offerValidity || body.validity || null,
              lumens: body.lumens ? Number(body.lumens) : null,
              wattage: body.wattage ? Number(body.wattage) : null,
              pvPanelWattage: body.pvPanelWattage
                ? Number(body.pvPanelWattage)
                : null,
              pvPanelType: body.pvPanelType || slBody.pvPanelType || "Mono",
              poleHeight: body.poleHeight || null,
              autonomyDays: body.autonomyDays
                ? Number(body.autonomyDays)
                : null,
              luminaireType: body.luminaireType || null,
              paymentTerms: body.paymentTerms || null,
              warranty: body.warranty || null,
              batterySpecs: body.batterySpecs || null,
              batteryLife: body.batteryLife || null,
              ledLife: body.ledLife || null,
              transportAndInstallation: body.transportAndInstallation || null,
              lightModel: body.lightModel || null,
              ledDescription: body.ledDescription || null,
              solarPanelQty: body.solarPanelQty
                ? Number(body.solarPanelQty)
                : 1,
              batteryQty: body.batteryQty ? Number(body.batteryQty) : 1,
              ledQty: body.ledQty ? Number(body.ledQty) : 1,
              poleQty: body.poleQty ? Number(body.poleQty) : 1,
            } as any,
            update: {
              ...(body.submittedTo !== undefined && {
                submittedTo: body.submittedTo,
              }),
              ...(body.address !== undefined && { address: body.address }),
              ...(body.contactNumber !== undefined && {
                contactNumber: body.contactNumber,
              }),
              ...(body.preparedBy !== undefined && {
                preparedBy: body.preparedBy,
              }),
              ...(body.unitPrice !== undefined && {
                unitPrice: body.unitPrice ? Number(body.unitPrice) : null,
              }),
              ...(body.quantity !== undefined && {
                quantity: Number(body.quantity),
              }),
              ...(gstRate > 0 && { gst: gstRate }),
              ...(finalAmount > 0 && { totalAmount: finalAmount }),
              ...(body.offerValidity !== undefined && {
                offerValidity: body.offerValidity,
              }),
              ...(body.lumens !== undefined && {
                lumens: body.lumens ? Number(body.lumens) : null,
              }),
              ...(body.wattage !== undefined && {
                wattage: body.wattage ? Number(body.wattage) : null,
              }),
              ...(body.pvPanelWattage !== undefined && {
                pvPanelWattage: body.pvPanelWattage
                  ? Number(body.pvPanelWattage)
                  : null,
              }),
              ...(body.pvPanelType !== undefined && {
                pvPanelType: body.pvPanelType,
              }),
              ...(body.poleHeight !== undefined && {
                poleHeight: body.poleHeight,
              }),
              ...(body.autonomyDays !== undefined && {
                autonomyDays: body.autonomyDays
                  ? Number(body.autonomyDays)
                  : null,
              }),
              ...(body.luminaireType !== undefined && {
                luminaireType: body.luminaireType,
              }),
              ...(body.paymentTerms !== undefined && {
                paymentTerms: body.paymentTerms,
              }),
              ...(body.warranty !== undefined && { warranty: body.warranty }),
              ...(body.batterySpecs !== undefined && {
                batterySpecs: body.batterySpecs,
              }),
              ...(body.batteryLife !== undefined && {
                batteryLife: body.batteryLife,
              }),
              ...(body.ledLife !== undefined && { ledLife: body.ledLife }),
              //   ...(body.transportAndInstallation !== undefined && {
              //     transportAndInstallation: body.transportAndInstallation,
              //   }),
              // } as any,
              ...(body.transportAndInstallation !== undefined && {
                transportAndInstallation: body.transportAndInstallation,
              }),
              ...(body.lightModel !== undefined && {
                lightModel: body.lightModel || null,
              }),
              ...(body.ledDescription !== undefined && {
                ledDescription: body.ledDescription || null,
              }),
              ...(body.solarPanelQty !== undefined && {
                solarPanelQty: Number(body.solarPanelQty) || 1,
              }),
              ...(body.batteryQty !== undefined && {
                batteryQty: Number(body.batteryQty) || 1,
              }),
              ...(body.ledQty !== undefined && {
                ledQty: Number(body.ledQty) || 1,
              }),
              ...(body.poleQty !== undefined && {
                poleQty: Number(body.poleQty) || 1,
              }),
            } as any,
          });
        }

        if (Array.isArray(body.components)) {
          await tx.quotationComponent.deleteMany({
            where: { quotationId: id },
          });
          if (body.components.length > 0) {
            await tx.quotationComponent.createMany({
              data: body.components.map((c: any, index: number) => ({
                quotationId: id,
                componentName:
                  c.componentName || c.name || `Component ${index + 1}`,
                make: c.make || c.brand || null,
                description: c.description || c.spec || null,
                quantity: c.quantity ? String(c.quantity) : null,
                displayOrder:
                  c.displayOrder !== undefined ? Number(c.displayOrder) : index,
              })),
            });
          }
        }

        if (Array.isArray(body.timelines)) {
          await tx.quotationTimeline.deleteMany({ where: { quotationId: id } });
          if (body.timelines.length > 0) {
            await tx.quotationTimeline.createMany({
              data: body.timelines.map((t: any, index: number) => ({
                quotationId: id,
                stageName: t.stageName || t.stage || `Stage ${index + 1}`,
                durationDays: Number(t.durationDays || t.days || 0),
                displayOrder:
                  t.displayOrder !== undefined ? Number(t.displayOrder) : index,
              })),
            });
          }
        }
      }

      const u = await tx.quotation.update({
        where: { id },
        data: updateData,
      });

      console.log(`✅ [AUDIT AFTER UPDATE] Quotation ${id}:`, {
        status: u.status,
        amount: Number(u.amount),
        gstAmount: Number(u.gstAmount),
        totalProjectCost: Number(u.totalProjectCost),
        finalAmount: Number(u.finalAmount),
      });

      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: isEditAndApprove ? "EDIT_AND_APPROVED" : actionLabel,
          remarks:
            remarks ||
            (isEditAndApprove
              ? `Quotation edited and approved by manager (V${assignedVersion})`
              : null),
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Quotation",
          entityId: id,
          action: "UPDATE",
          metadata: { quotationNumber: u.quotationNumber, action: actionLabel },
        },
      });

      if (body.companyName && !customerObj.companyName) {
        await tx.customer.update({
          where: { id: customerObj.id },
          data: {
            companyName: body.companyName,
            ...(body.customerType && {
              customerType:
                String(body.customerType).toUpperCase() === "COMMERCIAL"
                  ? "COMMERCIAL"
                  : "RESIDENTIAL",
            }),
            ...(body.gstNumber && { gstNumber: body.gstNumber }),
            ...(body.contactPersonName && {
              contactPersonName: body.contactPersonName,
            }),
          },
        });
      }

      if (
        nextStatus === "APPROVED" ||
        body.customerDecision === "ACCEPTED" ||
        body.status === "ACCEPTED" ||
        body.status === "Customer Accepted"
      ) {
        if (customerObj.currentStage !== PipelineStage.QUOTATION_APPROVED) {
          await tx.customer.update({
            where: { id: customerObj.id },
            data: { currentStage: PipelineStage.QUOTATION_APPROVED },
          });

          await tx.pipelineHistory.create({
            data: {
              customerId: customerObj.id,
              fromStage: customerObj.currentStage,
              toStage: PipelineStage.QUOTATION_APPROVED,
              changedById: user.id,
              note: `Quotation ${u.quotationNumber} approved. Customer stage updated to QUOTATION_APPROVED.`,
            },
          });
        }

        // Automatically ensure Project exists for the approved quotation (Idempotent)
        await ensureProjectForApprovedQuotation(id, user.id, tx);
      } else if (
        body.customerDecision === "REJECTED" ||
        body.status === "REJECTED" ||
        body.status === "Customer Rejected"
      ) {
        await tx.customer.update({
          where: { id: customerObj.id },
          data: { currentStage: PipelineStage.LOST },
        });

        await tx.pipelineHistory.create({
          data: {
            customerId: customerObj.id,
            fromStage: customerObj.currentStage,
            toStage: PipelineStage.LOST,
            changedById: user.id,
            note: `Quotation ${u.quotationNumber} rejected by customer.`,
          },
        });
      }

      return tx.quotation.findFirst({
        where: { id },
        include: {
          customer: { include: { city: true } },
          createdBy: { select: { name: true, role: true } },
          approvedBy: { select: { name: true } },
          rejectedBy: { select: { name: true } },
          parentQuotation: { select: { id: true, quotationNumber: true } },
          approvalHistory: {
            include: { performedBy: { select: { name: true, role: true } } },
            orderBy: { createdAt: "desc" },
          },
          comments: {
            include: { user: { select: { name: true, role: true } } },
            orderBy: { createdAt: "asc" },
          },
          project: {
            include: {
              customer: true,
            },
          },
          solarSystemQuotation: true,
          waterPumpQuotation: true,
          waterHeaterQuotation: true,
          streetLightQuotation: true,
          components: { orderBy: { displayOrder: "asc" } },
          timelines: { orderBy: { displayOrder: "asc" } },
        },
      });
    });

    return NextResponse.json(mapDbQuotationToFe(updated));
  } catch (error: any) {
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("❌ Error updating quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update quotation" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const existing = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 },
      );
    }

    // if (existing.status === "APPROVED") {
    //   return NextResponse.json(
    //     { error: "Approved quotations cannot be deleted." },
    //     { status: 403 },
    //   );
    // }

    await prisma.$transaction(async (tx) => {
      await tx.quotation.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });

      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: "Deleted",
          remarks: `Quotation soft deleted.`,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Quotation",
          entityId: id,
          action: "DELETE",
          metadata: { quotationNumber: existing.quotationNumber },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: `Quotation ${existing.quotationNumber} deleted successfully`,
    });
  } catch (error: any) {
    console.error("❌ Error deleting quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete quotation" },
      { status: 500 },
    );
  }
}
