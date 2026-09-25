-- AlterTable
ALTER TABLE "street_light_quotations" ADD COLUMN     "batterySpecs" VARCHAR(150);

-- AlterTable
ALTER TABLE "water_heater_quotations" ADD COLUMN     "spaceOccupied" VARCHAR(255);

-- AlterTable
ALTER TABLE "water_pump_quotations" ADD COLUMN     "pumpHead" VARCHAR(100);
