import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";
import { getCurrentUser } from "@/src/lib/current-user";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const inventory = await prisma.inventory.findUnique({
      where: { id },
    });

    if (!inventory) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    if (user.role === "CITY_ADMIN" && inventory.cityId !== user.cityId) {
      return NextResponse.json({ error: "Forbidden: Access denied to this city's inventory" }, { status: 403 });
    }

    const transactions = await prisma.inventoryTransaction.findMany({
      where: { inventoryId: id },
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: {
            name: true,
          },
        },
      },
    });

    const result = transactions.map((t: any) => ({
      ...t,
      quantity: Number(t.quantity),
    }));

    return NextResponse.json(serialize(result));
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
