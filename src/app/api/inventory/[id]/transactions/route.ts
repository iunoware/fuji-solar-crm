// import { NextResponse } from "next/server";

// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// export async function GET(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

//     const { id } = await params;

//     const inventory = await prisma.inventory.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//       select: {
//         id: true,
//       },
//     });

//     if (!inventory) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     const transactions = await prisma.inventoryTransaction.findMany({
//       where: {
//         inventoryId: id,
//       },
//       orderBy: {
//         createdAt: "desc",
//       },
//       include: {
//         createdBy: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },
//       },
//     });

//     const result = transactions.map((transaction) => ({
//       ...transaction,
//       quantity: Number(transaction.quantity),
//     }));

//     return NextResponse.json(serialize(result));
//   } catch (error: unknown) {
//     console.error("GET /api/inventory/[id]/transactions error:", error);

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    const { id } = await params;

    const inventory = await prisma.inventory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    if (!inventory) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    const transactions = await prisma.inventoryTransaction.findMany({
      where: {
        inventoryId: id,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
        materialIssue: {
          select: {
            id: true,
            issueNumber: true,
            project: {
              select: {
                id: true,
                projectCode: true,
                projectName: true,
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
    console.error("GET /api/inventory/[id]/transactions error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      {
        error: "Failed to load inventory transactions",
      },
      { status: 500 },
    );
  }
}
