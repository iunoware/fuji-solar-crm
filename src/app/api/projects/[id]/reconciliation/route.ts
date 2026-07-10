// import { NextResponse } from "next/server";
// import { Prisma } from "@prisma/client";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// type RouteContext = {
//   params: Promise<{
//     projectId: string;
//   }>;
// };

// class ApiError extends Error {
//   constructor(
//     public status: number,
//     message: string,
//   ) {
//     super(message);
//   }
// }

// function authErrorResponse(error: unknown) {
//   if (error instanceof Error) {
//     if (error.message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//   }

//   return null;
// }

// function toDecimal(value: unknown, fieldName: string) {
//   const raw = String(value ?? "").trim();

//   if (!raw || Number.isNaN(Number(raw))) {
//     throw new ApiError(400, `${fieldName} must be a valid number`);
//   }

//   const decimal = new Prisma.Decimal(raw);

//   if (decimal.lessThan(0)) {
//     throw new ApiError(400, `${fieldName} cannot be negative`);
//   }

//   return decimal;
// }

// async function getProjectOrThrow(projectId: string, currentUser: any) {
//   const project = await prisma.project.findFirst({
//     where: {
//       id: projectId,
//       deletedAt: null,
//     },
//     include: {
//       customer: {
//         select: {
//           id: true,
//           cityId: true,
//           name: true,
//         },
//       },
//     },
//   });

//   if (!project) {
//     throw new ApiError(404, "Project not found");
//   }

//   if (
//     currentUser.role !== "SUPER_ADMIN" &&
//     currentUser.cityId &&
//     project.customer.cityId !== currentUser.cityId
//   ) {
//     throw new ApiError(403, "You can only reconcile projects in your assigned city");
//   }

//   return project;
// }

// export async function GET(_request: Request, context: RouteContext) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { projectId } = await context.params;

//     await getProjectOrThrow(projectId, currentUser);

//     const issueItems = await prisma.materialIssueItem.findMany({
//       where: {
//         issue: {
//           projectId,
//         },
//       },
//       include: {
//         inventory: {
//           include: {
//             material: {
//               include: {
//                 category: true,
//                 brand: true,
//               },
//             },
//           },
//         },
//       },
//       orderBy: {
//         id: "asc",
//       },
//     });

//     const rows = issueItems.map((item) => {
//       const issuedQty = Number(item.issuedQty);
//       const savedUsedQty = Number(item.usedQty);
//       const savedReturnedQty = Number(item.returnedQty);

//       const hasPreviousReconciliation = savedUsedQty > 0 || savedReturnedQty > 0;

//       return {
//         issueItemId: item.id,
//         inventoryId: item.inventoryId,
//         materialId: item.inventory.materialId,
//         materialName: item.inventory.material.name,
//         categoryName: item.inventory.material.category.name,
//         brandName: item.inventory.material.brand.name,
//         unit: item.inventory.material.unit,
//         issuedQty: item.issuedQty.toString(),

//         // Default assumption: all issued materials were used.
//         // User only changes this if some material is left out or extra material was used.
//         usedQty: hasPreviousReconciliation
//           ? item.usedQty.toString()
//           : item.issuedQty.toString(),

//         returnedQty: item.returnedQty.toString(),
//         currentStock: item.inventory.quantity.toString(),
//       };
//     });

//     return NextResponse.json({ rows });
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("GET reconciliation error:", error);
//     return NextResponse.json(
//       { error: "Failed to load reconciliation data" },
//       { status: 500 },
//     );
//   }
// }

// export async function POST(request: Request, context: RouteContext) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { projectId } = await context.params;

//     await getProjectOrThrow(projectId, currentUser);

//     const body = await request.json();

//     if (!Array.isArray(body.rows) || body.rows.length === 0) {
//       throw new ApiError(400, "Reconciliation rows are required");
//     }

//     const rows = body.rows.map((row: any) => ({
//       issueItemId: String(row.issueItemId || ""),
//       usedQty: toDecimal(row.usedQty, "Used quantity"),
//       returnedQty: toDecimal(row.returnedQty, "Returned quantity"),
//     }));

//     const issueItemIds = rows.map((row) => row.issueItemId);

