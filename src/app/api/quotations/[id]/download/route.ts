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
    console.error("❌ Error downloading quotation DOCX:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download quotation DOCX." },
      { status: 500 },
    );
  }
}
