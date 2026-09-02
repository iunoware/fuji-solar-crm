import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  assertTaskCityAccess,
  getProjectForTask,
  isValidPriority,
  optionalDate,
  optionalString,
  requiredString,
  serialize,
  taskErrorResponse,
  taskInclude,
  TaskApiError,
  validateAssignee,
} from "@/lib/task-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await params;
    const body = await request.json();

    const existingTask = await prisma.task.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        project: {
          include: {
            customer: true,
          },
        },
      },
    });

    if (!existingTask) {
      throw new TaskApiError(404, "Task not found");
    }

    assertTaskCityAccess(currentUser, existingTask.cityId);

    if (existingTask.status !== "PENDING") {
      throw new TaskApiError(400, "Only pending tasks can be updated");
    }

    let projectId = existingTask.projectId;
    let cityId = existingTask.cityId;
    let assignedToId = existingTask.assignedToId;

    if (typeof body.projectId === "string" && body.projectId.trim()) {
      const project = await getProjectForTask(body.projectId.trim(), currentUser);

      if (project.id !== existingTask.projectId && project.tasks.length > 0) {
        throw new TaskApiError(409, "This project already has a pending task");
      }

      projectId = project.id;
      cityId = project.customer.cityId;
    }

    if (typeof body.assignedToId === "string" && body.assignedToId.trim()) {
      assignedToId = body.assignedToId.trim();
    }

    await validateAssignee({
      currentUser,
      assignedToId,
      projectCityId: cityId,
    });

    const task = await prisma.task.update({
      where: {
        id,
      },
      data: {
        projectId,
        cityId,
        assignedToId,
        title:
          typeof body.title === "string" && body.title.trim()
            ? requiredString(body.title, "Task title")
            : undefined,
        description:
          typeof body.description === "string"
            ? optionalString(body.description)
            : undefined,
        priority: isValidPriority(body.priority) ? body.priority : undefined,
        dueAt: "dueAt" in body ? optionalDate(body.dueAt) : undefined,
      },
      include: taskInclude,
    });

    return NextResponse.json({ task: serialize(task) });
  } catch (error) {
    return taskErrorResponse(error);
  }
}
