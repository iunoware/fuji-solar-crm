// src\app\api\materials\route.ts

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(request: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status") ?? "all";
    const categoryId = searchParams.get("categoryId")?.trim() ?? "";
    const brandId = searchParams.get("brandId")?.trim() ?? "";

    const materials = await prisma.material.findMany({
      where: {
        ...(search && {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }),

        ...(status === "active" && {
          isActive: true,
        }),

        ...(status === "inactive" && {
          isActive: false,
        }),

        ...(categoryId && {
          categoryId,
        }),

        ...(brandId && {
          brandId,
        }),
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

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(materials);
  } catch (error) {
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

export async function POST(request: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = (await request.json()) as Record<string, unknown>;

    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";

    const brandId = typeof body.brandId === "string" ? body.brandId.trim() : "";

    const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

    const unit = typeof body.unit === "string" ? body.unit.trim().toUpperCase() : "";

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
    }

    if (
      body.requiresSerialNumber !== undefined &&
      typeof body.requiresSerialNumber !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Invalid serial number setting" },
        { status: 400 },
      );
    }

    const requiresSerialNumber = body.requiresSerialNumber === true;

    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

    if (!categoryId) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 });
    }

    if (!brandId) {
      return NextResponse.json({ error: "Brand is required" }, { status: 400 });
    }

    if (!name) {
      return NextResponse.json({ error: "Material name is required" }, { status: 400 });
    }

    if (!unit) {
      return NextResponse.json({ error: "Unit is required" }, { status: 400 });
    }

    if (name.length > 255) {
      return NextResponse.json(
        {
          error: "Material name must not exceed 255 characters",
        },
        { status: 400 },
      );
    }

    if (unit.length > 50) {
      return NextResponse.json(
        {
          error: "Unit must not exceed 50 characters",
        },
        { status: 400 },
      );
    }

    const [category, brand] = await Promise.all([
      prisma.materialCategory.findUnique({
        where: {
          id: categoryId,
        },
        select: {
          id: true,
          isActive: true,
        },
      }),

      prisma.brand.findUnique({
        where: {
          id: brandId,
        },
        select: {
          id: true,
          isActive: true,
          categories: {
            where: {
              id: categoryId,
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
          error: "Materials cannot be added to an inactive category",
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
          error: "Materials cannot be added using an inactive brand",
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

    const duplicateMaterial = await prisma.material.findFirst({
      where: {
        categoryId,
        brandId,
        name: {
          equals: name,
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

    const material = await prisma.material.create({
      data: {
        categoryId,
        brandId,
        name,
        unit,
        isActive,
        requiresSerialNumber,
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

    return NextResponse.json(material, {
      status: 201,
    });
  } catch (error) {
    console.error("POST material error:", error);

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
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to create material" }, { status: 500 });
  }
}
