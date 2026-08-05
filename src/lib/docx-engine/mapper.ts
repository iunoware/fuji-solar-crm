/**
 * FUJI SOLAR CRM - Centralized Document Data Mapper & Validation Engine
 * 
 * Provides strongly typed DocumentData interface, category-scoped context builders,
 * field-by-field validation, commercial total consistency verification, and diagnostic logger.
 */

import { numberToWordsIndian, formatRupees, CommercialCalculationService } from "@/lib/commercial-engine";
import { dbStatusToFeStatus } from "@/lib/quotation-utils";

// ── Strongly Typed Document Data Interfaces ───────────────────────────────────

export interface CustomerSnapshotData {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  customer_city: string;
  installation_address: string;
  lead_source: string;
  channel_partner: string;
}

export interface QuotationMasterData {
  quotation_number: string;
  quotation_date: string;
  validity: string;
  version: string;
  quotation_version: string;
  status: string;
  notes: string;
  internal_remarks: string;
  prepared_by: string;
  preparedBy: string;
  created_by: string;
  approved_by: string;
  document_status: string;
  revision_code: string;
  revision_notes: string;
  project_code: string;
  project_name: string;
}

export interface CommercialData {
  subtotal: string;
  amount: string;
  discount: string;
  gst: string;
  gst_amount: string;
  additional_charges: string;
  subsidy_amount: string;
  taxable_amount: string;
  total_project_cost: string;
  net_investment: string;
  final_amount: string;
  grand_total: string;
  amount_in_words: string;
  rate_per_kw: string;
  unit_price: string;
  quantity: string;
  payment_terms: string;
  // Raw numeric values for commercial validation
  rawSubtotal: number;
  rawDiscount: number;
  rawGstRate: number;
  rawGstAmount: number;
  rawAdditionalCharges: number;
  rawSubsidyAmount: number;
  rawTotalProjectCost: number;
  rawGrandTotal: number;
}

export interface SolarSystemData {
  system_kw: string;
  variant: string;
  project_type: string;
  subsidy_scheme: string;
  panel_brand: string;
  panel_wattage: string;
  panel_quantity: string;
  inverter_brand: string;
  inverter_model: string;
  structure_type: string;
  battery: string;
  battery_make: string;
  battery_description: string;
  battery_quantity: string;
  annual_generation: string;
  monthly_savings: string;
  payback_period: string;
  plant_life: string;
  eb_number: string;
  tariff: string;
  plant_capacity: string;
  required_space: string;
  scheme_type: string;
  reference: string;
  serial_number: string;
  government_approval: string;
  civil_work: string;
  energy_rate: string;
  eb_bill_before_solar: string;
  eb_bill_after_solar: string;
  module_product_warranty: string;
  module_performance_warranty: string;
  inverter_warranty: string;
  submitted_to: string;
}

export interface WaterPumpData {
  pump_capacity: string;
  pump_type: string;
  head_in_meters: string;
  discharge_lpd: string;
  motor_rating_hp: string;
  pv_module_capacity: string;
  controller_type: string;
  pump_warranty: string;
  plant_cost: string;
  solar_camera_cost: string;
  total_installed_capacity_wp: string;
  annexure_text: string;
  unit_consists: string;
  gi_structure_height: string;
  civil_scope: string;
  plumbing_scope: string;
  time_required: string;
  space_required: string;
}

export interface WaterHeaterData {
  heater_capacity: string;
  tank_type: string;
  tube_type: string;
  inner_tank_thickness: string;
  outer_tank_material: string;
  insulation: string;
  stand_material: string;
  backup_heater: string;
  heating_coil: string;
  heating_coil_kw: string;
  delivery_terms: string;
  installation_charges: string;
  heater_warranty: string;
}

export interface StreetLightData {
  light_pole: string;
  light_battery: string;
  light_panel: string;
  light_led_wattage: string;
  light_backup: string;
  lumens: string;
  luminaire_type: string;
  battery_life: string;
  led_life: string;
  transport_and_installation: string;
}

export interface ComponentItemData {
  index: number;
  component_name: string;
  make: string;
  description: string;
  quantity: string;
  display_order: number;
}

