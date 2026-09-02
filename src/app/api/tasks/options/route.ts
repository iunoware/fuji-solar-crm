import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";
import { serialize, taskErrorResponse } from "@/lib/task-api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const currentUser = await getRequiredCurrentUser();

    if (currentUser.role === "SITE_ENGINEER") {
      const cities = currentUser.cityId
        ? await prisma.city.findMany({
            where: {
              id: currentUser.cityId,
              isActive: true,
            },
            orderBy: {
              name: "asc",
            },
          })
        : [];

      return NextResponse.json({
        currentUser,
        projects: [],
        users: [],
        cities: serialize(cities),
      });
    }

    const projectWhere: Prisma.ProjectWhereInput = {
      deletedAt: null,
      status: {
        in: ["ACTIVE", "ON_HOLD"],
      },
      customer: {
        deletedAt: null,
      },
      tasks: {
        none: {
          status: "PENDING",
          deletedAt: null,
        },
      },
    };

    const userWhere: Prisma.UserWhereInput = {
      isActive: true,
      deletedAt: null,
    };

    const cityWhere: Prisma.CityWhereInput = {
      isActive: true,
    };

    if (currentUser.role === "CITY_ADMIN") {
      if (!currentUser.cityId) {
        return NextResponse.json(
          { error: "City admin must be assigned to a city" },
          { status: 400 },
        );
      }

      projectWhere.customer = {
        deletedAt: null,
        cityId: currentUser.cityId,
      };

      userWhere.role = {
        in: ["SITE_ENGINEER", "SITE_ASSESSOR"],
      };
      userWhere.cityId = currentUser.cityId;
      cityWhere.id = currentUser.cityId;
    }

    if (currentUser.role === "SUPER_ADMIN") {
      userWhere.role = {
        in: ["CITY_ADMIN", "MANAGER", "SITE_ENGINEER", "SITE_ASSESSOR"],
      };
    }

    if (currentUser.role === "MANAGER") {
      userWhere.role = {
        in: ["CITY_ADMIN", "SITE_ENGINEER", "SITE_ASSESSOR"],
      };
    }

    const [projects, users, cities] = await Promise.all([
      prisma.project.findMany({
        where: projectWhere,
        include: {
          customer: {
            include: {
              city: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.user.findMany({
        where: userWhere,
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
        where: cityWhere,
        orderBy: {
          name: "asc",
        },
      }),
    ]);

    return NextResponse.json({
      currentUser,
      projects: serialize(projects),
      users: serialize(users),
      cities: serialize(cities),
    });
  } catch (error) {
    return taskErrorResponse(error);
  }
}
