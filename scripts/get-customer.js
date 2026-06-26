const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const fs = require("fs");
const path = require("path");

// Load .env variables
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
      process.env[key = match[1]] = value;
    }
  });
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function getCustomer() {
  const customer = await prisma.customer.findUnique({
    where: { id: "90542112-72f8-424b-8e84-0bc8085ac96b" },
    include: {
      conversations: true,
      reminders: true,
    },
  });

  console.log("Customer Details:");
  console.log(JSON.stringify(customer, null, 2));

  await prisma.$disconnect();
  await pool.end();
}

getCustomer().catch(console.error);
