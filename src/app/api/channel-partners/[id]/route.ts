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

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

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
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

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
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const { id } = await params;
    validateId(id);

    const body = readJsonObject(await request.json());

    const updateData: Prisma.ChannelPartnerUpdateInput = {};

    if (hasOwn(body, "name")) {
      updateData.name = requiredString(body.name, "Channel partner name");
    }

    if (hasOwn(body, "phone")) {
      updateData.phone = optionalString(body.phone);
    }

    if (hasOwn(body, "email")) {
      updateData.email = optionalEmail(body.email);
    }

    if (hasOwn(body, "address")) {
      updateData.address = optionalString(body.address);
    }

    // if (hasOwn(body, "commissionPercentage")) {
    //   updateData.commissionPercentage = parseCommissionPercentage(
    //     body.commissionPercentage,
    //   );
    // }

    if (hasOwn(body, "isActive")) {
      if (typeof body.isActive !== "boolean") {
        throw new ApiError(400, "isActive must be true or false");
      }

      updateData.isActive = body.isActive;
    }

    if (Object.keys(updateData).length === 0) {
      throw new ApiError(400, "No fields provided for update");
    }

    const channelPartner = await prisma.channelPartner.update({
      where: {
        id,
      },
      data: updateData,
      include: {
        _count: {
          select: {
            customers: true,
          },
        },
      },
    });

    return NextResponse.json(serialize(channelPartner));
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

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Channel partner not found" }, { status: 404 });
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
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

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
      return NextResponse.json(
        {
          error:
            "This channel partner is linked with customers. Deactivate it instead of deleting.",
        },
        { status: 400 },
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
  } catch (error) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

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
