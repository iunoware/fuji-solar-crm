/* eslint-disable @typescript-eslint/no-explicit-any */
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

// function readRequiredText(value: unknown, fieldName: string) {
//   const text = String(value ?? "").trim();

//   if (!text) {
//     throw new ApiError(400, `${fieldName} is required`);
//   }

//   return text;
// }

// function readOptionalText(value: unknown) {
//   const text = String(value ?? "").trim();
//   return text || null;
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

// async function getProjectOrThrow(projectId: string) {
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

//   return project;
// }

// export async function GET(request: Request) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { searchParams } = new URL(request.url);
//     const projectId = searchParams.get("projectId");

//     if (!projectId) {
//       throw new ApiError(400, "Project id is required");
//     }

//     await getProjectOrThrow(projectId);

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

//         deliveryPersonName: issue.deliveryPersonName,
//         deliveryPersonPhone: issue.deliveryPersonPhone,
//         deliveryAddress: issue.deliveryAddress,
//         receivedByName: issue.receivedByName,
//         receivedByPhone: issue.receivedByPhone,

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
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);

//     if (authResponse) {
//       return authResponse;
//     }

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

//     const projectId = readRequiredText(body.projectId, "Project id");

//     const remarks = readOptionalText(body.remarks);

//     const deliveryPersonName = readOptionalText(body.deliveryPersonName);

//     const deliveryPersonPhone = readOptionalText(body.deliveryPersonPhone);

//     const deliveryAddress = readOptionalText(body.deliveryAddress);

//     const receivedByName = readOptionalText(body.receivedByName);

//     const receivedByPhone = readOptionalText(body.receivedByPhone);

//     if (!Array.isArray(body.items) || body.items.length === 0) {
//       throw new ApiError(400, "At least one material item is required");
//     }

//     const project = await getProjectOrThrow(projectId);

//     const normalizedItems = body.items.map((item, index) => {
//       const row = readJsonObject(item);

//       return {
//         inventoryId: readRequiredText(row.inventoryId, `Item ${index + 1} inventory id`),
//         quantity: readPositiveDecimal(row.quantity, `Item ${index + 1} quantity`),
//       };
//     });

//     const duplicateInventoryIds = normalizedItems
//       .map((item) => item.inventoryId)
//       .filter((inventoryId, index, array) => array.indexOf(inventoryId) !== index);

//     if (duplicateInventoryIds.length > 0) {
//       throw new ApiError(400, "Duplicate material items are not allowed");
//     }

//     const inventoryIds = normalizedItems.map((item) => item.inventoryId);

//     const inventories = await prisma.inventory.findMany({
//       where: {
//         id: {
//           in: inventoryIds,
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

//           deliveryPersonName,
//           deliveryPersonPhone,
//           deliveryAddress,
//           receivedByName,
//           receivedByPhone,
//         },
//       });

//       for (const item of normalizedItems) {
//         const inventory = inventoryMap.get(item.inventoryId);

//         if (!inventory) {
//           throw new ApiError(400, "Invalid inventory item");
//         }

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

//           deliveryPersonName: issue.deliveryPersonName,
//           deliveryPersonPhone: issue.deliveryPersonPhone,
//           deliveryAddress: issue.deliveryAddress,
//           receivedByName: issue.receivedByName,
//           receivedByPhone: issue.receivedByPhone,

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
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);

//     if (authResponse) {
//       return authResponse;
//     }

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("POST /api/material-issues error:", error);

//     return NextResponse.json({ error: "Failed to issue materials" }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";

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

function validatePhone(phone: string, fieldName: string) {
  const normalizedPhone = phone.replace(/\D/g, "");

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    throw new ApiError(400, `${fieldName} must be a valid 10-digit Indian phone number`);
  }

  return normalizedPhone;
}

function generateIssueNumber() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  const randomCode = Math.floor(1000 + Math.random() * 9000);

  return `MI-${year}${month}${day}-${hours}${minutes}${seconds}-${randomCode}`;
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
          phone: true,
          address: true,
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

