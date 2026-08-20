/*
  Warnings:

  - You are about to drop the column `formData` on the `quotations` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('NOT_GENERATED', 'DOCX_GENERATED', 'UNDER_REVIEW', 'VERIFIED', 'RELEASED', 'ARCHIVED');

-- AlterEnum
ALTER TYPE "QuotationStatus" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "quotation_templates" ADD COLUMN     "productModel" VARCHAR(150);

-- AlterTable
ALTER TABLE "quotations" DROP COLUMN "formData",
ADD COLUMN     "additionalCharges" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "amountInWords" TEXT,
ADD COLUMN     "applySubsidy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "customerAddress" TEXT,
ADD COLUMN     "customerCity" VARCHAR(100),
ADD COLUMN     "customerEmail" VARCHAR(255),
ADD COLUMN     "customerName" VARCHAR(255),
ADD COLUMN     "customerPhone" VARCHAR(50),
ADD COLUMN     "documentStatus" "DocumentStatus" NOT NULL DEFAULT 'NOT_GENERATED',
ADD COLUMN     "gstAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "installationAddress" TEXT,
ADD COLUMN     "offerValidity" VARCHAR(50),
ADD COLUMN     "parentQuotationId" UUID,
ADD COLUMN     "paymentTerms" TEXT,
ADD COLUMN     "preparedBy" VARCHAR(100),
ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "ratePerKw" DECIMAL(12,2),
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "rejectedById" UUID,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "subsidyAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "subsidyScheme" VARCHAR(150),
ADD COLUMN     "taxableAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalProjectCost" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "unitPrice" DECIMAL(12,2);

-- CreateTable
CREATE TABLE "quotation_documents" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "fileFormat" TEXT NOT NULL DEFAULT 'DOCX',
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'UNDER_REVIEW',
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "templateId" UUID,
    "templateVersion" INTEGER,
    "templateName" TEXT,
    "generatedById" UUID NOT NULL,
    "verifiedById" UUID,
    "verifiedAt" TIMESTAMP(3),
    "releasedById" UUID,
    "releasedAt" TIMESTAMP(3),
    "archivedById" UUID,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotation_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solar_system_quotations" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "systemCapacity" VARCHAR(100),
    "subsidyScheme" VARCHAR(150),
    "serialNumber" VARCHAR(100),
    "submittedTo" VARCHAR(255),
    "address" TEXT,
    "contactNumber" VARCHAR(50),
    "ebNumber" VARCHAR(100),
    "tariff" VARCHAR(100),
    "plantCapacity" VARCHAR(100),
    "moduleTechnology" VARCHAR(150),
    "mountingStructureTechnology" VARCHAR(150),
    "projectType" VARCHAR(100),
    "requiredSpace" VARCHAR(100),
    "schemeType" VARCHAR(100),
    "reference" VARCHAR(255),
    "forecastedSolarGeneration" DECIMAL(12,2),
    "energyRatePerAnnum" DECIMAL(12,2),
    "forecastedPaybackMonths" INTEGER,
    "ebBillBeforeSolar" DECIMAL(12,2),
    "ebBillAfterSolar" DECIMAL(12,2),
    "governmentApproval" TEXT,
    "civilWork" TEXT,
    "systemSize" VARCHAR(100),
    "quantity" INTEGER DEFAULT 1,
    "ratePerKw" DECIMAL(12,2),
    "gst" DECIMAL(12,2),
    "additionalCharges" DECIMAL(12,2),
    "totalAmount" DECIMAL(12,2),
    "subsidyAmount" DECIMAL(12,2),
    "offerValidity" VARCHAR(100),
    "moduleProductWarranty" VARCHAR(150),
    "modulePerformanceWarranty" VARCHAR(150),
    "inverterWarranty" VARCHAR(150),
    "preparedBy" VARCHAR(150),
    "batteryMake" VARCHAR(150),
    "batteryDescription" TEXT,
    "batteryQuantity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "solar_system_quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "water_pump_quotations" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "submittedTo" VARCHAR(255),
    "address" TEXT,
    "contactNumber" VARCHAR(50),
    "preparedBy" VARCHAR(150),
    "pumpCapacity" VARCHAR(100),
    "pumpType" VARCHAR(100),
    "headInMeters" DECIMAL(10,2),
    "dischargeLpd" DECIMAL(12,2),
    "motorRatingHp" DECIMAL(10,2),
    "pvModuleCapacity" VARCHAR(100),
    "controllerType" VARCHAR(100),
    "plantCost" DECIMAL(12,2),
    "solarCameraCost" DECIMAL(12,2),
    "annexureText" TEXT,
    "unitConsists" TEXT,
    "giStructureHeight" VARCHAR(100),
    "civilScope" TEXT,
    "plumbingScope" TEXT,
    "paymentTerms" TEXT,
    "warranty" VARCHAR(255),
    "timeRequired" VARCHAR(100),
    "spaceRequired" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "water_pump_quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "water_heater_quotations" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "submittedTo" VARCHAR(255),
    "address" TEXT,
    "contactNumber" VARCHAR(50),
    "preparedBy" VARCHAR(150),
    "capacityLpd" INTEGER,
    "collectorType" VARCHAR(150),
    "innerTankMaterial" VARCHAR(150),
    "outerTankMaterial" VARCHAR(150),
    "insulation" VARCHAR(150),
    "standFrame" VARCHAR(150),
    "backupHeater" VARCHAR(100),
    "systemCost" DECIMAL(12,2),
    "gst" DECIMAL(12,2),
    "installationCharges" DECIMAL(12,2),
    "totalAmount" DECIMAL(12,2),
    "offerValidity" VARCHAR(100),
    "heatingCoil" VARCHAR(150),
    "heatingCoilKw" DECIMAL(10,2),
    "paymentTerms" TEXT,
    "deliveryTerms" TEXT,
    "warranty" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "water_heater_quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "street_light_quotations" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "submittedTo" VARCHAR(255),
    "address" TEXT,
    "contactNumber" VARCHAR(50),
    "preparedBy" VARCHAR(150),
    "unitPrice" DECIMAL(12,2),
    "quantity" INTEGER DEFAULT 1,
    "gst" DECIMAL(12,2),
    "totalAmount" DECIMAL(12,2),
    "offerValidity" VARCHAR(100),
    "lumens" INTEGER,
    "wattage" INTEGER,
    "pvPanelWattage" INTEGER,
    "poleHeight" VARCHAR(100),
    "autonomyDays" INTEGER,
    "luminaireType" VARCHAR(150),
    "paymentTerms" TEXT,
    "warranty" VARCHAR(255),
    "batteryLife" VARCHAR(100),
    "ledLife" VARCHAR(100),
    "transportAndInstallation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "street_light_quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_components" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "componentName" VARCHAR(150) NOT NULL,
    "make" VARCHAR(150),
    "description" TEXT,
    "quantity" VARCHAR(100),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotation_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_timelines" (
    "id" UUID NOT NULL,
    "quotationId" UUID NOT NULL,
    "stageName" VARCHAR(150) NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotation_timelines_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "quotation_documents_quotationId_idx" ON "quotation_documents"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_documents_status_idx" ON "quotation_documents"("status");

-- CreateIndex
CREATE INDEX "quotation_documents_isCurrent_idx" ON "quotation_documents"("isCurrent");

-- CreateIndex
CREATE UNIQUE INDEX "solar_system_quotations_quotationId_key" ON "solar_system_quotations"("quotationId");

-- CreateIndex
CREATE UNIQUE INDEX "water_pump_quotations_quotationId_key" ON "water_pump_quotations"("quotationId");

-- CreateIndex
CREATE UNIQUE INDEX "water_heater_quotations_quotationId_key" ON "water_heater_quotations"("quotationId");

-- CreateIndex
CREATE UNIQUE INDEX "street_light_quotations_quotationId_key" ON "street_light_quotations"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_components_quotationId_idx" ON "quotation_components"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_timelines_quotationId_idx" ON "quotation_timelines"("quotationId");

-- CreateIndex
CREATE INDEX "quotation_templates_productModel_idx" ON "quotation_templates"("productModel");

-- CreateIndex
CREATE INDEX "quotations_documentStatus_idx" ON "quotations"("documentStatus");

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_rejectedById_fkey" FOREIGN KEY ("rejectedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_parentQuotationId_fkey" FOREIGN KEY ("parentQuotationId") REFERENCES "quotations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "quotation_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_releasedById_fkey" FOREIGN KEY ("releasedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_documents" ADD CONSTRAINT "quotation_documents_archivedById_fkey" FOREIGN KEY ("archivedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solar_system_quotations" ADD CONSTRAINT "solar_system_quotations_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "water_pump_quotations" ADD CONSTRAINT "water_pump_quotations_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "water_heater_quotations" ADD CONSTRAINT "water_heater_quotations_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "street_light_quotations" ADD CONSTRAINT "street_light_quotations_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_components" ADD CONSTRAINT "quotation_components_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_timelines" ADD CONSTRAINT "quotation_timelines_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
