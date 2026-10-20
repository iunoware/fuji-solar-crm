/**
 * FUJI SOLAR CRM - Commercial Calculation Engine
 * Single Source of Truth for Commercial Calculations.
 */

import {
  CommercialCalculationService,
  CommercialCalculationInputs,
  CommercialCalculationResult,
  CommercialFieldDiscrepancy,
  CommercialValidationResult,
  RoiCalculationInputs,
  RoiCalculationResult,
  formatRupees,
  formatEnergyRate,
  numberToWordsIndian,
} from "./service";

export {
  CommercialCalculationService,
  formatRupees,
  formatEnergyRate,
  numberToWordsIndian,
};

export type {
  CommercialCalculationInputs,
  CommercialCalculationResult,
  CommercialFieldDiscrepancy,
  CommercialValidationResult,
  RoiCalculationInputs,
  RoiCalculationResult,
};

// ── Legacy Helper Wrappers (Delegated to CommercialCalculationService) ────────

export interface SolarSystemCommercialInputs {
  systemSizeKw: number;
  quantity?: number;
  ratePerKw: number;
  gstPercent: number;
  additionalCharges?: number;
  subsidyAmount?: number;
}

export interface SolarSystemCommercialResult {
  totalAmount: number;
  gstAmount: number;
  totalProjectCost: number;
  netInvestment: number;
  amountInWords: string;
}

export function calculateSolarSystemCommercial(
  inputs: SolarSystemCommercialInputs
): SolarSystemCommercialResult {
  const res = CommercialCalculationService.calculate({
    category: "SOLAR_SYSTEM",
    systemSizeKw: inputs.systemSizeKw,
    quantity: inputs.quantity,
    ratePerKw: inputs.ratePerKw,
    gstPercent: inputs.gstPercent,
    additionalCharges: inputs.additionalCharges,
    subsidyAmount: inputs.subsidyAmount,
  });

  return {
    totalAmount: res.subtotal,
    gstAmount: res.gstAmount,
    totalProjectCost: res.totalProjectCost,
    netInvestment: res.grandTotal,
    amountInWords: res.amountInWords,
  };
}

export interface WaterPumpCommercialInputs {
  plantCost: number;
  solarCameraCost?: number;
  gstPercent: number;
  panelWattage?: number;
  panelQuantity?: number;
}

export interface WaterPumpCommercialResult {
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  totalInstalledCapacityWp: number;
  amountInWords: string;
}

export function calculateWaterPumpCommercial(
  inputs: WaterPumpCommercialInputs
): WaterPumpCommercialResult {
  const res = CommercialCalculationService.calculate({
    category: "SOLAR_WATER_PUMP",
    plantCost: inputs.plantCost,
    solarCameraCost: inputs.solarCameraCost,
    gstPercent: inputs.gstPercent,
  });

  const watt = Math.max(0, inputs.panelWattage || 0);
  const qty = Math.max(0, inputs.panelQuantity || 0);

  return {
    subtotal: res.subtotal,
    gstAmount: res.gstAmount,
    grandTotal: res.grandTotal,
    totalInstalledCapacityWp: Math.round(watt * qty),
    amountInWords: res.amountInWords,
  };
}

export interface GenericCommercialInputs {
  unitPriceOrRate: number;
  quantity: number;
  gstPercent: number;
}

export interface GenericCommercialResult {
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  amountInWords: string;
}

export function calculateGenericCommercial(
  inputs: GenericCommercialInputs
): GenericCommercialResult {
  const res = CommercialCalculationService.calculate({
    category: "GENERIC",
    unitPrice: inputs.unitPriceOrRate,
    quantity: inputs.quantity,
    gstPercent: inputs.gstPercent,
  });

  return {
    subtotal: res.subtotal,
    gstAmount: res.gstAmount,
    grandTotal: res.grandTotal,
    amountInWords: res.amountInWords,
  };
}