//     const issueItems = await prisma.materialIssueItem.findMany({
//       where: {
//         id: {
//           in: issueItemIds,
//         },
//         issue: {
//           projectId,
//         },
//       },
//       include: {
//         inventory: {
//           include: {
//             material: true,
//           },
//         },
//       },
//     });

//     if (issueItems.length !== rows.length) {
//       throw new ApiError(400, "Invalid reconciliation items");
//     }

//     const rowMap = new Map(rows.map((row) => [row.issueItemId, row]));
//     const zero = new Prisma.Decimal(0);

//     await prisma.$transaction(async (tx) => {
//       const inventoryDeltas = new Map<string, Prisma.Decimal>();

//       for (const item of issueItems) {
//         const row = rowMap.get(item.id);
//         if (!row) continue;

//         const issuedQty = new Prisma.Decimal(item.issuedQty);
//         const usedQty = row.usedQty;

//         const expectedReturnedQty = usedQty.lessThanOrEqualTo(issuedQty)
//           ? issuedQty.minus(usedQty)
//           : zero;

//         if (!row.returnedQty.equals(expectedReturnedQty)) {
//           throw new ApiError(
//             400,
//             `Returned quantity mismatch for ${item.inventory.material.name}`,
//           );
//         }

//         const oldUsedQty = new Prisma.Decimal(item.usedQty);
//         const oldReturnedQty = new Prisma.Decimal(item.returnedQty);

//         const oldExtraUsed = oldUsedQty.greaterThan(issuedQty)
//           ? oldUsedQty.minus(issuedQty)
//           : zero;

//         const newExtraUsed = usedQty.greaterThan(issuedQty)
//           ? usedQty.minus(issuedQty)
//           : zero;

//         const returnedDelta = row.returnedQty.minus(oldReturnedQty);
//         const extraUsedDelta = newExtraUsed.minus(oldExtraUsed);

//         // Positive delta increases stock.
//         // Negative delta decreases stock.
//         const stockDelta = returnedDelta.minus(extraUsedDelta);

//         const previousDelta = inventoryDeltas.get(item.inventoryId) ?? zero;
//         inventoryDeltas.set(item.inventoryId, previousDelta.plus(stockDelta));

//         await tx.materialIssueItem.update({
//           where: {
//             id: item.id,
//           },
//           data: {
//             usedQty: row.usedQty,
//             returnedQty: row.returnedQty,
//           },
//         });

//         if (!stockDelta.equals(zero)) {
//           await tx.inventoryTransaction.create({
//             data: {
//               inventoryId: item.inventoryId,
//               type: stockDelta.greaterThan(zero) ? "RETURN" : "ISSUE",
//               quantity: stockDelta.abs(),
//               createdById: currentUser.id,
//               remarks: stockDelta.greaterThan(zero)
//                 ? `Material returned during reconciliation for project ${projectId}`
//                 : `Extra material used during reconciliation for project ${projectId}`,
//             },
//           });
//         }
//       }

//       for (const [inventoryId, delta] of inventoryDeltas.entries()) {
//         if (delta.equals(zero)) continue;

//         const inventory = await tx.inventory.findUnique({
//           where: {
//             id: inventoryId,
//           },
//           select: {
//             quantity: true,
//           },
//         });

//         if (!inventory) {
//           throw new ApiError(404, "Inventory item not found");
//         }

//         const finalStock = new Prisma.Decimal(inventory.quantity).plus(delta);

//         if (finalStock.lessThan(zero)) {
//           throw new ApiError(400, "Not enough stock available for extra used materials");
//         }

//         await tx.inventory.update({
//           where: {
//             id: inventoryId,
//           },
//           data: delta.greaterThan(zero)
//             ? {
//                 quantity: {
//                   increment: delta,
//                 },
//               }
//             : {
//                 quantity: {
//                   decrement: delta.abs(),
//                 },
//               },
//         });
//       }

//       const updatedIssueItems = await tx.materialIssueItem.findMany({
//         where: {
//           issue: {
//             projectId,
//           },
//         },
//         include: {
//           inventory: true,
//         },
//       });

//       const grouped = new Map<
//         string,
//         {
//           materialId: string;
//           issuedQty: Prisma.Decimal;
//           usedQty: Prisma.Decimal;
//         }
//       >();

