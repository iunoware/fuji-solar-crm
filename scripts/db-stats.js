const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "../.env");

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf8");
  content.split("\n").forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      let value = match[2] ? match[2].trim() : "";
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[match[1]] = value;
    }
  });
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function getStats() {
  const customerCount = await prisma.customer.count();
  const projectCount = await prisma.project.count();
  const quotationCount = await prisma.quotation.count();
  const invoiceCount = await prisma.invoice.count();
  
  const quotationWithProj = await prisma.quotation.count({ where: { NOT: { projectId: null } } });
  const quotationWithoutProj = await prisma.quotation.count({ where: { projectId: null } });

  console.log("DB Stats:");
  console.log(`Customers: ${customerCount}`);
  console.log(`Projects: ${projectCount}`);
  console.log(`Quotations: ${quotationCount} (with project: ${quotationWithProj}, without: ${quotationWithoutProj})`);
  console.log(`Invoices: ${invoiceCount}`);

  await prisma.$disconnect();
  await pool.end();
}

getStats().catch(console.error);
