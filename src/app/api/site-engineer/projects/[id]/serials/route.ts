// src\app\api\site-engineer\projects\[id]\serials\route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await params;

    // Only the engineer assigned to this project can see its serials
    const project = await prisma.project.findFirst({
      where: { id, deletedAt: null, assignedEngineerId: currentUser.id },
      select: { id: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const serials = await prisma.materialIssueSerial.findMany({
      where: { issueItem: { issue: { projectId: id } } },
      select: {
        id: true,
        serialNumber: true,
        isVerified: true,
        correctedSerialNumber: true,
        correctedAt: true,
        correctedBy: { select: { name: true } },
        issueItem: {
          select: {
            inventory: { select: { material: { select: { name: true } } } },
            issue: { select: { issueNumber: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      serials: serials.map((serial) => ({
        id: serial.id,
        serialNumber: serial.serialNumber,
        isVerified: serial.isVerified,
        correctedSerialNumber: serial.correctedSerialNumber,
        correctedAt: serial.correctedAt,
        correctedByName: serial.correctedBy?.name ?? null,
        materialName: serial.issueItem.inventory.material.name,
        issueNumber: serial.issueItem.issue.issueNumber,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("Project serials GET error:", error);

    return NextResponse.json({ error: "Failed to load serial numbers" }, { status: 500 });
  }
}
