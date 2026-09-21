/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PdfService } from "@/lib/pdf/PdfService";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
    );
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

    // PDF Download Permission Enforcement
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

    // 1. Look for existing current PDF document
    const pdfDoc = await prisma.quotationDocument.findFirst({
      where: { quotationId: id, fileFormat: "PDF", isCurrent: true },
      orderBy: { version: "desc" },
    });

    let pdfBuffer: Buffer;
    let fileName: string;

    if (pdfDoc && pdfDoc.filePath) {
      const fullPath = path.join(process.cwd(), "public", pdfDoc.filePath);
      const exists = await fs
        .access(fullPath)
        .then(() => true)
        .catch(() => false);
      if (exists) {
        pdfBuffer = await fs.readFile(fullPath);
        fileName = pdfDoc.fileName;
      } else {
        // Regeneration if file missing on disk
        const pdfService = new PdfService();
        const gen = await pdfService.generateQuotationPdf(id, user.id);
        pdfBuffer = gen.pdfBuffer;
        fileName = gen.fileName;
      }
    } else {
      // Auto-generate if no PDF created yet
      const pdfService = new PdfService();
      const gen = await pdfService.generateQuotationPdf(id, user.id);
      pdfBuffer = gen.pdfBuffer;
      fileName = gen.fileName;
    }

    // 2. Audit & History Logging in Transaction (Tasks 6, 7, 8)
    await prisma.$transaction(async (tx) => {
      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: "Downloaded",
          remarks: `Downloaded PDF proposal document ${fileName}`,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Quotation",
          entityId: id,
          action: "EXPORT",
          metadata: {
            file: fileName,
            format: "PDF",
            quotationNumber: quotation.quotationNumber,
          },
        },
      });
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "X-File-Path": `/uploads/pdfs/${fileName}`,
      },
    });
  } catch (error: any) {
    console.error("❌ Error downloading PDF quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download PDF document." },
      { status: 500 },
    );
  }
}
