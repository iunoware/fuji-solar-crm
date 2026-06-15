// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: any) => JSON.parse(JSON.stringify(data));

// export async function GET(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     requireRole("SUPER_ADMIN");
//     const { id } = await params;

//     const material = await prisma.material.findUnique({
//       where: { id },
//     });

//     if (!material) {
//       return NextResponse.json({ error: "Material not found" }, { status: 404 });
//     }

//     return NextResponse.json(serialize(material));
//   } catch (error: any) {
//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function PUT(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     requireRole("SUPER_ADMIN");

//     const { id } = await params;
//     const body = await request.json();
//     const { name, unit, isActive } = body;

//     if (!name || !unit) {
//       return NextResponse.json({ error: "Name and Unit are required" }, { status: 400 });
//     }

//     // Check if name is unique but not for this material itself
//     const existing = await prisma.material.findFirst({
//       where: {
//         name,
//         NOT: { id },
//       },
//     });
//     if (existing) {
//       return NextResponse.json({ error: "Material with this name already exists" }, { status: 400 });
//     }

//     const updatedMaterial = await prisma.material.update({
//       where: { id },
//       data: {
//         name,
//         unit,
//         isActive: isActive !== undefined ? isActive : true,
//       },
//     });

//     return NextResponse.json(serialize(updatedMaterial));
//   } catch (error: any) {
//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
// import prisma from "@/lib/prisma";
import prisma from "@/db/prisma";

// PUT update material
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { categoryId, name, unit, isActive } = body;

    // Check duplicate only if name or category is being changed
    if (categoryId && name) {
      const existing = await prisma.material.findUnique({
        where: { categoryId_name: { categoryId, name: name.trim().toUpperCase() } },
      });
      if (existing && existing.id !== id) {
        return NextResponse.json(
          { error: "A material with this name already exists in the selected category" },
          { status: 409 },
        );
      }
    }

    const material = await prisma.material.update({
      where: { id },
      data: {
        ...(categoryId && { categoryId }),
        ...(name && { name: name.trim().toUpperCase() }),
        ...(unit && { unit: unit.trim().toUpperCase() }),
        ...(isActive !== undefined && { isActive }),
      },
      include: { category: { select: { id: true, name: true } } },
    });

    return NextResponse.json(JSON.parse(JSON.stringify(material)));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update material" }, { status: 500 });
  }
}

// DELETE material
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    // Check if material is in use
    const inUse = await prisma.inventory.findFirst({ where: { materialId: id } });
    if (inUse) {
      return NextResponse.json(
        { error: "Cannot delete — this material is used in inventory" },
        { status: 409 },
      );
    }

    await prisma.material.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete material" }, { status: 500 });
  }
}
