/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { generateQuotationDocx } from "@/lib/docx-engine/merge";
import { promises as fs } from "fs";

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
      include: {
        customer: true,
        createdBy: { select: { role: true } },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found." },
        { status: 404 },
      );
    }

    const isSuper = user.role === "SUPER_ADMIN" || user.role === "MANAGER";
    const isApprovedOrSent =
      quotation.status === "APPROVED" || quotation.status === "SENT";

    if (!isSuper && !isApprovedOrSent) {
      return NextResponse.json(
        { error: "Only approved quotations can be downloaded." },
        { status: 403 },
      );
    }

    // Run DOCX generation engine using central placeholder registry & relational model data
    const result = await generateQuotationDocx(id, undefined, user.id);

    // Stream binary DOCX file back to client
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
    console.error("Error downloading quotation DOCX:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download quotation DOCX." },
      { status: 500 },
    );
  }
}
