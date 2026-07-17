/*
  Warnings:

  - A unique constraint covering the columns `[projectId]` on the table `site_assessments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "siteAssessorAssignedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "site_assessments" ADD COLUMN     "projectId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "site_assessments_projectId_key" ON "site_assessments"("projectId");

-- AddForeignKey
ALTER TABLE "site_assessments" ADD CONSTRAINT "site_assessments_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
