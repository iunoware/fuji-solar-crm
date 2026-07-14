import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
    }

    if (quotation.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Quotation must be approved before download." },
        { status: 400 }
      );
    }

    const activeTemplate = await prisma.quotationTemplate.findFirst({
      where: { isActive: true },
    });

    if (!activeTemplate) {
      return NextResponse.json(
        { error: "No active quotation template found. Please contact Super Admin to upload one." },
        { status: 400 }
      );
    }

    // Log the "Downloaded" action to history
    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Downloaded",
        remarks: `Initiated download for version ${quotation.version} using template version v${activeTemplate.version}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: "PDF Generation Coming Soon",
    });
  } catch (error: any) {
    console.error("❌ Error in download placeholder:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process download request" },
      { status: 500 }
    );
  }
}
