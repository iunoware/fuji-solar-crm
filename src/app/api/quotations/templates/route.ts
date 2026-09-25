import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";

// ─── Helpers ────────────────────────────────────────────────────────────────

function dbCategoryToFeCategory(dbCat: string): string {
  const c = String(dbCat || "").trim().toUpperCase();
  if (c.includes("HEATER")) return "Solar Water Heater";
  if (c.includes("PUMP")) return "Solar Water Pump";
  if (c.includes("LIGHT")) return "Solar Street Light";
  return "Solar System";
}

function dbVariantToFeVariant(dbVar: string | null): string {
  if (!dbVar) return "N/A";
  const v = String(dbVar).trim().toUpperCase();
  if (v.includes("OFF")) return "Off Grid";
  if (v.includes("HYBRID")) return "Hybrid";
  return "On Grid";
}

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

function feCustomerTypeToDbCustomerType(customerType: string | null): any {
  if (!customerType) return "RESIDENTIAL";
  const c = String(customerType).trim().toUpperCase();
  if (c.includes("COMMERCIAL")) return "COMMERCIAL";
  return "RESIDENTIAL";
}

// ─── GET /api/quotations/templates ──────────────────────────────────────────

export async function GET(_request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const templates = await prisma.quotationTemplate.findMany({
      include: {
        uploadedBy: { select: { name: true } },
      },
      orderBy: { version: "desc" },
    });

    const formatted = templates.map((t) => ({
      id: t.id,
      name: t.name,
      category: dbCategoryToFeCategory(t.category),
      variant: dbVariantToFeVariant(t.variant),
      dbCategory: t.category,
      dbVariant: t.variant,
      customerType: t.customerType === "COMMERCIAL" ? "Commercial" : "Residential",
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
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const name = formData.get("name") as string | null;
    const category = formData.get("category") as string | null;
    const variant = formData.get("variant") as string | null;
    const customerType = formData.get("customerType") as string | null;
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

    const targetCategory = feCategoryToDbCategory(category || "Solar System");
    const targetVariant = feVariantToDbVariant(variant);
    const targetCustomerType = feCustomerTypeToDbCustomerType(customerType);

    // Check if active template already exists for Category + Variant + CustomerType + ProductModel
    const existingActive = await prisma.quotationTemplate.findFirst({
      where: {
        category: targetCategory,
        variant: targetVariant,
        customerType: targetCustomerType,
        productModel: productModel ? productModel.trim() : null,
        isActive: true,
      },
    });

    const replaceExisting = formData.get("replaceExisting") === "true";

    if (existingActive && !replaceExisting) {
      const typeLabel = targetCustomerType === "COMMERCIAL" ? "Commercial" : "Residential";
      return NextResponse.json(
        {
          requiresConfirmation: true,
          existingTemplateName: existingActive.name,
          message: `A ${typeLabel} template already exists for ${category || targetCategory} (${variant || "Standard"}${productModel ? ` - ${productModel}` : ""}). Would you like to replace it?`,
        },
        { status: 409 }
      );
    }

    // Resolve collision-proof unique name
    const baseTemplateName = (name || file.name.replace(/\.docx$/i, "")).trim();
    let uniqueTemplateName = baseTemplateName;
    let counter = 1;
    while (await prisma.quotationTemplate.findUnique({ where: { name: uniqueTemplateName } })) {
      uniqueTemplateName = `${baseTemplateName} (${counter++})`;
    }

    // Version number
    const latestTemplate = await prisma.quotationTemplate.findFirst({
      orderBy: { version: "desc" },
    });
    const nextVersion = latestTemplate ? latestTemplate.version + 1 : 1;

    // Persist file to disk
    const uploadDir = path.join(process.cwd(), "public", "uploads", "templates");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueFileName = `${Date.now()}-${nextVersion}-${safeFileName}`;
    const filePath = `/uploads/templates/${uniqueFileName}`;
    const absolutePath = path.join(uploadDir, uniqueFileName);
    await fs.writeFile(absolutePath, buffer);

    // Deactivate existing templates for same category+variant+customerType+productModel
    await prisma.quotationTemplate.updateMany({
      where: {
        category: targetCategory,
        variant: targetVariant,
        customerType: targetCustomerType,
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
        customerType: targetCustomerType,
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
      category: dbCategoryToFeCategory(created.category),
      variant: dbVariantToFeVariant(created.variant),
      dbCategory: created.category,
      dbVariant: created.variant,
      customerType: created.customerType === "COMMERCIAL" ? "Commercial" : "Residential",
      productModel: created.productModel,
      version: `v${created.version}`,
      uploadedBy: created.uploadedBy?.name || "System",
      uploadedDate: created.createdAt.toISOString().split("T")[0],
      status: created.isActive ? "Active" : "Inactive",
    };

    return NextResponse.json({ success: true, template: formatted });
  } catch (error: any) {
    console.error("❌ Error uploading template:", error);
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error?.message || "Failed to upload template" },
      { status: 500 }
    );
  }
}
