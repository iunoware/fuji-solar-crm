import { Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

const NO_UUID = "00000000-0000-0000-0000-000000000000";

function authErrorResponse(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

function getUserWhere(currentUser: {
  id: string;
  role: UserRole;
  cityId?: string | null;
}): Prisma.UserWhereInput {
  const baseWhere: Prisma.UserWhereInput = {
    isActive: true,
    deletedAt: null,
  };

  if (
    currentUser.role === UserRole.SUPER_ADMIN ||
    currentUser.role === UserRole.MANAGER
  ) {
    return baseWhere;
  }

  if (currentUser.role === UserRole.CITY_ADMIN) {
    return {
      ...baseWhere,
      OR: [
        {
          id: currentUser.id,
        },
        {
          role: UserRole.SITE_ENGINEER,
          cityId: currentUser.cityId ?? NO_UUID,
        },
      ],
    };
  }

  return {
    ...baseWhere,
    id: currentUser.id,
  };
}

function getCityWhere(currentUser: {
  role: UserRole;
  cityId?: string | null;
}): Prisma.CityWhereInput {
  if (currentUser.role === UserRole.SUPER_ADMIN) {
    return {
      isActive: true,
    };
  }

  return {
    isActive: true,
    id: currentUser.cityId ?? NO_UUID,
  };
}

function getCustomerWhere(currentUser: {
  id: string;
  role: UserRole;
  cityId?: string | null;
}): Prisma.CustomerWhereInput {
  const baseWhere: Prisma.CustomerWhereInput = {
    deletedAt: null,
  };

  if (currentUser.role === UserRole.SUPER_ADMIN) {
    return baseWhere;
  }

  if (currentUser.role === UserRole.CITY_ADMIN) {
    return {
      ...baseWhere,
      cityId: currentUser.cityId ?? NO_UUID,
    };
  }

  return {
    ...baseWhere,
    assignedUserId: currentUser.id,
  };
}

function getProjectWhere(currentUser: {
  id: string;
  role: UserRole;
  cityId?: string | null;
}): Prisma.ProjectWhereInput {
  const baseWhere: Prisma.ProjectWhereInput = {
    deletedAt: null,
  };

  if (currentUser.role === UserRole.SUPER_ADMIN) {
    return baseWhere;
  }

  if (currentUser.role === UserRole.CITY_ADMIN) {
    return {
      ...baseWhere,
      customer: {
        cityId: currentUser.cityId ?? NO_UUID,
      },
    };
  }

  return {
    ...baseWhere,
    OR: [
      {
        assignedEngineerId: currentUser.id,
      },
      {
        customer: {
          assignedUserId: currentUser.id,
        },
      },
    ],
  };
}

export async function GET() {
  try {
    const currentUser = await getRequiredCurrentUser();

    const [users, cities, customers, projects] = await Promise.all([
      prisma.user.findMany({
        where: getUserWhere(currentUser),
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          cityId: true,
          city: true,
        },
        orderBy: {
          name: "asc",
        },
      }),

      prisma.city.findMany({
        where: getCityWhere(currentUser),
        select: {
          id: true,
          name: true,
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      }),

      prisma.customer.findMany({
        where: getCustomerWhere(currentUser),
        select: {
          id: true,
          name: true,
          phone: true,
          currentStage: true,
          cityId: true,
          city: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.project.findMany({
        where: getProjectWhere(currentUser),
        select: {
          id: true,
          projectCode: true,
          projectName: true,
          status: true,
          customerId: true,
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              cityId: true,
              city: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ]);

    return NextResponse.json({
      users,
      cities,
      customers,
      projects,
    });
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    console.error("GET /api/reminders/options error:", error);

    return NextResponse.json(
      { error: "Failed to fetch reminder options" },
      { status: 500 },
    );
  }
}
