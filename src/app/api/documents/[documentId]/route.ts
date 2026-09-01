import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { updateCustomerDocument } from "@/lib/documents/updateCustomerDocument";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ documentId: string }> }
) {
  try {
    const { documentId } = await params;
    console.log(`[PATCH API] Incoming PATCH Request - Param documentId: "${documentId}"`);

    // Require role (SUPER_ADMIN or CITY_ADMIN)
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    if (!documentId) {
      console.error("[PATCH API] Error: Missing documentId parameter");
      return NextResponse.json({ error: "documentId is required" }, { status: 400 });
    }

    const body = await request.json();
    console.log("[PATCH API] Request Body:", JSON.stringify(body));
    const { documentValue, remarks } = body;

    if (documentValue === undefined) {
      console.error("[PATCH API] Error: Missing documentValue in body");
      return NextResponse.json(
        { error: "documentValue is required for update" },
        { status: 400 }
      );
    }

    console.log(`[PATCH API] Calling updateCustomerDocument service for documentId: ${documentId}`);
    const updatedChecklist = await updateCustomerDocument({
      documentId,
      documentValue,
      remarks
    });

    console.log("[PATCH API] Success - Returning updated customer checklist");
    return NextResponse.json(updatedChecklist);
  } catch (error: any) {
    console.error("[PATCH API] Caught Exception:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
