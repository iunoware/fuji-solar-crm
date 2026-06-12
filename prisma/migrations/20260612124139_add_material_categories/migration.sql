/*
  Warnings:

  - You are about to drop the `materials_master` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[categoryId,name]` on the table `materials` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `categoryId` to the `materials` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "material_reconciliation" DROP CONSTRAINT "material_reconciliation_materialId_fkey";

-- DropIndex
DROP INDEX "materials_name_key";

-- AlterTable
ALTER TABLE "materials" ADD COLUMN     "categoryId" UUID NOT NULL;

-- DropTable
DROP TABLE "materials_master";

-- CreateTable
CREATE TABLE "material_categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "material_categories_name_key" ON "material_categories"("name");

-- CreateIndex
CREATE INDEX "materials_categoryId_idx" ON "materials"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "materials_categoryId_name_key" ON "materials"("categoryId", "name");

-- AddForeignKey
ALTER TABLE "material_reconciliation" ADD CONSTRAINT "material_reconciliation_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materials" ADD CONSTRAINT "materials_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "material_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
