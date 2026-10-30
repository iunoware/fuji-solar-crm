import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import fs, { promises as fsPromises } from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const template = await prisma.quotationTemplate.findUnique({
      where: { id },
      include: {
        uploadedBy: { select: { name: true } },
      },
    });

    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, template });
  } catch (error: any) {
    const isAuth = error?.message === "UNAUTHORIZED";
    const isForbidden = error?.message === "FORBIDDEN";
    return NextResponse.json(
      { error: error?.message || "Failed to fetch template" },
      { status: isAuth ? 401 : isForbidden ? 403 : 500 }
    );
  }
}

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    if (!id) {
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    const template = await prisma.quotationTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return NextResponse.json({ error: "Template file not found" }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== ".docx") {
      return NextResponse.json({ error: "Only DOCX files allowed" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (template.filePath) {
      try {
        const cleanPath = template.filePath.startsWith("/")
          ? template.filePath.slice(1)
          : template.filePath;
        const oldPath = cleanPath.startsWith("public/")
          ? path.join(process.cwd(), cleanPath)
          : path.join(process.cwd(), "public", cleanPath);
        if (fs.existsSync(oldPath)) {
          await fsPromises.unlink(oldPath);
        }
      } catch (fileErr) {
        console.warn("Could not delete old file from disk:", fileErr);
      }
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "templates");
    await fsPromises.mkdir(uploadDir, { recursive: true });

    const nextVersion = template.version + 1;
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9_\-\.]/g, "_");
    const uniqueFileName = `${Date.now()}-${nextVersion}-${sanitizedFileName}`;
    const newFilePath = `/uploads/templates/${uniqueFileName}`;
    const absolutePath = path.join(uploadDir, uniqueFileName);

    await fsPromises.writeFile(absolutePath, buffer);

    const updated = await prisma.quotationTemplate.update({
      where: { id },
      data: {
        fileName: file.name,
        filePath: newFilePath,
        version: nextVersion,
        updatedAt: new Date(),
      },
      include: {
        uploadedBy: { select: { name: true } },
      },
    });

    const formatted = {
      id: updated.id,
      name: updated.name,
      category: updated.category,
      variant: updated.variant,
      productModel: updated.productModel || null,
      version: `v${updated.version}`,
      uploadedBy: updated.uploadedBy?.name || "System",
      uploadedDate: updated.createdAt.toISOString().split("T")[0],
      lastUpdated: updated.updatedAt.toISOString().split("T")[0],
      status: updated.isActive ? "Active" : "Inactive",
      filePath: updated.filePath,
    };

    return NextResponse.json({
      success: true,
      message: "Template file replaced successfully.",
      template: formatted,
    });
  } catch (error: any) {
    console.error("❌ Error replacing template file via PUT:", error);
    const isAuth = error?.message === "UNAUTHORIZED";
    const isForbidden = error?.message === "FORBIDDEN";
    return NextResponse.json(
      { error: error?.message || "Failed to replace template file" },
      { status: isAuth ? 401 : isForbidden ? 403 : 500 }
    );
  }
}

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
        await fsPromises.unlink(fullPath);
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
    const isAuth = error?.message === "UNAUTHORIZED";
    const isForbidden = error?.message === "FORBIDDEN";
    return NextResponse.json(
      { error: error?.message || "Failed to delete template" },
      { status: isAuth ? 401 : isForbidden ? 403 : 500 }
    );
  }
}
