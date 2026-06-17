// import { NextRequest, NextResponse } from "next/server";
// // import prisma from "@/lib/prisma";
// import prisma from "@/db/prisma";

// // PUT update material
// export async function PUT(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;
//   try {
//     const body = await req.json();
//     const { categoryId, name, unit, isActive } = body;

//     // Check duplicate only if name or category is being changed
//     if (categoryId && name) {
//       const existing = await prisma.material.findUnique({
//         where: { categoryId_name: { categoryId, name: name.trim().toUpperCase() } },
//       });
//       if (existing && existing.id !== id) {
//         return NextResponse.json(
//           { error: "A material with this name already exists in the selected category" },
//           { status: 409 },
//         );
//       }
//     }

//     const material = await prisma.material.update({
//       where: { id },
//       data: {
//         ...(categoryId && { categoryId }),
//         ...(name && { name: name.trim().toUpperCase() }),
//         ...(unit && { unit: unit.trim().toUpperCase() }),
//         ...(isActive !== undefined && { isActive }),
//       },
//       include: { category: { select: { id: true, name: true } } },
//     });

//     return NextResponse.json(JSON.parse(JSON.stringify(material)));
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: "Failed to update material" }, { status: 500 });
//   }
// }

// // DELETE material
// export async function DELETE(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;
//   try {
//     // Check if material is in use
//     const inUse = await prisma.inventory.findFirst({ where: { materialId: id } });
//     if (inUse) {
//       return NextResponse.json(
//         { error: "Cannot delete — this material is used in inventory" },
//         { status: 409 },
//       );
//     }

//     await prisma.material.delete({ where: { id } });
//     return NextResponse.json({ success: true });
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: "Failed to delete material" }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import prisma from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

async function checkAccess() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CITY_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return null;
}

