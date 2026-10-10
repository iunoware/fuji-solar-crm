import { formatEbBillAfterSolar } from "../src/lib/docx-engine/mapper";

console.log("10000 - 20000 ->", formatEbBillAfterSolar("10000 - 20000"));
console.log("900 ->", formatEbBillAfterSolar("900"));
console.log("10000-20000 ->", formatEbBillAfterSolar("10000-20000"));
console.log("₹ 10,000 - ₹ 20,000 ->", formatEbBillAfterSolar("₹ 10,000 - ₹ 20,000"));
