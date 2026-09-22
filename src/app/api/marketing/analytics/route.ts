/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getMarketingAnalytics } from "@/lib/marketing/marketing-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const cityId = searchParams.get("cityId") || undefined;
    const source = searchParams.get("source") || undefined;
    const month = searchParams.get("month") || undefined;
    const year = searchParams.get("year") || undefined;
    const dateFrom = searchParams.get("dateFrom") || undefined;
    const dateTo = searchParams.get("dateTo") || undefined;

    console.log(`[Analytics API] Grouping aggregated metrics with filters:`, {
      search, status, cityId, source, month, year, dateFrom, dateTo
    });

    const analytics = await getMarketingAnalytics({
      search,
      status,
      cityId,
      source,
      month,
      year,
      dateFrom,
      dateTo
    });

    return NextResponse.json(analytics);
  } catch (error: any) {
    console.error("[Analytics API] GET error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
