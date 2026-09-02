// import { Prisma } from "@prisma/client";
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// export const dynamic = "force-dynamic";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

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

// function parseCommissionPercentage(value: unknown) {
//   if (value === undefined || value === null || value === "") {
//     throw new ApiError(400, "Commission percentage is required");
//   }

//   const commission = Number(value);

//   if (!Number.isFinite(commission)) {
//     throw new ApiError(400, "Commission percentage must be a valid number");
//   }

//   if (commission < 0 || commission > 100) {
//     throw new ApiError(400, "Commission percentage must be between 0 and 100");
//   }

//   return new Prisma.Decimal(commission.toFixed(2));
// }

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

// function requiredPhone(value: unknown) {
//   const rawPhone = requiredString(value, "Phone number");

//   const cleanedPhone = rawPhone.replace(/[\s\-()]/g, "");

//   const phone = cleanedPhone.startsWith("+91")
//     ? cleanedPhone.slice(3)
//     : cleanedPhone.startsWith("91") && cleanedPhone.length === 12
//       ? cleanedPhone.slice(2)
//       : cleanedPhone;

//   const indianMobileRegex = /^[6-9]\d{9}$/;

//   if (!indianMobileRegex.test(phone)) {
//     throw new ApiError(400, "Phone number must be a valid 10-digit Indian mobile number");
//   }

//   return phone;
// }

// export async function GET(request: Request) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const { searchParams } = new URL(request.url);

//     const status = searchParams.get("status") ?? "all";
//     const search = searchParams.get("search")?.trim();

//     const andConditions: Prisma.ChannelPartnerWhereInput[] = [];

//     if (status === "active") {
//       andConditions.push({ isActive: true });
//     }

//     if (status === "inactive") {
//       andConditions.push({ isActive: false });
//     }

//     if (search) {
//       andConditions.push({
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
//               mode: "insensitive",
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

//     const channelPartners = await prisma.channelPartner.findMany({
//       where: andConditions.length > 0 ? { AND: andConditions } : undefined,
//       include: {
//         _count: {
//           select: {
//             customers: true,
//           },
//         },
//       },
//       orderBy: [
//         {
//           isActive: "desc",
//         },
//         {
//           name: "asc",
//         },
//       ],
//     });

//     return NextResponse.json(serialize(channelPartners));
//   } catch (error) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     if (error instanceof ApiError) {
//       return NextResponse.json({ error: error.message }, { status: error.status });
//     }

//     console.error("GET /api/channel-partners error:", error);
//     return NextResponse.json(
//       { error: "Failed to load channel partners" },
//       { status: 500 },
//     );
//   }
// }

// export async function POST(request: Request) {
//   try {
//     await requireRole("SUPER_ADMIN", "CITY_ADMIN");

//     const body = readJsonObject(await request.json());

//     const name = requiredString(body.name, "Channel partner name");
//     const phone = requiredPhone(body.phone);
//     const email = optionalEmail(body.email);
//     const address = optionalString(body.address);
//     const commissionPercentage = parseCommissionPercentage(body.commissionPercentage);

//     const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

//     const channelPartner = await prisma.channelPartner.create({
//       data: {
//         name,
//         phone,
//         email,
//         address,
//         commissionPercentage,
//         isActive,
//       },
//       include: {
//         _count: {
//           select: {
//             customers: true,
//           },
//         },
//       },
//     });

//     return NextResponse.json(serialize(channelPartner), { status: 201 });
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

//     console.error("POST /api/channel-partners error:", error);
//     return NextResponse.json(
//       { error: "Failed to create channel partner" },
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

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status") ?? "all";
    const search = searchParams.get("search")?.trim() ?? "";

    if (!["all", "active", "inactive"].includes(status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    const where: Prisma.ChannelPartnerWhereInput = {};

    if (status === "active") {
      where.isActive = true;
    }

    if (status === "inactive") {
      where.isActive = false;
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          phone: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          bankName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          accountHolderName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          accountNumber: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          ifscCode: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          upiId: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const channelPartners = await prisma.channelPartner.findMany({
      where,
      include: {
        _count: {
          select: {
            customers: true,
          },
        },
      },
      orderBy: [
        {
          isActive: "desc",
        },
        {
          name: "asc",
        },
      ],
    });

    return NextResponse.json(serialize(channelPartners));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);

    if (authResponse) {
      return authResponse;
    }

    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("GET /api/channel-partners error:", error);

    return NextResponse.json(
      { error: "Failed to load channel partners" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = readJsonObject(await request.json());

    const name = requiredString(body.name, "Channel partner name");
    const phone = requiredPhone(body.phone);
    const email = optionalEmail(body.email);
    const address = optionalString(body.address, "Address");

    const bankName = optionalString(body.bankName, "Bank name");
    const accountHolderName = optionalString(
      body.accountHolderName,
      "Account holder name",
    );
    const accountNumber = optionalAccountNumber(body.accountNumber);
    const ifscCode = optionalIfscCode(body.ifscCode);
    const branchName = optionalString(body.branchName, "Branch name");
    const upiId = optionalUpiId(body.upiId);

    validateBankDetails({
      bankName,
      accountHolderName,
      accountNumber,
      ifscCode,
    });

    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

    const channelPartner = await prisma.channelPartner.create({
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

    return NextResponse.json(serialize(channelPartner), { status: 201 });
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

    console.error("POST /api/channel-partners error:", error);

    return NextResponse.json(
      { error: "Failed to create channel partner" },
      { status: 500 },
    );
  }
}
