/**
 * FUJI SOLAR CRM - Centralized Document Data Mapper & Validation Engine
 *
 * Provides strongly typed DocumentData interface, category-scoped context builders,
 * field-by-field validation, commercial total consistency verification, and diagnostic logger.
 */

import {
  numberToWordsIndian,
  formatRupees,
  formatEnergyRate,
  CommercialCalculationService,
} from "@/lib/commercial-engine";
import { dbStatusToFeStatus, formatQuotationDate } from "@/lib/quotation-utils";

// export function formatEbBillAfterSolar(val: any): string {
//   if (val === null || val === undefined || val === "") return "";
//   const str = String(val).trim();
//   if (!str) return "";

//   if (!isNaN(Number(str))) {
//     return formatRupees(Number(str));
//   }

//   if (str.includes("-")) {
//     const parts = str.split("-").map((p) => p.trim());
//     const formattedParts = parts.map((part) => {
//       const cleanNum = part.replace(/[^0-9.]/g, "");
//       if (cleanNum && !isNaN(Number(cleanNum))) {
//         return formatRupees(Number(cleanNum));
//       }
//       return part;
//     });
//     return formattedParts.join(" - ");
//   }

//   const cleanNum = str.replace(/[^0-9.]/g, "");
//   if (cleanNum && !isNaN(Number(cleanNum))) {
//     return formatRupees(Number(cleanNum));
//   }

//   if (str.startsWith("₹")) {
//     return str.replace(/^₹\s*/, "₹ ");
//   }
//   return `₹ ${str}`;
// }
export function formatEbBillAfterSolar(val: any): string {
  return String(val ?? "").trim();
}

export function formatChargeOrText(val: any): string {
  if (val === undefined || val === null || val === "") return "";
  if (typeof val === "number") return formatRupees(val);
  const str = String(val).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return formatRupees(Number(str));
  }
  return str;
}

// ── Strongly Typed Document Data Interfaces

export interface CustomerSnapshotData {
  customer_type?: string;
  customer_name: string;
  company_name?: string;
  customer_company_name?: string;
  gst_number?: string;
  contact_person_name?: string;
  // contact_person_designation?: string;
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
  serial_number: string;
  quotation_date: string;
  validity: string;
  validity_days: string;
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
  apply_subsidy: boolean;
  has_subsidy: boolean;
  subsidy_scheme: string;
  subsidy_amount: string;
  subsidy_info_note: string;
  taxable_amount: string;
  total_project_cost: string;
  effective_investment: string;
  net_investment: string;
  final_amount: string;
  grand_total: string;
  amount_in_words: string;
  rate_per_kw: string;
  rate?: string;
  unit_rate?: string;
  unit_gst?: string;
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
  daily_generation?: string;
  daily_generation_per_kw?: string;
  annual_generation: string;
  annual_savings: string;
  life_savings: string;
  effective_investment: string;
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
  sanctioned_load?: string;
  sanctioned_load_unit?: string;
  export_configuration?: string;
  zero_export_device?: string;
  eb_sanction_upgrade_required?: string;
  ac_cable_yes_no?: string;
  govt_approval_yes_no?: string;
  gvt_approval_yes_no?: string;
  govt_approval_scope?: string;
  gvt_approval_scope?: string;
  civil_work_yes_no?: string;
  wifi_yes_or_no?: string;
  unloading_yes_no?: string;
  eb_sanction_left?: string;
  eb_sanction_right?: string;
  bank_loan?: string;
  current_eb_sanctioned_load?: string;
  required_eb_sanctioned_load?: string;
  sanction_load_upgrade_fee?: string;
  eb_bill_frequency?: string;
}

export interface WaterPumpData {
  pump_capacity: string;
  pump_type: string;
  pump_description?: string;
  pump_details?: string;
  pump_spec?: string;
  head_in_meters: string;
  pump_head?: string;
  head?: string;
  head_m?: string;
  discharge_lpd: string;
  motor_rating_hp: string;
  pv_module_capacity: string;
  total_installed_capacity_wp: string;
  total_wp?: string;
  total_capacity_wp?: string;
  total_installed_capacity?: string;
  controller_type: string;
  pump_warranty: string;
  pump_drive_warranty?: string;
  drive_warranty?: string;
  controller_warranty?: string;
  plant_cost: string;
  // solar_camera_cost: string;
  camera_cost?: string;
  camera_amount?: string;
  annexure_text: string;
  unit_consists: string;
  gi_structure_height: string;
  civil_scope: string;
  plumbing_scope: string;
  civil_plumbing_scope?: string;
  civil_and_plumbing_scope?: string;
  phase_connection?: string;
  panel_wattage?: string;
  panel_quantity?: string;
  pump_quantity?: string;
  structure_length?: string;
  gi_structure_sets?: string;
  time_required: string;
  space_required: string;
  pump_title?: string;
  pump_capacity_and_head?: string;
  solar_panel_rating?: string;
  panel_rating?: string;
  individual_panel_rating?: string;
  panel_wp?: string;
  solar_panel_quantity?: string;
  total_panel_capacity?: string;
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
  water_heater_type: string;
  outer_finish_color: string;
  tank_testing: string;
  working_pressure: string;
  number_of_tubes: string;
  tube_dimensions: string;
  tube_length: string;
  selective_coating: string;
  glass_tube_construction: string;
  solar_absorbance: string;
  solar_emittance: string;
  vacuum_pressure: string;
  rated_pressure: string;
  stagnation_temperature: string;
  tank_diameter: string;
  space_required: string;
  space_occupied?: string;
  space_occupancy?: string;
  transportation_charge?: string;
  installation_charge?: string;
  packing_and_forwarding_charge?: string;
  lifting_and_site_handling_labor_charges?: string;
  necessary_pluming_works?: string;
  necessary_plumbing_works?: string;
  water_heater_warranty?: string;
}

// export interface StreetLightData {
//   light_pole: string;
//   light_battery: string;
//   light_panel: string;
//   light_panel_type?: string;
//   light_panel_wattage?: string;
//   light_led_wattage: string;
//   light_backup: string;
//   lumens: string;
//   luminaire_type: string;
//   battery_specs?: string;
//   battery_life: string;
//   led_life: string;
//   light_warranty?: string;
//   transport_and_installation: string;
// }
export interface StreetLightData {
  light_model: string;
  l_panel_watts: string;
  light_panel_wattage: string;
  light_panel: string;
  light_panel_quantity: string;
  battery_specs: string;
  battery_specs_quantity: string;
  light_quantity: string;
  light_pole: string;
  light_pole_quantity: string;
  battery_life: string;
  led_life: string;
  light_warranty: string;
  is_transportation_included: string;
  // Old keys, no longer filled (kept optional so other files don't break)
  light_battery?: string;
  light_panel_type?: string;
  light_led_wattage?: string;
  light_backup?: string;
  lumens?: string;
  luminaire_type?: string;
  transport_and_installation?: string;
}

export interface ComponentItemData {
  index: number;
  s_no: string;
  sNo: string;
  component_name: string;
  components_name?: string;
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
  company_name?: string;
  seller_company_name: string;
  company_phone: string;
  company_email: string;
  company_address: string;
  warranty: string;
}

export interface DocumentItemData {
  index: number;
  s_no: string;
  sNo: string;
  sl_no?: string;
  slNo?: string;
  sr_no?: string;
  srNo?: string;
  no?: string;
  document_name: string;
  documentName: string;
  doc_name?: string;
  docName?: string;
  name: string;
  document: string;
  particulars?: string;
  item?: string;
  description?: string;
  details?: string;
  documents_needed?: string;
  documents?: string;
  documents_list?: string;
  display_order: number;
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
  documentsNeeded: DocumentItemData[];
  // Flat key-value map for Docxtemplater context
  flattened: Record<string, any>;
}

export interface DataValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// ── Centralized Builder Function

