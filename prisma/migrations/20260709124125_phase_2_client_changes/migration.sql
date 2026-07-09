/*
  Warnings:

  - You are about to drop the column `commissionPercentage` on the `channel_partners` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "StructureType" AS ENUM ('NORMAL', 'TALL');

-- CreateEnum
CREATE TYPE "ContractorWorkType" AS ENUM ('STRUCTURE_FITTING', 'WIRING', 'ELECTRICAL', 'OTHER');

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'SITE_ASSESSOR';

-- DropForeignKey
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_cityId_fkey";

-- DropIndex
DROP INDEX "inventory_cityId_materialId_key";

-- AlterTable
ALTER TABLE "channel_partners" DROP COLUMN "commissionPercentage",
ADD COLUMN     "accountHolderName" VARCHAR(150),
ADD COLUMN     "accountNumber" VARCHAR(50),
ADD COLUMN     "bankName" VARCHAR(150),
ADD COLUMN     "branchName" VARCHAR(150),
ADD COLUMN     "ifscCode" VARCHAR(20),
ADD COLUMN     "upiId" VARCHAR(100);

-- AlterTable
ALTER TABLE "inventory" ALTER COLUMN "cityId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "invoiceDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "material_issues" ADD COLUMN     "deliveryAddress" TEXT,
ADD COLUMN     "deliveryPersonName" VARCHAR(150),
ADD COLUMN     "deliveryPersonPhone" VARCHAR(20),
ADD COLUMN     "deliveryVehicleNo" VARCHAR(50),
ADD COLUMN     "receivedByName" VARCHAR(150),
ADD COLUMN     "receivedByPhone" VARCHAR(20);

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "receiptNumber" VARCHAR(100);

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "actualCompletionDate" TIMESTAMP(3),
ADD COLUMN     "actualStartDate" TIMESTAMP(3),
ADD COLUMN     "structureType" "StructureType";

-- AlterTable
ALTER TABLE "quotations" ADD COLUMN     "approvalNotes" TEXT,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" UUID,
ADD COLUMN     "isLocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "issuedAt" TIMESTAMP(3),
ADD COLUMN     "lockedAt" TIMESTAMP(3),
ADD COLUMN     "pdfGeneratedAt" TIMESTAMP(3),
ADD COLUMN     "revisionCode" VARCHAR(50),
ADD COLUMN     "revisionNotes" TEXT;

-- CreateTable
CREATE TABLE "site_assessments" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "primaryAssessorId" UUID,
    "assessmentDate" TIMESTAMP(3),
    "systemKw" DECIMAL(10,2),
    "installationType" VARCHAR(100),
    "structureType" "StructureType",
    "serviceConnectionNumber" VARCHAR(100),
    "assessmentData" JSONB,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_assessment_assignees" (
    "id" UUID NOT NULL,
    "siteAssessmentId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "site_assessment_assignees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_contractor_works" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "workType" "ContractorWorkType" NOT NULL,
    "contractorName" VARCHAR(150) NOT NULL,
    "companyName" VARCHAR(150),
    "phone" VARCHAR(20),
    "address" TEXT,
    "workDescription" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_contractor_works_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "site_assessments_projectId_key" ON "site_assessments"("projectId");

-- CreateIndex
CREATE INDEX "site_assessments_primaryAssessorId_idx" ON "site_assessments"("primaryAssessorId");

-- CreateIndex
CREATE INDEX "site_assessment_assignees_userId_idx" ON "site_assessment_assignees"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "site_assessment_assignees_siteAssessmentId_userId_key" ON "site_assessment_assignees"("siteAssessmentId", "userId");

-- CreateIndex
CREATE INDEX "project_contractor_works_projectId_idx" ON "project_contractor_works"("projectId");

-- CreateIndex
CREATE INDEX "quotations_approvedById_idx" ON "quotations"("approvedById");

-- CreateIndex
CREATE INDEX "quotations_isLatestVersion_idx" ON "quotations"("isLatestVersion");

-- AddForeignKey
ALTER TABLE "site_assessments" ADD CONSTRAINT "site_assessments_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_assessments" ADD CONSTRAINT "site_assessments_primaryAssessorId_fkey" FOREIGN KEY ("primaryAssessorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_assessment_assignees" ADD CONSTRAINT "site_assessment_assignees_siteAssessmentId_fkey" FOREIGN KEY ("siteAssessmentId") REFERENCES "site_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_assessment_assignees" ADD CONSTRAINT "site_assessment_assignees_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_contractor_works" ADD CONSTRAINT "project_contractor_works_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
