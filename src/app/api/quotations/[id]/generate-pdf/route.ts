import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { PdfService } from "@/lib/pdf/PdfService";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const { id } = await props.params;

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
      { status: 500 }
    );
  }
}
