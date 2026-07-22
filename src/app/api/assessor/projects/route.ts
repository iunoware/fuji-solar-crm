/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage, UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireRole("SITE_ASSESSOR", "SUPER_ADMIN", "CITY_ADMIN");

    // const whereClause: any = {
    //   currentStage: PipelineStage.SITE_VISIT_SCHEDULED,
    //   deletedAt: null,
    // };

    const whereClause: any = {
      currentStage: {
        in: [PipelineStage.SITE_VISIT_SCHEDULED, PipelineStage.SITE_VISIT_COMPLETED],
      },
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
          include: {
            assessedBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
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

    // return NextResponse.json({
    //   projects: customers.map((c) => ({
    //     id: c.id,
    //     name: c.name,
    //     phone: c.phone,
    //     city: c.city?.name || "—",
    //     address: c.address || null,
    //     systemCapacity: c.quotations?.[0]?.systemKw
    //       ? Number(c.quotations[0].systemKw)
    //       : null,
    //     assignedDate:
    //       c.siteAssessorAssignedAt?.toISOString() || c.updatedAt.toISOString(),
    //     salesRep: c.assignedUser?.name || "—",
    //     currentStage: c.currentStage,
    //     siteAssessorId: c.siteAssessorId,
    //     siteAssessorName: c.siteAssessor?.name || "—",
    //   })),
    // });

    return NextResponse.json({
      projects: customers.map((c) => {
        const latestAssessment = c.siteAssessments[0] ?? null;

        return {
          id: c.id,
          name: c.name,
          phone: c.phone,
          city: c.city?.name || "—",
          address: c.address || null,

          systemCapacity: c.quotations?.[0]?.systemKw
            ? Number(c.quotations[0].systemKw)
            : null,

          assignedDate:
            c.siteAssessorAssignedAt?.toISOString() || c.updatedAt.toISOString(),

          salesRep: c.assignedUser?.name || "—",

          currentStage: c.currentStage,

          isCompleted: c.currentStage === PipelineStage.SITE_VISIT_COMPLETED,

          completedAt: latestAssessment?.completedAt?.toISOString() || null,

          assessmentId: latestAssessment?.id || null,

          latestAssessment: latestAssessment
            ? {
                id: latestAssessment.id,
                buildingOwnerName: latestAssessment.buildingOwnerName,
                area: latestAssessment.area,
                entranceFacing: latestAssessment.entranceFacing,
                numberOfFloors: latestAssessment.numberOfFloors,
                mainBoxLocation: latestAssessment.mainBoxLocation,
                inverterPlacement: latestAssessment.inverterPlacement,
                roofAreaSqFt: latestAssessment.roofAreaSqFt,
                shadowIssue: latestAssessment.shadowIssue,
                structureRequirement: latestAssessment.structureRequirement,
                structureDirection: latestAssessment.structureDirection,
                earthPitSpace: latestAssessment.earthPitSpace,
                panelUploadingFeasibility: latestAssessment.panelUploadingFeasibility,
                recommendedSystemCapacity: latestAssessment.recommendedSystemCapacity,
                customerInstructions: latestAssessment.customerInstructions,
                transitionNote: latestAssessment.transitionNote,
                completedAt: latestAssessment.completedAt.toISOString(),
                assessedBy: latestAssessment.assessedBy,
              }
            : null,

          siteAssessorId: c.siteAssessorId,
          siteAssessorName: c.siteAssessor?.name || "—",
        };
      }),
    });
  } catch (error: any) {
    console.error("❌ Error loading site assessor projects:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load projects" },
      { status: 500 },
    );
  }
}
