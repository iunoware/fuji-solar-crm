import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    // const user = getCurrentUser();
    // if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { remark } = body;

    if (!remark || !remark.trim()) {
      return NextResponse.json(
        { error: "Remark text is required" },
        { status: 400 },
      );
    }

    // Verify lead exists
    const customer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const newRemark = await prisma.customerRemark.create({
      data: {
        customerId: id,
        createdById: user.id,
        remark: remark.trim(),
      },
      include: {
        createdBy: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json(serialize(newRemark));
  } catch (error: any) {
    console.error("❌ Error adding remark:", error);
    return NextResponse.json(
      { error: error.message || "Failed to add remark" },
      { status: 500 },
    );
  }
}
