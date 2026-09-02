// import { Prisma } from "@prisma/client";
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// export const dynamic = "force-dynamic";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// type RouteContext = {
//   params: Promise<{
//     id: string;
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

// const UUID_REGEX =
//   /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

// function validateId(id: string) {
//   if (!UUID_REGEX.test(id)) {
//     throw new ApiError(400, "Invalid channel partner id");
//   }

//   return id;
// }

// function readJsonObject(body: unknown) {
//   if (!body || typeof body !== "object" || Array.isArray(body)) {
//     throw new ApiError(400, "Invalid request body");
//   }

//   return body as Record<string, unknown>;
// }

// function hasOwn(object: Record<string, unknown>, key: string) {
//   return Object.prototype.hasOwnProperty.call(object, key);
// }

// function requiredString(value: unknown, fieldName: string) {
//   if (typeof value !== "string" || value.trim().length === 0) {
//     throw new ApiError(400, `${fieldName} is required`);
//   }

//   return value.trim();
// }

// function optionalString(value: unknown) {
//   if (value === undefined || value === null) return null;

//   if (typeof value !== "string") {
//     throw new ApiError(400, "Invalid text value");
//   }

//   const trimmed = value.trim();
//   return trimmed.length > 0 ? trimmed : null;
// }

// function optionalEmail(value: unknown) {
//   const email = optionalString(value);

//   if (!email) return null;

//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//   if (!emailRegex.test(email)) {
//     throw new ApiError(400, "Invalid email address");
//   }

//   return email.toLowerCase();
// }

// // function parseCommissionPercentage(value: unknown) {
// //   if (value === undefined || value === null || value === "") {
// //     throw new ApiError(400, "Commission percentage is required");
// //   }

// //   const commission = Number(value);

// //   if (!Number.isFinite(commission)) {
// //     throw new ApiError(400, "Commission percentage must be a valid number");
// //   }

// //   if (commission < 0 || commission > 100) {
// //     throw new ApiError(400, "Commission percentage must be between 0 and 100");
// //   }

// //   return new Prisma.Decimal(commission.toFixed(2));
// // }

// function uniqueErrorMessage(error: unknown) {
//   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
//     const target = Array.isArray(error.meta?.target)
//       ? error.meta.target.join(",")
//       : String(error.meta?.target ?? "");

//     if (target.includes("phone")) {
//       return "Phone number already exists";
//     }

//     if (target.includes("email")) {
//       return "Email already exists";
//     }

//     return "Channel partner already exists";
//   }

//   return null;
// }

// export async function GET(_request: Request, { params }: RouteContext) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { id } = await params;
//     validateId(id);

//     const channelPartner = await prisma.channelPartner.findUnique({
//       where: {
//         id,
//       },
//       include: {
//         _count: {
//           select: {
//             customers: true,
//           },
//         },
//       },
//     });

//     if (!channelPartner) {
//       throw new ApiError(404, "Channel partner not found");
//     }

//     return NextResponse.json(serialize(channelPartner));
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("GET /api/channel-partners/[id] error:", error);
//     return NextResponse.json(
//       { error: "Failed to load channel partner" },
//       { status: 500 },
//     );
//   }
// }

// export async function PUT(request: Request, { params }: RouteContext) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { id } = await params;
//     validateId(id);

//     const body = readJsonObject(await request.json());

//     const updateData: Prisma.ChannelPartnerUpdateInput = {};

//     if (hasOwn(body, "name")) {
//       updateData.name = requiredString(body.name, "Channel partner name");
//     }

//     if (hasOwn(body, "phone")) {
//       updateData.phone = optionalString(body.phone);
//     }

//     if (hasOwn(body, "email")) {
//       updateData.email = optionalEmail(body.email);
//     }

//     if (hasOwn(body, "address")) {
//       updateData.address = optionalString(body.address);
//     }

//     // if (hasOwn(body, "commissionPercentage")) {
//     //   updateData.commissionPercentage = parseCommissionPercentage(
//     //     body.commissionPercentage,
//     //   );
//     // }

//     if (hasOwn(body, "isActive")) {
//       if (typeof body.isActive !== "boolean") {
//         throw new ApiError(400, "isActive must be true or false");
//       }

//       updateData.isActive = body.isActive;
//     }

//     if (Object.keys(updateData).length === 0) {
//       throw new ApiError(400, "No fields provided for update");
//     }

//     const channelPartner = await prisma.channelPartner.update({
//       where: {
//         id,
//       },
//       data: updateData,
//       include: {
//         _count: {
//           select: {
//             customers: true,
//           },
//         },
//       },
//     });

