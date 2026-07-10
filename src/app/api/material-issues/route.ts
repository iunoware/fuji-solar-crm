// import { NextResponse } from "next/server";
// import { Prisma } from "@prisma/client";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// export const dynamic = "force-dynamic";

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

// function readJsonObject(body: unknown) {
//   if (!body || typeof body !== "object" || Array.isArray(body)) {
//     throw new ApiError(400, "Invalid request body");
//   }

//   return body as Record<string, unknown>;
// }

// function readUuid(value: unknown, fieldName: string) {
//   const text = String(value ?? "").trim();

//   if (!text) {
//     throw new ApiError(400, `${fieldName} is required`);
//   }

//   return text;
// }

// function readPositiveDecimal(value: unknown, fieldName: string) {
//   const text = String(value ?? "").trim();

//   if (!text || Number.isNaN(Number(text))) {
//     throw new ApiError(400, `${fieldName} must be a valid number`);
//   }

//   const decimal = new Prisma.Decimal(text);

//   if (decimal.lessThanOrEqualTo(0)) {
//     throw new ApiError(400, `${fieldName} must be greater than 0`);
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
//           name: true,
//           cityId: true,
//           city: {
//             select: {
//               id: true,
//               name: true,
//             },
//           },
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
//     throw new ApiError(403, "You can only issue materials for your assigned city");
//   }

//   return project;
// }

// export async function GET(request: Request) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { searchParams } = new URL(request.url);
//     const projectId = searchParams.get("projectId");

//     if (!projectId) {
//       throw new ApiError(400, "Project id is required");
//     }

//     await getProjectOrThrow(projectId, currentUser);

//     const issues = await prisma.materialIssue.findMany({
//       where: {
//         projectId,
//       },
//       include: {
//         issuedBy: {
//           select: {
//             id: true,
//             name: true,
//             role: true,
//           },
//         },
//         items: {
//           include: {
//             inventory: {
//               include: {
//                 city: true,
//                 material: {
//                   include: {
//                     category: true,
//                     brand: true,
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//       orderBy: {
//         issuedAt: "desc",
//       },
//     });

//     return NextResponse.json({
//       issues: issues.map((issue) => ({
//         id: issue.id,
//         projectId: issue.projectId,
//         issuedAt: issue.issuedAt,
//         remarks: issue.remarks,
//         issuedBy: issue.issuedBy,
//         items: issue.items.map((item) => ({
//           id: item.id,
//           inventoryId: item.inventoryId,
//           materialId: item.inventory.materialId,
//           materialName: item.inventory.material.name,
//           categoryName: item.inventory.material.category?.name ?? "Uncategorized",
//           brandName: item.inventory.material.brand?.name ?? "No Brand",
//           unit: item.inventory.material.unit,
//           issuedQty: item.issuedQty.toString(),
//           usedQty: item.usedQty.toString(),
//           returnedQty: item.returnedQty.toString(),
//           currentStock: item.inventory.quantity.toString(),
//         })),
//       })),
//     });
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("GET /api/material-issues error:", error);
//     return NextResponse.json(
//       { error: "Failed to load material issues" },
//       { status: 500 },
//     );
//   }
// }

// export async function POST(request: Request) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const body = readJsonObject(await request.json());

//     const projectId = readUuid(body.projectId, "Project id");
//     const remarks =
//       typeof body.remarks === "string" && body.remarks.trim()
//         ? body.remarks.trim()
//         : null;

//     if (!Array.isArray(body.items) || body.items.length === 0) {
//       throw new ApiError(400, "At least one material item is required");
//     }

//     const project = await getProjectOrThrow(projectId, currentUser);

//     const normalizedItems = body.items.map((item, index) => {
//       const row = readJsonObject(item);

//       return {
//         inventoryId: readUuid(row.inventoryId, `Item ${index + 1} inventory id`),
//         quantity: readPositiveDecimal(row.quantity, `Item ${index + 1} quantity`),
//       };
//     });

//     const duplicateInventoryIds = normalizedItems
//       .map((item) => item.inventoryId)
//       .filter((inventoryId, index, arr) => arr.indexOf(inventoryId) !== index);

//     if (duplicateInventoryIds.length > 0) {
//       throw new ApiError(400, "Duplicate material items are not allowed");
//     }

//     const inventories = await prisma.inventory.findMany({
//       where: {
//         id: {
//           in: normalizedItems.map((item) => item.inventoryId),
//         },
//         deletedAt: null,
//         isActive: true,
//       },
//       include: {
//         material: {
//           include: {
//             category: true,
//             brand: true,
//           },
//         },
//         city: true,
//       },
//     });

//     if (inventories.length !== normalizedItems.length) {
//       throw new ApiError(400, "One or more inventory items were not found");
//     }

//     const inventoryMap = new Map(
//       inventories.map((inventory) => [inventory.id, inventory]),
//     );

//     for (const item of normalizedItems) {
//       const inventory = inventoryMap.get(item.inventoryId);

//       if (!inventory) {
//         throw new ApiError(400, "Invalid inventory item");
//       }

