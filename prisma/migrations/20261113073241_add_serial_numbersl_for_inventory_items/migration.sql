-- AlterTable
ALTER TABLE "materials" ADD COLUMN     "requiresSerialNumber" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "material_issue_serials" (
    "id" UUID NOT NULL,
    "issueItemId" UUID NOT NULL,
    "serialNumber" VARCHAR(150) NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedById" UUID,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_issue_serials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "material_issue_serials_serialNumber_key" ON "material_issue_serials"("serialNumber");

-- CreateIndex
CREATE INDEX "material_issue_serials_issueItemId_idx" ON "material_issue_serials"("issueItemId");

-- AddForeignKey
ALTER TABLE "material_issue_serials" ADD CONSTRAINT "material_issue_serials_issueItemId_fkey" FOREIGN KEY ("issueItemId") REFERENCES "material_issue_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_issue_serials" ADD CONSTRAINT "material_issue_serials_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
