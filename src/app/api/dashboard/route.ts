import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getSuperAdminDashboardData } from "@/lib/dashboard/superAdmin";
import { getCityAdminDashboardData } from "@/lib/dashboard/cityAdmin";
import { getSiteEngineerDashboardData } from "@/lib/dashboard/siteEngineer";
import { getSiteAssessorDashboardData } from "@/lib/dashboard/siteAssessor";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "month";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
      const data = await getSuperAdminDashboardData(user, range, startDate, endDate);
      return NextResponse.json(data);
    }

    if (user.role === "CITY_ADMIN") {
      const data = await getCityAdminDashboardData(user, range, startDate, endDate);
      return NextResponse.json(data);
    }

    if (user.role === "SITE_ENGINEER") {
      const data = await getSiteEngineerDashboardData(user, range, startDate, endDate);
      return NextResponse.json(data);
    }

    if (user.role === "SITE_ASSESSOR") {
      const data = await getSiteAssessorDashboardData(user, range, startDate, endDate);
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: "Invalid dashboard role" }, { status: 400 });
  } catch (error: any) {
    console.error("❌ Error loading dashboard payload:", error);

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
