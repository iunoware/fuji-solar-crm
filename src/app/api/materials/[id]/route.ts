// src\app\api\materials\[id]\route.ts

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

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

    if (body.requiresSerialNumber !== undefined) {
      if (typeof body.requiresSerialNumber !== "boolean") {
        return NextResponse.json(
          { error: "Invalid serial number setting" },
          { status: 400 },
        );
      }

      updateData.requiresSerialNumber = body.requiresSerialNumber;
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

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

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
