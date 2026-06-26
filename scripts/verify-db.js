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

async function verify() {
  console.log("Checking Database Status...");
  
  // 1. Fetch John Doe Customer record
  const customer = await prisma.customer.findFirst({
    where: { phone: "9047812365" },
    include: {
      conversations: true,
      reminders: true,
    },
  });

  if (!customer) {
    console.error("❌ Customer with phone 9876543210 not found!");
    process.exit(1);
  }

  console.log("✅ Customer record found:");
  console.log(`   ID: ${customer.id}`);
  console.log(`   Name: ${customer.name}`);
  console.log(`   Phone: ${customer.phone}`);
  console.log(`   Email: ${customer.email}`);
  console.log(`   City ID: ${customer.cityId}`);
  console.log(`   Assigned User ID: ${customer.assignedUserId}`);
  console.log(`   Source: ${customer.source}`);
  console.log(`   Current Stage: ${customer.currentStage}`);

  // 2. Validate current stage is LEAD_REGISTRATION
  if (customer.currentStage === "LEAD_REGISTRATION") {
    console.log("✅ Customer currentStage matches schema default (LEAD_REGISTRATION)!");
  } else {
    console.error(`❌ Customer currentStage is ${customer.currentStage}, expected LEAD_REGISTRATION!`);
  }

  // 3. Check connected conversation
  const conversation = await prisma.conversation.findFirst({
    where: { customerId: customer.id },
  });

  if (!conversation) {
    console.error("❌ Connected conversation not found!");
  } else {
    console.log("✅ Linked conversation found:");
    console.log(`   ID: ${conversation.id}`);
    console.log(`   Status: ${conversation.status}`);
    console.log(`   Customer ID: ${conversation.customerId}`);

    if (conversation.status === "CONVERTED") {
      console.log("✅ Conversation status is CONVERTED!");
    } else {
      console.error(`❌ Conversation status is ${conversation.status}, expected CONVERTED!`);
    }
  }

  // 4. Verify reminder creation matches new schema
  const reminder = customer.reminders[0];
  if (!reminder) {
    console.error("❌ No reminder created for this customer!");
  } else {
    console.log("✅ Reminder created:");
    console.log(`   ID: ${reminder.id}`);
    console.log(`   Title: ${reminder.title}`);
    console.log(`   Due At: ${reminder.dueAt}`);
    console.log(`   Status: ${reminder.status}`);
    console.log(`   Assigned To ID: ${reminder.assignedToId}`);
    
    if (reminder.dueAt && reminder.status === "PENDING" && reminder.assignedToId) {
      console.log("✅ Reminder correctly follows the new schema!");
    } else {
      console.error("❌ Reminder schema check failed!");
    }
  }

  await prisma.$disconnect();
  await pool.end();
}

verify().catch((err) => {
  console.error(err);
  process.exit(1);
});
