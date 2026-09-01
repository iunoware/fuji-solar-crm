// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// // import { getCurrentUser } from "@/lib/current-user";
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

// export async function GET(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
//     const { id } = await params;

//     const item = await prisma.inventory.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//       include: inventoryInclude,
//     });

//     if (!item) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (user.role !== "SUPER_ADMIN" && item.cityId !== user.cityId) {
//       return NextResponse.json(
//         { error: "Access denied to this city's inventory" },
//         { status: 403 },
//       );
//     }

//     const result = {
//       ...item,
//       quantity: Number(item.quantity),
//       minimumStock: item.minimumStock !== null ? Number(item.minimumStock) : null,
//       purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
//     };

//     return NextResponse.json(serialize(result));
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json({ error: "Failed to load inventory item" }, { status: 500 });
//   }
// }

// export async function PATCH(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { id } = await params;
//     const body = await request.json();

//     const item = await prisma.inventory.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//     });

//     if (!item) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
//       return NextResponse.json(
//         { error: "Access denied to this city's inventory" },
//         { status: 403 },
//       );
//     }

//     const data: {
//       minimumStock?: number;
//       purchaseCost?: number | null;
//       isActive?: boolean;
//     } = {};

//     if (body.minimumStock !== undefined) {
//       const minimumStock = Number(body.minimumStock);

//       if (Number.isNaN(minimumStock) || minimumStock < 0) {
//         return NextResponse.json(
//           { error: "Minimum stock must be zero or greater" },
//           { status: 400 },
//         );
//       }

//       data.minimumStock = minimumStock;
//     }

//     if (body.purchaseCost !== undefined) {
//       if (body.purchaseCost === "" || body.purchaseCost === null) {
//         data.purchaseCost = null;
//       } else {
//         const purchaseCost = Number(body.purchaseCost);

//         if (Number.isNaN(purchaseCost) || purchaseCost < 0) {
//           return NextResponse.json(
//             { error: "Purchase cost must be zero or greater" },
//             { status: 400 },
//           );
//         }

//         data.purchaseCost = purchaseCost;
//       }
//     }

//     if (body.isActive !== undefined) {
//       if (typeof body.isActive !== "boolean") {
//         return NextResponse.json(
//           { error: "isActive must be a boolean" },
//           { status: 400 },
//         );
//       }

//       data.isActive = body.isActive;
//     }

//     if (Object.keys(data).length === 0) {
//       return NextResponse.json(
//         { error: "No inventory fields were provided" },
//         { status: 400 },
//       );
//     }

//     const updated = await prisma.inventory.update({
//       where: { id },
//       data,
//       include: inventoryInclude,
//     });

//     const result = {
//       ...updated,
//       quantity: Number(updated.quantity),
//       // minimumStock: Number(updated.minimumStock),
//       minimumStock: updated.minimumStock !== null ? Number(updated.minimumStock) : null,
//       purchaseCost: updated.purchaseCost !== null ? Number(updated.purchaseCost) : null,
//     };

//     return NextResponse.json(serialize(result));
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json({ error: message }, { status: 500 });
//   }
// }

// export async function DELETE(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { id } = await params;
//     const body = await request.json();

//     const reason = typeof body.reason === "string" ? body.reason.trim() : "";

//     if (!reason) {
//       return NextResponse.json({ error: "Delete reason is required" }, { status: 400 });
//     }

//     const item = await prisma.inventory.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//     });

//     if (!item) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
//       return NextResponse.json(
//         { error: "Access denied to this city's inventory" },
//         { status: 403 },
//       );
//     }

//     if (Number(item.quantity) !== 0) {
//       return NextResponse.json(
//         {
//           error: "Set the stock quantity to zero before deleting this inventory item",
//         },
//         { status: 400 },
//       );
//     }

//     await prisma.inventory.update({
//       where: { id },
//       data: {
//         isActive: false,
//         deletedAt: new Date(),
//         deletedById: user.id,
//         deleteReason: reason,
//       },
//     });

//     return NextResponse.json({
//       message: "Inventory item deleted successfully",
//     });
//   } catch (error: unknown) {
//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json({ error: message }, { status: 500 });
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
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const { id } = await params;

    const item = await prisma.inventory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: inventoryInclude,
    });

    if (!item) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    const result = {
      ...item,
      quantity: Number(item.quantity),
      minimumStock: item.minimumStock !== null ? Number(item.minimumStock) : null,
      purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("GET /api/inventory/[id] error:", error);

    return NextResponse.json({ error: "Failed to load inventory item" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    const body = await request.json();

    const item = await prisma.inventory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!item) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    const data: {
      minimumStock?: number;
      purchaseCost?: number | null;
      isActive?: boolean;
    } = {};

    if (body.minimumStock !== undefined) {
      const minimumStock = Number(body.minimumStock);

      if (Number.isNaN(minimumStock) || minimumStock < 0) {
        return NextResponse.json(
          {
            error: "Minimum stock must be zero or greater",
          },
          { status: 400 },
        );
      }

      data.minimumStock = minimumStock;
    }

    if (body.purchaseCost !== undefined) {
      if (body.purchaseCost === "" || body.purchaseCost === null) {
        data.purchaseCost = null;
      } else {
        const purchaseCost = Number(body.purchaseCost);

        if (Number.isNaN(purchaseCost) || purchaseCost < 0) {
          return NextResponse.json(
            {
              error: "Purchase cost must be zero or greater",
            },
            { status: 400 },
          );
        }

        data.purchaseCost = purchaseCost;
      }
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "isActive must be a boolean" },
          { status: 400 },
        );
      }

      data.isActive = body.isActive;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        {
          error: "No inventory fields were provided",
        },
        { status: 400 },
      );
    }

    const updated = await prisma.inventory.update({
      where: {
        id,
      },
      data,
      include: inventoryInclude,
    });

    const result = {
      ...updated,
      quantity: Number(updated.quantity),
      minimumStock: updated.minimumStock !== null ? Number(updated.minimumStock) : null,
      purchaseCost: updated.purchaseCost !== null ? Number(updated.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("PATCH /api/inventory/[id] error:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    const body = await request.json();

    const reason = typeof body.reason === "string" ? body.reason.trim() : "";

    if (!reason) {
      return NextResponse.json({ error: "Delete reason is required" }, { status: 400 });
    }

    const item = await prisma.inventory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!item) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    if (Number(item.quantity) !== 0) {
      return NextResponse.json(
        {
          error: "Set the stock quantity to zero before deleting this inventory item",
        },
        { status: 400 },
      );
    }

    await prisma.inventory.update({
      where: {
        id,
      },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletedById: user.id,
        deleteReason: reason,
      },
    });

    return NextResponse.json({
      message: "Inventory item deleted successfully",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("DELETE /api/inventory/[id] error:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
