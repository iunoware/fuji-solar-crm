-- AlterTable
ALTER TABLE "solar_system_quotations" ADD COLUMN     "bankLoan" BOOLEAN DEFAULT false,
ADD COLUMN     "ebSanctionLeft" VARCHAR(255) DEFAULT 'EB sanction load 5kw',
ADD COLUMN     "ebSanctionRight" VARCHAR(255) DEFAULT 'NO',
ALTER COLUMN "ebBillAfterSolar" SET DATA TYPE VARCHAR(255);
