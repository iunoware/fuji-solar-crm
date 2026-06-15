import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET(request: Request) {
  try {
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const isActiveParam = searchParams.get("isActive");

    let isActiveFilter: boolean | undefined = undefined;
    if (isActiveParam === "true") {
      isActiveFilter = true;
    } else if (isActiveParam === "false") {
      isActiveFilter = false;
    }

    const materials = await prisma.material.findMany({
      where: {
        name: search ? { contains: search, mode: "insensitive" } : undefined,
        isActive: isActiveFilter,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(serialize(materials));
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    requireRole("SUPER_ADMIN");

    const body = await request.json();
    const { name, unit, isActive } = body;

    if (!name || !unit) {
      return NextResponse.json({ error: "Name and Unit are required" }, { status: 400 });
    }

    // Ensure we have a default category as categoryId is required in the updated schema
    let defaultCategory = await prisma.materialCategory.findFirst();
    if (!defaultCategory) {
      defaultCategory = await prisma.materialCategory.create({
        data: { name: "General" },
      });
    }

    const existing = await prisma.material.findFirst({
      where: { 
        name,
        categoryId: defaultCategory.id,
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Material with this name already exists" }, { status: 400 });
    }

    const newMaterial = await prisma.material.create({
      data: {
        name,
        unit,
        categoryId: defaultCategory.id,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(serialize(newMaterial));
  } catch (error: any) {
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
