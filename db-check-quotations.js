const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const dotenv = require("dotenv");

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("--- DB DIAGNOSTICS: TEMPLATES & QUOTATIONS ---");
  const templates = await prisma.quotationTemplate.findMany();
  console.log("Templates:", templates);

  const quotations = await prisma.quotation.findMany({
    orderBy: { createdAt: "desc" },
    take: 5
  });
  console.log("Latest Quotations:", quotations);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
