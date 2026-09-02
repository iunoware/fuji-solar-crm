-- AlterTable
ALTER TABLE "street_light_quotations" ADD COLUMN     "pvPanelType" VARCHAR(100);

-- AlterTable
ALTER TABLE "water_pump_quotations" ADD COLUMN     "giStructureSets" INTEGER DEFAULT 4,
ADD COLUMN     "panelQuantity" INTEGER,
ADD COLUMN     "panelWattage" INTEGER,
ADD COLUMN     "phaseConnection" VARCHAR(50),
ADD COLUMN     "pumpQuantity" INTEGER DEFAULT 1;
