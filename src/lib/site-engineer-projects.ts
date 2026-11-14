// src\lib\site-engineer-projects.ts

import { PipelineStage, Prisma, ProjectStatus } from "@prisma/client";

export const PROJECT_PROGRESS_ENTITY = "PROJECT_PROGRESS";

// export const WORKFLOW_STAGES: Array<{
//   id: WorkflowStageId;
//   label: string;
// }> = [
//   { id: "SITE_VISIT", label: "Site Visit Completed" },
//   { id: "SURVEY", label: "Survey Completed" },
//   { id: "MATERIAL", label: "Material Received" },
//   { id: "FRAME", label: "Frame Installation" },
//   { id: "PANEL", label: "Panel Installation" },
//   { id: "INVERTER", label: "Inverter Installation" },
//   { id: "WIRING", label: "Wiring Completed" },
//   { id: "TESTING", label: "Testing Completed" },
//   { id: "NET_METER", label: "Net Meter Applied" },
//   { id: "COMPLETED", label: "Project Completed" },
// ];
export const WORKFLOW_STAGES: Array<{
  id: WorkflowStageId;
  label: string;
}> = [
  { id: "SITE_VISIT", label: "Site Visit Completed" },
  { id: "SURVEY", label: "Survey Completed" },
  { id: "MATERIAL", label: "Material Received" },
  { id: "PANEL_VERIFICATION", label: "Panel Number Verification" },
  { id: "CIVIL_WORK", label: "Civil Work" },
  { id: "FRAME", label: "Frame Installation" },
  { id: "PANEL", label: "Panel Installation" },
  { id: "INVERTER", label: "Inverter Installation" },
  { id: "EARTHING", label: "Earthing" },
  { id: "LIGHTNING_ARRESTER", label: "Lightning Arrester" },
  { id: "WIRING", label: "Wiring Completed" },
  { id: "TESTING", label: "Testing Completed" },
  { id: "NET_METER", label: "Net Meter Applied" },
  { id: "GOOGLE_REVIEW", label: "Google Review" },
  { id: "COMPLETED", label: "Project Completed" },
];

// export type WorkflowStageId =
//   | "SITE_VISIT"
//   | "SURVEY"
//   | "MATERIAL"
//   | "FRAME"
//   | "PANEL"
//   | "INVERTER"
//   | "WIRING"
//   | "TESTING"
//   | "NET_METER"
//   | "COMPLETED";
export type WorkflowStageId =
  | "SITE_VISIT"
  | "SURVEY"
  | "MATERIAL"
  | "PANEL_VERIFICATION"
  | "CIVIL_WORK"
  | "FRAME"
  | "PANEL"
  | "INVERTER"
  | "EARTHING"
  | "LIGHTNING_ARRESTER"
  | "WIRING"
  | "TESTING"
  | "NET_METER"
  | "GOOGLE_REVIEW"
  | "COMPLETED";

export const projectInclude = {
  customer: {
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      address: true,
      currentStage: true,
      city: {
        select: {
          name: true,
        },
      },
    },
  },
  assignedEngineer: {
    select: {
      id: true,
      name: true,
    },
  },
  installations: {
    orderBy: {
      createdAt: "desc",
    },
    take: 1,
    select: {
      status: true,
      installationDate: true,
      completedAt: true,
      remarks: true,
      createdAt: true,
    },
  },
  invoices: {
    where: { isLatestVersion: true },
    orderBy: { createdAt: "desc" },
    take: 1,
    select: { invoiceNumber: true },
  },
  completionReports: {
    take: 1,
    select: { id: true },
  },
} satisfies Prisma.ProjectInclude;

export const progressLogSelect = {
  id: true,
  entityId: true,
  metadata: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.ActivityLogSelect;

export type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: typeof projectInclude;
}>;

export type ProgressLog = Prisma.ActivityLogGetPayload<{
  select: typeof progressLogSelect;
}>;

