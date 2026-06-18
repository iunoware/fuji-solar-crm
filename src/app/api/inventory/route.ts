// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { getCurrentUser } from "@/lib/current-user";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// export async function GET(request: Request) {
//   try {
//     const user = getCurrentUser();
//     if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     const { searchParams } = new URL(request.url);
//     const queryCityId = searchParams.get("cityId");
//     const materialName = searchParams.get("materialName");
//     const brand = searchParams.get("brand");
//     const specification = searchParams.get("specification");
//     const lowStockOnly = searchParams.get("lowStockOnly") === "true";
//     const isActiveParam = searchParams.get("isActive");

//     let isActiveFilter: boolean | undefined = undefined;
//     if (isActiveParam === "true") {
//       isActiveFilter = true;
//     } else if (isActiveParam === "false") {
//       isActiveFilter = false;
//     }

//     let cityId: string | undefined = undefined;
//     if (user.role === "CITY_ADMIN") {
//       if (user.cityId) {
//         cityId = user.cityId;
//       } else {
//         return NextResponse.json([]);
//       }
//     } else if (queryCityId && queryCityId !== "all") {
//       cityId = queryCityId;
//     }

//     const items = await prisma.inventory.findMany({
//       where: {
//         cityId: cityId || undefined,
//         isActive: isActiveFilter,
//         brand: brand ? { contains: brand, mode: "insensitive" } : undefined,
//         specification: specification
//           ? { contains: specification, mode: "insensitive" }
//           : undefined,
//         material: materialName
//           ? {
//               name: { contains: materialName, mode: "insensitive" },
//             }
//           : undefined,
//       },
//       include: {
//         material: true,
//         city: true,
//       },
//       orderBy: {
//         updatedAt: "desc",
//       },
//     });

//     let result = items.map((item) => ({
//       ...item,
//       quantity: Number(item.quantity),
//       minimumStock: item.minimumStock ? Number(item.minimumStock) : null,
//       purchaseCost: item.purchaseCost ? Number(item.purchaseCost) : null,
//     }));

//     if (lowStockOnly) {
//       result = result.filter((item) => item.quantity <= (item.minimumStock ?? 0));
//     }

//     return NextResponse.json(serialize(result));
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";
//     return NextResponse.json({ error: message }, { status: 500 });
//   }
// }

// export async function POST(request: Request) {
//   try {
//     const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const body = await request.json();
//     const {
//       materialId,
//       brand,
//       specification,
//       minimumStock,
//       purchaseCost,
//       openingQuantity,
//       isActive,
//     } = body;
//     let { cityId } = body;

//     if (user.role === "CITY_ADMIN") {
//       if (!user.cityId) {
//         return NextResponse.json({ error: "User has no city assigned" }, { status: 403 });
//       }
//       cityId = user.cityId;
//     }

//     if (!cityId || !materialId || !brand) {
//       return NextResponse.json(
//         { error: "City, Material, and Brand are required fields" },
//         { status: 400 },
//       );
//     }

//     const normOpeningQty = Number(openingQuantity) || 0;
//     if (normOpeningQty < 0) {
//       return NextResponse.json(
//         { error: "Opening quantity cannot be negative" },
//         { status: 400 },
//       );
//     }

//     const normMinStock =
//       minimumStock !== undefined && minimumStock !== null ? Number(minimumStock) : 0;
//     if (normMinStock < 0) {
//       return NextResponse.json(
//         { error: "Minimum stock cannot be negative" },
//         { status: 400 },
//       );
//     }

//     const normPurchaseCost =
//       purchaseCost !== undefined && purchaseCost !== null ? Number(purchaseCost) : null;
//     if (normPurchaseCost !== null && normPurchaseCost < 0) {
//       return NextResponse.json(
//         { error: "Purchase cost cannot be negative" },
//         { status: 400 },
//       );
//     }

//     const cleanSpec = specification ? specification.trim() : null;

//     // Check unique constraint: cityId, materialId, brand, specification
//     const existing = await prisma.inventory.findFirst({
//       where: {
//         cityId,
//         materialId,
//         brand: { equals: brand, mode: "insensitive" },
//         specification: cleanSpec ? { equals: cleanSpec, mode: "insensitive" } : null,
//       },
//     });

//     if (existing) {
//       return NextResponse.json(
//         {
//           error:
//             "Inventory item for this combination of City, Material, Brand, and Specification already exists.",
//         },
//         { status: 400 },
//       );
//     }

//     const createdItem = await prisma.$transaction(async (tx) => {
//       const inventory = await tx.inventory.create({
//         data: {
//           cityId,
//           materialId,
//           brand,
//           specification: cleanSpec,
//           minimumStock: normMinStock,
//           purchaseCost: normPurchaseCost,
//           quantity: normOpeningQty,
//           isActive: isActive !== undefined ? isActive : true,
//         },
//         include: {
//           material: true,
//           city: true,
//         },
//       });

