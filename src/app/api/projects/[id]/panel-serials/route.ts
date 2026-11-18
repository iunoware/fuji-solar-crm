// src\app\api\projects\[id]\panel-serials\route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const { id } = await params;

    // Engineers and assessors can only read their own assigned project
    if (user.role === "SITE_ENGINEER" || user.role === "SITE_ASSESSOR") {
      const project = await prisma.project.findFirst({
        where: { id, deletedAt: null, assignedEngineerId: user.id },
        select: { id: true },
      });

      if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }
    }

    const serials = await prisma.materialIssueSerial.findMany({
      where: {
        issueItem: {
          issue: { projectId: id },
          inventory: {
            material: {
              category: { name: { contains: "panel", mode: "insensitive" } },
            },
          },
        },
      },
      select: { serialNumber: true, correctedSerialNumber: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      serials: serials.map((s) => s.correctedSerialNumber ?? s.serialNumber),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("Panel serials GET error:", error);

    return NextResponse.json({ error: "Failed to load panel serials" }, { status: 500 });
  }
}
