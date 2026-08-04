import { prisma } from "@/db/prisma";
import { generateQuotationDocx } from "@/lib/docx-engine/merge";
import { validateDocxBuffer } from "@/lib/docx-engine/validator";
import { PdfMetadata, PdfConversionOptions } from "./PdfMetadata";
import { PdfStorage, StorageLocation } from "./PdfStorage";
import { promises as fs } from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export interface IPdfService {
  generateQuotationPdf(
    quotationId: string,
    userId: string,
    options?: PdfConversionOptions
  ): Promise<{
    success: boolean;
    storage: StorageLocation;
    metadata: PdfMetadata;
    pdfBuffer: Buffer;
    fileName: string;
  }>;
  
  isPdfEngineAvailable(): Promise<boolean>;
}

export class PdfService implements IPdfService {
  public async isPdfEngineAvailable(): Promise<boolean> {
    return true;
  }

  public async generateQuotationPdf(
    quotationId: string,
    userId: string,
    _options?: PdfConversionOptions
  ): Promise<{
    success: boolean;
    storage: StorageLocation;
    metadata: PdfMetadata;
    pdfBuffer: Buffer;
    fileName: string;
  }> {
    // 1. Load quotation & verify customer
    const quotation = await prisma.quotation.findFirst({
      where: { id: quotationId, deletedAt: null },
      include: {
        customer: true,
        createdBy: { select: { name: true, role: true } },
        template: true,
      },
    });

    if (!quotation) {
      throw new Error("Quotation not found.");
    }

    const customer = quotation.customer;
    if (!customer) {
      throw new Error("Customer associated with quotation not found.");
    }

    const userObj = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, role: true },
    });

    // 2. Generate merged DOCX document using stored quotation template (Docxtemplater)
    const docxResult = await generateQuotationDocx(quotationId, quotation.templateId || undefined, userId);
    const absoluteDocxPath = path.join(process.cwd(), "public", docxResult.filePath);

    // ── STEP 7: PRE-CONVERSION DOCX HEALTH GUARD ───────────────────────────
    const docxFileBuf = await fs.readFile(absoluteDocxPath);
    const healthCheck = validateDocxBuffer(docxFileBuf);
    if (!healthCheck.isValid) {
      console.error("❌ Pre-Conversion DOCX Health Check Failed:", healthCheck.xmlErrorDetails);
      throw new Error(
        `PDF conversion aborted: Generated DOCX document is invalid or corrupted. (${healthCheck.xmlErrorDetails})`
      );
    }
    console.log("✓ Pre-Conversion DOCX Health Check Passed: Document XML is valid.");

    // 3. Determine document version number for PDF
    const existingDocs = await prisma.quotationDocument.findMany({
      where: { quotationId, fileFormat: "PDF" },
      orderBy: { version: "desc" },
    });
    const nextVersion = (existingDocs[0]?.version || 0) + 1;
    const storage = PdfStorage.getPdfLocation(quotation.quotationNumber, nextVersion);

    // Ensure output PDF directory exists
    await fs.mkdir(PdfStorage.getBaseDir(), { recursive: true });

    // 4. Convert merged DOCX directly to PDF using Word COM PowerShell Script
    const scriptPath = path.join(process.cwd(), "src", "lib", "docx-engine", "convertDocxToPdf.ps1");

    try {
      await execFileAsync("powershell", [
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        scriptPath,
        "-docxPath",
        absoluteDocxPath,
        "-pdfPath",
        storage.absolutePath,
      ]);
    } catch (err: any) {
      console.error("❌ Word COM PDF conversion error:", err);
      throw new Error(`Failed to convert generated DOCX template to PDF: ${err?.message || err}`);
    }

    // 5. Read generated PDF buffer from disk
    const pdfBuffer = await fs.readFile(storage.absolutePath);

    // 6. Execute Database Transaction for Consistency
    const docRecord = await prisma.$transaction(async (tx) => {
      await tx.quotationDocument.updateMany({
        where: { quotationId, fileFormat: "PDF" },
        data: { isCurrent: false },
      });

      const newDoc = await tx.quotationDocument.create({
        data: {
          quotationId,
          version: nextVersion,
          fileFormat: "PDF",
          fileName: path.basename(storage.absolutePath),
          filePath: storage.relativePath,
          status: "VERIFIED",
          isCurrent: true,
          isLocked: false,
          generatedById: userId,
        },
      });

      await tx.quotation.update({
        where: { id: quotationId },
        data: {
          documentStatus: "VERIFIED",
          pdfUrl: storage.relativePath,
          pdfGeneratedAt: new Date(),
          generatedById: userId,
        },
      });

      await tx.quotationApprovalHistory.create({
        data: {
          quotationId,
          performedById: userId,
          action: "PDF Generated",
          remarks: `Generated PDF proposal from stored DOCX template (V${nextVersion})`,
        },
      });

      await tx.activityLog.create({
        data: {
          userId,
          entityType: "Quotation",
          entityId: quotationId,
          action: "EXPORT",
          metadata: {
            file: path.basename(storage.absolutePath),
            format: "PDF",
            version: nextVersion,
            quotationNumber: quotation.quotationNumber,
            templateId: quotation.templateId,
          },
        },
      });

      return newDoc;
    });

    const metadata: PdfMetadata = {
      documentId: docRecord.id,
      quotationId,
      quotationNumber: quotation.quotationNumber,
      customerName: customer.name,
      version: nextVersion,
      fileSizeBytes: pdfBuffer.length,
      generatedAt: new Date(),
      generatedBy: userObj?.name || "System",
      engine: "DOCX_CONVERTER",
    };

    return {
      success: true,
      storage,
      metadata,
      pdfBuffer,
      fileName: path.basename(storage.absolutePath),
    };
  }
}
