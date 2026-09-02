import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { assignDocuments } from "@/lib/documents/assignDocuments";

export async function POST(request: Request) {
  try {
    // Require role (SUPER_ADMIN or CITY_ADMIN)
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = await request.json();
    const { customerId, documents, customDocuments } = body;

    if (!customerId || !Array.isArray(documents)) {
      return NextResponse.json(
        { error: "Invalid parameters. customerId and documents array are required." },
        { status: 450 }
      );
    }

    const updatedChecklist = await assignDocuments({
      customerId,
      documents,
      customDocuments
    });

    return NextResponse.json(updatedChecklist);
  } catch (error: any) {
    console.error("POST /api/documents/assign error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 550 }
    );
  }
}
