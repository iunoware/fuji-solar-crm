import { prisma } from "@/db/prisma";
import { serialize } from "./common";

export async function getSiteStaffDashboardData(user: any) {
  const [projects, tasks, cities] = await Promise.all([
    // Projects where I am the engineer OR the site assessor
    prisma.project.findMany({
      where: {
        deletedAt: null,
        OR: [
          { assignedEngineerId: user.id },
          { customer: { siteAssessorId: user.id } },
        ],
      },
      include: {
        customer: {
          include: { city: true, siteAssessments: true },
        },
        siteVisits: { orderBy: { visitDate: "asc" } },
        installations: { orderBy: { installationDate: "asc" } },
        siteAssessment: true,
      },
      orderBy: { createdAt: "desc" },
    }),

    // My tasks
    prisma.task.findMany({
      where: { assignedToId: user.id, deletedAt: null },
      include: {
        project: {
          select: {
            id: true,
            projectCode: true,
            projectName: true,
            customer: { select: { name: true } },
          },
        },
      },
      orderBy: { dueAt: "asc" },
    }),

    prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    projects,
    allTasks: tasks,
    cities,

    // Kept empty so the parent page still works
    leads: [],
    engineers: [],
    conversations: [],
    siteAssessments: [],
    paymentsData: { invoices: [], channelPartners: [], payments: [] },
  });
}