//       for (const item of updatedIssueItems) {
//         const materialId = item.inventory.materialId;
//         const existing = grouped.get(materialId);

//         if (!existing) {
//           grouped.set(materialId, {
//             materialId,
//             issuedQty: new Prisma.Decimal(item.issuedQty),
//             usedQty: new Prisma.Decimal(item.usedQty),
//           });
//         } else {
//           existing.issuedQty = existing.issuedQty.plus(item.issuedQty);
//           existing.usedQty = existing.usedQty.plus(item.usedQty);
//         }
//       }

//       await tx.materialReconciliation.deleteMany({
//         where: {
//           projectId,
//         },
//       });

//       const reconciliationRows = Array.from(grouped.values()).map((item) => ({
//         projectId,
//         materialId: item.materialId,
//         requiredQty: item.issuedQty,
//         issuedQty: item.issuedQty,
//         usedQty: item.usedQty,
//         remainingQty: item.issuedQty.minus(item.usedQty),
//       }));

//       if (reconciliationRows.length > 0) {
//         await tx.materialReconciliation.createMany({
//           data: reconciliationRows,
//         });
//       }
//     });

//     return NextResponse.json({
//       message: "Material reconciliation saved successfully",
//     });
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("POST reconciliation error:", error);
//     return NextResponse.json(
//       { error: "Failed to save material reconciliation" },
//       { status: 500 },
//     );
//   }
// }

// // import { NextResponse } from "next/server";
// // import { Prisma } from "@prisma/client";
// // import { prisma } from "@/db/prisma";
// // import { requireRole } from "@/lib/auth-guard";

// // export const dynamic = "force-dynamic";

// // type RouteContext = {
// //   params:
// //     | {
// //         projectId: string;
// //       }
// //     | Promise<{
// //         projectId: string;
// //       }>;
// // };

// // class ApiError extends Error {
// //   constructor(
// //     public status: number,
// //     message: string,
// //   ) {
// //     super(message);
// //   }
// // }

// // function authErrorResponse(error: unknown) {
// //   if (error instanceof Error) {
// //     if (error.message === "UNAUTHORIZED") {
// //       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
// //     }

// //     if (error.message === "FORBIDDEN") {
// //       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
// //     }
// //   }

// //   return null;
// // }

// // function errorResponse(error: unknown, fallbackMessage: string) {
// //   const authResponse = authErrorResponse(error);
// //   if (authResponse) return authResponse;

// //   if (error instanceof ApiError) {
// //     return NextResponse.json({ error: error.message }, { status: error.status });
// //   }

// //   console.error(fallbackMessage, error);

// //   const message =
// //     process.env.NODE_ENV === "development" && error instanceof Error
// //       ? error.message
// //       : fallbackMessage;

// //   return NextResponse.json({ error: message }, { status: 500 });
// // }

// // async function readProjectId(context: RouteContext) {
// //   const params = await Promise.resolve(context.params);
// //   const projectId = params?.projectId;

// //   if (!projectId) {
// //     throw new ApiError(400, "Project id is required");
// //   }

// //   return projectId;
// // }

// // function readDecimal(value: unknown, fieldName: string) {
// //   const raw = String(value ?? "").trim();

// //   if (!raw || Number.isNaN(Number(raw))) {
// //     throw new ApiError(400, `${fieldName} must be a valid number`);
// //   }

// //   const decimal = new Prisma.Decimal(raw);

// //   if (decimal.lessThan(0)) {
// //     throw new ApiError(400, `${fieldName} cannot be negative`);
// //   }

// //   return decimal;
// // }

// // async function getProjectOrThrow(projectId: string, currentUser: any) {
// //   const project = await prisma.project.findFirst({
// //     where: {
// //       id: projectId,
// //       deletedAt: null,
// //     },
// //     include: {
// //       customer: {
// //         select: {
// //           id: true,
// //           cityId: true,
// //           name: true,
// //         },
// //       },
// //     },
// //   });

// //   if (!project) {
// //     throw new ApiError(404, "Project not found");
// //   }

// //   if (
// //     currentUser.role !== "SUPER_ADMIN" &&
// //     currentUser.cityId &&
// //     project.customer.cityId !== currentUser.cityId
// //   ) {
// //     throw new ApiError(403, "You can only reconcile projects in your assigned city");
// //   }

