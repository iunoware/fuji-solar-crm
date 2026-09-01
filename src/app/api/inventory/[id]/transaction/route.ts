// import { InventoryTransactionType } from "@prisma/client";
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

// const transactionInclude = {
//   createdBy: {
//     select: {
//       id: true,
//       name: true,
//     },
//   },
//   inventory: {
//     include: inventoryInclude,
//   },
// };

// const ALLOWED_TYPES = ["STOCK_IN", "ISSUE", "RETURN", "ADJUSTMENT"] as const;

// type AllowedTransactionType = (typeof ALLOWED_TYPES)[number];

// function isAllowedTransactionType(type: unknown): type is AllowedTransactionType {
//   return (
//     typeof type === "string" && ALLOWED_TYPES.includes(type as AllowedTransactionType)
//   );
// }

// export async function POST(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { id } = await params;
//     const body = (await request.json()) as Record<string, unknown>;

//     const type = body.type;
//     const remarks = body.remarks;
//     const purchaseCost = body.purchaseCost;

//     if (!isAllowedTransactionType(type)) {
//       return NextResponse.json(
//         { error: "Invalid inventory transaction type" },
//         { status: 400 },
//       );
//     }

//     if (body.quantity === undefined || body.quantity === null || body.quantity === "") {
//       return NextResponse.json({ error: "Quantity is required" }, { status: 400 });
//     }

//     const quantity = Number(body.quantity);

//     if (!Number.isFinite(quantity)) {
//       return NextResponse.json(
//         { error: "Quantity must be a valid number" },
//         { status: 400 },
//       );
//     }

//     if (type === "ADJUSTMENT") {
//       if (quantity < 0) {
//         return NextResponse.json(
//           { error: "Actual quantity cannot be negative" },
//           { status: 400 },
//         );
//       }
//     } else if (quantity <= 0) {
//       return NextResponse.json(
//         { error: "Quantity must be greater than zero" },
//         { status: 400 },
//       );
//     }

//     const cleanRemarks = typeof remarks === "string" ? remarks.trim() : "";

//     if (["ISSUE", "RETURN", "ADJUSTMENT"].includes(type) && !cleanRemarks) {
//       return NextResponse.json(
//         { error: "Remarks are required for this stock operation" },
//         { status: 400 },
//       );
//     }

//     let normalizedPurchaseCost: number | null = null;

//     if (
//       type === "STOCK_IN" &&
//       purchaseCost !== undefined &&
//       purchaseCost !== null &&
//       purchaseCost !== ""
//     ) {
//       normalizedPurchaseCost = Number(purchaseCost);

//       if (!Number.isFinite(normalizedPurchaseCost) || normalizedPurchaseCost < 0) {
//         return NextResponse.json(
//           { error: "Purchase cost must be zero or greater" },
//           { status: 400 },
//         );
//       }
//     }

//     const result = await prisma.$transaction(async (tx) => {
//       const item = await tx.inventory.findFirst({
//         where: {
//           id,
//           deletedAt: null,
//         },
//       });

//       if (!item) {
//         throw new Error("NOT_FOUND");
//       }

//       if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
//         throw new Error("FORBIDDEN_CITY");
//       }

//       if (!item.isActive) {
//         throw new Error("INACTIVE_INVENTORY");
//       }

//       const currentQuantity = Number(item.quantity);
//       let transactionQuantity = quantity;

//       if (type === "STOCK_IN") {
//         await tx.inventory.update({
//           where: { id },
//           data: {
//             quantity: {
//               increment: quantity,
//             },
//             purchaseCost:
//               normalizedPurchaseCost !== null ? normalizedPurchaseCost : undefined,
//           },
//         });
//       }

//       if (type === "RETURN") {
//         await tx.inventory.update({
//           where: { id },
//           data: {
//             quantity: {
//               increment: quantity,
//             },
//           },
//         });
//       }

//       if (type === "ISSUE") {
//         const updated = await tx.inventory.updateMany({
//           where: {
//             id,
//             deletedAt: null,
//             isActive: true,
//             quantity: {
//               gte: quantity,
//             },
//           },
//           data: {
//             quantity: {
//               decrement: quantity,
//             },
//           },
//         });

//         if (updated.count === 0) {
//           throw new Error("INSUFFICIENT_STOCK");
//         }

//         transactionQuantity = -quantity;
//       }

//       if (type === "ADJUSTMENT") {
//         transactionQuantity = quantity - currentQuantity;

