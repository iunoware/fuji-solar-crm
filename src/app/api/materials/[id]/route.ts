import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    requireRole("SUPER_ADMIN");
    const { id } = await params;

    const material = await prisma.material.findUnique({
      where: { id },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    return NextResponse.json(serialize(material));
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    requireRole("SUPER_ADMIN");

    const { id } = await params;
    const body = await request.json();
    const { name, unit, isActive } = body;

    if (!name || !unit) {
      return NextResponse.json({ error: "Name and Unit are required" }, { status: 400 });
    }

    // Check if name is unique but not for this material itself
    const existing = await prisma.material.findFirst({
      where: {
        name,
        NOT: { id },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Material with this name already exists" }, { status: 400 });
    }

    const updatedMaterial = await prisma.material.update({
      where: { id },
      data: {
        name,
        unit,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(serialize(updatedMaterial));
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
