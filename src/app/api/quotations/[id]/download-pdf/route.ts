/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PdfService } from "@/lib/pdf/PdfService";
import { generateReadablePdfFilename } from "@/lib/pdf/pdf-filename";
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
      "SITE_ASSESSOR",
    );
    const { id } = await props.params;

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      // include: { customer: true },
      include: {
        customer: true,
        solarSystemQuotation: true,
        waterPumpQuotation: true,
        waterHeaterQuotation: true,
        streetLightQuotation: true,
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found." },
        { status: 404 },
      );
    }

    // Role-based permissions enforcement:
    // Any authorized user (City Admin, Site Engineer, etc.) can download APPROVED quotations.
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

    // const readableFileName = generateReadablePdfFilename(
    //   quotation.category,
    //   quotation.variant,
    //   quotation.customerName || quotation.customer?.name,
    // );
    // const sol: any = quotation.solarSystemQuotation;

    // const readableFileName = generateReadablePdfFilename(
    //   quotation.category,
    //   quotation.variant,
    //   quotation.customerName || quotation.customer?.name,
    //   sol?.systemCapacity || sol?.systemSize,
    // );
    const q: any = quotation;

    const kw = parseFloat(
      q.solarSystemQuotation?.systemCapacity ||
        q.solarSystemQuotation?.systemSize,
    );
    const hp = parseFloat(q.waterPumpQuotation?.pumpCapacity);
    const lpd = parseFloat(q.waterHeaterQuotation?.capacityLpd);
    const watt = parseFloat(q.streetLightQuotation?.wattage);

    let size = "";
    if (kw) size = `${kw}kw`;
    else if (hp) size = `${hp}hp`;
    else if (lpd) size = `${lpd}lpd`;
    else if (watt) size = `${watt}w`;

    const readableFileName = generateReadablePdfFilename(
      quotation.category,
      quotation.variant,
      quotation.customerName || quotation.customer?.name,
      size,
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${readableFileName}"`,
        "X-File-Path": `/uploads/pdfs/${fileName}`,
      },
    });
  } catch (error: any) {
    console.error(" Error downloading PDF quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download PDF document." },
      { status: 500 },
    );
  }
}
