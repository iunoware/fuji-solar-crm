// src\app\api\materials\export\route.ts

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
    const categoryId = searchParams.get("categoryId")?.trim() ?? "";
    const brandId = searchParams.get("brandId")?.trim() ?? "";

    const materials = await prisma.material.findMany({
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
        ...(categoryId && {
          categoryId,
        }),
        ...(brandId && {
          brandId,
        }),
      },
      include: {
        category: {
          select: {
            name: true,
          },
        },
        brand: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    const columns = [
      { header: "Material ID", key: "id", width: 36 },
      { header: "Material Name", key: "name", width: 28 },
      { header: "Category", key: "category", width: 22 },
      { header: "Brand", key: "brand", width: 22 },
      { header: "Unit of Measurement", key: "unit", width: 18 },
      { header: "Requires Serial Number", key: "requiresSerial", width: 20 },
      { header: "Status", key: "status", width: 14 },
      { header: "Created Date", key: "createdAt", width: 16 },
      { header: "Updated Date", key: "updatedAt", width: 16 },
    ];

    const rows = materials.map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category?.name || "—",
      brand: m.brand?.name || "—",
      unit: m.unit || "—",
      requiresSerial: m.requiresSerialNumber ? "Yes" : "No",
      status: m.isActive ? "Active" : "Inactive",
      createdAt: formatDateForExport(m.createdAt),
      updatedAt: formatDateForExport(m.updatedAt),
    }));

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `FUJI-SOLAR-Materials-${todayStr}.xlsx`;

    return generateExcelResponse("Materials", columns, rows, filename);
  } catch (error: unknown) {
    console.error("Error exporting materials:", error);
    const message =
      error instanceof Error ? error.message : "Failed to export material data";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      { error: message || "Failed to export material data" },
      { status },
    );
  }
}
