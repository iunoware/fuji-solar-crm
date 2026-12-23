/**
 * FUJI SOLAR CRM - Standard Initial Quotation Default Values
 * Single Source of Truth for initial default values when creating a NEW quotation.
 */

export interface QuotationComponentDefaultItem {
  componentName: string;
  make: string;
  description: string;
  quantity: string;
  displayOrder: number;
}

export interface QuotationStandardDefaults {
  systemCapacity: string;
  plantCapacity: string;
  moduleTechnology: string;
  mountingStructureTechnology: string;
  projectType: string;
  requiredSpace: string;
  schemeType: string;
  forecastedSolarGeneration: number;
  dailyGenerationPerKw: number;
  forecastedPaybackMonths: number;
  ebBillBeforeSolar: number;
  ebBillAfterSolar: string | number;
  energyRatePerAnnum: number;
  quantity: number;
  ratePerKw: number;
  subtotal: number;
  gst: number;
  gstAmount: number;
  finalQuotedAmount: number;
  totalProjectCost: number;
  applySubsidy: boolean;
  subsidyAmount: number;
  paymentTerms: string;
  offerValidity: string;
  moduleProductWarranty: string;
  modulePerformanceWarranty: string;
  inverterWarranty: string;
  balanceOfSystemWarranty: string;
  defectLiability: string;
  components: QuotationComponentDefaultItem[];
}

export const STANDARD_QUOTATION_DEFAULTS: QuotationStandardDefaults = {
  // Project / Technical Summary
  systemCapacity: "5.0",
  plantCapacity: "5",
  moduleTechnology: "Bifacial / Topcon",
  mountingStructureTechnology: "G.I 6 – 8 ft structure",
  projectType: "Rooftop",
  requiredSpace: "300 Sq.Ft.",
  schemeType: "Direct – Net Metering",

  // ROI / Savings
  forecastedSolarGeneration: 9125,
  dailyGenerationPerKw: 5,
  forecastedPaybackMonths: 36,
  ebBillBeforeSolar: 11000, // 10 – 12 K range midpoint
  ebBillAfterSolar: "₹900/-", // Below 1 K
  energyRatePerAnnum: 8.5, // Reference Rs 90k semantics differs; CRM field remains ₹/Unit

  // Commercial Defaults
  quantity: 1,
  ratePerKw: 0.0,
  subtotal: 0.0,
  gst: 8.9,
  gstAmount: 0.0,
  finalQuotedAmount: 300000,
  totalProjectCost: 0.0,
  applySubsidy: false,
  subsidyAmount: 78000,

  // Payment Terms
  paymentTerms:
    "30% Purchase Order with Advance, 60% On Materials Delivery, 10% Completion of Erection & Commissioning",
  offerValidity: "15 Days",

  // Warranty Defaults
  moduleProductWarranty: "12",
  modulePerformanceWarranty: "25",
  inverterWarranty: "10",
  balanceOfSystemWarranty: "1",
  defectLiability: "1 Year from Date of Commissioning",

  // Technical Specification / Material Defaults
  components: [
    {
      componentName: "Solar PV Modules",
      // make: "RENEW / EMMVEE",
      make: "Vikram / Emmvee / Renew",
      // description: "550 wp",
      description: "580 / 600 / 615 / 630 wp",
      quantity: "09",
      displayOrder: 1,
    },
    {
      componentName: "Solar Inverter",
      // make: "SOLARYAAN",
      make: "Solaryaan / DEYE / POLYCAB",
      // description: "5 kw",
      description: "2kw / 3kw / 5kw / 10kw",
      quantity: "01",
      displayOrder: 2,
    },
    {
      componentName: "DC/AC Cables",
      make: "Polycab",
      description: "4 / 4 sq.mm",
      quantity: "As need",
      displayOrder: 3,
    },
    {
      componentName: "AC/DC Boxes",
      make: "V Guard",
      description: "Closed type",
      quantity: "1 set",
      displayOrder: 4,
    },
    {
      componentName: "Structures",
      // make: "Reputed",
      make: "G.I / ALUMINIUM",
      // description: "G.I 6 – 8 ft Structure",
      description: "3-5 / 6-8 / 7-9",
      quantity: "5 kw",
      displayOrder: 5,
    },
    {
      componentName: "Earth Kit",
      make: "Reputed",
      description: "Cu.Bonded",
      quantity: "2 set",
      displayOrder: 6,
    },
    {
      componentName: "Lightning Arrestor",
      make: "Reputed",
      description: "Cu.Bonded",
      quantity: "1 set",
      displayOrder: 7,
    },
  ],
};
