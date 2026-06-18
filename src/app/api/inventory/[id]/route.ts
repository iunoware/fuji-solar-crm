// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { getCurrentUser } from "@/lib/current-user";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: any) => JSON.parse(JSON.stringify(data));

// export async function GET(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     const user = getCurrentUser();
//     if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     const { id } = await params;

//     const item = await prisma.inventory.findUnique({
//       where: { id },
//       include: {
//         material: true,
//         city: true,
//         transactions: {
//           orderBy: { createdAt: "desc" },
//           take: 20,
//           include: {
//             createdBy: {
//               select: {
//                 name: true,
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!item) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
//       return NextResponse.json({ error: "Forbidden: Access denied to this city's inventory" }, { status: 403 });
//     }

//     const result = {
//       ...item,
//       quantity: Number(item.quantity),
//       minimumStock: item.minimumStock ? Number(item.minimumStock) : null,
//       purchaseCost: item.purchaseCost ? Number(item.purchaseCost) : null,
//       transactions: item.transactions.map((t: any) => ({
//         ...t,
//         quantity: Number(t.quantity),
//       })),
//     };

//     return NextResponse.json(serialize(result));
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function PUT(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { id } = await params;

//     const body = await request.json();
//     const { brand, specification, minimumStock, purchaseCost, isActive } = body;

//     const item = await prisma.inventory.findUnique({
//       where: { id },
//     });

//     if (!item) {
//       return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
//     }

//     if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
//       return NextResponse.json({ error: "Forbidden: Access denied to this city's inventory" }, { status: 403 });
//     }

//     if (brand !== undefined && !brand) {
//       return NextResponse.json({ error: "Brand is required" }, { status: 400 });
//     }

//     const normMinStock = minimumStock !== undefined && minimumStock !== null ? Number(minimumStock) : 0;
//     if (normMinStock < 0) {
//       return NextResponse.json({ error: "Minimum stock cannot be negative" }, { status: 400 });
//     }

//     const normPurchaseCost = purchaseCost !== undefined && purchaseCost !== null ? Number(purchaseCost) : null;
//     if (normPurchaseCost !== null && normPurchaseCost < 0) {
//       return NextResponse.json({ error: "Purchase cost cannot be negative" }, { status: 400 });
//     }

//     const cleanSpec = specification ? specification.trim() : null;

//     // Check unique constraint: cityId, materialId, brand, specification
//     if (brand !== undefined) {
//       const existingConflict = await prisma.inventory.findFirst({
//         where: {
//           cityId: item.cityId,
//           materialId: item.materialId,
//           brand: { equals: brand, mode: "insensitive" },
//           specification: cleanSpec ? { equals: cleanSpec, mode: "insensitive" } : null,
//           NOT: { id },
//         },
//       });

//       if (existingConflict) {
//         return NextResponse.json(
//           { error: "Another inventory item with this Brand and Specification already exists in this city." },
//           { status: 400 }
//         );
//       }
//     }

//     const updated = await prisma.inventory.update({
//       where: { id },
//       data: {
//         brand: brand !== undefined ? brand : undefined,
//         specification: specification !== undefined ? cleanSpec : undefined,
//         minimumStock: minimumStock !== undefined ? normMinStock : undefined,
//         purchaseCost: purchaseCost !== undefined ? normPurchaseCost : undefined,
//         isActive: isActive !== undefined ? isActive : undefined,
//       },
//       include: {
//         material: true,
//         city: true,
//       },
//     });

//     const result = {
//       ...updated,
//       quantity: Number(updated.quantity),
//       minimumStock: updated.minimumStock ? Number(updated.minimumStock) : null,
//       purchaseCost: updated.purchaseCost ? Number(updated.purchaseCost) : null,
//     };

//     return NextResponse.json(serialize(result));
//   } catch (error: any) {
//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";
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
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = getCurrentUser();
    const { id } = await params;

    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    if (user.role !== "SUPER_ADMIN" && item.cityId !== user.cityId) {
      return NextResponse.json(
        { error: "Access denied to this city's inventory" },
        { status: 403 },
      );
    }

    const result = {
      ...item,
      quantity: Number(item.quantity),
      minimumStock: Number(item.minimumStock),
      purchaseCost: item.purchaseCost !== null ? Number(item.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");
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

    if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
      return NextResponse.json(
        { error: "Access denied to this city's inventory" },
        { status: 403 },
      );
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
          { error: "Minimum stock must be zero or greater" },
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
            { error: "Purchase cost must be zero or greater" },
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
        { error: "No inventory fields were provided" },
        { status: 400 },
      );
    }

    const updated = await prisma.inventory.update({
      where: { id },
      data,
      include: inventoryInclude,
    });

    const result = {
      ...updated,
      quantity: Number(updated.quantity),
      minimumStock: Number(updated.minimumStock),
      purchaseCost: updated.purchaseCost !== null ? Number(updated.purchaseCost) : null,
    };

    return NextResponse.json(serialize(result));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = requireRole("SUPER_ADMIN", "CITY_ADMIN");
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

    if (user.role === "CITY_ADMIN" && item.cityId !== user.cityId) {
      return NextResponse.json(
        { error: "Access denied to this city's inventory" },
        { status: 403 },
      );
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
      where: { id },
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

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
