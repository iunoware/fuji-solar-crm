-- CreateEnum
CREATE TYPE "CustomerType" AS ENUM ('RESIDENTIAL', 'COMMERCIAL');

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "companyName" VARCHAR(255),
ADD COLUMN     "contactPersonDesignation" VARCHAR(150),
ADD COLUMN     "contactPersonName" VARCHAR(150),
ADD COLUMN     "customerType" "CustomerType" NOT NULL DEFAULT 'RESIDENTIAL',
ADD COLUMN     "gstNumber" VARCHAR(50);

-- AlterTable
ALTER TABLE "quotations" ADD COLUMN     "companyName" VARCHAR(255),
ADD COLUMN     "contactPersonDesignation" VARCHAR(150),
ADD COLUMN     "contactPersonName" VARCHAR(150),
ADD COLUMN     "customerType" "CustomerType" NOT NULL DEFAULT 'RESIDENTIAL',
ADD COLUMN     "gstNumber" VARCHAR(50);

-- AlterTable
ALTER TABLE "solar_system_quotations" ADD COLUMN     "currentEbSanctionedLoad" DECIMAL(10,2),
ADD COLUMN     "ebBillFrequency" VARCHAR(20) DEFAULT 'Monthly',
ADD COLUMN     "ebSanctionUpgradeRequired" BOOLEAN DEFAULT false,
ADD COLUMN     "exportConfiguration" VARCHAR(50),
ADD COLUMN     "monthlySavings" DECIMAL(12,2),
ADD COLUMN     "plantLife" INTEGER,
ADD COLUMN     "requiredEbSanctionedLoad" DECIMAL(10,2),
ADD COLUMN     "sanctionLoadUpgradeFee" DECIMAL(12,2),
ADD COLUMN     "sanctionedLoad" DECIMAL(10,2),
ADD COLUMN     "sanctionedLoadUnit" VARCHAR(20),
ADD COLUMN     "zeroExportDevice" VARCHAR(50);
