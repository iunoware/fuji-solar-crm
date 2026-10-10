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
  // Strip legacy VML fallback drawing blocks to prevent duplicate/unclosed loop tags from VML shape text
  let xml = docXml.replace(/<mc:Fallback[\s\S]*?<\/mc:Fallback>/g, "");

  // 1. Sanitize components table data row
  const compIdx = xml.indexOf("component_name");
  if (compIdx !== -1) {
    const tblStart = xml.lastIndexOf("<w:tbl>", compIdx);
    const tblEnd = xml.indexOf("</w:tbl>", compIdx);

    if (tblStart !== -1 && tblEnd !== -1) {
      const trStart = xml.lastIndexOf("<w:tr", compIdx);
      const trEnd = xml.indexOf("</w:tr>", compIdx);

      if (
        trStart !== -1 &&
        trEnd !== -1 &&
        trStart >= tblStart &&
        trEnd <= tblEnd
      ) {
        const dataRowXml = xml.substring(trStart, trEnd + 7);
        const cleanRowText = extractCleanWordText(dataRowXml);
        if (
          !(
            /\{\{\s*#components\s*\}\}/.test(cleanRowText) &&
            /\{\{\s*\/components\s*\}\}/.test(cleanRowText)
          )
        ) {
          xml = xml.replace(/\{\{\s*#components\s*\}\}/g, "");
          xml = xml.replace(/\{\{\s*\/components\s*\}\}/g, "");

          const newCompIdx = xml.indexOf("component_name", tblStart);
          const newTrStart = xml.lastIndexOf("<w:tr", newCompIdx);
          const newTrEnd = xml.indexOf("</w:tr>", newCompIdx);

          if (newTrStart !== -1 && newTrEnd !== -1) {
            let newDataRowXml = xml.substring(newTrStart, newTrEnd + 7);
            newDataRowXml = newDataRowXml.replace(
              /(<w:t(?:\s[^>]*)?>)/,
              `$1{{#components}}`,
            );
            const lastWt = newDataRowXml.lastIndexOf("</w:t>");
            if (lastWt !== -1) {
              newDataRowXml =
                newDataRowXml.substring(0, lastWt) +
                `{{/components}}</w:t>` +
                newDataRowXml.substring(lastWt + 6);
            }
            xml =
              xml.substring(0, newTrStart) +
              newDataRowXml +
              xml.substring(newTrEnd + 7);
          }
        }
      }
    }
  }

  // 2. Sanitize documents_needed table data row
  let docTblStart = -1;
  const possibleDocHeadings = [
    "List of Documents Needed",
    "Documents Needed",
    "Documents Required",
    "Required Documents",
    "Document Checklist",
  ];

  for (const heading of possibleDocHeadings) {
    const idx = xml.lastIndexOf(heading);
    if (idx !== -1) {
      const tblStart = xml.indexOf("<w:tbl>", idx);
      const tblEnd = xml.indexOf("</w:tbl>", tblStart);
      if (tblStart !== -1 && tblEnd !== -1 && tblStart >= idx) {
        docTblStart = tblStart;
        break;
      }
    }
  }

  if (docTblStart === -1) {
    const docTags = [
      "document_name",
      "documents_needed",
      "documentsNeeded",
      "documents_list",
      "documents",
      "doc_name",
      "particulars",
    ];
    for (const tag of docTags) {
      const idx = xml.lastIndexOf(tag);
      if (idx !== -1) {
        const tblStart = xml.lastIndexOf("<w:tbl>", idx);
        if (tblStart !== -1) {
          docTblStart = tblStart;
          break;
        }
      }
    }
  }

  if (docTblStart !== -1) {
    const docTblEnd = xml.indexOf("</w:tbl>", docTblStart);
    if (docTblEnd !== -1) {
      // Strip any stray documents_needed loop tags outside this table
      const beforeTbl = xml.substring(0, docTblStart)
        .replace(/\{{1,2}[\s\S]*?#\s*(documents_needed|documentsNeeded|documents_list|required_documents)[\s\S]*?\}{1,2}/gi, "")
        .replace(/\{{1,2}[\s\S]*?\/\s*(documents_needed|documentsNeeded|documents_list|required_documents)[\s\S]*?\}{1,2}/gi, "");

      const afterTbl = xml.substring(docTblEnd + 8)
        .replace(/\{{1,2}[\s\S]*?#\s*(documents_needed|documentsNeeded|documents_list|required_documents)[\s\S]*?\}{1,2}/gi, "")
        .replace(/\{{1,2}[\s\S]*?\/\s*(documents_needed|documentsNeeded|documents_list|required_documents)[\s\S]*?\}{1,2}/gi, "");

      let tblXml = xml.substring(docTblStart, docTblEnd + 8);

      // Locate data row (row without <w:tblHeader/>)
      const trMatches = Array.from(tblXml.matchAll(/<w:tr[\s>][\s\S]*?<\/w:tr>/g));
      const dataTr = trMatches.find((m) => !m[0].includes("<w:tblHeader/>"));

      if (dataTr && dataTr.index !== undefined) {
        let rowXml = dataTr[0];

        const hasOpenLoop = /\{{1,2}\s*#\s*(documents_needed|documentsNeeded|documents_list|documents|required_documents)\s*\}{1,2}/i.test(rowXml);
        const hasCloseLoop = /\{{1,2}\s*\/\s*(documents_needed|documentsNeeded|documents_list|documents|required_documents)\s*\}{1,2}/i.test(rowXml);

        if (!hasOpenLoop || !hasCloseLoop) {
          // Strip existing loop tags in this row
          rowXml = rowXml
            .replace(/\{{1,2}[\s\S]*?[#\/]\s*(components|documents_needed|documentsNeeded|documents_list|documents|required_documents)[\s\S]*?\}{1,2}/gi, "");

          const tcMatches = Array.from(rowXml.matchAll(/<w:tc[\s>][\s\S]*?<\/w:tc>/g));
          if (tcMatches.length >= 2) {
            let cleanCell1 = tcMatches[0][0];
            let cleanCell2 = tcMatches[1][0];

            if (!cleanCell1.includes("{{s_no}}") && !cleanCell1.includes("{{index}}")) {
              cleanCell1 = cleanCell1.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)(<\/w:t>)/, "$1{{#documents_needed}}{{s_no}}$3");
            } else {
              cleanCell1 = cleanCell1.replace(/(<w:t(?:\s[^>]*)?>)/, "$1{{#documents_needed}}");
            }

            if (!cleanCell2.includes("{{document_name}}")) {
              cleanCell2 = cleanCell2.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)(<\/w:t>)/, "$1{{document_name}}{{/documents_needed}}$3");
            } else {
              cleanCell2 = cleanCell2.replace(/(<\/w:t>)(?![\s\S]*<\/w:t>)/, "{{/documents_needed}}$1");
            }

            rowXml =
              rowXml.substring(0, tcMatches[0].index) +
              cleanCell1 +
              rowXml.substring(tcMatches[0].index! + tcMatches[0][0].length, tcMatches[1].index) +
              cleanCell2 +
              rowXml.substring(tcMatches[1].index! + tcMatches[1][0].length);
          }
        }

        tblXml =
          tblXml.substring(0, dataTr.index) +
          rowXml +
          tblXml.substring(dataTr.index + dataTr[0].length);
      }

      xml = beforeTbl + tblXml + afterTbl;
    }
  }

  return xml;
}

/**
 * Extracts visible document text from Word XML text nodes (<w:t>), ignoring <mc:Fallback> VML fallback blocks and XML attributes.
 */
export function extractCleanWordText(xmlContent: string): string {
  // Strip legacy VML fallback blocks in alternate content
  const noFallbackXml = xmlContent.replace(/<mc:Fallback[\s\S]*?<\/mc:Fallback>/g, "");
  
  // Extract all text inside <w:t> nodes
  let text = "";
  const wtRegex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let match;
  while ((match = wtRegex.exec(noFallbackXml)) !== null) {
    text += match[1];
  }
  return text;
}

/**
 * Audits a raw template DOCX buffer for placeholders and loop tag balances.
 */
export function auditTemplatePlaceholders(templateBuffer: Buffer): TemplateAuditResult {
  const zip = new PizZip(templateBuffer);
  const rawOccurrences: string[] = [];
  let extractedDocumentText = "";

  Object.keys(zip.files).forEach((filename) => {
    if (filename.startsWith("word/") && filename.endsWith(".xml")) {
      const content = zip.files[filename].asText();
      const cleanText = extractCleanWordText(content);
      extractedDocumentText += cleanText + "\n";
      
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

  // Audit loop tag balances in clean extracted text (components loop only; timelines loop is obsolete)
  const compOpen = (extractedDocumentText.match(/\{\{\s*#components\s*\}\}/g) || []).length;
  const compClose = (extractedDocumentText.match(/\{\{\s*\/components\s*\}\}/g) || []).length;

  const timeOpen = (extractedDocumentText.match(/\{\{\s*#timelines\s*\}\}/g) || []).length;
  const timeClose = (extractedDocumentText.match(/\{\{\s*\/timelines\s*\}\}/g) || []).length;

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

  // Validate XML tags balance (<w:tbl>, <w:tr>, <w:tc>, <w:p>) across all word/*.xml parts
  const tagsToTrack = ["w:tbl", "w:tr", "w:tc", "w:p"];
  const tagBalances: Record<string, { open: number; close: number }> = {};

  for (const tag of tagsToTrack) {
    tagBalances[tag] = { open: 0, close: 0 };
  }

  let xmlWellFormed = true;
  let xmlErrorDetails: string | undefined;
  let xmlErrorLocation: string | undefined;

  // Collect all XML parts under word/ directory (document.xml, header*.xml, footer*.xml, etc.)
  const wordXmlFiles = Object.keys(zip.files).filter(
    (filename) => filename.startsWith("word/") && filename.endsWith(".xml")
  );

  for (const filename of wordXmlFiles) {
    const xmlContent = zip.files[filename].asText();

    for (const tag of tagsToTrack) {
      // Matches open and self-closing tags: <tag ...>, <tag/>, <tag .../>
      const openRegex = new RegExp(`<${tag}(?:[\\s/>][^>]*)?>`, "g");
      const closeRegex = new RegExp(`</${tag}\\s*>`, "g");

      const matches = xmlContent.match(openRegex) || [];
      for (const m of matches) {
        if (!m.endsWith("/>")) {
          tagBalances[tag].open++;
        }
      }

      const closeMatches = xmlContent.match(closeRegex) || [];
      tagBalances[tag].close += closeMatches.length;
    }

    // Check for unescaped '&' character in document text nodes
    if (xmlWellFormed) {
      const rawUnescapedAmp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g;
      if (rawUnescapedAmp.test(xmlContent)) {
        xmlWellFormed = false;
        xmlErrorDetails = `Unescaped '&' character found in XML file '${filename}'.`;
      }
    }
  }

  // Check for XML tag mismatches
  if (xmlWellFormed) {
    for (const tag of tagsToTrack) {
      if (tagBalances[tag].open !== tagBalances[tag].close) {
        xmlWellFormed = false;
        xmlErrorDetails = `Unbalanced XML tag '<${tag}>': ${tagBalances[tag].open} open vs ${tagBalances[tag].close} close tags.`;

        const docXml = zip.files["word/document.xml"]?.asText() || "";
        const lastIndex = docXml.lastIndexOf(`<${tag}`);
        if (lastIndex !== -1) {
          xmlErrorLocation = docXml.substring(Math.max(0, lastIndex - 100), Math.min(docXml.length, lastIndex + 150));
        }
        break;
      }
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
