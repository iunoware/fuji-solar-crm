/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { generateQuotationDocx } from "@/lib/docx-engine/merge";
import { promises as fs } from "fs";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    // Super Admins and City Admins may generate documents
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    // Read optional explicit templateId from request body
    let templateId: string | undefined;
    try {
      const body = await request.json();
      templateId = body?.templateId || undefined;
    } catch {
      // No body or non-JSON body — use automatic template resolution
    }

    // 1. Run the DOCX merge engine (explicit template takes priority)
    const result = await generateQuotationDocx(id, templateId, user.id);

    // 2. Log "Template Selected" activity if explicit templateId was passed
    if (templateId) {
      await prisma.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: "Template Selected",
          remarks: `Manually selected template "${result.templateName}" for document generation.`,
        },
      });
    }

    // 3. Log "DOCX Generated" or "Regeneration" in approval history (visible in timeline)
    const isRegen = result.version > 1;
    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: isRegen ? "Regeneration" : "DOCX Generated",
        remarks: isRegen
          ? `Regenerated DOCX document version V${result.version} using template "${result.templateName}".`
          : `Generated DOCX document version V${result.version} using template "${result.templateName}".`,
      },
    });

    // 4. Log in ActivityLog for audit trail
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        entityType: "Quotation",
        entityId: id,
        action: "EXPORT",
        metadata: {
          file: result.fileName,
          format: "DOCX",
          templateName: result.templateName,
          templateId: templateId ?? "auto",
        },
      },
    });

    // 5. Stream binary DOCX file back to client
    const fileBuffer = await fs.readFile(result.outputPath);
    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${result.fileName}"`,
        "X-File-Path": result.filePath,
        "X-Template-Name": result.templateName,
      },
    });
  } catch (error: any) {
    console.error("❌ Error generating DOCX quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate DOCX document." },
      { status: 500 },
    );
  }
}
