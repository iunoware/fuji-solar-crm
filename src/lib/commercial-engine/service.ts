/**
 * FUJI SOLAR CRM - Single Authoritative Commercial Calculation Service
 *
 * This service is the single source of truth for all commercial calculations
 * across UI wizard, API routes, database storage, Document Data Mapper, DOCX generator,
 * PDF generator, and validation engines.
 */

// Helper: Format Rupee Currency
export function formatRupees(
  amount: number | string | null | undefined,
  decimals: number = 2,
): string {
  if (amount === null || amount === undefined || amount === "") {
    return "₹ 0.00";
  }
  let num: number;
  if (typeof amount === "number") {
    num = amount;
  } else {
    const cleanStr = String(amount).replace(/₹/g, "").replace(/,/g, "").trim();
    num = Number(cleanStr);
  }
  const safe = isNaN(num) ? 0 : num;
  const isNegative = safe < 0;
  const absVal = Math.abs(safe);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absVal);
  return isNegative ? `- ₹ ${formatted}` : `₹ ${formatted}`;
}

// Helper: Format Energy Rate without rounding exact decimals
export function formatEnergyRate(rate: number | string | null | undefined): string {
  if (rate === null || rate === undefined || rate === "" || isNaN(Number(rate))) {
    return "";
  }
  const num = Number(rate);
  if (num === 0) return "";
  return `₹ ${num}`;
}

// Helper: Convert Number to Indian Rupee Words
const singleDigits = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
];
const teens = [
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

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

// ── Interfaces

export interface CommercialCalculationInputs {
  category:
    | "SOLAR_SYSTEM"
    | "SOLAR_WATER_PUMP"
    | "SOLAR_WATER_HEATER"
    | "SOLAR_STREET_LIGHT"
    | string;
  variant?: "ONGRID" | "OFFGRID" | "HYBRID" | string;
  customerType?: string;
  systemSizeKw?: number;
  ratePerKw?: number;
  finalQuotedAmount?: number;
  finalAmount?: number;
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
  ratePerKw: number;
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
    ratePerKw: string;
    subsidyAmount: string;
    totalProjectCost: string;
    grandTotal: string;
  };
}

export interface RoiCalculationInputs {
  systemSizeKw: number;
  energyRate: number;
  finalQuotedAmount?: number;
  amountBeforeGST: number;
  applySubsidy: boolean;
  subsidyAmount: number;
  dailyGenerationPerKw?: number;
}