export interface TimelineItemData {
  index: number;
  stage_name: string;
  duration_days: number;
  display_order: number;
  stage: string;
  duration: string;
  description: string;
}

export interface CompanyData {
  company_name: string;
  company_phone: string;
  company_email: string;
  company_address: string;
  warranty: string;
}

export interface DocumentData {
  category: string;
  customer: CustomerSnapshotData;
  quotation: QuotationMasterData;
  commercial: CommercialData;
  company: CompanyData;
  technical: Record<string, string>;
  components: ComponentItemData[];
  timelines: TimelineItemData[];
  // Flat key-value map for Docxtemplater context
  flattened: Record<string, any>;
}

export interface DataValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// ── Centralized Builder Function ──────────────────────────────────────────────

export function buildDocumentData(quotationRecord: any): DocumentData {
  const qAny = quotationRecord || {};
  const categoryStr = String(qAny.category || "SOLAR_SYSTEM").toUpperCase();

  // 1. Customer Snapshot (Direct read from saved quotation snapshot columns)
  const customerObj = qAny.customer || {};
  const customer: CustomerSnapshotData = {
    customer_name: qAny.customerName || customerObj.name || "",
    customer_phone: qAny.customerPhone || customerObj.phone || "",
    customer_email: qAny.customerEmail || customerObj.email || "",
    customer_address: qAny.customerAddress || customerObj.address || "",
    customer_city: qAny.customerCity || customerObj.city?.name || qAny.city || "",
    installation_address: qAny.installationAddress || qAny.customerAddress || customerObj.address || "",
    lead_source: customerObj.source || "Direct",
    channel_partner: customerObj.channelPartner?.name || "Direct",
  };

  // 2. Quotation Master Information
  const quotationDateStr = qAny.issuedAt
    ? new Date(qAny.issuedAt).toISOString().split("T")[0]
    : qAny.createdAt
    ? new Date(qAny.createdAt).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  const sol = qAny.solarSystemQuotation;
  const wp = qAny.waterPumpQuotation;
  const wh = qAny.waterHeaterQuotation;
  const sl = qAny.streetLightQuotation;

  const wpAny = wp as any;
  const whAny = wh as any;
  const slAny = sl as any;

  const preparedByName =
    sol?.preparedBy ||
    wpAny?.preparedBy ||
    whAny?.preparedBy ||
    slAny?.preparedBy ||
    qAny.createdBy?.name ||
    "Fuji Solar Representative";

  const approvedByName =
    qAny.approvedBy?.name ||
    (qAny.status === "APPROVED" ? "Super Admin" : "Pending Approval");

  const quotationVerStr = qAny.version ? `V${qAny.version}` : "V1";

  const quotation: QuotationMasterData = {
    quotation_number: qAny.quotationNumber || "",
    quotation_date: quotationDateStr,
    validity: qAny.validity || sol?.offerValidity || whAny?.offerValidity || slAny?.offerValidity || "15 Days",
    version: quotationVerStr,
    quotation_version: quotationVerStr,
    status: dbStatusToFeStatus(qAny.status || "DRAFT"),
    notes: qAny.notes || "",
    internal_remarks: qAny.internalRemarks || "",
    prepared_by: preparedByName,
    preparedBy: preparedByName,
    created_by: qAny.createdBy?.name || "System",
    approved_by: approvedByName,
    document_status: qAny.documentStatus || "NOT_GENERATED",
    revision_code: qAny.revisionCode || "R0",
    revision_notes: qAny.revisionNotes || "Initial Proposal",
    project_code: qAny.project?.projectCode || "N/A",
    project_name: qAny.project?.projectName || "N/A",
  };

  // 3. Commercial Calculations: Direct Read from Master Quotation Single Source of Truth
  const rawSubtotal = Number(qAny.amount || 0);
  const rawDiscount = Number(qAny.discount || 0);
  const rawGstRate = Number(qAny.gst || 0);
  const rawGstAmount = Number(qAny.gstAmount || Math.round((rawSubtotal - rawDiscount) * (rawGstRate / 100)));
  const rawAdditionalCharges = Number(qAny.additionalCharges || 0);
  const rawSubsidyAmount = Number(qAny.subsidyAmount ?? sol?.subsidyAmount ?? 0);
  const rawTotalProjectCost = Number(qAny.totalProjectCost || (rawSubtotal - rawDiscount + rawGstAmount + rawAdditionalCharges));
  const rawGrandTotal = Number(qAny.finalAmount || (rawTotalProjectCost - rawSubsidyAmount));
  const ratePerKwNum = Number(qAny.ratePerKw || sol?.ratePerKw || 0);

  const commercial: CommercialData = {
    subtotal: formatRupees(rawSubtotal),
    amount: formatRupees(rawSubtotal),
    discount: formatRupees(rawDiscount),
    gst: String(rawGstRate),
    gst_amount: formatRupees(rawGstAmount),
    additional_charges: formatRupees(rawAdditionalCharges),
    subsidy_amount: formatRupees(rawSubsidyAmount),
    taxable_amount: formatRupees(Number(qAny.taxableAmount || (rawSubtotal - rawDiscount))),
    total_project_cost: formatRupees(rawTotalProjectCost),
    net_investment: formatRupees(rawGrandTotal),
    final_amount: formatRupees(rawGrandTotal),
    grand_total: formatRupees(rawGrandTotal),
    amount_in_words: qAny.amountInWords || numberToWordsIndian(rawGrandTotal),
    rate_per_kw: ratePerKwNum > 0 ? formatRupees(ratePerKwNum) : "₹ 0",
    unit_price: formatRupees(Number(qAny.unitPrice || 0)),
    quantity: String(qAny.quantity || 1),
    payment_terms:
      qAny.paymentTerms ||
      wpAny?.paymentTerms ||
      whAny?.paymentTerms ||
      slAny?.paymentTerms ||
      "Standard Milestone Payments",
    rawSubtotal,
    rawDiscount,
    rawGstRate,
    rawGstAmount,
    rawAdditionalCharges,
    rawSubsidyAmount,
    rawTotalProjectCost,
    rawGrandTotal,
  };

  // 4. Company & Warranty Information
  const company: CompanyData = {
    company_name: "Fuji Solar",
    company_phone: "+91 98765 43210",
    company_email: "info@fujisolar.com",
    company_address: "Chennai, Tamil Nadu, India",
    warranty:
      qAny.warranty ||
      wpAny?.warranty ||
      whAny?.warranty ||
      slAny?.warranty ||
      "5 Years Comprehensive System Warranty",
  };

  // 5. Relational Components & Timelines
  const componentsList = Array.isArray(qAny.components) ? qAny.components : [];
  const components: ComponentItemData[] = componentsList.map((c: any, i: number) => ({
    index: i + 1,
    component_name: c.componentName || "",
    make: c.make || "—",
    description: c.description || "—",
    quantity: String(c.quantity || "1"),
    display_order: c.displayOrder || i + 1,
  }));

  const timelinesList = Array.isArray(qAny.timelines) ? qAny.timelines : [];
  const timelines: TimelineItemData[] = timelinesList.map((t: any, i: number) => {
    const days = Number(t.durationDays || 1);
    const dayStr = `${days} Day${days > 1 ? "s" : ""}`;
    return {
      index: i + 1,
      stage_name: t.stageName || "",
      duration_days: days,
      display_order: t.displayOrder || i + 1,
      stage: t.stageName || "",
      duration: dayStr,
      description: dayStr,
    };
  });

  // 6. Category-Scoped Technical Specs (Remove unused placeholder groups)
  const technical: Record<string, string> = {};

  if (categoryStr.includes("SOLAR_SYSTEM") || categoryStr.includes("SOLAR SYSTEM")) {
    const panelComp = components.find((c) => c.component_name.toLowerCase().includes("pv") || c.component_name.toLowerCase().includes("panel"));
    const inverterComp = components.find((c) => c.component_name.toLowerCase().includes("inverter"));
    const batteryComp = components.find((c) => c.component_name.toLowerCase().includes("battery"));
    const structComp = components.find((c) => c.component_name.toLowerCase().includes("structure"));

    const solarData: SolarSystemData = {
      system_kw: sol?.systemCapacity ? `${sol.systemCapacity} KW` : `${sol?.systemSize || 0} KW`,
      variant: qAny.variant || "On Grid",
      project_type: sol?.projectType || "Residential",
      subsidy_scheme: sol?.subsidyScheme || "PM Surya Ghar Yojana",
      panel_brand: panelComp?.make || sol?.moduleTechnology || "",
      panel_wattage: panelComp?.description || "",
      panel_quantity: panelComp?.quantity ? String(panelComp.quantity) : "",
      inverter_brand: inverterComp?.make || "",
      inverter_model: inverterComp?.description || "",
      structure_type: sol?.mountingStructureTechnology || structComp?.description || structComp?.make || "",
      battery: (sol?.batteryMake || sol?.batteryQuantity || batteryComp) ? "Yes" : "No",
      battery_make: sol?.batteryMake || batteryComp?.make || "N/A",
      battery_description: sol?.batteryDescription || batteryComp?.description || "N/A",
      battery_quantity: sol?.batteryQuantity ? String(sol.batteryQuantity) : batteryComp?.quantity || "0",
      annual_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
      monthly_savings:
        sol?.ebBillBeforeSolar && sol?.ebBillAfterSolar
          ? formatRupees(Number(sol.ebBillBeforeSolar) - Number(sol.ebBillAfterSolar))
          : "",
      payback_period: sol?.forecastedPaybackMonths
        ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years`
        : "",
      plant_life: "25 Years",
      eb_number: sol?.ebNumber || "N/A",
      tariff: sol?.tariff || "",
      plant_capacity: sol?.plantCapacity || sol?.systemCapacity || "",
      required_space: sol?.requiredSpace || "",
      scheme_type: sol?.schemeType || "",
      reference: sol?.reference || "",
      serial_number: sol?.serialNumber || "N/A",
      government_approval: sol?.governmentApproval || "",
      civil_work: sol?.civilWork || "",
      energy_rate: sol?.energyRatePerAnnum ? formatRupees(Number(sol.energyRatePerAnnum)) : "",
      eb_bill_before_solar: sol?.ebBillBeforeSolar ? formatRupees(Number(sol.ebBillBeforeSolar)) : "",
      eb_bill_after_solar: sol?.ebBillAfterSolar ? formatRupees(Number(sol.ebBillAfterSolar)) : "",
      module_product_warranty: sol?.moduleProductWarranty || "",
      module_performance_warranty: sol?.modulePerformanceWarranty || "",
      inverter_warranty: sol?.inverterWarranty || "",
      submitted_to: sol?.submittedTo || customer.customer_name,
    };
    Object.assign(technical, solarData);
  } else if (categoryStr.includes("WATER_PUMP") || categoryStr.includes("WATER PUMP")) {
    const wpData: WaterPumpData = {
      pump_capacity: wpAny?.pumpCapacity || "5 HP",
      pump_type: wpAny?.pumpType || "Submersible Pump",
      head_in_meters: wpAny?.headInMeters ? `${wpAny.headInMeters} M` : "80 M",
      discharge_lpd: wpAny?.dischargeLpd ? `${wpAny.dischargeLpd} LPD` : "50,000 LPD",
      motor_rating_hp: wpAny?.motorRatingHp ? `${wpAny.motorRatingHp} HP` : "5 HP",
      pv_module_capacity: wpAny?.pvModuleCapacity || "4860 Wp",
      controller_type: wpAny?.controllerType || "MPPT Solar Controller",
      pump_warranty: wpAny?.warranty || "3 Years",
      plant_cost: formatRupees(rawSubtotal),
      solar_camera_cost: "₹ 0",
      total_installed_capacity_wp: wpAny?.pvModuleCapacity || "4860 Wp",
      annexure_text: wpAny?.annexureText || "Standard Technical Specifications Annexure",
      unit_consists: wpAny?.unitConsists || "Solar Pump, Controller, PV Modules, Mounting Structure",
      gi_structure_height: wpAny?.giStructureHeight || "3 Meters",
      civil_scope: wpAny?.civilScope || "Civil Foundation Included",
      plumbing_scope: wpAny?.plumbingScope || "Plumbing and HD Delivery Pipes Included",
      time_required: wpAny?.timeRequired || "7 Days",
      space_required: wpAny?.spaceRequired || "300 Sq. Ft.",
    };
    Object.assign(technical, wpData);
  } else if (categoryStr.includes("WATER_HEATER") || categoryStr.includes("WATER HEATER")) {
    const whData: WaterHeaterData = {
      heater_capacity: whAny?.capacityLpd ? `${whAny.capacityLpd} Liters` : "200 Liters",
      tank_type: whAny?.innerTankMaterial || "Stainless Steel SS-304",
      tube_type: whAny?.collectorType || "Three-Target Vacuum Tubes",
      inner_tank_thickness: "1.2 mm",
      outer_tank_material: whAny?.outerTankMaterial || "Powder Coated GI",
      insulation: whAny?.insulation || "High Density PUF Insulation",
      stand_material: whAny?.standFrame || "Galvanized Steel Frame",
      backup_heater: whAny?.backupHeater || "2kW Electrical Backup Coil",
      heating_coil: whAny?.heatingCoil || "Copper Heating Element",
      heating_coil_kw: whAny?.heatingCoilKw ? `${whAny.heatingCoilKw} kW` : "2 kW",
      delivery_terms: whAny?.deliveryTerms || "Immediate Delivery",
      installation_charges: whAny?.installationCharges ? formatRupees(Number(whAny.installationCharges)) : "₹ 0",
      heater_warranty: whAny?.warranty || "5 Years",
    };
    Object.assign(technical, whData);
  } else if (categoryStr.includes("STREET_LIGHT") || categoryStr.includes("STREET LIGHT")) {
    const slData: StreetLightData = {
      light_pole: slAny?.poleHeight || "6m Octagonal GI Pole",
      light_battery: slAny?.batteryLife || "LiFePO4 12V 36Ah",
      light_panel: slAny?.pvPanelWattage ? `${slAny.pvPanelWattage}W Monocrystalline` : "75W Monocrystalline",
      light_led_wattage: slAny?.wattage ? `${slAny.wattage}W LED Light` : "30W LED Light",
      light_backup: slAny?.autonomyDays ? `${slAny.autonomyDays} Days Autonomy` : "3 Days Autonomy",
      lumens: slAny?.lumens ? `${slAny.lumens} Lumens` : "3600 Lumens",
      luminaire_type: slAny?.luminaireType || "Integrated All-in-One Solar LED",
      battery_life: slAny?.batteryLife || "5 Years Battery Life",
      led_life: slAny?.ledLife || "50,000 Hours LED Life",
      transport_and_installation: slAny?.transportAndInstallation || "Transport & Pole Mounting Included",
    };
    Object.assign(technical, slData);
  }

  // Extract panel and inverter components for automatic derivation (Issue 2)
  const panelCompObj = components.find((c) => c.component_name.toLowerCase().includes("pv") || c.component_name.toLowerCase().includes("panel"));
  const inverterCompObj = components.find((c) => c.component_name.toLowerCase().includes("inverter"));
  const batteryCompObj = components.find((c) => c.component_name.toLowerCase().includes("battery"));
  const structCompObj = components.find((c) => c.component_name.toLowerCase().includes("structure"));

  // 7. Flatten all properties into single object for Docxtemplater context
  const flattened: Record<string, any> = {
    ...customer,
    ...quotation,
    ...commercial,
    ...company,
    ...technical,
    components,
    timelines,

    // Issue 1: Quotation Version
    quotation_version: quotationVerStr,
    version: quotationVerStr,
    ver: quotationVerStr,

    // Issue 2: Module Technology
    module_technology: sol?.moduleTechnology || panelCompObj?.make || panelCompObj?.description || "",

    // Issue 3: Derived Component Summary Section
    solar_panel_make: panelCompObj?.make || sol?.moduleTechnology || "",
    solar_panel_brand: panelCompObj?.make || sol?.moduleTechnology || "",
    solar_panel_description: panelCompObj?.description || "",
    solar_panel_quantity: panelCompObj?.quantity ? String(panelCompObj.quantity) : "",

    panel_make: panelCompObj?.make || sol?.moduleTechnology || "",
    panel_brand: panelCompObj?.make || sol?.moduleTechnology || "",
    panel_description: panelCompObj?.description || "",
    panel_wattage: panelCompObj?.description || "",
    panel_quantity: panelCompObj?.quantity ? String(panelCompObj.quantity) : "",

    inverter_make: inverterCompObj?.make || "",
    inverter_brand: inverterCompObj?.make || "",
    inverter_description: inverterCompObj?.description || "",
    inverter_model: inverterCompObj?.description || "",
    inverter_quantity: inverterCompObj?.quantity ? String(inverterCompObj.quantity) : "",

    // Issue 3: Remaining Fields & Aliases
    gst_percentage: String(rawGstRate) + "%",
    gst_rate: String(rawGstRate) + "%",
    gst_percent: String(rawGstRate) + "%",
    mounting_structure_technology: sol?.mountingStructureTechnology || structCompObj?.description || structCompObj?.make || "",
    mounting_structure: sol?.mountingStructureTechnology || structCompObj?.description || structCompObj?.make || "",
    structure_type: sol?.mountingStructureTechnology || structCompObj?.description || structCompObj?.make || "",
    structure: sol?.mountingStructureTechnology || structCompObj?.description || structCompObj?.make || "",
    forecasted_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
    forecasted_solar_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
    annual_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
    annual_yield: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
    estimated_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "",
    energy_rate_per_annum: sol?.energyRatePerAnnum ? formatRupees(Number(sol.energyRatePerAnnum)) : "",
    energy_rate: sol?.energyRatePerAnnum ? formatRupees(Number(sol.energyRatePerAnnum)) : "",
    forecasted_payback_months: sol?.forecastedPaybackMonths ? `${sol.forecastedPaybackMonths} Months (${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years)` : "",
    forecasted_payback: sol?.forecastedPaybackMonths ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years` : "",
    payback_period: sol?.forecastedPaybackMonths ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years` : "",
    payback_years: sol?.forecastedPaybackMonths ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years` : "",
    payback: sol?.forecastedPaybackMonths ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years` : "",
    battery_warranty: (sol?.batteryMake || sol?.batteryQuantity || batteryCompObj) ? (sol?.batteryDescription || "Included") : "N/A (On-Grid)",

    // Additional Aliases
    system_capacity: technical.system_kw || sol?.systemCapacity || "",
    system_size: technical.system_kw || sol?.systemCapacity || "",
    capacity: technical.system_kw || sol?.systemCapacity || "",
    customer_mobile: customer.customer_phone,
    contact_number: customer.customer_phone,
    phone: customer.customer_phone,
    name: customer.customer_name,
    email: customer.customer_email,
    address: customer.customer_address,
    city: customer.customer_city,
    date: quotation.quotation_date,
    valid_until: quotation.validity,
    total: commercial.grand_total,
    net_total: commercial.grand_total,
    rate: commercial.rate_per_kw,
    project_code: quotation.project_code,
    project_name: quotation.project_name,
  };

  return {
    category: categoryStr,
    customer,
    quotation,
    commercial,
    company,
    technical,
    components,
    timelines,
    flattened,
  };
}

// ── Validation Engine ─────────────────────────────────────────────────────────

export function validateDocumentData(docData: DocumentData): DataValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const { customer, quotation, commercial, category } = docData;

  // 1. Customer Snapshot Required Fields
  if (!customer.customer_name || customer.customer_name.trim() === "") {
    errors.push("Customer Name is required.");
  }
  if (!customer.customer_phone || customer.customer_phone.trim() === "") {
    warnings.push("Customer Phone number is missing.");
  }
  if (!customer.customer_address || customer.customer_address.trim() === "") {
    warnings.push("Customer Address is missing.");
  }

  // 2. Quotation Master Required Fields
  if (!quotation.quotation_number || quotation.quotation_number.trim() === "") {
    errors.push("Quotation Number is required.");
  }
  if (!quotation.prepared_by || quotation.prepared_by.trim() === "") {
    warnings.push("Prepared By field is missing.");
  }

  // 3. Commercial Total Consistency Check
  if (commercial.rawSubtotal <= 0) {
    warnings.push(
      `Commercial values warning for quotation ${quotation.quotation_number}: Subtotal is ₹0.`
    );
  }
  if (commercial.rawGrandTotal <= 0) {
    warnings.push(
      `Commercial values warning for quotation ${quotation.quotation_number}: Grand Total is ₹0.`
    );
  }

  // Commercial Total Consistency Check via CommercialCalculationService
  const commValidation = CommercialCalculationService.validate(
    {
      subtotal: commercial.rawSubtotal,
      discount: commercial.rawDiscount,
      gstAmount: commercial.rawGstAmount,
      additionalCharges: commercial.rawAdditionalCharges,
      subsidyAmount: commercial.rawSubsidyAmount,
      totalProjectCost: commercial.rawTotalProjectCost,
      grandTotal: commercial.rawGrandTotal,
    },
    {
      category: category,
      discount: commercial.rawDiscount,
      gstPercent: commercial.rawGstRate,
      additionalCharges: commercial.rawAdditionalCharges,
      subsidyAmount: commercial.rawSubsidyAmount,
      subtotal: commercial.rawSubtotal,
    }
  );

  if (!commValidation.isValid) {
    commValidation.discrepancies.forEach((d) => {
      errors.push(
        `Commercial calculation mismatch in '${d.field}': Stored = ${formatRupees(d.stored)}, Expected = ${formatRupees(d.expected)}, Difference = ${formatRupees(d.difference)}`
      );
    });
  }

  // 4. Relational Component & Timeline Checks
  const isSolar = category.includes("SOLAR_SYSTEM") || category.includes("SOLAR SYSTEM");
  const isPump = category.includes("WATER_PUMP") || category.includes("WATER PUMP");

  if ((isSolar || isPump) && docData.components.length === 0) {
    errors.push(`Quotation category '${category}' requires at least one relational component row.`);
  }

  if (isSolar && docData.timelines.length === 0) {
    errors.push(`Solar System quotation requires at least one project execution timeline stage.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// ── Development Placeholder Logger ───────────────────────────────────────────

export function logPlaceholderMappings(docData: DocumentData): void {
  if (process.env.NODE_ENV === "test") return;

  console.log(`\n════════════════════════════════════════════════════════════════`);
  console.log(`📋 [DOCX MAPPER LOG] Mapping context for '${docData.quotation.quotation_number}' [Category: ${docData.category}]`);
  console.log(`════════════════════════════════════════════════════════════════`);

  console.log(`👤 [Customer Snapshot]:`);
  Object.entries(docData.customer).forEach(([k, v]) => console.log(`   • ${k}: "${v}"`));

  console.log(`📄 [Quotation Master]:`);
  Object.entries(docData.quotation).forEach(([k, v]) => console.log(`   • ${k}: "${v}"`));

  console.log(`💰 [Commercial Output]:`);
  console.log(`   • Subtotal: ${docData.commercial.subtotal}`);
  console.log(`   • Discount: ${docData.commercial.discount}`);
  console.log(`   • GST Rate: ${docData.commercial.gst}% (${docData.commercial.gst_amount})`);
  console.log(`   • Additional Charges: ${docData.commercial.additional_charges}`);
  console.log(`   • Subsidy: ${docData.commercial.subsidy_amount}`);
  console.log(`   • Total Project Cost: ${docData.commercial.total_project_cost}`);
  console.log(`   • Grand Total / Net Investment: ${docData.commercial.grand_total}`);

  console.log(`⚙️ [Category Technical Specs]:`);
  Object.entries(docData.technical).forEach(([k, v]) => console.log(`   • ${k}: "${v}"`));

  console.log(`🧩 [Components Table] (${docData.components.length} items):`);
  docData.components.forEach((c) =>
    console.log(`   [${c.index}] ${c.component_name} | Make: ${c.make} | Qty: ${c.quantity}`)
  );

  console.log(`📅 [Timelines Table] (${docData.timelines.length} items):`);
  docData.timelines.forEach((t) =>
    console.log(`   [${t.index}] ${t.stage_name} | Duration: ${t.duration}`)
  );

  console.log(`════════════════════════════════════════════════════════════════\n`);
}
