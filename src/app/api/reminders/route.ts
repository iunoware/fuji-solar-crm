/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Prisma,
  ReminderPriority,
  ReminderStatus,
  ReminderType,
  UserRole,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

const reminderInclude = {
  city: true,
  customer: {
    include: {
      city: true,
    },
  },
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
      role: true,
      cityId: true,
      city: true,
    },
  },
  assignedTo: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
      city: true,
    },
  },
  completedBy: {
    select: {
      id: true,
      name: true,
      role: true,
    },
  },
} satisfies Prisma.ReminderInclude;

function authErrorResponse(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getOptionalString(value: unknown) {
  const text = getString(value);
  return text ? text : undefined;
}

function isReminderType(value: string): value is ReminderType {
  return Object.values(ReminderType).includes(value as ReminderType);
}

function isReminderPriority(value: string): value is ReminderPriority {
  return Object.values(ReminderPriority).includes(value as ReminderPriority);
}

function getScopedReminderWhere(user: {
  id: string;
  role: UserRole;
  cityId?: string | null;
}): Prisma.ReminderWhereInput {
  const baseWhere: Prisma.ReminderWhereInput = {
    deletedAt: null,
  };

  if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
    return baseWhere;
  }

  if (user.role === "CITY_ADMIN") {
    if (!user.cityId) {
      return {
        ...baseWhere,
        id: "__NO_CITY_ACCESS__",
      };
    }

    return {
      ...baseWhere,
      OR: [
        { cityId: user.cityId },
        { assignedTo: { cityId: user.cityId } },
        { customer: { cityId: user.cityId } },
        {
          project: {
            customer: {
              cityId: user.cityId,
            },
          },
        },
      ],
    };
  }

  return {
    ...baseWhere,
    assignedToId: user.id,
  };
}

async function validateAssignedUser(params: {
  assignedToId: string;
  currentUser: {
    id: string;
    role: UserRole;
    cityId?: string | null;
  };
}) {
  const assignedUser = await prisma.user.findFirst({
    where: {
      id: params.assignedToId,
      isActive: true,
      deletedAt: null,
    },
    select: {
      id: true,
      cityId: true,
      role: true,
    },
  });

  if (!assignedUser) {
    return {
      error: NextResponse.json(
        { error: "Assigned user not found or inactive" },
        { status: 404 },
      ),
    };
  }

  if (params.currentUser.role === UserRole.CITY_ADMIN) {
    const isSelf = assignedUser.id === params.currentUser.id;
    const isSameCitySiteEngineer =
      assignedUser.role === UserRole.SITE_ENGINEER &&
      assignedUser.cityId === params.currentUser.cityId;

    if (!isSelf && !isSameCitySiteEngineer) {
      return {
        error: NextResponse.json(
          {
            error:
              "City admin can assign reminders only to self or same-city site engineers",
          },
          { status: 403 },
        ),
      };
    }
  }

  if (params.currentUser.role === UserRole.SITE_ENGINEER) {
    return {
      error: NextResponse.json(
        { error: "Site engineers cannot create reminders" },
        { status: 403 },
      ),
    };
  }

  return { assignedUser };
}

async function validateCustomerAccess(params: {
  customerId?: string;
  currentUser: {
    id: string;
    role: UserRole;
    cityId?: string | null;
  };
}) {
  if (!params.customerId) return { customer: null };

  const customer = await prisma.customer.findFirst({
    where: {
      id: params.customerId,
      deletedAt: null,
    },
    select: {
      id: true,
      cityId: true,
      assignedUserId: true,
    },
  });

  if (!customer) {
    return {
      error: NextResponse.json({ error: "Customer not found" }, { status: 404 }),
    };
  }

  if (
    params.currentUser.role === "CITY_ADMIN" &&
    customer.cityId !== params.currentUser.cityId
  ) {
    return {
      error: NextResponse.json(
        { error: "You cannot create reminder for another city customer" },
        { status: 403 },
      ),
    };
  }

  if (
    params.currentUser.role === "SITE_ENGINEER" &&
    customer.assignedUserId !== params.currentUser.id
  ) {
    return {
      error: NextResponse.json(
        { error: "You cannot create reminder for this customer" },
        { status: 403 },
      ),
    };
  }

  return { customer };
}

