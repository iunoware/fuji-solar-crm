import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { getEditAccess } from "@/lib/completion-window";
import { PROJECT_PROGRESS_ENTITY } from "@/lib/site-engineer-projects";

export const dynamic = "force-dynamic";

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  console.error("Edit note error:", error);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; logId: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id, logId } = await params;

    const body = await request.json().catch(() => null);
    const remarks =
      typeof body?.remarks === "string" ? body.remarks.trim() : "";

    if (!remarks) {
      return NextResponse.json(
        { error: "Note cannot be empty" },
        { status: 400 },
      );
    }
    if (remarks.length > 1000) {
      return NextResponse.json(
        { error: "Note must be 1000 characters or less" },
        { status: 400 },
      );
    }

    const isAdmin = user.role === "SUPER_ADMIN" || user.role === "MANAGER";

    const project = await prisma.project.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(isAdmin ? {} : { assignedEngineerId: user.id }),
      },
      select: { id: true, status: true, assignedEngineerId: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const access = await getEditAccess(user, project);

    if (!access.canEdit) {
      return NextResponse.json(
        { error: "The 5-day edit period for this project is over." },
        { status: 403 },
      );
    }

    const log = await prisma.activityLog.findFirst({
      where: { id: logId, entityId: id, entityType: PROJECT_PROGRESS_ENTITY },
    });

    if (
      !log ||
      typeof log.metadata !== "object" ||
      Array.isArray(log.metadata)
    ) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const meta = (log.metadata ?? {}) as Record<string, unknown>;
    const history = Array.isArray(meta.editHistory) ? meta.editHistory : [];

    await prisma.activityLog.update({
      where: { id: logId },
      data: {
        metadata: {
          ...meta,
          remarks,
          editHistory: [
            ...history,
            {
              oldRemarks: meta.remarks ?? "",
              editedById: user.id,
              editedAt: new Date().toISOString(),
            },
          ],
        } as Prisma.InputJsonObject,
      },
    });

    return NextResponse.json({ message: "Note updated" });
  } catch (error) {
    return errorResponse(error);
  }
}
