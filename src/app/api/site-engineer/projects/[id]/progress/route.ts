// src\app\api\site-engineer\projects\[id]\progress\route.ts

import {
  ActivityAction,
  InstallationStatus,
  ProjectStatus,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  hasQualifyingInstallationRecord,
  isInstallationOrSubsequentStage,
  INSTALLATION_VALIDATION_ERROR_MESSAGE,
} from "@/lib/installation-validation";
// import {
//   buildCompletionReportData,
//   validateCompletionReport,
// } from "@/lib/completion-report";
import { getReportReadyError } from "@/lib/completion-report";
import { getEditAccess } from "@/lib/completion-window";
import {
  buildProjectProgress,
  getStageIdFromMetadata,
  getTargetPipelineStage,
  getWorkflowStage,
  isInstallationStage,
  isWorkflowStageId,
  mapProject,
  normalizeProjectStatus,
  PROJECT_PROGRESS_ENTITY,
  progressLogSelect,
  projectInclude,
  shouldAdvancePipeline,
  type WorkflowStageId,
} from "@/lib/site-engineer-projects";

export const dynamic = "force-dynamic";

type ProgressMode = "COMPLETE_STAGE" | "ADD_NOTE";

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRemarks(value: unknown) {
  if (typeof value !== "string") {
    throw new ApiError(400, "Remarks are required");
  }

  const remarks = value.trim();

  if (!remarks) {
    throw new ApiError(400, "Remarks are required");
  }

  if (remarks.length > 1000) {
    throw new ApiError(400, "Remarks must be 1000 characters or less");
  }

  return remarks;
}

function readProgressMode(value: unknown): ProgressMode {
  return value === "ADD_NOTE" ? "ADD_NOTE" : "COMPLETE_STAGE";
}

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

// function optStr(value: unknown) {
//   return str(value) || null;
// }

// function optInt(value: unknown) {
//   if (value === null || value === undefined || String(value).trim() === "") {
//     return null;
//   }

//   const parsed = parseInt(String(value), 10);

//   return Number.isNaN(parsed) ? null : parsed;
// }

// function serialList(value: unknown) {
//   return Array.isArray(value) ? value.map(str).filter(Boolean) : [];
// }

// function readCompletionReport(value: unknown) {
//   if (!isRecord(value)) {
//     throw new ApiError(400, "A completion report is required to complete the project");
//   }

//   const r = value;

//   const customerName = str(r.customerName);
//   const mobileNumber = str(r.mobileNumber);
//   const capacity = str(r.capacity);
//   const systemType = str(r.systemType);
//   const installationDate = new Date(str(r.installationDate));

//   if (!customerName) throw new ApiError(400, "Report: Customer Name is required");
//   if (!mobileNumber) throw new ApiError(400, "Report: Mobile Number is required");
//   if (!capacity) throw new ApiError(400, "Report: Capacity is required");
//   if (!systemType) throw new ApiError(400, "Report: System Type is required");

//   if (Number.isNaN(installationDate.getTime())) {
//     throw new ApiError(400, "Report: Installation Date is invalid");
//   }

//   return {
//     customerName,
//     address: optStr(r.address),
//     mobileNumber,
//     clientSignature: optStr(r.clientSignature),
//     capacity,
//     installationDate,
//     serviceConnectionNo: optStr(r.serviceConnectionNo),
//     invoiceNumber: optStr(r.invoiceNumber),
//     serviceTariff: optStr(r.serviceTariff),

//     systemType,
//     systemMake: optStr(r.systemMake),
//     systemCapacity: str(r.systemCapacity) || capacity,
//     totalPanels: optInt(r.totalPanels),
//     panelSerialNumbers: serialList(r.panelSerialNumbers),
//     seriesConfiguration: optStr(r.seriesConfiguration),
//     parallelConfiguration: optStr(r.parallelConfiguration),

//     inverterMakeModel: optStr(r.inverterMakeModel),
//     inverterCapacity: optStr(r.inverterCapacity),
//     dcCableSpec: optStr(r.dcCableSpec),
//     acCableSpec: optStr(r.acCableSpec),
//     numberOfMppt: optStr(r.numberOfMppt),
//     voc: optStr(r.voc),
//     vmp: optStr(r.vmp),
//     maxCurrentAc: optStr(r.maxCurrentAc),
//     maxCurrentDc: optStr(r.maxCurrentDc),
//     phase: optStr(r.phase),
//     vac: optStr(r.vac),
//     inverterSerialNumbers: serialList(r.inverterSerialNumbers),

//     batteryMake: optStr(r.batteryMake),
//     batteryCapacity: optStr(r.batteryCapacity),
//     numberOfBatteries: optInt(r.numberOfBatteries),
//     batterySerialNumbers: serialList(r.batterySerialNumbers),

