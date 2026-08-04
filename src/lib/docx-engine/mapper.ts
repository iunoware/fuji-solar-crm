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
}

export interface QuotationMasterData {
  quotation_number: string;
  quotation_date: string;
  validity: string;
  version: string;
  status: string;
  notes: string;
  internal_remarks: string;
  prepared_by: string;
  preparedBy: string;
  created_by: string;
  approved_by: string;
}

export interface CommercialData {
  subtotal: string;
  amount: string;
  discount: string;
  gst: string;
  gst_amount: string;
  additional_charges: string;
  subsidy_amount: string;
  total_project_cost: string;
  net_investment: string;
  final_amount: string;
  grand_total: string;
  amount_in_words: string;
  rate_per_kw: string;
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
}

export interface WaterPumpData {
  pump_type: string;
  pump_motor: string;
  pipe_details: string;
  pump_warranty: string;
  plant_cost: string;
  solar_camera_cost: string;
  total_installed_capacity_wp: string;
}

export interface WaterHeaterData {
  heater_capacity: string;
  tank_type: string;
  tube_type: string;
  inner_tank_thickness: string;
  stand_material: string;
  heater_warranty: string;
}

export interface StreetLightData {
  light_pole: string;
  light_battery: string;
  light_panel: string;
  light_led_wattage: string;
  light_backup: string;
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