const materialIssueInclude = {
  project: {
    select: {
      id: true,
      projectCode: true,
      projectName: true,
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          address: true,
          city: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  },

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
};

function formatMaterialIssue(issue: any) {
  const projectCode = issue.project?.projectCode || "";
  const projectName = issue.project?.projectName || "";
  const customerName = issue.project?.customer?.name || "";
  const customerPhone = issue.project?.customer?.phone || "";
  const deliveryAddress = issue.deliveryAddress || issue.project?.customer?.address || "";

  return {
    id: issue.id,
    issueNumber: issue.issueNumber,
    projectId: issue.projectId,
    projectCode,
    projectName,
    customerName,
    customerPhone,
    issuedAt: issue.issuedAt,
    remarks: issue.remarks,

    deliveryPersonName: issue.deliveryPersonName,
    deliveryPersonPhone: issue.deliveryPersonPhone,
    deliveryVehicleNo: issue.deliveryVehicleNo,
    deliveryAddress,

    receivedByName: issue.receivedByName,
    receivedByPhone: issue.receivedByPhone,

    project: issue.project,
    issuedBy: issue.issuedBy,

    items: issue.items.map((item: any) => ({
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
  };
}

export async function GET(request: Request) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);

    const projectId = searchParams.get("projectId");

    if (!projectId) {
      throw new ApiError(400, "Project id is required");
    }

    const project = await getProjectOrThrow(projectId);

    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      project.customer.cityId !== currentUser.cityId
    ) {
      throw new ApiError(
        403,
        "You cannot view material issues for another city's project",
      );
    }

    const issues = await prisma.materialIssue.findMany({
      where: {
        projectId,
      },
      include: materialIssueInclude,
      orderBy: {
        issuedAt: "desc",
      },
    });

    return NextResponse.json({
      issues: issues.map(formatMaterialIssue),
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
      {
        error: "Failed to load material issues",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = readJsonObject(await request.json());

    const projectId = readRequiredText(body.projectId, "Project");

    const deliveryPersonName = readRequiredText(
      body.deliveryPersonName,
      "Delivery person name",
    );

    const deliveryPersonPhone = validatePhone(
      readRequiredText(body.deliveryPersonPhone, "Delivery person phone"),
      "Delivery person phone",
    );

    const deliveryVehicleNo = readRequiredText(
      body.deliveryVehicleNo,
      "Delivery vehicle number",
    ).toUpperCase();

    const deliveryAddress = readRequiredText(body.deliveryAddress, "Delivery address");

    const receivedByName = readRequiredText(body.receivedByName, "Receiver name");

    const receivedByPhone = validatePhone(
      readRequiredText(body.receivedByPhone, "Receiver phone"),
      "Receiver phone",
    );

    const remarks = readOptionalText(body.remarks);

    let parsedIssuedAt: Date | undefined = undefined;
    if (body.issuedAt !== undefined && body.issuedAt !== null && body.issuedAt !== "") {
      const dt = new Date(body.issuedAt as string | number);
      if (!Number.isNaN(dt.getTime())) {
        parsedIssuedAt = dt;
      }
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw new ApiError(400, "At least one material item is required");
    }

    const project = await getProjectOrThrow(projectId);

    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      project.customer.cityId !== currentUser.cityId
    ) {
      throw new ApiError(403, "You cannot issue materials to another city's project");
    }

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

      const availableQuantity = new Prisma.Decimal(inventory.quantity);

      if (availableQuantity.lessThan(item.quantity)) {
        throw new ApiError(
          400,
          `Not enough stock for ${inventory.material.name}. Available: ${availableQuantity.toString()} ${inventory.material.unit}`,
        );
      }
    }

    const issueNumber = generateIssueNumber();

    const issue = await prisma.$transaction(async (tx) => {
      const createdIssue = await tx.materialIssue.create({
        data: {
          issueNumber,
          projectId,
          issuedById: currentUser.id,

          ...(parsedIssuedAt ? { issuedAt: parsedIssuedAt } : {}),

          deliveryPersonName,
          deliveryPersonPhone,
          deliveryVehicleNo,
          deliveryAddress,

          receivedByName,
          receivedByPhone,

          remarks,
        },
      });

      for (const item of normalizedItems) {
        const inventory = inventoryMap.get(item.inventoryId);

        if (!inventory) {
          throw new ApiError(400, "Invalid inventory item");
        }

        /*
         * Atomically reduce stock only when enough quantity exists.
         * This protects against two users issuing the same stock
         * at the same time.
         */
        const updatedInventory = await tx.inventory.updateMany({
          where: {
            id: item.inventoryId,
            deletedAt: null,
            isActive: true,
            quantity: {
              gte: item.quantity,
            },
          },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        });

        if (updatedInventory.count === 0) {
          throw new ApiError(
            400,
            `${inventory.material.name} no longer has enough stock. Refresh and try again.`,
          );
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

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: item.inventoryId,

            materialIssueId: createdIssue.id,

            type: "ISSUE",

            // Issue transactions appear as deductions in history.
            quantity: item.quantity.negated(),

            createdById: currentUser.id,

            ...(parsedIssuedAt ? { createdAt: parsedIssuedAt } : {}),

            remarks:
              remarks ||
              `Issued through ${issueNumber} to ${project.projectCode} - ${project.projectName}`,
          },
        });
      }

      return tx.materialIssue.findUniqueOrThrow({
        where: {
          id: createdIssue.id,
        },
        include: materialIssueInclude,
      });
    });

    return NextResponse.json(
      {
        message: "Materials issued successfully",

        issue: formatMaterialIssue(issue),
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

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    console.error("POST /api/material-issues error:", error);

    return NextResponse.json(
      {
        error: "Failed to issue materials",
      },
      { status: 500 },
    );
  }
}