// //   return project;
// // }

// // export async function GET(_request: Request, context: RouteContext) {
// //   try {
// //     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
// //     const projectId = await readProjectId(context);

// //     await getProjectOrThrow(projectId, currentUser);

// //     const issueItems = await prisma.materialIssueItem.findMany({
// //       where: {
// //         issue: {
// //           projectId,
// //         },
// //       },
// //       include: {
// //         inventory: {
// //           select: {
// //             id: true,
// //             materialId: true,
// //             quantity: true,
// //             material: {
// //               select: {
// //                 id: true,
// //                 name: true,
// //                 unit: true,
// //                 category: {
// //                   select: {
// //                     name: true,
// //                   },
// //                 },
// //                 brand: {
// //                   select: {
// //                     name: true,
// //                   },
// //                 },
// //               },
// //             },
// //           },
// //         },
// //       },
// //       orderBy: {
// //         id: "asc",
// //       },
// //     });

// //     const rows = issueItems.map((item) => {
// //       const issuedQty = Number(item.issuedQty);
// //       const savedUsedQty = Number(item.usedQty);
// //       const savedReturnedQty = Number(item.returnedQty);
// //       const hasPreviousReconciliation = savedUsedQty > 0 || savedReturnedQty > 0;

// //       return {
// //         issueItemId: item.id,
// //         inventoryId: item.inventoryId,
// //         materialId: item.inventory.materialId,
// //         materialName: item.inventory.material?.name ?? "Unknown material",
// //         categoryName: item.inventory.material?.category?.name ?? "Uncategorized",
// //         brandName: item.inventory.material?.brand?.name ?? "No brand",
// //         unit: item.inventory.material?.unit ?? "NOS",
// //         issuedQty: item.issuedQty.toString(),
// //         usedQty: hasPreviousReconciliation
// //           ? item.usedQty.toString()
// //           : issuedQty.toString(),
// //         returnedQty: item.returnedQty.toString(),
// //         currentStock: item.inventory.quantity.toString(),
// //       };
// //     });

// //     return NextResponse.json({ rows });
// //   } catch (error) {
// //     return errorResponse(error, "Failed to load reconciliation data");
// //   }
// // }

// // export async function POST(request: Request, context: RouteContext) {
// //   try {
// //     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
// //     const projectId = await readProjectId(context);

// //     await getProjectOrThrow(projectId, currentUser);

// //     const body = await request.json();

// //     if (!Array.isArray(body.rows) || body.rows.length === 0) {
// //       throw new ApiError(400, "Reconciliation rows are required");
// //     }

// //     const rows = body.rows.map((row: any) => ({
// //       issueItemId: String(row.issueItemId || ""),
// //       usedQty: readDecimal(row.usedQty, "Used quantity"),
// //       returnedQty: readDecimal(row.returnedQty, "Returned quantity"),
// //     }));

// //     const issueItemIds = rows.map((row) => row.issueItemId);

// //     const issueItems = await prisma.materialIssueItem.findMany({
// //       where: {
// //         id: {
// //           in: issueItemIds,
// //         },
// //         issue: {
// //           projectId,
// //         },
// //       },
// //       include: {
// //         inventory: {
// //           include: {
// //             material: true,
// //           },
// //         },
// //       },
// //     });

// //     if (issueItems.length !== rows.length) {
// //       throw new ApiError(400, "Invalid reconciliation items");
// //     }

// //     const rowMap = new Map(rows.map((row) => [row.issueItemId, row]));
// //     const zero = new Prisma.Decimal(0);

// //     await prisma.$transaction(async (tx) => {
// //       const inventoryDeltas = new Map<string, Prisma.Decimal>();

// //       for (const item of issueItems) {
// //         const row = rowMap.get(item.id);
// //         if (!row) continue;

// //         const issuedQty = new Prisma.Decimal(item.issuedQty);
// //         const usedQty = row.usedQty;

// //         const expectedReturnedQty = usedQty.lessThanOrEqualTo(issuedQty)
// //           ? issuedQty.minus(usedQty)
// //           : zero;

// //         if (!row.returnedQty.equals(expectedReturnedQty)) {
// //           throw new ApiError(
// //             400,
// //             `Returned quantity mismatch for ${item.inventory.material.name}`,
// //           );
// //         }