export interface ProjectProgress {
  completedStageIds: WorkflowStageId[];
  stages: Array<{
    id: WorkflowStageId;
    label: string;
    completed: boolean;
  }>;
  completionPercent: number;
  completedStages: number;
  totalStages: number;
  timeline: Array<{
    id: string;
    stageId: WorkflowStageId;
    stageLabel: string;
    remarks: string;
    projectStatus: string;
    progressMode: string;
    date: string;
    updatedBy: {
      id: string;
      name: string;
    } | null;
  }>;
}

const PIPELINE_ORDER: PipelineStage[] = [
  PipelineStage.LEAD_REGISTRATION,
  PipelineStage.QUALIFIED,
  PipelineStage.SITE_VISIT_SCHEDULED,
  PipelineStage.SITE_VISIT_COMPLETED,
  PipelineStage.QUOTATION_DRAFTED,
  PipelineStage.QUOTATION_APPROVED,
  PipelineStage.INVOICE_GENERATED,
  PipelineStage.PAYMENT_RECEIVED,
  PipelineStage.INSTALLATION_IN_PROGRESS,
  PipelineStage.INSTALLATION_COMPLETED,
  PipelineStage.RECONCILIATION_PENDING,
  PipelineStage.SERVICE_MAINTENANCE,
  PipelineStage.LOST,
];

const ALLOWED_PROJECT_STATUSES = new Set<ProjectStatus>([
  ProjectStatus.ACTIVE,
  ProjectStatus.ON_HOLD,
  ProjectStatus.COMPLETED,
]);

const INSTALLATION_STAGE_IDS = new Set<WorkflowStageId>([
  "CIVIL_WORK",
  "FRAME",
  "PANEL",
  "INVERTER",
  "EARTHING",
  "LIGHTNING_ARRESTER",
  "WIRING",
  "TESTING",
  "NET_METER",
  "COMPLETED",
]);

