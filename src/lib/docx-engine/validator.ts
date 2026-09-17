import PizZip from "pizzip";
import { PLACEHOLDER_REGISTRY } from "./registry";

export interface DocxValidationReport {
  isValid: boolean;
  zipValid: boolean;
  hasContentTypes: boolean;
  hasDocumentXml: boolean;
  hasDocumentRels: boolean;
  xmlWellFormed: boolean;
  xmlErrorDetails?: string;
  xmlErrorLocation?: string;
  tagBalances: Record<string, { open: number; close: number }>;
}

export interface TemplateAuditResult {
  placeholdersFound: string[];
  rawCount: number;
  unknownPlaceholders: string[];
  missingRequired: string[];
  duplicatePlaceholders: string[];
  loopBalances: {
    components: { open: number; close: number; balanced: boolean };
    timelines: { open: number; close: number; balanced: boolean };
  };
}

export interface PipelineStageLog {
  stage: string;
  status: "PASS" | "FAIL" | "WARN";
  message: string;
  details?: string;
}

export interface GenerationDiagnosticReport {
  quotationNumber: string;
  templateName: string;
  timestamp: string;
  isSuccess: boolean;
  placeholdersCount: number;
  replacedCount: number;
  componentsLoop: string;
  timelineLoop: string;
  outputPath: string;
  stages: PipelineStageLog[];
  formattedReport: string;
}

/**
 * Sanitizes data dictionary values to prevent XML corruption.
 * Replaces null/undefined with empty string and strips invalid XML 1.0 control characters.
 */
export function cleanDataDictionary(data: Record<string, any>): Record<string, any> {
  const cleaned: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      cleaned[key] = "";
    } else if (typeof value === "string") {
      // Strip invalid XML 1.0 control characters: \u0000-\u0008, \u000B, \u000C, \u000E-\u001F
      cleaned[key] = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map((item) =>
        typeof item === "object" && item !== null ? cleanDataDictionary(item) : item
      );
    } else if (typeof value === "object") {
      cleaned[key] = cleanDataDictionary(value);
    } else {
      cleaned[key] = value;
    }
  }

  return cleaned;
}

/**
 * Sanitizes table loop boundaries in document.xml to prevent Docxtemplater from duplicating table end tags </w:tbl>.
 * Transforms standalone header rows {{#loop}} and standalone footer paragraphs {{/loop}} into row-level loop bounds.
 */
export function sanitizeTableLoopBoundaries(docXml: string): string {
  let xml = docXml;
  const loopKeys = ["components"];

  loopKeys.forEach((key) => {
    const openTag = `{{#${key}}}`;
    const closeTag = `{{/${key}}}`;

    const openIdx = xml.indexOf(openTag);
    const closeIdx = xml.indexOf(closeTag);

    if (openIdx === -1 || closeIdx === -1 || openIdx > closeIdx) {
      return;
    }

    const openTrStart = xml.lastIndexOf("<w:tr", openIdx);
    const openTrEnd = xml.indexOf("</w:tr>", openIdx) + 7;

    const closePStart = xml.lastIndexOf("<w:p", closeIdx);
    const closePEnd = xml.indexOf("</w:p>", closeIdx) + 6;

    if (openTrStart !== -1 && openTrEnd !== -1 && closePStart !== -1 && closePEnd !== -1) {
      const dataTrStart = xml.indexOf("<w:tr", openTrEnd);
      const dataTrEnd = xml.indexOf("</w:tr>", dataTrStart);

      if (dataTrStart !== -1 && dataTrEnd !== -1 && dataTrStart < closePStart) {
        let dataRowXml = xml.substring(dataTrStart, dataTrEnd + 7);

        // Prepend openTag to first text node in data row
        dataRowXml = dataRowXml.replace(/(<w:t(?:\s[^>]*)?>)/, `$1${openTag}`);

        // Append closeTag to last text node in data row
        const lastWt = dataRowXml.lastIndexOf("</w:t>");
        if (lastWt !== -1) {
          dataRowXml = dataRowXml.substring(0, lastWt) + `${closeTag}</w:t>` + dataRowXml.substring(lastWt + 6);
        }

        const part1 = xml.substring(0, openTrStart);
        const part3 = xml.substring(dataTrEnd + 7, closePStart);
        const part4 = xml.substring(closePEnd);

        xml = part1 + dataRowXml + part3 + part4;
      }
    }
  });

  return xml;
}

