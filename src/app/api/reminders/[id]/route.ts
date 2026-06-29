import {
  ActivityAction,
  Prisma,
  ReminderPriority,
  ReminderStatus,
  ReminderType,
  UserRole,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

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

function getActionType(value: unknown) {
  const text = getString(value);

  if (
    text === "SNOOZE" ||
    text === "CANCEL" ||
    text === "COMPLETE" ||
    text === "REOPEN" ||
    text === "EDIT"
  ) {
    return text;
  }

  return "EDIT";
}

function isReminderType(value: string): value is ReminderType {
  return Object.values(ReminderType).includes(value as ReminderType);
}

function isReminderPriority(value: string): value is ReminderPriority {
  return Object.values(ReminderPriority).includes(value as ReminderPriority);
}

function isReminderStatus(value: string): value is ReminderStatus {
  return Object.values(ReminderStatus).includes(value as ReminderStatus);
}

// function canAccessReminder(params: {
//   reminder: {
//     cityId: string | null;
//     assignedToId: string;
//     createdById: string;
//     customer?: {
//       cityId: string;
//       assignedUserId: string;
//     } | null;
//     project?: {
//       assignedEngineerId: string | null;
//       customer: {
//         cityId: string;
//         assignedUserId: string;
//       };
//     } | null;
//   };
//   currentUser: {
//     id: string;
//     role: UserRole;
//     cityId?: string | null;
//   };
// }) {
//   const { reminder, currentUser } = params;

//   if (currentUser.role === "SUPER_ADMIN") return true;

//   if (currentUser.role === "CITY_ADMIN") {
//     if (!currentUser.cityId) return false;

//     return (
//       reminder.cityId === currentUser.cityId ||
//       reminder.customer?.cityId === currentUser.cityId ||
//       reminder.project?.customer.cityId === currentUser.cityId
//     );
//   }

//   return reminder.assignedToId === currentUser.id;
// }
function canAccessReminder(params: {
  reminder: {
    cityId: string | null;
    assignedToId: string;
    createdById: string;
    customer?: {
      cityId: string;
      assignedUserId: string;
    } | null;
    project?: {
      assignedEngineerId: string | null;
      customer: {
        cityId: string;
        assignedUserId: string;
      };
    } | null;
  };
  currentUser: {
    id: string;
    role: UserRole;
    cityId?: string | null;
  };
}) {
  const { reminder, currentUser } = params;

  if (currentUser.role === UserRole.SUPER_ADMIN) return true;

  if (currentUser.role === UserRole.CITY_ADMIN) {
    return (
      reminder.assignedToId === currentUser.id || reminder.createdById === currentUser.id
    );
  }

  return reminder.assignedToId === currentUser.id;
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

  // if (
  //   params.currentUser.role === "CITY_ADMIN" &&
  //   assignedUser.cityId !== params.currentUser.cityId
  // ) {
  //   return {
  //     error: NextResponse.json(
  //       { error: "You can assign reminders only to users in your city" },
  //       { status: 403 },
  //     ),
  //   };
  // }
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

  if (
    params.currentUser.role === "SITE_ENGINEER" &&
    assignedUser.id !== params.currentUser.id
  ) {
    return {
      error: NextResponse.json(
        { error: "Site engineers can assign reminders only to themselves" },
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
        { error: "You cannot use another city customer" },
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
        { error: "You cannot use this customer" },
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
        { error: "You cannot use another city project" },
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
      error: NextResponse.json({ error: "You cannot use this project" }, { status: 403 }),
    };
  }

  return { project };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await getRequiredCurrentUser();
    const { id } = await params;
    const body = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const actionType = getActionType(body.actionType);
    const actionNote = getOptionalString(body.actionNote);

    // if ((actionType === "SNOOZE" || actionType === "CANCEL") && !actionNote) {
    //   return NextResponse.json({ error: "Reason note is required" }, { status: 400 });
    // }

    const existingReminder = await prisma.reminder.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        customer: {
          select: {
            cityId: true,
            assignedUserId: true,
          },
        },
        project: {
          select: {
            assignedEngineerId: true,
            customer: {
              select: {
                cityId: true,
                assignedUserId: true,
              },
            },
          },
        },
      },
    });

    if (!existingReminder) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }

    if (!canAccessReminder({ reminder: existingReminder, currentUser })) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data: Prisma.ReminderUpdateInput = {};

    const rawStatus = getString(body.status);

    if (rawStatus) {
      if (!isReminderStatus(rawStatus)) {
        return NextResponse.json({ error: "Invalid reminder status" }, { status: 400 });
      }

      data.status = rawStatus;

      if (rawStatus === ReminderStatus.COMPLETED) {
        data.completedAt = new Date();
        data.completedBy = {
          connect: {
            id: currentUser.id,
          },
        };
        data.cancelledAt = null;
      }

      if (rawStatus === ReminderStatus.CANCELLED) {
        data.cancelledAt = new Date();
        data.completedAt = null;
        data.completedBy = {
          disconnect: true,
        };
      }

      if (rawStatus === ReminderStatus.PENDING) {
        data.completedAt = null;
        data.cancelledAt = null;
        data.completedBy = {
          disconnect: true,
        };
      }
    }

    if ("title" in body) {
      const title = getString(body.title);

      if (!title) {
        return NextResponse.json({ error: "Title is required" }, { status: 400 });
      }

      data.title = title;
    }

    if ("description" in body) {
      data.description = getOptionalString(body.description) ?? null;
    }

    if ("type" in body) {
      const rawType = getString(body.type);

      if (!isReminderType(rawType)) {
        return NextResponse.json({ error: "Invalid reminder type" }, { status: 400 });
      }

      data.type = rawType;
    }

    if ("priority" in body) {
      const rawPriority = getString(body.priority);

      if (!isReminderPriority(rawPriority)) {
        return NextResponse.json({ error: "Invalid reminder priority" }, { status: 400 });
      }

      data.priority = rawPriority;
    }

    if ("dueAt" in body) {
      const dueAtText = getString(body.dueAt);
      const dueAt = new Date(dueAtText);

      if (!dueAtText || Number.isNaN(dueAt.getTime())) {
        return NextResponse.json(
          { error: "Valid due date is required" },
          { status: 400 },
        );
      }

      data.dueAt = dueAt;
    }

    let assignedUserCityId: string | null | undefined;
    // let finalCustomerId: string | null | undefined;
    // let finalProjectId: string | null | undefined;
    let finalCityId: string | null | undefined;

    if ("assignedToId" in body) {
      const assignedToId = getString(body.assignedToId);

      if (!assignedToId) {
        return NextResponse.json({ error: "Assigned user is required" }, { status: 400 });
      }

      const assignedUserResult = await validateAssignedUser({
        assignedToId,
        currentUser,
      });

      if (assignedUserResult.error) return assignedUserResult.error;

      assignedUserCityId = assignedUserResult.assignedUser.cityId;

      data.assignedTo = {
        connect: {
          id: assignedToId,
        },
      };
    }

    if ("customerId" in body) {
      const customerId = getOptionalString(body.customerId);

      const customerResult = await validateCustomerAccess({
        customerId,
        currentUser,
      });

      if (customerResult.error) return customerResult.error;

      // finalCustomerId = customerId ?? null;
      finalCityId = customerResult.customer?.cityId ?? finalCityId;

      data.customer = customerId
        ? {
            connect: {
              id: customerId,
            },
          }
        : {
            disconnect: true,
          };
    }

    if ("projectId" in body) {
      const projectId = getOptionalString(body.projectId);

      const projectResult = await validateProjectAccess({
        projectId,
        currentUser,
      });

      if (projectResult.error) return projectResult.error;

      finalCityId = projectResult.project?.customer.cityId ?? finalCityId;

      data.project = projectId
        ? {
            connect: {
              id: projectId,
            },
          }
        : {
            disconnect: true,
          };

      if (projectResult.project?.customerId) {
        data.customer = {
          connect: {
            id: projectResult.project.customerId,
          },
        };
      }
    }
    if ("cityId" in body) {
      finalCityId = getOptionalString(body.cityId) ?? null;
    }

    if (
      currentUser.role === "CITY_ADMIN" &&
      finalCityId &&
      finalCityId !== currentUser.cityId
    ) {
      return NextResponse.json({ error: "You cannot use another city" }, { status: 403 });
    }

    if (
      currentUser.role === "SITE_ENGINEER" &&
      finalCityId &&
      currentUser.cityId &&
      finalCityId !== currentUser.cityId
    ) {
      return NextResponse.json({ error: "You cannot use another city" }, { status: 403 });
    }

    if (
      "cityId" in body ||
      "customerId" in body ||
      "projectId" in body ||
      "assignedToId" in body
    ) {
      const cityToUse =
        finalCityId ?? existingReminder.cityId ?? assignedUserCityId ?? null;

      data.city = cityToUse
        ? {
            connect: {
              id: cityToUse,
            },
          }
        : {
            disconnect: true,
          };
    }

    // const reminder = await prisma.reminder.update({
    //   where: {
    //     id,
    //   },
    //   data,
    //   include: reminderInclude,
    // });

    // return NextResponse.json({ reminder });

    const reminder = await prisma.$transaction(async (tx) => {
      const updatedReminder = await tx.reminder.update({
        where: {
          id,
        },
        data,
        include: reminderInclude,
      });

      await tx.activityLog.create({
        data: {
          userId: currentUser.id,
          entityType: "REMINDER",
          entityId: id,
          action: ActivityAction.UPDATE,
          oldData: {
            status: existingReminder.status,
            dueAt: existingReminder.dueAt.toISOString(),
            assignedToId: existingReminder.assignedToId,
            cityId: existingReminder.cityId,
          },
          newData: {
            status: updatedReminder.status,
            dueAt: updatedReminder.dueAt.toISOString(),
            assignedToId: updatedReminder.assignedToId,
            cityId: updatedReminder.cityId,
          },
          metadata: {
            actionType,
            actionNote: actionNote ?? null,
          },
        },
      });

      return updatedReminder;
    });

    return NextResponse.json({ reminder });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    console.error("PATCH /api/reminders/[id] error:", error);

    return NextResponse.json({ error: "Failed to update reminder" }, { status: 500 });
  }
}
