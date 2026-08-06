/**
 * FUJI SOLAR CRM - CommercialCalculationService Unit Tests
 * 
 * Verifies commercial calculation accuracy across:
 * - On Grid Solar System
 * - Off Grid Solar System
 * - Hybrid Solar System
 * - Solar Water Pump
 * - Solar Water Heater
 * - Solar Street Light
 * - Field Discrepancy Reporting
 */

import { CommercialCalculationService, formatRupees } from "../service";

console.log("================================================================");
console.log("🧪 RUNNING COMMERCIAL CALCULATION SERVICE UNIT TESTS");
console.log("================================================================");

let testsPassed = 0;
let testsFailed = 0;

function assertEqual(testName: string, actual: any, expected: any) {
  if (actual === expected) {
    console.log(`  ✓ PASSED: ${testName}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAILED: ${testName} | Actual: ${actual} | Expected: ${expected}`);
    testsFailed++;
  }
}

// 1. Solar System - On Grid
console.log("\n1. Testing Solar System - On Grid...");
const onGridRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 5,
  quantity: 1,
  ratePerKw: 58000,
  gstPercent: 13.8,
  additionalCharges: 5000,
  subsidyAmount: 78000,
});
assertEqual("On Grid Subtotal (5 KW * ₹58,000)", onGridRes.subtotal, 290000);
assertEqual("On Grid GST Amount (13.8% of ₹290,000)", onGridRes.gstAmount, 40020);
assertEqual("On Grid Total Project Cost (₹290k + ₹40,020 + ₹5k)", onGridRes.totalProjectCost, 335020);
assertEqual("On Grid Grand Total (₹335,020 - ₹78k subsidy)", onGridRes.grandTotal, 257020);
assertEqual("Formatted Grand Total", onGridRes.formatted.grandTotal, formatRupees(257020));

// 2. Solar System - Off Grid (With Subsidy = 0)
console.log("\n2. Testing Solar System - Off Grid...");
const offGridRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "OFFGRID",
  systemSizeKw: 3,
  quantity: 1,
  ratePerKw: 75000,
  discount: 5000,
  gstPercent: 12,
  additionalCharges: 2500,
  subsidyAmount: 0,
});
assertEqual("Off Grid Subtotal (3 KW * ₹75,000)", offGridRes.subtotal, 225000);
assertEqual("Off Grid GST Amount (12% of ₹220,000 taxable)", offGridRes.gstAmount, 26400);
assertEqual("Off Grid Total Project Cost (₹220k + ₹26,400 + ₹2,500)", offGridRes.totalProjectCost, 248900);
assertEqual("Off Grid Grand Total", offGridRes.grandTotal, 248900);

// 3. Solar System - Hybrid
console.log("\n3. Testing Solar System - Hybrid...");
const hybridRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "HYBRID",
  systemSizeKw: 10,
  quantity: 1,
  ratePerKw: 65000,
  discount: 20000,
  gstPercent: 13.8,
  additionalCharges: 10000,
  subsidyAmount: 78000,
});
assertEqual("Hybrid Subtotal (10 KW * ₹65,000)", hybridRes.subtotal, 650000);
assertEqual("Hybrid GST Amount (13.8% of ₹630,000)", hybridRes.gstAmount, 86940);
assertEqual("Hybrid Total Project Cost (₹630k + ₹86,940 + ₹10k)", hybridRes.totalProjectCost, 726940);
assertEqual("Hybrid Grand Total (₹726,940 - ₹78k)", hybridRes.grandTotal, 648940);

// 4. User Example Problem Verification (Total Project Cost ₹294,000 - Subsidy ₹78,000)
console.log("\n4. Verifying User Reported Example Case...");
const userCaseRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  systemSizeKw: 4.418, // Capacity yielding ₹253,954 subtotal approx
  ratePerKw: 58000,
  discount: 0,
  gstPercent: 13.8,
  additionalCharges: 5000,
  subsidyAmount: 78000,
});
const customUserRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  systemSizeKw: 4.38,
  ratePerKw: 58000,
  gstPercent: 13.8,
  additionalCharges: 5000,
  subsidyAmount: 78000,
});
assertEqual("User Case Net Investment Formula (Total Project Cost - Subsidy)", customUserRes.grandTotal, customUserRes.totalProjectCost - 78000);

