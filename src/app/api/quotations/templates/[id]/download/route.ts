import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    console.log("Template ID:", id);

    if (!id) {
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    const template = await prisma.quotationTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      console.log("File Path from DB: Not found in DB");
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    const filePath = template.filePath;
    console.log("File Path from DB:", filePath);

    if (!filePath) {
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    // Resolve physical storage path on disk using absolute path
    const relativePath = filePath.startsWith("/") ? filePath.slice(1) : filePath;
    const fullPath = relativePath.startsWith("public/")
      ? path.join(process.cwd(), relativePath)
      : path.join(process.cwd(), "public", relativePath);

    console.log("Resolved Path:", fullPath);

    if (!fs.existsSync(fullPath)) {
      console.warn("❌ File does not exist on disk at resolved path:", fullPath);
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    const fileBuffer = await fs.promises.readFile(fullPath);
    const downloadFileName = template.fileName || `${template.name}.docx`;
    const sanitizedFilename = downloadFileName.endsWith(".docx")
      ? downloadFileName
      : `${downloadFileName}.docx`;

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(sanitizedFilename)}"`,
      },
    });
  } catch (error: any) {
    console.error("❌ Error downloading template:", error);
    if (error?.status === 404 || error?.message?.includes("not found")) {
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: error?.message || "Failed to download template" },
      { status: 500 }
    );
  }
}
