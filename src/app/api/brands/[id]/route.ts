import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import prisma from "@/db/prisma";
// import { getCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// async function checkAccess() {
//   const user = await getCurrentUser();

//   if (!user) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   if (user.role !== "SUPER_ADMIN" && user.role !== "CITY_ADMIN") {
//     return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//   }

//   return null;
// }

export async function GET(_request: NextRequest, { params }: RouteContext) {
  // const accessError = await checkAccess();
  // if (accessError) return accessError;

  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    const { id } = await params;

    const brand = await prisma.brand.findUnique({
      where: {
        id,
      },
      include: {
        categories: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    return NextResponse.json(brand);
  } catch (error) {
    console.error("GET brand error:", error);

    return NextResponse.json({ error: "Failed to load brand" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  // const accessError = await checkAccess();
  // if (accessError) return accessError;

  try {
    await requireRole("SUPER_ADMIN");

    const { id } = await params;
    const body = await request.json();

    const existingBrand = await prisma.brand.findUnique({
      where: {
        id,
      },
    });

    if (!existingBrand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    const updateData: Prisma.BrandUpdateInput = {};

    // Brand name is optional for status-only updates
    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

      if (!name) {
        return NextResponse.json({ error: "Brand name is required" }, { status: 400 });
      }

      if (name.length > 150) {
        return NextResponse.json(
          {
            error: "Brand name must not exceed 150 characters",
          },
          { status: 400 },
        );
      }

      const duplicateBrand = await prisma.brand.findFirst({
        where: {
          id: {
            not: id,
          },
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
      });

      if (duplicateBrand) {
        return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
      }

      updateData.name = name;
    }

    // Supports active/inactive toggle
    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
      }

      updateData.isActive = body.isActive;
    }

    // Category update is optional for status-only requests
    if (body.categoryIds !== undefined) {
      const categoryIds: string[] = Array.isArray(body.categoryIds)
        ? Array.from(
            new Set(
              body.categoryIds.filter(
                (categoryId: unknown): categoryId is string =>
                  typeof categoryId === "string" && categoryId.trim() !== "",
              ),
            ),
          )
        : [];

      if (categoryIds.length === 0) {
        return NextResponse.json(
          { error: "Select at least one category" },
          { status: 400 },
        );
      }

      const categories = await prisma.materialCategory.findMany({
        where: {
          id: {
            in: categoryIds,
          },
        },
        select: {
          id: true,
          isActive: true,
        },
      });

      if (categories.length !== categoryIds.length) {
        return NextResponse.json(
          {
            error: "One or more selected categories do not exist",
          },
          { status: 400 },
        );
      }

      const hasInactiveCategory = categories.some((category) => !category.isActive);

      if (hasInactiveCategory) {
        return NextResponse.json(
          {
            error: "Inactive categories cannot be assigned to a brand",
          },
          { status: 400 },
        );
      }

      updateData.categories = {
        set: categoryIds.map((categoryId) => ({
          id: categoryId,
        })),
      };
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields were provided" },
        { status: 400 },
      );
    }

    const updatedBrand = await prisma.brand.update({
      where: {
        id,
      },
      data: updateData,
      include: {
        categories: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    return NextResponse.json(updatedBrand);
  } catch (error) {
    console.error("PUT brand error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
      }

      if (error.code === "P2025") {
        return NextResponse.json({ error: "Brand not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ error: "Failed to update brand" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  // const accessError = await checkAccess();
  // if (accessError) return accessError;

  try {
    await requireRole("SUPER_ADMIN");

    const { id } = await params;

    const brand = await prisma.brand.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            materials: true,
          },
        },
      },
    });

    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    if (brand._count.materials > 0) {
      return NextResponse.json(
        {
          error: "This brand is used by existing materials. Deactivate it instead.",
        },
        { status: 409 },
      );
    }

    await prisma.brand.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: `${brand.name} deleted successfully`,
    });
  } catch (error) {
    console.error("DELETE brand error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return NextResponse.json(
          {
            error: "This brand is currently in use. Deactivate it instead.",
          },
          { status: 409 },
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json({ error: "Brand not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ error: "Failed to delete brand" }, { status: 500 });
  }
}
