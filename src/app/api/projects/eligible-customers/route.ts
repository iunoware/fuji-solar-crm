// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { NextResponse } from "next/server";
// import { PipelineStage, ProjectStatus } from "@prisma/client";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// export async function GET(request: Request) {
//   try {
//     const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     if (user.role !== "SUPER_ADMIN" && !user.cityId) {
//       return NextResponse.json(
//         { error: "City admin does not have a city assigned" },
//         { status: 403 },
//       );
//     }

//     const { searchParams } = new URL(request.url);
//     const search = searchParams.get("search")?.trim() || "";

//     const conditions: any[] = [
//       {
//         deletedAt: null,
//       },
//       {
//         currentStage: PipelineStage.INVOICE_GENERATED,
//       },
//       {
//         projects: {
//           none: {
//             status: ProjectStatus.ACTIVE,
//             deletedAt: null,
//           },
//         },
//       },
//     ];

//     if (user.role !== "SUPER_ADMIN") {
//       conditions.push({
//         cityId: user.cityId,
//       });
//     }

//     if (search) {
//       conditions.push({
//         OR: [
//           {
//             name: {
//               contains: search,
//               mode: "insensitive",
//             },
//           },
//           {
//             phone: {
//               contains: search,
//             },
//           },
//           {
//             email: {
//               contains: search,
//               mode: "insensitive",
//             },
//           },
//         ],
//       });
//     }

//     const customers = await prisma.customer.findMany({
//       where: {
//         AND: conditions,
//       },
//       select: {
//         id: true,
//         name: true,
//         phone: true,
//         email: true,
//         address: true,
//         cityId: true,
//         currentStage: true,
//         city: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },
//       },
//       orderBy: {
//         updatedAt: "desc",
//       },
//       take: 25,
//     });

//     return NextResponse.json({
//       customers: serialize(customers),
//     });
//   } catch (error: unknown) {
//     console.error("GET /api/projects/eligible-customers error:", error);

//     const message = error instanceof Error ? error.message : "Internal Server Error";

//     if (message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json(
//       { error: "Failed to load eligible customers" },
//       { status: 500 },
//     );
//   }
// }

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { PipelineStage, ProjectStatus } from "@prisma/client";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";

    const conditions: any[] = [
      {
        deletedAt: null,
      },
      {
        currentStage: PipelineStage.INVOICE_GENERATED,
      },
      {
        projects: {
          none: {
            status: ProjectStatus.ACTIVE,
            deletedAt: null,
          },
        },
      },
    ];

    if (search) {
      conditions.push({
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            phone: {
              contains: search,
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      });
    }

    const customers = await prisma.customer.findMany({
      where: {
        AND: conditions,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        address: true,
        cityId: true,
        currentStage: true,
        city: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 25,
    });

    return NextResponse.json({
      customers: serialize(customers),
    });
  } catch (error: unknown) {
    console.error("GET /api/projects/eligible-customers error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load eligible customers" },
      { status: 500 },
    );
  }
}