async function validateProjectAccess(params: {
  projectId?: string;
  currentUser: {
    id: string;
    role: UserRole;
    cityId?: string | null;
  };
}) {
  if (!params.projectId) return { project: null };

  const project = await prisma.project.findFirst({
    where: {
      id: params.projectId,
      deletedAt: null,
    },
    select: {
      id: true,
      customerId: true,
      assignedEngineerId: true,
      customer: {
        select: {
          cityId: true,
          assignedUserId: true,
        },
      },
    },
  });

  if (!project) {
    return {
      error: NextResponse.json({ error: "Project not found" }, { status: 404 }),
    };
  }

  if (
    params.currentUser.role === "CITY_ADMIN" &&
    project.customer.cityId !== params.currentUser.cityId
  ) {
    return {
      error: NextResponse.json(
        { error: "You cannot create reminder for another city project" },
        { status: 403 },
      ),
    };
  }

  if (
    params.currentUser.role === "SITE_ENGINEER" &&
    project.assignedEngineerId !== params.currentUser.id &&
    project.customer.assignedUserId !== params.currentUser.id
  ) {
    return {
      error: NextResponse.json(
        { error: "You cannot create reminder for this project" },
        { status: 403 },
      ),
    };
  }

  return { project };
}

export async function GET() {
  try {
    const currentUser = await getRequiredCurrentUser();

    const where: Prisma.ReminderWhereInput = {
      deletedAt: null,
    };

    if (currentUser.role === UserRole.CITY_ADMIN) {
      where.OR = [
        { cityId: currentUser.cityId },
        { assignedToId: currentUser.id },
        { createdById: currentUser.id },
      ];
    }

    if (currentUser.role === UserRole.SITE_ENGINEER) {
      where.assignedToId = currentUser.id;
    }

    const reminders = await prisma.reminder.findMany({
      where,
      include: reminderInclude,
      orderBy: {
        dueAt: "asc",
      },
    });

    return NextResponse.json({ reminders }, { status: 200 });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    console.error("GET /api/reminders error:", error);

    return NextResponse.json({ error: "Failed to fetch reminders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // const currentUser = await getRequiredCurrentUser();
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const body = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const title = getString(body.title);
    const description = getOptionalString(body.description);

    const rawType = getString(body.type);
    const rawPriority = getString(body.priority);

    const assignedToId = getString(body.assignedToId);
    const cityId = getOptionalString(body.cityId);
    const customerId = getOptionalString(body.customerId);
    const projectId = getOptionalString(body.projectId);

    const dueAtText = getString(body.dueAt);
    const dueAt = new Date(dueAtText);

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    if (!assignedToId) {
      return NextResponse.json({ error: "Assigned user is required" }, { status: 400 });
    }

    if (!dueAtText || Number.isNaN(dueAt.getTime())) {
      return NextResponse.json({ error: "Valid due date is required" }, { status: 400 });
    }

    const type = isReminderType(rawType) ? rawType : ReminderType.GENERAL;

    const priority = isReminderPriority(rawPriority)
      ? rawPriority
      : ReminderPriority.NORMAL;

    const assignedUserResult = await validateAssignedUser({
      assignedToId,
      currentUser,
    });

    if (assignedUserResult.error) return assignedUserResult.error;

    const customerResult = await validateCustomerAccess({
      customerId,
      currentUser,
    });

    if (customerResult.error) return customerResult.error;

    const projectResult = await validateProjectAccess({
      projectId,
      currentUser,
    });

    if (projectResult.error) return projectResult.error;

    const finalCityId =
      projectResult.project?.customer.cityId ??
      customerResult.customer?.cityId ??
      cityId ??
      assignedUserResult.assignedUser.cityId ??
      null;

    if (
      currentUser.role === "CITY_ADMIN" &&
      finalCityId &&
      finalCityId !== currentUser.cityId
    ) {
      return NextResponse.json(
        { error: "You cannot create reminder for another city" },
        { status: 403 },
      );
    }

    if (
      currentUser.role === "SITE_ENGINEER" &&
      finalCityId &&
      currentUser.cityId &&
      finalCityId !== currentUser.cityId
    ) {
      return NextResponse.json(
        { error: "You cannot create reminder for another city" },
        { status: 403 },
      );
    }

    const reminder = await prisma.reminder.create({
      data: {
        title,
        description,
        type,
        priority,
        status: ReminderStatus.PENDING,
        dueAt,

        cityId: finalCityId,
        customerId: projectResult.project?.customerId ?? customerId ?? null,
        projectId: projectId ?? null,

        createdById: currentUser.id,
        assignedToId,
      },
      include: reminderInclude,
    });

    return NextResponse.json({ reminder }, { status: 201 });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    console.error("POST /api/reminders error:", error);

    return NextResponse.json({ error: "Failed to create reminder" }, { status: 500 });
  }
}
