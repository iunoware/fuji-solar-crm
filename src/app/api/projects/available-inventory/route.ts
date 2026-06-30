import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const cityId = searchParams.get("cityId");

    if (!cityId) {
      return NextResponse.json({ error: "City ID is required" }, { status: 400 });
    }

    if (user.role !== "SUPER_ADMIN" && user.cityId !== cityId) {
      return NextResponse.json(
        { error: "Access denied to this city's inventory" },
        { status: 403 },
      );
    }

    const inventory = await prisma.inventory.findMany({
      where: {
        cityId,
        deletedAt: null,
        isActive: true,
        quantity: {
          gt: 0,
        },
        material: {
          isActive: true,
        },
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

    const result = inventory.map((item) => ({
      id: item.id,
      cityId: item.cityId,
      materialId: item.materialId,
      quantity: Number(item.quantity),
      purchaseCost: item.purchaseCost === null ? null : Number(item.purchaseCost),
      minimumStock: item.minimumStock === null ? null : Number(item.minimumStock),
      material: {
        id: item.material.id,
        name: item.material.name,
        unit: item.material.unit,
        category: {
          id: item.material.category.id,
          name: item.material.category.name,
        },
        brand: {
          id: item.material.brand.id,
          name: item.material.brand.name,
        },
      },
    }));

    return NextResponse.json({
      inventory: serialize(result),
    });
  } catch (error: unknown) {
    console.error("GET /api/projects/available-inventory error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load available inventory" },
      { status: 500 },
    );
  }
}
