import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { extractPlaceholdersFromDocx, validatePlaceholders } from "@/lib/docx-engine/parser";
import { promises as fs } from "fs";
import path from "path";

// ─── Helpers ────────────────────────────────────────────────────────────────

function feCategoryToDbCategory(category: string): any {
  const c = String(category || "Solar System").trim().toUpperCase();
  if (c.includes("HEATER")) return "SOLAR_WATER_HEATER";
  if (c.includes("PUMP")) return "SOLAR_WATER_PUMP";
  if (c.includes("LIGHT")) return "SOLAR_STREET_LIGHT";
  return "SOLAR_SYSTEM";
}

function feVariantToDbVariant(variant: string | null): any {
  if (!variant || variant === "N/A" || variant === "none" || variant === "null") return null;
  const v = String(variant).trim().toUpperCase();
  if (v.includes("OFFGRID") || v.includes("OFF")) return "OFFGRID";
  if (v.includes("HYBRID")) return "HYBRID";
  return "ONGRID";
}

// ─── GET /api/quotations/templates ──────────────────────────────────────────

export async function GET(_request: Request) {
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
      name: t.name,
      category: t.category,
      variant: t.variant,
      productModel: t.productModel || null,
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

// ─── POST /api/quotations/templates ─────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN");
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const name = formData.get("name") as string | null;
    const category = formData.get("category") as string | null;
    const variant = formData.get("variant") as string | null;
    const productModel = formData.get("productModel") as string | null;

    if (!file) {
      return NextResponse.json({ error: "Template file is required." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== ".docx") {
      return NextResponse.json(
        { error: "Invalid file type. Only DOCX files are supported." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Validate placeholders
    let validation = null;
    try {
      const { tags, rawOccurrences } = extractPlaceholdersFromDocx(buffer);
      validation = validatePlaceholders(tags, rawOccurrences);
    } catch (_parseError) {
      return NextResponse.json(
        { error: "Failed to parse DOCX file. Ensure the template is a valid Word document." },
        { status: 400 }
      );
    }

    const targetCategory = feCategoryToDbCategory(category || "Solar System");
    const targetVariant = feVariantToDbVariant(variant);

    // Check if active template already exists for Category + Variant + ProductModel
    const existingActive = await prisma.quotationTemplate.findFirst({
      where: {
        category: targetCategory,
        variant: targetVariant,
        productModel: productModel ? productModel.trim() : null,
        isActive: true,
      },
    });

    const replaceExisting = formData.get("replaceExisting") === "true";

    if (existingActive && !replaceExisting) {
      return NextResponse.json(
        {
          requiresConfirmation: true,
          existingTemplateName: existingActive.name,
          message: `A template already exists for ${category || targetCategory} (${variant || "Standard"}${productModel ? ` - ${productModel}` : ""}). Would you like to replace it?`,
        },
        { status: 409 }
      );
    }

    // Resolve unique name
    const templateName = (name || file.name.replace(/\.docx$/i, "")).trim();
    const existing = await prisma.quotationTemplate.findUnique({
      where: { name: templateName },
    });
    const uniqueTemplateName = existing
      ? `${templateName} - ${new Date().toLocaleDateString("en-US")}`
      : templateName;

    // Version number
    const latestTemplate = await prisma.quotationTemplate.findFirst({
      orderBy: { version: "desc" },
    });
    const nextVersion = latestTemplate ? latestTemplate.version + 1 : 1;

    // Persist file to disk
    const uploadDir = path.join(process.cwd(), "public", "uploads", "templates");
    await fs.mkdir(uploadDir, { recursive: true });

    const uniqueFileName = `${nextVersion}-${file.name}`;
    const filePath = `/uploads/templates/${uniqueFileName}`;
    const absolutePath = path.join(uploadDir, uniqueFileName);
    await fs.writeFile(absolutePath, buffer);

    // Deactivate existing templates for same category+variant+productModel
    await prisma.quotationTemplate.updateMany({
      where: {
        category: targetCategory,
        variant: targetVariant,
        productModel: productModel ? productModel.trim() : null,
      },
      data: { isActive: false },
    });

    // Create DB record
    const created = await prisma.quotationTemplate.create({
      data: {
        name: uniqueTemplateName,
        category: targetCategory,
        variant: targetVariant,
        productModel: productModel ? productModel.trim() : null,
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
      name: created.name,
      category: created.category,
      variant: created.variant,
      productModel: created.productModel,
      version: `v${created.version}`,
      uploadedBy: created.uploadedBy?.name || "System",
      uploadedDate: created.createdAt.toISOString().split("T")[0],
      status: created.isActive ? "Active" : "Inactive",
      validation,
    };

    return NextResponse.json({ success: true, template: formatted, validation });
  } catch (error: any) {
    console.error("❌ Error uploading template:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to upload template" },
      { status: 500 }
    );
  }
}
