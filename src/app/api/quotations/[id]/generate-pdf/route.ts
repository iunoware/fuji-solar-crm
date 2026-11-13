/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PdfService } from "@/lib/pdf/PdfService";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: { customer: true },
    });

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found." },
        { status: 404 },
      );
    }

    // Role-based permissions enforcement:
    // Any authorized user can generate/download APPROVED quotations.
    // Non-approved quotations can only be downloaded by Super Admin and Manager.
    const isSuper = user.role === "SUPER_ADMIN" || user.role === "MANAGER";
    const isApprovedOrSent =
      quotation.status === "APPROVED" || quotation.status === "SENT";

    if (!isSuper && !isApprovedOrSent) {
      return NextResponse.json(
        { error: "Only approved quotations can be downloaded." },
        { status: 403 },
      );
    }

    const pdfService = new PdfService();
    const result = await pdfService.generateQuotationPdf(id, user.id);

    return new NextResponse(new Uint8Array(result.pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${result.fileName}"`,
        "X-File-Path": result.storage.relativePath,
        "X-Document-Id": result.metadata.documentId,
      },
    });
  } catch (error: any) {
    console.error("❌ Error generating PDF quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate PDF document." },
      { status: 500 },
    );
  }
}
