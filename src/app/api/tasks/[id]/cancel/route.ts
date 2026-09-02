import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  assertTaskCityAccess,
  serialize,
  taskErrorResponse,
  taskInclude,
  TaskApiError,
} from "@/lib/task-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await params;

    const existingTask = await prisma.task.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!existingTask) {
      throw new TaskApiError(404, "Task not found");
    }

    assertTaskCityAccess(currentUser, existingTask.cityId);

    if (existingTask.status !== "PENDING") {
      throw new TaskApiError(400, "Only pending tasks can be cancelled");
    }

    const task = await prisma.task.update({
      where: {
        id,
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
      include: taskInclude,
    });

    return NextResponse.json({ task: serialize(task) });
  } catch (error) {
    return taskErrorResponse(error);
  }
}
