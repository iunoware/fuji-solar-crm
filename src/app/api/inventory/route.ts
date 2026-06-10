import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";
import { getCurrentUser } from "@/src/lib/current-user";
import { requireRole } from "@/src/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(request: Request) {
  try {
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const queryCityId = searchParams.get("cityId");
    const materialName = searchParams.get("materialName");
    const brand = searchParams.get("brand");
    const specification = searchParams.get("specification");
    const lowStockOnly = searchParams.get("lowStockOnly") === "true";
    const isActiveParam = searchParams.get("isActive");

    let isActiveFilter: boolean | undefined = undefined;
    if (isActiveParam === "true") {
      isActiveFilter = true;
    } else if (isActiveParam === "false") {
      isActiveFilter = false;
    }

    let cityId: string | undefined = undefined;
    if (user.role === "CITY_ADMIN") {
      if (user.cityId) {
        cityId = user.cityId;
      } else {
        return NextResponse.json([]);
      }
    } else if (queryCityId && queryCityId !== "all") {
      cityId = queryCityId;
    }

    const items = await prisma.inventory.findMany({
      where: {
        cityId: cityId || undefined,
        isActive: isActiveFilter,
        brand: brand ? { contains: brand, mode: "insensitive" } : undefined,
        specification: specification
          ? { contains: specification, mode: "insensitive" }
          : undefined,
        material: materialName
          ? {
              name: { contains: materialName, mode: "insensitive" },
            }
          : undefined,
      },
      include: {
        material: true,
        city: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    let result = items.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      minimumStock: item.minimumStock ? Number(item.minimumStock) : null,
      purchaseCost: item.purchaseCost ? Number(item.purchaseCost) : null,
    }));

    if (lowStockOnly) {
      result = result.filter((item) => item.quantity <= (item.minimumStock ?? 0));
    }

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const {
      materialId,
      brand,
      specification,
      minimumStock,
      purchaseCost,
      openingQuantity,
      isActive,
    } = body;
    let { cityId } = body;

    if (user.role === "CITY_ADMIN") {
      if (!user.cityId) {
        return NextResponse.json({ error: "User has no city assigned" }, { status: 403 });
      }
      cityId = user.cityId;
    }

    if (!cityId || !materialId || !brand) {
      return NextResponse.json(
        { error: "City, Material, and Brand are required fields" },
        { status: 400 },
      );
    }

    const normOpeningQty = Number(openingQuantity) || 0;
    if (normOpeningQty < 0) {
      return NextResponse.json(
        { error: "Opening quantity cannot be negative" },
        { status: 400 },
      );
    }

    const normMinStock =
      minimumStock !== undefined && minimumStock !== null ? Number(minimumStock) : 0;
    if (normMinStock < 0) {
      return NextResponse.json(
        { error: "Minimum stock cannot be negative" },
        { status: 400 },
      );
    }

    const normPurchaseCost =
      purchaseCost !== undefined && purchaseCost !== null ? Number(purchaseCost) : null;
    if (normPurchaseCost !== null && normPurchaseCost < 0) {
      return NextResponse.json(
        { error: "Purchase cost cannot be negative" },
        { status: 400 },
      );
    }

    const cleanSpec = specification ? specification.trim() : null;

    // Check unique constraint: cityId, materialId, brand, specification
    const existing = await prisma.inventory.findFirst({
      where: {
        cityId,
        materialId,
        brand: { equals: brand, mode: "insensitive" },
        specification: cleanSpec ? { equals: cleanSpec, mode: "insensitive" } : null,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "Inventory item for this combination of City, Material, Brand, and Specification already exists.",
        },
        { status: 400 },
      );
    }

    const createdItem = await prisma.$transaction(async (tx) => {
      const inventory = await tx.inventory.create({
        data: {
          cityId,
          materialId,
          brand,
          specification: cleanSpec,
          minimumStock: normMinStock,
          purchaseCost: normPurchaseCost,
          quantity: normOpeningQty,
          isActive: isActive !== undefined ? isActive : true,
        },
        include: {
          material: true,
          city: true,
        },
      });

      if (normOpeningQty > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inventory.id,
            type: "STOCK_IN",
            quantity: normOpeningQty,
            remarks: "Opening Stock initialization",
            createdById: user.id,
          },
        });
      }

      return inventory;
    });

    const result = {
      ...createdItem,
      quantity: Number(createdItem.quantity),
      minimumStock: createdItem.minimumStock ? Number(createdItem.minimumStock) : null,
      purchaseCost: createdItem.purchaseCost ? Number(createdItem.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
