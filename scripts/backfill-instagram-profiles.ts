import { ConversationPlatform } from "@prisma/client";
import { getInstagramProfile } from "../src/lib/metaProfile";
import fs from "fs";
import path from "path";

// Simple helper to load .env file
function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, "utf-8");
    for (const line of envConfig.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const match = trimmed.match(/^([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || "";
        // Remove surrounding quotes if any
        if (val.length > 0 && val.charAt(0) === '"' && val.charAt(val.length - 1) === '"') {
          val = val.substring(1, val.length - 1);
        }
        if (val.length > 0 && val.charAt(0) === "'" && val.charAt(val.length - 1) === "'") {
          val = val.substring(1, val.length - 1);
        }
        if (!process.env[key]) {
          process.env[key] = val.trim();
        }
      }
    }
  }
}

loadEnv();

let prisma: any;

async function main() {
  const prismaModule = await import("../src/db/prisma");
  prisma = prismaModule.default;

  console.log("Starting backfill for Instagram profiles...");

  // Find conversations where platform = INSTAGRAM and username is null
  const conversations = await prisma.conversation.findMany({
    where: {
      platform: ConversationPlatform.INSTAGRAM,
      username: null,
    },
  });

  console.log(`Found ${conversations.length} conversation(s) requiring profile backfill.`);

  let successCount = 0;
  let failCount = 0;

  for (const conv of conversations) {
    try {
      console.log(`[Conv: ${conv.id}] Fetching profile for platformUserId: ${conv.platformUserId}...`);
      
      const profile = await getInstagramProfile(conv.platformUserId);
      
      if (profile.username || profile.displayName) {
        await prisma.conversation.update({
          where: { id: conv.id },
          data: {
            username: profile.username,
            displayName: profile.displayName,
          },
        });
        console.log(`[Conv: ${conv.id}] Successfully updated: username="${profile.username}", displayName="${profile.displayName}"`);
        successCount++;
      } else {
        console.warn(`[Conv: ${conv.id}] Warning: API returned empty profile data (username and displayName both null/empty).`);
        failCount++;
      }
    } catch (err) {
      console.error(`[Conv: ${conv.id}] Error fetching or updating profile for platformUserId: ${conv.platformUserId}:`, err);
      failCount++;
    }
  }

  console.log(`\n--- Backfill Summary ---`);
  console.log(`Total processed: ${conversations.length}`);
  console.log(`Successful updates: ${successCount}`);
  console.log(`Skipped or failed: ${failCount}`);
}

main()
  .catch((e) => {
    console.error("Fatal error running backfill script:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
