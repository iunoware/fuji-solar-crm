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
      select: { status: true },
    });

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found." },
        { status: 404 },
      );
    }

    if (quotation.status !== "APPROVED" && quotation.status !== "SENT") {
      let message =
        "This quotation must be approved before the PDF can be downloaded.";
      if (quotation.status === "DRAFT") {
        message =
          "This quotation must be submitted and approved before the PDF can be downloaded.";
      } else if (quotation.status === "PENDING_APPROVAL") {
        message = "Waiting for Super Admin approval.";
      } else if (
        quotation.status === "REJECTED" ||
        quotation.status === "CHANGES_REQUESTED"
      ) {
        message =
          "This quotation was rejected. Create a revision and submit it again.";
      }
      return NextResponse.json({ error: message }, { status: 403 });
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
