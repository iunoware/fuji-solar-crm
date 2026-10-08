import ExcelJS from "exceljs";
import { NextResponse } from "next/server";

export interface ExcelColumn {
  header: string;
  key: string;
  width?: number;
}

export async function generateExcelResponse<T extends Record<string, unknown>>(
  worksheetName: string,
  columns: ExcelColumn[],
  rows: T[],
  filename: string
): Promise<NextResponse> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "FUJI SOLAR CRM";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(worksheetName);

  worksheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width || 20,
  }));

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = {
      name: "Segoe UI",
      size: 10,
      bold: true,
      color: { argb: "FFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "1D6FA4" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "left",
      indent: 1,
    };
  });

  // Populate data rows
  rows.forEach((rowData) => {
    const row = worksheet.addRow(rowData);
    row.height = 20;
    row.eachCell((cell) => {
      cell.font = {
        name: "Segoe UI",
        size: 10,
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: "left",
        indent: 1,
      };
    });
  });

  // Auto-adjust column widths
  worksheet.columns.forEach((col) => {
    let maxLen = 0;
    col.eachCell?.({ includeEmpty: true }, (cell) => {
      const str = String(cell.value ?? "");
      if (str.length > maxLen) maxLen = str.length;
    });
    col.width = Math.max(maxLen + 4, col.width || 15);
  });

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export function formatDateForExport(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "—";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}
