/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma } from "@prisma/client";
import { prisma } from "@/db/prisma";
import { serialize } from "./common";
import {
  buildProjectProgress,
  getStageIdFromMetadata,
  mapProject,
  PROJECT_PROGRESS_ENTITY,
  progressLogSelect,
  projectInclude,
  type ProgressLog,
} from "@/lib/site-engineer-projects";

export async function getSiteStaffDashboardData(user: any) {
  // Start of this month (for the "completed this month" count)
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  // Projects where I am the engineer OR the site assessor
  const myProjectsWhere: Prisma.ProjectWhereInput = {
    deletedAt: null,
    customer: { deletedAt: null },
    OR: [
      { assignedEngineerId: user.id },
      { customer: { siteAssessorId: user.id } },
    ],
  };

  const [
    projects,
    pendingCustomers,
    assessmentsDoneThisMonth,
    siteVisits,
    installations,
    tasks,
    cities,
  ] = await Promise.all([
    // 1. My projects
    prisma.project.findMany({
      where: myProjectsWhere,
      include: projectInclude,
      orderBy: { updatedAt: "desc" },
    }),

    // 2. Pending assessments assigned to me
    prisma.customer.findMany({
      where: {
        siteAssessorId: user.id,
        currentStage: "SITE_VISIT_SCHEDULED",
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        address: true,
        currentStage: true,
        siteAssessorAssignedAt: true,
        updatedAt: true,
        city: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),

    // 3. Assessments I completed this month
    prisma.siteAssessment.count({
      where: { assessedById: user.id, completedAt: { gte: monthStart } },
    }),

    // 4. My upcoming site visits
    prisma.siteVisit.findMany({
      where: {
        assignedToId: user.id,
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
      },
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
      orderBy: { visitDate: "asc" },
    }),

    // 5. Installations on my projects
    prisma.installation.findMany({
      where: {
        project: myProjectsWhere,
        status: { in: ["SCHEDULED", "IN_PROGRESS"] },
      },
      include: {
        project: {
          select: {
            id: true,
            projectCode: true,
            projectName: true,
            assignedEngineerId: true,
            customer: { select: { name: true } },
          },
        },
      },
      orderBy: { installationDate: "asc" },
    }),

    // 6. My tasks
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

  // Progress logs for my projects (same logic as the My Projects page)
  const projectIds = projects.map((p) => p.id);

  const progressLogs =
    projectIds.length > 0
      ? await prisma.activityLog.findMany({
          where: {
            entityType: PROJECT_PROGRESS_ENTITY,
            entityId: { in: projectIds },
          },
          select: progressLogSelect,
          orderBy: { createdAt: "desc" },
        })
      : [];

  const logsByProjectId = new Map<string, ProgressLog[]>();
  progressLogs.forEach((log) => {
    const list = logsByProjectId.get(log.entityId) ?? [];
    logsByProjectId.set(log.entityId, [...list, log]);
  });

  const mappedProjects = projects.map((project) => {
    const logs = logsByProjectId.get(project.id) ?? [];
    return mapProject(project, buildProjectProgress(project, logs));
  });

  // Projects I completed this month (a "COMPLETED" stage log this month)
  const completedProjectIds = new Set<string>();
  progressLogs.forEach((log) => {
    if (
      getStageIdFromMetadata(log.metadata) === "COMPLETED" &&
      log.createdAt >= monthStart
    ) {
      completedProjectIds.add(log.entityId);
    }
  });
  const completedProjectsThisMonth = completedProjectIds.size;

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    projects: mappedProjects,
    pendingAssessments: pendingCustomers,
    assessmentsDoneThisMonth,
    completedProjectsThisMonth,
    siteVisits,
    installations,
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
