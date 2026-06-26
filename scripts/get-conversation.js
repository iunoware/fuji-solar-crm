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

async function getConvs() {
  const convs = await prisma.conversation.findMany({
    include: {
      messages: true,
    },
  });

  console.log("Conversations in Database:");
  convs.forEach((c) => {
    console.log(`- ID: ${c.id}`);
    console.log(`  Platform User ID: ${c.platformUserId}`);
    console.log(`  Status: ${c.status}`);
    console.log(`  Customer ID: ${c.customerId}`);
    console.log(`  Last Message Text: ${c.messages?.[c.messages.length - 1]?.text || 'No messages'}`);
  });

  // Find a city and rep to use for testing
  const city = await prisma.city.findFirst({ where: { name: "Chennai" } });
  const rep = await prisma.user.findFirst({ where: { email: "rep.chennai@fujisolar.in" } });
  console.log("\nChennai City ID:", city?.id);
  console.log("Chennai Rep User ID:", rep?.id);

  await prisma.$disconnect();
  await pool.end();
}

getConvs().catch(console.error);
