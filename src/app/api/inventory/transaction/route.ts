// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// export async function GET() {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

//     let cityId: string | undefined;

//     if (user.role !== "SUPER_ADMIN") {
//       if (!user.cityId) {
//         return NextResponse.json({ transactions: [] });
//       }

//       cityId = user.cityId;
//     }

//     const transactions = await prisma.inventoryTransaction.findMany({
//       where: cityId
//         ? {
//             inventory: {
//               cityId,
//             },
//           }
//         : undefined,

//       include: {
//         createdBy: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },

//         inventory: {
//           select: {
//             id: true,

//             city: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },

//             material: {
//               include: {
//                 category: true,
//                 brand: true,
//               },
//             },
//           },
//         },
//       },

//       orderBy: {
//         createdAt: "desc",
//       },
//     });

//     const result = transactions.map((transaction) => ({
//       ...transaction,
//       quantity: Number(transaction.quantity),
//     }));

//     return NextResponse.json({ transactions: serialize(result) });
//   } catch (error: unknown) {
//     console.error("GET /api/inventory/transactions error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json(
//       { error: "Failed to load inventory transactions" },
//       { status: 500 },
//     );
//   }
// }

import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    const transactions = await prisma.inventoryTransaction.findMany({
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
        inventory: {
          select: {
            id: true,
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const result = transactions.map((transaction) => ({
      ...transaction,
      quantity: Number(transaction.quantity),
    }));

    return NextResponse.json({
      transactions: serialize(result),
    });
  } catch (error: unknown) {
    console.error("GET /api/inventory/transaction error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load inventory transactions" },
      { status: 500 },
    );
  }
}