// //         const oldUsedQty = new Prisma.Decimal(item.usedQty);
// //         const oldReturnedQty = new Prisma.Decimal(item.returnedQty);

// //         const oldExtraUsed = oldUsedQty.greaterThan(issuedQty)
// //           ? oldUsedQty.minus(issuedQty)
// //           : zero;

// //         const newExtraUsed = usedQty.greaterThan(issuedQty)
// //           ? usedQty.minus(issuedQty)
// //           : zero;

// //         const returnedDelta = row.returnedQty.minus(oldReturnedQty);
// //         const extraUsedDelta = newExtraUsed.minus(oldExtraUsed);

// //         // Positive stockDelta increases stock.
// //         // Negative stockDelta decreases stock.
// //         const stockDelta = returnedDelta.minus(extraUsedDelta);

// //         const previousDelta = inventoryDeltas.get(item.inventoryId) ?? zero;
// //         inventoryDeltas.set(item.inventoryId, previousDelta.plus(stockDelta));

// //         await tx.materialIssueItem.update({
// //           where: {
// //             id: item.id,
// //           },
// //           data: {
// //             usedQty: row.usedQty.toString(),
// //             returnedQty: row.returnedQty.toString(),
// //           },
// //         });

// //         if (!stockDelta.equals(zero)) {
// //           await tx.inventoryTransaction.create({
// //             data: {
// //               inventoryId: item.inventoryId,
// //               type: stockDelta.greaterThan(zero) ? "RETURN" : "ISSUE",
// //               quantity: stockDelta.abs().toString(),
// //               createdById: currentUser.id,
// //               remarks: stockDelta.greaterThan(zero)
// //                 ? `Material returned during reconciliation for project ${projectId}`
// //                 : `Extra material used during reconciliation for project ${projectId}`,
// //             },
// //           });
// //         }
// //       }

// //       for (const [inventoryId, delta] of inventoryDeltas.entries()) {
// //         if (delta.equals(zero)) continue;

// //         const inventory = await tx.inventory.findUnique({
// //           where: {
// //             id: inventoryId,
// //           },
// //           select: {
// //             quantity: true,
// //           },
// //         });

// //         if (!inventory) {
// //           throw new ApiError(404, "Inventory item not found");
// //         }

// //         const finalStock = new Prisma.Decimal(inventory.quantity).plus(delta);

// //         if (finalStock.lessThan(zero)) {
// //           throw new ApiError(400, "Not enough stock available for extra used materials");
// //         }

// //         await tx.inventory.update({
// //           where: {
// //             id: inventoryId,
// //           },
// //           data: delta.greaterThan(zero)
// //             ? {
// //                 quantity: {
// //                   increment: delta.toString(),
// //                 },
// //               }
// //             : {
// //                 quantity: {
// //                   decrement: delta.abs().toString(),
// //                 },
// //               },
// //         });
// //       }

// //       const updatedIssueItems = await tx.materialIssueItem.findMany({
// //         where: {
// //           issue: {
// //             projectId,
// //           },
// //         },
// //         include: {
// //           inventory: {
// //             select: {
// //               materialId: true,
// //             },
// //           },
// //         },
// //       });

// //       const grouped = new Map<
// //         string,
// //         {
// //           materialId: string;
// //           issuedQty: Prisma.Decimal;
// //           usedQty: Prisma.Decimal;
// //         }
// //       >();

// //       for (const item of updatedIssueItems) {
// //         const materialId = item.inventory.materialId;
// //         const existing = grouped.get(materialId);

// //         if (!existing) {
// //           grouped.set(materialId, {
// //             materialId,
// //             issuedQty: new Prisma.Decimal(item.issuedQty),
// //             usedQty: new Prisma.Decimal(item.usedQty),
// //           });
// //         } else {
// //           existing.issuedQty = existing.issuedQty.plus(item.issuedQty);
// //           existing.usedQty = existing.usedQty.plus(item.usedQty);
// //         }
// //       }

// //       await tx.materialReconciliation.deleteMany({
// //         where: {
// //           projectId,
// //         },
// //       });

