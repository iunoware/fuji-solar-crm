/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";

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

    const { searchParams } = new URL(request.url);
    const versionId = searchParams.get("versionId");

    // Fetch specified version or current active version
    let docRecord = null;
    if (versionId) {
      docRecord = await prisma.quotationDocument.findFirst({
        where: { id: versionId, quotationId: id },
      });
    } else {
      docRecord = await prisma.quotationDocument.findFirst({
        where: { quotationId: id, isCurrent: true },
      });
    }

    if (!docRecord) {
      // Fallback: check if file exists directly under uploads
      const quotation = await prisma.quotation.findUnique({
        where: { id },
        select: { quotationNumber: true, customer: { select: { name: true } } },
      });

      if (!quotation) {
        return NextResponse.json(
          { error: "Quotation not found." },
          { status: 404 },
        );
      }

      // If document not generated yet
      return NextResponse.json(
        { error: "No generated document is available for this quotation yet." },
        { status: 404 },
      );
    }

    // Phase 5 Permission Guard: Non-Super Admins can only download RELEASED documents
    if (
      String(user.role) !== "SUPER_ADMIN" ||
      (String(user.role) !== "MANAGER" && docRecord.status !== "RELEASED")
    ) {
      return NextResponse.json(
        {
          error:
            "Access Denied: This document is under review and must be verified and released by Super Admin before downloading.",
        },
        { status: 403 },
      );
    }

    let absolutePath = path.join(process.cwd(), "public", docRecord.filePath);
    let fileExists = await fs
      .access(absolutePath)
      .then(() => true)
      .catch(() => false);

    if (!fileExists) {
      const { generateQuotationDocx } = await import("@/lib/docx-engine/merge");
      const genResult = await generateQuotationDocx(
        id,
        docRecord.templateId || undefined,
        user.id,
      );
      absolutePath = genResult.outputPath;
      fileExists = await fs
        .access(absolutePath)
        .then(() => true)
        .catch(() => false);
    }

    if (!fileExists) {
      return NextResponse.json(
        {
          error: `The document file '${docRecord.fileName}' was not found on the server.`,
        },
        { status: 404 },
      );
    }

    // Record Download in Audit Trail
    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Download",
        remarks: `Downloaded document version V${docRecord.version} (${docRecord.fileName}).`,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        entityType: "QuotationDocument",
        entityId: docRecord.id,
        action: "EXPORT",
        metadata: { version: docRecord.version, fileName: docRecord.fileName },
      },
    });

    const fileBuffer = await fs.readFile(absolutePath);

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${docRecord.fileName}"`,
        "X-Document-Version": `V${docRecord.version}`,
        "X-Document-Status": docRecord.status,
      },
    });
  } catch (error: any) {
    console.error("❌ Error downloading quotation document:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download document." },
      { status: 500 },
    );
  }
}
