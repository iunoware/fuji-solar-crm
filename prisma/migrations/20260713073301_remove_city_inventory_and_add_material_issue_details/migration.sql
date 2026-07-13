/*
  Warnings:

  - You are about to drop the column `cityId` on the `inventory` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[materialId]` on the table `inventory` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[issueId,inventoryId]` on the table `material_issue_items` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[issueNumber]` on the table `material_issues` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `issueNumber` to the `material_issues` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_cityId_fkey";

-- DropIndex
DROP INDEX "inventory_cityId_idx";

-- DropIndex
DROP INDEX "inventory_materialId_idx";

-- AlterTable
ALTER TABLE "inventory" DROP COLUMN "cityId";

-- AlterTable
ALTER TABLE "inventory_transactions" ADD COLUMN     "materialIssueId" UUID;

-- AlterTable
ALTER TABLE "material_issues" ADD COLUMN     "issueNumber" VARCHAR(100) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "inventory_materialId_key" ON "inventory"("materialId");

-- CreateIndex
CREATE INDEX "inventory_transactions_materialIssueId_idx" ON "inventory_transactions"("materialIssueId");

-- CreateIndex
CREATE INDEX "inventory_transactions_createdAt_idx" ON "inventory_transactions"("createdAt");

-- CreateIndex
CREATE INDEX "material_issue_items_inventoryId_idx" ON "material_issue_items"("inventoryId");

-- CreateIndex
CREATE UNIQUE INDEX "material_issue_items_issueId_inventoryId_key" ON "material_issue_items"("issueId", "inventoryId");

-- CreateIndex
CREATE UNIQUE INDEX "material_issues_issueNumber_key" ON "material_issues"("issueNumber");

-- CreateIndex
CREATE INDEX "material_issues_issuedAt_idx" ON "material_issues"("issuedAt");

-- AddForeignKey
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_materialIssueId_fkey" FOREIGN KEY ("materialIssueId") REFERENCES "material_issues"("id") ON DELETE SET NULL ON UPDATE CASCADE;
