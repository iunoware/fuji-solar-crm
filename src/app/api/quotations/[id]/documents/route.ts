/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    const quotation = await prisma.quotation.findUnique({
      where: { id },
      select: { id: true, quotationNumber: true, documentStatus: true },
    });

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found." },
        { status: 404 },
      );
    }

    const documents = await prisma.quotationDocument.findMany({
      where: { quotationId: id },
      include: {
        generatedBy: { select: { name: true, role: true } },
        verifiedBy: { select: { name: true } },
        releasedBy: { select: { name: true } },
      },
      orderBy: { version: "desc" },
    });

    const currentDoc =
      documents.find((d) => d.isCurrent) || documents[0] || null;

    return NextResponse.json({
      quotationId: id,
      documentStatus: quotation.documentStatus,
      currentDocument: currentDoc
        ? {
            id: currentDoc.id,
            version: `V${currentDoc.version}`,
            versionNumber: currentDoc.version,
            fileName: currentDoc.fileName,
            filePath: currentDoc.filePath,
            status: currentDoc.status,
            isLocked: currentDoc.isLocked,
            templateName: currentDoc.templateName || "Standard Layout",
            generatedBy: currentDoc.generatedBy?.name || "System",
            generatedAt: currentDoc.createdAt.toISOString().split("T")[0],
            verifiedBy: currentDoc.verifiedBy?.name,
            releasedBy: currentDoc.releasedBy?.name,
          }
        : null,
      history: documents.map((d) => ({
        id: d.id,
        version: `V${d.version}`,
        versionNumber: d.version,
        fileName: d.fileName,
        filePath: d.filePath,
        status: d.status,
        isCurrent: d.isCurrent,
        isLocked: d.isLocked,
        templateName: d.templateName || "Standard Layout",
        generatedBy: d.generatedBy?.name || "System",
        generatedAt: d.createdAt.toISOString().split("T")[0],
      })),
    });
  } catch (error: any) {
    console.error("❌ Error fetching quotation documents:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch document history." },
      { status: 500 },
    );
  }
}