  // 1. Customer Snapshot
  const customerObj = qAny.customer || {};
  const customer: CustomerSnapshotData = {
    customer_name: customerObj.name || "",
    customer_phone: customerObj.phone || "",
    customer_email: customerObj.email || "",
    customer_address: customerObj.address || "",
    customer_city: customerObj.city?.name || qAny.city || "",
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

  const quotation: QuotationMasterData = {
    quotation_number: qAny.quotationNumber || "",
    quotation_date: quotationDateStr,
    validity: qAny.validity || sol?.offerValidity || whAny?.offerValidity || slAny?.offerValidity || "15 Days",
    version: String(qAny.version || 1),
    status: dbStatusToFeStatus(qAny.status || "DRAFT"),
    notes: qAny.notes || "",
    internal_remarks: qAny.internalRemarks || "",
    prepared_by: preparedByName,
    preparedBy: preparedByName,
    created_by: qAny.createdBy?.name || "System",
    approved_by: qAny.approvedBy?.name || "Super Admin",
  };

  // 3. Commercial Calculations using Master DB Record as Source of Truth
  const dbSubtotal = Number(qAny.amount || qAny.subtotal || 0);
  const dbDiscount = Number(qAny.discount || 0);
  const dbGstRate = Number(qAny.gst || 0);
  const dbGrandTotal = Number(qAny.finalAmount || qAny.grandTotal || 0);

  const systemKwNum = sol?.systemCapacity ? Number(sol.systemCapacity) : Number(sol?.systemSize || 0);
  const derivedRatePerKw = sol?.ratePerKw
    ? Number(sol.ratePerKw)
    : (dbSubtotal > 0 && systemKwNum > 0 ? Math.round(dbSubtotal / systemKwNum) : undefined);

  const commRes = CommercialCalculationService.calculate({
    category: categoryStr,
    systemSizeKw: systemKwNum,
    ratePerKw: derivedRatePerKw,
    plantCost: wpAny?.plantCost ? Number(wpAny.plantCost) : (whAny?.unitPrice ? Number(whAny.unitPrice) : (dbSubtotal > 0 ? dbSubtotal : undefined)),
    solarCameraCost: wpAny?.solarCameraCost ? Number(wpAny.solarCameraCost) : undefined,
    unitPrice: whAny?.unitPrice ? Number(whAny.unitPrice) : (slAny?.rate ? Number(slAny.rate) : (dbSubtotal > 0 ? dbSubtotal : undefined)),
    quantity: qAny.quantity || 1,
    discount: dbDiscount,
    gstPercent: dbGstRate,
    additionalCharges: Number(qAny.additionalCharges || 0),
    subsidyAmount: Number(sol?.subsidyAmount || qAny.subsidyAmount || 0),
  });

  const rawSubtotal = dbSubtotal > 0 ? dbSubtotal : commRes.subtotal;
  const rawDiscount = dbDiscount;
  const rawGstRate = dbGstRate > 0 ? dbGstRate : commRes.gstRate;
  const rawGstAmount = commRes.gstAmount;
  const rawAdditionalCharges = Number(qAny.additionalCharges || commRes.additionalCharges);
  const rawSubsidyAmount = Number(sol?.subsidyAmount || qAny.subsidyAmount || commRes.subsidyAmount);

  const rawTotalProjectCost = commRes.totalProjectCost;
  const rawGrandTotal = dbGrandTotal > 0 ? dbGrandTotal : commRes.grandTotal;

  const commercial: CommercialData = {
    subtotal: formatRupees(rawSubtotal),
    amount: formatRupees(rawSubtotal),
    discount: formatRupees(rawDiscount),
    gst: String(rawGstRate),
    gst_amount: formatRupees(rawGstAmount),
    additional_charges: formatRupees(rawAdditionalCharges),
    subsidy_amount: formatRupees(rawSubsidyAmount),
    total_project_cost: formatRupees(rawTotalProjectCost),
    net_investment: formatRupees(rawGrandTotal),
    final_amount: formatRupees(rawGrandTotal),
    grand_total: formatRupees(rawGrandTotal),
    amount_in_words: qAny.amountInWords || numberToWordsIndian(rawGrandTotal),
    rate_per_kw: derivedRatePerKw ? formatRupees(derivedRatePerKw) : "₹ 0",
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
      panel_brand: sol?.moduleTechnology || panelComp?.make || "Waaree / Adani",
      panel_wattage: panelComp?.description || "540 W",
      panel_quantity: panelComp?.quantity || "10",
      inverter_brand: inverterComp?.make || "Growatt / Solis",
      inverter_model: inverterComp?.description || "MIN 5000TL-X",
      structure_type: sol?.mountingStructureTechnology || structComp?.description || "High Rise GI Structure",
      battery: (sol?.batteryMake || sol?.batteryQuantity || batteryComp) ? "Yes" : "No",
      battery_make: sol?.batteryMake || batteryComp?.make || "N/A",
      battery_description: sol?.batteryDescription || batteryComp?.description || "N/A",
      battery_quantity: sol?.batteryQuantity ? String(sol.batteryQuantity) : batteryComp?.quantity || "0",
      annual_generation: sol?.forecastedSolarGeneration ? `${sol.forecastedSolarGeneration} kWh` : "7200 kWh",
      monthly_savings:
        sol?.ebBillBeforeSolar && sol?.ebBillAfterSolar
          ? formatRupees(Number(sol.ebBillBeforeSolar) - Number(sol.ebBillAfterSolar))
          : "₹ 4,500",
      payback_period: sol?.forecastedPaybackMonths
        ? `${(Number(sol.forecastedPaybackMonths) / 12).toFixed(1)} Years`
        : "5.5 Years",
      plant_life: "25 Years",
      eb_number: sol?.ebNumber || "N/A",
    };
    Object.assign(technical, solarData);
  } else if (categoryStr.includes("WATER_PUMP") || categoryStr.includes("WATER PUMP")) {
    const wpData: WaterPumpData = {
      pump_type: wpAny?.pumpType || "Submersible Pump",
      pump_motor: wpAny?.pumpMotor || (wpAny?.motorRatingHp ? `${wpAny.motorRatingHp} HP Motor` : "5 HP Brushless DC Motor"),
      pipe_details: wpAny?.pipeDetails || "2 inch HDPE (80m)",
      pump_warranty: wpAny?.pumpWarranty || wpAny?.warranty || "3 Years",
      plant_cost: wpAny?.plantCost ? formatRupees(Number(wpAny.plantCost)) : "₹ 0",
      solar_camera_cost: wpAny?.solarCameraCost ? formatRupees(Number(wpAny.solarCameraCost)) : "₹ 0",
      total_installed_capacity_wp: wpAny?.totalInstalledCapacityWp ? `${wpAny.totalInstalledCapacityWp} Wp` : "4860 Wp",
    };
    Object.assign(technical, wpData);
  } else if (categoryStr.includes("WATER_HEATER") || categoryStr.includes("WATER HEATER")) {
    const whData: WaterHeaterData = {
      heater_capacity: whAny?.capacityLpd ? `${whAny.capacityLpd} Liters` : "200 Liters",
      tank_type: whAny?.innerTankMaterial || "Stainless Steel SS-304",
      tube_type: whAny?.collectorType || "Three-Target Vacuum Tubes",
      inner_tank_thickness: "1.2 mm",
      stand_material: whAny?.standFrame || "Galvanized Steel",
      heater_warranty: whAny?.warranty || "5 Years",
    };
    Object.assign(technical, whData);
  } else if (categoryStr.includes("STREET_LIGHT") || categoryStr.includes("STREET LIGHT")) {
    const slData: StreetLightData = {
      light_pole: slAny?.poleHeight || "6m Octagonal GI Pole",
      light_battery: slAny?.lightBattery || slAny?.batteryLife || "LiFePO4 12V 36Ah",
      light_panel: slAny?.pvPanelWattage ? `${slAny.pvPanelWattage}W Monocrystalline` : "75W Monocrystalline",
      light_led_wattage: slAny?.wattage ? `${slAny.wattage}W LED Light` : "30W LED Light",
      light_backup: slAny?.autonomyDays ? `${slAny.autonomyDays} Days Autonomy` : "3 Days Autonomy",
    };
    Object.assign(technical, slData);
  }

  // 7. Flatten all properties into single object for Docxtemplater context
  const flattened: Record<string, any> = {
    ...customer,
    ...quotation,
    ...commercial,
    ...company,
    ...technical,
    components,
    timelines,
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

  // 3. Commercial Total Consistency & Non-Zero Check
  if (commercial.rawSubtotal <= 0) {
    errors.push(
      `Commercial values missing while generating quotation ${quotation.quotation_number}. Subtotal is ₹0.`
    );
  }
  if (commercial.rawGrandTotal <= 0) {
    errors.push(
      `Commercial values missing while generating quotation ${quotation.quotation_number}. Grand Total is ₹0.`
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