// //       const reconciliationRows = Array.from(grouped.values()).map((item) => ({
// //         projectId,
// //         materialId: item.materialId,
// //         requiredQty: item.issuedQty.toString(),
// //         issuedQty: item.issuedQty.toString(),
// //         usedQty: item.usedQty.toString(),
// //         remainingQty: item.issuedQty.minus(item.usedQty).toString(),
// //       }));

// //       if (reconciliationRows.length > 0) {
// //         await tx.materialReconciliation.createMany({
// //           data: reconciliationRows,
// //         });
// //       }
// //     });

// //     return NextResponse.json({
// //       message: "Material reconciliation saved successfully",
// //     });
// //   } catch (error) {
// //     return errorResponse(error, "Failed to save material reconciliation");
// //   }
// // }

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{
    projectId: string;
  }>;
};

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function authErrorResponse(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return null;
}

function toDecimal(value: unknown, fieldName: string) {
  const raw = String(value ?? "").trim();

  if (!raw || Number.isNaN(Number(raw))) {
    throw new ApiError(400, `${fieldName} must be a valid number`);
  }

  const decimal = new Prisma.Decimal(raw);

  if (decimal.lessThan(0)) {
    throw new ApiError(400, `${fieldName} cannot be negative`);
  }

  return decimal;
}

