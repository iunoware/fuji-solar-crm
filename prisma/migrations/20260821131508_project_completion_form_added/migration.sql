-- CreateTable
CREATE TABLE "project_completion_reports" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "projectId" UUID,
    "submittedById" UUID NOT NULL,
    "customerName" VARCHAR(150) NOT NULL,
    "address" TEXT,
    "mobileNumber" VARCHAR(20) NOT NULL,
    "capacity" VARCHAR(100) NOT NULL,
    "installationDate" TIMESTAMP(3) NOT NULL,
    "serviceConnectionNo" VARCHAR(100),
    "invoiceNumber" VARCHAR(100),
    "serviceTariff" VARCHAR(100),
    "systemType" VARCHAR(100) NOT NULL,
    "systemMake" VARCHAR(150),
    "systemCapacity" VARCHAR(100) NOT NULL,
    "totalPanels" INTEGER,
    "panelSerialNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "seriesConfiguration" VARCHAR(100),
    "parallelConfiguration" VARCHAR(100),
    "inverterMakeModel" VARCHAR(150),
    "inverterCapacity" VARCHAR(100),
    "dcCableSpec" VARCHAR(100),
    "acCableSpec" VARCHAR(100),
    "numberOfMppt" VARCHAR(50),
    "voc" VARCHAR(50),
    "vmp" VARCHAR(50),
    "maxCurrentAc" VARCHAR(50),
    "maxCurrentDc" VARCHAR(50),
    "phase" VARCHAR(20),
    "vac" VARCHAR(50),
    "inverterSerialNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "batteryMake" VARCHAR(150),
    "batteryCapacity" VARCHAR(100),
    "numberOfBatteries" INTEGER,
    "batterySerialNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "photoWithCustomer" BOOLEAN NOT NULL DEFAULT false,
    "photoWithoutCustomer" BOOLEAN NOT NULL DEFAULT false,
    "rmsDetails" VARCHAR(255),
    "structureDetails" VARCHAR(255),
    "earthDetails" VARCHAR(255),
    "portalUserId" VARCHAR(150),
    "portalPassword" VARCHAR(150),
    "siteInChargeName" VARCHAR(150),
    "siteEngineerId" UUID,
    "teamMember1" VARCHAR(150),
    "teamMember2" VARCHAR(150),
    "teamMember3" VARCHAR(150),
    "transitionNote" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_completion_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_completion_reports_customerId_idx" ON "project_completion_reports"("customerId");

-- CreateIndex
CREATE INDEX "project_completion_reports_projectId_idx" ON "project_completion_reports"("projectId");

-- CreateIndex
CREATE INDEX "project_completion_reports_submittedById_idx" ON "project_completion_reports"("submittedById");

-- AddForeignKey
ALTER TABLE "project_completion_reports" ADD CONSTRAINT "project_completion_reports_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_completion_reports" ADD CONSTRAINT "project_completion_reports_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_completion_reports" ADD CONSTRAINT "project_completion_reports_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_completion_reports" ADD CONSTRAINT "project_completion_reports_siteEngineerId_fkey" FOREIGN KEY ("siteEngineerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