//     photoWithCustomer: Boolean(r.photoWithCustomer),
//     photoWithoutCustomer: Boolean(r.photoWithoutCustomer),
//     rmsDetails: optStr(r.rmsDetails),
//     structureDetails: optStr(r.structureDetails),
//     earthDetails: optStr(r.earthDetails),

//     portalUserId: optStr(r.portalUserId),
//     portalPassword: optStr(r.portalPassword),

//     siteInChargeName: optStr(r.siteInChargeName),
//     teamMember1: optStr(r.teamMember1),
//     teamMember2: optStr(r.teamMember2),
//     teamMember3: optStr(r.teamMember3),
//     vehicleDetails: optStr(r.vehicleDetails),
//   };
// }

async function readJsonBody(request: Request) {
  try {
    const body = await request.json();

    if (!isRecord(body)) {
      throw new ApiError(400, "Invalid request body");
    }

    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    throw new ApiError(400, "Invalid request body");
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await params;
    const body = await readJsonBody(request);

    if (!isWorkflowStageId(body.stageId)) {
      throw new ApiError(400, "Invalid workflow stage");
    }

    const requestedStatus = normalizeProjectStatus(body.projectStatus);

    if (!requestedStatus) {
      throw new ApiError(400, "Invalid project status");
    }

    const mode = readProgressMode(body.mode);
    let stageId: WorkflowStageId = body.stageId;
    let projectStatus = requestedStatus;
    const remarks = readRemarks(body.remarks);

    const verifiedSerialIds = Array.isArray(body.verifiedSerialIds)
      ? body.verifiedSerialIds.filter(
          (value): value is string => typeof value === "string",
        )
      : [];

    const serialCorrections = isRecord(body.serialCorrections)
      ? body.serialCorrections
      : {};

    if (
      mode === "COMPLETE_STAGE" &&
      projectStatus === ProjectStatus.COMPLETED
    ) {
      stageId = "COMPLETED";
    }

    if (mode === "COMPLETE_STAGE" && stageId === "COMPLETED") {
      projectStatus = ProjectStatus.COMPLETED;
    }

    const stage = getWorkflowStage(stageId);

    if (!stage) {
      throw new ApiError(400, "Invalid workflow stage");
    }

    const isCompleting = mode === "COMPLETE_STAGE" && stageId === "COMPLETED";
    // const completionReportData = body.completionReportData;

    // if (isCompleting) {
    //   const reportError = validateCompletionReport(completionReportData);
    //   if (reportError) throw new ApiError(400, reportError);
    // }

    // const project = await prisma.project.findFirst({
    //   where: {
    //     id,
    //     deletedAt: null,
    //     assignedEngineerId: currentUser.id,
    //     customer: {
    //       deletedAt: null,
    //       // ...(currentUser.cityId ? { cityId: currentUser.cityId } : {}),
    //     },
    //   },

    //   include: projectInclude,
    // });
    const isAdmin =
      currentUser.role === "SUPER_ADMIN" || currentUser.role === "MANAGER";

    const project = await prisma.project.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(isAdmin ? {} : { assignedEngineerId: currentUser.id }),
        customer: { deletedAt: null },
      },
      include: projectInclude,
    });

    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // 5-day edit period after completion
    const access = await getEditAccess(currentUser, project);
    if (!access.canEdit) {
      throw new ApiError(
        403,
        "The 5-day edit period for this project is over.",
      );
    }

    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    const existingProgressLogs = await prisma.activityLog.findMany({
      where: {
        entityType: PROJECT_PROGRESS_ENTITY,
        entityId: project.id,
      },
      select: {
        metadata: true,
      },
    });

    const stageAlreadyCompleted = existingProgressLogs.some(
      (log) => getStageIdFromMetadata(log.metadata) === stageId,
    );

    if (mode === "COMPLETE_STAGE" && stageAlreadyCompleted) {
      throw new ApiError(
        409,
        "This stage is already completed. Add a note to the existing stage instead.",
      );
    }

    if (mode === "ADD_NOTE" && !stageAlreadyCompleted) {
      throw new ApiError(
        400,
        "Complete this stage before adding extra notes to it.",
      );
    }

    // const isFinalCompletion =
    //   mode === "COMPLETE_STAGE" && stageId === "COMPLETED";

    // const existingReport = isFinalCompletion
    //   ? await prisma.projectCompletionReport.findFirst({
    //       where: { projectId: project.id },
    //       select: { id: true },
    //     })
    //   : null;

    // // A report is mandatory for final completion, unless one already exists
    // const reportData =
    //   isFinalCompletion && !existingReport
    //     ? readCompletionReport(body.completionReportData)
    //     : null;

    // Completing needs a saved report with both dates
    const savedReport = isCompleting
      ? await prisma.projectCompletionReport.findFirst({
          where: { projectId: project.id },
        })
      : null;

    if (isCompleting) {
      const reportError = getReportReadyError(savedReport);
      if (reportError) throw new ApiError(400, reportError);
    }

    const statusForLog = mode === "ADD_NOTE" ? project.status : projectStatus;

    const result = await prisma.$transaction(async (tx) => {
      if (mode === "COMPLETE_STAGE") {
        // if (stageId === "PANEL_VERIFICATION" && verifiedSerialIds.length > 0) {
        //   await tx.materialIssueSerial.updateMany({
        //     where: {
        //       id: { in: verifiedSerialIds },
        //       // only serials dispatched to THIS project can be ticked
        //       issueItem: { issue: { projectId: project.id } },
        //     },
        //     data: {
        //       isVerified: true,
        //       verifiedById: currentUser.id,
        //       verifiedAt: new Date(),
        //     },
        //   });
        // }
        // if (isCompleting) {
        //   const reportData = buildCompletionReportData(
        //     completionReportData,
        //     remarks,
        //   );

        //   const existingReportInTx = await tx.projectCompletionReport.findFirst(
        //     {
        //       where: { projectId: project.id },
        //     },
        //   );

        //   if (existingReportInTx) {
        //     await tx.projectCompletionReport.update({
        //       where: { id: existingReportInTx.id },
        //       data: {
        //         ...reportData,
        //         clientSignature:
        //           reportData.clientSignature ||
        //           existingReportInTx.clientSignature ||
        //           null,
        //         siteEngineerId: project.assignedEngineerId,
        //       },
        //     });
        //   } else {
        //     await tx.projectCompletionReport.create({
        //       data: {
        //         customerId: project.customerId,
        //         projectId: project.id,
        //         submittedById: currentUser.id,
        //         ...reportData,
        //         siteEngineerId: project.assignedEngineerId,
        //       },
        //     });
        //   }

        //   await tx.project.update({
        //     where: { id: project.id },
        //     data: { actualCompletionDate: reportData.installationDate },
        //   });
        // }
        if (isCompleting && savedReport) {
          await tx.projectCompletionReport.update({
            where: { id: savedReport.id },
            // data: { transitionNote: remarks },
            data: { transitionNote: remarks, completedAt: new Date() },
          });

          await tx.project.update({
            where: { id: project.id },
            data: { actualCompletionDate: savedReport.installationDate },
          });
        }

        if (project.status !== projectStatus) {
          await tx.project.update({
            where: {
              id: project.id,
            },
            data: {
              status: projectStatus,
            },
          });

          await tx.projectStatusHistory.create({
            data: {
              projectId: project.id,
              oldStatus: project.status,
              newStatus: projectStatus,
              changedById: currentUser.id,
            },
          });
        }

        const targetPipelineStage = getTargetPipelineStage(
          stageId,
          projectStatus,
        );

        if (
          targetPipelineStage &&
          shouldAdvancePipeline(
            project.customer.currentStage,
            targetPipelineStage,
          )
        ) {
          if (isInstallationOrSubsequentStage(targetPipelineStage)) {
            const qualifying = await hasQualifyingInstallationRecord(
              tx,
              project.customerId,
              [project.id],
            );
            if (!qualifying) {
              throw new ApiError(400, INSTALLATION_VALIDATION_ERROR_MESSAGE);
            }
          }

          await tx.customer.update({
            where: {
              id: project.customerId,
            },
            data: {
              currentStage: targetPipelineStage,
            },
          });

          await tx.pipelineHistory.create({
            data: {
              customerId: project.customerId,
              fromStage: project.customer.currentStage,
              toStage: targetPipelineStage,
              changedById: currentUser.id,
              note: `Site engineer completed work: ${stage.label}`,
            },
          });

          await tx.leadActivity.create({
            data: {
              leadId: project.customerId,
              userId: currentUser.id,
              action: "STAGE_CHANGED",
              fromStage: project.customer.currentStage,
              toStage: targetPipelineStage,
              notes: `Site engineer completed work: ${stage.label}`,
            },
          });
        }

        if (
          isInstallationStage(stageId) ||
          projectStatus === ProjectStatus.COMPLETED
        ) {
          const now = new Date();
          const latestInstallation = await tx.installation.findFirst({
            where: {
              projectId: project.id,
            },
            orderBy: {
              createdAt: "desc",
            },
          });

          const installationStatus =
            stageId === "COMPLETED" || projectStatus === ProjectStatus.COMPLETED
              ? InstallationStatus.COMPLETED
              : InstallationStatus.IN_PROGRESS;

          if (latestInstallation) {
            await tx.installation.update({
              where: {
                id: latestInstallation.id,
              },
              data: {
                status: installationStatus,
                remarks,
                ...(installationStatus === InstallationStatus.COMPLETED
                  ? { completedAt: now }
                  : {}),
              },
            });
          } else {
            await tx.installation.create({
              data: {
                projectId: project.id,
                installationDate: now,
                status: installationStatus,
                remarks,
                ...(installationStatus === InstallationStatus.COMPLETED
                  ? { completedAt: now }
                  : {}),
              },
            });
          }
        }
      }

      if (stageId === "PANEL_VERIFICATION") {
        const projectSerials = await tx.materialIssueSerial.findMany({
          where: { issueItem: { issue: { projectId: project.id } } },
          select: { id: true, serialNumber: true, correctedSerialNumber: true },
        });

        // 1. ticked serials
        const ownIds = new Set(projectSerials.map((serial) => serial.id));
        const idsToVerify = verifiedSerialIds.filter((serialId) =>
          ownIds.has(serialId),
        );

        if (idsToVerify.length > 0) {
          await tx.materialIssueSerial.updateMany({
            where: { id: { in: idsToVerify }, isVerified: false },
            data: {
              isVerified: true,
              verifiedById: currentUser.id,
              verifiedAt: new Date(),
            },
          });
        }

        // 2. corrected serials
        const currentCorrected = new Map<string, string | null>(
          projectSerials.map((serial) => [
            serial.id,
            serial.correctedSerialNumber,
          ]),
        );

        for (const serial of projectSerials) {
          if (!(serial.id in serialCorrections)) continue;

          const typed = str(serialCorrections[serial.id]);
          // empty, or same as the admin's number = no correction
          const target = typed === serial.serialNumber ? "" : typed;

          if (target === (serial.correctedSerialNumber ?? "")) continue;

          if (project.status === ProjectStatus.COMPLETED) {
            throw new ApiError(
              400,
              "This project is completed. Serial numbers can no longer be changed.",
            );
          }

          if (target) {
            const alreadyUsed = projectSerials.some(
              (other) =>
                other.id !== serial.id &&
                (other.serialNumber === target ||
                  currentCorrected.get(other.id) === target),
            );

            if (alreadyUsed) {
              throw new ApiError(
                400,
                `Serial number ${target} is already used in this project`,
              );
            }
          }

          await tx.materialIssueSerial.update({
            where: { id: serial.id },
            data: target
              ? {
                  correctedSerialNumber: target,
                  correctedById: currentUser.id,
                  correctedAt: new Date(),
                  isVerified: true,
                  verifiedById: currentUser.id,
                  verifiedAt: new Date(),
                }
              : {
                  correctedSerialNumber: null,
                  correctedById: null,
                  correctedAt: null,
                },
          });

          currentCorrected.set(serial.id, target || null);
        }
      }

      await tx.activityLog.create({
        data: {
          userId: currentUser.id,
          entityType: PROJECT_PROGRESS_ENTITY,
          entityId: project.id,
          action: ActivityAction.UPDATE,
          metadata: {
            workflowStageId: stage.id,
            workflowStageLabel: stage.label,
            progressMode: mode,
            projectStatus: statusForLog,
            remarks,
            source: "site_engineer_projects_page",
          },
        },
      });

      const updatedProject = await tx.project.findUnique({
        where: {
          id: project.id,
        },
        include: projectInclude,
      });

      if (!updatedProject) {
        throw new ApiError(404, "Project not found after update");
      }

      const logs = await tx.activityLog.findMany({
        where: {
          entityType: PROJECT_PROGRESS_ENTITY,
          entityId: project.id,
        },
        select: progressLogSelect,
        orderBy: {
          createdAt: "desc",
        },
      });

      return {
        project: updatedProject,
        logs,
      };
    });

    const progress = buildProjectProgress(result.project, result.logs);

    return NextResponse.json({
      project: mapProject(result.project, progress),
      progress,
    });
  } catch (error) {
    const authResponse = authErrorResponse(error);

    if (authResponse) return authResponse;

    if (error instanceof ApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Site engineer project progress POST error:", error);

    return NextResponse.json(
      { error: "Failed to update project progress" },
      { status: 500 },
    );
  }
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await params;

    const project = await prisma.project.findFirst({
      where: { id, deletedAt: null },
      include: projectInclude,
    });

    if (!project) throw new ApiError(404, "Project not found");

    const access = await getEditAccess(user, project);
    if (!access.canView) throw new ApiError(403, "Forbidden");

    const logs = await prisma.activityLog.findMany({
      where: { entityType: PROJECT_PROGRESS_ENTITY, entityId: id },
      select: progressLogSelect,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ progress: buildProjectProgress(project, logs) });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    if (error instanceof ApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Project progress GET error:", error);
    return NextResponse.json(
      { error: "Failed to load progress" },
      { status: 500 },
    );
  }
}
