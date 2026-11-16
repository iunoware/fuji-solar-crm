-- AlterTable
ALTER TABLE "material_issue_serials" ADD COLUMN     "correctedAt" TIMESTAMP(3),
ADD COLUMN     "correctedById" UUID,
ADD COLUMN     "correctedSerialNumber" VARCHAR(150);

-- AddForeignKey
ALTER TABLE "material_issue_serials" ADD CONSTRAINT "material_issue_serials_correctedById_fkey" FOREIGN KEY ("correctedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
