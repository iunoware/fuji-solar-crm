import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { generateExcelResponse, formatDateForExport } from "@/lib/excel-export";

export async function GET(request: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status") ?? "all";

    const categories = await prisma.materialCategory.findMany({
      where: {
        ...(search && {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }),
        ...(status === "active" && {
          isActive: true,
        }),
        ...(status === "inactive" && {
          isActive: false,
        }),
      },
      include: {
        brands: {
          select: {
            name: true,
          },
          orderBy: {
            name: "asc",
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    const columns = [
      { header: "Category ID", key: "id", width: 36 },
      { header: "Category Name", key: "name", width: 28 },
      { header: "Status", key: "status", width: 14 },
      { header: "Associated Brands", key: "brands", width: 36 },
      { header: "Created Date", key: "createdAt", width: 16 },
      { header: "Updated Date", key: "updatedAt", width: 16 },
    ];

    const rows = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      status: cat.isActive ? "Active" : "Inactive",
      brands: cat.brands.map((b) => b.name).join(", ") || "—",
      createdAt: formatDateForExport(cat.createdAt),
      updatedAt: formatDateForExport(cat.updatedAt),
    }));

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `FUJI-SOLAR-Categories-${todayStr}.xlsx`;

    return generateExcelResponse("Material Categories", columns, rows, filename);
  } catch (error: unknown) {
    console.error("Error exporting material categories:", error);
    const message = error instanceof Error ? error.message : "Failed to export category data";
    const status =
      message === "UNAUTHORIZED"
        ? 401
        : message === "FORBIDDEN"
        ? 403
        : 500;

    return NextResponse.json(
      { error: message || "Failed to export category data" },
      { status }
    );
  }
}
