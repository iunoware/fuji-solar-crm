/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getCustomers } from "@/lib/documents/getCustomers";

export async function GET(request: NextRequest) {
  try {
    // Require role (SUPER_ADMIN or CITY_ADMIN)
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const city = searchParams.get("city") || undefined;

    const customersList = await getCustomers({ search, status, city });
    return NextResponse.json(customersList);
  } catch (error: any) {
    console.error("GET /api/documents/customers error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
