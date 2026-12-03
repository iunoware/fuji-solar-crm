// src\app\api\pipeline\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { PipelineStage, ProjectStatus, UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";
import { quotationLabelSelect } from "@/lib/quotation-label";
import {
  hasQualifyingInstallationRecord,
  isInstallationOrSubsequentStage,
  INSTALLATION_VALIDATION_ERROR_MESSAGE,
} from "@/lib/installation-validation";
import { ensureProjectForApprovedQuotation } from "@/lib/project-service";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

function checkTransitionPermission(user: any, customer: any, toStage?: PipelineStage) {
  // If moving to SITE_VISIT_COMPLETED and logged-in user is the assigned Site Assessor, allow immediately
  if (
    toStage === PipelineStage.SITE_VISIT_COMPLETED &&
    customer.siteAssessorId === user.id
  ) {
    return { allowed: true };
  }

  if (
    user.role === UserRole.SUPER_ADMIN ||
    user.role === UserRole.MANAGER ||
    user.role === UserRole.CITY_ADMIN
  ) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: "Insufficient permissions to move stages.",
  };
}

export async function GET() {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const isFieldStaff =
      user.role === UserRole.SITE_ENGINEER || user.role === UserRole.SITE_ASSESSOR;

    // Fetch all customers with their projects, city, salesperson, site visits, installations, invoices, and timeline history
    const customers = await prisma.customer.findMany({
      // where: {
      //   deletedAt: null,
      //   ...(user.role === UserRole.SITE_ENGINEER && {
      //     projects: { some: { assignedEngineerId: user.id, deletedAt: null } },
      //   }),

      //   ...(user.role === UserRole.SITE_ASSESSOR && {
      //     siteAssessorId: user.id,
      //   }),

      //   // ...((user.role === UserRole.SITE_ENGINEER ||
      //   //   user.role === UserRole.SITE_ASSESSOR) &&
      //   // user.cityId
      //   //   ? { cityId: user.cityId }
      //   //   : {}),

      //   ...(user.role !== UserRole.SUPER_ADMIN &&
      //     user.role !== UserRole.MANAGER &&
      //     user.role !== UserRole.CITY_ADMIN && {
      //       currentStage: { not: PipelineStage.LEAD_REGISTRATION },
      //     }),
      // },

      where: {
        deletedAt: null,

        ...(isFieldStaff && {
          OR: [
            // Assessment work assigned to this user
            { siteAssessorId: user.id },
            // Engineering work assigned to this user
            {
              projects: {
                some: { assignedEngineerId: user.id, deletedAt: null },
              },
            },
          ],
        }),

        ...(user.role !== UserRole.SUPER_ADMIN &&
          user.role !== UserRole.MANAGER &&
          user.role !== UserRole.CITY_ADMIN && {
            currentStage: { not: PipelineStage.LEAD_REGISTRATION },
          }),
      },

      include: {
        city: true,
        assignedUser: true, // Sales person
        siteAssessor: true,
        quotations: {
          where: { deletedAt: null, isLatestVersion: true },
          orderBy: { updatedAt: "desc" },
          select: { id: true, status: true, ...quotationLabelSelect },
        },
        siteAssessments: {
          include: {
            assessedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            completedAt: "desc",
          },
        },
        completionReports: {
          include: {
            submittedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
            siteEngineer: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            completedAt: "desc",
          },
        },
        invoices: {
          include: {
            payments: true,
          },
        },
        projects: {
          include: {
            assignedEngineer: true, // Site engineer
            invoices: {
              include: {
                payments: true,
              },
            },
            payments: true,
            materialIssues: {
              select: {
                id: true,
                issueNumber: true,
              },
            },
            quotation: true,
          },
        },
        pipelineHistory: {
          include: {
            changedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            changedAt: "desc",
          },
        },
        leadActivities: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Fetch site engineers for project re-assignment
    const engineers = await prisma.user.findMany({
      where: {
        // role: { not: UserRole.SUPER_ADMIN && UserRole.CITY_ADMIN },
        role: { not: UserRole.SUPER_ADMIN },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(serialize({ customers, engineers }));
  } catch (error: any) {
    console.error("❌ Error fetching pipeline data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch pipeline data" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const body = await request.json();
    const {
      customerId,
      currentStage,
      note,
      notifyUser,
      siteAssessorId,
      siteAssessmentData,
      completionReportData,
      projectData,
    } = body;

    if (!customerId || !currentStage) {
      return NextResponse.json(
        { error: "Customer ID and current stage are required" },
        { status: 400 },
      );
    }

    if (!note || note.trim().length < 10) {
      return NextResponse.json(
        {
          error: "A note of at least 10 characters is required to move stages.",
        },
        { status: 400 },
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        projects: {
          // where: { deletedAt: null, status: "ACTIVE" as ProjectStatus },
          where: { deletedAt: null, status: { not: "CANCELLED" as ProjectStatus } },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const fromStage = customer.currentStage;
    const toStage = currentStage as PipelineStage;

    const PROJECT_REQUIRED_STAGES: PipelineStage[] = [
      PipelineStage.INVOICE_GENERATED,
      PipelineStage.PAYMENT_RECEIVED,
      PipelineStage.INSTALLATION_IN_PROGRESS,
      PipelineStage.INSTALLATION_COMPLETED,
      PipelineStage.RECONCILIATION_PENDING,
      PipelineStage.SERVICE_MAINTENANCE,
    ];

    const requiresProject = PROJECT_REQUIRED_STAGES.includes(toStage);
    const hasExistingProject = customer.projects.length > 0;

    if (requiresProject && !hasExistingProject) {
      if (!projectData) {
        return NextResponse.json(
          {
            error: "Project Details are required to move to this stage.",
            requiresProjectForm: true,
          },
          { status: 400 },
        );
      }

      if (
        projectData.systemKw === undefined ||
        projectData.systemKw === null ||
        Number.isNaN(Number(projectData.systemKw)) ||
        Number(projectData.systemKw) <= 0
      ) {
        return NextResponse.json(
          { error: "Valid Installation Capacity (kW) is required" },
          { status: 400 },
        );
      }

      if (!projectData.projectLocation || !String(projectData.projectLocation).trim()) {
        return NextResponse.json(
          { error: "Project Location / Site Address is required" },
          { status: 400 },
        );
      }

      if (!projectData.cityId) {
        return NextResponse.json({ error: "City is required" }, { status: 400 });
      }

      if (!projectData.expectedStartDate || !projectData.expectedCompletionDate) {
        return NextResponse.json(
          { error: "Expected Start Date and Completion Date are required" },
          { status: 400 },
        );
      }

      const pStartDate = new Date(projectData.expectedStartDate);
      const pCompDate = new Date(projectData.expectedCompletionDate);

      if (Number.isNaN(pStartDate.getTime()) || Number.isNaN(pCompDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid Expected Start or Completion Date" },
          { status: 400 },
        );
      }

      if (pCompDate < pStartDate) {
        return NextResponse.json(
          { error: "Expected Completion Date cannot be before Start Date" },
          { status: 400 },
        );
      }
    }

    if (
      user.role !== UserRole.SUPER_ADMIN &&
      user.role !== UserRole.MANAGER &&
      user.role !== UserRole.CITY_ADMIN &&
      (fromStage === PipelineStage.LEAD_REGISTRATION ||
        toStage === PipelineStage.LEAD_REGISTRATION)
    ) {
      return NextResponse.json(
        { error: "Access denied to Lead Registration stage." },
        { status: 403 },
      );
    }

    const perm = checkTransitionPermission(user, customer, toStage);
    if (!perm.allowed) {
      return NextResponse.json({ error: perm.reason }, { status: 403 });
    }

    // Moving to Customer Approved needs a quotation that was approved by the manager and sent
    let quotationIdForProject: string | null = null;

    if (
      toStage === PipelineStage.QUOTATION_APPROVED &&
      fromStage !== PipelineStage.QUOTATION_APPROVED
    ) {
      const sentQuotation = await prisma.quotation.findFirst({
        where: {
          customerId,
          deletedAt: null,
          isLatestVersion: true,
          status: "SENT",
        },
        orderBy: { updatedAt: "desc" },
        select: { id: true },
      });

      if (!sentQuotation) {
        const approvedQuotation = await prisma.quotation.findFirst({
          where: {
            customerId,
            deletedAt: null,
            isLatestVersion: true,
            status: "APPROVED",
          },
          select: { id: true },
        });

        return NextResponse.json(
          {
            error: approvedQuotation
              ? "Mark the quotation as sent before moving to Customer Approved."
              : "This quotation is not approved by the manager.",
          },
          { status: 400 },
        );
      }

      quotationIdForProject = sentQuotation.id;
    }

    if (isInstallationOrSubsequentStage(toStage)) {
      const qualifying = await hasQualifyingInstallationRecord(
        prisma,
        customerId,
        customer.projects?.map((p: any) => p.id) || [],
      );
      if (!qualifying) {
        return NextResponse.json(
          { error: INSTALLATION_VALIDATION_ERROR_MESSAGE },
          { status: 400 },
        );
      }
    }

    const updatedCustomer = await prisma.$transaction(async (tx) => {
      // Manual move to Customer Approved: create the project from the sent quotation
      if (quotationIdForProject) {
        await ensureProjectForApprovedQuotation(quotationIdForProject, user.id, tx);
      }

      // Create Project if required and not present
      if (requiresProject && !hasExistingProject && projectData) {
        const existingProjectCheck = await tx.project.findFirst({
          where: {
            customerId: customerId,
            status: "ACTIVE" as ProjectStatus,
            deletedAt: null,
          },
        });

        if (!existingProjectCheck) {
          const allProjects = await tx.project.findMany({
            select: { projectCode: true },
          });

          let nextNumber = allProjects.length + 1;
          let projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
          const existingCodes = new Set(allProjects.map((p) => p.projectCode));

          while (existingCodes.has(projectCode)) {
            nextNumber += 1;
            projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
          }

          const approvedQuotation = await tx.quotation.findFirst({
            where: {
              customerId: customerId,
              status: { in: ["APPROVED", "SENT"] },
            },
            orderBy: { updatedAt: "desc" },
          });

          const projectName =
            `${customer.name} ${Number(projectData.systemKw)}kW Solar Project`.trim();

          const createdProject = await tx.project.create({
            data: {
              projectCode,
              projectName,
              systemKw: Number(projectData.systemKw),
              status: "ACTIVE" as ProjectStatus,
              customerId: customerId,
              quotationId: approvedQuotation?.id || null,
              assignedEngineerId: projectData.assignedEngineerId || null,
              expectedStartDate: new Date(projectData.expectedStartDate),
              expectedCompletionDate: new Date(projectData.expectedCompletionDate),
              priority: projectData.priority || "NORMAL",
              structureType: projectData.structureType || null,
              notes: projectData.notes || null,
            },
          });

          // Link unlinked site assessment to this project if exists
          await tx.siteAssessment.updateMany({
            where: {
              customerId: customerId,
              projectId: null,
            },
            data: {
              projectId: createdProject.id,
            },
          });

          await tx.projectStatusHistory.create({
            data: {
              projectId: createdProject.id,
              oldStatus: null,
              newStatus: "ACTIVE" as ProjectStatus,
              changedById: user.id,
            },
          });

          await tx.activityLog.create({
            data: {
              userId: user.id,
              entityType: "Project",
              entityId: createdProject.id,
              action: "CREATE",
              newData: {
                projectCode,
                projectName,
                systemKw: Number(projectData.systemKw),
                customerId,
                assignedEngineerId: projectData.assignedEngineerId || null,
              },
            },
          });
        }
      }

      const isVisitScheduled = toStage === PipelineStage.SITE_VISIT_SCHEDULED;
      const isVisitCompleted = toStage === PipelineStage.SITE_VISIT_COMPLETED;

      if (isVisitCompleted) {
        if (!siteAssessmentData) {
          throw new Error("Site assessment data is required to move to this stage.");
        }

        // Create SiteAssessment linked to customer
        await tx.siteAssessment.create({
          data: {
            customerId: customerId,
            assessedById: user.id,
            buildingOwnerName: siteAssessmentData.buildingOwnerName,
            area: siteAssessmentData.area,
            entranceFacing: siteAssessmentData.entranceFacing,
            numberOfFloors: parseInt(siteAssessmentData.numberOfFloors, 10),
            mainBoxLocation: siteAssessmentData.mainBoxLocation,
            inverterPlacement: siteAssessmentData.inverterPlacement,
            roofAreaSqFt: parseFloat(siteAssessmentData.roofAreaSqFt),
            shadowIssue: siteAssessmentData.shadowIssue,
            structureRequirement: siteAssessmentData.structureRequirement,
            structureDirection: siteAssessmentData.structureDirection,
            earthPitSpace: siteAssessmentData.earthPitSpace,
            panelUploadingFeasibility: siteAssessmentData.panelUploadingFeasibility,
            recommendedSystemCapacity:
              siteAssessmentData.recommendedSystemCapacity === "Custom"
                ? siteAssessmentData.customSystemCapacity
                : siteAssessmentData.recommendedSystemCapacity,
            customerInstructions: siteAssessmentData.customerInstructions || null,
            transitionNote: note.trim(),
          },
        });
      }

      const isInstallationCompleted = toStage === PipelineStage.INSTALLATION_COMPLETED;
      if (isInstallationCompleted) {
        if (!completionReportData) {
          throw new Error(
            "Project completion report data is required to move to this stage.",
          );
        }

        const parsedInstDate = new Date(completionReportData.installationDate);
        if (isNaN(parsedInstDate.getTime())) {
          throw new Error("Invalid installation date.");
        }

        const alreadyReported = await tx.projectCompletionReport.findFirst({
          where: {
            customerId,
            ...(customer.projects?.[0]?.id ? { projectId: customer.projects[0].id } : {}),
          },
          select: { id: true, clientSignature: true },
        });

        if (!alreadyReported) {
          await tx.projectCompletionReport.create({
            data: {
              customerId: customerId,
              projectId: customer.projects?.[0]?.id || null,
              submittedById: user.id,

              customerName: completionReportData.customerName,
              clientSignature: completionReportData.clientSignature || null,
              address: completionReportData.address || null,
              mobileNumber: completionReportData.mobileNumber,
              capacity: completionReportData.capacity,
              installationDate: parsedInstDate,
              serviceConnectionNo: completionReportData.serviceConnectionNo || null,
              invoiceNumber: completionReportData.invoiceNumber || null,
              serviceTariff: completionReportData.serviceTariff || null,

              systemType: completionReportData.systemType || "ONGRID",
              systemMake: completionReportData.systemMake || null,
              systemCapacity:
                completionReportData.systemCapacity || completionReportData.capacity,
              totalPanels: completionReportData.totalPanels
                ? parseInt(String(completionReportData.totalPanels), 10)
                : null,
              panelSerialNumbers: Array.isArray(completionReportData.panelSerialNumbers)
                ? completionReportData.panelSerialNumbers
                : [],
              seriesConfiguration: completionReportData.seriesConfiguration || null,
              parallelConfiguration: completionReportData.parallelConfiguration || null,

              inverterMakeModel: completionReportData.inverterMakeModel || null,
              inverterCapacity: completionReportData.inverterCapacity || null,
              dcCableSpec: completionReportData.dcCableSpec || null,
              acCableSpec: completionReportData.acCableSpec || null,
              numberOfMppt: completionReportData.numberOfMppt || null,
              voc: completionReportData.voc || null,
              vmp: completionReportData.vmp || null,
              maxCurrentAc: completionReportData.maxCurrentAc || null,
              maxCurrentDc: completionReportData.maxCurrentDc || null,
              phase: completionReportData.phase || null,
              vac: completionReportData.vac || null,
              inverterSerialNumbers: Array.isArray(
                completionReportData.inverterSerialNumbers,
              )
                ? completionReportData.inverterSerialNumbers
                : [],

              batteryMake: completionReportData.batteryMake || null,
              batteryCapacity: completionReportData.batteryCapacity || null,
              numberOfBatteries: completionReportData.numberOfBatteries
                ? parseInt(String(completionReportData.numberOfBatteries), 10)
                : null,
              batterySerialNumbers: Array.isArray(
                completionReportData.batterySerialNumbers,
              )
                ? completionReportData.batterySerialNumbers
                : [],

              photoWithCustomer: Boolean(completionReportData.photoWithCustomer),
              photoWithoutCustomer: Boolean(completionReportData.photoWithoutCustomer),
              rmsDetails: completionReportData.rmsDetails || null,
              structureDetails: completionReportData.structureDetails || null,
              earthDetails: completionReportData.earthDetails || null,

              portalUserId: completionReportData.portalUserId || null,
              portalPassword: completionReportData.portalPassword || null,

              siteInChargeName: completionReportData.siteInChargeName || null,
              siteEngineerId: completionReportData.siteEngineerId || null,
              teamMember1: completionReportData.teamMember1 || null,
              teamMember2: completionReportData.teamMember2 || null,
              teamMember3: completionReportData.teamMember3 || null,

              transitionNote: note.trim(),
            },
          });
          if (customer.projects?.[0]?.id) {
            await tx.project.update({
              where: { id: customer.projects[0].id },
              data: {
                status: "COMPLETED",
                actualCompletionDate: parsedInstDate,
              },
            });
          }
        } else {
          await tx.projectCompletionReport.update({
            where: { id: alreadyReported.id },
            data: {
              customerName: completionReportData.customerName,
              clientSignature:
                completionReportData.clientSignature ||
                alreadyReported.clientSignature ||
                null,
              address: completionReportData.address || null,
              mobileNumber: completionReportData.mobileNumber,
              capacity: completionReportData.capacity,
              installationDate: parsedInstDate,
              serviceConnectionNo: completionReportData.serviceConnectionNo || null,
              invoiceNumber: completionReportData.invoiceNumber || null,
              serviceTariff: completionReportData.serviceTariff || null,

              systemType: completionReportData.systemType || "ONGRID",
              systemMake: completionReportData.systemMake || null,
              systemCapacity:
                completionReportData.systemCapacity || completionReportData.capacity,
              totalPanels: completionReportData.totalPanels
                ? parseInt(String(completionReportData.totalPanels), 10)
                : null,
              panelSerialNumbers: Array.isArray(completionReportData.panelSerialNumbers)
                ? completionReportData.panelSerialNumbers
                : [],
              seriesConfiguration: completionReportData.seriesConfiguration || null,
              parallelConfiguration: completionReportData.parallelConfiguration || null,

              inverterMakeModel: completionReportData.inverterMakeModel || null,
              inverterCapacity: completionReportData.inverterCapacity || null,
              dcCableSpec: completionReportData.dcCableSpec || null,
              acCableSpec: completionReportData.acCableSpec || null,
              numberOfMppt: completionReportData.numberOfMppt || null,
              voc: completionReportData.voc || null,
              vmp: completionReportData.vmp || null,
              maxCurrentAc: completionReportData.maxCurrentAc || null,
              maxCurrentDc: completionReportData.maxCurrentDc || null,
              phase: completionReportData.phase || null,
              vac: completionReportData.vac || null,
              inverterSerialNumbers: Array.isArray(
                completionReportData.inverterSerialNumbers,
              )
                ? completionReportData.inverterSerialNumbers
                : [],

              batteryMake: completionReportData.batteryMake || null,
              batteryCapacity: completionReportData.batteryCapacity || null,
              numberOfBatteries: completionReportData.numberOfBatteries
                ? parseInt(String(completionReportData.numberOfBatteries), 10)
                : null,
              batterySerialNumbers: Array.isArray(
                completionReportData.batterySerialNumbers,
              )
                ? completionReportData.batterySerialNumbers
                : [],

              photoWithCustomer: Boolean(completionReportData.photoWithCustomer),
              photoWithoutCustomer: Boolean(completionReportData.photoWithoutCustomer),
              rmsDetails: completionReportData.rmsDetails || null,
              structureDetails: completionReportData.structureDetails || null,
              earthDetails: completionReportData.earthDetails || null,

              portalUserId: completionReportData.portalUserId || null,
              portalPassword: completionReportData.portalPassword || null,

              siteInChargeName: completionReportData.siteInChargeName || null,
              siteEngineerId: completionReportData.siteEngineerId || null,
              teamMember1: completionReportData.teamMember1 || null,
              teamMember2: completionReportData.teamMember2 || null,
              teamMember3: completionReportData.teamMember3 || null,

              transitionNote: note.trim(),
            },
          });
          if (customer.projects?.[0]?.id) {
            await tx.project.update({
              where: { id: customer.projects[0].id },
              data: {
                status: "COMPLETED",
                actualCompletionDate: parsedInstDate,
              },
            });
          }
        }
      }

      // 1. Update Customer stage
      const cust = await tx.customer.update({
        where: { id: customerId },
        data: {
          currentStage: toStage,
          ...(isVisitScheduled
            ? {
                siteAssessor: siteAssessorId
                  ? { connect: { id: siteAssessorId } }
                  : { disconnect: true },
                siteAssessorAssignedAt: siteAssessorId ? new Date() : null,
              }
            : {}),
          ...(toStage === PipelineStage.LOST ? { lostAt: new Date() } : { lostAt: null }),
        },
        include: {
          city: true,
          assignedUser: true,
          siteAssessor: true,
          siteAssessments: {
            include: {
              assessedBy: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              completedAt: "desc",
            },
          },
          completionReports: {
            include: {
              submittedBy: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
              siteEngineer: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              completedAt: "desc",
            },
          },
          projects: {
            include: {
              assignedEngineer: true,
              invoices: {
                include: {
                  payments: true,
                },
              },
              quotation: true,
            },
          },
          pipelineHistory: {
            include: {
              changedBy: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              changedAt: "desc",
            },
          },
          leadActivities: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
          },
        },
      });

      // 2. Log pipeline change in history
      await tx.pipelineHistory.create({
        data: {
          customerId: customerId,
          fromStage: fromStage,
          toStage: toStage,
          changedById: user.id,
          note: note.trim(),
        },
      });

      // 2b. Log lead activity log
      await tx.leadActivity.create({
        data: {
          leadId: customerId,
          userId: user.id,
          action: "STAGE_CHANGED",
          fromStage: fromStage,
          toStage: toStage,
          notes: note.trim(),
        },
      });

      // 2c. Log PROJECT_ASSIGNED if assessor was assigned
      if (isVisitScheduled && siteAssessorId) {
        const assessorUser = await tx.user.findUnique({
          where: { id: siteAssessorId },
          select: { name: true },
        });
        await tx.leadActivity.create({
          data: {
            leadId: customerId,
            userId: user.id,
            action: "PROJECT_ASSIGNED",
            notes: `Assigned Site Assessor: ${assessorUser?.name || "Unknown"}`,
          },
        });
      }

      // 2d. Log ASSESSMENT_SUBMITTED if site visit completed
      if (isVisitCompleted) {
        await tx.leadActivity.create({
          data: {
            leadId: customerId,
            userId: user.id,
            action: "ASSESSMENT_SUBMITTED",
            notes: `Site Assessment submitted. Transition note: ${note.trim()}`,
          },
        });
      }

      if (isInstallationCompleted) {
        await tx.leadActivity.create({
          data: {
            leadId: customerId,
            userId: user.id,
            action: "UPDATE",
            notes: `Project Completion Report submitted and installation completed. Transition note: ${note.trim()}`,
          },
        });
      }

      // 3. Create active reminder/notification if notifyUser is checked
      if (notifyUser) {
        const title = `Project stage updated for ${cust.name}`;
        const description = `Stage changed from ${fromStage} to ${toStage} by ${user.name}. Note: ${note.trim()}`;

        await tx.reminder.create({
          data: {
            customerId: customerId,
            projectId: cust.projects?.[0]?.id || null,
            createdById: user.id,
            assignedToId: cust.assignedUserId, // Notify the assigned sales person
            title: title,
            description: description,
            dueAt: new Date(),
            status: "PENDING",
          },
        });
      }

      // 3b. Create active reminder/notification for Site Assessor when assigned
      if (isVisitScheduled && siteAssessorId) {
        const cityName = cust.city?.name || "Unknown";
        await tx.reminder.create({
          data: {
            customerId: customerId,
            projectId: cust.projects?.[0]?.id || null,
            createdById: user.id,
            assignedToId: siteAssessorId,
            title: "New Site Visit Assigned",
            description: `Customer: ${cust.name}\nLocation: ${cityName}\nAssigned By: ${user.name}`,
            dueAt: new Date(),
            status: "PENDING",
            type: "SITE_VISIT",
          },
        });
      }

      return cust;
    });

    return NextResponse.json(serialize(updatedCustomer));
  } catch (error: any) {
    console.error("❌ Error updating pipeline stage:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update stage" },
      { status: 500 },
    );
  }
}