//     return NextResponse.json(serialize(channelPartner));
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     const uniqueMessage = uniqueErrorMessage(error);
//     if (uniqueMessage) {
//       return NextResponse.json({ error: uniqueMessage }, { status: 409 });
//     }

//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
//       return NextResponse.json({ error: "Channel partner not found" }, { status: 404 });
//     }

//     console.error("PUT /api/channel-partners/[id] error:", error);
//     return NextResponse.json(
//       { error: "Failed to update channel partner" },
//       { status: 500 },
//     );
//   }
// }

// export async function DELETE(_request: Request, { params }: RouteContext) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { id } = await params;
//     validateId(id);

//     const channelPartner = await prisma.channelPartner.findUnique({
//       where: {
//         id,
//       },
//       include: {
//         _count: {
//           select: {
//             customers: true,
//           },
//         },
//       },
//     });

//     if (!channelPartner) {
//       throw new ApiError(404, "Channel partner not found");
//     }

//     if (channelPartner._count.customers > 0) {
//       return NextResponse.json(
//         {
//           error:
//             "This channel partner is linked with customers. Deactivate it instead of deleting.",
//         },
//         { status: 400 },
//       );
//     }

//     await prisma.channelPartner.delete({
//       where: {
//         id,
//       },
//     });

//     return NextResponse.json({
//       message: "Channel partner deleted successfully",
//     });
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("DELETE /api/channel-partners/[id] error:", error);
//     return NextResponse.json(
//       { error: "Failed to delete channel partner" },
//       { status: 500 },
//     );
//   }
// }

import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

type RouteContext = {
  params: Promise<{
    id: string;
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

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

function validateId(id: string) {
  if (!UUID_REGEX.test(id)) {
    throw new ApiError(400, "Invalid channel partner id");
  }

  return id;
}

function readJsonObject(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Invalid request body");
  }

  return body as Record<string, unknown>;
}

function hasOwn(object: Record<string, unknown>, key: string) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function requiredString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return value.trim();
}

function optionalString(value: unknown, fieldName: string) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new ApiError(400, `${fieldName} must be a valid text value`);
  }

  const trimmedValue = value.trim();

  return trimmedValue || null;
}

function requiredPhone(value: unknown) {
  const rawPhone = requiredString(value, "Phone number");

  const cleanedPhone = rawPhone.replace(/[\s\-()]/g, "");

  const phone = cleanedPhone.startsWith("+91")
    ? cleanedPhone.slice(3)
    : cleanedPhone.startsWith("91") && cleanedPhone.length === 12
      ? cleanedPhone.slice(2)
      : cleanedPhone;

  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new ApiError(400, "Phone number must be a valid 10-digit Indian mobile number");
  }

  return phone;
}

function optionalEmail(value: unknown) {
  const email = optionalString(value, "Email");

  if (!email) {
    return null;
  }

  const normalizedEmail = email.toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new ApiError(400, "Invalid email address");
  }

  return normalizedEmail;
}

function optionalAccountNumber(value: unknown) {
  const accountNumber = optionalString(value, "Account number");

  if (!accountNumber) {
    return null;
  }

  const normalizedAccountNumber = accountNumber.replace(/\s/g, "");

  if (!/^\d{6,18}$/.test(normalizedAccountNumber)) {
    throw new ApiError(400, "Account number must contain between 6 and 18 digits");
  }

  return normalizedAccountNumber;
}

function optionalIfscCode(value: unknown) {
  const ifscCode = optionalString(value, "IFSC code");

  if (!ifscCode) {
    return null;
  }

  const normalizedIfscCode = ifscCode.toUpperCase().replace(/\s/g, "");

  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizedIfscCode)) {
    throw new ApiError(400, "Invalid IFSC code");
  }

  return normalizedIfscCode;
}

function optionalUpiId(value: unknown) {
  const upiId = optionalString(value, "UPI ID");

  if (!upiId) {
    return null;
  }

  const normalizedUpiId = upiId.toLowerCase();

  if (!/^[a-z0-9.\-_]{2,256}@[a-z]{2,64}$/.test(normalizedUpiId)) {
    throw new ApiError(400, "Invalid UPI ID");
  }

  return normalizedUpiId;
}

