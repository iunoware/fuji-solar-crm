// src\app\api\projects\[id]\installation-progress\route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

const PROJECT_PROGRESS_ENTITY = "PROJECT_PROGRESS";

const WORKFLOW_STAGES = [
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
] as const;

type WorkflowStageId = (typeof WORKFLOW_STAGES)[number]["id"];
type ProgressMode = "COMPLETE_STAGE" | "ADD_NOTE";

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

function isWorkflowStageId(value: unknown): value is WorkflowStageId {
  return typeof value === "string" && WORKFLOW_STAGES.some((stage) => stage.id === value);
}

function getMetadataString(metadata: unknown, key: string) {
  if (!isRecord(metadata)) return null;

  const value = metadata[key];

  return typeof value === "string" ? value : null;
}

function getStageIdFromMetadata(metadata: unknown) {
  const workflowStageId = getMetadataString(metadata, "workflowStageId");
  const legacyStageId = getMetadataString(metadata, "stageId");

  if (isWorkflowStageId(workflowStageId)) return workflowStageId;
  if (isWorkflowStageId(legacyStageId)) return legacyStageId;

  return null;
}

function getProgressMode(metadata: unknown): ProgressMode {
  const mode = getMetadataString(metadata, "progressMode");

  return mode === "ADD_NOTE" ? "ADD_NOTE" : "COMPLETE_STAGE";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
    );
    const { id } = await params;

    const project = await prisma.project.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
        assignedEngineerId: true,
        customer: {
          select: {
            cityId: true,
            deletedAt: true,
          },
        },
      },
    });

    if (!project || project.customer.deletedAt) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (
      currentUser.role === "SITE_ENGINEER" &&
      project.assignedEngineerId !== currentUser.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const logs = await prisma.activityLog.findMany({
      where: {
        entityType: PROJECT_PROGRESS_ENTITY,
        entityId: project.id,
      },
      select: {
        id: true,
        metadata: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const completedStageIdSet = new Set<WorkflowStageId>();
    const stageNotes = new Map<
      WorkflowStageId,
      Array<{
        id: string;
        remarks: string;
        projectStatus: string;
        mode: ProgressMode;
        date: string;
        updatedBy: {
          id: string;
          name: string;
        } | null;
      }>
    >();

    logs.forEach((log) => {
      const stageId = getStageIdFromMetadata(log.metadata);

      if (!stageId) return;

      completedStageIdSet.add(stageId);

      const existingNotes = stageNotes.get(stageId) ?? [];

      existingNotes.push({
        id: log.id,
        remarks: getMetadataString(log.metadata, "remarks") ?? "",
        projectStatus: getMetadataString(log.metadata, "projectStatus") ?? "",
        mode: getProgressMode(log.metadata),
        date: log.createdAt.toISOString(),
        updatedBy: log.user
          ? {
              id: log.user.id,
              name: log.user.name,
            }
          : null,
      });

      stageNotes.set(stageId, existingNotes);
    });

    const completedStageIds = Array.from(completedStageIdSet);
    const totalStages: number = WORKFLOW_STAGES.length;
    const completedStages = completedStageIds.length;
    const completionPercent = Math.round((completedStages / totalStages) * 100);

    const stages = WORKFLOW_STAGES.map((stage) => {
      const notes = stageNotes.get(stage.id) ?? [];
      const latestDate = notes[0]?.date ?? null;

      return {
        stageId: stage.id,
        stageLabel: stage.label,
        isCompleted: completedStageIdSet.has(stage.id),
        latestDate,
        notes,
      };
    }).filter((stage) => stage.isCompleted);

    const timeline = stages
      .flatMap((stage) =>
        stage.notes.map((note) => ({
          ...note,
          stageId: stage.stageId,
          stageLabel: stage.stageLabel,
        })),
      )
      .sort(
        (first, second) =>
          new Date(second.date).getTime() - new Date(first.date).getTime(),
      );

    return NextResponse.json({
      projectId: project.id,
      completedStageIds,
      completionPercent,
      completedStages,
      totalStages,
      stages,
      timeline,
    });
  } catch (error) {
    const authResponse = authErrorResponse(error);

    if (authResponse) return authResponse;

    console.error("GET /api/projects/[id]/installation-progress error:", error);

    return NextResponse.json(
      { error: "Failed to load installation progress" },
      { status: 500 },
    );
  }
}
