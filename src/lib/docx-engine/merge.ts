import { prisma } from "@/db/prisma";
import { dbStatusToFeStatus } from "@/lib/quotation-utils";
import { numberToWordsIndian, formatRupees } from "@/lib/commercial-engine";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { promises as fs } from "fs";
import path from "path";
import {
  cleanDataDictionary,
  auditTemplatePlaceholders,
  validateDocxBuffer,
  generateDiagnosticReport,
  sanitizeTableLoopBoundaries,
  PipelineStageLog,
  GenerationDiagnosticReport,
} from "./validator";
import {
  buildDocumentData,
  validateDocumentData,
  logPlaceholderMappings,
} from "./mapper";

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export interface DocxGenerationResult {
  success: boolean;
  filePath: string;
  fileName: string;
  outputPath: string;
  templateName: string;
  version: number;
  documentId: string;
  diagnostics?: GenerationDiagnosticReport;
}

/**
 * Validates requirements and compiles DOCX document for a quotation using uploaded template.
 */
export async function generateQuotationDocx(
  quotationId: string,
  explicitTemplateId?: string,
  userId?: string
): Promise<DocxGenerationResult> {
  const stageLogs: PipelineStageLog[] = [];

  // 1. Fetch Quotation with all relational models
  const quotation = await prisma.quotation.findFirst({
    where: { id: quotationId, deletedAt: null },
    include: {
      createdBy: { select: { name: true, role: true } },
      approvedBy: { select: { name: true } },
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          address: true,
          city: { select: { name: true } },
        },
      },
      template: true,
      solarSystemQuotation: true,
      waterPumpQuotation: true,
      waterHeaterQuotation: true,
      streetLightQuotation: true,
      components: { orderBy: { displayOrder: "asc" } },
      timelines: { orderBy: { displayOrder: "asc" } },
    },
  });

  // Pre-Generation Validation 1: Quotation Record
  if (!quotation) {
    stageLogs.push({ stage: "Quotation Load", status: "FAIL", message: `Quotation '${quotationId}' not found.` });
    throw new Error(`Quotation record '${quotationId}' not found or deleted.`);
  }

  // Pre-Generation Validation 2: Customer Snapshot
  if (!quotation.customer) {
    stageLogs.push({ stage: "Customer Snapshot", status: "FAIL", message: "Customer snapshot missing." });
    throw new Error(`Customer snapshot missing for quotation '${quotation.quotationNumber}'.`);
  }

  stageLogs.push({ stage: "Quotation Load", status: "PASS", message: `Loaded quotation '${quotation.quotationNumber}'.` });

  const qAny = quotation as any;
  const categoryStr = String(quotation.category);

  // Pre-Generation Validation 3: Product-Specific Specification Model
  const sol = quotation.solarSystemQuotation;
  const wp = quotation.waterPumpQuotation;
  const wh = quotation.waterHeaterQuotation;
  const sl = quotation.streetLightQuotation;
  const activeSpec = sol || wp || wh || sl;

  if (!activeSpec) {
    stageLogs.push({ stage: "Technical Specs", status: "FAIL", message: `No technical specification model for '${quotation.category}'.` });
    throw new Error(`No product-specific technical specification record found for category '${quotation.category}'.`);
  }

  // Pre-Generation Validation 4: Components Check (For Solar System & Solar Water Pump)
  const isSolarOrPump = categoryStr.includes("SOLAR_SYSTEM") || categoryStr.includes("Solar System") || categoryStr.includes("WATER_PUMP") || categoryStr.includes("Solar Water Pump");
  if (isSolarOrPump && quotation.components.length === 0) {
    stageLogs.push({ stage: "Components Check", status: "FAIL", message: "Components table empty." });
    throw new Error(`Quotation requires system components specification table before generating document.`);
  }

  // Pre-Generation Validation 5: Timeline Check (For Solar System)
  const isSolarSystem = categoryStr.includes("SOLAR_SYSTEM") || categoryStr.includes("Solar System");
  if (isSolarSystem && quotation.timelines.length === 0) {
    stageLogs.push({ stage: "Timeline Check", status: "FAIL", message: "Timeline stages empty." });
    throw new Error(`Solar System quotation requires project execution timeline stages before generating document.`);
  }

  // 2. Resolve Active Template Automatically
  let template = null;
  const productModelVal = qAny.productModel || undefined;

  if (explicitTemplateId) {
    template = await prisma.quotationTemplate.findUnique({
      where: { id: explicitTemplateId },
    });
    if (!template) {
      throw new Error(`Selected template ID '${explicitTemplateId}' not found.`);
    }
    if (!template.isActive) {
      throw new Error(`Template "${template.name}" is disabled and cannot be used.`);
    }
  } else {
    template = quotation.template;
    const qCustomerType = quotation.customerType || "RESIDENTIAL";

    if (!template && productModelVal) {
      template = await prisma.quotationTemplate.findFirst({
        where: {
          category: quotation.category,
          variant: quotation.variant ?? undefined,
          customerType: qCustomerType,
          productModel: productModelVal,
          isActive: true,
        },
      });
    }

    if (!template) {
      template = await prisma.quotationTemplate.findFirst({
        where: {
          category: quotation.category,
          variant: quotation.variant ?? undefined,
          customerType: qCustomerType,
          isActive: true,
        },
      });
    }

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
        where: {
          category: quotation.category,
          customerType: qCustomerType,
          isActive: true,
        },
      });
    }

    if (!template) {
      template = await prisma.quotationTemplate.findFirst({
        where: {
          category: quotation.category,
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
    stageLogs.push({ stage: "Template Resolution", status: "FAIL", message: `No active template found for category '${quotation.category}'.` });
    throw new Error(`No active template found for category '${quotation.category}'. Upload a template in Template Management.`);
  }

  console.log("Template selected:", template.name);

  // ── PIPELINE STEP 1: Template Disk Access & Initial Integrity Validation ──
  const templatePath = path.join(process.cwd(), "public", template.filePath);
  const templateExists = await fs.access(templatePath).then(() => true).catch(() => false);
  if (!templateExists) {
    stageLogs.push({ stage: "Step 1: Template Load", status: "FAIL", message: `Template file '${template.fileName}' missing on server.` });
    throw new Error(`Template file '${template.fileName}' could not be located on server disk.`);
  }

  const rawTemplateBuf = await fs.readFile(templatePath);
  const templateHealth = validateDocxBuffer(rawTemplateBuf);
  if (!templateHealth.isValid) {
    stageLogs.push({
      stage: "Step 1: Template Integrity",
      status: "FAIL",
      message: `Template DOCX file '${template.fileName}' is corrupted or invalid XML.`,
      details: templateHealth.xmlErrorDetails,
    });
    throw new Error(`Template file '${template.fileName}' is corrupted or invalid DOCX: ${templateHealth.xmlErrorDetails}`);
  }

  stageLogs.push({ stage: "Step 1: Template Load", status: "PASS", message: `Template '${template.name}' loaded and verified.` });

  // ── PIPELINE STEP 2: Audit Template Placeholders & Loop Balances ─────────
  const auditResult = auditTemplatePlaceholders(rawTemplateBuf);
  if (!auditResult.loopBalances.components.balanced) {
    stageLogs.push({
      stage: "Step 2: Loop Audit",
      status: "FAIL",
      message: `Unbalanced components loop tags: ${auditResult.loopBalances.components.open} open vs ${auditResult.loopBalances.components.close} close.`,
    });
    throw new Error(`Template contains unbalanced {{#components}} loop tags.`);
  }
  if (!auditResult.loopBalances.timelines.balanced) {
    stageLogs.push({
      stage: "Step 2: Loop Audit",
      status: "FAIL",
      message: `Unbalanced timelines loop tags: ${auditResult.loopBalances.timelines.open} open vs ${auditResult.loopBalances.timelines.close} close.`,
    });
    throw new Error(`Template contains unbalanced {{#timelines}} loop tags.`);
  }

  stageLogs.push({
    stage: "Step 2: Placeholder Audit",
    status: "PASS",
    message: `${auditResult.placeholdersFound.length} placeholders found in template (${auditResult.rawCount} occurrences).`,
  });

  // ── PIPELINE STEP 3: Construct, Validate & Sanitize Document Data ────────
  const docData = buildDocumentData(quotation);

  // Run Validation Engine
  const dataValidation = validateDocumentData(docData);
  if (!dataValidation.isValid) {
    const errorMsg = dataValidation.errors.join("; ");
    stageLogs.push({
      stage: "Step 3: Document Data Validation",
      status: "FAIL",
      message: `Document data validation failed: ${errorMsg}`,
      details: dataValidation.errors.join("\n"),
    });
    throw new Error(`Document data validation failed for quotation '${quotation.quotationNumber}': ${errorMsg}`);
  }

  if (dataValidation.warnings.length > 0) {
    stageLogs.push({
      stage: "Step 3: Document Data Validation",
      status: "WARN",
      message: `Validation warnings: ${dataValidation.warnings.join("; ")}`,
    });
  }

  // Log placeholder mappings in development mode
  logPlaceholderMappings(docData);

  // Sanitize dictionary
  const cleanedData = cleanDataDictionary(docData.flattened);
  console.log("Placeholder map:", cleanedData);
  stageLogs.push({
    stage: "Step 3: Data Dictionary",
    status: "PASS",
    message: "Strongly typed DocumentData constructed, validated, and XML sanitized.",
  });

  // ── PIPELINE STEP 4: Render DOCX using Docxtemplater & Loop Engine ───────
  let docxBuf: Buffer;
  try {
    const zip = new PizZip(rawTemplateBuf);

    // Sanitize table loop boundaries in word/document.xml before rendering
    if (zip.files["word/document.xml"]) {
      const originalXml = zip.files["word/document.xml"].asText();
      const sanitizedXml = sanitizeTableLoopBoundaries(originalXml);
      zip.file("word/document.xml", sanitizedXml);
    }

    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: "{{", end: "}}" },
      nullGetter: (part) => {
        if (part && part.value && process.env.NODE_ENV !== "production") {
          console.log(`[DOCX Engine] Unmapped placeholder fallback to empty string: {{${part.value}}}`);
        }
        return "";
      },
    });

    doc.render(cleanedData);

    docxBuf = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    });

    stageLogs.push({
      stage: "Step 4: Docxtemplater Render",
      status: "PASS",
      message: "Placeholders replaced and loops expanded cleanly.",
    });
  } catch (err: any) {
    stageLogs.push({
      stage: "Step 4: Docxtemplater Render",
      status: "FAIL",
      message: `Failed to replace placeholders: ${err.message || err}`,
      details: err?.properties?.errors ? JSON.stringify(err.properties.errors) : undefined,
    });
    throw new Error(`Failed to replace placeholders in template: ${err.message || err}`);
  }

  // ── PIPELINE STEP 5: Validate Generated DOCX XML Integrity ───────────────
  const outputHealth = validateDocxBuffer(docxBuf);
  if (!outputHealth.isValid) {
    stageLogs.push({
      stage: "Step 5: Generated DOCX XML Validation",
      status: "FAIL",
      message: `Generated DOCX contains malformed XML tags: ${outputHealth.xmlErrorDetails}`,
      details: outputHealth.xmlErrorLocation,
    });
    throw new Error(`Generated DOCX failed XML validation: ${outputHealth.xmlErrorDetails}`);
  }

  stageLogs.push({
    stage: "Step 5: Generated DOCX XML Validation",
    status: "PASS",
    message: "ZIP structure & document.xml XML syntax verified.",
  });

  // ── PIPELINE STEP 6: Save File & Generate Diagnostic Report ──────────────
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

  stageLogs.push({
    stage: "Step 6: Disk Write",
    status: "PASS",
    message: `Generated DOCX saved to '${relativePath}'.`,
  });

  const diagnosticReport = generateDiagnosticReport(
    quotation.quotationNumber,
    template.name,
    relativePath,
    stageLogs,
    true,
    auditResult.placeholdersFound.length,
    Object.keys(cleanedData).length
  );

  console.log(diagnosticReport.formattedReport);

  // 7. Update Quotation documentStatus & version
  await prisma.quotation.update({
    where: { id: quotationId },
    data: {
      documentStatus: "DOCX_GENERATED",
      version: nextVersion,
    },
  });

  // 8. Create New Versioned QuotationDocument record
  const createdDoc = await prisma.quotationDocument.create({
    data: {
      quotationId,
      version: nextVersion,
      fileFormat: "DOCX",
      fileName,
      filePath: relativePath,
      status: "UNDER_REVIEW",
      isCurrent: true,
      templateId: template.id,
      templateVersion: template.version,
      templateName: template.name,
      generatedById: userId || quotation.createdById,
    },
  });

  await prisma.quotationDocument.updateMany({
    where: {
      quotationId,
      id: { not: createdDoc.id },
    },
    data: { isCurrent: false },
  });

  return {
    success: true,
    filePath: relativePath,
    fileName,
    outputPath: absolutePath,
    templateName: template.name,
    version: nextVersion,
    documentId: createdDoc.id,
    diagnostics: diagnosticReport,
  };
}
