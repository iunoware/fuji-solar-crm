// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// const inventoryInclude = {
//   city: true,
//   material: {
//     include: {
//       category: true,
//       brand: true,
//     },
//   },
// };

// export async function GET(request: Request) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

//     const { searchParams } = new URL(request.url);
//     const requestedCityId = searchParams.get("cityId");

//     let cityId: string | undefined;

//     if (user.role === "SUPER_ADMIN") {
//       if (requestedCityId && requestedCityId !== "all") {
//         cityId = requestedCityId;
//       }
//     } else {
//       if (!user.cityId) {
//         return NextResponse.json({ inventory: [] });
//       }

//       cityId = user.cityId;
//     }

//     const inventory = await prisma.inventory.findMany({
//       where: {
//         cityId,
//         deletedAt: null,
//       },
//       include: inventoryInclude,
//       orderBy: {
//         updatedAt: "desc",
//       },
//     });

//     const result = inventory.map((item) => ({
//       ...item,
//       quantity: Number(item.quantity),
//       minimumStock: Number(item.minimumStock),
//       purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
//     }));

//     return NextResponse.json({ inventory: serialize(result) });
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function POST(request: Request) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const body = await request.json();

//     const { materialId, openingQuantity, minimumStock, purchaseCost, remarks, isActive } =
//       body;

//     let { cityId } = body;

//     if (user.role === "CITY_ADMIN") {
//       if (!user.cityId) {
//         return NextResponse.json({ error: "User has no city assigned" }, { status: 403 });
//       }

//       cityId = user.cityId;
//     }

//     if (typeof cityId !== "string" || !cityId.trim()) {
//       return NextResponse.json({ error: "City is required" }, { status: 400 });
//     }

//     if (typeof materialId !== "string" || !materialId.trim()) {
//       return NextResponse.json({ error: "Material is required" }, { status: 400 });
//     }

//     const quantity =
//       openingQuantity === undefined || openingQuantity === null || openingQuantity === ""
//         ? 0
//         : Number(openingQuantity);

//     const minStock =
//       minimumStock === undefined || minimumStock === null || minimumStock === ""
//         ? 0
//         : Number(minimumStock);

//     const cost =
//       purchaseCost === undefined || purchaseCost === null || purchaseCost === ""
//         ? null
//         : Number(purchaseCost);

//     if (!Number.isFinite(quantity) || quantity < 0) {
//       return NextResponse.json(
//         { error: "Opening quantity must be zero or greater" },
//         { status: 400 },
//       );
//     }

//     if (!Number.isFinite(minStock) || minStock < 0) {
//       return NextResponse.json(
//         { error: "Minimum stock must be zero or greater" },
//         { status: 400 },
//       );
//     }

//     if (cost !== null && (!Number.isFinite(cost) || cost < 0)) {
//       return NextResponse.json(
//         { error: "Purchase cost must be zero or greater" },
//         { status: 400 },
//       );
//     }

//     if (isActive !== undefined && typeof isActive !== "boolean") {
//       return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
//     }

//     const cleanRemarks = typeof remarks === "string" ? remarks.trim() : "";

//     const city = await prisma.city.findUnique({
//       where: {
//         id: cityId,
//       },
//       select: {
//         id: true,
//         isActive: true,
//       },
//     });

//     if (!city) {
//       return NextResponse.json({ error: "City not found" }, { status: 404 });
//     }

//     if (!city.isActive) {
//       return NextResponse.json(
//         { error: "Cannot add inventory to an inactive city" },
//         { status: 400 },
//       );
//     }

//     const material = await prisma.material.findUnique({
//       where: {
//         id: materialId,
//       },
//       select: {
//         id: true,
//         isActive: true,
//       },
//     });

//     if (!material) {
//       return NextResponse.json({ error: "Material not found" }, { status: 404 });
//     }

//     if (!material.isActive) {
//       return NextResponse.json(
//         { error: "Cannot add an inactive material" },
//         { status: 400 },
//       );
//     }

//     const existing = await prisma.inventory.findUnique({
//       where: {
//         cityId_materialId: {
//           cityId,
//           materialId,
//         },
//       },
//     });

//     if (existing && !existing.deletedAt) {
//       return NextResponse.json(
//         {
//           error: "This material already exists in the selected city's inventory",
//         },
//         { status: 409 },
//       );
//     }

//     const inventory = await prisma.$transaction(async (tx) => {
//       const savedInventory = existing
//         ? await tx.inventory.update({
//             where: {
//               id: existing.id,
//             },
//             data: {
//               quantity,
//               minimumStock: minStock,
//               purchaseCost: cost,
//               isActive: isActive ?? true,
//               deletedAt: null,
//               deletedById: null,
//               deleteReason: null,
//             },
//             include: inventoryInclude,
//           })
//         : await tx.inventory.create({
//             data: {
//               cityId,
//               materialId,
//               quantity,
//               minimumStock: minStock,
//               purchaseCost: cost,
//               isActive: isActive ?? true,
//             },
//             include: inventoryInclude,
//           });

//       if (quantity > 0) {
//         await tx.inventoryTransaction.create({
//           data: {
//             inventoryId: savedInventory.id,
//             type: "STOCK_IN",
//             quantity,
//             remarks: cleanRemarks || "Opening stock",
//             createdById: user.id,
//           },
//         });
//       }