//       if (inventory.cityId !== project.customer.cityId) {
//         throw new ApiError(
//           400,
//           `${inventory.material.name} belongs to ${inventory.city.name}, not ${project.customer.city.name}`,
//         );
//       }

//       if (new Prisma.Decimal(inventory.quantity).lessThan(item.quantity)) {
//         throw new ApiError(
//           400,
//           `Not enough stock for ${inventory.material.name}. Available: ${inventory.quantity.toString()}`,
//         );
//       }
//     }

//     const issue = await prisma.$transaction(async (tx) => {
//       const createdIssue = await tx.materialIssue.create({
//         data: {
//           projectId,
//           issuedById: currentUser.id,
//           remarks,
//         },
//       });

//       for (const item of normalizedItems) {
//         const inventory = inventoryMap.get(item.inventoryId)!;

//         await tx.materialIssueItem.create({
//           data: {
//             issueId: createdIssue.id,
//             inventoryId: item.inventoryId,
//             issuedQty: item.quantity,
//             usedQty: new Prisma.Decimal(0),
//             returnedQty: new Prisma.Decimal(0),
//           },
//         });

//         await tx.inventory.update({
//           where: {
//             id: item.inventoryId,
//           },
//           data: {
//             quantity: {
//               decrement: item.quantity,
//             },
//           },
//         });

//         await tx.inventoryTransaction.create({
//           data: {
//             inventoryId: item.inventoryId,
//             type: "ISSUE",
//             quantity: item.quantity,
//             createdById: currentUser.id,
//             remarks:
//               remarks ||
//               `Issued to project ${project.projectCode} - ${project.projectName}`,
//           },
//         });
//       }

//       return tx.materialIssue.findUniqueOrThrow({
//         where: {
//           id: createdIssue.id,
//         },
//         include: {
//           issuedBy: {
//             select: {
//               id: true,
//               name: true,
//               role: true,
//             },
//           },
//           items: {
//             include: {
//               inventory: {
//                 include: {
//                   city: true,
//                   material: {
//                     include: {
//                       category: true,
//                       brand: true,
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       });
//     });

//     return NextResponse.json(
//       {
//         message: "Materials issued successfully",
//         issue: {
//           id: issue.id,
//           projectId: issue.projectId,
//           issuedAt: issue.issuedAt,
//           remarks: issue.remarks,
//           issuedBy: issue.issuedBy,
//           items: issue.items.map((item) => ({
//             id: item.id,
//             inventoryId: item.inventoryId,
//             materialId: item.inventory.materialId,
//             materialName: item.inventory.material.name,
//             categoryName: item.inventory.material.category?.name ?? "Uncategorized",
//             brandName: item.inventory.material.brand?.name ?? "No Brand",
//             unit: item.inventory.material.unit,
//             issuedQty: item.issuedQty.toString(),
//             usedQty: item.usedQty.toString(),
//             returnedQty: item.returnedQty.toString(),
//             currentStock: item.inventory.quantity.toString(),
//           })),
//         },
//       },
//       { status: 201 },
//     );
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("POST /api/material-issues error:", error);
//     return NextResponse.json({ error: "Failed to issue materials" }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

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

function readJsonObject(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Invalid request body");
  }

  return body as Record<string, unknown>;
}

function readRequiredText(value: unknown, fieldName: string) {
  const text = String(value ?? "").trim();

  if (!text) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return text;
}

function readOptionalText(value: unknown) {
  const text = String(value ?? "").trim();
  return text || null;
}

