import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";
import {
  getProjectForTask,
  getTaskWhereForUser,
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

export async function GET(request: Request) {
  try {
    const currentUser = await getRequiredCurrentUser();
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assignedToId = searchParams.get("assignedToId");
    const cityId = searchParams.get("cityId");
    const search = searchParams.get("search")?.trim();

    const where: Prisma.TaskWhereInput = getTaskWhereForUser(currentUser);

    if (status && status !== "all") {
      where.status = status as Prisma.EnumReminderStatusFilter["equals"];
    }

    if (priority && priority !== "all") {
      where.priority = priority as Prisma.EnumReminderPriorityFilter["equals"];
    }

    if (assignedToId && assignedToId !== "all") {
      where.assignedToId = assignedToId;
    }

    if (
      cityId &&
      cityId !== "all" &&
      (currentUser.role === "SUPER_ADMIN" || currentUser.role === "MANAGER")
    ) {
      where.cityId = cityId;
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          project: {
            projectCode: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          project: {
            projectName: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          project: {
            customer: {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
          },
        },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: [
        {
          status: "asc",
        },
        {
          dueAt: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
    });

    return NextResponse.json({ tasks: serialize(tasks) });
  } catch (error) {
    return taskErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const body = await request.json();

    const projectId = requiredString(body.projectId, "Project");
    const assignedToId = requiredString(body.assignedToId, "Assigned user");

    const project = await getProjectForTask(projectId, currentUser);

    if (project.tasks.length > 0) {
      throw new TaskApiError(409, "This project already has a pending task");
    }

    await validateAssignee({
      currentUser,
      assignedToId,
      projectCityId: project.customer.cityId,
    });

    const priority = isValidPriority(body.priority) ? body.priority : "NORMAL";

    const title = optionalString(body.title) ?? `Project Task - ${project.projectCode}`;

    const task = await prisma.task.create({
      data: {
        cityId: project.customer.cityId,
        projectId: project.id,
        createdById: currentUser.id,
        assignedToId,
        title,
        description: optionalString(body.description),
        priority,
        dueAt: optionalDate(body.dueAt),
      },
      include: taskInclude,
    });

    return NextResponse.json({ task: serialize(task) }, { status: 201 });
  } catch (error) {
    return taskErrorResponse(error);
  }
}
