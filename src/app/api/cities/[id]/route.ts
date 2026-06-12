import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requireRole("SUPER_ADMIN");
    const { id } = await params;

    const city = await prisma.city.findUnique({
      where: { id },
    });

    if (!city) {
      return NextResponse.json({ error: "City not found" }, { status: 404 });
    }

    return NextResponse.json(serialize(city));
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requireRole("SUPER_ADMIN");
    const { id } = await params;

    const body = await request.json();
    const { name, isActive } = body;

    const city = await prisma.city.findUnique({
      where: { id },
    });

    if (!city) {
      return NextResponse.json({ error: "City not found" }, { status: 404 });
    }

    if (name !== undefined) {
      if (!name || !name.trim()) {
        return NextResponse.json({ error: "City Name is required" }, { status: 400 });
      }

      const trimmedName = name.trim();

      // Check unique constraint excluding this ID
      const existingConflict = await prisma.city.findFirst({
        where: {
          name: trimmedName,
          NOT: { id },
        },
      });

      if (existingConflict) {
        return NextResponse.json(
          { error: "City with this name already exists" },
          { status: 400 },
        );
      }
    }

    const updatedCity = await prisma.city.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    return NextResponse.json(serialize(updatedCity));
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requireRole("SUPER_ADMIN");

    const { id } = await params;

    const city = await prisma.city.findUnique({
      where: { id },
    });

    if (!city) {
      return NextResponse.json({ error: "City not found" }, { status: 404 });
    }

    await prisma.city.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "City deleted successfully",
    });
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
