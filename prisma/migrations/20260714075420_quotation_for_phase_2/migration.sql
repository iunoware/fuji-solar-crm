/*
  Warnings:

  - The values [ISSUED,REJECTED,EXPIRED] on the enum `QuotationStatus` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `projectType` to the `quotations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemKw` to the `quotations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "QuotationStatus_new" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'CHANGES_REQUESTED', 'APPROVED', 'SENT', 'CANCELLED');
ALTER TABLE "public"."quotations" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "quotations" ALTER COLUMN "status" TYPE "QuotationStatus_new" USING ("status"::text::"QuotationStatus_new");
ALTER TYPE "QuotationStatus" RENAME TO "QuotationStatus_old";
ALTER TYPE "QuotationStatus_new" RENAME TO "QuotationStatus";
DROP TYPE "public"."QuotationStatus_old";
ALTER TABLE "quotations" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterTable
ALTER TABLE "quotations" ADD COLUMN     "annualGeneration" DECIMAL(12,2),
ADD COLUMN     "batteryIncluded" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "internalRemarks" TEXT,
ADD COLUMN     "inverterBrand" TEXT,
ADD COLUMN     "inverterModel" TEXT,
ADD COLUMN     "monthlySavings" DECIMAL(12,2),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "panelBrand" TEXT,
ADD COLUMN     "panelQuantity" INTEGER,
ADD COLUMN     "panelWattage" INTEGER,
ADD COLUMN     "paybackPeriod" INTEGER,
ADD COLUMN     "plantLifeYears" INTEGER,
ADD COLUMN     "projectType" TEXT NOT NULL,
ADD COLUMN     "ratePerKw" DECIMAL(12,2),
ADD COLUMN     "structureType" "StructureType",
ADD COLUMN     "systemKw" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "templateId" UUID,
ADD COLUMN     "validityDays" INTEGER;

-- CreateTable
CREATE TABLE "quotation_templates" (
    "id" UUID NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "uploadedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotation_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_comments" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_approval_history" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "performedById" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_approval_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "quotation_templates_uploadedById_idx" ON "quotation_templates"("uploadedById");

-- CreateIndex
CREATE INDEX "quotation_comments_quotationId_idx" ON "quotation_comments"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_comments_userId_idx" ON "quotation_comments"("userId");

-- CreateIndex
CREATE INDEX "quotation_approval_history_quotationId_idx" ON "quotation_approval_history"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_approval_history_performedById_idx" ON "quotation_approval_history"("performedById");

-- CreateIndex
CREATE INDEX "quotations_templateId_idx" ON "quotations"("templateId");

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "quotation_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_templates" ADD CONSTRAINT "quotation_templates_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_comments" ADD CONSTRAINT "quotation_comments_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_comments" ADD CONSTRAINT "quotation_comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_approval_history" ADD CONSTRAINT "quotation_approval_history_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_approval_history" ADD CONSTRAINT "quotation_approval_history_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
