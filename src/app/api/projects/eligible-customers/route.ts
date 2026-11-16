// src\app\api\projects\eligible-customers\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { PipelineStage, ProjectStatus } from "@prisma/client";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";

    const conditions: any[] = [
      {
        deletedAt: null,
      },
      {
        currentStage: PipelineStage.INVOICE_GENERATED,
      },
      {
        projects: {
          none: {
            status: "ACTIVE" as ProjectStatus,
            deletedAt: null,
          },
        },
      },
      {
        siteAssessments: {
          some: {
            projectId: null,
          },
        },
      },
    ];

    if (search) {
      conditions.push({
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            phone: {
              contains: search,
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      });
    }

    const rawCustomers = await prisma.customer.findMany({
      where: {
        AND: conditions,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        address: true,
        cityId: true,
        currentStage: true,

        city: {
          select: {
            id: true,
            name: true,
          },
        },

        siteAssessments: {
          where: {
            projectId: null,
          },
          select: {
            id: true,
            buildingOwnerName: true,
            area: true,
            entranceFacing: true,
            numberOfFloors: true,
            mainBoxLocation: true,
            inverterPlacement: true,
            roofAreaSqFt: true,
            shadowIssue: true,
            structureRequirement: true,
            structureDirection: true,
            earthPitSpace: true,
            panelUploadingFeasibility: true,
            recommendedSystemCapacity: true,
            customerInstructions: true,
            transitionNote: true,
            completedAt: true,
          },
          orderBy: {
            completedAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 25,
    });

    const customers = rawCustomers.map(({ siteAssessments, ...customer }) => ({
      ...customer,
      latestSiteAssessment: siteAssessments[0] ?? null,
    }));

    return NextResponse.json({
      customers: serialize(customers),
    });
  } catch (error: unknown) {
    console.error("GET /api/projects/eligible-customers error:", error);

    const message = error instanceof Error ? error.message : "Internal Server Error";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load eligible customers" },
      { status: 500 },
    );
  }
}
