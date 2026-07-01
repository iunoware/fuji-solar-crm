-- AlterEnum
ALTER TYPE "LeadSource" RENAME TO "LeadSource_old";
CREATE TYPE "LeadSource" AS ENUM ('FACEBOOK', 'INSTAGRAM', 'WHATSAPP', 'REFERRAL', 'CHANNEL_PARTNER', 'INDIAMART', 'JUSTDIAL', 'WALK_IN', 'OTHER');
ALTER TABLE "customers" ALTER COLUMN "source" TYPE "LeadSource" USING ("source"::text::"LeadSource");
ALTER TABLE "marketing_campaigns" ALTER COLUMN "source" TYPE "LeadSource" USING ("source"::text::"LeadSource");
DROP TYPE "LeadSource_old";
