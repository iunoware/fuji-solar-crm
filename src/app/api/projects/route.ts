/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  InventoryTransactionType,
  PipelineStage,
  ProjectStatus,
  UserRole,
} from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { getPeriodRange } from "@/lib/payments-date-utils";

class ProjectApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function mapProjectToUI(project: any) {
  if (!project) return project;

  const mapped = { ...project };

  if (mapped.customer) {
    mapped.customer = { ...mapped.customer };

    const stage = mapped.customer.currentStage;

    if (stage === "INVOICE_GENERATED") {
      mapped.customer.currentStage = "INVOICE_ISSUED";
    } else if (stage === "INSTALLATION_IN_PROGRESS") {
      mapped.customer.currentStage = "INSTALLATION_STARTED";
    } else if (stage === "RECONCILIATION_PENDING") {
      mapped.customer.currentStage = "MATERIAL_RECONCILIATION";
    }
  }

  return mapped;
}

function generateIssueNumber() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  const randomCode = Math.floor(1000 + Math.random() * 9000);

  return `MI-${year}${month}${day}-${hours}${minutes}${seconds}-${randomCode}`;
}

const serialize = (data: any) => {
  const json = JSON.parse(JSON.stringify(data));

  if (Array.isArray(json)) {
    return json.map(mapProjectToUI);
  }

  if (json && typeof json === "object") {
    if (json.projects && Array.isArray(json.projects)) {
      json.projects = json.projects.map(mapProjectToUI);
    } else if (json.projectCode) {
      return mapProjectToUI(json);
    }
  }

  return json;
};

function authErrorResponse(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return null;
}

