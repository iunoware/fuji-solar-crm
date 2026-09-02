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
        {
          error:
            "No generated document found to verify. Generate a DOCX document first.",
        },
        { status: 400 },
      );
    }

    if (currentDoc.status === "VERIFIED" || currentDoc.status === "RELEASED") {
      return NextResponse.json(
        {
          error: `Document version V${currentDoc.version} is already verified.`,
        },
        { status: 400 },
      );
    }

    const updatedDoc = await prisma.quotationDocument.update({
      where: { id: currentDoc.id },
      data: {
        status: "VERIFIED",
        isLocked: true,
        verifiedById: user.id,
        verifiedAt: new Date(),
      },
    });

    await prisma.quotation.update({
      where: { id },
      data: { documentStatus: "VERIFIED" },
    });

    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Verification",
        remarks: `Verified document version V${currentDoc.version}. Document locked against accidental edits.`,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        entityType: "QuotationDocument",
        entityId: currentDoc.id,
        action: "UPDATE",
        metadata: { version: currentDoc.version, status: "VERIFIED" },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Document version V${currentDoc.version} successfully verified and locked.`,
      document: updatedDoc,
    });
  } catch (error: any) {
    console.error("❌ Error verifying document:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to verify document." },
      { status: 500 },
    );
  }
}
