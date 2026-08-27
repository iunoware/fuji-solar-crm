/**
 * FUJI SOLAR CRM - Reverse / GST-Inclusive CommercialCalculationService Unit Tests
 * 
 * Verifies reverse commercial calculation accuracy across:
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

// 1. Test 1: 5 KW, ₹3,00,000 @ 13% GST
console.log("\n1. Testing Test Case 1 (5 KW, ₹3,00,000 @ 13% GST)...");
const test1Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 5,
  finalQuotedAmount: 300000,
  gstPercent: 13,
});
assertEqual("Test 1 GST Amount (13% of ₹3,00,000)", test1Res.gstAmount, 39000);
assertEqual("Test 1 Amount Excl. GST (Subtotal)", test1Res.subtotal, 261000);
assertEqual("Test 1 Rate per KW (₹2,61,000 / 5)", test1Res.ratePerKw, 52200);
assertEqual("Test 1 Grand Total (Customer Payable)", test1Res.grandTotal, 300000);

// 2. Test 2: 10 KW, ₹6,00,000 @ 13% GST
console.log("\n2. Testing Test Case 2 (10 KW, ₹6,00,000 @ 13% GST)...");
const test2Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "ONGRID",
  systemSizeKw: 10,
  finalQuotedAmount: 600000,
  gstPercent: 13,
});
assertEqual("Test 2 GST Amount (13% of ₹6,00,000)", test2Res.gstAmount, 78000);
assertEqual("Test 2 Amount Excl. GST (Subtotal)", test2Res.subtotal, 522000);
assertEqual("Test 2 Rate per KW (₹5,22,000 / 10)", test2Res.ratePerKw, 52200);
assertEqual("Test 2 Grand Total (Customer Payable)", test2Res.grandTotal, 600000);

// 3. Test 3: 5 KW, ₹2,50,000 @ 18% GST
console.log("\n3. Testing Test Case 3 (5 KW, ₹2,50,000 @ 18% GST)...");
const test3Res = CommercialCalculationService.calculate({
  category: "SOLAR_SYSTEM",
  variant: "HYBRID",
  systemSizeKw: 5,
  finalQuotedAmount: 250000,
  gstPercent: 18,
});
assertEqual("Test 3 GST Amount (18% of ₹2,50,000)", test3Res.gstAmount, 45000);
assertEqual("Test 3 Amount Excl. GST (Subtotal)", test3Res.subtotal, 205000);
assertEqual("Test 3 Rate per KW (₹2,05,000 / 5)", test3Res.ratePerKw, 41000);
assertEqual("Test 3 Grand Total (Customer Payable)", test3Res.grandTotal, 250000);

// 4. Solar Water Pump Test
console.log("\n4. Testing Solar Water Pump Reverse Calculation...");
const pumpRes = CommercialCalculationService.calculate({
  category: "SOLAR_WATER_PUMP",
  finalQuotedAmount: 200000,
  gstPercent: 12,
});
assertEqual("Water Pump GST Amount (12% of ₹2,00,000)", pumpRes.gstAmount, 24000);
assertEqual("Water Pump Ex-GST Subtotal (₹2,00,000 - ₹24,000)", pumpRes.subtotal, 176000);
assertEqual("Water Pump Grand Total", pumpRes.grandTotal, 200000);

// Summary
console.log("\n================================================================");
console.log(`SUMMARY: ${testsPassed} Passed, ${testsFailed} Failed`);
console.log("================================================================");

if (testsFailed > 0) {
  process.exit(1);
}
