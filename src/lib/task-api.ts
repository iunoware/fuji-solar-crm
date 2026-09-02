import { Prisma, ReminderPriority, ReminderStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import type { CurrentUser } from "@/lib/current-user";

export class TaskApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const taskInclude = {
  city: true,
  project: {
    include: {
      customer: {
        include: {
          city: true,
        },
      },
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
    },
  },
  assignedTo: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
    },
  },
  completedBy: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
    },
  },
} satisfies Prisma.TaskInclude;

export function serialize(data: unknown) {
  return JSON.parse(JSON.stringify(data));
}

export function taskErrorResponse(error: unknown) {
  if (error instanceof TaskApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export function requireCity(user: CurrentUser) {
  if (!user.cityId) {
    throw new TaskApiError(400, "City is required for this user");
  }

  return user.cityId;
}

export function assertTaskCityAccess(user: CurrentUser, taskCityId: string) {
  if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") return;

  if (!user.cityId || user.cityId !== taskCityId) {
    throw new TaskApiError(403, "You do not have access to this task");
  }
}

export function getTaskWhereForUser(user: CurrentUser): Prisma.TaskWhereInput {
  if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
    return {
      deletedAt: null,
    };
  }

  if (user.role === "CITY_ADMIN") {
    return {
      deletedAt: null,
      cityId: requireCity(user),
    };
  }

  return {
    deletedAt: null,
    assignedToId: user.id,
  };
}

export function isValidPriority(value: unknown): value is ReminderPriority {
  return value === "LOW" || value === "NORMAL" || value === "HIGH" || value === "URGENT";
}

export function isValidStatus(value: unknown): value is ReminderStatus {
  return value === "PENDING" || value === "COMPLETED" || value === "CANCELLED";
}

export function requiredString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TaskApiError(400, `${fieldName} is required`);
  }

  return value.trim();
}

export function optionalString(value: unknown) {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed || null;
}

export function optionalDate(value: unknown) {
  if (!value) return null;

  if (typeof value !== "string") {
    throw new TaskApiError(400, "Invalid date value");
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new TaskApiError(400, "Invalid date value");
  }

  return date;
}

export async function getProjectForTask(projectId: string, user: CurrentUser) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      deletedAt: null,
      customer: {
        deletedAt: null,
      },
    },
    include: {
      customer: {
        include: {
          city: true,
        },
      },
      tasks: {
        where: {
          status: "PENDING",
          deletedAt: null,
        },
        select: {
          id: true,
        },
        take: 1,
      },
    },
  });

  if (!project) {
    throw new TaskApiError(404, "Project not found");
  }

  const projectCityId = project.customer.cityId;

  if (user.role === "CITY_ADMIN" && user.cityId !== projectCityId) {
    throw new TaskApiError(403, "You cannot assign tasks for another city");
  }

  return project;
}

export async function validateAssignee(params: {
  currentUser: CurrentUser;
  assignedToId: string;
  projectCityId: string;
}) {
  const { currentUser, assignedToId, projectCityId } = params;

  const assignee = await prisma.user.findFirst({
    where: {
      id: assignedToId,
      isActive: true,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      role: true,
      cityId: true,
    },
  });

  if (!assignee) {
    throw new TaskApiError(404, "Assigned user not found");
  }

  if (currentUser.role === "SUPER_ADMIN") {
    const allowedRoles: UserRole[] = [
      "CITY_ADMIN",
      "MANAGER",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    ];

    if (!allowedRoles.includes(assignee.role)) {
      throw new TaskApiError(
        403,
        "Super admin can assign tasks only to city admin, site engineer, or site assessor",
      );
    }
  }

  if (currentUser.role === "MANAGER") {
    const allowedRoles: UserRole[] = ["CITY_ADMIN", "SITE_ENGINEER", "SITE_ASSESSOR"];

    if (!allowedRoles.includes(assignee.role)) {
      throw new TaskApiError(
        403,
        "Manager can assign tasks only to city admin, site engineer, or site assessor",
      );
    }
  }

  if (currentUser.role === "CITY_ADMIN") {
    const allowedRoles: UserRole[] = ["SITE_ENGINEER", "SITE_ASSESSOR"];

    if (!allowedRoles.includes(assignee.role)) {
      throw new TaskApiError(
        403,
        "City admin can assign tasks only to site engineer or site assessor",
      );
    }

    if (!currentUser.cityId || assignee.cityId !== currentUser.cityId) {
      throw new TaskApiError(403, "City admin can assign tasks only within their city");
    }
  }

  if (!assignee.cityId || assignee.cityId !== projectCityId) {
    throw new TaskApiError(403, "Assigned user must belong to the project city");
  }

  return assignee;
}
