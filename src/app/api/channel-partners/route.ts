import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const partners = await prisma.channelPartner.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(partners);
  } catch (error: any) {
    console.error("❌ Error fetching channel partners:", error);
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to fetch channel partners" },
      { status },
    );
  }
}
