import { prisma } from "@/db/prisma";
import { dbStatusToFeStatus } from "@/lib/quotation-utils";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { promises as fs } from "fs";
import path from "path";

/**
 * Helper to convert camelCase keys to snake_case
 */
function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Loads quotation details and merges them with the template to write a DOCX file.
 * @param quotationId  The quotation to generate a document for.
 * @param templateId   Optional: explicitly selected template ID. When omitted, falls back to
 *                     automatic category/variant matching then any active template.
 */
export async function generateQuotationDocx(
  quotationId: string,
  templateId?: string,
  userId?: string
): Promise<{
  success: boolean;
  filePath: string;
  fileName: string;
  outputPath: string;
  templateName: string;
  version: number;
  documentId?: string;
}> {
  // 1. Fetch Quotation with all needed relations
  const quotation = await prisma.quotation.findFirst({
    where: { id: quotationId, deletedAt: null },
    include: {
      createdBy: { select: { name: true, role: true } },
      customer: {
        select: {
          name: true,
          phone: true,
          email: true,
          address: true,
          city: { select: { name: true } },
        },
      },
      template: true,
    },
  });

  if (!quotation) {
    throw new Error("Quotation not found.");
  }

  // 2. Resolve Template — explicit ID takes priority
  let template = null;

  if (templateId) {
    template = await prisma.quotationTemplate.findUnique({
      where: { id: templateId },
    });
    if (!template) {
      throw new Error("The selected template could not be found. It may have been deleted.");
    }
    if (!template.isActive) {
      throw new Error(`Template "${template.name}" is no longer active and cannot be used for generation.`);
    }
  } else {
    // Auto-resolve: linked template → category+variant match → any active
    template = quotation.template;
    if (!template) {
      template = await prisma.quotationTemplate.findFirst({
        where: {
          category: quotation.category,
          variant: quotation.variant ?? undefined,
          isActive: true,
        },
      });
    }
    if (!template) {
      template = await prisma.quotationTemplate.findFirst({
        where: { isActive: true },
      });
    }
  }

  if (!template) {
    throw new Error("No active quotation templates found. Please upload a template in the Template Management section.");
  }

  const templatePath = path.join(process.cwd(), "public", template.filePath);
  const templateExists = await fs.access(templatePath).then(() => true).catch(() => false);
  if (!templateExists) {
    throw new Error(`The template file '${template.fileName}' could not be located on the server disk.`);
  }

  // 3. Compile Placeholder Data from real DB fields
  const quotationDate = quotation.issuedAt
    ? quotation.issuedAt.toISOString().split("T")[0]
    : quotation.createdAt.toISOString().split("T")[0];

  // Pull technical fields from formData (JSON)
  const fd = (quotation.formData as Record<string, any>) ?? {};

  const data: Record<string, string | number> = {
    // ── Customer ──────────────────────────────────────────────
    customer_name:    quotation.customer?.name    ?? "",
    customer_phone:   quotation.customer?.phone   ?? "",
    customer_address: quotation.customer?.address ?? "",
    customer_city:    (quotation.customer?.city as any)?.name ?? "",

    // ── Quotation ──────────────────────────────────────────────
    quotation_number: quotation.quotationNumber ?? "",
    quotation_date:   quotationDate,
    validity:         fd.validityDays ? `${fd.validityDays} Days` : "",
    version:          quotation.version.toString(),
    status:           dbStatusToFeStatus(quotation.status),
    created_by:       quotation.createdBy?.name ?? "System",
    notes:            quotation.notes ?? "",
    internal_remarks: quotation.internalRemarks ?? "",

    // ── Commercial ─────────────────────────────────────────────
    amount:        quotation.amount     ? Number(quotation.amount).toString()     : "0",
    discount:      quotation.discount   ? Number(quotation.discount).toString()   : "0",
    gst:           quotation.gst        ? Number(quotation.gst).toString()        : "0",
    final_amount:  quotation.finalAmount? Number(quotation.finalAmount).toString(): "0",
    rate_per_kw:   fd.ratePerKw         ? String(fd.ratePerKw)                   : "0",
    payment_terms: fd.paymentTerms      ?? "",

    // ── Technical (from formData JSON) ─────────────────────────
    system_kw:        fd.systemKw        ?? "",
    project_type:     fd.projectType     ?? "",
    subsidy_scheme:   fd.subsidyScheme   ?? "",
    panel_brand:      fd.panelBrand      ?? "",
    panel_wattage:    fd.panelWattage    ? String(fd.panelWattage)   : "",
    panel_quantity:   fd.panelQuantity   ? String(fd.panelQuantity)  : "",
    inverter_brand:   fd.inverterBrand   ?? "",
    inverter_model:   fd.inverterModel   ?? "",
    structure_type:   fd.structureType   ?? "",
    battery:          fd.batteryIncluded ? "Yes" : "No",
    annual_generation:fd.annualGeneration? String(fd.annualGeneration): "",
    monthly_savings:  fd.monthlySavings  ? String(fd.monthlySavings) : "",
    payback_period:   fd.paybackPeriod   ? String(fd.paybackPeriod)  : "",
    plant_life:       fd.plantLifeYears  ? String(fd.plantLifeYears) : "",

    // ── Company Info ───────────────────────────────────────────
    company_name:    "Fuji Solar",
    company_phone:   "+91 98765 43210",
    company_email:   "info@fujisolar.com",
    company_address: "Chennai, Tamil Nadu, India",
  };

  // 4. Merge all remaining formData keys as snake_case placeholders
  Object.keys(fd).forEach((key) => {
    const value = fd[key];
    if (value !== undefined && value !== null) {
      const snakeKey = camelToSnake(key);
      if (!(snakeKey in data)) {
        data[snakeKey] = String(value);
      }
    }
  });

  // 5. Render DOCX using Docxtemplater
  let docxBuf: Buffer;
  try {
    const content = await fs.readFile(templatePath, "binary");
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: "{{", end: "}}" },
    });

    doc.render(data);

    docxBuf = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    });
  } catch (err: any) {
    console.error("Docxtemplater rendering error:", err);
    throw new Error(`Failed to compile DOCX template tags: ${err.message || err}`);
  }

  // 6. Calculate Document Version Number
  const existingDocs = await prisma.quotationDocument.findMany({
    where: { quotationId },
    orderBy: { version: "desc" },
  });

  const nextVersion = (existingDocs[0]?.version || 0) + 1;
  const safeQNum = (quotation.quotationNumber || quotation.id).replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `${safeQNum}_V${nextVersion}.docx`;

  const targetDir = path.join(process.cwd(), "public", "uploads", "quotations");
  await fs.mkdir(targetDir, { recursive: true });

  const absolutePath = path.join(targetDir, fileName);
  await fs.writeFile(absolutePath, docxBuf);

  const relativePath = `/uploads/quotations/${fileName}`;

  // 7. Persist Document Record & Update Quotation Status
  let docRecord = null;
  if (userId) {
    // Unset previous current version
    await prisma.quotationDocument.updateMany({
      where: { quotationId },
      data: { isCurrent: false },
    });

    docRecord = await prisma.quotationDocument.create({
      data: {
        quotationId,
        version: nextVersion,
        fileFormat: "DOCX",
        fileName,
        filePath: relativePath,
        status: "UNDER_REVIEW",
        isCurrent: true,
        isLocked: false,
        templateId: template.id,
        templateVersion: template.version,
        templateName: template.name,
        generatedById: userId,
      },
    });

    await prisma.quotation.update({
      where: { id: quotationId },
      data: {
        documentStatus: "UNDER_REVIEW",
        templateId: template.id,
      },
    });
  }

  return {
    success: true,
    filePath: relativePath,
    fileName,
    outputPath: absolutePath,
    templateName: template.name,
    version: nextVersion,
    documentId: docRecord?.id,
  };
}
