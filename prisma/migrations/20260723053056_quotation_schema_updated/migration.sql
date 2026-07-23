/*
  Warnings:

  - You are about to drop the column `address` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `annualGeneration` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `batteryIncluded` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `city` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `customerName` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `ebNumber` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `generatedBy` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `gstNumber` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `inverterBrand` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `inverterModel` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `mobileNumber` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `monthlySavings` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `panelBrand` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `panelQuantity` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `panelWattage` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `paybackPeriod` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `paymentTerms` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `plantLifeYears` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `projectType` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `ratePerKw` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `structureType` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `subsidyScheme` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `systemKw` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `validity` on the `quotations` table. All the data in the column will be lost.
  - You are about to drop the column `validityDays` on the `quotations` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `quotation_templates` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[projectId]` on the table `quotations` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `category` to the `quotation_templates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `quotation_templates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `category` to the `quotations` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "QuotationCategory" AS ENUM ('SOLAR_SYSTEM', 'SOLAR_WATER_HEATER', 'SOLAR_WATER_PUMP', 'SOLAR_STREET_LIGHT');

-- CreateEnum
CREATE TYPE "SolarSystemVariant" AS ENUM ('ONGRID', 'OFFGRID', 'HYBRID');

-- AlterTable
ALTER TABLE "quotation_templates" ADD COLUMN     "category" "QuotationCategory" NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "variant" "SolarSystemVariant";

-- AlterTable
ALTER TABLE "quotations" DROP COLUMN "address",
DROP COLUMN "annualGeneration",
DROP COLUMN "batteryIncluded",
DROP COLUMN "city",
DROP COLUMN "customerName",
DROP COLUMN "ebNumber",
DROP COLUMN "generatedBy",
DROP COLUMN "gstNumber",
DROP COLUMN "inverterBrand",
DROP COLUMN "inverterModel",
DROP COLUMN "mobileNumber",
DROP COLUMN "monthlySavings",
DROP COLUMN "panelBrand",
DROP COLUMN "panelQuantity",
DROP COLUMN "panelWattage",
DROP COLUMN "paybackPeriod",
DROP COLUMN "paymentTerms",
DROP COLUMN "plantLifeYears",
DROP COLUMN "projectType",
DROP COLUMN "ratePerKw",
DROP COLUMN "structureType",
DROP COLUMN "subsidyScheme",
DROP COLUMN "systemKw",
DROP COLUMN "validity",
DROP COLUMN "validityDays",
ADD COLUMN     "category" "QuotationCategory" NOT NULL,
ADD COLUMN     "formData" JSONB,
ADD COLUMN     "generatedById" UUID,
ADD COLUMN     "projectId" UUID,
ADD COLUMN     "quotationDate" TIMESTAMP(3),
ADD COLUMN     "variant" "SolarSystemVariant",
ALTER COLUMN "discount" SET DEFAULT 0,
ALTER COLUMN "gst" SET DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "quotation_templates_name_key" ON "quotation_templates"("name");

-- CreateIndex
CREATE INDEX "quotation_templates_category_idx" ON "quotation_templates"("category");

-- CreateIndex
CREATE INDEX "quotation_templates_variant_idx" ON "quotation_templates"("variant");

-- CreateIndex
CREATE UNIQUE INDEX "quotations_projectId_key" ON "quotations"("projectId");

-- CreateIndex
CREATE INDEX "quotations_category_idx" ON "quotations"("category");

-- CreateIndex
CREATE INDEX "quotations_variant_idx" ON "quotations"("variant");

-- CreateIndex
CREATE INDEX "quotations_status_idx" ON "quotations"("status");

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
