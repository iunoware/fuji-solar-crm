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

    // Role-based permissions enforcement
    if (user.role === "CITY_ADMIN") {
      if (quotation.status !== "APPROVED") {
        return NextResponse.json(
          { error: "City Admin can only download approved quotations." },
          { status: 403 },
        );
      }

      const isCreator = quotation.createdById === user.id;
      const isCityMatch = user.cityId ? quotation.customer?.cityId === user.cityId : true;
      if (!isCreator && !isCityMatch) {
        return NextResponse.json(
          { error: "Access denied. You are not authorized to download this quotation." },
          { status: 403 },
        );
      }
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
