import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage, UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireRole("SITE_ASSESSOR", "SUPER_ADMIN", "CITY_ADMIN");

    const whereClause: any = {
      currentStage: PipelineStage.SITE_VISIT_SCHEDULED,
      deletedAt: null,
    };

    if (user.role === UserRole.SITE_ASSESSOR) {
      whereClause.siteAssessorId = user.id;
    } else if (user.role === UserRole.CITY_ADMIN) {
      if (user.cityId) {
        whereClause.cityId = user.cityId;
      }
    }

    const customers = await prisma.customer.findMany({
      where: whereClause,
      include: {
        city: true,
        assignedUser: {
          select: {
            id: true,
            name: true,
            phone: true,
            role: true,
          },
        },
        siteAssessor: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        siteAssessments: {
          orderBy: {
            completedAt: "desc",
          },
        },
        quotations: {
          where: {
            isLatestVersion: true,
          },
          select: {
            systemKw: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({
      projects: customers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        city: c.city?.name || "—",
        address: c.address || null,
        systemCapacity: c.quotations?.[0]?.systemKw ? Number(c.quotations[0].systemKw) : null,
        assignedDate: c.siteAssessorAssignedAt?.toISOString() || c.updatedAt.toISOString(),
        salesRep: c.assignedUser?.name || "—",
        currentStage: c.currentStage,
        siteAssessorId: c.siteAssessorId,
        siteAssessorName: c.siteAssessor?.name || "—",
      })),
    });
  } catch (error: any) {
    console.error("❌ Error loading site assessor projects:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load projects" },
      { status: 500 },
    );
  }
}
