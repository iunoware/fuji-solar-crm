import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        ...(user.role === "CITY_ADMIN" && { cityId: user.cityId ?? undefined }),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        address: true,
        city: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    });

    const projects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        ...(user.role === "CITY_ADMIN" && { customer: { cityId: user.cityId ?? undefined } }),
      },
      select: {
        id: true,
        projectName: true,
        projectCode: true,
        customerId: true,
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
            city: { select: { name: true } },
          },
        },
      },
      orderBy: { projectName: "asc" },
    });

    return NextResponse.json({
      customers: customers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        address: c.address || "",
        cityName: c.city?.name || "Chennai",
      })),
      projects: projects.map((p) => ({
        id: p.id,
        projectName: p.projectName,
        projectCode: p.projectCode,
        customerId: p.customerId,
        customerName: p.customer?.name || "",
        customerPhone: p.customer?.phone || "",
        customerAddress: p.customer?.address || "",
        customerCity: p.customer?.city?.name || "Chennai",
      })),
    });
  } catch (error: any) {
    console.error("❌ Error loading quotation relations:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load quotation relation selectors" },
      { status: 500 }
    );
  }
}