async function getProjectOrThrow(projectId: string) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      deletedAt: null,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return project;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { projectId } = await context.params;

    await getProjectOrThrow(projectId);

    const issueItems = await prisma.materialIssueItem.findMany({
      where: {
        issue: {
          projectId,
        },
      },
      include: {
        inventory: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const rows = issueItems.map((item) => {
      const issuedQty = Number(item.issuedQty);
      const savedUsedQty = Number(item.usedQty);
      const savedReturnedQty = Number(item.returnedQty);

      const hasPreviousReconciliation = savedUsedQty > 0 || savedReturnedQty > 0;

      return {
        issueItemId: item.id,
        inventoryId: item.inventoryId,
        materialId: item.inventory.materialId,
        materialName: item.inventory.material.name,
        categoryName: item.inventory.material.category?.name ?? "Uncategorized",
        brandName: item.inventory.material.brand?.name ?? "No Brand",
        unit: item.inventory.material.unit,
        issuedQty: item.issuedQty.toString(),
        usedQty: hasPreviousReconciliation
          ? item.usedQty.toString()
          : item.issuedQty.toString(),
        returnedQty: item.returnedQty.toString(),
        currentStock: item.inventory.quantity.toString(),
      };
    });

    return NextResponse.json({ rows });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("GET /api/projects/[id]/reconciliation error:", error);

    return NextResponse.json(
      { error: "Failed to load reconciliation data" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { projectId } = await context.params;

    await getProjectOrThrow(projectId);

    const body = await request.json();

    if (!Array.isArray(body.rows) || body.rows.length === 0) {
      throw new ApiError(400, "Reconciliation rows are required");
    }

    const rows = body.rows.map((row: unknown) => {
      const data = row && typeof row === "object" ? (row as Record<string, unknown>) : {};

      return {
        issueItemId: String(data.issueItemId ?? ""),
        usedQty: toDecimal(data.usedQty, "Used quantity"),
        returnedQty: toDecimal(data.returnedQty, "Returned quantity"),
      };
    });

    const issueItemIds = rows.map((row) => row.issueItemId);

    const issueItems = await prisma.materialIssueItem.findMany({
      where: {
        id: {
          in: issueItemIds,
        },
        issue: {
          projectId,
        },
      },
      include: {
        inventory: {
          include: {
            material: true,
          },
        },
      },
    });

    if (issueItems.length !== rows.length) {
      throw new ApiError(400, "Invalid reconciliation items");
    }

    const rowMap = new Map(rows.map((row) => [row.issueItemId, row]));

    const zero = new Prisma.Decimal(0);

    await prisma.$transaction(async (tx) => {
      const inventoryDeltas = new Map<string, Prisma.Decimal>();

      for (const item of issueItems) {
        const row = rowMap.get(item.id);

        if (!row) {
          continue;
        }

        const issuedQty = new Prisma.Decimal(item.issuedQty);

        const usedQty = row.usedQty;

        const expectedReturnedQty = usedQty.lessThanOrEqualTo(issuedQty)
          ? issuedQty.minus(usedQty)
          : zero;

        if (!row.returnedQty.equals(expectedReturnedQty)) {
          throw new ApiError(
            400,
            `Returned quantity mismatch for ${item.inventory.material.name}`,
          );
        }

        const oldUsedQty = new Prisma.Decimal(item.usedQty);

        const oldReturnedQty = new Prisma.Decimal(item.returnedQty);

        const oldExtraUsed = oldUsedQty.greaterThan(issuedQty)
          ? oldUsedQty.minus(issuedQty)
          : zero;

        const newExtraUsed = usedQty.greaterThan(issuedQty)
          ? usedQty.minus(issuedQty)
          : zero;

        const returnedDelta = row.returnedQty.minus(oldReturnedQty);

        const extraUsedDelta = newExtraUsed.minus(oldExtraUsed);

        const stockDelta = returnedDelta.minus(extraUsedDelta);

        const previousDelta = inventoryDeltas.get(item.inventoryId) ?? zero;

        inventoryDeltas.set(item.inventoryId, previousDelta.plus(stockDelta));

        await tx.materialIssueItem.update({
          where: {
            id: item.id,
          },
          data: {
            usedQty: row.usedQty,
            returnedQty: row.returnedQty,
          },
        });

        if (!stockDelta.equals(zero)) {
          await tx.inventoryTransaction.create({
            data: {
              inventoryId: item.inventoryId,
              type: stockDelta.greaterThan(zero) ? "RETURN" : "ISSUE",
              quantity: stockDelta.abs(),
              createdById: currentUser.id,
              remarks: stockDelta.greaterThan(zero)
                ? `Material returned during reconciliation for project ${projectId}`
                : `Extra material used during reconciliation for project ${projectId}`,
            },
          });
        }
      }

      for (const [inventoryId, delta] of inventoryDeltas.entries()) {
        if (delta.equals(zero)) {
          continue;
        }

        const inventory = await tx.inventory.findUnique({
          where: {
            id: inventoryId,
          },
          select: {
            quantity: true,
          },
        });

        if (!inventory) {
          throw new ApiError(404, "Inventory item not found");
        }

        const finalStock = new Prisma.Decimal(inventory.quantity).plus(delta);

        if (finalStock.lessThan(zero)) {
          throw new ApiError(400, "Not enough stock available for extra used materials");
        }

        await tx.inventory.update({
          where: {
            id: inventoryId,
          },
          data: delta.greaterThan(zero)
            ? {
                quantity: {
                  increment: delta,
                },
              }
            : {
                quantity: {
                  decrement: delta.abs(),
                },
              },
        });
      }

      const updatedIssueItems = await tx.materialIssueItem.findMany({
        where: {
          issue: {
            projectId,
          },
        },
        include: {
          inventory: true,
        },
      });

      const grouped = new Map<
        string,
        {
          materialId: string;
          issuedQty: Prisma.Decimal;
          usedQty: Prisma.Decimal;
        }
      >();

      for (const item of updatedIssueItems) {
        const materialId = item.inventory.materialId;

        const existing = grouped.get(materialId);

        if (!existing) {
          grouped.set(materialId, {
            materialId,
            issuedQty: new Prisma.Decimal(item.issuedQty),
            usedQty: new Prisma.Decimal(item.usedQty),
          });
        } else {
          existing.issuedQty = existing.issuedQty.plus(item.issuedQty);

          existing.usedQty = existing.usedQty.plus(item.usedQty);
        }
      }

      await tx.materialReconciliation.deleteMany({
        where: {
          projectId,
        },
      });

      const reconciliationRows = Array.from(grouped.values()).map((item) => ({
        projectId,
        materialId: item.materialId,
        requiredQty: item.issuedQty,
        issuedQty: item.issuedQty,
        usedQty: item.usedQty,
        remainingQty: item.issuedQty.minus(item.usedQty),
      }));

      if (reconciliationRows.length > 0) {
        await tx.materialReconciliation.createMany({
          data: reconciliationRows,
        });
      }
    });

    return NextResponse.json({
      message: "Material reconciliation saved successfully",
    });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("POST /api/projects/[id]/reconciliation error:", error);

    return NextResponse.json(
      { error: "Failed to save material reconciliation" },
      { status: 500 },
    );
  }
}
