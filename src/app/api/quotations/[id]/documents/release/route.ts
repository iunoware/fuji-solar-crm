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
        { error: "No generated document found to release." },
        { status: 400 },
      );
    }

    if (currentDoc.status !== "VERIFIED") {
      return NextResponse.json(
        {
          error:
            "Document must be verified by Super Admin before it can be released to the sales team.",
        },
        { status: 400 },
      );
    }

    const updatedDoc = await prisma.quotationDocument.update({
      where: { id: currentDoc.id },
      data: {
        status: "RELEASED",
        releasedById: user.id,
        releasedAt: new Date(),
      },
    });

    await prisma.quotation.update({
      where: { id },
      data: { documentStatus: "RELEASED" },
    });

    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Release",
        remarks: `Released document version V${currentDoc.version} for team distribution and downloads.`,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        entityType: "QuotationDocument",
        entityId: currentDoc.id,
        action: "UPDATE",
        metadata: { version: currentDoc.version, status: "RELEASED" },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Document version V${currentDoc.version} released successfully for team download.`,
      document: updatedDoc,
    });
  } catch (error: any) {
    console.error("❌ Error releasing document:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to release document." },
      { status: 500 },
    );
  }
}