export function buildDocumentData(quotationRecord: any): DocumentData {
  const qAny = quotationRecord || {};
  const categoryStr = String(qAny.category || "SOLAR_SYSTEM").toUpperCase();

  // 1. Customer Snapshot (Direct read from saved quotation snapshot columns)
  const customerObj = qAny.customer || {};
  const customerTypeVal =
    (qAny.customerType || customerObj.customerType || "RESIDENTIAL") ===
    "COMMERCIAL"
      ? "Commercial"
      : "Residential";
  const resolvedCompanyName = qAny.companyName || customerObj.companyName || "";
  const customer: CustomerSnapshotData = {
    customer_type: customerTypeVal,
    customer_name: qAny.customerName || customerObj.name || "",
    company_name: resolvedCompanyName,
    customer_company_name: resolvedCompanyName,
    gst_number: (() => {
      const rawGst = qAny.gstNumber || customerObj.gstNumber || "";
      const trimmed = String(rawGst).trim();
      return !trimmed ||
        trimmed === "N/A" ||
        trimmed === "0" ||
        trimmed === "null" ||
        trimmed === "undefined"
        ? ""
        : trimmed;
    })(),
    contact_person_name:
      qAny.contactPersonName || customerObj.contactPersonName || "",
    // contact_person_designation:
    //   qAny.contactPersonDesignation ||
    //   customerObj.contactPersonDesignation ||
    //   "",
    customer_phone: qAny.customerPhone || customerObj.phone || "",
    customer_email: qAny.customerEmail || customerObj.email || "",
    customer_address: qAny.customerAddress || customerObj.address || "",
    customer_city:
      qAny.customerCity || customerObj.city?.name || qAny.city || "",
    installation_address:
      qAny.installationAddress ||
      qAny.customerAddress ||
      customerObj.address ||
      "",
    lead_source: customerObj.source || "Direct",
    channel_partner: customerObj.channelPartner?.name || "Direct",
  };

  // 2. Quotation Master Information
  const quotationDateStr =
    formatQuotationDate(qAny.issuedAt || qAny.createdAt) ||
    formatQuotationDate(new Date());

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
  const validityVal =
    qAny.validity ||
    qAny.offerValidity ||
    sol?.offerValidity ||
    whAny?.offerValidity ||
    slAny?.offerValidity ||
    "15 Days";
  const serialNumberVal = String(
    qAny.serialNumber ||
      sol?.serialNumber ||
      wpAny?.serialNumber ||
      whAny?.serialNumber ||
      slAny?.serialNumber ||
      qAny.quotationNumber ||
      "",
  ).trim();

  const quotation: QuotationMasterData = {
    quotation_number: qAny.quotationNumber || "",
    serial_number: serialNumberVal || qAny.quotationNumber || "",
    quotation_date: quotationDateStr,
    validity: validityVal,
    validity_days: validityVal,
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

  // 3. Commercial Calculations: Direct Read from Master Quotation Single Source of Truth (Reverse GST Model)
  const rawGrandTotal = Number(qAny.finalAmount || qAny.totalProjectCost || 0);
  const rawGstRate = Number(qAny.gst || 0);
  const gstRateDecimal = rawGstRate / 100;
  const calculatedSubtotal =
    rawGrandTotal > 0 && gstRateDecimal > 0
      ? Math.round(rawGrandTotal / (1 + gstRateDecimal))
      : rawGrandTotal;
  const calculatedGstAmount = rawGrandTotal - calculatedSubtotal;

  const rawGstAmount = Number(
    qAny.gstAmount !== undefined &&
      qAny.gstAmount !== null &&
      Number(qAny.gstAmount) > 0
      ? qAny.gstAmount
      : calculatedGstAmount,
  );
  const rawSubtotal = Number(
    qAny.amount !== undefined && qAny.amount !== null && Number(qAny.amount) > 0
      ? qAny.amount
      : calculatedSubtotal,
  );
  const rawDiscount = 0;
  const rawAdditionalCharges = 0;

  const rawSubsidyNum = Number(qAny.subsidyAmount || sol?.subsidyAmount || 0);
  const applySubsidy = Boolean(
    qAny.applySubsidy || (qAny.applySubsidy === undefined && rawSubsidyNum > 0),
  );
  const rawSubsidyAmount = applySubsidy ? rawSubsidyNum : 0;
  const subsidySchemeStr = applySubsidy
    ? String(qAny.subsidyScheme || sol?.subsidyScheme || "Govt. Scheme")
    : "";

  const rawTaxableAmount = rawSubtotal;
  const rawTotalProjectCost = rawGrandTotal;
  const ratePerKwNum = Number(qAny.ratePerKw || sol?.ratePerKw || 0);

  const rawKwForRoi = sol?.systemCapacity
    ? parseFloat(String(sol.systemCapacity).replace(/[^0-9.]/g, ""))
    : sol?.systemSize
      ? parseFloat(String(sol.systemSize).replace(/[^0-9.]/g, ""))
      : 0;
  const rawDailyGenerationForRoi = sol?.dailyGenerationPerKw
    ? Number(sol.dailyGenerationPerKw)
    : qAny.dailyGenerationPerKw
      ? Number(qAny.dailyGenerationPerKw)
      : 5;
  const rawEnergyRateForRoi = sol?.energyRatePerAnnum
    ? Number(sol.energyRatePerAnnum)
    : qAny.energyRate
      ? Number(qAny.energyRate)
      : 8.5;

  const isTrueVal = (v: any): boolean => {
    if (v === true || v === "true" || v === 1 || v === "1") return true;
    if (typeof v === "string") {
      const lower = v.trim().toLowerCase();
      if (lower === "yes" || lower === "by fhel" || lower === "included")
        return true;
    }
    return false;
  };

  const acCableVal =
    sol?.acCableScope === true ||
    sol?.acCable === true ||
    qAny.acCableScope === true ||
    qAny.acCable === true ||
    isTrueVal(sol?.acCableScope) ||
    isTrueVal(sol?.acCable) ||
    isTrueVal(qAny.acCableScope) ||
    isTrueVal(qAny.acCable)
      ? "(By FHEL)"
      : "";

  const govtApprovalVal =
    sol?.govtApprovalScope === true ||
    sol?.govtApproval === true ||
    sol?.governmentApprovalScope === true ||
    sol?.gvtApprovalScope === true ||
    qAny.govtApprovalScope === true ||
    qAny.govtApproval === true ||
    qAny.gvtApprovalScope === true ||
    isTrueVal(sol?.govtApprovalScope) ||
    isTrueVal(sol?.govtApproval) ||
    isTrueVal(sol?.governmentApprovalScope) ||
    isTrueVal(sol?.gvtApprovalScope) ||
    isTrueVal(qAny.govtApprovalScope) ||
    isTrueVal(qAny.govtApproval) ||
    isTrueVal(qAny.gvtApprovalScope)
      ? "(By FHEL)"
      : "";

  const civilWorkVal =
    sol?.civilWorkScope === true ||
    sol?.civilWorkScopeFlag === true ||
    qAny.civilWorkScope === true ||
    (typeof sol?.civilWork === "boolean" && sol.civilWork) ||
    (typeof qAny.civilWork === "boolean" && qAny.civilWork) ||
    isTrueVal(sol?.civilWorkScope) ||
    isTrueVal(sol?.civilWorkScopeFlag) ||
    isTrueVal(qAny.civilWorkScope)
      ? "(By FHEL)"
      : "";

  const wifiVal =
    sol?.wifiScope === true ||
    sol?.wifi === true ||
    qAny.wifiScope === true ||
    qAny.wifi === true ||
    isTrueVal(sol?.wifiScope) ||
    isTrueVal(sol?.wifi) ||
    isTrueVal(qAny.wifiScope) ||
    isTrueVal(qAny.wifi)
      ? "(By FHEL)"
      : "";

  const unloadingVal =
    sol?.unloadingScope === true ||
    sol?.unloading === true ||
    qAny.unloadingScope === true ||
    qAny.unloading === true ||
    isTrueVal(sol?.unloadingScope) ||
    isTrueVal(sol?.unloading) ||
    isTrueVal(qAny.unloadingScope) ||
    isTrueVal(qAny.unloading)
      ? "(By FHEL)"
      : "";

  const roiCalculated = CommercialCalculationService.calculateRoi({
    systemSizeKw: rawKwForRoi,
    dailyGenerationPerKw: rawDailyGenerationForRoi,
    energyRate: rawEnergyRateForRoi,
    finalQuotedAmount: rawGrandTotal,
    amountBeforeGST: rawSubtotal,
    applySubsidy: applySubsidy,
    subsidyAmount: rawSubsidyAmount,
  });

  const commercial: CommercialData = {
    subtotal: formatRupees(rawSubtotal),
    amount: formatRupees(rawSubtotal),
    discount: formatRupees(rawDiscount),
    gst: String(rawGstRate),
    gst_amount: formatRupees(rawGstAmount),
    additional_charges: formatRupees(rawAdditionalCharges),
    apply_subsidy: applySubsidy,
    has_subsidy: applySubsidy && rawSubsidyAmount > 0,
    subsidy_scheme: subsidySchemeStr,
    subsidy_amount:
      applySubsidy && rawSubsidyAmount > 0
        ? formatRupees(rawSubsidyAmount)
        : "0",
    subsidy_info_note:
      applySubsidy && rawSubsidyAmount > 0
        ? `Government Subsidy of ${formatRupees(rawSubsidyAmount)} under ${subsidySchemeStr} will be credited directly to the customer's bank account. Quotation Total remains ${formatRupees(rawTotalProjectCost)}.`
        : "",
    taxable_amount: formatRupees(rawTaxableAmount),
    total_project_cost: formatRupees(rawTotalProjectCost),
    effective_investment: roiCalculated.formatted.effectiveInvestment,
    net_investment: formatRupees(rawGrandTotal),
    final_amount: formatRupees(rawGrandTotal),
    grand_total: formatRupees(rawGrandTotal),
    amount_in_words: qAny.amountInWords || numberToWordsIndian(rawGrandTotal),
    rate_per_kw: ratePerKwNum > 0 ? formatRupees(ratePerKwNum) : "₹ 0.00",
    rate: formatRupees(
      Math.round(rawSubtotal / Math.max(1, Number(qAny.quantity || 1))),
    ),
    unit_rate: formatRupees(
      Math.round(rawSubtotal / Math.max(1, Number(qAny.quantity || 1))),
    ),
    unit_gst: formatRupees(
      Math.round(rawGstAmount / Math.max(1, Number(qAny.quantity || 1))),
    ),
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
    seller_company_name: "Fuji Solar",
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
  const components: ComponentItemData[] = componentsList.map(
    (c: any, i: number) => ({
      index: i + 1,
      s_no: String(i + 1),
      sNo: String(i + 1),
      component_name: c.componentName || "",
      components_name: c.componentName || "",
      make: c.make || "—",
      description: c.description || "—",
      quantity: String(c.quantity || "1"),
      display_order: c.displayOrder || i + 1,
    }),
  );

  const timelinesList = Array.isArray(qAny.timelines) ? qAny.timelines : [];
  const timelines: TimelineItemData[] = timelinesList.map(
    (t: any, i: number) => {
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
    },
  );

  // 5.5. List of Documents Needed Processing
  let documentsNeededRawList: string[] = [];
  if (Array.isArray(qAny.documentsNeeded)) {
    documentsNeededRawList = qAny.documentsNeeded;
  } else if (
    typeof qAny.documentsNeeded === "string" &&
    qAny.documentsNeeded.trim()
  ) {
    try {
      const parsed = JSON.parse(qAny.documentsNeeded);
      if (Array.isArray(parsed)) {
        documentsNeededRawList = parsed;
      }
    } catch (_e) {
      documentsNeededRawList = qAny.documentsNeeded
        .split(/\r?\n|;/)
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
  }

  // Filter out empty or whitespace-only items
  const cleanDocs = documentsNeededRawList
    .map((d: any) =>
      typeof d === "string" ? d.trim() : String(d || "").trim(),
    )
    .filter((d: string) => d.length > 0);

  // Default initial documents if array is empty
  const isCommercialType =
    categoryStr.includes("COMMERCIAL") ||
    customer.customer_type === "Commercial";

  const defaultDocList = isCommercialType
    ? [
        "Company PAN Card",
        "GST Registration Certificate",
        "Electricity Bill (Latest 3 Months)",
        "Authorized Signatory ID Proof (Aadhaar / Passport)",
        "Bank Cheque Leaf / Bank Details",
      ]
    : [
        "Aadhaar Card",
        "PAN Card",
        "Bank crossed cheque leaf (or) passbook",
        "Passport-size photo",
      ];

  const finalDocNames = cleanDocs.length > 0 ? cleanDocs : defaultDocList;

  const documentsNeeded: DocumentItemData[] = finalDocNames.map(
    (docName: string, i: number) => ({
      index: i + 1,
      s_no: String(i + 1),
      sNo: String(i + 1),
      sl_no: String(i + 1),
      slNo: String(i + 1),
      sr_no: String(i + 1),
      srNo: String(i + 1),
      no: String(i + 1),
      document_name: docName,
      documentName: docName,
      doc_name: docName,
      docName: docName,
      name: docName,
      document: docName,
      particulars: docName,
      item: docName,
      description: docName,
      details: docName,
      display_order: i + 1,
    }),
  );

  const documentsNeededText = finalDocNames
    .map((name, i) => `${i + 1}. ${name}`)
    .join("\n");
  const documentsNeededBulletText = finalDocNames
    .map((name) => `• ${name}`)
    .join("\n");
  const documentsNeededCommaText = finalDocNames.join(", ");

  Object.defineProperty(documentsNeeded, "toString", {
    value: function () {
      return documentsNeededText;
    },
    configurable: true,
    writable: true,
  });

  // 6. Category-Scoped Technical Specs (Remove unused placeholder groups)
  const technical: Record<string, string> = {};

  if (
    categoryStr.includes("SOLAR_SYSTEM") ||
    categoryStr.includes("SOLAR SYSTEM")
  ) {
    const panelComp = components.find(
      (c) =>
        c.component_name.toLowerCase().includes("pv") ||
        c.component_name.toLowerCase().includes("panel"),
    );
    const inverterComp = components.find((c) =>
      c.component_name.toLowerCase().includes("inverter"),
    );
    const batteryComp = components.find((c) =>
      c.component_name.toLowerCase().includes("battery"),
    );
    const structComp = components.find((c) =>
      c.component_name.toLowerCase().includes("structure"),
    );

    const solarData: SolarSystemData = {
      system_kw: sol?.systemCapacity
        ? `${sol.systemCapacity} KW`
        : `${sol?.systemSize || 0} KW`,
      variant: qAny.variant || "On Grid",
      project_type: sol?.projectType || "Residential",
      subsidy_scheme: sol?.subsidyScheme || "",
      panel_brand: panelComp?.make || sol?.moduleTechnology || "",
      panel_wattage: panelComp?.description || "",
      panel_quantity: panelComp?.quantity ? String(panelComp.quantity) : "",
      inverter_brand: inverterComp?.make || "",
      inverter_model: inverterComp?.description || "",
      structure_type:
        sol?.mountingStructureTechnology ||
        structComp?.description ||
        structComp?.make ||
        "",
      battery:
        sol?.batteryMake || sol?.batteryQuantity || batteryComp ? "Yes" : "No",
      battery_make: sol?.batteryMake || batteryComp?.make || "N/A",
      battery_description:
        sol?.batteryDescription || batteryComp?.description || "N/A",
      battery_quantity: sol?.batteryQuantity
        ? String(sol.batteryQuantity)
        : batteryComp?.quantity || "0",
      daily_generation: `${rawDailyGenerationForRoi} Units`,
      daily_generation_per_kw: `${rawDailyGenerationForRoi} Units`,
      annual_generation: roiCalculated.formatted.annualSolarGeneration,
      annual_savings: roiCalculated.formatted.annualSavings,
      life_savings: roiCalculated.formatted.lifeSavings,
      effective_investment: roiCalculated.formatted.effectiveInvestment,
      monthly_savings:
        sol?.ebBillBeforeSolar &&
        sol?.ebBillAfterSolar &&
        !isNaN(Number(sol.ebBillAfterSolar))
          ? formatRupees(
              Number(sol.ebBillBeforeSolar) - Number(sol.ebBillAfterSolar),
            )
          : roiCalculated.formatted.annualSavings,
      payback_period: sol?.forecastedPaybackMonths
        ? `${sol.forecastedPaybackMonths} Months`
        : roiCalculated.formatted.paybackPeriod,
      plant_life: "25 Years",
      eb_number: sol?.ebNumber || "N/A",
      tariff: sol?.tariff || "",
      plant_capacity: sol?.plantCapacity || sol?.systemCapacity || "",
      required_space: sol?.requiredSpace || "",
      scheme_type: sol?.schemeType || "",
      reference: sol?.reference || "",
      serial_number: sol?.serialNumber || qAny.quotationNumber || "N/A",
      government_approval: sol?.governmentApproval || "",
      civil_work: sol?.civilWork || "",
      ac_cable_yes_no: acCableVal,
      govt_approval_yes_no: govtApprovalVal,
      gvt_approval_yes_no: govtApprovalVal,
      govt_approval_scope: govtApprovalVal,
      gvt_approval_scope: govtApprovalVal,
      civil_work_yes_no: civilWorkVal,
      wifi_yes_or_no: wifiVal,
      unloading_yes_no: unloadingVal,
      energy_rate: sol?.energyRatePerAnnum
        ? formatEnergyRate(sol.energyRatePerAnnum)
        : "",
      eb_bill_before_solar: sol?.ebBillBeforeSolar
        ? formatRupees(Number(sol.ebBillBeforeSolar))
        : "",
      eb_bill_after_solar: sol?.ebBillAfterSolar
        ? formatEbBillAfterSolar(sol.ebBillAfterSolar)
        : sol?.monthlySavings
          ? formatRupees(Number(sol.monthlySavings))
          : qAny.monthlySavings
            ? formatRupees(Number(qAny.monthlySavings))
            : qAny.ebBillAfterSolar
              ? formatEbBillAfterSolar(qAny.ebBillAfterSolar)
              : "",
      module_product_warranty: sol?.moduleProductWarranty || "",
      module_performance_warranty: sol?.modulePerformanceWarranty || "",
      inverter_warranty: sol?.inverterWarranty || "",
      submitted_to: sol?.submittedTo || customer.customer_name,
      sanctioned_load: sol?.sanctionedLoad ? String(sol.sanctionedLoad) : "",
      sanctioned_load_unit: sol?.sanctionedLoadUnit || "kW",
      export_configuration: sol?.exportConfiguration || "Net Metering",
      zero_export_device: sol?.zeroExportDevice || "",
      eb_sanction_upgrade_required: sol?.ebSanctionUpgradeRequired
        ? "Yes"
        : "No",
      current_eb_sanctioned_load: sol?.currentEbSanctionedLoad
        ? `${sol.currentEbSanctionedLoad} kW`
        : "",
      required_eb_sanctioned_load: sol?.requiredEbSanctionedLoad
        ? `${sol.requiredEbSanctionedLoad} kW`
        : "",
      sanction_load_upgrade_fee: sol?.sanctionLoadUpgradeFee
        ? formatRupees(Number(sol.sanctionLoadUpgradeFee))
        : "",
      eb_bill_frequency: sol?.ebBillFrequency || "Monthly",
      eb_sanction_left:
        sol?.ebSanctionLeft ?? qAny.ebSanctionLeft ?? "EB sanction load 5kw",
      eb_sanction_right: sol?.ebSanctionRight ?? qAny.ebSanctionRight ?? "NO",
      bank_loan:
        sol?.bankLoan === true ||
        qAny.bankLoan === true ||
        sol?.bankLoan === "true" ||
        qAny.bankLoan === "true"
          ? "Yes"
          : "No",
    };
    Object.assign(technical, solarData);
  } else if (
    categoryStr.includes("WATER_PUMP") ||
    categoryStr.includes("WATER PUMP")
  ) {
    const wpCapacity = wpAny?.pumpCapacity || qAny.pumpCapacity || "5 HP";
    const wpType = wpAny?.pumpType || qAny.pumpType || "Submersible Pump";
    const wpHeadVal =
      wpAny?.pumpHead ||
      qAny.pumpHead ||
      (wpAny?.headInMeters ? `${wpAny.headInMeters} M` : "550 ft");
    const wpDischarge = wpAny?.dischargeLpd || qAny.dischargeLpd;
    const wpMotor = wpAny?.motorRatingHp || qAny.motorRatingHp;
    const wpPanelWattage = wpAny?.panelWattage || qAny.panelWattage || 615;
    const wpPanelQty = wpAny?.panelQuantity || qAny.panelQuantity || 9;
    const calcPvCapacity = `${wpPanelWattage * wpPanelQty} Wp`;
    const wpPv =
      wpAny?.pvModuleCapacity || qAny.pvModuleCapacity || calcPvCapacity;
    const wpCtrl =
      wpAny?.controllerType || qAny.controllerType || "MPPT Solar Controller";
    const wpWarranty = wpAny?.warranty || qAny.warranty || "3 Years";

    // const cameraCostVal = wpAny?.solarCameraCost
    //   ? Number(wpAny.solarCameraCost)
    //   : qAny.solarCameraCost
    //     ? Number(qAny.solarCameraCost)
    //     : 0;
    // const cameraCostFormatted =
    //   cameraCostVal > 0 ? formatRupees(cameraCostVal) : "₹ 0.00";
    const civilStr =
      wpAny?.civilScope !== undefined && wpAny?.civilScope !== null
        ? String(wpAny.civilScope)
        : qAny.civilScope !== undefined && qAny.civilScope !== null
          ? String(qAny.civilScope)
          : "";
    const plumbingStr =
      wpAny?.plumbingScope !== undefined && wpAny?.plumbingScope !== null
        ? String(wpAny.plumbingScope)
        : qAny.plumbingScope !== undefined && qAny.plumbingScope !== null
          ? String(qAny.plumbingScope)
          : "";
    const combinedScope = [civilStr, plumbingStr].filter(Boolean).join(". ");

    // Dynamic pump title / description using Pump Capacity + Pump Head / Height (Requirement 2)
    const pumpTitle = wpHeadVal ? `${wpCapacity} (${wpHeadVal})` : wpCapacity;
    const pumpDesc = `${pumpTitle} ${wpType}`;

    const wpData: WaterPumpData = {
      pump_capacity: wpCapacity,
      pump_head: wpHeadVal,
      head_in_meters: wpHeadVal,
      head: wpHeadVal,
      head_m: wpHeadVal,
      pump_title: pumpTitle,
      pump_capacity_and_head: pumpTitle,
      pump_type: wpType,
      pump_description: pumpDesc,
      pump_details: pumpDesc,
      pump_spec: pumpTitle,
      discharge_lpd: wpDischarge ? `${wpDischarge} LPD` : "50,000 LPD",
      motor_rating_hp: wpMotor ? `${wpMotor} HP` : wpCapacity,

      // Separate placeholders for Individual Rating, Panel Quantity, and Total Panel Capacity (Requirement 3)
      solar_panel_rating: `${wpPanelWattage} Wp`,
      panel_rating: `${wpPanelWattage} Wp`,
      panel_wattage: `${wpPanelWattage} Wp`,
      individual_panel_rating: `${wpPanelWattage} Wp`,
      panel_wp: `${wpPanelWattage} Wp`,

      panel_quantity: `${wpPanelQty} Nos.`,
      solar_panel_quantity: `${wpPanelQty} Nos.`,

      pv_module_capacity: wpPv,
      total_panel_capacity: wpPv,
      total_installed_capacity_wp: wpPv,
      total_wp: wpPv,
      total_capacity_wp: wpPv,
      total_installed_capacity: wpPv,

      controller_type: wpCtrl,
      pump_warranty: wpWarranty,
      pump_drive_warranty: wpWarranty,
      drive_warranty: wpWarranty,
      controller_warranty: wpWarranty,
      plant_cost: formatRupees(rawSubtotal),
      // solar_camera_cost: cameraCostFormatted,
      // camera_cost: cameraCostFormatted,
      // camera_amount: cameraCostFormatted,
      annexure_text:
        wpAny?.annexureText ||
        qAny.annexureText ||
        "Standard Technical Specifications Annexure",
      unit_consists:
        wpAny?.unitConsists ||
        qAny.unitConsists ||
        "Solar Pump, Controller, PV Modules, Mounting Structure",
      gi_structure_height:
        wpAny?.giStructureHeight || qAny.giStructureHeight || "3–5 ft",
      structure_length:
        wpAny?.giStructureHeight || qAny.giStructureHeight || "3–5 ft",
      gi_structure_sets: String(wpAny?.giStructureSets || 4),
      civil_scope: civilStr,
      plumbing_scope: plumbingStr,
      civil_plumbing_scope: combinedScope,
      civil_and_plumbing_scope: combinedScope,
      phase_connection: wpAny?.phaseConnection || "3 Phase",
      pump_quantity: wpAny?.pumpQuantity
        ? `${wpAny.pumpQuantity} No.`
        : "1 No.",
      time_required:
        wpAny?.timeRequired ||
        qAny.timeRequired ||
        "3–5 Days from Receipt of advance",
      space_required:
        wpAny?.spaceRequired || qAny.spaceRequired || "300 Sq. Ft.",
    };
    Object.assign(technical, wpData);
  } else if (
    categoryStr.includes("WATER_HEATER") ||
    categoryStr.includes("WATER HEATER")
  ) {
    const whCapacity = whAny?.capacityLpd || qAny.capacityLpd;
    const whCollector =
      whAny?.collectorType || qAny.collectorType || "Three-Target Vacuum Tubes";
    const whInner =
      whAny?.innerTankMaterial ||
      qAny.innerTankMaterial ||
      "Stainless Steel SS-304";
    const whOuter =
      whAny?.outerTankMaterial || qAny.outerTankMaterial || "Powder Coated GI";
    const whIns =
      whAny?.insulation || qAny.insulation || "High Density PUF Insulation";
    const whStand =
      whAny?.standFrame || qAny.standFrame || "Galvanized Steel Frame";
    const whBackup =
      whAny?.backupHeater || qAny.backupHeater || "2kW Electrical Backup Coil";
    const whCoil =
      whAny?.heatingCoil || qAny.heatingCoil || "Copper Heating Element";
    const whCoilKw = whAny?.heatingCoilKw || qAny.heatingCoilKw;
    const whDelivery =
      whAny?.deliveryTerms || qAny.deliveryTerms || "Immediate Delivery";
    const whWarranty = whAny?.warranty || qAny.warranty || "5 Years";

    const whData: WaterHeaterData = {
      heater_capacity: whCapacity ? `${whCapacity} LPD` : "500 LPD",
      tank_type: whInner,
      tube_type: whCollector,
      inner_tank_thickness: whAny?.innerTankThickness || "1.2 mm",
      outer_tank_material: whOuter,
      insulation: whIns,
      stand_material: whStand,
      backup_heater: whBackup,
      heating_coil: whCoil,
      heating_coil_kw: whCoilKw ? `${whCoilKw} kW` : "",
      delivery_terms: whDelivery,
      installation_charges: whAny?.installationCharges
        ? formatRupees(Number(whAny.installationCharges))
        : "₹ 0.00",
      transportation_charge: formatChargeOrText(
        whAny?.transportationCharge ?? qAny.transportationCharge,
      ),
      installation_charge: formatChargeOrText(
        whAny?.installationCharge ??
          whAny?.installationCharges ??
          qAny.installationCharge ??
          qAny.installationCharges,
      ),
      packing_and_forwarding_charge: formatChargeOrText(
        whAny?.packingAndForwardingCharge ?? qAny.packingAndForwardingCharge,
      ),
      lifting_and_site_handling_labor_charges: formatChargeOrText(
        whAny?.liftingAndSiteHandlingLaborCharges ??
          qAny.liftingAndSiteHandlingLaborCharges,
      ),
      necessary_pluming_works: String(
        whAny?.necessaryPlumingWorks ?? qAny.necessaryPlumingWorks ?? "",
      ),
      necessary_plumbing_works: String(
        whAny?.necessaryPlumingWorks ?? qAny.necessaryPlumingWorks ?? "",
      ),
      water_heater_warranty: String(
        whAny?.waterHeaterWarranty ??
          whAny?.warranty ??
          qAny.waterHeaterWarranty ??
          qAny.warranty ??
          "",
      ),
      heater_warranty: whWarranty,
      water_heater_type:
        whAny?.waterHeaterType || "Cylindrical – horizontally assembled.",
      outer_finish_color: whAny?.outerFinishColor || "Powder coated",
      tank_testing:
        whAny?.tankTesting ||
        "Factory pressure tested for normal systems is at 1 Kg/Cm²",
      working_pressure: whAny?.workingPressure || "Less than 0.3 kg / Cm²",
      number_of_tubes:
        whAny?.numberOfTubes || (whCapacity === 500 ? "38 Nos." : ""),
      tube_dimensions: whAny?.tubeDimensions || "58 X 1800 mm",
      tube_length: whAny?.tubeLength || "1800 ± 5 mm.",
      selective_coating:
        whAny?.selectiveCoating || "Graded AL-N with Copper under coating.",
      glass_tube_construction:
        whAny?.glassTubeConstruction ||
        "Two Concentric Borosilicate Glass Tubes.",
      solar_absorbance: whAny?.solarAbsorbance || ">0.93",
      solar_emittance: whAny?.solarEmittance || "<0.06",
      vacuum_pressure: whAny?.vacuumPressure || "5 X 10-3 Pa.",
      rated_pressure: whAny?.ratedPressure || "0.1 Mpa. (1.kg / Cm²)",
      stagnation_temperature: whAny?.stagnationTemperature || "< 300 Deg.C.",
      tank_diameter: whAny?.tankDiameter || "480 mm. / 520 mm",
      space_required:
        whAny?.spaceRequired ||
        whAny?.spaceOccupancy ||
        qAny.spaceRequired ||
        "Length- 13 feet, width - 7 feet",
      space_occupied:
        whAny?.spaceOccupied ||
        whAny?.spaceRequired ||
        whAny?.spaceOccupancy ||
        qAny.spaceRequired ||
        "Length- 13 feet, width - 7 feet",
      space_occupancy:
        whAny?.spaceOccupancy ||
        whAny?.spaceRequired ||
        whAny?.spaceOccupied ||
        qAny.spaceRequired ||
        "Length- 13 feet, width - 7 feet",
    };
    Object.assign(technical, whData);
  } else if (
    categoryStr.includes("STREET_LIGHT") ||
    categoryStr.includes("STREET LIGHT")
  ) {
    // const slPole =
    //   slAny?.poleHeight || qAny.poleHeight || "6m Octagonal GI Pole";
    // const slBatterySpecs =
    //   slAny?.batterySpecs ||
    //   qAny.batterySpecs ||
    //   (slAny?.batteryLife &&
    //   !slAny?.batteryLife.includes("Year") &&
    //   !slAny?.batteryLife.includes("Yrs")
    //     ? slAny.batteryLife
    //     : "LiFePO4 - 3.2V / 50Ah");
    // const slBatteryLife =
    //   slAny?.batteryLife || qAny.batteryLife || "8 - 12 Years";
    // const slPv = slAny?.pvPanelWattage || qAny.pvPanelWattage;
    // const slPvType = slAny?.pvPanelType || qAny.pvPanelType || "Mono";
    // const slWattage = slAny?.wattage || qAny.wattage;
    // const slAutonomy = slAny?.autonomyDays || qAny.autonomyDays;
    // const slLumens = slAny?.lumens || qAny.lumens;
    // const slLuminaire =
    //   slAny?.luminaireType ||
    //   qAny.luminaireType ||
    //   "Integrated All-in-One Solar LED";
    // const slLedLife = slAny?.ledLife || qAny.ledLife || "50,000 Hours LED Life";
    // const slTransport =
    //   slAny?.transportAndInstallation ||
    //   qAny.transportAndInstallation ||
    //   "Transport & Pole Mounting Included";

    // const slData: StreetLightData = {
    //   light_pole: slPole,
    //   light_battery: slBatterySpecs,
    //   battery_specs: slBatterySpecs,
    //   battery_life: slBatteryLife,
    //   light_panel: slPv ? `${slPvType}` : "",
    //   light_panel_type: slPvType,
    //   light_panel_wattage: slPv ? `${slPv}W` : "30W",
    //   light_led_wattage: slWattage
    //     ? `${slWattage}W LED Light`
    //     : "30W LED Light",
    //   light_backup: slAutonomy
    //     ? `${slAutonomy} Days Autonomy`
    //     : "3 Days Autonomy",
    //   lumens: slLumens ? `${slLumens} Lumens` : "3600 Lumens",
    //   luminaire_type: slLuminaire,
    //   led_life: slLedLife,
    //   light_warranty:
    //     slAny?.warranty ||
    //     qAny.warranty ||
    //     "5 Years Comprehensive System Warranty",
    //   transport_and_installation: slTransport,
    // };
    // Object.assign(technical, slData);
    const fmtQty = (v: any) => `${Number(v) > 0 ? Number(v) : 1} No.`;

    const slPv = slAny?.pvPanelWattage;
    const slPvType = slAny?.pvPanelType || "";
    const slWattage = slAny?.wattage;
    const slBatterySpecs = slAny?.batterySpecs || "";

    const slData: StreetLightData = {
      light_model: slAny?.lightModel || "",
      l_panel_watts: slWattage ? `${slWattage} W` : "",
      light_panel_wattage: slAny?.ledDescription || "",
      light_panel: slPv
        ? `${slPv} W Solar Panel${slPvType ? ` - ${slPvType}` : ""}`
        : "",
      light_panel_quantity: fmtQty(slAny?.solarPanelQty),
      battery_specs: slBatterySpecs,
      battery_specs_quantity: fmtQty(slAny?.batteryQty),
      light_quantity: fmtQty(slAny?.ledQty),
      light_pole: slAny?.poleHeight || "",
      light_pole_quantity: fmtQty(slAny?.poleQty),
      battery_life: slAny?.batteryLife || "",
      led_life: slAny?.ledLife || "",
      light_warranty: slAny?.warranty || "",
      is_transportation_included: slAny?.transportAndInstallation || "",
    };
    Object.assign(technical, slData);
  }

  // Extract panel and inverter components for automatic derivation (Issue 2)
  const panelCompObj = components.find(
    (c) =>
      c.component_name.toLowerCase().includes("pv") ||
      c.component_name.toLowerCase().includes("panel"),
  );
  const inverterCompObj = components.find((c) =>
    c.component_name.toLowerCase().includes("inverter"),
  );
  const batteryCompObj = components.find((c) =>
    c.component_name.toLowerCase().includes("battery"),
  );
  const structCompObj = components.find((c) =>
    c.component_name.toLowerCase().includes("structure"),
  );
  const pumpCompObj = components.find(
    (c) =>
      c.component_name.toLowerCase().includes("pump") ||
      c.component_name.toLowerCase().includes("motor"),
  );
  const controllerCompObj = components.find(
    (c) =>
      c.component_name.toLowerCase().includes("controller") ||
      c.component_name.toLowerCase().includes("pcu") ||
      c.component_name.toLowerCase().includes("drive"),
  );
  const totalTimelineDays = timelines.reduce(
    (sum, t) => sum + (Number(t.duration_days) || 0),
    0,
  );

  // 7. Flatten all properties into single object for Docxtemplater context
  const flattened: Record<string, any> = {
    category: categoryStr,
    ...customer,
    ...quotation,
    ...commercial,
    ...company,
    ...technical,
    // Customer business name for Commercial solar quotations (e.g. BISMI HOTEL)
    company_name: resolvedCompanyName,
    customer_company_name: resolvedCompanyName,
    seller_company_name: "Fuji Solar",
    components,
    timelines,
    total_timeline_days: totalTimelineDays > 0 ? String(totalTimelineDays) : "",
    total_timeline_duration:
      totalTimelineDays > 0 ? `${totalTimelineDays} Days` : "",
    pump_make: technical.pump_make || pumpCompObj?.make || "",
    pump_controller_make:
      technical.pump_controller_make || controllerCompObj?.make || "",
    structure_make: technical.structure_make || structCompObj?.make || "",
    documents_needed: documentsNeeded,
    documentsNeeded: documentsNeeded,
    documents_list: documentsNeeded,
    documents: documentsNeeded,
    required_documents: documentsNeeded,
    documents_needed_text: documentsNeededText,
    documents_needed_string: documentsNeededText,
    documents_needed_str: documentsNeededText,
    documents_text: documentsNeededText,
    documents_list_text: documentsNeededText,
    documents_bullet_text: documentsNeededBulletText,
    documents_comma_text: documentsNeededCommaText,
    required_documents_text: documentsNeededText,

    // Issue 1: Quotation Version & Validity
    quotation_version: quotationVerStr,
    version: quotationVerStr,
    ver: quotationVerStr,
    validity_days: quotation.validity_days || quotation.validity,
    serial_number: quotation.serial_number,

    // Issue 2: Module Technology
    module_technology:
      sol?.moduleTechnology ||
      panelCompObj?.make ||
      panelCompObj?.description ||
      "",

    // Issue 3: Derived Component Summary Section
    solar_panel_make:
      technical.solar_panel_make ||
      panelCompObj?.make ||
      sol?.moduleTechnology ||
      "",
    solar_panel_brand:
      technical.solar_panel_brand ||
      panelCompObj?.make ||
      sol?.moduleTechnology ||
      "",
    solar_panel_description:
      technical.solar_panel_description || panelCompObj?.description || "",
    solar_panel_quantity:
      technical.solar_panel_quantity ||
      (panelCompObj?.quantity ? String(panelCompObj.quantity) : ""),

    panel_make:
      technical.panel_make || panelCompObj?.make || sol?.moduleTechnology || "",
    panel_brand:
      technical.panel_brand ||
      panelCompObj?.make ||
      sol?.moduleTechnology ||
      "",
    panel_description:
      technical.panel_description || panelCompObj?.description || "",
    panel_wattage: technical.panel_wattage || panelCompObj?.description || "",
    panel_quantity:
      technical.panel_quantity ||
      (panelCompObj?.quantity ? String(panelCompObj.quantity) : ""),

    inverter_make: inverterCompObj?.make || "",
    inverter_brand: inverterCompObj?.make || "",
    inverter_description: inverterCompObj?.description || "",
    inverter_model: inverterCompObj?.description || "",
    inverter_quantity: inverterCompObj?.quantity
      ? String(inverterCompObj.quantity)
      : "",

    // Issue 3: Remaining Fields & Aliases
    gst_percentage: String(rawGstRate) + "%",
    gst_rate: String(rawGstRate) + "%",
    gst_percent: String(rawGstRate) + "%",
    mounting_structure_technology:
      sol?.mountingStructureTechnology ||
      structCompObj?.description ||
      structCompObj?.make ||
      "",
    mounting_structure:
      sol?.mountingStructureTechnology ||
      structCompObj?.description ||
      structCompObj?.make ||
      "",
    structure_type:
      sol?.mountingStructureTechnology ||
      structCompObj?.description ||
      structCompObj?.make ||
      "",
    structure:
      sol?.mountingStructureTechnology ||
      structCompObj?.description ||
      structCompObj?.make ||
      "",
    forecasted_generation: roiCalculated.formatted.annualSolarGeneration,
    forecasted_solar_generation: roiCalculated.formatted.annualSolarGeneration,
    annual_generation: roiCalculated.formatted.annualSolarGeneration,
    annual_yield: roiCalculated.formatted.annualSolarGeneration,
    estimated_generation: roiCalculated.formatted.annualSolarGeneration,
    energy_rate_per_annum: roiCalculated.formatted.energyRate,
    energy_rate: roiCalculated.formatted.energyRate,
    annual_savings: roiCalculated.formatted.annualSavings,
    life_savings: roiCalculated.formatted.lifeSavings,
    effective_investment: roiCalculated.formatted.effectiveInvestment,
    forecasted_payback_months: sol?.forecastedPaybackMonths
      ? `${sol.forecastedPaybackMonths} Months`
      : roiCalculated.formatted.paybackPeriod,
    forecasted_payback: sol?.forecastedPaybackMonths
      ? `${sol.forecastedPaybackMonths} Months`
      : roiCalculated.formatted.paybackPeriod,
    payback_period: sol?.forecastedPaybackMonths
      ? `${sol.forecastedPaybackMonths} Months`
      : roiCalculated.formatted.paybackPeriod,
    payback_years: sol?.forecastedPaybackMonths
      ? `${sol.forecastedPaybackMonths} Months`
      : roiCalculated.formatted.paybackPeriod,
    payback: sol?.forecastedPaybackMonths
      ? `${sol.forecastedPaybackMonths} Months`
      : roiCalculated.formatted.paybackPeriod,
    eb_bill_after_solar:
      technical.eb_bill_after_solar ||
      (sol?.ebBillAfterSolar
        ? formatEbBillAfterSolar(sol.ebBillAfterSolar)
        : "") ||
      (sol?.monthlySavings ? formatRupees(Number(sol.monthlySavings)) : "") ||
      (qAny.monthlySavings ? formatRupees(Number(qAny.monthlySavings)) : "") ||
      (qAny.ebBillAfterSolar
        ? formatEbBillAfterSolar(qAny.ebBillAfterSolar)
        : ""),
    forecasted_eb_savings_after_solar:
      technical.eb_bill_after_solar ||
      (sol?.ebBillAfterSolar
        ? formatEbBillAfterSolar(sol.ebBillAfterSolar)
        : "") ||
      (sol?.monthlySavings ? formatRupees(Number(sol.monthlySavings)) : "") ||
      (qAny.monthlySavings ? formatRupees(Number(qAny.monthlySavings)) : ""),
    eb_savings_after_solar:
      technical.eb_bill_after_solar ||
      (sol?.ebBillAfterSolar
        ? formatEbBillAfterSolar(sol.ebBillAfterSolar)
        : "") ||
      (sol?.monthlySavings ? formatRupees(Number(sol.monthlySavings)) : "") ||
      (qAny.monthlySavings ? formatRupees(Number(qAny.monthlySavings)) : ""),
    battery_warranty:
      sol?.batteryMake || sol?.batteryQuantity || batteryCompObj
        ? sol?.batteryDescription || "Included"
        : "N/A (On-Grid)",
    battery_specs:
      technical.battery_specs ||
      sol?.batteryDescription ||
      slAny?.batterySpecs ||
      qAny.batterySpecs ||
      "",
    battery_life:
      technical.battery_life || slAny?.batteryLife || qAny.batteryLife || "",

    required_space: sol?.requiredSpace
      ? String(sol.requiredSpace).toLowerCase().includes("sq")
        ? sol.requiredSpace
        : `${sol.requiredSpace} sq.ft`
      : qAny.requiredSpace
        ? String(qAny.requiredSpace).toLowerCase().includes("sq")
          ? qAny.requiredSpace
          : `${qAny.requiredSpace} sq.ft`
        : technical.space_required || "",
    space_required: sol?.requiredSpace
      ? String(sol.requiredSpace).toLowerCase().includes("sq")
        ? sol.requiredSpace
        : `${sol.requiredSpace} sq.ft`
      : qAny.requiredSpace
        ? String(qAny.requiredSpace).toLowerCase().includes("sq")
          ? qAny.requiredSpace
          : `${qAny.requiredSpace} sq.ft`
        : technical.space_required || "",
    space_occupancy:
      technical.space_occupancy ||
      whAny?.spaceOccupancy ||
      whAny?.spaceRequired ||
      qAny.spaceRequired ||
      "",
    space_occupied:
      technical.space_occupied ||
      whAny?.spaceOccupied ||
      whAny?.spaceRequired ||
      qAny.spaceRequired ||
      "",
    scheme_type: sol?.schemeType ?? "",
    scheme_direct: sol?.schemeType ?? "",
    scheme: sol?.schemeType ?? "",
    reference: sol?.reference || "",
    project_reference: sol?.reference || "",
    project_note: sol?.reference || "",
    summary_note: sol?.reference || "",
    civil_work:
      sol?.civilWork ?? technical.civil_scope ?? technical.civil_work ?? "",
    civil_work_by:
      sol?.civilWork ?? technical.civil_scope ?? technical.civil_work ?? "",
    civil_company:
      sol?.civilWork ?? technical.civil_scope ?? technical.civil_work ?? "",
    civil_work_company:
      sol?.civilWork ?? technical.civil_scope ?? technical.civil_work ?? "",
    civil_scope:
      technical.civil_scope !== undefined
        ? technical.civil_scope
        : (sol?.civilWork ?? wpAny?.civilScope ?? qAny.civilScope ?? ""),
    including_civil_work: sol?.includingCivilWork ?? "",
    includingCivilWork: sol?.includingCivilWork ?? "",
    ac_cable_yes_no: acCableVal,
    govt_approval_yes_no: govtApprovalVal,
    gvt_approval_yes_no: govtApprovalVal,
    govt_approval_scope: govtApprovalVal,
    gvt_approval_scope: govtApprovalVal,
    civil_work_yes_no: civilWorkVal,
    wifi_yes_or_no: wifiVal,
    unloading_yes_no: unloadingVal,
    eb_sanction_left:
      sol?.ebSanctionLeft ?? qAny.ebSanctionLeft ?? "EB sanction load 5kw",
    eb_sanction_right: sol?.ebSanctionRight ?? qAny.ebSanctionRight ?? "NO",
    bank_loan:
      sol?.bankLoan === true ||
      qAny.bankLoan === true ||
      sol?.bankLoan === "true" ||
      qAny.bankLoan === "true"
        ? "Yes"
        : "No",
    bank_loan_yes_no:
      sol?.bankLoan === true ||
      qAny.bankLoan === true ||
      sol?.bankLoan === "true" ||
      qAny.bankLoan === "true"
        ? "Yes"
        : "No",
    bankLoan:
      sol?.bankLoan === true ||
      qAny.bankLoan === true ||
      sol?.bankLoan === "true" ||
      qAny.bankLoan === "true"
        ? "Yes"
        : "No",
    performance_warranty: sol?.modulePerformanceWarranty ?? "",
    solar_module_performance_warranty: sol?.modulePerformanceWarranty ?? "",
    nos: sol?.nos || String(qAny.quantity || 1).padStart(2, "0"),
    nos_qty: sol?.nos || String(qAny.quantity || 1).padStart(2, "0"),
    commercial_nos: sol?.nos || String(qAny.quantity || 1).padStart(2, "0"),
    commercial_quantity:
      sol?.nos || String(qAny.quantity || 1).padStart(2, "0"),

    // Solar Water Heater Exclusive Placeholders
    ...(categoryStr.includes("WATER_HEATER") ||
    categoryStr.includes("WATER HEATER")
      ? {
          transportation_charge: technical.transportation_charge || "",
          installation_charge: technical.installation_charge || "",
          packing_and_forwarding_charge:
            technical.packing_and_forwarding_charge || "",
          lifting_and_site_handling_labor_charges:
            technical.lifting_and_site_handling_labor_charges || "",
          necessary_pluming_works: technical.necessary_pluming_works || "",
          necessary_plumbing_works:
            technical.necessary_plumbing_works ||
            technical.necessary_pluming_works ||
            "",
          //     water_heater_warranty: technical.water_heater_warranty || "",
          //   }
          // : {}),
          water_heater_warranty: technical.water_heater_warranty || "",
        }
      : {}),

    // Solar Street Light Exclusive Placeholders
    ...(categoryStr.includes("STREET_LIGHT") ||
    categoryStr.includes("STREET LIGHT")
      ? (() => {
          const qty = Math.max(
            1,
            Number(qAny.quantity || slAny?.quantity || 1),
          );
          const unitTotal = rawGrandTotal / qty;
          const unitRate = Math.round(unitTotal / (1 + rawGstRate / 100));
          const unitGst = unitTotal - unitRate;
          return {
            unit_rate: formatRupees(unitRate),
            unit_gst: formatRupees(unitGst),
            // company.warranty has a hard-coded fallback, so override it here
            warranty: slAny?.warranty || "",
          };
        })()
      : {}),

    // Timeline Column Duration Placeholders for DOCX Timelines (6 Columns)
    stage_1_duration: timelines[0]?.duration || "1 Day",
    stage_2_duration: timelines[1]?.duration || "1 Day",
    stage_3_duration: timelines[2]?.duration || "1 Day",
    stage_4_duration: timelines[3]?.duration || "2 Days",
    stage_5_duration: timelines[4]?.duration || "2 Days",
    stage_6_duration: timelines[5]?.duration || "2 Days",

    // Aliases for Stage Durations
    stage_1_days: timelines[0]?.duration || "1 Day",
    stage_2_days: timelines[1]?.duration || "1 Day",
    stage_3_days: timelines[2]?.duration || "1 Day",
    stage_4_days: timelines[3]?.duration || "2 Days",
    stage_5_days: timelines[4]?.duration || "2 Days",
    stage_6_days: timelines[5]?.duration || "2 Days",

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

    // Explicit Water Pump Fallback Aliases
    solar_camera_cost: technical.solar_camera_cost || "₹ 0.00",
    camera_cost: technical.solar_camera_cost || "₹ 0.00",
    camera_amount: technical.solar_camera_cost || "₹ 0.00",
    plant_cost: technical.plant_cost || commercial.subtotal,
  };

  if (categoryStr.includes("PUMP")) {
    console.log("🔍 [DOCX PLACEHOLDER AUDIT - WATER PUMP]:", {
      category: categoryStr,
      pumpCapacity: technical.pump_capacity,
      pumpHead: technical.head_in_meters,
      plantCost: technical.plant_cost,
      solarCameraCost: technical.solar_camera_cost,
      pvModuleCapacity: technical.pv_module_capacity,
      pumpWarranty: technical.pump_warranty,
      subtotal: commercial.subtotal,
      gstAmount: commercial.gst_amount,
      grandTotal: commercial.grand_total,
    });
  }

  return {
    category: categoryStr,
    customer,
    quotation,
    commercial,
    company,
    technical,
    components,
    timelines,
    documentsNeeded,
    flattened,
  };
}

// ── Validation Engine ──────────────────────

export function validateDocumentData(
  docData: DocumentData,
): DataValidationResult {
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
      `Commercial values warning for quotation ${quotation.quotation_number}: Subtotal is ₹ 0.00.`,
    );
  }
  if (commercial.rawGrandTotal <= 0) {
    warnings.push(
      `Commercial values warning for quotation ${quotation.quotation_number}: Grand Total is ₹ 0.00.`,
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
      variant: docData.technical?.variant || docData.flattened?.variant,
      customerType: customer.customer_type,
      finalQuotedAmount: commercial.rawGrandTotal,
      systemSizeKw:
        parseFloat(
          String(
            docData.technical?.system_kw || docData.flattened?.system_kw || "0",
          ).replace(/[^0-9.]/g, ""),
        ) || 0,
      discount: 0,
      gstPercent: commercial.rawGstRate,
      additionalCharges: 0,
      applySubsidy: commercial.apply_subsidy,
      subsidyScheme: commercial.subsidy_scheme,
      subsidyAmount: commercial.rawSubsidyAmount,
      subtotal: commercial.rawSubtotal,
    },
  );

  if (!commValidation.isValid) {
    commValidation.discrepancies.forEach((d) => {
      errors.push(
        `Quotation calculation mismatch in '${d.field}': Stored = ${formatRupees(d.stored)}, Expected = ${formatRupees(d.expected)}, Difference = ${formatRupees(d.difference)}`,
      );
    });
  }

  // 4. Relational Component & Timeline Checks
  const isSolar =
    (category.includes("SOLAR_SYSTEM") || category.includes("SOLAR SYSTEM")) &&
    !category.includes("WATER") &&
    !category.includes("PUMP");

  if (isSolar && docData.components.length === 0) {
    errors.push(
      `Quotation category '${category}' requires at least one relational component row.`,
    );
  }

  if (isSolar && docData.timelines.length === 0) {
    errors.push(
      `Solar System quotation requires at least one project execution timeline stage.`,
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

//  Development Placeholder Logger

export function logPlaceholderMappings(docData: DocumentData): void {
  if (process.env.NODE_ENV === "test") return;

  console.log(
    ` [DOCX MAPPER LOG] Mapping context for '${docData.quotation.quotation_number}' [Category: ${docData.category}]`,
  );

  console.log(` [Customer Snapshot]:`);
  Object.entries(docData.customer).forEach(([k, v]) =>
    console.log(`   • ${k}: "${v}"`),
  );

  console.log(` [Quotation Master]:`);
  Object.entries(docData.quotation).forEach(([k, v]) =>
    console.log(`   • ${k}: "${v}"`),
  );

  console.log(`[Commercial Output]:`);
  console.log(`   • Subtotal: ${docData.commercial.subtotal}`);
  console.log(`   • Discount: ${docData.commercial.discount}`);
  console.log(
    `   • GST Rate: ${docData.commercial.gst}% (${docData.commercial.gst_amount})`,
  );
  console.log(
    `   • Additional Charges: ${docData.commercial.additional_charges}`,
  );
  console.log(`   • Subsidy: ${docData.commercial.subsidy_amount}`);
  console.log(
    `   • Total Project Cost: ${docData.commercial.total_project_cost}`,
  );
  console.log(
    `   • Grand Total / Net Investment: ${docData.commercial.grand_total}`,
  );

  console.log(`[Category Technical Specs]:`);
  Object.entries(docData.technical).forEach(([k, v]) =>
    console.log(`   • ${k}: "${v}"`),
  );

  console.log(` [Components Table] (${docData.components.length} items):`);
  docData.components.forEach((c) =>
    console.log(
      `   [${c.index}] ${c.component_name} | Make: ${c.make} | Qty: ${c.quantity}`,
    ),
  );

  console.log(` [Timelines Table] (${docData.timelines.length} items):`);
  docData.timelines.forEach((t) =>
    console.log(`   [${t.index}] ${t.stage_name} | Duration: ${t.duration}`),
  );
}
