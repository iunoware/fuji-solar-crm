-- AlterTable
ALTER TABLE "street_light_quotations" ADD COLUMN     "batteryQty" INTEGER DEFAULT 1,
ADD COLUMN     "ledDescription" VARCHAR(255),
ADD COLUMN     "ledQty" INTEGER DEFAULT 1,
ADD COLUMN     "lightModel" VARCHAR(150),
ADD COLUMN     "poleQty" INTEGER DEFAULT 1,
ADD COLUMN     "solarPanelQty" INTEGER DEFAULT 1;
