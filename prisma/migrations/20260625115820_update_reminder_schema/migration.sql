/*
  Warnings:

  - You are about to drop the column `isCompleted` on the `reminders` table. All the data in the column will be lost.
  - You are about to drop the column `reminderDate` on the `reminders` table. All the data in the column will be lost.
  - Added the required column `assignedToId` to the `reminders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dueAt` to the `reminders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `reminders` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReminderType" AS ENUM ('CALL_BACK', 'LEAD_FOLLOW_UP', 'SITE_VISIT', 'QUOTATION_FOLLOW_UP', 'PAYMENT_FOLLOW_UP', 'DOCUMENT_COLLECTION', 'INSTALLATION_TASK', 'MATERIAL_TASK', 'SERVICE_FOLLOW_UP', 'GENERAL');

-- CreateEnum
CREATE TYPE "ReminderPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "ReminderStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED');

-- DropForeignKey
ALTER TABLE "reminders" DROP CONSTRAINT "reminders_customerId_fkey";

-- DropIndex
DROP INDEX "reminders_isCompleted_idx";

-- DropIndex
DROP INDEX "reminders_reminderDate_idx";

-- AlterTable
ALTER TABLE "reminders" DROP COLUMN "isCompleted",
DROP COLUMN "reminderDate",
ADD COLUMN     "assignedToId" UUID NOT NULL,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cityId" UUID,
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "completedById" UUID,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "dueAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "priority" "ReminderPriority" NOT NULL DEFAULT 'NORMAL',
ADD COLUMN     "projectId" UUID,
ADD COLUMN     "status" "ReminderStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "type" "ReminderType" NOT NULL DEFAULT 'GENERAL',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "customerId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "reminders_cityId_idx" ON "reminders"("cityId");

-- CreateIndex
CREATE INDEX "reminders_projectId_idx" ON "reminders"("projectId");

-- CreateIndex
CREATE INDEX "reminders_createdById_idx" ON "reminders"("createdById");

-- CreateIndex
CREATE INDEX "reminders_assignedToId_idx" ON "reminders"("assignedToId");

-- CreateIndex
CREATE INDEX "reminders_status_idx" ON "reminders"("status");

-- CreateIndex
CREATE INDEX "reminders_dueAt_idx" ON "reminders"("dueAt");

-- CreateIndex
CREATE INDEX "reminders_assignedToId_status_dueAt_idx" ON "reminders"("assignedToId", "status", "dueAt");

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_completedById_fkey" FOREIGN KEY ("completedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
