-- AlterEnum
ALTER TYPE "LeadSource" ADD VALUE 'IN_OFFICE';

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "billingAddress" TEXT,
ADD COLUMN     "broughtByAgentName" VARCHAR(150);
