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
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return value.trim();
}

function optionalString(value: unknown) {
  if (value === undefined || value === null) return null;

  if (typeof value !== "string") {
    throw new ApiError(400, "Invalid text value");
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function optionalEmail(value: unknown) {
  const email = optionalString(value);

  if (!email) return null;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new ApiError(400, "Invalid email address");
  }

  return email.toLowerCase();
}

function parseCommissionPercentage(value: unknown) {
  if (value === undefined || value === null || value === "") {
    throw new ApiError(400, "Commission percentage is required");
  }

  const commission = Number(value);

  if (!Number.isFinite(commission)) {
    throw new ApiError(400, "Commission percentage must be a valid number");
  }

  if (commission < 0 || commission > 100) {
    throw new ApiError(400, "Commission percentage must be between 0 and 100");
  }

  return new Prisma.Decimal(commission.toFixed(2));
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
      return "Email already exists";
    }

    return "Channel partner already exists";
  }

  return null;
}

function requiredPhone(value: unknown) {
  const rawPhone = requiredString(value, "Phone number");

  const cleanedPhone = rawPhone.replace(/[\s\-()]/g, "");

  const phone = cleanedPhone.startsWith("+91")
    ? cleanedPhone.slice(3)
    : cleanedPhone.startsWith("91") && cleanedPhone.length === 12
      ? cleanedPhone.slice(2)
      : cleanedPhone;

  const indianMobileRegex = /^[6-9]\d{9}$/;

  if (!indianMobileRegex.test(phone)) {
    throw new ApiError(400, "Phone number must be a valid 10-digit Indian mobile number");
  }

  return phone;
}

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status") ?? "all";
    const search = searchParams.get("search")?.trim();

    const andConditions: Prisma.ChannelPartnerWhereInput[] = [];

    if (status === "active") {
      andConditions.push({ isActive: true });
    }

    if (status === "inactive") {
      andConditions.push({ isActive: false });
    }

    if (search) {
      andConditions.push({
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
              mode: "insensitive",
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

    const channelPartners = await prisma.channelPartner.findMany({
      where: andConditions.length > 0 ? { AND: andConditions } : undefined,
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
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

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
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = readJsonObject(await request.json());

    const name = requiredString(body.name, "Channel partner name");
    const phone = requiredPhone(body.phone);
    const email = optionalEmail(body.email);
    const address = optionalString(body.address);
    const commissionPercentage = parseCommissionPercentage(body.commissionPercentage);

    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

    const channelPartner = await prisma.channelPartner.create({
      data: {
        name,
        phone,
        email,
        address,
        commissionPercentage,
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
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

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
