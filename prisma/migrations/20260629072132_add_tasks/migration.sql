/*
  Warnings:

  - The values [LEAD,LEAD_FOLLOWUP,SITE_VISIT,QUOTATION_ISSUED,INVOICE_ISSUED,INSTALLATION_STARTED,MATERIAL_RECONCILIATION] on the enum `PipelineStage` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('NOT_DUE', 'ADVANCE_PENDING', 'PARTIALLY_PAID', 'FULLY_PAID', 'OVERDUE');

-- AlterEnum
BEGIN;
CREATE TYPE "PipelineStage_new" AS ENUM ('LEAD_REGISTRATION', 'QUALIFIED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_COMPLETED', 'QUOTATION_DRAFTED', 'QUOTATION_APPROVED', 'INVOICE_GENERATED', 'PAYMENT_RECEIVED', 'INSTALLATION_IN_PROGRESS', 'INSTALLATION_COMPLETED', 'RECONCILIATION_PENDING', 'SERVICE_MAINTENANCE', 'LOST');
ALTER TABLE "public"."customers" ALTER COLUMN "currentStage" DROP DEFAULT;
ALTER TABLE "customers" ALTER COLUMN "currentStage" TYPE "PipelineStage_new" USING ("currentStage"::text::"PipelineStage_new");
ALTER TABLE "pipeline_history" ALTER COLUMN "fromStage" TYPE "PipelineStage_new" USING ("fromStage"::text::"PipelineStage_new");
ALTER TABLE "pipeline_history" ALTER COLUMN "toStage" TYPE "PipelineStage_new" USING ("toStage"::text::"PipelineStage_new");
ALTER TYPE "PipelineStage" RENAME TO "PipelineStage_old";
ALTER TYPE "PipelineStage_new" RENAME TO "PipelineStage";
DROP TYPE "public"."PipelineStage_old";
ALTER TABLE "customers" ALTER COLUMN "currentStage" SET DEFAULT 'LEAD_REGISTRATION';
COMMIT;

-- AlterTable
ALTER TABLE "customers" ALTER COLUMN "currentStage" SET DEFAULT 'LEAD_REGISTRATION';

-- AlterTable
ALTER TABLE "pipeline_history" ADD COLUMN     "note" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "expectedCompletionDate" TIMESTAMP(3),
ADD COLUMN     "expectedStartDate" TIMESTAMP(3),
ADD COLUMN     "installationType" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "priority" TEXT;

-- CreateTable
CREATE TABLE "tasks" (
    "id" UUID NOT NULL,
    "cityId" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "assignedToId" UUID NOT NULL,
    "completedById" UUID,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "priority" "ReminderPriority" NOT NULL DEFAULT 'NORMAL',
    "status" "ReminderStatus" NOT NULL DEFAULT 'PENDING',
    "dueAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tasks_cityId_idx" ON "tasks"("cityId");

-- CreateIndex
CREATE INDEX "tasks_projectId_idx" ON "tasks"("projectId");

-- CreateIndex
CREATE INDEX "tasks_createdById_idx" ON "tasks"("createdById");

-- CreateIndex
CREATE INDEX "tasks_assignedToId_idx" ON "tasks"("assignedToId");

-- CreateIndex
CREATE INDEX "tasks_status_idx" ON "tasks"("status");

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_completedById_fkey" FOREIGN KEY ("completedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