//         if (transactionQuantity === 0) {
//           throw new Error("NO_QUANTITY_CHANGE");
//         }

//         await tx.inventory.update({
//           where: { id },
//           data: {
//             quantity,
//           },
//         });
//       }

//       const transaction = await tx.inventoryTransaction.create({
//         data: {
//           inventoryId: id,
//           type: type as InventoryTransactionType,
//           quantity: transactionQuantity,
//           remarks: cleanRemarks || (type === "STOCK_IN" ? "Stock added" : null),
//           createdById: user.id,
//         },
//         include: transactionInclude,
//       });

//       const updatedInventory = await tx.inventory.findUnique({
//         where: { id },
//         include: inventoryInclude,
//       });

//       return {
//         inventory: updatedInventory,
//         transaction,
//       };
//     });

//     const response = {
//       inventory: result.inventory
//         ? {
//             ...result.inventory,
//             quantity: Number(result.inventory.quantity),
//             minimumStock:
//               result.inventory.minimumStock !== null
//                 ? Number(result.inventory.minimumStock)
//                 : null,
//             purchaseCost:
//               result.inventory.purchaseCost !== null
//                 ? Number(result.inventory.purchaseCost)
//                 : null,
//           }
//         : null,

//       transaction: {
//         ...result.transaction,
//         quantity: Number(result.transaction.quantity),
//       },
//     };

//     return NextResponse.json(serialize(response));
//   } catch (error: unknown) {
//     console.error("POST /api/inventory/[id]/transaction error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     if (message === "NOT_FOUND") {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (message === "FORBIDDEN_CITY") {
//       return NextResponse.json(
//         { error: "Access denied to this city's inventory" },
//         { status: 403 },
//       );
//     }

//     if (message === "INACTIVE_INVENTORY") {
//       return NextResponse.json(
//         {
//           error: "Activate this inventory item before performing stock operations",
//         },
//         { status: 400 },
//       );
//     }

//     if (message === "INSUFFICIENT_STOCK") {
//       return NextResponse.json(
//         { error: "Issue quantity exceeds the available stock" },
//         { status: 400 },
//       );
//     }

//     if (message === "NO_QUANTITY_CHANGE") {
//       return NextResponse.json(
//         { error: "Actual quantity is the same as the current quantity" },
//         { status: 400 },
//       );
//     }

//     if (error instanceof SyntaxError) {
//       return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
//     }

//     return NextResponse.json(
//       { error: "Failed to perform stock operation" },
//       { status: 500 },
//     );
//   }
// }

import { InventoryTransactionType } from "@prisma/client";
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

const transactionInclude = {
  createdBy: {
    select: {
      id: true,
      name: true,
    },
  },
  inventory: {
    include: inventoryInclude,
  },
};

const ALLOWED_TYPES = ["STOCK_IN", "ISSUE", "RETURN", "ADJUSTMENT"] as const;

type AllowedTransactionType = (typeof ALLOWED_TYPES)[number];

