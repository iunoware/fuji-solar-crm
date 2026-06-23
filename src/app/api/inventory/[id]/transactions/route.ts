import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const inventory = await prisma.inventory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!inventory) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    if (user.role !== "SUPER_ADMIN" && inventory.cityId !== user.cityId) {
      return NextResponse.json(
        { error: "Forbidden: Access denied to this city's inventory" },
        { status: 403 },
      );
    }

    const transactions = await prisma.inventoryTransaction.findMany({
      where: {
        inventoryId: id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        createdBy: {
          select: {
            name: true,
          },
        },
      },
    });

    const result = transactions.map((transaction) => ({
      ...transaction,
      quantity: Number(transaction.quantity),
    }));

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
