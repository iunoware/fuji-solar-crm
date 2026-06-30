import { PipelineStage, Prisma, ProjectStatus } from "@prisma/client";

export const PROJECT_PROGRESS_ENTITY = "PROJECT_PROGRESS";

export const WORKFLOW_STAGES = [
  { id: "ASSIGNED", label: "Project Assigned", percent: 10 },
  { id: "SITE_VISIT", label: "Site Visit Completed", percent: 20 },
  { id: "SURVEY", label: "Survey Completed", percent: 30 },
  { id: "MATERIAL", label: "Material Received", percent: 40 },
  { id: "FRAME", label: "Frame Installation", percent: 50 },
  { id: "PANEL", label: "Panel Installation", percent: 60 },
  { id: "INVERTER", label: "Inverter Installation", percent: 70 },
  { id: "WIRING", label: "Wiring Completed", percent: 80 },
  { id: "TESTING", label: "Testing Completed", percent: 90 },
  { id: "NET_METER", label: "Net Meter Applied", percent: 95 },
  { id: "COMPLETED", label: "Project Completed", percent: 100 },
] as const;

export type WorkflowStageId = (typeof WORKFLOW_STAGES)[number]["id"];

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
  currentStageId: WorkflowStageId;
  completedStageIds: WorkflowStageId[];
  timeline: Array<{
    id: string;
    stageId: WorkflowStageId;
    stageLabel: string;
    percent: number;
    remarks: string;
    projectStatus: string;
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
  "FRAME",
  "PANEL",
  "INVERTER",
  "WIRING",
  "TESTING",
  "NET_METER",
  "COMPLETED",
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
  return WORKFLOW_STAGES.find((stage) => stage.id === stageId);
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

  if (
    stageId === "FRAME" ||
    stageId === "PANEL" ||
    stageId === "INVERTER" ||
    stageId === "WIRING" ||
    stageId === "TESTING" ||
    stageId === "NET_METER"
  ) {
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

function getStageFromMetadata(metadata: Prisma.JsonValue | null) {
  const stageId =
    getMetadataString(metadata, "workflowStageId") ??
    getMetadataString(metadata, "stageId");

  if (!isWorkflowStageId(stageId)) return null;

  return getWorkflowStage(stageId) ?? null;
}

function inferCurrentStageId(project: ProjectWithRelations): WorkflowStageId {
  if (project.status === ProjectStatus.COMPLETED) {
    return "COMPLETED";
  }

  const latestInstallation = project.installations[0];

  if (latestInstallation?.status === "COMPLETED") {
    return "COMPLETED";
  }

  if (latestInstallation?.status === "IN_PROGRESS") {
    return "FRAME";
  }

  switch (project.customer.currentStage) {
    case PipelineStage.SITE_VISIT_COMPLETED:
      return "SITE_VISIT";

    case PipelineStage.PAYMENT_RECEIVED:
      return "MATERIAL";

    case PipelineStage.INSTALLATION_IN_PROGRESS:
      return "FRAME";

    case PipelineStage.INSTALLATION_COMPLETED:
    case PipelineStage.SERVICE_MAINTENANCE:
      return "COMPLETED";

    case PipelineStage.RECONCILIATION_PENDING:
      return "TESTING";

    default:
      return "ASSIGNED";
  }
}

export function buildProjectProgress(
  project: ProjectWithRelations,
  logs: ProgressLog[],
): ProjectProgress {
  const fallbackStageId = inferCurrentStageId(project);
  const latestLogStage = logs.length > 0 ? getStageFromMetadata(logs[0].metadata) : null;

  const currentStageId = latestLogStage?.id ?? fallbackStageId;
  const currentIndex = Math.max(
    0,
    WORKFLOW_STAGES.findIndex((stage) => stage.id === currentStageId),
  );

  return {
    currentStageId,
    completedStageIds: WORKFLOW_STAGES.slice(0, currentIndex + 1).map(
      (stage) => stage.id,
    ),
    timeline: logs.map((log) => {
      const fallbackStage = getWorkflowStage("ASSIGNED")!;
      const stage = getStageFromMetadata(log.metadata) ?? fallbackStage;

      return {
        id: log.id,
        stageId: stage.id,
        stageLabel: stage.label,
        percent: stage.percent,
        remarks: getMetadataString(log.metadata, "remarks") ?? "",
        projectStatus: getMetadataString(log.metadata, "projectStatus") ?? "",
        date: log.createdAt.toISOString(),
        updatedBy: log.user
          ? {
              id: log.user.id,
              name: log.user.name,
            }
          : null,
      };
    }),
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
