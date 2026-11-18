// src\app\api\quotations\route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage, QuotationStatus } from "@prisma/client";
import {
  feStatusToDbStatus,
  dbStatusToFeStatus,
  dbRoleToFeRole,
  formatQuotationDate,
  parseQuotationDateInput,
} from "@/lib/quotation-utils";
import { CommercialCalculationService } from "@/lib/commercial-engine";
import { ensureProjectForApprovedQuotation } from "@/lib/project-service";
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

    // Product Specification Objects
    solarSystemQuotation: q.solarSystemQuotation || null,
    waterPumpQuotation: q.waterPumpQuotation || null,
    waterHeaterQuotation: q.waterHeaterQuotation || null,
    streetLightQuotation: q.streetLightQuotation || null,

    // Dynamic Components & Timelines
    components: q.components || [],
    timelines: q.timelines || [],

    comments: [],
    history: [],
  };
}

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    // Database Validation & Cleanup for existing invalid records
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
    const categoryParam = searchParams.get("category") || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";
    const createdByFilter = searchParams.get("createdBy") || "";
    const sortBy = searchParams.get("sortBy") || "newest";
    const customerParam = searchParams.get("customer") || "";
    const quotationNumberParam = searchParams.get("quotationNumber") || "";
    const versionParam = searchParams.get("version") || "";
    const minAmountParam = searchParams.get("minAmount") || "";
    const maxAmountParam = searchParams.get("maxAmount") || "";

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

    if (categoryParam && categoryParam !== "all") {
      const upperCat = categoryParam.toUpperCase();
      if (upperCat.includes("HEATER")) where.category = "SOLAR_WATER_HEATER";
      else if (upperCat.includes("PUMP")) where.category = "SOLAR_WATER_PUMP";
      else if (upperCat.includes("LIGHT"))
        where.category = "SOLAR_STREET_LIGHT";
      else where.category = "SOLAR_SYSTEM";
    }

    if (customerParam) {
      where.customer = {
        name: { contains: customerParam, mode: "insensitive" },
      };
    }

    if (quotationNumberParam) {
      where.quotationNumber = {
        contains: quotationNumberParam,
        mode: "insensitive",
      };
    }

    if (versionParam && versionParam !== "all") {
      const vNum = parseInt(versionParam.replace(/\D/g, ""), 10);
      if (!isNaN(vNum)) where.version = vNum;
    }

    if (minAmountParam || maxAmountParam) {
      where.finalAmount = {};
      if (minAmountParam) where.finalAmount.gte = parseFloat(minAmountParam);
      if (maxAmountParam) where.finalAmount.lte = parseFloat(maxAmountParam);
    }

    if (startDate || endDate) {
      where.issuedAt = {};
      if (startDate) {
        where.issuedAt.gte = new Date(new Date(startDate).setHours(0, 0, 0, 0));
      }
      if (endDate) {
        where.issuedAt.lte = new Date(
          new Date(endDate).setHours(23, 59, 59, 999),
        );
      }
    }

    if (createdByFilter && createdByFilter !== "all") {
      where.createdById = createdByFilter;
    }

    const orderBy: any = {};
    if (sortBy === "oldest") {
      orderBy.createdAt = "asc";
    } else {
      orderBy.createdAt = "desc";
    }

    const [total, draftCount, pendingCount, approvedCount, sentCount, items] =
      await Promise.all([
        prisma.quotation.count({ where }),
        prisma.quotation.count({
          where: { isLatestVersion: true, deletedAt: null, status: "DRAFT" },
        }),
        prisma.quotation.count({
          where: {
            isLatestVersion: true,
            deletedAt: null,
            status: "PENDING_APPROVAL",
          },
        }),
        prisma.quotation.count({
          where: { isLatestVersion: true, deletedAt: null, status: "APPROVED" },
        }),
        prisma.quotation.count({
          where: { isLatestVersion: true, deletedAt: null, status: "SENT" },
        }),
        prisma.quotation.findMany({
          where,
          include: {
            customer: { include: { city: true } },
            createdBy: { select: { name: true, role: true } },
            approvedBy: { select: { name: true } },
            solarSystemQuotation: true,
            waterPumpQuotation: true,
            waterHeaterQuotation: true,
            streetLightQuotation: true,
            components: { orderBy: { displayOrder: "asc" } },
            timelines: { orderBy: { displayOrder: "asc" } },
          },
          orderBy,
          skip,
          take: limit,
        }),
      ]);

    const formattedItems = items.map(mapDbQuotationToFe);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      total,
      draftCount,
      pendingCount,
      approvedCount,
      sentCount,
      page,
      limit,
      totalPages,
      items: formattedItems,
      quotations: formattedItems,
    });
  } catch (error: any) {
    console.error("❌ Error loading quotations list:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load quotations list" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
    );
    const body = await request.json();

    const {
      customerId,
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
      return NextResponse.json(
        { error: "Customer is required" },
        { status: 400 },
      );
    }

    let selectedTemplateId = templateId;
    if (!selectedTemplateId) {
      const defaultTpl = await prisma.quotationTemplate.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      });
      if (!defaultTpl) {
        return NextResponse.json(
          {
            error:
              "No active DOCX template found. Please upload a template in Template Management before creating a quotation.",
          },
          { status: 400 },
        );
      }
      selectedTemplateId = defaultTpl.id;
    }

    const categoryStr = category || "Solar System";
    const isCommercial =
      String(body.customerType || "").toUpperCase() === "COMMERCIAL";
    if (isCommercial) {
      const catUpper = String(categoryStr).toUpperCase().replace(/\s+/g, "_");
      let dbCategory: any = "SOLAR_SYSTEM";
      if (catUpper.includes("HEATER")) dbCategory = "SOLAR_WATER_HEATER";
      else if (catUpper.includes("PUMP")) dbCategory = "SOLAR_WATER_PUMP";
      else if (catUpper.includes("LIGHT")) dbCategory = "SOLAR_STREET_LIGHT";

      if (dbCategory !== "SOLAR_SYSTEM") {
        return NextResponse.json(
          {
            error:
              "Commercial customer type only supports Solar Power Plant (On Grid or Hybrid) quotations.",
          },
          { status: 400 },
        );
      }
      if (body.variant === "Off Grid" || body.variant === "OFF_GRID") {
        return NextResponse.json(
          {
            error:
              "Commercial Solar Power Plant quotations only support On Grid or Hybrid variants.",
          },
          { status: 400 },
        );
      }
    }

    const rawKw =
      body.systemCapacity || body.systemSizeKw || body.system_kw || "0";
    const systemKw = parseFloat(String(rawKw).replace(/[^0-9.]/g, "")) || 0;
    const subtotalInput =
      parseFloat(
        String(subtotal || body.amount || "0").replace(/[^0-9.]/g, ""),
      ) || 0;
    let rate =
      parseFloat(
        String(ratePerKw || body.rate || body.rate_per_kw || "0").replace(
          /[^0-9.]/g,
          "",
        ),
      ) || 0;
    if (!rate && systemKw > 0 && subtotalInput > 0) {
      rate = Math.round(subtotalInput / systemKw);
    }

    if (
      categoryStr === "Solar System" &&
      (!subtotalInput || subtotalInput <= 0)
    ) {
      if (isNaN(systemKw) || systemKw <= 0) {
        return NextResponse.json(
          { error: "System size (KW) must be a positive number" },
          { status: 400 },
        );
      }
    }

    const disc = Number(discount || 0);
    if (isNaN(disc) || disc < 0) {
      return NextResponse.json(
        { error: "Discount must be a non-negative number" },
        { status: 400 },
      );
    }

    const gstRate = Number(gst || 0);
    if (isNaN(gstRate) || gstRate < 0) {
      return NextResponse.json(
        { error: "GST must be a non-negative number" },
        { status: 400 },
      );
    }

    // 2. Validate Customer Exists
    let customer = await prisma.customer.findFirst({
      where: { id: customerId },
    });

    if (!customer && mobileNumber) {
      customer = await prisma.customer.findFirst({
        where: { phone: mobileNumber.trim() },
      });
    }

    if (!customer) {
      return NextResponse.json(
        {
          error:
            "Customer not found. Please register the customer as a lead first.",
        },
        { status: 400 },
      );
    }

    // 3. Unique quotation number generation with retry loop
    let attempts = 0;
    const maxAttempts = 5;
    let result = null;

    while (attempts < maxAttempts) {
      try {
        result = await prisma.$transaction(async (tx) => {
          const parentQuotationId = body.parentQuotationId || null;
          let quotationNumber = "";
          let calculatedVersion = 1;

          if (parentQuotationId) {
            const parentQuo = await tx.quotation.findFirst({
              where: { id: parentQuotationId },
              select: {
                id: true,
                version: true,
                quotationNumber: true,
                customerId: true,
              },
            });
            if (parentQuo) {
              const maxVerQuo = await tx.quotation.findFirst({
                where: {
                  quotationNumber: parentQuo.quotationNumber,
                  customerId: parentQuo.customerId,
                },
                orderBy: { version: "desc" },
                select: { version: true },
              });
              calculatedVersion =
                Math.max(parentQuo.version || 1, maxVerQuo?.version || 1) + 1;
              quotationNumber = parentQuo.quotationNumber;

              await tx.quotation.updateMany({
                where: {
                  quotationNumber,
                  customerId: parentQuo.customerId,
                },
                data: { isLatestVersion: false },
              });
            }
          }

          if (!quotationNumber) {
            quotationNumber = await generateNextQuotationNumber(tx);
          }

          // Map Category Enum
          let dbCategory: any = "SOLAR_SYSTEM";
          const catUpper = String(categoryStr).toUpperCase();
          if (catUpper.includes("HEATER")) dbCategory = "SOLAR_WATER_HEATER";
          else if (catUpper.includes("PUMP")) dbCategory = "SOLAR_WATER_PUMP";
          else if (catUpper.includes("LIGHT"))
            dbCategory = "SOLAR_STREET_LIGHT";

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

          const solSpec = body.solarSystemQuotation || {};
          const wpSpec = body.waterPumpQuotation || {};
          const whSpec = body.waterHeaterQuotation || {};
          const slSpec = body.streetLightQuotation || {};

          const plantCostVal = Number(
            wpSpec.plantCost ||
              body.plantCost ||
              whSpec.unitPrice ||
              body.unitPrice ||
              0,
          );
          const cameraCostVal = Number(
            wpSpec.solarCameraCost || body.solarCameraCost || 0,
          );
          const unitPriceVal = Number(
            whSpec.unitPrice ||
              slSpec.rate ||
              body.unitPrice ||
              body.plantCost ||
              0,
          );
          const subtotalVal = Number(body.subtotal || body.amount || 0);

          const applySubsidyVal = Boolean(body.applySubsidy);
          const subsidySchemeVal = applySubsidyVal
            ? String(body.subsidyScheme || solSpec.subsidyScheme || "")
            : "";
          const subsidyAmountVal = applySubsidyVal
            ? Number(body.subsidyAmount || solSpec.subsidyAmount || 0)
            : 0;

          const finalQuotedVal = Number(
            body.finalQuotedAmount ||
              body.finalAmount ||
              body.totalProjectCost ||
              0,
          );

          const commCalculation = CommercialCalculationService.calculate({
            category: dbCategory,
            variant: dbVariant,
            systemSizeKw: systemKw,
            finalQuotedAmount: finalQuotedVal,
            ratePerKw: rate,
            plantCost: plantCostVal,
            solarCameraCost: cameraCostVal,
            unitPrice: unitPriceVal,
            quantity: Number(body.quantity || 1),
            discount: 0,
            gstPercent: gstRate,
            additionalCharges: 0,
            applySubsidy: applySubsidyVal,
            subsidyScheme: subsidySchemeVal,
            subsidyAmount: subsidyAmountVal,
            subtotal: subtotalVal,
          });

          const baseSubtotal = commCalculation.subtotal;
          const finalAmount = commCalculation.grandTotal;
          const extraCharges = commCalculation.additionalCharges;

          // Template resolution
          let resolvedTemplateId = body.templateId || null;
          const targetCustomerType = isCommercial
            ? "COMMERCIAL"
            : "RESIDENTIAL";

          if (!resolvedTemplateId) {
            const activeTpl = await tx.quotationTemplate.findFirst({
              where: {
                category: dbCategory,
                variant: dbVariant ?? undefined,
                customerType: targetCustomerType,
                isActive: true,
              },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = activeTpl?.id || null;
          }

          if (!resolvedTemplateId) {
            const activeTplFallback = await tx.quotationTemplate.findFirst({
              where: {
                category: dbCategory,
                variant: dbVariant ?? undefined,
                isActive: true,
              },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = activeTplFallback?.id || null;
          }

          if (!resolvedTemplateId) {
            const fallbackTpl = await tx.quotationTemplate.findFirst({
              where: {
                category: dbCategory,
                customerType: targetCustomerType,
                isActive: true,
              },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = fallbackTpl?.id || null;
          }

          if (!resolvedTemplateId) {
            const fallbackTplNoCustType = await tx.quotationTemplate.findFirst({
              where: { category: dbCategory, isActive: true },
              orderBy: { updatedAt: "desc" },
            });
            resolvedTemplateId = fallbackTplNoCustType?.id || null;
          }

          // Template resolution must strictly stay within the requested product category

          const isSuper =
            user.role === "SUPER_ADMIN" || user.role === "MANAGER";
          const isCityAdmin = user.role === "CITY_ADMIN";
          const requestedStatus = body.status
            ? feStatusToDbStatus(body.status)
            : "DRAFT";

          let statusValue: QuotationStatus = requestedStatus;
          if (isSuper) {
            statusValue = requestedStatus === "DRAFT" ? "DRAFT" : "APPROVED";
          } else if (isCityAdmin) {
            statusValue =
              requestedStatus === "DRAFT" ? "DRAFT" : "PENDING_APPROVAL";
          }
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
              version: calculatedVersion,
              parentQuotationId: parentQuotationId || null,
              isLatestVersion: true,

              // Historical Customer & Document Snapshot
              customerType:
                String(body.customerType || "Residential").toUpperCase() ===
                "COMMERCIAL"
                  ? "COMMERCIAL"
                  : "RESIDENTIAL",
              companyName: body.companyName || null,
              gstNumber: body.gstNumber || null,
              contactPersonName: body.contactPersonName || null,
              // contactPersonDesignation: body.contactPersonDesignation || null,
              customerName:
                body.customerName || body.submittedTo || customer.name,
              customerPhone:
                body.contactNumber || body.customerPhone || customer.phone,
              customerEmail:
                body.email !== undefined && body.email !== null
                  ? body.email.trim() || null
                  : body.customerEmail !== undefined &&
                      body.customerEmail !== null
                    ? body.customerEmail.trim() || null
                    : customer.email || null,
              customerAddress:
                body.address || body.customerAddress || customer.address,
              installationAddress:
                body.installationAddress || body.address || customer.address,
              customerCity:
                body.city ||
                body.customerCity ||
                ((customer as any).city
                  ? (customer as any).city.name
                  : "Chennai"),
              offerValidity: body.offerValidity || body.validity || "15 Days",
              preparedBy: body.preparedBy || user.name,

              // Commercial Single Source of Truth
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
              unitPrice:
                Number(
                  body.unitPrice || whSpec.unitPrice || slSpec.rate || 0,
                ) || null,
              quantity: Number(body.quantity || 1),
              paymentTerms:
                body.paymentTerms ||
                wpSpec.paymentTerms ||
                whSpec.paymentTerms ||
                slSpec.paymentTerms ||
                null,
              status: statusValue,
              notes: body.notes || null,
              internalRemarks: body.internalRemarks || null,
              documentsNeeded: Array.isArray(body.documentsNeeded)
                ? JSON.stringify(
                    body.documentsNeeded

                      .map((d: any) => String(d).trim())
                      .filter(Boolean),
                  )
                : body.documentsNeeded
                  ? String(body.documentsNeeded)
                  : null,
              createdById: user.id,
              issuedAt: body.quotationDate
                ? parseQuotationDateInput(body.quotationDate)
                : new Date(),
              approvedById,
              approvedAt,
              isLocked,
              lockedAt,
              customerId: customer.id,

              // Product Specification Tables
              ...(dbCategory === "SOLAR_SYSTEM" && {
                solarSystemQuotation: {
                  create: {
                    systemCapacity: body.systemCapacity
                      ? String(body.systemCapacity)
                      : systemKw
                        ? String(systemKw)
                        : null,
                    subsidyScheme: body.subsidyScheme || null,
                    serialNumber: body.serialNumber || null,
                    submittedTo: body.submittedTo || customer.name,
                    address: body.address || customer.address,
                    contactNumber: body.contactNumber || customer.phone,
                    ebNumber: body.ebNumber || null,
                    tariff: body.tariff || null,
                    sanctionedLoad: body.sanctionedLoad
                      ? parseFloat(String(body.sanctionedLoad))
                      : null,
                    sanctionedLoadUnit: body.sanctionedLoadUnit || "kW",
                    exportConfiguration:
                      body.exportConfiguration || "Net Metering",
                    zeroExportDevice:
                      body.exportConfiguration === "Zero Export"
                        ? body.zeroExportDevice || "Included"
                        : body.zeroExportDevice || null,
                    ebSanctionUpgradeRequired: Boolean(
                      body.ebSanctionUpgradeRequired,
                    ),
                    currentEbSanctionedLoad:
                      body.ebSanctionUpgradeRequired &&
                      body.currentEbSanctionedLoad
                        ? parseFloat(String(body.currentEbSanctionedLoad))
                        : null,
                    requiredEbSanctionedLoad:
                      body.ebSanctionUpgradeRequired &&
                      body.requiredEbSanctionedLoad
                        ? parseFloat(String(body.requiredEbSanctionedLoad))
                        : null,
                    sanctionLoadUpgradeFee:
                      body.ebSanctionUpgradeRequired &&
                      body.sanctionLoadUpgradeFee
                        ? parseFloat(String(body.sanctionLoadUpgradeFee))
                        : null,
                    ebBillFrequency: body.ebBillFrequency || "Monthly",
                    plantCapacity:
                      body.plantCapacity ||
                      (systemKw ? String(systemKw) : null),
                    moduleTechnology:
                      body.moduleTechnology || body.panelBrand || null,
                    mountingStructureTechnology:
                      body.mountingStructureTechnology ||
                      body.structureType ||
                      null,
                    projectType: body.projectType || "Residential",
                    requiredSpace: body.requiredSpace || null,
                    schemeType: body.schemeType || null,
                    reference: body.reference || null,
                    forecastedSolarGeneration:
                      parseFloat(
                        String(
                          body.forecastedSolarGeneration ||
                            body.annualGeneration ||
                            "",
                        ),
                      ) || null,
                    dailyGenerationPerKw:
                      body.dailyGenerationPerKw !== undefined &&
                      body.dailyGenerationPerKw !== null &&
                      body.dailyGenerationPerKw !== "" &&
                      !isNaN(Number(body.dailyGenerationPerKw)) &&
                      Number(body.dailyGenerationPerKw) > 0
                        ? Number(body.dailyGenerationPerKw)
                        : 5,
                    energyRatePerAnnum:
                      parseFloat(
                        String(
                          body.energyRatePerAnnum || body.energyRate || "",
                        ),
                      ) || null,
                    forecastedPaybackMonths:
                      body.forecastedPaybackMonths !== undefined &&
                      body.forecastedPaybackMonths !== null &&
                      body.forecastedPaybackMonths !== ""
                        ? Math.round(Number(body.forecastedPaybackMonths))
                        : body.paybackPeriod !== undefined &&
                            body.paybackPeriod !== null &&
                            body.paybackPeriod !== ""
                          ? Math.round(Number(body.paybackPeriod))
                          : null,
                    plantLife:
                      body.plantLife !== undefined &&
                      body.plantLife !== null &&
                      body.plantLife !== ""
                        ? Number(body.plantLife)
                        : null,
                    monthlySavings: body.monthlySavings
                      ? parseFloat(String(body.monthlySavings))
                      : null,
                    ebBillBeforeSolar:
                      body.ebBillBeforeSolar !== undefined &&
                      body.ebBillBeforeSolar !== null &&
                      body.ebBillBeforeSolar !== ""
                        ? parseFloat(String(body.ebBillBeforeSolar))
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
                      (typeof body.govtApproval === "boolean"
                        ? body.govtApproval
                        : false),
                    ),
                    civilWorkScope: Boolean(
                      body.civilWorkScope ??
                      (typeof body.civilWork === "boolean"
                        ? body.civilWork
                        : false),
                    ),
                    wifiScope: Boolean(body.wifiScope ?? body.wifi),
                    unloadingScope: Boolean(
                      body.unloadingScope ?? body.unloading,
                    ),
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
                    governmentApproval:
                      body.governmentApproval !== undefined
                        ? body.governmentApproval
                        : null,
                    civilWork:
                      body.civilWork !== undefined ? body.civilWork : null,
                    includingCivilWork:
                      body.includingCivilWork !== undefined
                        ? body.includingCivilWork
                        : null,
                    nos:
                      body.nos !== undefined
                        ? body.nos
                        : body.quantity
                          ? String(body.quantity).padStart(2, "0")
                          : null,
                    systemSize:
                      body.systemSize || (systemKw ? String(systemKw) : null),
                    quantity: body.quantity ? Number(body.quantity) : 1,
                    ratePerKw: rate ? rate : null,
                    gst: gstRate ? gstRate : null,
                    additionalCharges: extraCharges ? extraCharges : null,
                    totalAmount: finalAmount,
                    subsidyAmount: body.subsidyAmount
                      ? Number(body.subsidyAmount)
                      : null,
                    offerValidity:
                      body.offerValidity ||
                      (body.validityDays
                        ? `${body.validityDays} Days`
                        : body.validity || null),
                    moduleProductWarranty: body.moduleProductWarranty || null,
                    modulePerformanceWarranty:
                      body.modulePerformanceWarranty || null,
                    inverterWarranty: body.inverterWarranty || null,
                    preparedBy: body.preparedBy || user.name,
                    batteryMake:
                      dbVariant === "OFFGRID" || dbVariant === "HYBRID"
                        ? body.batteryMake || null
                        : null,
                    batteryDescription:
                      dbVariant === "OFFGRID" || dbVariant === "HYBRID"
                        ? body.batteryDescription || null
                        : null,
                    batteryQuantity:
                      dbVariant === "OFFGRID" || dbVariant === "HYBRID"
                        ? body.batteryQuantity
                          ? Number(body.batteryQuantity)
                          : null
                        : null,
                  },
                },
              }),

              ...(dbCategory === "SOLAR_WATER_PUMP" && {
                waterPumpQuotation: {
                  create: {
                    submittedTo: body.submittedTo || customer.name,
                    address: body.address || customer.address,
                    contactNumber: body.contactNumber || customer.phone,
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
                    pumpQuantity: body.pumpQuantity
                      ? Number(body.pumpQuantity)
                      : 1,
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
                },
              }),

              ...(dbCategory === "SOLAR_WATER_HEATER" && {
                waterHeaterQuotation: {
                  create: {
                    submittedTo: body.submittedTo || customer.name,
                    address: body.address || customer.address,
                    contactNumber: body.contactNumber || customer.phone,
                    preparedBy: body.preparedBy || user.name,
                    capacityLpd: body.capacityLpd
                      ? Number(body.capacityLpd)
                      : null,
                    collectorType: body.collectorType || null,
                    innerTankMaterial: body.innerTankMaterial || null,
                    outerTankMaterial: body.outerTankMaterial || null,
                    insulation: body.insulation || null,
                    standFrame: body.standFrame || null,
                    backupHeater: body.backupHeater || null,
                    systemCost: baseSubtotal,
                    gst: gstRate,
                    installationCharges: extraCharges,
                    totalAmount: finalAmount,
                    offerValidity: body.offerValidity || body.validity || null,
                    heatingCoil: body.heatingCoil || null,
                    heatingCoilKw: body.heatingCoilKw
                      ? Number(body.heatingCoilKw)
                      : null,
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
                  },
                },
              }),

              ...(dbCategory === "SOLAR_STREET_LIGHT" && {
                streetLightQuotation: {
                  create: {
                    submittedTo: body.submittedTo || customer.name,
                    address: body.address || customer.address,
                    contactNumber: body.contactNumber || customer.phone,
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
                    pvPanelType:
                      body.pvPanelType || slSpec.pvPanelType || "Mono",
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
                    //   transportAndInstallation:
                    //     body.transportAndInstallation || null,
                    // } as any,
                    transportAndInstallation:
                      body.transportAndInstallation || null,
                    lightModel: body.lightModel || null,
                    ledDescription: body.ledDescription || null,
                    solarPanelQty: body.solarPanelQty
                      ? Number(body.solarPanelQty)
                      : 1,
                    batteryQty: body.batteryQty ? Number(body.batteryQty) : 1,
                    ledQty: body.ledQty ? Number(body.ledQty) : 1,
                    poleQty: body.poleQty ? Number(body.poleQty) : 1,
                  } as any,
                },
              }),

              // Quotation Components (1:N)
              ...(Array.isArray(body.components) &&
                body.components.length > 0 && {
                  components: {
                    create: body.components.map((c: any, index: number) => ({
                      componentName:
                        c.componentName || c.name || `Component ${index + 1}`,
                      make: c.make || c.brand || null,
                      description: c.description || c.spec || null,
                      quantity: c.quantity ? String(c.quantity) : null,
                      displayOrder:
                        c.displayOrder !== undefined
                          ? Number(c.displayOrder)
                          : index,
                    })),
                  },
                }),

              // Quotation Timelines (1:N)
              ...(Array.isArray(body.timelines) &&
                body.timelines.length > 0 && {
                  timelines: {
                    create: body.timelines.map((t: any, index: number) => ({
                      stageName: t.stageName || t.stage || `Stage ${index + 1}`,
                      durationDays: Number(t.durationDays || t.days || 0),
                      displayOrder:
                        t.displayOrder !== undefined
                          ? Number(t.displayOrder)
                          : index,
                    })),
                  },
                }),
            },
            include: {
              customer: { include: { city: true } },
              createdBy: { select: { name: true, role: true } },
              approvedBy: { select: { name: true } },
              solarSystemQuotation: true,
              waterPumpQuotation: true,
              waterHeaterQuotation: true,
              streetLightQuotation: true,
              components: { orderBy: { displayOrder: "asc" } },
              timelines: { orderBy: { displayOrder: "asc" } },
            },
          });

          // History log
          await tx.quotationApprovalHistory.create({
            data: {
              quotationId: newQuo.id,
              performedById: user.id,
              action: "Quotation Created",
              remarks:
                statusValue === "APPROVED"
                  ? "Initial quotation created and released internally."
                  : "Initial quotation draft created.",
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

          const targetCustomerStage =
            statusValue === "APPROVED"
              ? PipelineStage.QUOTATION_APPROVED
              : PipelineStage.QUOTATION_DRAFTED;
          await tx.customer.update({
            where: { id: customer.id },
            data: {
              currentStage: targetCustomerStage,
              ...(body.companyName && { companyName: body.companyName }),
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

          await tx.pipelineHistory.create({
            data: {
              customerId: customer.id,
              fromStage: customer.currentStage,
              toStage: targetCustomerStage,
              changedById: user.id,
              note: `Quotation ${quotationNumber} created.`,
            },
          });

          if (statusValue === "APPROVED") {
            await ensureProjectForApprovedQuotation(newQuo.id, user.id, tx);
          }

          return newQuo;
        });

        break;
      } catch (err: any) {
        const isDuplicate =
          err?.message === "Duplicate number found" || err?.code === "P2002";
        if (isDuplicate) {
          attempts++;
          if (attempts >= maxAttempts) {
            throw new Error(
              "Could not generate a unique quotation number. Please try submitting again.",
            );
          }
          await new Promise((resolve) =>
            setTimeout(resolve, Math.random() * 50 + 20),
          );
        } else {
          console.error("❌ Prisma quotation.create Error:", err);
          throw err;
        }
      }
    }

    return NextResponse.json(mapDbQuotationToFe(result));
  } catch (error: any) {
    console.error("❌ Error creating quotation:", error);
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Session expired or unauthorized. Please log in again." },
        { status: 401 },
      );
    }
    if (error?.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Insufficient permissions to create quotation." },
        { status: 403 },
      );
    }
    return NextResponse.json(
      { error: error?.message || "Failed to create quotation" },
      { status: 500 },
    );
  }
}
