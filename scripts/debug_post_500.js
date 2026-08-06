require('dotenv').config();
require('ts-node').register({ transpileOnly: true });
require('tsconfig-paths').register();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function debugPost500() {
  console.log("=========================================================");
  console.log("DEBUGGING POST /api/quotations 500 INTERNAL SERVER ERROR");
  console.log("=========================================================");

  const customer = await prisma.customer.findFirst({ where: { deletedAt: null }, include: { city: true } });
  const user = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN', deletedAt: null } });

  if (!customer || !user) {
    console.error("❌ Baseline customer or user missing.");
    return;
  }

  // Construct exact payload sent when user clicks "Submit for Approval"
  const payload = {
    customerId: customer.id,
    submittedTo: customer.name,
    address: customer.address || "Sample Address",
    contactNumber: customer.phone,
    email: customer.email || "test@example.com",
    city: customer.city ? customer.city.name : "Chennai",

    category: "Solar System",
    variant: "On Grid",
    productModel: "5.0 KW",
    templateId: null,

    quotationDate: new Date().toISOString().split("T")[0],
    offerValidity: "15 Days",
    validity: "15 Days",

    amount: 275000,
    subtotal: 275000,
    discount: 10000,
    gst: 18,
    gstAmount: 47700,
    additionalCharges: 5000,
    subsidyAmount: 78000,
    taxableAmount: 265000,
    totalProjectCost: 317700,
    finalAmount: 239700,
    grandTotal: 239700,
    amountInWords: "Rupees Two Lakh Thirty Nine Thousand Seven Hundred Only",
    ratePerKw: 55000,

    systemCapacity: "5.0 KW",
    subsidyScheme: "PM Surya Ghar Yojana",
    projectType: "Residential Rooftop",
    moduleTechnology: "Mono PERC 540W",
    mountingStructureTechnology: "High Rise GI Structure",
    preparedBy: user.name,
    status: "Pending Approval",

    components: [
      { componentName: "Mono PERC PV Panels", make: "Waaree", description: "540W", quantity: "10", displayOrder: 1 }
    ],
    timelines: [
      { stageName: "Site Survey", durationDays: 2, displayOrder: 1 }
    ]
  };

  console.log("\nAttempting to call POST /api/quotations handler directly...");
  const { POST } = require('../src/app/api/quotations/route.ts');

  try {
    const req = new Request("http://localhost:3000/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const res = await POST(req);
    const resText = await res.text();
    console.log(`Response Status: ${res.status}`);
    console.log(`Response Body: ${resText}`);
  } catch (err) {
    console.error("\n❌ UNCAUGHT ERROR IN POST HANDLER:");
    console.error(err);
  }
}

debugPost500()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
