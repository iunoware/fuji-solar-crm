/* eslint-disable @typescript-eslint/no-explicit-any */
// src\lib\pdf\customer-documents-pdf.ts
import PDFDocument from "pdfkit";

/**
 * Common PDF formatting helpers
 */
// function drawHeader(
//   doc: PDFKit.PDFDocument,
//   title: string,
//   subtitle: string,
//   docNumber?: string,
//   dateStr?: string
// ) {
//   const margin = doc.page.margins.left;
//   const pageWidth = doc.page.width - margin * 2;

//   // Blue top bar
//   doc.rect(margin, 36, pageWidth, 4).fill("#1D6FA4");

//   // Title section
//   doc.font("Helvetica-Bold").fontSize(18).fillColor("#1D6FA4").text("FUJI SOLAR CRM", margin, 48);
//   doc.font("Helvetica").fontSize(8).fillColor("#64748B").text("Industrial & Residential Solar Engineering · Madurai HQ", margin, 70);

//   // Document title right/below
//   doc.font("Helvetica-Bold").fontSize(13).fillColor("#0F172A").text(title.toUpperCase(), margin, 90);
//   doc.font("Helvetica").fontSize(9).fillColor("#475569").text(subtitle, margin, 106);

//   if (docNumber || dateStr) {
//     const metaX = doc.page.width - margin - 220;
//     doc.rect(metaX, 48, 220, 48).fillAndStroke("#F8FAFC", "#E2E8F0");
//     if (docNumber) {
//       doc.font("Helvetica-Bold").fontSize(8).fillColor("#64748B").text("REFERENCE / NO:", metaX + 10, 56);
//       doc.font("Helvetica-Bold").fontSize(10).fillColor("#1D6FA4").text(docNumber, metaX + 10, 68);
//     }
//     if (dateStr) {
//       doc.font("Helvetica-Bold").fontSize(8).fillColor("#64748B").text("DATE:", metaX + 120, 56);
//       doc.font("Helvetica-Bold").fontSize(9).fillColor("#0F172A").text(dateStr, metaX + 120, 68);
//     }
//   }

