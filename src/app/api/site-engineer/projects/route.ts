// src\app\api\site-engineer\projects\route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  buildProjectProgress,
  mapProject,
  PROJECT_PROGRESS_ENTITY,
  progressLogSelect,
  projectInclude,
  type ProgressLog,
} from "@/lib/site-engineer-projects";

export const dynamic = "force-dynamic";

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

export async function GET() {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const projects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        assignedEngineerId: currentUser.id,
        customer: {
          deletedAt: null,
          // ...(currentUser.cityId ? { cityId: currentUser.cityId } : {}),
        },
      },
      include: projectInclude,
      orderBy: {
        updatedAt: "desc",
      },
    });

    const projectIds = projects.map((project) => project.id);

    const progressLogs =
      projectIds.length > 0
        ? await prisma.activityLog.findMany({
            where: {
              entityType: PROJECT_PROGRESS_ENTITY,
              entityId: {
                in: projectIds,
              },
            },
            select: progressLogSelect,
            orderBy: {
              createdAt: "desc",
            },
          })
        : [];

    const logsByProjectId = new Map<string, ProgressLog[]>();

    progressLogs.forEach((log) => {
      const existingLogs = logsByProjectId.get(log.entityId) ?? [];
      logsByProjectId.set(log.entityId, [...existingLogs, log]);
    });

    const responseProjects = projects.map((project) => {
      const logs = logsByProjectId.get(project.id) ?? [];
      const progress = buildProjectProgress(project, logs);

      return mapProject(project, progress);
    });

    return NextResponse.json({
      currentEngineer: {
        id: currentUser.id,
        name: currentUser.name,
        cityId: currentUser.cityId ?? null,
      },
      projects: responseProjects,
    });
  } catch (error) {
    const authResponse = authErrorResponse(error);

    if (authResponse) return authResponse;

    console.error("Site engineer projects GET error:", error);

    return NextResponse.json(
      { error: "Failed to load assigned projects" },
      { status: 500 },
    );
  }
}
