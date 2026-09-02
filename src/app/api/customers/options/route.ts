import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const [cities, users, channelPartners, schemes] = await Promise.all([
      prisma.city.findMany({
        where: {
          isActive: true,
          ...(currentUser.role === "CITY_ADMIN" && currentUser.cityId
            ? { id: currentUser.cityId }
            : {}),
        },
        select: {
          id: true,
          name: true,
        },
        orderBy: { name: "asc" },
      }),

      prisma.user.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          role: {
            in: [UserRole.CITY_ADMIN, UserRole.SITE_ASSESSOR, UserRole.SITE_ENGINEER],
          },
          ...(currentUser.role === "CITY_ADMIN" && currentUser.cityId
            ? { cityId: currentUser.cityId }
            : {}),
        },
        select: {
          id: true,
          name: true,
          role: true,
          cityId: true,
        },
        orderBy: { name: "asc" },
      }),

      prisma.channelPartner.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          name: true,
        },
        orderBy: { name: "asc" },
      }),

      prisma.scheme.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          name: true,
        },
        orderBy: { name: "asc" },
      }),
    ]);

    const cityAdmins = users.filter((u) => u.role === UserRole.CITY_ADMIN);
    const siteAssessors = users.filter((u) => u.role === UserRole.SITE_ASSESSOR);
    const siteEngineers = users.filter((u) => u.role === UserRole.SITE_ENGINEER);

    return NextResponse.json(
      serialize({
        cities,
        cityAdmins,
        siteAssessors,
        siteEngineers,
        channelPartners,
        schemes,
      })
    );
  } catch (error: any) {
    console.error("Error fetching customer edit options:", error);
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
        ? 403
        : 500;

    return NextResponse.json(
      { error: error.message || "Failed to fetch customer options" },
      { status }
    );
  }
}
