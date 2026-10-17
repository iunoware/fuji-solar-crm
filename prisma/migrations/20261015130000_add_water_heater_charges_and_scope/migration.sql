-- AlterTable
ALTER TABLE "water_heater_quotations" ADD COLUMN "transportationCharge" VARCHAR(255),
ADD COLUMN "installationCharge" VARCHAR(255),
ADD COLUMN "packingAndForwardingCharge" VARCHAR(255),
ADD COLUMN "liftingAndSiteHandlingLaborCharges" VARCHAR(255),
ADD COLUMN "necessaryPlumingWorks" TEXT,
ADD COLUMN "waterHeaterWarranty" VARCHAR(255);