// 5. Water Pump
console.log("\n5. Testing Solar Water Pump...");
const pumpRes = CommercialCalculationService.calculate({
  category: "SOLAR_WATER_PUMP",
  plantCost: 180000,
  solarCameraCost: 15000,
  discount: 5000,
  gstPercent: 12,
  additionalCharges: 3000,
  subsidyAmount: 40000,
});
assertEqual("Water Pump Subtotal (₹180k + ₹15k)", pumpRes.subtotal, 195000);
assertEqual("Water Pump GST Amount (12% of ₹190k)", pumpRes.gstAmount, 22800);
assertEqual("Water Pump Total Project Cost (₹190k + ₹22,800 + ₹3,000)", pumpRes.totalProjectCost, 215800);
assertEqual("Water Pump Grand Total (₹215,800 - ₹40,000)", pumpRes.grandTotal, 175800);

// 6. Water Heater
console.log("\n6. Testing Solar Water Heater...");
const heaterRes = CommercialCalculationService.calculate({
  category: "SOLAR_WATER_HEATER",
  unitPrice: 28000,
  quantity: 2,
  discount: 2000,
  gstPercent: 12,
  additionalCharges: 1500,
  subsidyAmount: 0,
});
assertEqual("Water Heater Subtotal (2 * ₹28,000)", heaterRes.subtotal, 56000);
assertEqual("Water Heater GST Amount (12% of ₹54k)", heaterRes.gstAmount, 6480);
assertEqual("Water Heater Grand Total (₹54k + ₹6,480 + ₹1,500)", heaterRes.grandTotal, 61980);

// 7. Street Light
console.log("\n7. Testing Solar Street Light...");
const lightRes = CommercialCalculationService.calculate({
  category: "SOLAR_STREET_LIGHT",
  unitPrice: 12000,
  quantity: 5,
  discount: 3000,
  gstPercent: 12,
  additionalCharges: 2000,
  subsidyAmount: 0,
});
assertEqual("Street Light Subtotal (5 * ₹12,000)", lightRes.subtotal, 60000);
assertEqual("Street Light GST Amount (12% of ₹57k)", lightRes.gstAmount, 6840);
assertEqual("Street Light Grand Total (₹57k + ₹6,840 + ₹2,000)", lightRes.grandTotal, 65840);

// 8. Field Discrepancy Reporting Test
console.log("\n8. Testing Field Discrepancy Reporting Engine...");
const storedMismatched = {
  subtotal: 290000,
  discount: 0,
  gstAmount: 40020,
  additionalCharges: 5000,
  subsidyAmount: 78000,
  totalProjectCost: 335020,
  grandTotal: 300000, // Intentionally wrong (should be 257020)
};
const valResult = CommercialCalculationService.validate(storedMismatched, {
  category: "SOLAR_SYSTEM",
  systemSizeKw: 5,
  ratePerKw: 58000,
  gstPercent: 13.8,
  additionalCharges: 5000,
  subsidyAmount: 78000,
});

assertEqual("Validation catches discrepancy", valResult.isValid, false);
assertEqual("Discrepancy count", valResult.discrepancies.length, 1);
assertEqual("Discrepancy field is Grand Total", valResult.discrepancies[0].field, "Grand Total");
assertEqual("Discrepancy Stored Value", valResult.discrepancies[0].stored, 300000);
assertEqual("Discrepancy Expected Value", valResult.discrepancies[0].expected, 257020);
assertEqual("Discrepancy Difference", valResult.discrepancies[0].difference, 42980);

console.log("\n================================================================");
console.log(`SUMMARY: ${testsPassed} Passed, ${testsFailed} Failed.`);
console.log("================================================================");

if (testsFailed > 0) {
  process.exit(1);
}
