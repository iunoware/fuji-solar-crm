import { prisma } from "@/db/prisma";
import { serialize, getDateRange } from "./common";
import { PipelineStage } from "@prisma/client";

export async function getSiteAssessorDashboardData(
  user: any,
  range: string = "month",
  customStart?: string | null,
  customEnd?: string | null
) {
  const assessorId = user.id;
  const { start, end } = getDateRange(range, customStart, customEnd);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [pendingCount, completedMonthCount, assignedTodayCount, assignedVisits] = await Promise.all([
    // Pending visits
    prisma.customer.count({
      where: {
        siteAssessorId: assessorId,
        currentStage: PipelineStage.SITE_VISIT_SCHEDULED,
        deletedAt: null,
      },
    }),
    // Completed this month (or in range)
    prisma.siteAssessment.count({
      where: {
        assessedById: assessorId,
        completedAt: {
          gte: start,
          lte: end,
        },
      },
    }),
    // Assigned today
    prisma.customer.count({
      where: {
        siteAssessorId: assessorId,
        siteAssessorAssignedAt: {
          gte: startOfToday,
          lte: endOfToday,
        },
        deletedAt: null,
      },
    }),
    // Assigned scheduled visits list
    prisma.customer.findMany({
      where: {
        siteAssessorId: assessorId,
        currentStage: PipelineStage.SITE_VISIT_SCHEDULED,
        deletedAt: null,
      },
      include: {
        city: true,
        assignedUser: {
          select: {
            name: true,
          },
        },
        quotations: {
          where: {
            isLatestVersion: true,
          },
          select: {
            solarSystemQuotation: {
              select: {
                systemCapacity: true,
                systemSize: true,
              },
            },
          },
        },
      },
      orderBy: {
        siteAssessorAssignedAt: "desc",
      },
    }),
  ]);

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      role: user.role,
    },
    kpis: {
      pendingSiteVisits: pendingCount,
      completedThisMonth: completedMonthCount,
      projectsAssignedToday: assignedTodayCount,
    },
    assignedVisits: assignedVisits.map((c) => ({
      id: c.id,
      customerName: c.name,
      phone: c.phone,
      city: c.city?.name || "—",
      address: c.address || "—",
      systemCapacity: (c as any).quotations?.[0]?.solarSystemQuotation?.systemCapacity ? Number((c as any).quotations[0].solarSystemQuotation.systemCapacity) : null,
      assignedDate: c.siteAssessorAssignedAt?.toISOString() || c.updatedAt.toISOString(),
      salesRep: c.assignedUser?.name || "—",
    })),
  });
}
