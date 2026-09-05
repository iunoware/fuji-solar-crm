import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { auditTemplatePlaceholders, validateDocxBuffer } from "./lib/docx-engine/validator";

const templatesDir = path.join(process.cwd(), "public", "uploads", "templates");
const targetFileNames = [
  "1788518020444-1-Fuji_Solar_Master_Quotation_Template.docx",
  "1788345091212-1-final_template.docx"
];

function buildCleanMasterTemplate() {
  console.log("=== BUILDING CLEAN PRODUCTION MASTER DOCX TEMPLATE ===");

  // Read original template from git index / restored template
  const srcDocxPath = path.join(templatesDir, "1788345091212-1-final_template.docx");
  const buf = fs.readFileSync(srcDocxPath);
  const zip = new PizZip(buf);
  let xml = zip.files["word/document.xml"].asText();

  // 1. Remove developer reference section at the end of document
  const timelineExIdx = xml.indexOf("Timeline Loop Example");
  if (timelineExIdx !== -1) {
    const pStart = xml.lastIndexOf("<w:p", timelineExIdx);
    const bodyEnd = xml.indexOf("</w:body>");
    const sectPrStart = xml.lastIndexOf("<w:sectPr", bodyEnd);
    
    if (pStart !== -1 && sectPrStart !== -1) {
      const sectPrXml = xml.substring(sectPrStart, bodyEnd);
      xml = xml.substring(0, pStart) + sectPrXml + "</w:body></w:document>";
      console.log("  - Removed Developer Reference Section (Section 15)");
    }
  }

  // 2. Remove all raw timeline loop tags completely across document XML
  xml = xml.replace(/\{\{\s*#timelines\s*\}\}/g, "");
  xml = xml.replace(/\{\{\s*\/timelines\s*\}\}/g, "");

  // 3. Replace Table 5 (Components) with clean 5-column repeating component row
  const compIdx = xml.indexOf("Components");
  if (compIdx !== -1) {
    const tblStart = xml.indexOf("<w:tbl>", compIdx);
    const tblEnd = xml.indexOf("</w:tbl>", compIdx);

    if (tblStart !== -1 && tblEnd !== -1) {
      const tblProps = `<w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:type="auto" w:w="0"/><w:tblLook w:firstColumn="1" w:firstRow="1" w:lastColumn="0" w:lastRow="0" w:noHBand="0" w:noVBand="1" w:val="04A0"/></w:tblPr><w:tblGrid><w:gridCol w:w="1200"/><w:gridCol w:w="2400"/><w:gridCol w:w="2000"/><w:gridCol w:w="3000"/><w:gridCol w:w="1400"/></w:tblGrid>`;

      const headerRow = `<w:tr><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="1200"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>S.NO.</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="2400"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>COMPONENTS</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="2000"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>MAKE</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="3000"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>DESCRIPTION</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="1400"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>QUANTITY</w:t></w:r></w:p></w:tc></w:tr>`;

      const dataRow = `<w:tr><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="1200"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>{{#components}}{{s_no}}</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="2400"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>{{component_name}}</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="2000"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>{{make}}</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="3000"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>{{description}}</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:type="dxa" w:w="1400"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>{{quantity}}{{/components}}</w:t></w:r></w:p></w:tc></w:tr>`;

      const newTableXml = `<w:tbl>${tblProps}${headerRow}${dataRow}</w:tbl>`;
      xml = xml.substring(0, tblStart) + newTableXml + xml.substring(tblEnd + 8);
      console.log("  - Components Table updated to 5-column repeating component table row loop");
    }
  }

  zip.file("word/document.xml", xml);

  const cleanBuf = zip.generate({
    type: "nodebuffer",
    compression: "DEFLATE"
  });

  // Validate Buffer
  const valResult = validateDocxBuffer(cleanBuf);
  const auditResult = auditTemplatePlaceholders(cleanBuf);

  console.log("\n=== VALIDATION RESULTS ===");
  console.log("1. DOCX XML Valid:", valResult.xmlWellFormed);
  console.log("2. Components Loop Count:", auditResult.loopBalances.components);
  console.log("3. Timelines Loop Count:", auditResult.loopBalances.timelines);
  console.log("4. Unbalanced Loops:", (auditResult.loopBalances.components.balanced && auditResult.loopBalances.timelines.balanced) ? 0 : 1);
  console.log("5. Total Placeholders Found:", auditResult.placeholdersFound.length);

  // Test render with sample data
  try {
    const docZip = new PizZip(cleanBuf);
    const doc = new Docxtemplater(docZip, { paragraphLoop: true, linebreaks: true });
    
    // Provide sample data object for all placeholders
    const mockData: Record<string, any> = {};
    auditResult.placeholdersFound.forEach(p => {
      mockData[p] = "Sample Value";
    });
    mockData.components = [
      { s_no: 1, component_name: "Solar PV Modules", make: "Tata Power", description: "540W Mono PERC", quantity: "10 Nos" },
      { s_no: 2, component_name: "Solar Inverter", make: "Sungrow", description: "5kW On-Grid Inverter", quantity: "1 No" }
    ];

    doc.render(mockData);
    console.log("6. Docxtemplater Render Status: PASS");
  } catch (err: any) {
    console.error("6. Docxtemplater Render Status: FAIL", err.message);
  }

  targetFileNames.forEach((fileName) => {
    const dstPath = path.join(templatesDir, fileName);
    fs.writeFileSync(dstPath, cleanBuf);
    console.log(`Saved clean production DOCX to: ${dstPath}`);
  });
}

buildCleanMasterTemplate();
