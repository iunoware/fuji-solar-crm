/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER");
    const { id } = await props.params;

    const currentDoc = await prisma.quotationDocument.findFirst({
      where: { quotationId: id, isCurrent: true },
    });

    if (!currentDoc) {
      return NextResponse.json(
        { error: "No active document version found to archive." },
        { status: 400 },
      );
    }

    const updatedDoc = await prisma.quotationDocument.update({
      where: { id: currentDoc.id },
      data: {
        status: "ARCHIVED",
        isCurrent: false,
        archivedById: user.id,
        archivedAt: new Date(),
      },
    });

    await prisma.quotation.update({
      where: { id },
      data: { documentStatus: "ARCHIVED" },
    });

    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Archive",
        remarks: `Archived document version V${currentDoc.version}. File retained for audit history.`,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        entityType: "QuotationDocument",
        entityId: currentDoc.id,
        action: "DELETE",
        metadata: { version: currentDoc.version },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Document version V${currentDoc.version} archived successfully.`,
      document: updatedDoc,
    });
  } catch (error: any) {
    console.error("❌ Error archiving document:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to archive document." },
      { status: 500 },
    );
  }
}
