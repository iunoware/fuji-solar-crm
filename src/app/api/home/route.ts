import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getSuperAdminDashboardData } from "@/lib/home/superAdmin";
import { getCityAdminDashboardData } from "@/lib/home/cityAdmin";
import { getSiteEngineerDashboardData } from "@/lib/home/siteEngineer";

export async function GET() {
  try {
    // 1. Authenticate the logged-in user
    const user = await requireRole(
      "SUPER_ADMIN",
      "CITY_ADMIN",
      "SITE_ENGINEER",
    );

    // 2. Route request to appropriate service based on user role
    if (user.role === "SUPER_ADMIN") {
      const data = await getSuperAdminDashboardData(user);
      return NextResponse.json(data);
    }

    if (user.role === "CITY_ADMIN") {
      const data = await getCityAdminDashboardData(user);
      return NextResponse.json(data);
    }

    if (user.role === "SITE_ENGINEER") {
      const data = await getSiteEngineerDashboardData(user);
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: "Invalid user role" }, { status: 400 });
  } catch (error: any) {
    console.error("❌ Error loading home dashboard API:", error);

    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: error?.message || "Failed to load dashboard payload" },
      { status: 500 },
    );
  }
}