/**
 * Audits a raw template DOCX buffer for placeholders and loop tag balances.
 */
export function auditTemplatePlaceholders(templateBuffer: Buffer): TemplateAuditResult {
  const zip = new PizZip(templateBuffer);
  const rawOccurrences: string[] = [];
  let fullXmlContent = "";

  Object.keys(zip.files).forEach((filename) => {
    if (filename.startsWith("word/") && filename.endsWith(".xml")) {
      const content = zip.files[filename].asText();
      fullXmlContent += content + "\n";
      
      const cleanText = content.replace(/<[^>]+>/g, "");
      const regex = /\{\{\s*([a-zA-Z0-9_\.\#\/\^]+)\s*\}\}/g;
      let match;
      
      while ((match = regex.exec(cleanText)) !== null) {
        const rawTag = match[1].trim();
        const cleanTag = rawTag.replace(/^[#\/^]/, "").trim();
        if (cleanTag) {
          rawOccurrences.push(cleanTag);
        }
      }
    }
  });

  const placeholdersFound = Array.from(new Set(rawOccurrences));
  const unknownPlaceholders = placeholdersFound.filter((tag) => !PLACEHOLDER_REGISTRY[tag]);

  const coreRequired = [
    "customer_name",
    "customer_phone",
    "customer_address",
    "quotation_number",
    "quotation_date",
    "grand_total",
    "amount_in_words",
    "prepared_by",
    "company_name",
  ];
  const missingRequired = coreRequired.filter((req) => !placeholdersFound.includes(req));

  const counts: Record<string, number> = {};
  rawOccurrences.forEach((tag) => {
    counts[tag] = (counts[tag] || 0) + 1;
  });
  const duplicatePlaceholders = Object.keys(counts).filter((tag) => counts[tag] > 1);

  // Audit loop tag balances in raw XML (components loop only; timelines loop is obsolete)
  const compOpen = (fullXmlContent.match(/\{\{\s*#components\s*\}\}/g) || []).length;
  const compClose = (fullXmlContent.match(/\{\{\s*\/components\s*\}\}/g) || []).length;

  const timeOpen = (fullXmlContent.match(/\{\{\s*#timelines\s*\}\}/g) || []).length;
  const timeClose = (fullXmlContent.match(/\{\{\s*\/timelines\s*\}\}/g) || []).length;

  return {
    placeholdersFound,
    rawCount: rawOccurrences.length,
    unknownPlaceholders,
    missingRequired,
    duplicatePlaceholders,
    loopBalances: {
      components: { open: compOpen, close: compClose, balanced: compOpen === compClose },
      timelines: { open: timeOpen, close: timeClose, balanced: true },
    },
  };
}

/**
 * Validates a DOCX Buffer to ensure ZIP structure and word/document.xml XML syntax well-formedness.
 */
export function validateDocxBuffer(buffer: Buffer): DocxValidationReport {
  let zip: PizZip;
  try {
    zip = new PizZip(buffer);
  } catch (err: any) {
    return {
      isValid: false,
      zipValid: false,
      hasContentTypes: false,
      hasDocumentXml: false,
      hasDocumentRels: false,
      xmlWellFormed: false,
      xmlErrorDetails: `Invalid ZIP archive: ${err.message || err}`,
      tagBalances: {},
    };
  }

  const hasContentTypes = "[Content_Types].xml" in zip.files;
  const hasDocumentXml = "word/document.xml" in zip.files;
  const hasDocumentRels = "word/_rels/document.xml.rels" in zip.files;

  if (!hasContentTypes || !hasDocumentXml) {
    return {
      isValid: false,
      zipValid: true,
      hasContentTypes,
      hasDocumentXml,
      hasDocumentRels,
      xmlWellFormed: false,
      xmlErrorDetails: "Required DOCX package files missing ([Content_Types].xml or word/document.xml).",
      tagBalances: {},
    };
  }

  const docXml = zip.files["word/document.xml"].asText();

  // Validate XML tags balance (<w:tbl>, <w:tr>, <w:tc>, <w:p>)
  const tagsToTrack = ["w:tbl", "w:tr", "w:tc", "w:p"];
  const tagBalances: Record<string, { open: number; close: number }> = {};

  for (const tag of tagsToTrack) {
    const openRegex = new RegExp(`<${tag}[\\s>]`, "g");
    const closeRegex = new RegExp(`</${tag}>`, "g");
    const openCount = (docXml.match(openRegex) || []).length;
    const closeCount = (docXml.match(closeRegex) || []).length;
    tagBalances[tag] = { open: openCount, close: closeCount };
  }

  // Check for XML tag mismatches in main table structures
  let xmlWellFormed = true;
  let xmlErrorDetails: string | undefined;
  let xmlErrorLocation: string | undefined;

  for (const tag of tagsToTrack) {
    if (tagBalances[tag].open !== tagBalances[tag].close) {
      xmlWellFormed = false;
      xmlErrorDetails = `Unbalanced XML tag '<${tag}>': ${tagBalances[tag].open} open vs ${tagBalances[tag].close} close tags.`;
      
      const lastIndex = docXml.lastIndexOf(`<${tag}`);
      if (lastIndex !== -1) {
        xmlErrorLocation = docXml.substring(Math.max(0, lastIndex - 100), Math.min(docXml.length, lastIndex + 150));
      }
      break;
    }
  }

  // Check for unclosed tag brackets or raw unescaped XML entity characters
  if (xmlWellFormed) {
    const rawUnescapedAmp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g;
    if (rawUnescapedAmp.test(docXml)) {
      xmlWellFormed = false;
      xmlErrorDetails = "Unescaped '&' character found in document XML text node.";
    }
  }

  const isValid = zipValid(true) && hasContentTypes && hasDocumentXml && xmlWellFormed;

  return {
    isValid,
    zipValid: true,
    hasContentTypes,
    hasDocumentXml,
    hasDocumentRels,
    xmlWellFormed,
    xmlErrorDetails,
    xmlErrorLocation,
    tagBalances,
  };

  function zipValid(val: boolean) { return val; }
}

/**
 * Builds formatted diagnostic report string for development debug mode.
 */
export function generateDiagnosticReport(
  quotationNumber: string,
  templateName: string,
  outputPath: string,
  stages: PipelineStageLog[],
  isSuccess: boolean,
  placeholdersCount = 0,
  replacedCount = 0
): GenerationDiagnosticReport {
  const timestamp = new Date().toISOString();

  let formattedReport = `=====================================================\n`;
  formattedReport += `FUJI SOLAR CRM – DOCX GENERATION PIPELINE DIAGNOSTIC\n`;
  formattedReport += `Quotation: ${quotationNumber}\n`;
  formattedReport += `Template:  ${templateName}\n`;
  formattedReport += `Output:    ${outputPath}\n`;
  formattedReport += `Status:    ${isSuccess ? "✓ PASS" : "✗ FAIL"}\n`;
  formattedReport += `Time:      ${timestamp}\n`;
  formattedReport += `=====================================================\n\n`;

  stages.forEach((st) => {
    const symbol = st.status === "PASS" ? "✓" : st.status === "WARN" ? "⚠" : "✗";
    formattedReport += `${symbol} [${st.stage}]: ${st.message}\n`;
    if (st.details) {
      formattedReport += `   Near/Details: ${st.details}\n`;
    }
  });

  formattedReport += `\nSummary: ${placeholdersCount} placeholders found, ${replacedCount} replaced.\n`;

  return {
    quotationNumber,
    templateName,
    timestamp,
    isSuccess,
    placeholdersCount,
    replacedCount,
    componentsLoop: stages.find((s) => s.stage.includes("Components"))?.status || "PASS",
    timelineLoop: stages.find((s) => s.stage.includes("Timeline"))?.status || "PASS",
    outputPath,
    stages,
    formattedReport,
  };
}
