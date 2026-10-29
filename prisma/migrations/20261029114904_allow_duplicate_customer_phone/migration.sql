-- DropIndex
DROP INDEX "customers_phone_key";

-- CreateIndex
CREATE INDEX "customers_phone_idx" ON "customers"("phone");
