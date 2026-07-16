/*
  Warnings:

  - You are about to drop the column `assessmentData` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `assessmentDate` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `installationType` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `primaryAssessorId` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `projectId` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `remarks` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `serviceConnectionNumber` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `structureType` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the column `systemKw` on the `site_assessments` table. All the data in the column will be lost.
  - You are about to drop the `site_assessment_assignees` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `area` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `assessedById` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `buildingOwnerName` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customerId` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `earthPitSpace` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entranceFacing` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterPlacement` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mainBoxLocation` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `numberOfFloors` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelUploadingFeasibility` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recommendedSystemCapacity` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `roofAreaSqFt` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `shadowIssue` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `structureDirection` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `structureRequirement` to the `site_assessments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `transitionNote` to the `site_assessments` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "site_assessment_assignees" DROP CONSTRAINT "site_assessment_assignees_siteAssessmentId_fkey";

-- DropForeignKey
ALTER TABLE "site_assessment_assignees" DROP CONSTRAINT "site_assessment_assignees_userId_fkey";

-- DropForeignKey
ALTER TABLE "site_assessments" DROP CONSTRAINT "site_assessments_primaryAssessorId_fkey";

-- DropForeignKey
ALTER TABLE "site_assessments" DROP CONSTRAINT "site_assessments_projectId_fkey";

-- DropIndex
DROP INDEX "site_assessments_primaryAssessorId_idx";

-- DropIndex
DROP INDEX "site_assessments_projectId_key";

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "siteAssessorId" UUID;

-- AlterTable
ALTER TABLE "site_assessments" DROP COLUMN "assessmentData",
DROP COLUMN "assessmentDate",
DROP COLUMN "installationType",
DROP COLUMN "primaryAssessorId",
DROP COLUMN "projectId",
DROP COLUMN "remarks",
DROP COLUMN "serviceConnectionNumber",
DROP COLUMN "structureType",
DROP COLUMN "systemKw",
ADD COLUMN     "area" VARCHAR(255) NOT NULL,
ADD COLUMN     "assessedById" UUID NOT NULL,
ADD COLUMN     "buildingOwnerName" VARCHAR(255) NOT NULL,
ADD COLUMN     "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "customerId" UUID NOT NULL,
ADD COLUMN     "customerInstructions" TEXT,
ADD COLUMN     "earthPitSpace" VARCHAR(100) NOT NULL,
ADD COLUMN     "entranceFacing" VARCHAR(100) NOT NULL,
ADD COLUMN     "inverterPlacement" VARCHAR(255) NOT NULL,
ADD COLUMN     "mainBoxLocation" VARCHAR(255) NOT NULL,
ADD COLUMN     "numberOfFloors" INTEGER NOT NULL,
ADD COLUMN     "panelUploadingFeasibility" VARCHAR(100) NOT NULL,
ADD COLUMN     "recommendedSystemCapacity" VARCHAR(100) NOT NULL,
ADD COLUMN     "roofAreaSqFt" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "shadowIssue" VARCHAR(50) NOT NULL,
ADD COLUMN     "structureDirection" VARCHAR(100) NOT NULL,
ADD COLUMN     "structureRequirement" VARCHAR(100) NOT NULL,
ADD COLUMN     "transitionNote" TEXT NOT NULL;

-- DropTable
DROP TABLE "site_assessment_assignees";

-- CreateIndex
CREATE INDEX "site_assessments_customerId_idx" ON "site_assessments"("customerId");

-- CreateIndex
CREATE INDEX "site_assessments_assessedById_idx" ON "site_assessments"("assessedById");

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_siteAssessorId_fkey" FOREIGN KEY ("siteAssessorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_assessments" ADD CONSTRAINT "site_assessments_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_assessments" ADD CONSTRAINT "site_assessments_assessedById_fkey" FOREIGN KEY ("assessedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
