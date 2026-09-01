import PDFDocument from "pdfkit";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StockStatus = "IN STOCK" | "LOW STOCK" | "OUT OF STOCK" | "INACTIVE";

type InventoryExportRow = {
  materialName: string;
  categoryName: string;
  brandName: string;
  unit: string;
  quantity: number;
  minimumStock: number;
  purchaseCost: number;
  stockValue: number;
  stockStatus: StockStatus;
  isActive: boolean;
};

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function authErrorResponse(error: unknown) {
  if (!(error instanceof Error)) {
    return null;
  }

  if (error.message === "UNAUTHORIZED") {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }

  if (error.message === "FORBIDDEN") {
    return NextResponse.json(
      {
        error: "Forbidden",
      },
      {
        status: 403,
      },
    );
  }

  return null;
}

function getStockStatus(item: {
  quantity: number;
  minimumStock: number;
  isActive: boolean;
}): StockStatus {
  if (!item.isActive) {
    return "INACTIVE";
  }

  if (item.quantity <= 0) {
    return "OUT OF STOCK";
  }

  if (item.quantity <= item.minimumStock) {
    return "LOW STOCK";
  }

  return "IN STOCK";
}

function formatCurrency(value: number) {
  return `Rs. ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

function getFileDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function matchesExactFilter(value: string, filter: string) {
  return filter === "all" || value === filter;
}

async function getFilteredInventory(
  searchParams: URLSearchParams,
): Promise<InventoryExportRow[]> {
  const search = searchParams.get("search")?.trim().toLowerCase() ?? "";

  const statusFilter = searchParams.get("status") ?? "all";

  const stockStatusFilter = searchParams.get("stockStatus") ?? "all";

  const categoryFilter = searchParams.get("category") ?? "all";

  const brandFilter = searchParams.get("brand") ?? "all";

  const inventory = await prisma.inventory.findMany({
    where: {
      deletedAt: null,
    },
    include: {
      material: {
        include: {
          category: true,
          brand: true,
        },
      },
    },
    orderBy: [
      {
        material: {
          category: {
            name: "asc",
          },
        },
      },
      {
        material: {
          name: "asc",
        },
      },
    ],
  });

  return inventory
    .map((item) => {
      const quantity = Number(item.quantity);

      const minimumStock = item.minimumStock === null ? 0 : Number(item.minimumStock);

      const purchaseCost = item.purchaseCost === null ? 0 : Number(item.purchaseCost);

      const stockStatus = getStockStatus({
        quantity,
        minimumStock,
        isActive: item.isActive,
      });

      return {
        materialName: item.material.name,
        categoryName: item.material.category.name,
        brandName: item.material.brand.name,
        unit: item.material.unit,
        quantity,
        minimumStock,
        purchaseCost,
        stockValue: quantity * purchaseCost,
        stockStatus,
        isActive: item.isActive,
      };
    })
    .filter((item) => {
      const matchesSearch =
        !search ||
        item.materialName.toLowerCase().includes(search) ||
        item.categoryName.toLowerCase().includes(search) ||
        item.brandName.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      const matchesStockStatus =
        stockStatusFilter === "all" ||
        (stockStatusFilter === "in-stock" && item.stockStatus === "IN STOCK") ||
        (stockStatusFilter === "low-stock" && item.stockStatus === "LOW STOCK") ||
        (stockStatusFilter === "out-of-stock" && item.stockStatus === "OUT OF STOCK");

      const matchesCategory = matchesExactFilter(item.categoryName, categoryFilter);

      const matchesBrand = matchesExactFilter(item.brandName, brandFilter);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStockStatus &&
        matchesCategory &&
        matchesBrand
      );
    });
}

function generateInventoryPdf(rows: InventoryExportRow[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 25,
      bufferPages: true,
    });

    const chunks: Buffer[] = [];

    document.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });

    document.on("end", () => {
      resolve(Buffer.concat(chunks));
    });

    document.on("error", reject);

    const pageWidth =
      document.page.width - document.page.margins.left - document.page.margins.right;

    const tableLeft = document.page.margins.left;

    const rowHeight = 24;

    const columns = [
      {
        label: "Material",
        width: 120,
      },
      {
        label: "Category",
        width: 85,
      },
      {
        label: "Brand",
        width: 80,
      },
      {
        label: "Unit",
        width: 45,
      },
      {
        label: "Current",
        width: 60,
      },
      {
        label: "Minimum",
        width: 60,
      },
      {
        label: "Cost/Piece",
        width: 85,
      },
      {
        label: "Stock Value",
        width: 90,
      },
      {
        label: "Status",
        width: 80,
      },
    ];

    function drawReportHeader() {
      document
        .font("Helvetica-Bold")
        .fontSize(17)
        .fillColor("#111827")
        .text("FUJI SOLAR CRM", {
          align: "center",
        });

      document
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor("#1D6FA4")
        .text("Madurai HQ Inventory Stock Report", {
          align: "center",
        });

      document.moveDown(0.4);

      document
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#6B7280")
        .text(`Generated on: ${new Date().toLocaleString("en-IN")}`, {
          align: "center",
        });

      document.moveDown(1);
    }

    function drawTableHeader(y: number) {
      document.rect(tableLeft, y, pageWidth, rowHeight).fill("#1D6FA4");

      let x = tableLeft;

      for (const column of columns) {
        document
          .font("Helvetica-Bold")
          .fontSize(7)
          .fillColor("#FFFFFF")
          .text(column.label, x + 4, y + 8, {
            width: column.width - 8,
            lineBreak: false,
            ellipsis: true,
          });

        x += column.width;
      }

      return y + rowHeight;
    }

    function addNewPage() {
      document.addPage({
        size: "A4",
        layout: "landscape",
        margin: 25,
      });

      drawReportHeader();

      return drawTableHeader(document.y);
    }

    drawReportHeader();

    let y = drawTableHeader(document.y);

    rows.forEach((item, index) => {
      if (y + rowHeight > document.page.height - document.page.margins.bottom - 20) {
        y = addNewPage();
      }

      if (index % 2 !== 0) {
        document.rect(tableLeft, y, pageWidth, rowHeight).fill("#F3F4F6");
      }

      const values = [
        item.materialName,
        item.categoryName,
        item.brandName,
        item.unit,
        item.quantity.toLocaleString("en-IN"),
        item.minimumStock.toLocaleString("en-IN"),
        formatCurrency(item.purchaseCost),
        formatCurrency(item.stockValue),
        item.stockStatus,
      ];

      let x = tableLeft;

      values.forEach((value, columnIndex) => {
        document
          .font("Helvetica")
          .fontSize(7)
          .fillColor("#111827")
          .text(String(value), x + 4, y + 8, {
            width: columns[columnIndex].width - 8,
            align: columnIndex >= 4 && columnIndex <= 7 ? "right" : "left",
            lineBreak: false,
            ellipsis: true,
          });

        x += columns[columnIndex].width;
      });

      document
        .rect(tableLeft, y, pageWidth, rowHeight)
        .lineWidth(0.4)
        .strokeColor("#D1D5DB")
        .stroke();

      y += rowHeight;
    });

    const totalStockValue = rows.reduce((total, item) => total + item.stockValue, 0);

    if (y + 45 > document.page.height - document.page.margins.bottom) {
      y = addNewPage();
    }

    document
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#111827")
      .text(`Total inventory items: ${rows.length}`, tableLeft, y + 12);

    document.text(
      `Estimated stock value: ${formatCurrency(totalStockValue)}`,
      tableLeft + 330,
      y + 12,
      {
        width: pageWidth - 330,
        align: "right",
      },
    );

    const pageRange = document.bufferedPageRange();

    for (
      let pageIndex = pageRange.start;
      pageIndex < pageRange.start + pageRange.count;
      pageIndex += 1
    ) {
      document.switchToPage(pageIndex);

      document
        .font("Helvetica")
        .fontSize(7)
        .fillColor("#6B7280")
        .text(
          `Page ${pageIndex + 1} of ${pageRange.count}`,
          document.page.margins.left,
          document.page.height - 18,
          {
            width:
              document.page.width -
              document.page.margins.left -
              document.page.margins.right,
            align: "center",
          },
        );
    }

    document.end();
  });
}

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);

    const rows = await getFilteredInventory(searchParams);

    if (rows.length === 0) {
      throw new ApiError(404, "No inventory records found for the selected filters");
    }

    const pdfBuffer = await generateInventoryPdf(rows);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="fuji_inventory_${getFileDate()}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json(
        {
          error: error.message,
        },
        {
          status: error.status,
        },
      );
    }

    console.error("GET /api/inventory/export/pdf error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to generate inventory PDF";

    console.error("GET /api/inventory/export/pdf error:", error);

    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 500,
      },
    );
  }
}
