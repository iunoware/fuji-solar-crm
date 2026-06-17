// // import { NextResponse } from "next/server";
// // import { prisma } from "@/db/prisma";
// // import { getCurrentUser } from "@/lib/current-user";
// // import { requireRole } from "@/lib/auth-guard";

// // const serialize = (data: any) => JSON.parse(JSON.stringify(data));

// // export async function GET(request: Request) {
// //   try {
// //     const user = getCurrentUser();
// //     if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
// //       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
// //     }

// //     const { searchParams } = new URL(request.url);
// //     const search = searchParams.get("search");
// //     const isActiveParam = searchParams.get("isActive");

// //     let isActiveFilter: boolean | undefined = undefined;
// //     if (isActiveParam === "true") {
// //       isActiveFilter = true;
// //     } else if (isActiveParam === "false") {
// //       isActiveFilter = false;
// //     }

// //     const materials = await prisma.material.findMany({
// //       where: {
// //         name: search ? { contains: search, mode: "insensitive" } : undefined,
// //         isActive: isActiveFilter,
// //       },
// //       orderBy: { name: "asc" },
// //     });

// //     return NextResponse.json(serialize(materials));
// //   } catch (error: any) {
// //     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
// //   }
// // }

// // export async function POST(request: Request) {
// //   try {
// //     requireRole("SUPER_ADMIN");

// //     const body = await request.json();
// //     const { name, unit, isActive } = body;

// //     if (!name || !unit) {
// //       return NextResponse.json({ error: "Name and Unit are required" }, { status: 400 });
// //     }

// //     const existing = await prisma.material.findUnique({
// //       where: { name },
// //     });
// //     if (existing) {
// //       return NextResponse.json({ error: "Material with this name already exists" }, { status: 400 });
// //     }

// //     const newMaterial = await prisma.material.create({
// //       data: {
// //         name,
// //         unit,
// //         isActive: isActive !== undefined ? isActive : true,
// //       },
// //     });

// //     return NextResponse.json(serialize(newMaterial));
// //   } catch (error: any) {
// //     if (error.message === "FORBIDDEN") {
// //       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
// //     }
// //     return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
// //   }
// // }

// import { NextRequest, NextResponse } from "next/server";
// import prisma from "@/db/prisma";

// // GET all materials
// export async function GET(req: NextRequest) {
//   const { searchParams } = new URL(req.url);
//   const status = searchParams.get("status") || "all";
//   const search = searchParams.get("search") || "";
//   const categoryId = searchParams.get("categoryId") || "";

//   try {
//     const materials = await prisma.material.findMany({
//       where: {
//         ...(status === "active" && { isActive: true }),
//         ...(status === "inactive" && { isActive: false }),
//         ...(search && { name: { contains: search, mode: "insensitive" } }),
//         ...(categoryId && { categoryId }),
//       },
//       include: {
//         category: { select: { id: true, name: true } },
//       },
//       orderBy: { createdAt: "desc" },
//     });

//     return NextResponse.json(JSON.parse(JSON.stringify(materials)));
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
//   }
// }

// // POST create material
// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json();
//     const { categoryId, name, unit, isActive } = body;

//     if (!categoryId || !name?.trim() || !unit?.trim()) {
//       return NextResponse.json(
//         { error: "Category, name, and unit are required" },
//         { status: 400 },
//       );
//     }

//     const existing = await prisma.material.findUnique({
//       where: { categoryId_name: { categoryId, name: name.trim().toUpperCase() } },
//     });

//     if (existing) {
//       return NextResponse.json(
//         { error: "A material with this name already exists in the selected category" },
//         { status: 409 },
//       );
//     }

//     const material = await prisma.material.create({
//       data: {
//         categoryId,
//         name: name.trim().toUpperCase(),
//         unit: unit.trim().toUpperCase(),
//         isActive: isActive ?? true,
//       },
//       include: { category: { select: { id: true, name: true } } },
//     });

//     return NextResponse.json(JSON.parse(JSON.stringify(material)), { status: 201 });
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: "Failed to create material" }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import prisma from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";

async function checkAccess() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CITY_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return null;
}

// GET ALL MATERIALS
export async function GET(request: NextRequest) {
  const accessError = await checkAccess();
  if (accessError) return accessError;

  try {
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
    console.error("GET materials error:", error);

    return NextResponse.json({ error: "Failed to load materials" }, { status: 500 });
  }
}

// CREATE MATERIAL
export async function POST(request: NextRequest) {
  const accessError = await checkAccess();
  if (accessError) return accessError;

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";

    const brandId = typeof body.brandId === "string" ? body.brandId.trim() : "";

    const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

    const unit = typeof body.unit === "string" ? body.unit.trim().toUpperCase() : "";

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
    }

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
