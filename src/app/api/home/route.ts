/* eslint-disable @typescript-eslint/no-explicit-any */
// src\app\api\home\route.ts

import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getSuperAdminDashboardData } from "@/lib/home/superAdmin";
import { getCityAdminDashboardData } from "@/lib/home/cityAdmin";
// import { getSiteEngineerDashboardData } from "@/lib/home/siteEngineer";
// import { getSiteAssessorDashboardData } from "@/lib/home/siteAssessor";
import { getSiteStaffDashboardData } from "@/lib/home/siteStaff";

export async function GET() {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
      return NextResponse.json(await getSuperAdminDashboardData(user));
    }

    if (user.role === "CITY_ADMIN") {
      return NextResponse.json(await getCityAdminDashboardData(user));
    }

    // if (user.role === "SITE_ENGINEER") {
    //   return NextResponse.json(await getSiteEngineerDashboardData(user));
    // }

    // if (user.role === "SITE_ASSESSOR") {
    //   return NextResponse.json(await getSiteAssessorDashboardData(user));
    // }
    if (user.role === "SITE_ENGINEER" || user.role === "SITE_ASSESSOR") {
      return NextResponse.json(await getSiteStaffDashboardData(user));
    }

    return NextResponse.json({ error: "Invalid user role" }, { status: 400 });
  } catch (error: any) {
    console.error("Error loading home dashboard API:", error);

    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      {
        error: error?.message || "Failed to load dashboard payload",
      },
      { status: 500 },
    );
  }
}
