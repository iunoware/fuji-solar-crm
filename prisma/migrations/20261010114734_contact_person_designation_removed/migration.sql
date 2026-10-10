/*
  Warnings:

  - You are about to drop the column `contactPersonDesignation` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `contactPersonDesignation` on the `quotations` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "customers" DROP COLUMN "contactPersonDesignation";

-- AlterTable
ALTER TABLE "quotations" DROP COLUMN "contactPersonDesignation";
