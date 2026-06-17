/*
  Warnings:

  - You are about to drop the column `brand` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `specification` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `senderId` on the `messages` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cityId,materialId]` on the table `inventory` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[categoryId,brandId,name]` on the table `materials` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `brandId` to the `materials` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "inventory_cityId_materialId_brand_specification_key";

-- DropIndex
DROP INDEX "materials_categoryId_name_key";

-- DropIndex
DROP INDEX "messages_senderId_idx";

-- AlterTable
ALTER TABLE "inventory" DROP COLUMN "brand",
DROP COLUMN "specification";

-- AlterTable
ALTER TABLE "materials" ADD COLUMN     "brandId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "messages" DROP COLUMN "senderId";

-- CreateTable
CREATE TABLE "brands" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BrandToMaterialCategory" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_BrandToMaterialCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "brands_name_key" ON "brands"("name");

-- CreateIndex
CREATE INDEX "_BrandToMaterialCategory_B_index" ON "_BrandToMaterialCategory"("B");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_cityId_materialId_key" ON "inventory"("cityId", "materialId");

-- CreateIndex
CREATE INDEX "materials_brandId_idx" ON "materials"("brandId");

-- CreateIndex
CREATE UNIQUE INDEX "materials_categoryId_brandId_name_key" ON "materials"("categoryId", "brandId", "name");

-- AddForeignKey
ALTER TABLE "materials" ADD CONSTRAINT "materials_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BrandToMaterialCategory" ADD CONSTRAINT "_BrandToMaterialCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BrandToMaterialCategory" ADD CONSTRAINT "_BrandToMaterialCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "material_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