//       return savedInventory;
//     });

//     const result = {
//       ...inventory,
//       quantity: Number(inventory.quantity),
//       minimumStock: Number(inventory.minimumStock ?? 0),
//       purchaseCost:
//         inventory.purchaseCost === null ? null : Number(inventory.purchaseCost),
//     };

//     return NextResponse.json(
//       {
//         inventory: serialize(result),
//       },
//       { status: 201 },
//     );
//   } catch (error: unknown) {
//     console.error("POST /api/inventory error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json({ error: message }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

const inventoryInclude = {
  material: {
    include: {
      category: true,
      brand: true,
    },
  },
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Internal Server Error";
}

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const inventory = await prisma.inventory.findMany({
      where: {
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
      minimumStock: item.minimumStock !== null ? Number(item.minimumStock) : null,
      purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
    }));

    return NextResponse.json({
      inventory: serialize(result),
    });
  } catch (error: unknown) {
    console.error("GET /api/inventory error:", error);

    const message = getErrorMessage(error);

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: "Failed to load inventory" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = (await request.json()) as Record<string, unknown>;

    const materialId = typeof body.materialId === "string" ? body.materialId.trim() : "";

    const remarks = typeof body.remarks === "string" ? body.remarks.trim() : "";

    if (!materialId) {
      return NextResponse.json({ error: "Material is required" }, { status: 400 });
    }

    const openingQuantity =
      body.openingQuantity === undefined ||
      body.openingQuantity === null ||
      body.openingQuantity === ""
        ? 0
        : Number(body.openingQuantity);

    const minimumStock =
      body.minimumStock === undefined ||
      body.minimumStock === null ||
      body.minimumStock === ""
        ? 0
        : Number(body.minimumStock);

    const purchaseCost =
      body.purchaseCost === undefined ||
      body.purchaseCost === null ||
      body.purchaseCost === ""
        ? null
        : Number(body.purchaseCost);

    if (!Number.isFinite(openingQuantity) || openingQuantity < 0) {
      return NextResponse.json(
        {
          error: "Opening quantity must be zero or greater",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(minimumStock) || minimumStock < 0) {
      return NextResponse.json(
        {
          error: "Minimum stock must be zero or greater",
        },
        { status: 400 },
      );
    }

    if (purchaseCost !== null && (!Number.isFinite(purchaseCost) || purchaseCost < 0)) {
      return NextResponse.json(
        {
          error: "Cost per piece must be zero or greater",
        },
        { status: 400 },
      );
    }

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
      return NextResponse.json(
        {
          error: "isActive must be a boolean",
        },
        { status: 400 },
      );
    }

    let stockInDate: Date = new Date();
    if (body.stockInDate !== undefined && body.stockInDate !== null && body.stockInDate !== "") {
      const parsedDate = new Date(body.stockInDate as string | number);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: "Stock In Date & Time must be a valid date" },
          { status: 400 },
        );
      }
      stockInDate = parsedDate;
    }

    const material = await prisma.material.findUnique({
      where: {
        id: materialId,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    if (!material.isActive) {
      return NextResponse.json(
        {
          error: "Cannot add an inactive material to inventory",
        },
        { status: 400 },
      );
    }

    const existingInventory = await prisma.inventory.findUnique({
      where: {
        materialId,
      },
    });

    if (existingInventory && !existingInventory.deletedAt) {
      return NextResponse.json(
        {
          error: "This material already exists in inventory",
        },
        { status: 409 },
      );
    }

    const inventory = await prisma.$transaction(async (tx) => {
      const savedInventory = existingInventory
        ? await tx.inventory.update({
            where: {
              id: existingInventory.id,
            },
            data: {
              quantity: openingQuantity,
              minimumStock,
              purchaseCost,
              stockInDate,
              isActive: typeof body.isActive === "boolean" ? body.isActive : true,
              deletedAt: null,
              deletedById: null,
              deleteReason: null,
            },
            include: inventoryInclude,
          })
        : await tx.inventory.create({
            data: {
              materialId,
              quantity: openingQuantity,
              minimumStock,
              purchaseCost,
              stockInDate,
              isActive: typeof body.isActive === "boolean" ? body.isActive : true,
            },
            include: inventoryInclude,
          });

      if (openingQuantity > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: savedInventory.id,
            type: "STOCK_IN",
            quantity: openingQuantity,
            remarks: remarks || "Opening stock",
            createdById: user.id,
            createdAt: stockInDate,
          },
        });
      }

      return savedInventory;
    });

    const result = {
      ...inventory,
      quantity: Number(inventory.quantity),
      minimumStock:
        inventory.minimumStock !== null ? Number(inventory.minimumStock) : null,
      purchaseCost:
        inventory.purchaseCost !== null ? Number(inventory.purchaseCost) : null,
    };

    return NextResponse.json(
      {
        inventory: serialize(result),
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("POST /api/inventory error:", error);

    const message = getErrorMessage(error);

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    return NextResponse.json(
      {
        error: "Failed to create inventory",
      },
      { status: 500 },
    );
  }
}
