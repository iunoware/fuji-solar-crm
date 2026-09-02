import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

function authErrorResponse(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (error instanceof Error && error.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return null;
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!["SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "active";

    let isActiveFilter: boolean | undefined = true;

    if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
      if (status === "all") {
        isActiveFilter = undefined;
      } else if (status === "inactive") {
        isActiveFilter = false;
      } else if (status === "active") {
        isActiveFilter = true;
      }
    }

    const cities = await prisma.city.findMany({
      where: {
        name: search ? { contains: search, mode: "insensitive" } : undefined,
        isActive: isActiveFilter,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(serialize(cities));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = await request.json();
    const { name, isActive } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "City Name is required" }, { status: 400 });
    }

    const trimmedName = name.trim();

    const existing = await prisma.city.findUnique({
      where: { name: trimmedName },
    });

    if (existing) {
      return NextResponse.json(
        { error: "City with this name already exists" },
        { status: 400 },
      );
    }

    const newCity = await prisma.city.create({
      data: {
        name: trimmedName,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(serialize(newCity));
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
