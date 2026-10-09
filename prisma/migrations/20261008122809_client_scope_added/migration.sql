-- AlterTable
ALTER TABLE "solar_system_quotations" ADD COLUMN     "acCableScope" BOOLEAN DEFAULT false,
ADD COLUMN     "civilWorkScope" BOOLEAN DEFAULT false,
ADD COLUMN     "govtApprovalScope" BOOLEAN DEFAULT false,
ADD COLUMN     "unloadingScope" BOOLEAN DEFAULT false,
ADD COLUMN     "wifiScope" BOOLEAN DEFAULT false;
