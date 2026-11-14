-- CreateTable
CREATE TABLE "project_stage_photos" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "stageId" VARCHAR(50) NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "uploadedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_stage_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_stage_photos_projectId_stageId_idx" ON "project_stage_photos"("projectId", "stageId");

-- AddForeignKey
ALTER TABLE "project_stage_photos" ADD CONSTRAINT "project_stage_photos_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_stage_photos" ADD CONSTRAINT "project_stage_photos_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