function isAllowedTransactionType(type: unknown): type is AllowedTransactionType {
  return (
    typeof type === "string" && ALLOWED_TYPES.includes(type as AllowedTransactionType)
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;

    const type = body.type;
    const remarks = body.remarks;
    const purchaseCost = body.purchaseCost;

    if (!isAllowedTransactionType(type)) {
      return NextResponse.json(
        { error: "Invalid inventory transaction type" },
        { status: 400 },
      );
    }

    if (body.quantity === undefined || body.quantity === null || body.quantity === "") {
      return NextResponse.json({ error: "Quantity is required" }, { status: 400 });
    }

    const quantity = Number(body.quantity);

    if (!Number.isFinite(quantity)) {
      return NextResponse.json(
        { error: "Quantity must be a valid number" },
        { status: 400 },
      );
    }

    if (type === "ADJUSTMENT") {
      if (quantity < 0) {
        return NextResponse.json(
          { error: "Actual quantity cannot be negative" },
          { status: 400 },
        );
      }
    } else if (quantity <= 0) {
      return NextResponse.json(
        { error: "Quantity must be greater than zero" },
        { status: 400 },
      );
    }

    const cleanRemarks = typeof remarks === "string" ? remarks.trim() : "";

    if (["ISSUE", "RETURN", "ADJUSTMENT"].includes(type) && !cleanRemarks) {
      return NextResponse.json(
        { error: "Remarks are required for this stock operation" },
        { status: 400 },
      );
    }

    let normalizedPurchaseCost: number | null = null;

    if (
      type === "STOCK_IN" &&
      purchaseCost !== undefined &&
      purchaseCost !== null &&
      purchaseCost !== ""
    ) {
      normalizedPurchaseCost = Number(purchaseCost);

      if (!Number.isFinite(normalizedPurchaseCost) || normalizedPurchaseCost < 0) {
        return NextResponse.json(
          { error: "Cost per piece must be zero or greater" },
          { status: 400 },
        );
      }
    }

    let parsedStockInDate: Date | null = null;
    if (
      type === "STOCK_IN" &&
      body.stockInDate !== undefined &&
      body.stockInDate !== null &&
      body.stockInDate !== ""
    ) {
      const dt = new Date(body.stockInDate as string | number);
      if (!Number.isNaN(dt.getTime())) {
        parsedStockInDate = dt;
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.inventory.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

      if (!item) {
        throw new Error("NOT_FOUND");
      }

      if (!item.isActive) {
        throw new Error("INACTIVE_INVENTORY");
      }

      const currentQuantity = Number(item.quantity);
      let transactionQuantity = quantity;

      if (type === "STOCK_IN") {
        await tx.inventory.update({
          where: {
            id,
          },
          data: {
            quantity: {
              increment: quantity,
            },
            purchaseCost:
              normalizedPurchaseCost !== null ? normalizedPurchaseCost : undefined,
            ...(parsedStockInDate ? { stockInDate: parsedStockInDate } : {}),
          },
        });
      }

      if (type === "RETURN") {
        await tx.inventory.update({
          where: {
            id,
          },
          data: {
            quantity: {
              increment: quantity,
            },
          },
        });
      }

      if (type === "ISSUE") {
        const updated = await tx.inventory.updateMany({
          where: {
            id,
            deletedAt: null,
            isActive: true,
            quantity: {
              gte: quantity,
            },
          },
          data: {
            quantity: {
              decrement: quantity,
            },
          },
        });

        if (updated.count === 0) {
          throw new Error("INSUFFICIENT_STOCK");
        }

        transactionQuantity = -quantity;
      }

      if (type === "ADJUSTMENT") {
        transactionQuantity = quantity - currentQuantity;

        if (transactionQuantity === 0) {
          throw new Error("NO_QUANTITY_CHANGE");
        }

        await tx.inventory.update({
          where: {
            id,
          },
          data: {
            quantity,
          },
        });
      }

      const transaction = await tx.inventoryTransaction.create({
        data: {
          inventoryId: id,
          type: type as InventoryTransactionType,
          quantity: transactionQuantity,
          remarks: cleanRemarks || (type === "STOCK_IN" ? "Stock added" : null),
          createdById: user.id,
          ...(parsedStockInDate ? { createdAt: parsedStockInDate } : {}),
        },
        include: transactionInclude,
      });

      const updatedInventory = await tx.inventory.findUnique({
        where: {
          id,
        },
        include: inventoryInclude,
      });

      return {
        inventory: updatedInventory,
        transaction,
      };
    });

    const response = {
      inventory: result.inventory
        ? {
            ...result.inventory,
            quantity: Number(result.inventory.quantity),
            minimumStock:
              result.inventory.minimumStock !== null
                ? Number(result.inventory.minimumStock)
                : null,
            purchaseCost:
              result.inventory.purchaseCost !== null
                ? Number(result.inventory.purchaseCost)
                : null,
          }
        : null,

      transaction: {
        ...result.transaction,
        quantity: Number(result.transaction.quantity),
      },
    };

    return NextResponse.json(serialize(response));
  } catch (error: unknown) {
    console.error("POST /api/inventory/[id]/transaction error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (message === "NOT_FOUND") {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    if (message === "INACTIVE_INVENTORY") {
      return NextResponse.json(
        {
          error: "Activate this inventory item before performing stock operations",
        },
        { status: 400 },
      );
    }

    if (message === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        {
          error: "Issue quantity exceeds the available stock",
        },
        { status: 400 },
      );
    }

    if (message === "NO_QUANTITY_CHANGE") {
      return NextResponse.json(
        {
          error: "Actual quantity is the same as the current quantity",
        },
        { status: 400 },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    return NextResponse.json(
      {
        error: "Failed to perform stock operation",
      },
      { status: 500 },
    );
  }
}
