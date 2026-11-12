// src\app\api\leads\[id]\remarks\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const body = await request.json();
    const { remark } = body;

    if (!remark?.trim()) {
      return NextResponse.json({ error: "Remark text is required" }, { status: 400 });
    }

    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // SITE_ENGINEER can only remark on leads in their city
    if (user.role === "SITE_ENGINEER" && customer.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const newRemark = await prisma.customerRemark.create({
      data: {
        customerId: id,
        createdById: user.id,
        remark: remark.trim(),
      },
      include: {
        createdBy: { select: { name: true } },
      },
    });

    return NextResponse.json(serialize(newRemark));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: error.message || "Failed to add remark" },
      { status },
    );
  }
}