function readPositiveDecimal(value: unknown, fieldName: string) {
  const text = String(value ?? "").trim();

  if (!text || Number.isNaN(Number(text))) {
    throw new ApiError(400, `${fieldName} must be a valid number`);
  }

  const decimal = new Prisma.Decimal(text);

  if (decimal.lessThanOrEqualTo(0)) {
    throw new ApiError(400, `${fieldName} must be greater than 0`);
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
          cityId: true,
          city: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return project;
}

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      throw new ApiError(400, "Project id is required");
    }

    await getProjectOrThrow(projectId);

    const issues = await prisma.materialIssue.findMany({
      where: {
        projectId,
      },
      include: {
        issuedBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        items: {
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
        },
      },
      orderBy: {
        issuedAt: "desc",
      },
    });

    return NextResponse.json({
      issues: issues.map((issue) => ({
        id: issue.id,
        projectId: issue.projectId,
        issuedAt: issue.issuedAt,
        remarks: issue.remarks,

        deliveryPersonName: issue.deliveryPersonName,
        deliveryPersonPhone: issue.deliveryPersonPhone,
        deliveryAddress: issue.deliveryAddress,
        receivedByName: issue.receivedByName,
        receivedByPhone: issue.receivedByPhone,

        issuedBy: issue.issuedBy,

        items: issue.items.map((item) => ({
          id: item.id,
          inventoryId: item.inventoryId,
          materialId: item.inventory.materialId,
          materialName: item.inventory.material.name,
          categoryName: item.inventory.material.category?.name ?? "Uncategorized",
          brandName: item.inventory.material.brand?.name ?? "No Brand",
          unit: item.inventory.material.unit,
          issuedQty: item.issuedQty.toString(),
          usedQty: item.usedQty.toString(),
          returnedQty: item.returnedQty.toString(),
          currentStock: item.inventory.quantity.toString(),
        })),
      })),
    });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("GET /api/material-issues error:", error);

    return NextResponse.json(
      { error: "Failed to load material issues" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = readJsonObject(await request.json());

    const projectId = readRequiredText(body.projectId, "Project id");

    const remarks = readOptionalText(body.remarks);

    const deliveryPersonName = readOptionalText(body.deliveryPersonName);

    const deliveryPersonPhone = readOptionalText(body.deliveryPersonPhone);

    const deliveryAddress = readOptionalText(body.deliveryAddress);

    const receivedByName = readOptionalText(body.receivedByName);

    const receivedByPhone = readOptionalText(body.receivedByPhone);

    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw new ApiError(400, "At least one material item is required");
    }

    const project = await getProjectOrThrow(projectId);

    const normalizedItems = body.items.map((item, index) => {
      const row = readJsonObject(item);

      return {
        inventoryId: readRequiredText(row.inventoryId, `Item ${index + 1} inventory id`),
        quantity: readPositiveDecimal(row.quantity, `Item ${index + 1} quantity`),
      };
    });

    const duplicateInventoryIds = normalizedItems
      .map((item) => item.inventoryId)
      .filter((inventoryId, index, array) => array.indexOf(inventoryId) !== index);

    if (duplicateInventoryIds.length > 0) {
      throw new ApiError(400, "Duplicate material items are not allowed");
    }

    const inventoryIds = normalizedItems.map((item) => item.inventoryId);

    const inventories = await prisma.inventory.findMany({
      where: {
        id: {
          in: inventoryIds,
        },
        deletedAt: null,
        isActive: true,
      },
      include: {
        material: {
          include: {
            category: true,
            brand: true,
          },
        },
      },
    });

    if (inventories.length !== normalizedItems.length) {
      throw new ApiError(400, "One or more inventory items were not found");
    }

    const inventoryMap = new Map(
      inventories.map((inventory) => [inventory.id, inventory]),
    );

    for (const item of normalizedItems) {
      const inventory = inventoryMap.get(item.inventoryId);

      if (!inventory) {
        throw new ApiError(400, "Invalid inventory item");
      }

      if (new Prisma.Decimal(inventory.quantity).lessThan(item.quantity)) {
        throw new ApiError(
          400,
          `Not enough stock for ${inventory.material.name}. Available: ${inventory.quantity.toString()}`,
        );
      }
    }

    const issue = await prisma.$transaction(async (tx) => {
      const createdIssue = await tx.materialIssue.create({
        data: {
          projectId,
          issuedById: currentUser.id,
          remarks,

          deliveryPersonName,
          deliveryPersonPhone,
          deliveryAddress,
          receivedByName,
          receivedByPhone,
        },
      });

      for (const item of normalizedItems) {
        const inventory = inventoryMap.get(item.inventoryId);

        if (!inventory) {
          throw new ApiError(400, "Invalid inventory item");
        }

        await tx.materialIssueItem.create({
          data: {
            issueId: createdIssue.id,
            inventoryId: item.inventoryId,
            issuedQty: item.quantity,
            usedQty: new Prisma.Decimal(0),
            returnedQty: new Prisma.Decimal(0),
          },
        });

        await tx.inventory.update({
          where: {
            id: item.inventoryId,
          },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: item.inventoryId,
            type: "ISSUE",
            quantity: item.quantity,
            createdById: currentUser.id,
            remarks:
              remarks ||
              `Issued to project ${project.projectCode} - ${project.projectName}`,
          },
        });
      }

      return tx.materialIssue.findUniqueOrThrow({
        where: {
          id: createdIssue.id,
        },
        include: {
          issuedBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
          items: {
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
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Materials issued successfully",

        issue: {
          id: issue.id,
          projectId: issue.projectId,
          issuedAt: issue.issuedAt,
          remarks: issue.remarks,

          deliveryPersonName: issue.deliveryPersonName,
          deliveryPersonPhone: issue.deliveryPersonPhone,
          deliveryAddress: issue.deliveryAddress,
          receivedByName: issue.receivedByName,
          receivedByPhone: issue.receivedByPhone,

          issuedBy: issue.issuedBy,

          items: issue.items.map((item) => ({
            id: item.id,
            inventoryId: item.inventoryId,
            materialId: item.inventory.materialId,
            materialName: item.inventory.material.name,
            categoryName: item.inventory.material.category?.name ?? "Uncategorized",
            brandName: item.inventory.material.brand?.name ?? "No Brand",
            unit: item.inventory.material.unit,
            issuedQty: item.issuedQty.toString(),
            usedQty: item.usedQty.toString(),
            returnedQty: item.returnedQty.toString(),
            currentStock: item.inventory.quantity.toString(),
          })),
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("POST /api/material-issues error:", error);

    return NextResponse.json({ error: "Failed to issue materials" }, { status: 500 });
  }
}