// Tasks added later. Finished projects don't get these.
const NEW_STAGE_IDS = new Set<WorkflowStageId>([
  "PANEL_VERIFICATION",
  "CIVIL_WORK",
  "EARTHING",
  "LIGHTNING_ARRESTER",
  "GOOGLE_REVIEW",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getMetadataString(metadata: Prisma.JsonValue | null, key: string) {
  if (!isRecord(metadata)) return null;

  const value = metadata[key];

  return typeof value === "string" ? value : null;
}

export function isWorkflowStageId(value: unknown): value is WorkflowStageId {
  return typeof value === "string" && WORKFLOW_STAGES.some((stage) => stage.id === value);
}

export function getWorkflowStage(stageId: WorkflowStageId) {
  return WORKFLOW_STAGES.find((stage) => stage.id === stageId) ?? null;
}

export function normalizeProjectStatus(value: unknown): ProjectStatus | null {
  if (typeof value !== "string") return null;

  const status = value as ProjectStatus;

  return ALLOWED_PROJECT_STATUSES.has(status) ? status : null;
}

export function isInstallationStage(stageId: WorkflowStageId) {
  return INSTALLATION_STAGE_IDS.has(stageId);
}

export function getTargetPipelineStage(
  stageId: WorkflowStageId,
  projectStatus: ProjectStatus,
) {
  if (projectStatus === ProjectStatus.COMPLETED || stageId === "COMPLETED") {
    return PipelineStage.INSTALLATION_COMPLETED;
  }

  // if (
  //   stageId === "FRAME" ||
  //   stageId === "PANEL" ||
  //   stageId === "INVERTER" ||
  //   stageId === "WIRING" ||
  //   stageId === "TESTING" ||
  //   stageId === "NET_METER"
  // ) {
  //   return PipelineStage.INSTALLATION_IN_PROGRESS;
  // }
  if (isInstallationStage(stageId)) {
    return PipelineStage.INSTALLATION_IN_PROGRESS;
  }

  if (stageId === "SITE_VISIT" || stageId === "SURVEY") {
    return PipelineStage.SITE_VISIT_COMPLETED;
  }

  return null;
}

export function shouldAdvancePipeline(
  currentStage: PipelineStage,
  targetStage: PipelineStage,
) {
  if (currentStage === PipelineStage.LOST) return false;

  const currentIndex = PIPELINE_ORDER.indexOf(currentStage);
  const targetIndex = PIPELINE_ORDER.indexOf(targetStage);

  if (currentIndex === -1 || targetIndex === -1) return false;

  return targetIndex > currentIndex;
}

export function getStageIdFromMetadata(metadata: unknown) {
  if (!isRecord(metadata)) return null;

  const workflowStageId = metadata.workflowStageId;
  const legacyStageId = metadata.stageId;

  if (isWorkflowStageId(workflowStageId)) return workflowStageId;
  if (isWorkflowStageId(legacyStageId)) return legacyStageId;

  return null;
}

function getStageFromMetadata(metadata: Prisma.JsonValue | null) {
  const stageId = getStageIdFromMetadata(metadata);

  if (!stageId) return null;

  return getWorkflowStage(stageId);
}

type ProjectProgressTimelineItem = ProjectProgress["timeline"][number];

export function buildProjectProgress(
  // _project: ProjectWithRelations,
  project: ProjectWithRelations,
  logs: ProgressLog[],
): ProjectProgress {
  const completedStageIdSet = new Set<WorkflowStageId>();
  const timeline: ProjectProgressTimelineItem[] = [];

  logs.forEach((log) => {
    const stage = getStageFromMetadata(log.metadata);

    if (!stage) return;

    completedStageIdSet.add(stage.id);

    timeline.push({
      id: log.id,
      stageId: stage.id,
      stageLabel: stage.label,
      remarks: getMetadataString(log.metadata, "remarks") ?? "",
      projectStatus: getMetadataString(log.metadata, "projectStatus") ?? "",
      progressMode: getMetadataString(log.metadata, "progressMode") ?? "COMPLETE_STAGE",
      date: log.createdAt.toISOString(),
      updatedBy: log.user
        ? {
            id: log.user.id,
            name: log.user.name,
          }
        : null,
    });
  });

  // const totalStages = WORKFLOW_STAGES.length;
  // const completedStageIds = Array.from(completedStageIdSet);
  // const completedStages = completedStageIds.length;
  // const completionPercent = Math.round((completedStages / totalStages) * 100);

  // return {
  //   completedStageIds,
  //   completionPercent,
  //   completedStages,
  //   totalStages,
  //   timeline,
  // };

  // Finished projects don't get the new tasks, unless they were already done
  const isFinished = project.status === ProjectStatus.COMPLETED;

  const stages = WORKFLOW_STAGES.filter(
    (stage) =>
      !isFinished || !NEW_STAGE_IDS.has(stage.id) || completedStageIdSet.has(stage.id),
  ).map((stage) => ({
    id: stage.id,
    label: stage.label,
    completed: completedStageIdSet.has(stage.id),
  }));

  const totalStages = stages.length;
  const completedStages = stages.filter((stage) => stage.completed).length;
  const completionPercent = Math.round((completedStages / totalStages) * 100);

  return {
    completedStageIds: Array.from(completedStageIdSet),
    stages,
    completionPercent,
    completedStages,
    totalStages,
    timeline,
  };
}

export function mapProject(project: ProjectWithRelations, progress?: ProjectProgress) {
  return {
    id: project.id,
    projectCode: project.projectCode,
    projectName: project.projectName,
    systemKw: Number(project.systemKw),
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    expectedStartDate: project.expectedStartDate?.toISOString() ?? null,
    expectedCompletionDate: project.expectedCompletionDate?.toISOString() ?? null,
    notes: project.notes ?? null,
    priority: project.priority ?? null,
    installationType: project.installationType ?? null,
    invoiceNumber: project.invoices[0]?.invoiceNumber ?? null,
    hasCompletionReport: project.completionReports.length > 0,
    assignedEngineerId: project.assignedEngineerId,
    assignedEngineer: project.assignedEngineer,
    customer: {
      id: project.customer.id,
      name: project.customer.name,
      phone: project.customer.phone,
      email: project.customer.email,
      address: project.customer.address,
      currentStage: project.customer.currentStage,
      city: project.customer.city
        ? {
            name: project.customer.city.name,
          }
        : null,
    },
    progress,
  };
}
