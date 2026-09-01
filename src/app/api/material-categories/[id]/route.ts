import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

// PUT /api/material-categories/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    const body = (await req.json()) as Record<string, unknown>;

    const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

    const isActive = body.isActive;

    if (body.name !== undefined && !name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (isActive !== undefined && typeof isActive !== "boolean") {
      return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
    }

    const existing = await prisma.materialCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (body.name !== undefined) {
      const duplicate = await prisma.materialCategory.findFirst({
        where: {
          name,
          NOT: { id },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { error: "Category with this name already exists" },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.materialCategory.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/material-categories/[id] error:", error);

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

export const PATCH = PUT;

// DELETE /api/material-categories/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;

    const existing = await prisma.materialCategory.findUnique({
      where: { id },
      include: { materials: { take: 1 } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (existing.materials.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete category with existing materials" },
        { status: 409 },
      );
    }

    await prisma.materialCategory.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/material-categories/[id] error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to delete material category" },
      { status: 500 },
    );
  }
}
