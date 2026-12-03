-- AlterTable
ALTER TABLE "project_completion_reports" ADD COLUMN     "projectEndDate" TIMESTAMP(3),
ADD COLUMN     "projectStartDate" TIMESTAMP(3),
ALTER COLUMN "transitionNote" DROP NOT NULL;