function validateBankDetails(data: {
  bankName: string | null;
  accountHolderName: string | null;
  accountNumber: string | null;
  ifscCode: string | null;
}) {
  const hasAnyBankDetail =
    data.bankName || data.accountHolderName || data.accountNumber || data.ifscCode;

  if (!hasAnyBankDetail) {
    return;
  }

  if (!data.bankName) {
    throw new ApiError(400, "Bank name is required when adding bank account details");
  }

  if (!data.accountHolderName) {
    throw new ApiError(
      400,
      "Account holder name is required when adding bank account details",
    );
  }

  if (!data.accountNumber) {
    throw new ApiError(
      400,
      "Account number is required when adding bank account details",
    );
  }

  if (!data.ifscCode) {
    throw new ApiError(400, "IFSC code is required when adding bank account details");
  }
}

function uniqueErrorMessage(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.join(",")
      : String(error.meta?.target ?? "");

    if (target.includes("phone")) {
      return "Phone number already exists";
    }

    if (target.includes("email")) {
      return "Email address already exists";
    }

    return "Channel partner already exists";
  }

  return null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;

    validateId(id);

    const channelPartner = await prisma.channelPartner.findUnique({
      where: {
        id,
      },
      include: {
        _count: {
          select: {
            customers: true,
          },
        },
      },
    });

    if (!channelPartner) {
      throw new ApiError(404, "Channel partner not found");
    }

    return NextResponse.json(serialize(channelPartner));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("GET /api/channel-partners/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to load channel partner" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;

    validateId(id);

    const body = readJsonObject(await request.json());

    const existingPartner = await prisma.channelPartner.findUnique({
      where: {
        id,
      },
    });

    if (!existingPartner) {
      throw new ApiError(404, "Channel partner not found");
    }

    const name = hasOwn(body, "name")
      ? requiredString(body.name, "Channel partner name")
      : existingPartner.name;

    const phone = hasOwn(body, "phone")
      ? requiredPhone(body.phone)
      : existingPartner.phone;

    const email = hasOwn(body, "email")
      ? optionalEmail(body.email)
      : existingPartner.email;

    const address = hasOwn(body, "address")
      ? optionalString(body.address, "Address")
      : existingPartner.address;

    const bankName = hasOwn(body, "bankName")
      ? optionalString(body.bankName, "Bank name")
      : existingPartner.bankName;

    const accountHolderName = hasOwn(body, "accountHolderName")
      ? optionalString(body.accountHolderName, "Account holder name")
      : existingPartner.accountHolderName;

    const accountNumber = hasOwn(body, "accountNumber")
      ? optionalAccountNumber(body.accountNumber)
      : existingPartner.accountNumber;

    const ifscCode = hasOwn(body, "ifscCode")
      ? optionalIfscCode(body.ifscCode)
      : existingPartner.ifscCode;

    const branchName = hasOwn(body, "branchName")
      ? optionalString(body.branchName, "Branch name")
      : existingPartner.branchName;

    const upiId = hasOwn(body, "upiId")
      ? optionalUpiId(body.upiId)
      : existingPartner.upiId;

    validateBankDetails({
      bankName,
      accountHolderName,
      accountNumber,
      ifscCode,
    });

    let isActive = existingPartner.isActive;

    if (hasOwn(body, "isActive")) {
      if (typeof body.isActive !== "boolean") {
        throw new ApiError(400, "isActive must be true or false");
      }

      isActive = body.isActive;
    }

    const channelPartner = await prisma.channelPartner.update({
      where: {
        id,
      },
      data: {
        name,
        phone,
        email,
        address,
        bankName,
        accountHolderName,
        accountNumber,
        ifscCode,
        branchName,
        upiId,
        isActive,
      },
      include: {
        _count: {
          select: {
            customers: true,
          },
        },
      },
    });

    return NextResponse.json(serialize(channelPartner));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const uniqueMessage = uniqueErrorMessage(error);

    if (uniqueMessage) {
      return NextResponse.json({ error: uniqueMessage }, { status: 409 });
    }

    console.error("PUT /api/channel-partners/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to update channel partner" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;

    validateId(id);

    const channelPartner = await prisma.channelPartner.findUnique({
      where: {
        id,
      },
      include: {
        _count: {
          select: {
            customers: true,
          },
        },
      },
    });

    if (!channelPartner) {
      throw new ApiError(404, "Channel partner not found");
    }

    if (channelPartner._count.customers > 0) {
      throw new ApiError(
        400,
        "This channel partner is linked with customers. Deactivate it instead of deleting.",
      );
    }

    await prisma.channelPartner.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: "Channel partner deleted successfully",
    });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("DELETE /api/channel-partners/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to delete channel partner" },
      { status: 500 },
    );
  }
}

export const PATCH = PUT;