// GET ONE MATERIAL
export async function GET(_request: NextRequest, { params }: RouteContext) {
  const accessError = await checkAccess();
  if (accessError) return accessError;

  try {
    const { id } = await params;

    const material = await prisma.material.findUnique({
      where: {
        id,
      },

      include: {
        category: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },

        brand: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    return NextResponse.json(material);
  } catch (error) {
    console.error("GET material error:", error);

    return NextResponse.json({ error: "Failed to load material" }, { status: 500 });
  }
}

// UPDATE MATERIAL
export async function PUT(request: NextRequest, { params }: RouteContext) {
  const accessError = await checkAccess();
  if (accessError) return accessError;

  try {
    const { id } = await params;

    const body = (await request.json()) as Record<string, unknown>;

    const existingMaterial = await prisma.material.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        categoryId: true,
        brandId: true,
        name: true,
        unit: true,
        isActive: true,
      },
    });

    if (!existingMaterial) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    const updateData: Prisma.MaterialUncheckedUpdateInput = {};

    let nextCategoryId = existingMaterial.categoryId;
    let nextBrandId = existingMaterial.brandId;
    let nextName = existingMaterial.name;

    let categoryOrBrandChanged = false;
    let nameChanged = false;

    if (body.categoryId !== undefined) {
      if (typeof body.categoryId !== "string" || !body.categoryId.trim()) {
        return NextResponse.json({ error: "Category is required" }, { status: 400 });
      }

      nextCategoryId = body.categoryId.trim();
      updateData.categoryId = nextCategoryId;
      categoryOrBrandChanged = true;
    }

    if (body.brandId !== undefined) {
      if (typeof body.brandId !== "string" || !body.brandId.trim()) {
        return NextResponse.json({ error: "Brand is required" }, { status: 400 });
      }

      nextBrandId = body.brandId.trim();
      updateData.brandId = nextBrandId;
      categoryOrBrandChanged = true;
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json({ error: "Material name is required" }, { status: 400 });
      }

      const normalizedName = body.name.trim().toUpperCase();

      if (normalizedName.length > 255) {
        return NextResponse.json(
          {
            error: "Material name must not exceed 255 characters",
          },
          { status: 400 },
        );
      }

      nextName = normalizedName;
      updateData.name = normalizedName;
      nameChanged = true;
    }

    if (body.unit !== undefined) {
      if (typeof body.unit !== "string" || !body.unit.trim()) {
        return NextResponse.json({ error: "Unit is required" }, { status: 400 });
      }

      const normalizedUnit = body.unit.trim().toUpperCase();

      if (normalizedUnit.length > 50) {
        return NextResponse.json(
          {
            error: "Unit must not exceed 50 characters",
          },
          { status: 400 },
        );
      }

      updateData.unit = normalizedUnit;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
      }

      updateData.isActive = body.isActive;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields were provided" },
        { status: 400 },
      );
    }

    if (categoryOrBrandChanged) {
      const [category, brand] = await Promise.all([
        prisma.materialCategory.findUnique({
          where: {
            id: nextCategoryId,
          },
          select: {
            id: true,
            isActive: true,
          },
        }),

        prisma.brand.findUnique({
          where: {
            id: nextBrandId,
          },
          select: {
            id: true,
            isActive: true,
            categories: {
              where: {
                id: nextCategoryId,
              },
              select: {
                id: true,
              },
            },
          },
        }),
      ]);

      if (!category) {
        return NextResponse.json(
          { error: "Selected category does not exist" },
          { status: 400 },
        );
      }

      if (!category.isActive) {
        return NextResponse.json(
          {
            error: "Materials cannot use an inactive category",
          },
          { status: 400 },
        );
      }

      if (!brand) {
        return NextResponse.json(
          { error: "Selected brand does not exist" },
          { status: 400 },
        );
      }

      if (!brand.isActive) {
        return NextResponse.json(
          {
            error: "Materials cannot use an inactive brand",
          },
          { status: 400 },
        );
      }

      if (brand.categories.length === 0) {
        return NextResponse.json(
          {
            error: "The selected brand does not belong to the selected category",
          },
          { status: 400 },
        );
      }
    }

    if (categoryOrBrandChanged || nameChanged) {
      const duplicateMaterial = await prisma.material.findFirst({
        where: {
          id: {
            not: id,
          },
          categoryId: nextCategoryId,
          brandId: nextBrandId,
          name: {
            equals: nextName,
            mode: "insensitive",
          },
        },
      });

      if (duplicateMaterial) {
        return NextResponse.json(
          {
            error: "This material already exists for the selected category and brand",
          },
          { status: 409 },
        );
      }
    }

    const updatedMaterial = await prisma.material.update({
      where: {
        id,
      },

      data: updateData,

      include: {
        category: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },

        brand: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
    });

    return NextResponse.json(updatedMaterial);
  } catch (error) {
    console.error("PUT material error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          {
            error: "This material already exists for the selected category and brand",
          },
          { status: 409 },
        );
      }

      if (error.code === "P2003") {
        return NextResponse.json(
          {
            error: "The selected category or brand is invalid",
          },
          { status: 409 },
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json({ error: "Material not found" }, { status: 404 });
      }
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to update material" }, { status: 500 });
  }
}

// DELETE MATERIAL
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const accessError = await checkAccess();
  if (accessError) return accessError;

  try {
    const { id } = await params;

    const material = await prisma.material.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
        name: true,

        _count: {
          select: {
            inventory: true,
            materialReconciliations: true,
          },
        },
      },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    if (material._count.inventory > 0) {
      return NextResponse.json(
        {
          error: "This material is used in inventory. Deactivate it instead.",
        },
        { status: 409 },
      );
    }

    if (material._count.materialReconciliations > 0) {
      return NextResponse.json(
        {
          error:
            "This material is used in material reconciliation. Deactivate it instead.",
        },
        { status: 409 },
      );
    }

    await prisma.material.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: `${material.name} deleted successfully`,
    });
  } catch (error) {
    console.error("DELETE material error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return NextResponse.json(
          {
            error: "This material is currently in use. Deactivate it instead.",
          },
          { status: 409 },
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json({ error: "Material not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ error: "Failed to delete material" }, { status: 500 });
  }
}
