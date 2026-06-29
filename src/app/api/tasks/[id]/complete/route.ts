import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";
import { serialize, taskErrorResponse, taskInclude, TaskApiError } from "@/lib/task-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await getRequiredCurrentUser();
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

    if (existingTask.assignedToId !== currentUser.id) {
      throw new TaskApiError(403, "Only the assigned user can complete this task");
    }

    if (existingTask.status !== "PENDING") {
      throw new TaskApiError(400, "Only pending tasks can be completed");
    }

    const task = await prisma.task.update({
      where: {
        id,
      },
      data: {
        status: "COMPLETED",
        completedById: currentUser.id,
        completedAt: new Date(),
      },
      include: taskInclude,
    });

    return NextResponse.json({ task: serialize(task) });
  } catch (error) {
    return taskErrorResponse(error);
  }
}
