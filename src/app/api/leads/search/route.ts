// src/app/api/leads/search/route.ts

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(request: NextRequest) {
  try {
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const search = request.nextUrl.searchParams.get("q")?.trim() || "";

    // Don't search until at least 2 characters are typed
    if (search.length < 2) {
      return NextResponse.json([]);
    }

    const contains = { contains: search, mode: "insensitive" as const };

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: contains },
          { phone: contains },
          { email: contains },
          { ebNumber: contains },
          { companyName: contains },
          { address: contains },
          { billingAddress: contains },
          { city: { name: contains } },
        ],
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        ebNumber: true,
        address: true,
        billingAddress: true,
        cityId: true,
        city: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return NextResponse.json(customers);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to search customers";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
