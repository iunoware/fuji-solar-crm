import { ActivityAction, Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

function authErrorResponse(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getMetadataValue(metadata: Prisma.JsonValue | null, key: string) {
  if (!isRecord(metadata)) return null;

  const value = metadata[key];

  return typeof value === "string" ? value : null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await getRequiredCurrentUser();
    const { id } = await params;

    const reminder = await prisma.reminder.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
        cityId: true,
        createdById: true,
        assignedToId: true,
      },
    });

    if (!reminder) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }

    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      reminder.cityId !== currentUser.cityId &&
      reminder.createdById !== currentUser.id &&
      reminder.assignedToId !== currentUser.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (
      currentUser.role === UserRole.SITE_ENGINEER &&
      reminder.createdById !== currentUser.id &&
      reminder.assignedToId !== currentUser.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const logs = await prisma.activityLog.findMany({
      where: {
        entityType: "REMINDER",
        entityId: id,
        action: ActivityAction.UPDATE,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const activities = logs.map((log) => ({
      id: log.id,
      action: log.action,
      actionType: getMetadataValue(log.metadata, "actionType"),
      actionNote: getMetadataValue(log.metadata, "actionNote"),
      oldData: log.oldData,
      newData: log.newData,
      createdAt: log.createdAt,
      user: log.user,
    }));

    return NextResponse.json({ activities });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    console.error("GET /api/reminders/[id]/activity error:", error);

    return NextResponse.json(
      { error: "Failed to fetch reminder activity" },
      { status: 500 },
    );
  }
}
