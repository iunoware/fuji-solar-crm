// src\lib\project-service.ts

import { PipelineStage, ProjectStatus, StructureType } from "@prisma/client";
import { prisma } from "@/db/prisma";

type PrismaTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

function generateProjectCode(
  existingCodes: Set<string>,
  totalProjectsCount: number,
): string {
  let nextNumber = totalProjectsCount + 1;
  let projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
  while (existingCodes.has(projectCode)) {
    nextNumber += 1;
    projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
  }
  return projectCode;
}

export async function ensureProjectForApprovedQuotation(
  quotationId: string,
  userId: string,
  externalTx?: PrismaTx,
) {
  const db = externalTx || prisma;

  // 1. Check if a Project is already linked to this quotation (Idempotency)
  const existingByQuotation = await db.project.findFirst({
    where: {
      quotationId,
      deletedAt: null,
    },
    include: {
      customer: true,
    },
  });

  if (existingByQuotation) {
    return existingByQuotation;
  }

  // 2. Fetch Quotation details with Customer & Site Assessment
  const quotation = await db.quotation.findUnique({
    where: { id: quotationId },
    include: {
      customer: true,
      solarSystemQuotation: true,
      waterPumpQuotation: true,
      waterHeaterQuotation: true,
      streetLightQuotation: true,
    },
  });

  if (!quotation) {
    throw new Error(`Quotation not found: ${quotationId}`);
  }

  // 3. Check if customer already has an active Project linked to this quotation
  const existingActiveCustomerProject = await db.project.findFirst({
    where: {
      customerId: quotation.customerId,
      status: ProjectStatus.ACTIVE,
      deletedAt: null,
    },
    include: {
      customer: true,
    },
  });

  // if (existingActiveCustomerProject) {
  //   // Link existing project to this quotation if not already linked
  //   if (!existingActiveCustomerProject.quotationId) {
  //     await db.project.update({
  //       where: { id: existingActiveCustomerProject.id },
  //       data: { quotationId: quotation.id },
  //     });
  //   }
  //   return existingActiveCustomerProject;
  // }

  if (existingActiveCustomerProject) {
    // Point the project at the newest approved quotation
    if (
      existingActiveCustomerProject.quotationId !== quotation.id &&
      quotation.isLatestVersion
    ) {
      await db.project.update({
        where: { id: existingActiveCustomerProject.id },
        data: { quotationId: quotation.id },
      });
    }
    return existingActiveCustomerProject;
  }

  // 4. Generate collision-safe Project Code
  const allProjects = await db.project.findMany({
    select: { projectCode: true },
  });
  const existingCodes = new Set(allProjects.map((p) => p.projectCode));
  const projectCode = generateProjectCode(existingCodes, allProjects.length);

  // 5. Extract capacity and system kw
  const sol = quotation.solarSystemQuotation;
  const wp = quotation.waterPumpQuotation;

  let systemKw = 0;
  if (sol?.systemCapacity) {
    const matched = String(sol.systemCapacity).match(/[\d.]+/);
    if (matched) systemKw = parseFloat(matched[0]);
  } else if (sol?.systemSize) {
    const matched = String(sol.systemSize).match(/[\d.]+/);
    if (matched) systemKw = parseFloat(matched[0]);
  } else if (wp?.pumpCapacity) {
    const matched = String(wp.pumpCapacity).match(/[\d.]+/);
    if (matched) systemKw = parseFloat(matched[0]);
  }
  if (!systemKw || Number.isNaN(systemKw)) {
    systemKw = 5; // Default fallback capacity if none specified
  }

  // Detect structure type
  const rawStructure = (sol?.mountingStructureTechnology || "").toLowerCase();
  const structureType: StructureType = rawStructure.includes("tall")
    ? StructureType.TALL
    : StructureType.NORMAL;

  const structureLabel =
    structureType === StructureType.TALL ? "Tall Structure" : "Normal Structure";
  const customerName = quotation.customer.name || "Customer";
  const projectName = `${customerName} ${systemKw}kW ${structureLabel}`.trim();

  const startDate = new Date();
  const completionDate = new Date();
  completionDate.setDate(completionDate.getDate() + 30); // 30 days default completion

  // 6. Create the Project
  const newProject = await db.project.create({
    data: {
      projectCode,
      projectName,
      systemKw,
      status: ProjectStatus.ACTIVE,
      customerId: quotation.customerId,
      quotationId: quotation.id,
      expectedStartDate: startDate,
      expectedCompletionDate: completionDate,
      priority: "NORMAL",
      structureType,
      notes: quotation.notes || null,
    },
  });

  // 7. Link any unlinked SiteAssessment for this customer to the new Project
  const unlinkedAssessment = await db.siteAssessment.findFirst({
    where: {
      customerId: quotation.customerId,
      projectId: null,
    },
    orderBy: {
      completedAt: "desc",
    },
  });

  if (unlinkedAssessment) {
    await db.siteAssessment.update({
      where: { id: unlinkedAssessment.id },
      data: { projectId: newProject.id },
    });
  }

  // 8. Create Project Status History
  await db.projectStatusHistory.create({
    data: {
      projectId: newProject.id,
      oldStatus: null,
      newStatus: ProjectStatus.ACTIVE,
      changedById: userId,
    },
  });

  // 9. Log activity
  await db.activityLog.create({
    data: {
      userId,
      entityType: "Project",
      entityId: newProject.id,
      action: "CREATE",
      newData: {
        projectCode,
        projectName,
        systemKw,
        status: ProjectStatus.ACTIVE,
        customerId: quotation.customerId,
        quotationId: quotation.id,
        createdFromQuotationApproval: true,
      },
    },
  });

  return newProject;
}
