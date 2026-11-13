-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "referredByName" VARCHAR(150),
ADD COLUMN     "referredByUserId" UUID;

-- CreateIndex
CREATE INDEX "customers_referredByUserId_idx" ON "customers"("referredByUserId");

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_referredByUserId_fkey" FOREIGN KEY ("referredByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
