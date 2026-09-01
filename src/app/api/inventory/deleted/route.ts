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
//   deletedBy: {
//     select: {
//       id: true,
//       name: true,
//     },
//   },
// };

// export async function GET() {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     let cityId: string | undefined;

//     if (user.role === "CITY_ADMIN") {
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
//       minimumStock: item.minimumStock !== null ? Number(item.minimumStock) : null,
//       purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
//     }));

//     return NextResponse.json({
//       inventory: serialize(result),
//     });
//   } catch (error: unknown) {
//     console.error("GET /api/inventory/deleted error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json(
//       { error: "Failed to load deleted inventory" },
//       { status: 500 },
//     );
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
  deletedBy: {
    select: {
      id: true,
      name: true,
    },
  },
};

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const deletedInventory = await prisma.inventory.findMany({
      where: {
        deletedAt: {
          not: null,
        },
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
      {
        error: "Failed to load deleted inventory",
      },
      { status: 500 },
    );
  }
}
