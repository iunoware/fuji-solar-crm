import { prisma } from "@/db/prisma";
import { serialize, getDateRange, getTrendIntervals } from "./common";

const toNumber = (value: unknown) =>
  value === null || value === undefined ? 0 : Number(value);

async function querySiteEngineerTrendData(engineerId: string, intervals: Array<{ start: Date; end: Date; label: string }>) {
  const [completedPoints, visitsPoints, installationsPoints, tasksPoints] = await Promise.all([
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.project.count({
          where: {
            assignedEngineerId: engineerId,
            status: "COMPLETED",
            createdAt: { gte: interval.start, lte: interval.end },
          },
        });
        return { label: interval.label, value: count };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.siteVisit.count({
          where: {
            status: "COMPLETED",
            visitDate: { gte: interval.start, lte: interval.end },
            project: { assignedEngineerId: engineerId },
          },
        });
        return { label: interval.label, value: count };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.installation.count({
          where: {
            status: "COMPLETED",
            completedAt: { gte: interval.start, lte: interval.end },
            project: { assignedEngineerId: engineerId },
          },
        });
        return { label: interval.label, value: count };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.reminder.count({
          where: {
            assignedToId: engineerId,
            status: "COMPLETED",
            dueAt: { gte: interval.start, lte: interval.end },
          },
        });
        return { label: interval.label, value: count };
      })
    ),
  ]);

  return {
    Completed: completedPoints,
    Visits: visitsPoints,
    Installations: installationsPoints,
    Tasks: tasksPoints,
  };
}

export async function getSiteEngineerDashboardData(
  user: any,
  range: string = "month",
  customStart?: string | null,
  customEnd?: string | null
) {
  const engineerId = user.id;
  const { start, end } = getDateRange(range, customStart, customEnd);

  const [myProjects, allTasks, cities] = await Promise.all([
    // 1. Projects assigned to this Site Engineer
    prisma.project.findMany({
      where: {
        assignedEngineerId: engineerId,
        deletedAt: null,
      },
      include: {
        customer: {
          include: {
            city: true,
            remarks: {
              include: {
                createdBy: { select: { id: true, name: true } },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        },
        assignedEngineer: {
          select: { id: true, name: true, phone: true },
        },
        siteVisits: true,
        installations: true,
        quotations: true,
        invoices: {
          include: { payments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),

    // 2. Tasks/reminders assigned to this Site Engineer
    prisma.reminder.findMany({
      where: {
        assignedToId: engineerId,
        deletedAt: null,
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        project: { select: { id: true, projectCode: true, projectName: true } },
      },
      orderBy: { dueAt: "asc" },
    }),

    // 3. Current City of the Engineer
    prisma.city.findMany({
      where: {
        id: user.cityId || undefined,
        isActive: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  // Extract customer leads from assigned projects
  const leads = myProjects.map((p) => ({
    id: p.customer.id,
    name: p.customer.name,
    phone: p.customer.phone,
    email: p.customer.email,
    currentStage: p.customer.currentStage,
    createdAt: p.customer.createdAt.toISOString(),
    city: p.customer.city,
    remarks: p.customer.remarks,
  }));

  // Map reminders to match frontend expectations
  const mappedTasks = allTasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    reminderDate: t.dueAt.toISOString(),
    isCompleted: t.status === "COMPLETED",
    customerId: t.customerId,
    projectId: t.projectId,
    cityId: t.cityId,
    assignedToId: t.assignedToId,
    priority: t.priority,
    customerName: t.customer?.name || "Customer",
    projectCode: t.project?.projectCode || "",
  }));

  // KPI Calculations
  const totalAssigned = myProjects.length;
  const completedCount = myProjects.filter((p) => p.status === "COMPLETED").length;
  const activeInstallations = myProjects.filter((p) => p.status === "ACTIVE").length;

  let totalSiteVisits = 0;
  myProjects.forEach((p) => {
    totalSiteVisits += p.siteVisits?.filter((v: any) => v.status === "COMPLETED").length || 0;
  });

  const pendingTasksCount = allTasks.filter((t) => t.status !== "COMPLETED").length;
  const completionRate = totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0;

  const kpis = {
    totalAssigned,
    completedCount,
    activeInstallations,
    totalSiteVisits,
    pendingTasksCount,
    completionRate,
  };

  // Status breakdown
  const statusCounts = myProjects.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  const statusItems = [
    { name: "Completed", count: statusCounts["COMPLETED"] || 0, color: "#10B981" },
    { name: "In Progress", count: statusCounts["ACTIVE"] || 0, color: "#3B82F6" },
    { name: "Assigned", count: statusCounts["ASSIGNED"] || 0, color: "#6366F1" },
    { name: "On Hold", count: statusCounts["ON_HOLD"] || 0, color: "#F59E0B" },
  ];

  const totalStatus = statusItems.reduce((sum, item) => sum + item.count, 0) || 1;
  const projectStatusBreakdown = statusItems.map((item) => ({
    ...item,
    pct: Math.round((item.count / totalStatus) * 100),
  }));

  // Workload
  const maxCapacity = 8;
  const capacityUsedPct = Math.round((activeInstallations / maxCapacity) * 100);
  const workload = {
    currentActive: activeInstallations,
    maxCapacity,
    capacityUsedPct,
    available: Math.max(0, maxCapacity - activeInstallations),
    overdue: 0,
  };

  // Performance insights
  // Fastest project completion duration
  const compInstallations = myProjects.flatMap((p) => p.installations ?? []).filter((inst: any) => inst.status === "COMPLETED" && inst.completedAt);
  let fastestProjectName = "None";
  let minDays = Infinity;
  compInstallations.forEach((inst: any) => {
    const parentProj = myProjects.find((p) => p.id === inst.projectId);
    if (parentProj) {
      const diff = new Date(inst.completedAt).getTime() - new Date(parentProj.createdAt).getTime();
      const days = diff / (1000 * 60 * 60 * 24);
      if (days < minDays) {
        minDays = days;
        fastestProjectName = `${parentProj.projectCode || "PROJ"} (${Math.round(days)} Days)`;
      }
    }
  });

  const cityInsights = {
    fastestCompletion: fastestProjectName !== "None" ? fastestProjectName : "No projects completed",
  };

  // Performance Trends
  const performanceTrend = await querySiteEngineerTrendData(engineerId, getTrendIntervals(range, customStart, customEnd));

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    kpis,
    projectStatusBreakdown,
    workload,
    cityInsights,
    performanceTrend,
    leads,
    projects: myProjects,
    engineers: [
      {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        cityId: user.cityId,
      },
    ],
    cities,
    allTasks: mappedTasks,
  });
}