//   // Divider
//   doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(margin, 126).lineTo(doc.page.width - margin, 126).stroke();
//   doc.y = 136;
// }
function drawHeader(
  doc: PDFKit.PDFDocument,
  title: string,
  subtitle: string,
  docNumber?: string,
  dateStr?: string,
) {
  const margin = doc.page.margins.left;
  const pageWidth = doc.page.width - margin * 2;
  const rightX = doc.page.width - margin;

  // Company name
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor("#1E293B")
    .text("FUJI SOLAR CRM", margin, 40);

  // Document title
  doc
    .font("Helvetica-Bold")
    .fontSize(16)
    .fillColor("#0F172A")
    .text(title.toUpperCase(), margin, 65, {
      width: pageWidth * 0.65,
    });

  // Subtitle
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor("#64748B")
    .text(subtitle, margin, 86, {
      width: pageWidth * 0.65,
    });

  // Reference number
  if (docNumber) {
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#64748B")
      .text("REFERENCE", rightX - 150, 45, {
        width: 150,
        align: "right",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#0F172A")
      .text(docNumber, rightX - 150, 59, {
        width: 150,
        align: "right",
      });
  }

  // Date
  if (dateStr) {
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#64748B")
      .text(`Date: ${dateStr}`, rightX - 150, 78, {
        width: 150,
        align: "right",
      });
  }

  // Divider
  doc
    .strokeColor("#E2E8F0")
    .lineWidth(1)
    .moveTo(margin, 112)
    .lineTo(rightX, 112)
    .stroke();

  doc.y = 124;
}

// function drawSectionHeader(doc: PDFKit.PDFDocument, title: string) {
//   const margin = doc.page.margins.left;
//   const pageWidth = doc.page.width - margin * 2;

//   // Check page break
//   if (doc.y > doc.page.height - 100) {
//     doc.addPage();
//     doc.y = 40;
//   }

//   doc.rect(margin, doc.y, pageWidth, 18).fill("#F1F5F9");
//   doc.font("Helvetica-Bold").fontSize(9).fillColor("#1E293B").text(title.toUpperCase(), margin + 8, doc.y + 4);
//   doc.y += 24;
// }
function drawSectionHeader(doc: PDFKit.PDFDocument, title: string) {
  const margin = doc.page.margins.left;
  const pageWidth = doc.page.width - margin * 2;

  // Add a new page if there isn't enough space
  if (doc.y + 50 > doc.page.height - 45) {
    doc.addPage();
    doc.y = 40;
  }

  // Section background
  doc.roundedRect(margin, doc.y, pageWidth, 20, 3).fill("#F1F5F9");

  // Section title
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor("#334155")
    .text(title.toUpperCase(), margin + 10, doc.y + 6);

  doc.y += 30;
}

// function drawKeyValueGrid(
//   doc: PDFKit.PDFDocument,
//   items: Array<{ label: string; value: string | number | null | undefined }>,
//   columns = 2
// ) {
//   const margin = doc.page.margins.left;
//   const pageWidth = doc.page.width - margin * 2;
//   const colWidth = pageWidth / columns;

//   let startY = doc.y;
//   let maxRowHeight = 0;

//   for (let i = 0; i < items.length; i++) {
//     const col = i % columns;
//     if (col === 0 && i !== 0) {
//       startY += maxRowHeight + 6;
//       maxRowHeight = 0;
//     }

//     if (startY > doc.page.height - 60) {
//       doc.addPage();
//       startY = 40;
//     }

//     const item = items[i];
//     const x = margin + col * colWidth;
//     const valText = item.value !== null && item.value !== undefined && String(item.value).trim() !== ""
//       ? String(item.value)
//       : "—";

//     doc.font("Helvetica-Bold").fontSize(8).fillColor("#64748B").text(item.label.toUpperCase(), x, startY, { width: colWidth - 10 });
//     doc.font("Helvetica").fontSize(9).fillColor("#0F172A").text(valText, x, startY + 11, { width: colWidth - 10 });

//     const itemHeight = 26;
//     if (itemHeight > maxRowHeight) {
//       maxRowHeight = itemHeight;
//     }
//   }

//   doc.y = startY + maxRowHeight + 10;
// }
function drawKeyValueGrid(
  doc: PDFKit.PDFDocument,
  items: Array<{ label: string; value: string | number | null | undefined }>,
  columns = 2,
) {
  const margin = doc.page.margins.left;
  const pageWidth = doc.page.width - margin * 2;
  const colWidth = pageWidth / columns;
  const gap = 8;

  for (let i = 0; i < items.length; i += columns) {
    const rowItems = items.slice(i, i + columns);

    // Calculate row height based on content
    let rowHeight = 26;

    rowItems.forEach((item) => {
      const value =
        item.value !== null &&
        item.value !== undefined &&
        String(item.value).trim() !== ""
          ? String(item.value)
          : "—";

      const valueHeight = doc
        .font("Helvetica")
        .fontSize(9)
        .heightOfString(value, {
          width: colWidth - 16,
        });

      rowHeight = Math.max(rowHeight, 13 + valueHeight + gap);
    });

    // Page break when necessary
    if (doc.y + rowHeight > doc.page.height - 45) {
      doc.addPage();
      doc.y = 40;
    }

    const startY = doc.y;

    rowItems.forEach((item, index) => {
      const x = margin + index * colWidth;

      const value =
        item.value !== null &&
        item.value !== undefined &&
        String(item.value).trim() !== ""
          ? String(item.value)
          : "—";

      // Label
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#64748B")
        .text(item.label.toUpperCase(), x, startY, {
          width: colWidth - 16,
        });

      // Value
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#0F172A")
        .text(value, x, startY + 12, {
          width: colWidth - 16,
        });
    });

    doc.y = startY + rowHeight + gap;
  }
}

function drawFooter(doc: PDFKit.PDFDocument) {
  const range = doc.bufferedPageRange();

  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);

    const margin = doc.page.margins.left;
    const pageWidth = doc.page.width - margin * 2;

    // Keep footer inside the page margins
    const footerY = doc.page.height - doc.page.margins.bottom - 15;

    doc
      .strokeColor("#E2E8F0")
      .lineWidth(0.5)
      .moveTo(margin, footerY - 5)
      .lineTo(margin + pageWidth, footerY - 5)
      .stroke();

    // Left footer
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor("#94A3B8")
      .text("Fuji Solar CRM", margin, footerY, {
        width: pageWidth,
        align: "left",
        lineBreak: false,
      });

    // Right footer
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor("#94A3B8")
      .text(`Page ${i + 1} of ${range.count}`, margin, footerY, {
        width: pageWidth,
        align: "right",
        lineBreak: false,
      });
  }
}