//       if (normOpeningQty > 0) {
//         await tx.inventoryTransaction.create({
//           data: {
//             inventoryId: inventory.id,
//             type: "STOCK_IN",
//             quantity: normOpeningQty,
//             remarks: "Opening Stock initialization",
//             createdById: user.id,
//           },
//         });
//       }

//       return inventory;
//     });

//     const result = {
//       ...createdItem,
//       quantity: Number(createdItem.quantity),
//       minimumStock: createdItem.minimumStock ? Number(createdItem.minimumStock) : null,
//       purchaseCost: createdItem.purchaseCost ? Number(createdItem.purchaseCost) : null,
//     };

//     return NextResponse.json(serialize(result));
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";
//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//     return NextResponse.json({ error: message }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

const inventoryInclude = {
  city: true,
  material: {
    include: {
      category: true,
      brand: true,
    },
  },
};

export async function GET(request: Request) {
  try {
    const user = getCurrentUser();

    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const requestedCityId = searchParams.get("cityId");

    let cityId: string | undefined;

    if (user.role === "SUPER_ADMIN") {
      if (requestedCityId && requestedCityId !== "all") {
        cityId = requestedCityId;
      }
    } else {
      if (!user.cityId) {
        return NextResponse.json([]);
      }

      cityId = user.cityId;
    }

    const inventory = await prisma.inventory.findMany({
      where: {
        cityId,
        deletedAt: null,
      },
      include: inventoryInclude,
      orderBy: {
        updatedAt: "desc",
      },
    });

    const result = inventory.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      minimumStock: Number(item.minimumStock),
      purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
    }));

    return NextResponse.json({ inventory: serialize(result) });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const body = await request.json();

    const { materialId, openingQuantity, minimumStock, purchaseCost, remarks, isActive } =
      body;

    let { cityId } = body;

    if (user.role === "CITY_ADMIN") {
      if (!user.cityId) {
        return NextResponse.json({ error: "User has no city assigned" }, { status: 403 });
      }

      cityId = user.cityId;
    }

    if (!cityId || !materialId) {
      return NextResponse.json(
        { error: "City and material are required" },
        { status: 400 },
      );
    }

    const quantity = Number(openingQuantity ?? 0);
    const minStock = Number(minimumStock ?? 0);

    const cost =
      purchaseCost === "" || purchaseCost === null || purchaseCost === undefined
        ? null
        : Number(purchaseCost);

    if (Number.isNaN(quantity) || quantity < 0) {
      return NextResponse.json(
        { error: "Opening quantity must be zero or greater" },
        { status: 400 },
      );
    }

    if (Number.isNaN(minStock) || minStock < 0) {
      return NextResponse.json(
        { error: "Minimum stock must be zero or greater" },
        { status: 400 },
      );
    }

    if (cost !== null && (Number.isNaN(cost) || cost < 0)) {
      return NextResponse.json(
        { error: "Purchase cost must be zero or greater" },
        { status: 400 },
      );
    }

    const city = await prisma.city.findUnique({
      where: { id: cityId },
    });

    if (!city) {
      return NextResponse.json({ error: "City not found" }, { status: 404 });
    }

    if (!city.isActive) {
      return NextResponse.json(
        { error: "Cannot add inventory to an inactive city" },
        { status: 400 },
      );
    }

    const material = await prisma.material.findUnique({
      where: { id: materialId },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    if (!material.isActive) {
      return NextResponse.json(
        { error: "Cannot add an inactive material" },
        { status: 400 },
      );
    }

    const existing = await prisma.inventory.findUnique({
      where: {
        cityId_materialId: {
          cityId,
          materialId,
        },
      },
    });

    if (existing && !existing.deletedAt) {
      return NextResponse.json(
        {
          error: "This material already exists in the selected city's inventory",
        },
        { status: 409 },
      );
    }

    const inventory = await prisma.$transaction(async (tx) => {
      let savedInventory;

      if (existing) {
        savedInventory = await tx.inventory.update({
          where: { id: existing.id },
          data: {
            quantity,
            minimumStock: minStock,
            purchaseCost: cost,
            isActive: isActive ?? true,
            deletedAt: null,
            deletedById: null,
            deleteReason: null,
          },
          include: inventoryInclude,
        });
      } else {
        savedInventory = await tx.inventory.create({
          data: {
            cityId,
            materialId,
            quantity,
            minimumStock: minStock,
            purchaseCost: cost,
            isActive: isActive ?? true,
          },
          include: inventoryInclude,
        });
      }

      if (quantity > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: savedInventory.id,
            type: "STOCK_IN",
            quantity,
            remarks: remarks?.trim() || "Opening stock",
            createdById: user.id,
          },
        });
      }

      return savedInventory;
    });

    const result = {
      ...inventory,
      quantity: Number(inventory.quantity),
      minimumStock: Number(inventory.minimumStock),
      purchaseCost:
        inventory.purchaseCost !== null ? Number(inventory.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result), { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
