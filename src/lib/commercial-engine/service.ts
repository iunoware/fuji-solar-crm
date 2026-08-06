/**
 * FUJI SOLAR CRM - Single Authoritative Commercial Calculation Service
 * 
 * This service is the single source of truth for all commercial calculations
 * across UI wizard, API routes, database storage, Document Data Mapper, DOCX generator,
 * PDF generator, and validation engines.
 */

// Helper: Format Rupee Currency
export function formatRupees(amount: number): string {
  const safe = isNaN(amount) || amount === null || amount === undefined ? 0 : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(safe));
}

// Helper: Convert Number to Indian Rupee Words
const singleDigits = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function convertChunkUnderThousand(num: number): string {
  let str = "";
  if (num >= 100) {
    str += singleDigits[Math.floor(num / 100)] + " Hundred ";
    num %= 100;
  }
  if (num >= 10 && num <= 19) {
    str += teens[num - 10] + " ";
  } else {
    if (num >= 20) {
      str += tens[Math.floor(num / 10)] + " ";
      num %= 10;
    }
    if (num > 0) {
      str += singleDigits[num] + " ";
    }
  }
  return str.trim();
}

export function numberToWordsIndian(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount) || amount <= 0) {
    return "Rupees Zero Only";
  }

  let integerPart = Math.floor(Math.abs(amount));
  if (integerPart === 0) return "Rupees Zero Only";

  let words = "";

  // Crore (1,00,00,000)
  if (integerPart >= 10000000) {
    const crore = Math.floor(integerPart / 10000000);
    words += convertChunkUnderThousand(crore) + " Crore ";
    integerPart %= 10000000;
  }

  // Lakh (1,00,000)
  if (integerPart >= 100000) {
    const lakh = Math.floor(integerPart / 100000);
    words += convertChunkUnderThousand(lakh) + " Lakh ";
    integerPart %= 100000;
  }

  // Thousand (1,000)
  if (integerPart >= 1000) {
    const thousand = Math.floor(integerPart / 1000);
    words += convertChunkUnderThousand(thousand) + " Thousand ";
    integerPart %= 1000;
  }

  // Hundreds & Units
  if (integerPart > 0) {
    words += convertChunkUnderThousand(integerPart) + " ";
  }

  return `Rupees ${words.trim()} Only`;
}

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface CommercialCalculationInputs {
  category: "SOLAR_SYSTEM" | "SOLAR_WATER_PUMP" | "SOLAR_WATER_HEATER" | "SOLAR_STREET_LIGHT" | string;
  variant?: "ONGRID" | "OFFGRID" | "HYBRID" | string;
  systemSizeKw?: number;
  ratePerKw?: number;
  quantity?: number;
  plantCost?: number;
  solarCameraCost?: number;
  unitPrice?: number;
  discount?: number;
  gstPercent?: number;
  additionalCharges?: number;
  applySubsidy?: boolean;
  subsidyScheme?: string;
  subsidyAmount?: number;
  subtotal?: number;
}

export interface CommercialCalculationResult {
  subtotal: number;
  discount: number;
  taxableSubtotal: number;
  additionalCharges: number;
  taxableAmount: number;
  gstRate: number;
  gstAmount: number;
  totalProjectCost: number;
  applySubsidy: boolean;
  subsidyScheme: string;
  subsidyAmount: number;
  grandTotal: number;
  amountInWords: string;
  formatted: {
    subtotal: string;
    discount: string;
    taxableSubtotal: string;
    additionalCharges: string;
    taxableAmount: string;
    gstAmount: string;
    subsidyAmount: string;
    totalProjectCost: string;
    grandTotal: string;
  };
}

export interface CommercialFieldDiscrepancy {
  field: string;
  stored: number;
  expected: number;
  difference: number;
}

export interface CommercialValidationResult {
  isValid: boolean;
  discrepancies: CommercialFieldDiscrepancy[];
  formattedReport: string;
}

// ── Single Authoritative Commercial Calculation Class ────────────────────────