/**
 * 1. SITE ASSESSMENT REPORT PDF GENERATOR
 */
export function generateSiteAssessmentPdfBuffer(
  assessment: any,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 36,
        bufferPages: true,
      });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const customer = assessment.customer || {};
      const project = assessment.project || {};
      const dateFormatted = assessment.completedAt
        ? new Date(assessment.completedAt).toLocaleDateString("en-IN")
        : new Date(assessment.createdAt).toLocaleDateString("en-IN");

      drawHeader(
        doc,
        "Site Assessment Report",
        "Technical Feasibility & Rooftop Solar Survey Findings",
        project.projectCode || "SITE-SURVEY",
        dateFormatted,
      );

      // Section 1: Customer & Site Basics
      drawSectionHeader(doc, "1. Customer & Location Details");
      drawKeyValueGrid(
        doc,
        [
          { label: "Customer Name", value: customer.name },
          { label: "Phone Number", value: customer.phone },
          { label: "Building Owner Name", value: assessment.buildingOwnerName },
          { label: "Site / Area Location", value: assessment.area },
          { label: "Address", value: customer.address },
          { label: "City", value: customer.city?.name || "—" },
        ],
        2,
      );

      // Section 2: Project Linkage
      drawSectionHeader(doc, "2. Associated Project");
      drawKeyValueGrid(
        doc,
        [
          {
            label: "Project Code",
            value: project.projectCode || "Pre-Project Stage",
          },
          {
            label: "Project Name",
            value: project.projectName || "General Site Survey",
          },
          {
            label: "System Size",
            value: project.systemKw ? `${project.systemKw} kW` : "—",
          },
          {
            label: "Assessed By",
            value: assessment.assessedBy?.name || "Authorized Assessor",
          },
        ],
        2,
      );

      // Section 3: Technical Survey Parameters
      drawSectionHeader(doc, "3. Rooftop & Structural Findings");
      drawKeyValueGrid(
        doc,
        [
          {
            label: "Recommended System Capacity",
            value: assessment.recommendedSystemCapacity,
          },
          {
            label: "Roof Area Available",
            value: assessment.roofAreaSqFt
              ? `${assessment.roofAreaSqFt} sq. ft.`
              : "—",
          },
          { label: "Entrance Facing", value: assessment.entranceFacing },
          { label: "Number of Floors", value: assessment.numberOfFloors },
          { label: "Shadow Issues / Obstacles", value: assessment.shadowIssue },
          {
            label: "Structure Requirement",
            value: assessment.structureRequirement,
          },
          {
            label: "Structure Direction",
            value: assessment.structureDirection,
          },
          {
            label: "Panel Uploading Feasibility",
            value: assessment.panelUploadingFeasibility,
          },
        ],
        2,
      );

      // Section 4: Electrical Placement
      drawSectionHeader(doc, "4. Electrical & Inverter Placement");
      drawKeyValueGrid(
        doc,
        [
          {
            label: "Main Electrical Box Location",
            value: assessment.mainBoxLocation,
          },
          {
            label: "Inverter Placement Location",
            value: assessment.inverterPlacement,
          },
          {
            label: "Earth Pit Space Feasibility",
            value: assessment.earthPitSpace,
          },
          { label: "Completed At", value: dateFormatted },
        ],
        2,
      );

      // Section 5: Notes & Special Instructions
      if (assessment.customerInstructions || assessment.transitionNote) {
        drawSectionHeader(doc, "5. Notes & Customer Instructions");
        if (assessment.customerInstructions) {
          doc
            .font("Helvetica-Bold")
            .fontSize(8)
            .fillColor("#64748B")
            .text("CUSTOMER INSTRUCTIONS:");
          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#0F172A")
            .text(assessment.customerInstructions);
          doc.moveDown(0.8);
        }
        if (assessment.transitionNote) {
          doc
            .font("Helvetica-Bold")
            .fontSize(8)
            .fillColor("#64748B")
            .text("ASSESSOR TRANSITION NOTES:");
          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#0F172A")
            .text(assessment.transitionNote);
          doc.moveDown(0.8);
        }
      }
      drawFooter(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// export function generateCompletionReportPdfBuffer(
//   report: any,
// ): Promise<Buffer> {
//   return new Promise((resolve, reject) => {
//     try {
//       const doc = new PDFDocument({
//         size: "A4",
//         margin: 36,
//         bufferPages: true,
//       });
//       const chunks: Buffer[] = [];
//       doc.on("data", (chunk) => chunks.push(chunk));
//       doc.on("end", () => resolve(Buffer.concat(chunks)));
//       doc.on("error", reject);

//       const customer = report.customer || {};
//       const project = report.project || {};
//       const dateFormatted = report.installationDate
//         ? new Date(report.installationDate).toLocaleDateString("en-IN")
//         : report.completedAt
//           ? new Date(report.completedAt).toLocaleDateString("en-IN")
//           : new Date(report.createdAt).toLocaleDateString("en-IN");

//       drawHeader(
//         doc,
//         "Project Completion Report",
//         "Official Solar Installation & System Commissioning Certificate",
//         project.projectCode || `PCR-${report.id.slice(0, 8).toUpperCase()}`,
//         dateFormatted,
//       );

//       // 1. Customer & Commissioning Details
//       drawSectionHeader(doc, "1. Customer & Service Details");
//       drawKeyValueGrid(
//         doc,
//         [
//           {
//             label: "Customer Name",
//             value: report.customerName || customer.name,
//           },
//           {
//             label: "Mobile Number",
//             value: report.mobileNumber || customer.phone,
//           },
//           {
//             label: "Installation Address",
//             value: report.address || customer.address,
//           },
//           { label: "Service Connection No", value: report.serviceConnectionNo },
//           { label: "Invoice Number", value: report.invoiceNumber },
//           { label: "Service Tariff", value: report.serviceTariff },
//         ],
//         2,
//       );

//       // 2. Project & System Overview
//       drawSectionHeader(doc, "2. System Overview");
//       drawKeyValueGrid(
//         doc,
//         [
//           { label: "Project Code", value: project.projectCode || "—" },
//           { label: "Project Name", value: project.projectName || "—" },
//           { label: "System Type", value: report.systemType },
//           { label: "Panel Make", value: report.systemMake },
//           {
//             label: "System Capacity",
//             value: report.systemCapacity || report.capacity,
//           },
//           {
//             label: "Total Solar Panels",
//             value: report.totalPanels ? `${report.totalPanels} panels` : "—",
//           },
//         ],
//         2,
//       );

//       // 3. Inverter & Technical Specifications
//       drawSectionHeader(doc, "3. Inverter & Electrical Parameters");
//       drawKeyValueGrid(
//         doc,
//         [
//           { label: "Inverter Make / Model", value: report.inverterMakeModel },
//           { label: "Inverter Capacity", value: report.inverterCapacity },
//           { label: "Electrical Phase", value: report.phase },
//           { label: "Number of MPPT", value: report.numberOfMppt },
//           { label: "Open Circuit Voltage (Voc)", value: report.voc },
//           { label: "Max Power Voltage (Vmp)", value: report.vmp },
//           { label: "Grid Voltage (Vac)", value: report.vac },
//           {
//             label: "Max Current AC / DC",
//             value: `${report.maxCurrentAc || "—"} / ${report.maxCurrentDc || "—"}`,
//           },
//           { label: "DC Cable Spec", value: report.dcCableSpec },
//           { label: "AC Cable Spec", value: report.acCableSpec },
//           {
//             label: "Series / Parallel Config",
//             value: `${report.seriesConfiguration || "—"} / ${report.parallelConfiguration || "—"}`,
//           },
//         ],
//         2,
//       );

//       // 4. Battery Details (if applicable)
//       if (
//         report.batteryMake ||
//         report.batteryCapacity ||
//         report.numberOfBatteries
//       ) {
//         drawSectionHeader(doc, "4. Battery Storage System");
//         drawKeyValueGrid(
//           doc,
//           [
//             { label: "Battery Make", value: report.batteryMake },
//             { label: "Battery Capacity", value: report.batteryCapacity },
//             { label: "Number of Batteries", value: report.numberOfBatteries },
//             {
//               label: "Battery Serial Numbers",
//               value: report.batterySerialNumbers?.join(", ") || "—",
//             },
//           ],
//           2,
//         );
//       }

//       // 5. Verification Checklist & Site Team
//       drawSectionHeader(doc, "5. Verification Checklist & Site Personnel");
//       drawKeyValueGrid(
//         doc,
//         [
//           { label: "Site In-Charge", value: report.siteInChargeName },
//           {
//             label: "Site Engineer",
//             value: report.siteEngineer?.name || report.submittedBy?.name,
//           },
//           {
//             label: "Installation Team",
//             value:
//               [report.teamMember1, report.teamMember2, report.teamMember3]
//                 .filter(Boolean)
//                 .join(", ") || "—",
//           },
//           { label: "Transport / Vehicle", value: report.vehicleDetails },
//           { label: "RMS Details", value: report.rmsDetails },
//           { label: "Structure Details", value: report.structureDetails },
//           { label: "Earth Resistance & Pit", value: report.earthDetails },
//           { label: "Portal User ID", value: report.portalUserId },
//         ],
//         2,
//       );

//       // Serials lists
//       if (report.panelSerialNumbers && report.panelSerialNumbers.length > 0) {
//         doc.moveDown(0.5);
//         doc
//           .font("Helvetica-Bold")
//           .fontSize(8)
//           .fillColor("#64748B")
//           .text("PANEL SERIAL NUMBERS:");
//         doc
//           .font("Helvetica")
//           .fontSize(8)
//           .fillColor("#0F172A")
//           .text(report.panelSerialNumbers.join(", "), {
//             width: doc.page.width - doc.page.margins.left * 2,
//           });
//       }

//       if (
//         report.inverterSerialNumbers &&
//         report.inverterSerialNumbers.length > 0
//       ) {
//         doc.moveDown(0.5);
//         doc
//           .font("Helvetica-Bold")
//           .fontSize(8)
//           .fillColor("#64748B")
//           .text("INVERTER SERIAL NUMBERS:");
//         doc
//           .font("Helvetica")
//           .fontSize(8)
//           .fillColor("#0F172A")
//           .text(report.inverterSerialNumbers.join(", "), {
//             width: doc.page.width - doc.page.margins.left * 2,
//           });
//       }

//       // 6. Client Digital Signature
//       const margin = doc.page.margins.left;

//       // Ensure enough space for the signature section
//       if (doc.y + 140 > doc.page.height - doc.page.margins.bottom) {
//         doc.addPage();
//         doc.y = 40;
//       }

//       drawSectionHeader(doc, "6. Customer Acknowledgement & Signature");

//       doc
//         .font("Helvetica")
//         .fontSize(9)
//         .fillColor("#475569")
//         .text(
//           "I acknowledge that the solar installation has been completed and the system has been handed over.",
//           margin,
//           doc.y,
//           {
//             width: doc.page.width - margin * 2,
//           },
//         );

//       doc.moveDown(1);

//       if (
//         report.clientSignature &&
//         typeof report.clientSignature === "string"
//       ) {
//         try {
//           const base64Data = report.clientSignature.includes(",")
//             ? report.clientSignature.split(",")[1]
//             : report.clientSignature;
//           const signatureBuffer = Buffer.from(base64Data, "base64");

//           doc.image(signatureBuffer, margin, doc.y, {
//             fit: [180, 70],
//           });

//           doc.y += 85;
//         } catch (error) {
//           console.error("Failed to add customer signature to PDF:", error);

//           doc
//             .font("Helvetica")
//             .fontSize(9)
//             .fillColor("#64748B")
//             .text("Customer Signature: Not Available");
//         }
//       } else {
//         doc
//           .font("Helvetica")
//           .fontSize(9)
//           .fillColor("#64748B")
//           .text("Customer Signature: Not Provided");
//       }

//       drawFooter(doc);
//       doc.end();
//     } catch (err) {
//       reject(err);
//     }
//   });
// }
/**
 * 2. PROJECT COMPLETION REPORT PDF GENERATOR
 */
export function generateCompletionReportPdfBuffer(
  report: any,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 36,
        bufferPages: true,
      });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const margin = doc.page.margins.left;
      const customer = report.customer || {};
      const project = report.project || {};

      const fmt = (value: any) =>
        value ? new Date(value).toLocaleDateString("en-IN") : "—";

      // Date at the top = date the project was completed
      const dateFormatted = fmt(report.completedAt || report.createdAt);

      // Section numbers count only the sections that are shown
      let sectionNo = 1;
      const nextTitle = (title: string) => `${sectionNo++}. ${title}`;

      // Prints a list of serial numbers starting at the left margin
      const drawSerialList = (label: string, serials: string[]) => {
        if (!serials || serials.length === 0) return;

        if (doc.y + 40 > doc.page.height - 45) {
          doc.addPage();
          doc.y = 40;
        }

        doc.x = margin;
        doc.moveDown(0.5);
        doc
          .font("Helvetica-Bold")
          .fontSize(8)
          .fillColor("#64748B")
          .text(label, margin, doc.y);
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#0F172A")
          .text(serials.join(", "), margin, doc.y, {
            width: doc.page.width - margin * 2,
          });
      };

      drawHeader(
        doc,
        "Project Completion Report",
        "Official Solar Installation & System Commissioning Certificate",
        project.projectCode || `PCR-${report.id.slice(0, 8).toUpperCase()}`,
        dateFormatted,
      );

      // Customer & Service Details
      drawSectionHeader(doc, nextTitle("Customer & Service Details"));
      drawKeyValueGrid(
        doc,
        [
          {
            label: "Customer Name",
            value: report.customerName || customer.name,
          },
          {
            label: "Mobile Number",
            value: report.mobileNumber || customer.phone,
          },
          {
            label: "Installation Address",
            value: report.address || customer.address,
          },
          {
            label: "Service Connection No & Type",
            value: report.serviceConnectionNo,
          },
          { label: "Invoice Number", value: report.invoiceNumber },
          { label: " ", value: report.serviceTariff },
        ],
        2,
      );

      // System Overview
      drawSectionHeader(doc, nextTitle("System Overview"));
      drawKeyValueGrid(
        doc,
        [
          { label: "Project Code", value: project.projectCode || "—" },
          { label: "Project Name", value: project.projectName || "—" },
          { label: "Project Start Date", value: fmt(report.projectStartDate) },
          { label: "Project End Date", value: fmt(report.projectEndDate) },
          { label: "System Type", value: report.systemType },
          { label: "Panel Make", value: report.systemMake },
          {
            label: "System Capacity",
            value: report.systemCapacity || report.capacity,
          },
          {
            label: "Total Solar Panels",
            value: report.totalPanels ? `${report.totalPanels} panels` : "—",
          },
        ],
        2,
      );

      drawSerialList("PANEL SERIAL NUMBERS:", report.panelSerialNumbers);

      // Inverter & Electrical Parameters
      drawSectionHeader(doc, nextTitle("Inverter & Electrical Parameters"));
      drawKeyValueGrid(
        doc,
        [
          { label: "Inverter Make / Model", value: report.inverterMakeModel },
          { label: "Inverter Capacity", value: report.inverterCapacity },
          { label: "Electrical Phase", value: report.phase },
          { label: "Number of MPPT", value: report.numberOfMppt },
          { label: "Open Circuit Voltage (Voc)", value: report.voc },
          { label: "Max Power Voltage (Vmp)", value: report.vmp },
          { label: "Grid Voltage (Vac)", value: report.vac },
          {
            label: "Max Current AC / DC",
            value: `${report.maxCurrentAc || "—"} / ${report.maxCurrentDc || "—"}`,
          },
          { label: "DC Cable Spec", value: report.dcCableSpec },
          { label: "AC Cable Spec", value: report.acCableSpec },
          {
            label: "Series / Parallel Config",
            value: `${report.seriesConfiguration || "—"} / ${report.parallelConfiguration || "—"}`,
          },
        ],
        2,
      );

      drawSerialList("INVERTER SERIAL NUMBERS:", report.inverterSerialNumbers);

      // Battery (only when there is battery data)
      if (
        report.batteryMake ||
        report.batteryCapacity ||
        report.numberOfBatteries ||
        report.batterySerialNumbers?.length > 0
      ) {
        drawSectionHeader(doc, nextTitle("Battery Storage System"));
        drawKeyValueGrid(
          doc,
          [
            { label: "Battery Make", value: report.batteryMake },
            { label: "Battery Capacity", value: report.batteryCapacity },
            { label: "Number of Batteries", value: report.numberOfBatteries },
          ],
          2,
        );

        drawSerialList("BATTERY SERIAL NUMBERS:", report.batterySerialNumbers);
      }

      // Verification Checklist & Site Personnel
      drawSectionHeader(
        doc,
        nextTitle("Verification Checklist & Site Personnel"),
      );
      drawKeyValueGrid(
        doc,
        [
          { label: "Site In-Charge", value: report.siteInChargeName },
          {
            label: "Site Engineer",
            value: report.siteEngineer?.name || report.submittedBy?.name,
          },
          {
            label: "Installation Team",
            value:
              [report.teamMember1, report.teamMember2, report.teamMember3]
                .filter(Boolean)
                .join(", ") || "—",
          },
          { label: "Transport / Vehicle", value: report.vehicleDetails },
          { label: "RMS Details", value: report.rmsDetails },
          { label: "Structure Details", value: report.structureDetails },
          { label: "Earth Resistance & Pit", value: report.earthDetails },
          { label: "Portal Name", value: report.portalName },
          { label: "Portal User ID", value: report.portalUserId },
          { label: "Portal Password", value: report.portalPassword },
        ],
        2,
      );

      // Client Digital Signature
      if (doc.y + 140 > doc.page.height - doc.page.margins.bottom) {
        doc.addPage();
        doc.y = 40;
      }

      drawSectionHeader(doc, nextTitle("Customer Acknowledgement & Signature"));

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#475569")
        .text(
          "I acknowledge that the solar installation has been completed and the system has been handed over.",
          margin,
          doc.y,
          { width: doc.page.width - margin * 2 },
        );

      doc.moveDown(1);

      if (
        report.clientSignature &&
        typeof report.clientSignature === "string"
      ) {
        try {
          const base64Data = report.clientSignature.includes(",")
            ? report.clientSignature.split(",")[1]
            : report.clientSignature;
          const signatureBuffer = Buffer.from(base64Data, "base64");

          doc.image(signatureBuffer, margin, doc.y, { fit: [180, 70] });
          doc.y += 85;
        } catch (error) {
          console.error("Failed to add customer signature to PDF:", error);
          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#64748B")
            .text("Customer Signature: Not Available", margin, doc.y);
        }
      } else {
        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor("#64748B")
          .text("Customer Signature: Not Provided", margin, doc.y);
      }

      drawFooter(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * 3. STOCK OUT SLIP / DELIVERY CHALLAN PDF GENERATOR
 */
export function generateStockOutPdfBuffer(issue: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 36,
        bufferPages: true,
      });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const project = issue.project || {};
      const customer = project.customer || {};
      const dateFormatted = issue.issuedAt
        ? new Date(issue.issuedAt).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "—";

      drawHeader(
        doc,
        "Delivery Challan / Stock Out Slip",
        "Material Dispatch & Project Inventory Movement Voucher",
        issue.issueNumber || "CHALLAN",
        dateFormatted.split(",")[0],
      );

      // 1. Dispatch & Consignee Details
      drawSectionHeader(doc, "1. Dispatch & Delivery Details");
      drawKeyValueGrid(
        doc,
        [
          { label: "Challan / Issue No", value: issue.issueNumber },
          { label: "Dispatch Date & Time", value: dateFormatted },
          {
            label: "Project Code & Name",
            value: `${project.projectCode || "—"} · ${project.projectName || "—"}`,
          },
          { label: "Customer / Consignee", value: customer.name || "—" },
          {
            label: "Delivery Address",
            value: issue.deliveryAddress || customer.address || "Project Site",
          },
          {
            label: "Issued By (Warehouse)",
            value: issue.issuedBy?.name || "Warehouse In-Charge",
          },
        ],
        2,
      );

      // 2. Transport & Logistics Details
      drawSectionHeader(doc, "2. Logistics & Receiver Verification");
      drawKeyValueGrid(
        doc,
        [
          { label: "Delivery Person Name", value: issue.deliveryPersonName },
          { label: "Delivery Person Phone", value: issue.deliveryPersonPhone },
          { label: "Vehicle Number", value: issue.deliveryVehicleNo },
          { label: "Received By (Site Rep)", value: issue.receivedByName },
          { label: "Receiver Phone", value: issue.receivedByPhone },
          {
            label: "Dispatch Remarks",
            value: issue.remarks || "Materials dispatched in good condition",
          },
        ],
        2,
      );

      // 3. Materials Table
      drawSectionHeader(doc, "3. Dispatched Materials List");
      const margin = doc.page.margins.left;
      const pageWidth = doc.page.width - margin * 2;

      // Table Header
      const colSNo = 30;
      const colQty = 80;
      const colUnit = 60;
      const colBrand = 100;
      const colName = pageWidth - (colSNo + colQty + colUnit + colBrand);

      let tableY = doc.y;
      doc.rect(margin, tableY, pageWidth, 20).fill("#1D6FA4");
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#FFFFFF");
      doc.text("#", margin + 6, tableY + 5, { width: colSNo });
      doc.text("Material Description", margin + colSNo + 6, tableY + 5, {
        width: colName,
      });
      doc.text("Brand / Category", margin + colSNo + colName + 6, tableY + 5, {
        width: colBrand,
      });
      doc.text(
        "Quantity",
        margin + colSNo + colName + colBrand + 6,
        tableY + 5,
        { width: colQty, align: "right" },
      );
      doc.text(
        "Unit",
        margin + colSNo + colName + colBrand + colQty + 6,
        tableY + 5,
        { width: colUnit - 10, align: "center" },
      );

      tableY += 20;

      const items: any[] = issue.items || [];
      if (items.length === 0) {
        doc
          .rect(margin, tableY, pageWidth, 24)
          .fillAndStroke("#F8FAFC", "#E2E8F0");
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#64748B")
          .text(
            "No material items recorded for this dispatch slip.",
            margin + 10,
            tableY + 7,
          );
        tableY += 24;
      } else {
        items.forEach((item, index) => {
          if (tableY > doc.page.height - 70) {
            doc.addPage();
            tableY = 40;
          }

          const isEven = index % 2 === 0;
          const rowBg = isEven ? "#FFFFFF" : "#F8FAFC";
          doc
            .rect(margin, tableY, pageWidth, 22)
            .fillAndStroke(rowBg, "#E2E8F0");

          const material = item.inventory?.material || {};
          const brandName = material.brand?.name || "—";
          const categoryName = material.category?.name || "—";
          const brandCategory =
            brandName !== "—" ? `${brandName} (${categoryName})` : categoryName;

          doc.font("Helvetica").fontSize(8).fillColor("#0F172A");
          doc.text(String(index + 1), margin + 6, tableY + 6, {
            width: colSNo,
          });
          doc
            .font("Helvetica-Bold")
            .text(material.name || "Item", margin + colSNo + 6, tableY + 6, {
              width: colName - 10,
            });
          doc
            .font("Helvetica")
            .fontSize(7.5)
            .fillColor("#475569")
            .text(brandCategory, margin + colSNo + colName + 6, tableY + 6, {
              width: colBrand - 10,
            });
          doc
            .font("Helvetica-Bold")
            .fontSize(8)
            .fillColor("#0F172A")
            .text(
              String(item.issuedQty ?? 0),
              margin + colSNo + colName + colBrand + 6,
              tableY + 6,
              { width: colQty, align: "right" },
            );
          doc
            .font("Helvetica")
            .fontSize(8)
            .fillColor("#475569")
            .text(
              material.unit || "Pcs",
              margin + colSNo + colName + colBrand + colQty + 6,
              tableY + 6,
              { width: colUnit - 10, align: "center" },
            );

          tableY += 22;
        });
      }

      doc.y = tableY + 15;

      // 4. Signatures / Handover Section
      if (doc.y > doc.page.height - 80) {
        doc.addPage();
        doc.y = 40;
      }

      const sigWidth = 140;
      const spacing = (pageWidth - sigWidth * 3) / 2;
      const sigY = doc.y + 15;

      // Sign 1
      doc
        .strokeColor("#CBD5E1")
        .lineWidth(1)
        .moveTo(margin, sigY)
        .lineTo(margin + sigWidth, sigY)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor("#64748B")
        .text("Dispatched By (Warehouse)", margin, sigY + 5);
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#0F172A")
        .text(issue.issuedBy?.name || "Store Manager", margin, sigY + 15);

      // Sign 2
      const sig2X = margin + sigWidth + spacing;
      doc
        .strokeColor("#CBD5E1")
        .lineWidth(1)
        .moveTo(sig2X, sigY)
        .lineTo(sig2X + sigWidth, sigY)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor("#64748B")
        .text("Delivered By (Driver / Carrier)", sig2X, sigY + 5);
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#0F172A")
        .text(issue.deliveryPersonName || "Driver", sig2X, sigY + 15);

      // Sign 3
      const sig3X = margin + (sigWidth + spacing) * 2;
      doc
        .strokeColor("#CBD5E1")
        .lineWidth(1)
        .moveTo(sig3X, sigY)
        .lineTo(sig3X + sigWidth, sigY)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor("#64748B")
        .text("Received By (Site Receiver)", sig3X, sigY + 5);
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#0F172A")
        .text(issue.receivedByName || "Site Engineer", sig3X, sigY + 15);

      drawFooter(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
