import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";

// GET /api/material-categories
export async function GET(req: NextRequest) {
  try {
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
  } catch (err) {
    console.error("GET /api/material-categories error:", err);
    return NextResponse.json(
      { error: "Failed to fetch material categories" },
      { status: 500 },
    );
  }
}

// POST /api/material-categories
export async function POST(req: NextRequest) {
  try {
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
  } catch (err) {
    console.error("POST /api/material-categories error:", err);
    return NextResponse.json(
      { error: "Failed to create material category" },
      { status: 500 },
    );
  }
}
