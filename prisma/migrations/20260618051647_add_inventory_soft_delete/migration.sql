-- AlterTable
ALTER TABLE "inventory" ADD COLUMN     "deleteReason" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "deletedById" UUID;

-- CreateIndex
CREATE INDEX "inventory_deletedAt_idx" ON "inventory"("deletedAt");

-- CreateIndex
CREATE INDEX "inventory_deletedById_idx" ON "inventory"("deletedById");

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_deletedById_fkey" FOREIGN KEY ("deletedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