export interface RoiCalculationResult {
  annualSolarGeneration: number;
  dailyGenerationPerKw: number;
  energyRate: number;
  annualSavings: number;
  lifeSavings: number;
  amountBeforeGST: number;
  subsidyAmount: number;
  effectiveInvestment: number;
  paybackMonths: number | null;
  formatted: {
    annualSolarGeneration: string;
    dailyGenerationPerKw: string;
    energyRate: string;
    annualSavings: string;
    lifeSavings: string;
    amountBeforeGST: string;
    subsidyAmount: string;
    effectiveInvestment: string;
    paybackPeriod: string;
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

// ── Single Authoritative Commercial Calculation Class

export class CommercialCalculationService {
  /**
   * Main calculation method.
   * Single source of truth for all commercial totals across UI, API, DB, and DOCX/PDF.
   * Performs Reverse / GST-Inclusive calculation where the Admin inputs the Final Quoted Amount.
   */
  public static calculate(
    inputs: CommercialCalculationInputs,
  ): CommercialCalculationResult {
    const category = String(inputs.category || "SOLAR_SYSTEM").toUpperCase();
    const discount = 0; // Discount is completely removed from the quotation workflow
    const gstRate = Math.min(100, Math.max(0, inputs.gstPercent || 0));
    const additionalCharges = 0; // No unexpected additional charges added on top of final amount

    const applySubsidy = Boolean(inputs.applySubsidy);
    const subsidyScheme = applySubsidy
      ? String(inputs.subsidyScheme || "")
      : "";
    const subsidyAmount = applySubsidy
      ? Math.round(Math.max(0, inputs.subsidyAmount || 0))
      : 0;

    const kw = Math.max(0, inputs.systemSizeKw || 0);
    const qty = Math.max(1, inputs.quantity || 1);

    // 1. Determine Final Quoted Customer Amount (GST-inclusive)
    let grandTotal = 0;
    const providedFinal = Math.max(
      0,
      inputs.finalQuotedAmount || inputs.finalAmount || 0,
    );

    if (providedFinal > 0) {
      grandTotal = Math.round(providedFinal);
    } else if (
      category.includes("SOLAR_SYSTEM") ||
      category.includes("SOLAR SYSTEM")
    ) {
      const rate = Math.max(0, inputs.ratePerKw || 0);
      const rawSubtotal = Math.round(kw * qty * rate);
      if (rawSubtotal > 0) {
        grandTotal = Math.round(rawSubtotal * (1 + gstRate / 100));
      } else if (inputs.subtotal || inputs.plantCost) {
        const fallbackBase = Math.max(
          0,
          inputs.subtotal || inputs.plantCost || 0,
        );
        grandTotal = Math.round(fallbackBase * (1 + gstRate / 100));
      }
    } else if (
      category.includes("WATER_PUMP") ||
      category.includes("WATER PUMP")
    ) {
      const plant = Math.max(0, inputs.plantCost || inputs.unitPrice || 0);
      const camera = Math.max(0, inputs.solarCameraCost || 0);
      const fallbackBase = Math.round(plant + camera);
      if (fallbackBase > 0) {
        grandTotal = Math.round(fallbackBase * (1 + gstRate / 100));
      } else if (inputs.subtotal) {
        grandTotal = Math.round(
          Math.max(0, inputs.subtotal) * (1 + gstRate / 100),
        );
      }
    } else {
      // Water Heater & Street Light
      const price = Math.max(
        0,
        inputs.unitPrice || inputs.plantCost || inputs.ratePerKw || 0,
      );
      const fallbackBase = Math.round(price * qty);
      if (fallbackBase > 0) {
        grandTotal = Math.round(fallbackBase * (1 + gstRate / 100));
      } else if (inputs.subtotal) {
        grandTotal = Math.round(
          Math.max(0, inputs.subtotal) * (1 + gstRate / 100),
        );
      }
    }

    // 2. Reverse GST-Inclusive Calculations:
    // Base Amount (Taxable Amount) = Math.round(Final Quoted Amount / (1 + GST% / 100))
    // GST Amount = Final Quoted Amount - Base Amount
    const gstRateDecimal = gstRate / 100;
    let subtotal = grandTotal;
    let gstAmount = 0;

    if (grandTotal > 0 && gstRateDecimal > 0) {
      subtotal = Math.round(grandTotal / (1 + gstRateDecimal));
      gstAmount = grandTotal - subtotal;
    }

    const taxableSubtotal = subtotal;
    const taxableAmount = subtotal;
    const totalProjectCost = grandTotal;

    // Rate Per KW (Ex-Tax) = Amount Excluding GST / System Size
    const ratePerKw = kw > 0 ? Math.round(subtotal / kw) : 0;

    const amountInWords = numberToWordsIndian(grandTotal);

    return {
      subtotal,
      discount,
      taxableSubtotal,
      additionalCharges,
      taxableAmount,
      gstRate,
      gstAmount,
      ratePerKw,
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
        ratePerKw: formatRupees(ratePerKw),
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
    inputs: CommercialCalculationInputs,
  ): CommercialValidationResult {
    const expected = this.calculate(inputs);
    const discrepancies: CommercialFieldDiscrepancy[] = [];

    const checkField = (
      field: string,
      storedVal?: number,
      expectedVal?: number,
    ) => {
      const s = Number(storedVal || 0);
      const e = Number(expectedVal || 0);
      const diff = Math.abs(s - e);
      if (diff > 5) {
        // Tolerance margin of 5 Rupees for rounding
        discrepancies.push({ field, stored: s, expected: e, difference: diff });
      }
    };

    if (stored.subtotal !== undefined)
      checkField("Subtotal", stored.subtotal, expected.subtotal);
    if (stored.discount !== undefined)
      checkField("Discount", stored.discount, expected.discount);
    if (stored.gstAmount !== undefined)
      checkField("GST Amount", stored.gstAmount, expected.gstAmount);
    if (stored.additionalCharges !== undefined)
      checkField(
        "Additional Charges",
        stored.additionalCharges,
        expected.additionalCharges,
      );
    if (stored.subsidyAmount !== undefined)
      checkField(
        "Subsidy Amount",
        stored.subsidyAmount,
        expected.subsidyAmount,
      );
    if (stored.totalProjectCost !== undefined)
      checkField(
        "Total Project Cost",
        stored.totalProjectCost,
        expected.totalProjectCost,
      );
    if (stored.grandTotal !== undefined)
      checkField("Grand Total", stored.grandTotal, expected.grandTotal);

    let reportLines = [
      `[COMMERCIAL CALCULATION AUDIT] Category: ${inputs.category}`,
    ];
    if (discrepancies.length === 0) {
      reportLines.push(
        " ✓ All stored commercial values are mathematically consistent.",
      );
    } else {
      reportLines.push(" ✗ COMMERCIAL DISCREPANCIES DETECTED:");
      discrepancies.forEach((d) => {
        reportLines.push(
          `   • ${d.field.padEnd(20)} | Stored: ${formatRupees(d.stored)} | Expected: ${formatRupees(d.expected)} | Difference: ${formatRupees(d.difference)}`,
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

  /**
   * Single source of truth for ROI and Savings Projections calculation.
   *
   * Formula rules:
   * - annualSolarGeneration = systemSizeKw * dailyGenerationPerKw * 365 (Default: 5 units/day/kW)
   * - annualSavings = annualSolarGeneration * energyRate
   * - amountBeforeGST = subtotal (taxable amount)
   * - subsidyAmount = applySubsidy ? subsidyAmount : 0
   * - effectiveInvestment = finalQuotedAmount - subsidyAmount
   * - paybackYears = effectiveInvestment / annualSavings
   * - paybackMonths = Math.round(paybackYears * 12)
   */
  public static calculateRoi(
    inputs: RoiCalculationInputs,
  ): RoiCalculationResult {
    const kw = Math.max(0, inputs.systemSizeKw || 0);
    const dailyGenerationPerKw =
      inputs.dailyGenerationPerKw !== undefined &&
      inputs.dailyGenerationPerKw !== null &&
      !isNaN(Number(inputs.dailyGenerationPerKw)) &&
      Number(inputs.dailyGenerationPerKw) > 0
        ? Number(inputs.dailyGenerationPerKw)
        : 5;
    const energyRate = Math.max(0, inputs.energyRate || 0);
    const amountBeforeGST = Math.max(0, inputs.amountBeforeGST || 0);
    const finalQuotedAmount = Math.max(
      0,
      inputs.finalQuotedAmount !== undefined
        ? inputs.finalQuotedAmount
        : amountBeforeGST,
    );
    const applySubsidy = Boolean(inputs.applySubsidy);
    const subsidyAmount = applySubsidy
      ? Math.max(0, inputs.subsidyAmount || 0)
      : 0;

    const annualSolarGeneration =
      kw > 0 ? Math.round(kw * dailyGenerationPerKw * 365 * 100) / 100 : 0;
    const annualSavings =
      annualSolarGeneration > 0 && energyRate > 0
        ? annualSolarGeneration * energyRate
        : 0;
    const lifeSavings = annualSavings * 20;

    const effectiveInvestment = finalQuotedAmount - subsidyAmount;

    let paybackMonths: number | null = null;
    if (effectiveInvestment > 0 && annualSavings > 0) {
      const paybackYears = effectiveInvestment / annualSavings;
      paybackMonths = Math.round(paybackYears * 12);
    }

    const formatCurrencyWithDecimals = (val: number): string => {
      if (isNaN(val) || val <= 0) return "₹ 0.00";
      return formatRupees(val, 2);
    };

    return {
      annualSolarGeneration,
      dailyGenerationPerKw,
      energyRate,
      annualSavings,
      lifeSavings,
      amountBeforeGST,
      subsidyAmount,
      effectiveInvestment,
      paybackMonths,
      formatted: {
        annualSolarGeneration:
          annualSolarGeneration > 0
            ? `${annualSolarGeneration.toLocaleString("en-IN", { maximumFractionDigits: 2 })} Units`
            : "—",
        dailyGenerationPerKw: `${dailyGenerationPerKw} Units`,
        energyRate: energyRate > 0 ? formatEnergyRate(energyRate) : "—",
        annualSavings:
          annualSavings > 0 ? formatCurrencyWithDecimals(annualSavings) : "—",
        lifeSavings: lifeSavings > 0 ? formatRupees(lifeSavings) : "—",
        amountBeforeGST: formatRupees(amountBeforeGST),
        subsidyAmount: formatRupees(subsidyAmount),
        effectiveInvestment:
          effectiveInvestment > 0 ? formatRupees(effectiveInvestment) : "—",
        paybackPeriod:
          paybackMonths !== null && paybackMonths > 0
            ? `${paybackMonths} Months`
            : "—",
      },
    };
  }
}
