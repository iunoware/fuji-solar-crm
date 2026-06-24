// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { getCurrentUser } from "@/lib/current-user";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// const inventoryInclude = {
//   city: true,
//   material: {
//     include: {
//       category: true,
//       brand: true,
//     },
//   },
//   deletedBy: {
//     select: {
//       id: true,
//       name: true,
//     },
//   },
// };

// export async function GET() {
//   try {
//     const user = await getCurrentUser();

//     if (!user) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     let cityId: string | undefined;

//     if (user.role !== "SUPER_ADMIN") {
//       if (!user.cityId) {
//         return NextResponse.json({ inventory: [] });
//       }

//       cityId = user.cityId;
//     }

//     const deletedInventory = await prisma.inventory.findMany({
//       where: {
//         deletedAt: {
//           not: null,
//         },
//         ...(cityId ? { cityId } : {}),
//       },
//       include: inventoryInclude,
//       orderBy: {
//         deletedAt: "desc",
//       },
//     });

//     const result = deletedInventory.map((item) => ({
//       ...item,
//       quantity: Number(item.quantity),
//       minimumStock: Number(item.minimumStock ?? 0),
//       purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
//     }));

//     return NextResponse.json({
//       inventory: serialize(result),
//     });
//   } catch (error: unknown) {
//     console.error("GET /api/inventory/deleted error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     return NextResponse.json({ error: message }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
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
  deletedBy: {
    select: {
      id: true,
      name: true,
    },
  },
};

export async function GET() {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    let cityId: string | undefined;

    if (user.role === "CITY_ADMIN") {
      if (!user.cityId) {
        return NextResponse.json({ inventory: [] });
      }

      cityId = user.cityId;
    }

    const deletedInventory = await prisma.inventory.findMany({
      where: {
        deletedAt: {
          not: null,
        },
        ...(cityId ? { cityId } : {}),
      },
      include: inventoryInclude,
      orderBy: {
        deletedAt: "desc",
      },
    });

    const result = deletedInventory.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      minimumStock: item.minimumStock !== null ? Number(item.minimumStock) : null,
      purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
    }));

    return NextResponse.json({
      inventory: serialize(result),
    });
  } catch (error: unknown) {
    console.error("GET /api/inventory/deleted error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load deleted inventory" },
      { status: 500 },
    );
  }
}
