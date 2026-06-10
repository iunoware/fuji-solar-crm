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
    const { newQuantity, remarks } = body;

    const adjustedQty = Number(newQuantity);
    if (isNaN(adjustedQty) || adjustedQty < 0) {
      return NextResponse.json({ error: "New Quantity must be a valid number greater than or equal to 0" }, { status: 400 });
    }

    if (!remarks) {
      return NextResponse.json({ error: "Remarks are required for stock adjustments" }, { status: 400 });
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

      const oldQty = Number(item.quantity);
      const diff = adjustedQty - oldQty;

      const updated = await tx.inventory.update({
        where: { id },
        data: {
          quantity: adjustedQty,
        },
        include: {
          material: true,
          city: true,
        },
      });

      await tx.inventoryTransaction.create({
        data: {
          inventoryId: item.id,
          type: "ADJUSTMENT",
          quantity: diff,
          remarks: remarks,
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
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
