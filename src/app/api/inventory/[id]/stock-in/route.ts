import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";
import { requireRole } from "@/src/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const { id } = await params;

    const body = await request.json();
    const { quantity, remarks, purchaseCost } = body;

    const stockQty = Number(quantity);
    if (isNaN(stockQty) || stockQty <= 0) {
      return NextResponse.json({ error: "Quantity to stock in must be a number greater than 0" }, { status: 400 });
    }

    const normPurchaseCost = purchaseCost !== undefined && purchaseCost !== null ? Number(purchaseCost) : null;
    if (normPurchaseCost !== null && normPurchaseCost < 0) {
      return NextResponse.json({ error: "Purchase cost cannot be negative" }, { status: 400 });
    }

    const updatedItem = await prisma.$transaction(async (tx) => {
      const item = await tx.inventory.findUnique({
        where: { id },
      });

      if (!item) {
        throw new Error("NOT_FOUND");
      }

      if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
        throw new Error("FORBIDDEN");
      }

      const newQty = Number(item.quantity) + stockQty;
      if (newQty < 0) {
        throw new Error("NEGATIVE_STOCK_BLOCKED");
      }

      const updated = await tx.inventory.update({
        where: { id },
        data: {
          quantity: newQty,
          purchaseCost: normPurchaseCost !== null ? normPurchaseCost : undefined,
        },
        include: {
          material: true,
          city: true,
        },
      });

      await tx.inventoryTransaction.create({
        data: {
          inventoryId: item.id,
          type: "STOCK_IN",
          quantity: stockQty,
          remarks: remarks || "Stock In transaction",
          createdById: user.id,
        },
      });

      return updated;
    });

    const result = {
      ...updatedItem,
      quantity: Number(updatedItem.quantity),
      minimumStock: updatedItem.minimumStock ? Number(updatedItem.minimumStock) : null,
      purchaseCost: updatedItem.purchaseCost ? Number(updatedItem.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: any) {
    if (error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden: Access denied to this city's inventory" }, { status: 403 });
    }
    if (error.message === "NEGATIVE_STOCK_BLOCKED") {
      return NextResponse.json({ error: "Operation would result in negative stock, which is blocked" }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
