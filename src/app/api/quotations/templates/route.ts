import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    const templates = await prisma.quotationTemplate.findMany({
      include: {
        uploadedBy: { select: { name: true } },
      },
      orderBy: { version: "desc" },
    });

    const formatted = templates.map((t) => ({
      id: t.id,
      name: t.fileName,
      version: `v${t.version}`,
      uploadedBy: t.uploadedBy?.name || "System",
      uploadedDate: t.createdAt.toISOString().split("T")[0],
      status: t.isActive ? "Active" : "Inactive",
      filePath: t.filePath,
    }));

    return NextResponse.json({ templates: formatted });
  } catch (error: any) {
    console.error("❌ Error fetching templates:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN");
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Template file is required." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== ".docx") {
      return NextResponse.json(
        { error: "Invalid file type. Only DOCX layouts are supported." },
        { status: 400 }
      );
    }

    const latestTemplate = await prisma.quotationTemplate.findFirst({
      orderBy: { version: "desc" },
    });
    const nextVersion = latestTemplate ? latestTemplate.version + 1 : 1;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "templates");
    await fs.mkdir(uploadDir, { recursive: true });

    const uniqueName = `${nextVersion}-${file.name}`;
    const filePath = `/uploads/templates/${uniqueName}`;
    const absolutePath = path.join(uploadDir, uniqueName);
    await fs.writeFile(absolutePath, buffer);

    // Deactivate previous active templates
    await prisma.quotationTemplate.updateMany({
      data: { isActive: false },
    });

    const created = await prisma.quotationTemplate.create({
      data: {
        fileName: file.name,
        filePath,
        version: nextVersion,
        isActive: true,
        uploadedById: user.id,
      },
      include: {
        uploadedBy: { select: { name: true } },
      },
    });

    const formatted = {
      id: created.id,
      name: created.fileName,
      version: `v${created.version}`,
      uploadedBy: created.uploadedBy?.name || "System",
      uploadedDate: created.createdAt.toISOString().split("T")[0],
      status: created.isActive ? "Active" : "Inactive",
    };

    return NextResponse.json({ success: true, template: formatted });
  } catch (error: any) {
    console.error("❌ Error uploading template:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to upload template" },
      { status: 500 }
    );
  }
}
