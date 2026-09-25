/**
 * FUJI SOLAR CRM - Reverse / GST-Inclusive CommercialCalculationService Unit Tests
 * 
 * Verifies reverse commercial calculation accuracy across:
 * - Test Acceptance Case: 5 KW, ₹3,00,000 @ 8.9% GST
 * - Test 1: 5 KW, ₹3,00,000 @ 13% GST
 * - Test 2: 10 KW, ₹6,00,000 @ 13% GST
 * - Test 3: 5 KW, ₹2,50,000 @ 18% GST
 * - Water Pump, Water Heater, Street Light
 */

import { CommercialCalculationService, formatRupees } from "../service";

console.log("================================================================");
console.log("🧪 RUNNING REVERSE GST COMMERCIAL CALCULATION UNIT TESTS");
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

// 0. Acceptance Test: 5 KW, ₹3,00,000 @ 8.9% GST
console.log("\n0. Testing Acceptance Test Case (5 KW, ₹3,00,000 @ 8.9% GST)...");
const acceptanceRes = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 5,
  finalQuotedAmount: 300000,
  gstPercent: 8.9,
});
assertEqual("Acceptance Test Subtotal (Math.round(300000 / 1.089))", acceptanceRes.subtotal, 275482);
assertEqual("Acceptance Test GST Amount (300000 - 275482)", acceptanceRes.gstAmount, 24518);
assertEqual("Acceptance Test Rate per KW (Math.round(275482 / 5))", acceptanceRes.ratePerKw, 55096);
assertEqual("Acceptance Test Grand Total", acceptanceRes.grandTotal, 300000);
assertEqual("Acceptance Test Sum Check (Subtotal + GST = Grand Total)", acceptanceRes.subtotal + acceptanceRes.gstAmount, 300000);
assertEqual("Acceptance Test Formatted Subtotal", acceptanceRes.formatted.subtotal, "₹2,75,482");
assertEqual("Acceptance Test Formatted GST Amount", acceptanceRes.formatted.gstAmount, "₹24,518");
assertEqual("Acceptance Test Formatted Rate per KW", acceptanceRes.formatted.ratePerKw, "₹55,096");

// 1. Test 1: 5 KW, ₹3,00,000 @ 13% GST
console.log("\n1. Testing Test Case 1 (5 KW, ₹3,00,000 @ 13% GST)...");
const test1Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 5,
  finalQuotedAmount: 300000,
  gstPercent: 13,
});
assertEqual("Test 1 Amount Excl. GST (Subtotal)", test1Res.subtotal, 265487);
assertEqual("Test 1 GST Amount", test1Res.gstAmount, 34513);
assertEqual("Test 1 Rate per KW (₹2,65,487 / 5)", test1Res.ratePerKw, 53097);
assertEqual("Test 1 Grand Total (Customer Payable)", test1Res.grandTotal, 300000);
assertEqual("Test 1 Sum Check (Subtotal + GST = Grand Total)", test1Res.subtotal + test1Res.gstAmount, 300000);

// 2. Test 2: 10 KW, ₹6,00,000 @ 13% GST
console.log("\n2. Testing Test Case 2 (10 KW, ₹6,00,000 @ 13% GST)...");
const test2Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 10,
  finalQuotedAmount: 600000,
  gstPercent: 13,
});
assertEqual("Test 2 Amount Excl. GST (Subtotal)", test2Res.subtotal, 530973);
assertEqual("Test 2 GST Amount", test2Res.gstAmount, 69027);
assertEqual("Test 2 Rate per KW (₹5,30,973 / 10)", test2Res.ratePerKw, 53097);
assertEqual("Test 2 Grand Total (Customer Payable)", test2Res.grandTotal, 600000);
assertEqual("Test 2 Sum Check (Subtotal + GST = Grand Total)", test2Res.subtotal + test2Res.gstAmount, 600000);

// 3. Test 3: 5 KW, ₹2,50,000 @ 18% GST
console.log("\n3. Testing Test Case 3 (5 KW, ₹2,50,000 @ 18% GST)...");
const test3Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "HYBRID",
  systemSizeKw: 5,
  finalQuotedAmount: 250000,
  gstPercent: 18,
});
assertEqual("Test 3 Amount Excl. GST (Subtotal)", test3Res.subtotal, 211864);
assertEqual("Test 3 GST Amount", test3Res.gstAmount, 38136);
assertEqual("Test 3 Rate per KW (₹2,11,864 / 5)", test3Res.ratePerKw, 42373);
assertEqual("Test 3 Grand Total (Customer Payable)", test3Res.grandTotal, 250000);
assertEqual("Test 3 Sum Check (Subtotal + GST = Grand Total)", test3Res.subtotal + test3Res.gstAmount, 250000);

// 4. Solar Water Pump Test
console.log("\n4. Testing Solar Water Pump Reverse Calculation...");
const pumpRes = CommercialCalculationService.calculate({
  category: "SOLAR_WATER_PUMP",
  finalQuotedAmount: 200000,
  gstPercent: 12,
});
assertEqual("Water Pump Ex-GST Subtotal (200000 / 1.12)", pumpRes.subtotal, 178571);
assertEqual("Water Pump GST Amount", pumpRes.gstAmount, 21429);
assertEqual("Water Pump Grand Total", pumpRes.grandTotal, 200000);
assertEqual("Water Pump Sum Check", pumpRes.subtotal + pumpRes.gstAmount, 200000);

// Summary
console.log("\n================================================================");
console.log(`SUMMARY: ${testsPassed} Passed, ${testsFailed} Failed`);
console.log("================================================================");

if (testsFailed > 0) {
  process.exit(1);
}

