import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";
import { getCurrentUser } from "@/src/lib/current-user";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const whereClause: any = { isActive: true };
    if (user.role === "CITY_ADMIN") {
      if (user.cityId) {
        whereClause.cityId = user.cityId;
      } else {
        return NextResponse.json([]);
      }
    }

    const items = await prisma.inventory.findMany({
      where: whereClause,
      include: {
        material: true,
        city: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    const lowStockItems = items
      .map((item: any) => ({
        ...item,
        quantity: Number(item.quantity),
        minimumStock: item.minimumStock ? Number(item.minimumStock) : null,
        purchaseCost: item.purchaseCost ? Number(item.purchaseCost) : null,
      }))
      .filter((item: any) => item.quantity <= (item.minimumStock ?? 0));

    return NextResponse.json(serialize(lowStockItems));
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
