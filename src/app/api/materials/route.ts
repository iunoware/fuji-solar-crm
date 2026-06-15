// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { getCurrentUser } from "@/lib/current-user";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: any) => JSON.parse(JSON.stringify(data));

// export async function GET(request: Request) {
//   try {
//     const user = getCurrentUser();
//     if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     const { searchParams } = new URL(request.url);
//     const search = searchParams.get("search");
//     const isActiveParam = searchParams.get("isActive");

//     let isActiveFilter: boolean | undefined = undefined;
//     if (isActiveParam === "true") {
//       isActiveFilter = true;
//     } else if (isActiveParam === "false") {
//       isActiveFilter = false;
//     }

//     const materials = await prisma.material.findMany({
//       where: {
//         name: search ? { contains: search, mode: "insensitive" } : undefined,
//         isActive: isActiveFilter,
//       },
//       orderBy: { name: "asc" },
//     });

//     return NextResponse.json(serialize(materials));
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function POST(request: Request) {
//   try {
//     requireRole("SUPER_ADMIN");

//     const body = await request.json();
//     const { name, unit, isActive } = body;

//     if (!name || !unit) {
//       return NextResponse.json({ error: "Name and Unit are required" }, { status: 400 });
//     }

//     const existing = await prisma.material.findUnique({
//       where: { name },
//     });
//     if (existing) {
//       return NextResponse.json({ error: "Material with this name already exists" }, { status: 400 });
//     }

//     const newMaterial = await prisma.material.create({
//       data: {
//         name,
//         unit,
//         isActive: isActive !== undefined ? isActive : true,
//       },
//     });

//     return NextResponse.json(serialize(newMaterial));
//   } catch (error: any) {
//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";

// GET all materials
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId") || "";

  try {
    const materials = await prisma.material.findMany({
      where: {
        ...(status === "active" && { isActive: true }),
        ...(status === "inactive" && { isActive: false }),
        ...(search && { name: { contains: search, mode: "insensitive" } }),
        ...(categoryId && { categoryId }),
      },
      include: {
        category: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(JSON.parse(JSON.stringify(materials)));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
  }
}

// POST create material
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { categoryId, name, unit, isActive } = body;

    if (!categoryId || !name?.trim() || !unit?.trim()) {
      return NextResponse.json(
        { error: "Category, name, and unit are required" },
        { status: 400 },
      );
    }

    const existing = await prisma.material.findUnique({
      where: { categoryId_name: { categoryId, name: name.trim().toUpperCase() } },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A material with this name already exists in the selected category" },
        { status: 409 },
      );
    }

    const material = await prisma.material.create({
      data: {
        categoryId,
        name: name.trim().toUpperCase(),
        unit: unit.trim().toUpperCase(),
        isActive: isActive ?? true,
      },
      include: { category: { select: { id: true, name: true } } },
    });

    return NextResponse.json(JSON.parse(JSON.stringify(material)), { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create material" }, { status: 500 });
  }
}
