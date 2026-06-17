import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";

// PUT /api/material-categories/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, isActive } = body;

    const existing = await prisma.materialCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (name) {
      const duplicate = await prisma.materialCategory.findFirst({
        where: {
          name: name.trim().toUpperCase(),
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
        ...(name !== undefined && { name: name.trim().toUpperCase() }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PUT /api/material-categories/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update material category" },
      { status: 500 },
    );
  }
}

// DELETE /api/material-categories/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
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
  } catch (err) {
    console.error("DELETE /api/material-categories/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete material category" },
      { status: 500 },
    );
  }
}