const projectInclude = {
  customer: {
    include: {
      city: true,
      channelPartner: true,
      siteAssessor: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          cityId: true,
        },
      },
      customerDocuments: {
        include: {
          document: true,
        },
      },
    },
  },
  assignedEngineer: true,
  siteVisits: true,
  installations: true,
  quotation: {
    include: {
      items: true,
    },
  },
  invoices: {
    include: {
      payments: true,
    },
  },
  materialReconciliations: {
    include: {
      material: {
        include: {
          category: true,
          brand: true,
        },
      },
    },
  },
};

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const stage = searchParams.get("stage") || "All";
    const status = searchParams.get("status") || "All";
    const engineer = searchParams.get("engineer") || "All";
    const capacity = searchParams.get("capacity") || "All";
    const city = searchParams.get("city") || "All";
    const datePeriod = searchParams.get("datePeriod") || "All Time";
    const from = searchParams.get("from") || undefined;
    const to = searchParams.get("to") || undefined;

    const projectsPeriod = searchParams.get("projectsPeriod") || "All Time";
    const projectsFrom = searchParams.get("projectsFrom") || undefined;
    const projectsTo = searchParams.get("projectsTo") || undefined;

    const page = searchParams.get("page")
      ? Number.parseInt(searchParams.get("page")!, 10)
      : 1;

    const limit = searchParams.get("limit")
      ? Number.parseInt(searchParams.get("limit")!, 10)
      : 8;

    const sortBy = searchParams.get("sortBy") || "createdAt";

    const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || "desc";

    const hasParams =
      searchParams.has("backend") ||
      searchParams.has("page") ||
      searchParams.has("search") ||
      searchParams.has("status") ||
      searchParams.has("stage") ||
      searchParams.has("engineer") ||
      searchParams.has("capacity") ||
      searchParams.has("city") ||
      searchParams.has("datePeriod");

    const engineers = await prisma.user.findMany({
      where: {
        role: UserRole.SITE_ENGINEER,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        cityId: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    const siteAssessors = await prisma.user.findMany({
      where: {
        role: UserRole.SITE_ASSESSOR,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        cityId: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    if (!hasParams) {
      const projects = await prisma.project.findMany({
        where: {
          deletedAt: null,
        },
        include: projectInclude,
        orderBy: {
          createdAt: "desc",
        },
      });

      // return NextResponse.json(
      //   serialize({
      //     projects,
      //     engineers,
      //   }),
      // );
      return NextResponse.json(
        serialize({
          projects,
          engineers,
          siteAssessors,
        }),
      );
    }

    const conditions: any[] = [
      {
        deletedAt: null,
      },
    ];

    // Hide completed projects unless Handover is selected
    // if (stage !== "SERVICE_MAINTENANCE") {
    //   conditions.push({
    //     status: {
    //       not: ProjectStatus.COMPLETED,
    //     },
    //     customer: {
    //       currentStage: {
    //         not: PipelineStage.SERVICE_MAINTENANCE,
    //       },
    //     },
    //   });
    // }

    if (search) {
      conditions.push({
        OR: [
          {
            projectCode: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            projectName: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            customer: {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
          },
          {
            customer: {
              phone: {
                contains: search,
              },
            },
          },
        ],
      });
    }

    if (status !== "All") {
      if (status === "DELAYED") {
        conditions.push({
          status: {
            in: [ProjectStatus.ACTIVE, ProjectStatus.ON_HOLD],
          },
          expectedCompletionDate: {
            lt: new Date(),
          },
        });
      } else {
        conditions.push({
          status: status as ProjectStatus,
        });
      }
    }

    if (stage !== "All") {
      if (stage === "SERVICE_MAINTENANCE") {
        conditions.push({
          OR: [
            {
              customer: {
                currentStage: PipelineStage.SERVICE_MAINTENANCE,
              },
            },
            {
              status: ProjectStatus.COMPLETED,
            },
          ],
        });
      } else {
        let databaseStages: PipelineStage[] = [];

        if (stage === "QUOTATION_APPROVED") {
          databaseStages = [PipelineStage.QUOTATION_APPROVED];
        } else if (stage === "INVOICE_ISSUED") {
          databaseStages = [PipelineStage.INVOICE_GENERATED];
        } else if (
          stage === "PAYMENT_RECEIVED" ||
          stage === "INSTALLATION_SCHEDULED" ||
          stage === "INSTALLATION_STARTED"
        ) {
          databaseStages = [PipelineStage.INSTALLATION_IN_PROGRESS];
        } else if (stage === "INSTALLATION_COMPLETED") {
          databaseStages = [PipelineStage.INSTALLATION_COMPLETED];
        } else if (stage === "MATERIAL_RECONCILIATION" || stage === "NET_METERING") {
          databaseStages = [PipelineStage.RECONCILIATION_PENDING];
        } else {
          databaseStages = [stage as PipelineStage];
        }

        conditions.push({
          customer: {
            currentStage: {
              in: databaseStages,
            },
          },
          status: {
            not: ProjectStatus.COMPLETED,
          },
        });
      }
    }

    if (engineer !== "All") {
      if (engineer === "Unassigned") {
        conditions.push({
          assignedEngineerId: null,
        });
      } else {
        conditions.push({
          assignedEngineerId: engineer,
        });
      }
    }

    if (capacity !== "All") {
      if (capacity === "Small") {
        conditions.push({
          systemKw: {
            lt: 5,
          },
        });
      } else if (capacity === "Medium") {
        conditions.push({
          systemKw: {
            gte: 5,
            lte: 10,
          },
        });
      } else if (capacity === "Large") {
        conditions.push({
          systemKw: {
            gt: 10,
          },
        });
      }
    }

    if (city !== "All") {
      conditions.push({
        customer: {
          cityId: city,
        },
      });
    }

    if (datePeriod !== "All Time") {
      const dateRange = getPeriodRange(
        datePeriod,
        from && to
          ? {
              from,
              to,
            }
          : undefined,
      );

      conditions.push({
        createdAt: {
          gte: dateRange.from,
          lte: dateRange.to,
        },
      });
    }

    const where = {
      AND: conditions,
    };

    const totalCount = await prisma.project.count({
      where,
    });

    let orderBy: any;

    if (sortBy === "createdAt" || sortBy === "systemKw" || sortBy === "projectCode") {
      orderBy = {
        [sortBy]: sortOrder,
      };
    } else if (sortBy === "customerName") {
      orderBy = {
        customer: {
          name: sortOrder,
        },
      };
    } else {
      orderBy = {
        createdAt: "desc",
      };
    }

    const skip = (page - 1) * limit;

    const projects = await prisma.project.findMany({
      where,
      include: projectInclude,
      orderBy,
      skip,
      take: limit,
    });

    const allProjects = await prisma.project.findMany({
      where,
      include: projectInclude,
      orderBy,
    });

    const kpiWhere: any = {
      deletedAt: null,
    };

    if (projectsPeriod !== "All Time") {
      const kpiDateRange = getPeriodRange(
        projectsPeriod,
        projectsFrom && projectsTo
          ? {
              from: projectsFrom,
              to: projectsTo,
            }
          : undefined,
      );

      kpiWhere.OR = [
        {
          createdAt: {
            gte: kpiDateRange.from,
            lte: kpiDateRange.to,
          },
        },
        {
          updatedAt: {
            gte: kpiDateRange.from,
            lte: kpiDateRange.to,
          },
        },
      ];
    }

    const kpiProjects = await prisma.project.findMany({
      where: kpiWhere,
      include: {
        customer: true,
      },
    });

    const totalProjects = kpiProjects.length;

    const inProgressProjects = kpiProjects.filter(
      (project) =>
        project.status === ProjectStatus.ACTIVE &&
        [
          PipelineStage.QUOTATION_APPROVED,
          PipelineStage.INVOICE_GENERATED,
          PipelineStage.INSTALLATION_IN_PROGRESS,
          PipelineStage.INSTALLATION_COMPLETED,
          PipelineStage.RECONCILIATION_PENDING,
        ].includes(project.customer.currentStage),
    ).length;

    const completedProjects = kpiProjects.filter(
      (project) =>
        project.status === ProjectStatus.COMPLETED ||
        project.customer.currentStage === PipelineStage.SERVICE_MAINTENANCE,
    ).length;

    const delayedProjects = kpiProjects.filter((project) => {
      if (
        project.status !== ProjectStatus.ACTIVE &&
        project.status !== ProjectStatus.ON_HOLD
      ) {
        return false;
      }

      if (project.customer.currentStage === PipelineStage.SERVICE_MAINTENANCE) {
        return false;
      }

      if (!project.expectedCompletionDate) {
        return false;
      }

      return new Date(project.expectedCompletionDate).getTime() < Date.now();
    }).length;

    const cities = await prisma.city.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(
      serialize({
        projects,
        allProjects,
        kpiProjects,
        totalCount,
        engineers,
        siteAssessors,
        cities,
        kpis: {
          total: totalProjects,
          inProgress: inProgressProjects,
          completed: completedProjects,
          delayed: delayedProjects,
        },
      }),
    );
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    console.error("GET /api/projects error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to fetch projects data",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();

    const {
      customerId,

      siteAssessmentId,
      siteAssessmentData,
      structureType,

      systemKw,
      projectLocation,
      cityId,
      // installationType,
      priority,
      expectedStartDate,
      expectedCompletionDate,
      assignedEngineerId,
      notes,
      materials,
    } = body;

    if (!customerId) {
      return NextResponse.json({ error: "Customer is required" }, { status: 400 });
    }

    if (!siteAssessmentId) {
      return NextResponse.json({ error: "Site assessment is required" }, { status: 400 });
    }

    if (!siteAssessmentData) {
      return NextResponse.json(
        { error: "Site assessment data is required" },
        { status: 400 },
      );
    }

    if (
      systemKw === undefined ||
      systemKw === null ||
      Number.isNaN(Number(systemKw)) ||
      Number(systemKw) <= 0
    ) {
      return NextResponse.json(
        {
          error: "Valid Installation Capacity (kW) is required",
        },
        { status: 400 },
      );
    }

    if (typeof projectLocation !== "string" || !projectLocation.trim()) {
      return NextResponse.json(
        { error: "Project Location is required" },
        { status: 400 },
      );
    }

    if (!cityId) {
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    }

    if (!expectedStartDate) {
      return NextResponse.json(
        { error: "Expected Start Date is required" },
        { status: 400 },
      );
    }

    if (!expectedCompletionDate) {
      return NextResponse.json(
        {
          error: "Expected Completion Date is required",
        },
        { status: 400 },
      );
    }

    const startDate = new Date(expectedStartDate);
    const completionDate = new Date(expectedCompletionDate);

    if (Number.isNaN(startDate.getTime())) {
      return NextResponse.json({ error: "Invalid Expected Start Date" }, { status: 400 });
    }

    if (Number.isNaN(completionDate.getTime())) {
      return NextResponse.json(
        {
          error: "Invalid Expected Completion Date",
        },
        { status: 400 },
      );
    }

    if (completionDate < startDate) {
      return NextResponse.json(
        {
          error: "Expected Completion Date cannot be before Start Date",
        },
        { status: 400 },
      );
    }

    if (!Array.isArray(materials) || materials.length === 0) {
      return NextResponse.json(
        {
          error: "Please select at least one inventory material",
        },
        { status: 400 },
      );
    }

    const materialMap = new Map<
      string,
      {
        inventoryId: string;
        issuedQty: number;
        requiredQty: number;
      }
    >();

    for (const item of materials) {
      const inventoryId = String(item?.inventoryId || "");

      const issuedQty = Number(item?.issuedQty ?? item?.quantity ?? 0);

      const requiredQty = Number(item?.requiredQty ?? issuedQty);

      if (!inventoryId) {
        return NextResponse.json(
          {
            error: "Invalid inventory material selected",
          },
          { status: 400 },
        );
      }

      if (!Number.isFinite(issuedQty) || issuedQty <= 0) {
        return NextResponse.json(
          {
            error: "Issued quantity must be greater than 0",
          },
          { status: 400 },
        );
      }

      if (!Number.isFinite(requiredQty) || requiredQty <= 0) {
        return NextResponse.json(
          {
            error: "Required quantity must be greater than 0",
          },
          { status: 400 },
        );
      }

      const existing = materialMap.get(inventoryId);

      if (existing) {
        existing.issuedQty += issuedQty;
        existing.requiredQty += requiredQty;
      } else {
        materialMap.set(inventoryId, {
          inventoryId,
          issuedQty,
          requiredQty,
        });
      }
    }

    const materialItems = Array.from(materialMap.values());

    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 400 });
    }

    if (customer.deletedAt) {
      return NextResponse.json(
        {
          error: "Deleted customers cannot be converted to projects",
        },
        { status: 400 },
      );
    }

    if (customer.currentStage !== PipelineStage.INVOICE_GENERATED) {
      return NextResponse.json(
        {
          error:
            "Only customers in the invoice generated stage can be converted to a project.",
        },
        { status: 400 },
      );
    }

    if (customer.cityId !== cityId) {
      return NextResponse.json(
        {
          error: "Selected city does not match the customer's city",
        },
        { status: 400 },
      );
    }

    // if (assignedEngineerId) {
    //   const engineer = await prisma.user.findFirst({
    //     where: {
    //       id: assignedEngineerId,
    //       role: UserRole.SITE_ENGINEER,
    //       isActive: true,
    //       deletedAt: null,
    //     },
    //   });

    //   if (!engineer) {
    //     return NextResponse.json(
    //       {
    //         error: "Selected engineer is invalid or inactive",
    //       },
    //       { status: 400 },
    //     );
    //   }
    // }

    // if (siteAssessorId) {
    //   const siteAssessor = await prisma.user.findFirst({
    //     where: {
    //       id: siteAssessorId,
    //       role: UserRole.SITE_ASSESSOR,
    //       isActive: true,
    //       deletedAt: null,
    //     },
    //   });

    //   if (!siteAssessor) {
    //     return NextResponse.json(
    //       {
    //         error: "Selected site assessor is invalid or inactive",
    //       },
    //       { status: 400 },
    //     );
    //   }
    // }

    if (assignedEngineerId) {
      const engineer = await prisma.user.findFirst({
        where: {
          id: assignedEngineerId,
          role: UserRole.SITE_ENGINEER,
          isActive: true,
          deletedAt: null,
        },
      });

      if (!engineer) {
        return NextResponse.json(
          {
            error: "Selected engineer is invalid or inactive",
          },
          { status: 400 },
        );
      }
    }

    const projects = await prisma.project.findMany({
      select: {
        projectCode: true,
      },
    });

    let nextNumber = projects.length + 1;

    let projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;

    const existingCodes = new Set(projects.map((project) => project.projectCode));

    while (existingCodes.has(projectCode)) {
      nextNumber += 1;

      projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
    }

    const structureLabel =
      structureType === "TALL" ? "Tall Structure" : "Normal Structure";

    const projectName = `${customer.name} ${Number(systemKw)}kW ${structureLabel}`.trim();

    const newProject = await prisma.$transaction(async (tx) => {
      const activeProject = await tx.project.findFirst({
        where: {
          customerId,
          status: ProjectStatus.ACTIVE,
          deletedAt: null,
        },
      });

      if (activeProject) {
        throw new ProjectApiError(400, "This customer already has an active project.");
      }

      const assessment = await tx.siteAssessment.findUnique({
        where: {
          id: siteAssessmentId,
        },
      });

      if (!assessment) {
        throw new ProjectApiError(404, "Site assessment not found.");
      }

      if (assessment.customerId !== customerId) {
        throw new ProjectApiError(
          400,
          "Site assessment does not belong to this customer.",
        );
      }

      if (assessment.projectId) {
        throw new ProjectApiError(
          400,
          "This site assessment has already been linked to a project.",
        );
      }

      const inventoryIds = materialItems.map((item) => item.inventoryId);

      const inventoryRecords = await tx.inventory.findMany({
        where: {
          id: {
            in: inventoryIds,
          },
          deletedAt: null,
          isActive: true,
        },
        include: {
          material: {
            include: {
              category: true,
              brand: true,
            },
          },
        },
      });

      if (inventoryRecords.length !== inventoryIds.length) {
        throw new ProjectApiError(
          400,
          "Some selected inventory materials are not available.",
        );
      }

      const inventoryById = new Map(inventoryRecords.map((item) => [item.id, item]));

      for (const item of materialItems) {
        const inventory = inventoryById.get(item.inventoryId);

        if (!inventory) {
          throw new ProjectApiError(400, "Selected inventory material was not found.");
        }

        const availableQuantity = Number(inventory.quantity);

        if (availableQuantity < item.issuedQty) {
          throw new ProjectApiError(
            400,
            `${inventory.material.name} has only ${availableQuantity} ${inventory.material.unit} available.`,
          );
        }
      }

      const project = await tx.project.create({
        data: {
          projectCode,
          projectName,
          systemKw: Number(systemKw),
          status: ProjectStatus.ACTIVE,
          customerId,
          assignedEngineerId: assignedEngineerId || null,
          expectedStartDate: startDate,
          expectedCompletionDate: completionDate,
          priority: priority || "NORMAL",
          // installationType: installationType || null,
          structureType: structureType || null,
          notes: notes || null,
        },
      });

      await tx.siteAssessment.update({
        where: {
          id: siteAssessmentId,
        },
        data: {
          projectId: project.id,

          buildingOwnerName: String(siteAssessmentData.buildingOwnerName || "").trim(),

          area: String(siteAssessmentData.area || "").trim(),

          entranceFacing: String(siteAssessmentData.entranceFacing || "").trim(),

          numberOfFloors: Number(siteAssessmentData.numberOfFloors),

          mainBoxLocation: String(siteAssessmentData.mainBoxLocation || "").trim(),

          inverterPlacement: String(siteAssessmentData.inverterPlacement || "").trim(),

          roofAreaSqFt: Number(siteAssessmentData.roofAreaSqFt),

          shadowIssue: String(siteAssessmentData.shadowIssue || "").trim(),

          structureRequirement: String(
            siteAssessmentData.structureRequirement || "",
          ).trim(),

          structureDirection: String(siteAssessmentData.structureDirection || "").trim(),

          earthPitSpace: String(siteAssessmentData.earthPitSpace || "").trim(),

          panelUploadingFeasibility: String(
            siteAssessmentData.panelUploadingFeasibility || "",
          ).trim(),

          recommendedSystemCapacity: String(
            siteAssessmentData.recommendedSystemCapacity || "",
          ).trim(),

          customerInstructions:
            typeof siteAssessmentData.customerInstructions === "string" &&
            siteAssessmentData.customerInstructions.trim()
              ? siteAssessmentData.customerInstructions.trim()
              : null,

          transitionNote: String(siteAssessmentData.transitionNote || "").trim(),
        },
      });

      const issueNumber = generateIssueNumber();

      const materialIssue = await tx.materialIssue.create({
        data: {
          issueNumber,

          projectId: project.id,
          issuedById: user.id,

          remarks: "Materials issued while creating project",
        },
      });

      for (const item of materialItems) {
        const inventory = inventoryById.get(item.inventoryId);

        if (!inventory) {
          throw new ProjectApiError(400, "Selected inventory material was not found.");
        }

        await tx.inventory.update({
          where: {
            id: item.inventoryId,
          },
          data: {
            quantity: {
              decrement: item.issuedQty,
            },
          },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: item.inventoryId,
            materialIssueId: materialIssue.id,
            type: InventoryTransactionType.ISSUE,
            quantity: item.issuedQty,
            createdById: user.id,
            remarks: `Issued through ${issueNumber} to ${projectCode} - ${projectName}`,
          },
        });

        await tx.materialIssueItem.create({
          data: {
            issueId: materialIssue.id,
            inventoryId: item.inventoryId,
            issuedQty: item.issuedQty,
            usedQty: 0,
            returnedQty: 0,
          },
        });

        await tx.materialReconciliation.create({
          data: {
            projectId: project.id,
            materialId: inventory.materialId,
            requiredQty: item.requiredQty,
            issuedQty: item.issuedQty,
            usedQty: 0,
            remainingQty: item.issuedQty,
          },
        });
      }

      await tx.customer.update({
        where: {
          id: customerId,
        },
        data: {
          currentStage: PipelineStage.INSTALLATION_IN_PROGRESS,
          address: projectLocation.trim(),
          cityId,
          convertedToProjectAt: new Date(),
        },
      });

      await tx.pipelineHistory.create({
        data: {
          customerId,
          fromStage: customer.currentStage,
          toStage: PipelineStage.INSTALLATION_IN_PROGRESS,
          changedById: user.id,
          note: `Project ${projectCode} created and materials issued.`,
        },
      });

      await tx.projectStatusHistory.create({
        data: {
          projectId: project.id,
          oldStatus: null,
          newStatus: ProjectStatus.ACTIVE,
          changedById: user.id,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Project",
          entityId: project.id,
          action: "CREATE",
          newData: {
            projectCode,
            projectName,
            systemKw: Number(systemKw),
            status: ProjectStatus.ACTIVE,
            customerId,
            assignedEngineerId,
            siteAssessmentId,
            structureType,
            materialItems,
          },
        },
      });

      return project;
    });

    const fullProject = await prisma.project.findUnique({
      where: {
        id: newProject.id,
      },
      include: {
        ...projectInclude,
        materialIssues: {
          include: {
            issuedBy: true,
            items: {
              include: {
                inventory: {
                  include: {
                    material: {
                      include: {
                        category: true,
                        brand: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            issuedAt: "desc",
          },
        },
      },
    });

    return NextResponse.json(serialize(fullProject), { status: 201 });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    console.error("POST /api/projects error:", error);

    if (error instanceof ProjectApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create project",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();

    const { projectId, assignedEngineerId, siteAssessorId } = body;

    if (!projectId) {
      return NextResponse.json({ error: "Project ID is required" }, { status: 400 });
    }

    if (assignedEngineerId === undefined && siteAssessorId === undefined) {
      return NextResponse.json(
        {
          error: "Site engineer or site assessor assignment is required",
        },
        { status: 400 },
      );
    }

    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
      include: {
        customer: true,
      },
    });

    if (!project || project.deletedAt) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (assignedEngineerId) {
      const engineer = await prisma.user.findFirst({
        where: {
          id: assignedEngineerId,
          role: UserRole.SITE_ENGINEER,
          isActive: true,
          deletedAt: null,
        },
      });

      if (!engineer) {
        return NextResponse.json(
          {
            error: "Selected site engineer is invalid or inactive",
          },
          { status: 400 },
        );
      }
    }

    if (siteAssessorId) {
      const siteAssessor = await prisma.user.findFirst({
        where: {
          id: siteAssessorId,
          role: UserRole.SITE_ASSESSOR,
          isActive: true,
          deletedAt: null,
        },
      });

      if (!siteAssessor) {
        return NextResponse.json(
          {
            error: "Selected site assessor is invalid or inactive",
          },
          { status: 400 },
        );
      }
    }

    // const updatedProject = await prisma.$transaction(async (tx) => {
    //   const updated = await tx.project.update({
    //     where: {
    //       id: projectId,
    //     },
    //     data: {
    //       assignedEngineerId: assignedEngineerId || null,
    //     },
    //   });

    //   await tx.activityLog.create({
    //     data: {
    //       userId: user.id,
    //       entityType: "Project",
    //       entityId: projectId,
    //       action: "UPDATE",
    //       oldData: {
    //         assignedEngineerId: project.assignedEngineerId,
    //       },
    //       newData: {
    //         assignedEngineerId: assignedEngineerId || null,
    //       },
    //       metadata: {
    //         updateType: "SITE_ENGINEER_ASSIGNMENT",
    //       },
    //     },
    //   });

    //   return updated;
    // });

    const updatedProject = await prisma.$transaction(async (tx) => {
      const projectUpdateData: {
        assignedEngineerId?: string | null;
      } = {};

      if (assignedEngineerId !== undefined) {
        projectUpdateData.assignedEngineerId = assignedEngineerId || null;
      }

      const updated =
        assignedEngineerId !== undefined
          ? await tx.project.update({
              where: {
                id: projectId,
              },
              data: projectUpdateData,
            })
          : project;

      if (assignedEngineerId !== undefined) {
        await tx.activityLog.create({
          data: {
            userId: user.id,
            entityType: "Project",
            entityId: projectId,
            action: "UPDATE",
            oldData: {
              assignedEngineerId: project.assignedEngineerId,
            },
            newData: {
              assignedEngineerId: assignedEngineerId || null,
            },
            metadata: {
              updateType: "SITE_ENGINEER_ASSIGNMENT",
            },
          },
        });
      }

      if (siteAssessorId !== undefined) {
        await tx.customer.update({
          where: {
            id: project.customerId,
          },
          data: {
            siteAssessorId: siteAssessorId || null,
          },
        });

        await tx.activityLog.create({
          data: {
            userId: user.id,
            entityType: "Project",
            entityId: projectId,
            action: "UPDATE",
            oldData: {
              siteAssessorId: project.customer.siteAssessorId,
            },
            newData: {
              siteAssessorId: siteAssessorId || null,
            },
            metadata: {
              updateType: "SITE_ASSESSOR_ASSIGNMENT",
            },
          },
        });
      }

      return updated;
    });

    const fullProject = await prisma.project.findUnique({
      where: {
        id: updatedProject.id,
      },
      include: {
        // customer: {
        //   include: {
        //     city: true,
        //     channelPartner: true,
        //     customerDocuments: {
        //       include: {
        //         document: true,
        //       },
        //     },
        //   },
        // },
        customer: {
          include: {
            city: true,
            channelPartner: true,
            siteAssessor: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                cityId: true,
              },
            },
            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },
        assignedEngineer: true,
        statusHistory: {
          include: {
            changedBy: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        siteVisits: {
          include: {
            assignedTo: true,
          },
          orderBy: {
            visitDate: "desc",
          },
        },
        installations: {
          orderBy: {
            installationDate: "desc",
          },
        },
        quotation: {
          include: {
            items: true,
          },
        },
        invoices: {
          include: {
            payments: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
        materialIssues: {
          include: {
            issuedBy: true,
            items: {
              include: {
                inventory: {
                  include: {
                    material: {
                      include: {
                        category: true,
                        brand: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            issuedAt: "desc",
          },
        },
      },
    });

    return NextResponse.json(serialize(fullProject));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    console.error("PATCH /api/projects error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to update project",
      },
      { status: 500 },
    );
  }
}