export class CommercialCalculationService {
  /**
   * Main calculation method.
   * Single source of truth for all commercial totals across UI, API, DB, and DOCX/PDF.
   */
  public static calculate(inputs: CommercialCalculationInputs): CommercialCalculationResult {
    const category = String(inputs.category || "SOLAR_SYSTEM").toUpperCase();

    const discount = 0; // Discount is not part of the quotation workflow
    const gstRate = Math.min(100, Math.max(0, inputs.gstPercent || 0));
    const additionalCharges = Math.max(0, inputs.additionalCharges || 0);

    const applySubsidy = Boolean(inputs.applySubsidy);
    const subsidyScheme = applySubsidy ? String(inputs.subsidyScheme || "") : "";
    const subsidyAmount = applySubsidy ? Math.max(0, inputs.subsidyAmount || 0) : 0;

    let subtotal = 0;

    if (category.includes("SOLAR_SYSTEM") || category.includes("SOLAR SYSTEM")) {
      const kw = Math.max(0, inputs.systemSizeKw || 0);
      const qty = Math.max(1, inputs.quantity || 1);
      const rate = Math.max(0, inputs.ratePerKw || 0);
      subtotal = Math.round(kw * qty * rate);
      if (!subtotal && (inputs.subtotal || inputs.plantCost)) {
        subtotal = Math.max(0, inputs.subtotal || inputs.plantCost || 0);
      }
    } else if (category.includes("WATER_PUMP") || category.includes("WATER PUMP")) {
      const plant = Math.max(0, inputs.plantCost || inputs.unitPrice || 0);
      const camera = Math.max(0, inputs.solarCameraCost || 0);
      subtotal = Math.round(plant + camera);
      if (!subtotal && inputs.subtotal) {
        subtotal = Math.max(0, inputs.subtotal);
      }
    } else {
      // Water Heater & Street Light
      const price = Math.max(0, inputs.unitPrice || inputs.plantCost || inputs.ratePerKw || 0);
      const qty = Math.max(1, inputs.quantity || 1);
      subtotal = Math.round(price * qty);
      if (!subtotal && inputs.subtotal) {
        subtotal = Math.max(0, inputs.subtotal);
      }
    }

    // Standardized Commercial Calculations (Base for Tax = Subtotal - Discount + Additional Charges):
    // 1. Taxable Subtotal = Subtotal - Discount
    const taxableSubtotal = Math.max(0, subtotal - discount);
    // 2. Taxable Base (Base for GST) = Taxable Subtotal + Additional Charges
    const taxableAmount = Math.max(0, taxableSubtotal + additionalCharges);
    // 3. GST Amount = Taxable Base × (GST % / 100)
    const gstAmount = Math.round(taxableAmount * (gstRate / 100));
    // 4. Total Project Cost = Taxable Base + GST Amount
    const totalProjectCost = Math.round(taxableAmount + gstAmount);
    // 5. Grand Total / Customer Payable = Total Project Cost (SUBSIDY IS INFORMATIONAL ONLY - NEVER DEDUCTED!)
    const grandTotal = totalProjectCost;

    const amountInWords = numberToWordsIndian(grandTotal);

    return {
      subtotal,
      discount,
      taxableSubtotal,
      additionalCharges,
      taxableAmount,
      gstRate,
      gstAmount,
      totalProjectCost,
      applySubsidy,
      subsidyScheme,
      subsidyAmount,
      grandTotal,
      amountInWords,
      formatted: {
        subtotal: formatRupees(subtotal),
        discount: formatRupees(discount),
        taxableSubtotal: formatRupees(taxableSubtotal),
        additionalCharges: formatRupees(additionalCharges),
        taxableAmount: formatRupees(taxableAmount),
        gstAmount: formatRupees(gstAmount),
        subsidyAmount: formatRupees(subsidyAmount),
        totalProjectCost: formatRupees(totalProjectCost),
        grandTotal: formatRupees(grandTotal),
      },
    };
  }

  /**
   * Compares stored commercial values against calculate() output.
   * Reports exact field discrepancies if values differ.
   */
  public static validate(
    stored: {
      subtotal?: number;
      discount?: number;
      gstAmount?: number;
      additionalCharges?: number;
      subsidyAmount?: number;
      totalProjectCost?: number;
      grandTotal?: number;
    },
    inputs: CommercialCalculationInputs
  ): CommercialValidationResult {
    const expected = this.calculate(inputs);
    const discrepancies: CommercialFieldDiscrepancy[] = [];

    const checkField = (field: string, storedVal?: number, expectedVal?: number) => {
      const s = Number(storedVal || 0);
      const e = Number(expectedVal || 0);
      const diff = Math.abs(s - e);
      if (diff > 2) { // Tolerance margin of 2 Rupees for rounding
        discrepancies.push({ field, stored: s, expected: e, difference: diff });
      }
    };

    if (stored.subtotal !== undefined) checkField("Subtotal", stored.subtotal, expected.subtotal);
    if (stored.discount !== undefined) checkField("Discount", stored.discount, expected.discount);
    if (stored.gstAmount !== undefined) checkField("GST Amount", stored.gstAmount, expected.gstAmount);
    if (stored.additionalCharges !== undefined) checkField("Additional Charges", stored.additionalCharges, expected.additionalCharges);
    if (stored.subsidyAmount !== undefined) checkField("Subsidy Amount", stored.subsidyAmount, expected.subsidyAmount);
    if (stored.totalProjectCost !== undefined) checkField("Total Project Cost", stored.totalProjectCost, expected.totalProjectCost);
    if (stored.grandTotal !== undefined) checkField("Grand Total", stored.grandTotal, expected.grandTotal);

    let reportLines = [`[COMMERCIAL CALCULATION AUDIT] Category: ${inputs.category}`];
    if (discrepancies.length === 0) {
      reportLines.push(" ✓ All stored commercial values are mathematically consistent.");
    } else {
      reportLines.push(" ✗ COMMERCIAL DISCREPANCIES DETECTED:");
      discrepancies.forEach((d) => {
        reportLines.push(
          `   • ${d.field.padEnd(20)} | Stored: ${formatRupees(d.stored)} | Expected: ${formatRupees(d.expected)} | Difference: ${formatRupees(d.difference)}`
        );
      });
    }

    const formattedReport = reportLines.join("\n");
    if (discrepancies.length > 0 && process.env.NODE_ENV !== "test") {
      console.warn(`\n${formattedReport}\n`);
    }

    return {
      isValid: discrepancies.length === 0,
      discrepancies,
      formattedReport,
    };
  }
}
