const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const dotenv = require("dotenv");

// Load .env variables
dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("--- DB DIAGNOSTICS ---");
  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
    include: {
      projects: {
        include: {
          quotation: true,
        }
      }
    }
  });

  console.log(`Total customers: ${customers.length}`);
  for (const c of customers) {
    console.log(`Customer: ${c.name} (${c.id})`);
    console.log(`  Stage: ${c.currentStage}`);
    console.log(`  convertedToProjectAt: ${c.convertedToProjectAt}`);
    console.log(`  Projects count: ${c.projects.length}`);
    for (const p of c.projects) {
      console.log(`    Project: ${p.projectName} (${p.projectCode}) - Status: ${p.status}`);
      if (p.quotation) {
        console.log(`      Quotation: ${p.quotation.quotationNumber}: ${p.quotation.status} (${p.quotation.finalAmount})`);
      }
    }
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
