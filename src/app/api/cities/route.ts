import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";
import { getCurrentUser } from "@/src/lib/current-user";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(serialize(cities));
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
