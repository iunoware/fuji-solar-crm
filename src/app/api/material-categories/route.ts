import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

// GET /api/material-categories
export async function GET(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";
    const search = searchParams.get("search") || "";

    const categories = await prisma.materialCategory.findMany({
      where: {
        ...(status === "active" && { isActive: true }),
        ...(status === "inactive" && { isActive: false }),
        ...(search && {
          name: { contains: search, mode: "insensitive" },
        }),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("GET /api/material-categories error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST /api/material-categories
export async function POST(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const body = await req.json();
    const { name, isActive } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const existing = await prisma.materialCategory.findUnique({
      where: { name: name.trim().toUpperCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Category with this name already exists" },
        { status: 409 },
      );
    }

    const category = await prisma.materialCategory.create({
      data: {
        name: name.trim().toUpperCase(),
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("POST /api/material-categories error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
