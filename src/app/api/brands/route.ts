// import { NextRequest, NextResponse } from "next/server";
// import { Prisma } from "@prisma/client";

// import prisma from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// export async function GET(request: NextRequest) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

//     const { searchParams } = new URL(request.url);

//     const search = searchParams.get("search")?.trim() ?? "";
//     const status = searchParams.get("status") ?? "all";
//     // const categoryId = searchParams.get("categoryId") ?? "all";
//     const categoryId = searchParams.get("categoryId")?.trim() || "all";

//     const brands = await prisma.brand.findMany({
//       where: {
//         ...(search && {
//           name: {
//             contains: search,
//             mode: "insensitive",
//           },
//         }),

//         ...(status === "active" && {
//           isActive: true,
//         }),

//         ...(status === "inactive" && {
//           isActive: false,
//         }),

//         ...(categoryId !== "all" && {
//           categories: {
//             some: {
//               id: categoryId,
//             },
//           },
//         }),
//       },

//       include: {
//         categories: {
//           orderBy: {
//             name: "asc",
//           },
//         },
//       },

//       orderBy: {
//         createdAt: "desc",
//       },
//     });

//     return NextResponse.json(brands);
//   } catch (error) {
//     console.error("GET brands error:", error);

//     return NextResponse.json({ error: "Failed to load brands" }, { status: 500 });
//   }
// }

// export async function POST(request: NextRequest) {
//   try {
//     await requireRole("SUPER_ADMIN");

//     const body = await request.json();

//     const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

//     // const isActive = typeof body.isActive === "boolean" ? body.isActive : true;
//     if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
//       return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
//     }

//     const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

//     // const categoryIds: string[] = Array.isArray(body.categoryIds)
//     //   ? Array.from(
//     //       new Set(
//     //         // body.categoryIds.filter(
//     //         //   (id: unknown): id is string => typeof id === "string" && id.trim() !== "",
//     //         // ),
//     //         body.categoryIds
//     //           .filter(
//     //             (id: unknown): id is string => typeof id === "string" && id.trim() !== "",
//     //           )
//     //           .map((id: string) => id.trim()),
//     //       ),
//     //     )
//     //   : [];
//     const categoryIds: string[] = Array.isArray(body.categoryIds)
//       ? Array.from(
//           new Set(
//             body.categoryIds
//               .filter(
//                 (id: unknown): id is string => typeof id === "string" && id.trim() !== "",
//               )
//               .map((id: string) => id.trim()),
//           ),
//         )
//       : [];

//     if (!name) {
//       return NextResponse.json({ error: "Brand name is required" }, { status: 400 });
//     }

//     if (name.length > 150) {
//       return NextResponse.json(
//         { error: "Brand name must not exceed 150 characters" },
//         { status: 400 },
//       );
//     }

//     if (categoryIds.length === 0) {
//       return NextResponse.json(
//         { error: "Select at least one category" },
//         { status: 400 },
//       );
//     }

//     const duplicateBrand = await prisma.brand.findFirst({
//       where: {
//         name: {
//           equals: name,
//           mode: "insensitive",
//         },
//       },
//     });

//     if (duplicateBrand) {
//       return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
//     }

//     const categories = await prisma.materialCategory.findMany({
//       where: {
//         id: {
//           in: categoryIds,
//         },
//       },
//       select: {
//         id: true,
//         isActive: true,
//       },
//     });

//     if (categories.length !== categoryIds.length) {
//       return NextResponse.json(
//         { error: "One or more selected categories do not exist" },
//         { status: 400 },
//       );
//     }

//     const hasInactiveCategory = categories.some((category) => !category.isActive);

//     if (hasInactiveCategory) {
//       return NextResponse.json(
//         { error: "Inactive categories cannot be assigned to a brand" },
//         { status: 400 },
//       );
//     }

//     const brand = await prisma.brand.create({
//       data: {
//         name,
//         isActive,

//         categories: {
//           connect: categoryIds.map((id) => ({ id })),
//         },
//       },

//       include: {
//         categories: {
//           orderBy: {
//             name: "asc",
//           },
//         },
//       },
//     });

//     return NextResponse.json(brand, { status: 201 });
//   } catch (error) {
//     console.error("POST brand error:", error);

//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
//       return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
//     }

//     return NextResponse.json({ error: "Failed to create brand" }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

function errorResponse(error: unknown, fallbackMessage: string) {
  const message = error instanceof Error ? error.message : "Internal Server Error";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

export async function GET(request: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status") ?? "all";
    const categoryId = searchParams.get("categoryId")?.trim() || "all";

    const brands = await prisma.brand.findMany({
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

        ...(categoryId !== "all" && {
          categories: {
            some: {
              id: categoryId,
            },
          },
        }),
      },

      include: {
        categories: {
          orderBy: {
            name: "asc",
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(brands);
  } catch (error) {
    console.error("GET brands error:", error);

    return errorResponse(error, "Failed to load brands");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN");

    const body = (await request.json()) as Record<string, unknown>;

    const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Invalid active status" }, { status: 400 });
    }

    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

    const categoryIds: string[] = Array.isArray(body.categoryIds)
      ? Array.from(
          new Set(
            body.categoryIds
              .filter(
                (id: unknown): id is string => typeof id === "string" && id.trim() !== "",
              )
              .map((id: string) => id.trim()),
          ),
        )
      : [];

    if (!name) {
      return NextResponse.json({ error: "Brand name is required" }, { status: 400 });
    }

    if (name.length > 150) {
      return NextResponse.json(
        { error: "Brand name must not exceed 150 characters" },
        { status: 400 },
      );
    }

    if (categoryIds.length === 0) {
      return NextResponse.json(
        { error: "Select at least one category" },
        { status: 400 },
      );
    }

    const duplicateBrand = await prisma.brand.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if (duplicateBrand) {
      return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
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
        { error: "One or more selected categories do not exist" },
        { status: 400 },
      );
    }

    const hasInactiveCategory = categories.some((category) => !category.isActive);

    if (hasInactiveCategory) {
      return NextResponse.json(
        { error: "Inactive categories cannot be assigned to a brand" },
        { status: 400 },
      );
    }

    const brand = await prisma.brand.create({
      data: {
        name,
        isActive,
        categories: {
          connect: categoryIds.map((id) => ({ id })),
        },
      },

      include: {
        categories: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    return NextResponse.json(brand, { status: 201 });
  } catch (error) {
    console.error("POST brand error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json({ error: "Brand already exists" }, { status: 409 });
      }
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    return errorResponse(error, "Failed to create brand");
  }
}
