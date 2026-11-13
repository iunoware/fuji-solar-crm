import { NextResponse } from "next/server";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  try {
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        role: { not: "SUPER_ADMIN" },
      },
      select: {
        id: true,
        name: true,
        role: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(users);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch users";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
