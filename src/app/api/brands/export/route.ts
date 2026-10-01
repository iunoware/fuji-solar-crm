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
    const categoryId = searchParams.get("categoryId")?.trim() || "all";

    const brands = await prisma.brand.findMany({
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
        ...(categoryId !== "all" && {
          categories: {
            some: {
              id: categoryId,
            },
          },
        }),
      },
      include: {
        categories: {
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
      { header: "Brand ID", key: "id", width: 36 },
      { header: "Brand Name", key: "name", width: 26 },
      { header: "Status", key: "status", width: 14 },
      { header: "Associated Categories", key: "categories", width: 36 },
      { header: "Created Date", key: "createdAt", width: 16 },
      { header: "Updated Date", key: "updatedAt", width: 16 },
    ];

    const rows = brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      status: brand.isActive ? "Active" : "Inactive",
      categories: brand.categories.map((c) => c.name).join(", ") || "—",
      createdAt: formatDateForExport(brand.createdAt),
      updatedAt: formatDateForExport(brand.updatedAt),
    }));

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `FUJI-SOLAR-Brands-${todayStr}.xlsx`;

    return generateExcelResponse("Brands", columns, rows, filename);
  } catch (error: unknown) {
    console.error("Error exporting brands:", error);
    const message = error instanceof Error ? error.message : "Failed to export brand data";
    const status =
      message === "UNAUTHORIZED"
        ? 401
        : message === "FORBIDDEN"
        ? 403
        : 500;

    return NextResponse.json(
      { error: message || "Failed to export brand data" },
      { status }
    );
  }
}
