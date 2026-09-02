import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const template = await prisma.quotationTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    // Try deleting file from disk if it exists
    if (template.filePath) {
      try {
        const fullPath = path.join(process.cwd(), "public", template.filePath);
        await fs.unlink(fullPath);
      } catch (fileErr) {
        console.warn("Could not delete file from disk:", fileErr);
      }
    }

    await prisma.quotationTemplate.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: `Template ${template.name} deleted successfully.`,
    });
  } catch (error: any) {
    console.error("❌ Error deleting template:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete template" },
      { status: 500 }
    );
  }
}
