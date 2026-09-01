/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getDocumentMaster } from "@/lib/documents/getDocumentMaster";

export async function GET() {
  try {
    // Require role (SUPER_ADMIN or CITY_ADMIN)
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const masterDocs = await getDocumentMaster();
    return NextResponse.json(masterDocs);
  } catch (error: any) {
    console.error("GET /api/documents/master error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 550 },
    );
  }
}
