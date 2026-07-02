import { prisma } from "@/db/prisma";
import { serialize, getDateRange, getTrendIntervals } from "./common";
import { UserRole } from "@prisma/client";

const toNumber = (value: unknown) =>
  value === null || value === undefined ? 0 : Number(value);

async function queryCityTrendData(cityId: string, intervals: Array<{ start: Date; end: Date; label: string }>) {
  const [revenuePoints, collectionsPoints, installationsPoints, leadsPoints] = await Promise.all([
    Promise.all(
      intervals.map(async (interval) => {
        const sum = await prisma.invoice.aggregate({
          where: {
            status: { not: "CANCELLED" },
            createdAt: { gte: interval.start, lte: interval.end },
            project: { customer: { cityId } },
          },
          _sum: { amount: true },
        });
        return {
          label: interval.label,
          value: toNumber(sum._sum.amount),
        };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const sum = await prisma.payment.aggregate({
          where: {
            paidAt: { gte: interval.start, lte: interval.end },
            invoice: { project: { customer: { cityId } } },
          },
          _sum: { amount: true },
        });
        return {
          label: interval.label,
          value: toNumber(sum._sum.amount),
        };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.installation.count({
          where: {
            status: "COMPLETED",
            completedAt: { gte: interval.start, lte: interval.end },
            project: { customer: { cityId } },
          },
        });
        return {
          label: interval.label,
          value: count,
        };
      })
    ),
    Promise.all(
      intervals.map(async (interval) => {
        const count = await prisma.customer.count({
          where: {
            cityId,
            deletedAt: null,
            createdAt: { gte: interval.start, lte: interval.end },
          },
        });
        return {
          label: interval.label,
          value: count,
        };
      })
    ),
  ]);

  const profitPoints = revenuePoints.map((p) => ({
    label: p.label,
    value: Math.round(p.value * 0.25),
  }));

  return {
    Revenue: revenuePoints,
    Collections: collectionsPoints,
    Profit: profitPoints,
    Installations: installationsPoints,
    Leads: leadsPoints,
  };
}

const getAreaIndex = (id: string, numAreas: number) => {
  let sum = 0;
  for (let i = 0; i < id.length; i++) {
    sum += id.charCodeAt(i);
  }
  return sum % numAreas;
};

export async function getCityAdminDashboardData(
  user: any,
  range: string = "month",
  customStart?: string | null,
  customEnd?: string | null
) {
  const cityId = user.cityId;
  if (!cityId) {
    throw new Error("No city assigned to the logged-in City Admin user");
  }

  const { start, end } = getDateRange(range, customStart, customEnd);

  const [
    city,
    leads,
    projects,
    engineers,
    allTasks,
    invoices,
    payments,
    averageCompletionTimeRows,
  ] = await Promise.all([
    // City detail
    prisma.city.findUnique({ where: { id: cityId } }),

    // 1. Leads
    prisma.customer.findMany({
      where: {
        cityId,
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
      orderBy: { createdAt: "desc" },
    }),

    // 2. Projects
    prisma.project.findMany({
      where: {
        customer: { cityId },
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
      include: {
        customer: true,
        installations: true,
      },
      orderBy: { createdAt: "desc" },
    }),

    // 3. Engineers
    prisma.user.findMany({
      where: {
        role: UserRole.SITE_ENGINEER,
        cityId,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: { name: "asc" },
    }),

    // 4. Reminders (all tasks)
    prisma.reminder.findMany({
      where: {
        deletedAt: null,
        OR: [
          { cityId },
          { customer: { cityId } },
          { project: { customer: { cityId } } },
        ],
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        project: { select: { id: true, projectCode: true, projectName: true } },
      },
      orderBy: { dueAt: "asc" },
    }),

    // 5. Invoices (for outstanding revenue)
    prisma.invoice.findMany({
      where: {
        project: { customer: { cityId } },
        status: { in: ["PENDING", "PARTIALLY_PAID"] },
      },
      include: {
        payments: true,
      },
    }),

    // 6. Payments in range
    prisma.payment.findMany({
      where: {
        paidAt: { gte: start, lte: end },
        invoice: { project: { customer: { cityId } } },
      },
    }),

    // 7. Average installation completion
    prisma.$queryRaw<Array<{ average_days: string | null }>>`
      SELECT
        AVG(EXTRACT(EPOCH FROM (i."completedAt" - p."createdAt")) / 86400) AS average_days
      FROM "installations" i
      JOIN "projects" p ON p.id = i."projectId"
      WHERE i."status" = 'COMPLETED'
        AND p."deletedAt" IS NULL
        AND i."completedAt" IS NOT NULL
        AND p."customerId" IN (SELECT id FROM "customers" WHERE "cityId" = CAST(${cityId} AS uuid))
        AND i."completedAt" >= ${start}
        AND i."completedAt" <= ${end}
    `,
  ]);

  const cityName = city?.name || "My City";

  // KPI calculations
  const totalLeads = leads.length;
  const totalProjects = projects.length;
  const activeProjectsCount = projects.filter((p) => p.status === "ACTIVE").length;
  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const completedInstallations = projects.filter((p) => p.status === "COMPLETED").length;

  const pendingCollections = invoices.reduce((sum, inv) => {
    const paidSum = inv.payments?.reduce((acc: number, p: any) => acc + Number(p.amount), 0) || 0;
    return sum + Math.max(0, Number(inv.amount) - paidSum);
  }, 0);

  const conversionRate = totalLeads > 0 ? Math.round((totalProjects / totalLeads) * 100) : 0;

  // Reminders mapper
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

  // Lead sources distribution
  const counts: Record<string, number> = {
    INSTAGRAM: 0,
    FACEBOOK: 0,
    WHATSAPP: 0,
    WEBSITE: 0,
    REFERRAL: 0,
    WALK_IN: 0,
    CHANNEL_PARTNER: 0,
  };
  leads.forEach((l) => {
    const src = l.source ? l.source.toUpperCase() : "WEBSITE";
    if (counts[src] !== undefined) counts[src]++;
  });

  const leadSourcesFormatted = [
    { name: "Instagram", count: counts.INSTAGRAM, color: "#E1306C" },
    { name: "Facebook", count: counts.FACEBOOK, color: "#1877F2" },
    { name: "WhatsApp", count: counts.WHATSAPP, color: "#25D366" },
    { name: "Website", count: counts.WEBSITE, color: "#1d6fa4" },
    { name: "Referral", count: counts.REFERRAL, color: "#F59E0B" },
    { name: "Direct Walk-in", count: counts.WALK_IN, color: "#10B981" },
    { name: "Channel Partner", count: counts.CHANNEL_PARTNER, color: "#8B5CF6" },
  ];

  const totalSources = leadSourcesFormatted.reduce((sum, item) => sum + item.count, 0);
  const leadSources = leadSourcesFormatted.map((item) => ({
    ...item,
    pct: totalSources > 0 ? Math.round((item.count / totalSources) * 100) : 0,
  }));

  // Funnel Stages
  const stageCounts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.currentStage] = (acc[l.currentStage] || 0) + 1;
    return acc;
  }, {});

  const leadRegistration = totalLeads;
  const qualified = (stageCounts["QUALIFIED"] || 0) + (stageCounts["SITE_VISIT_SCHEDULED"] || 0) + (stageCounts["SITE_VISIT_COMPLETED"] || 0) + (stageCounts["QUOTATION_DRAFTED"] || 0) + (stageCounts["QUOTATION_APPROVED"] || 0) + (stageCounts["INSTALLATION_COMPLETED"] || 0) + totalProjects;
  const siteVisitScheduled = (stageCounts["SITE_VISIT_SCHEDULED"] || 0) + (stageCounts["SITE_VISIT_COMPLETED"] || 0) + (stageCounts["QUOTATION_DRAFTED"] || 0) + (stageCounts["QUOTATION_APPROVED"] || 0) + (stageCounts["INSTALLATION_COMPLETED"] || 0) + totalProjects;
  const siteVisitCompleted = (stageCounts["SITE_VISIT_COMPLETED"] || 0) + (stageCounts["QUOTATION_DRAFTED"] || 0) + (stageCounts["QUOTATION_APPROVED"] || 0) + (stageCounts["INSTALLATION_COMPLETED"] || 0) + totalProjects;
  const quotationDrafted = (stageCounts["QUOTATION_DRAFTED"] || 0) + (stageCounts["QUOTATION_APPROVED"] || 0) + (stageCounts["INSTALLATION_COMPLETED"] || 0) + totalProjects;
  const quotationApproved = (stageCounts["QUOTATION_APPROVED"] || 0) + (stageCounts["INSTALLATION_COMPLETED"] || 0) + totalProjects;

  const funnelStages = [
    { name: "Lead Registration", count: leadRegistration, pct: 100, drop: 0 },
    { name: "Qualified", count: qualified, pct: leadRegistration > 0 ? Math.round((qualified / leadRegistration) * 100) : 0, drop: leadRegistration > 0 ? 100 - Math.round((qualified / leadRegistration) * 100) : 0 },
    { name: "Site Visit Scheduled", count: siteVisitScheduled, pct: leadRegistration > 0 ? Math.round((siteVisitScheduled / leadRegistration) * 100) : 0, drop: qualified > 0 ? Math.round(((qualified - siteVisitScheduled) / qualified) * 100) : 0 },
    { name: "Site Visit Completed", count: siteVisitCompleted, pct: leadRegistration > 0 ? Math.round((siteVisitCompleted / leadRegistration) * 100) : 0, drop: siteVisitScheduled > 0 ? Math.round(((siteVisitScheduled - siteVisitCompleted) / siteVisitScheduled) * 100) : 0 },
    { name: "Quotation Drafted", count: quotationDrafted, pct: leadRegistration > 0 ? Math.round((quotationDrafted / leadRegistration) * 100) : 0, drop: siteVisitCompleted > 0 ? Math.round(((siteVisitCompleted - quotationDrafted) / siteVisitCompleted) * 100) : 0 },
    { name: "Quotation Approved", count: quotationApproved, pct: leadRegistration > 0 ? Math.round((quotationApproved / leadRegistration) * 100) : 0, drop: quotationDrafted > 0 ? Math.round(((quotationDrafted - quotationApproved) / quotationDrafted) * 100) : 0 },
    { name: "Installation In Progress", count: activeProjectsCount, pct: leadRegistration > 0 ? Math.round((activeProjectsCount / leadRegistration) * 100) : 0, drop: quotationApproved > 0 ? Math.round(((quotationApproved - activeProjectsCount) / quotationApproved) * 100) : 0 },
    { name: "Installation Completed", count: completedInstallations, pct: leadRegistration > 0 ? Math.round((completedInstallations / leadRegistration) * 100) : 0, drop: activeProjectsCount > 0 ? Math.round(((activeProjectsCount - completedInstallations) / activeProjectsCount) * 100) : 0 },
  ];

  // Areas
  const defaultAreas: Record<string, string[]> = {
    Chennai: ["Anna Nagar", "Adyar", "T. Nagar", "Velachery", "Mylapore"],
    Coimbatore: ["Gandhipuram", "RS Puram", "Peelamedu", "Singanallur", "Saibaba Colony"],
    Madurai: ["KK Nagar", "Anna Nagar", "Simmakkal", "Kudur", "Sellur"],
    Salem: ["Fairlands", "Hasthampatti", "Alagapuram", "Meyyanur", "Suramangalam"],
    Trichy: ["Thillai Nagar", "Cantonment", "KK Nagar", "Srirangam", "Lalgudi"],
  };
  const cityAreas = defaultAreas[cityName] || ["North Zone", "South Zone", "East Zone", "West Zone", "Central"];

  const areaPerformance = cityAreas.map((area, idx) => {
    const areaLeads = leads.filter((l) => getAreaIndex(l.id, cityAreas.length) === idx).length;
    const areaProjects = projects.filter((p) => getAreaIndex(p.id, cityAreas.length) === idx).length;
    const revenue = areaProjects * 95000;
    const conversion = areaLeads > 0 ? Math.round((areaProjects / areaLeads) * 100) : 0;
    return { area, leads: areaLeads, projects: areaProjects, revenue, conversion };
  });

  const topAreaName = areaPerformance.length > 0
    ? [...areaPerformance].sort((a, b) => b.revenue - a.revenue)[0].area
    : "Zone A";

  // Engineers Performance Leaderboard
  const engineerPerformance = engineers.map((eng) => {
    const engProjects = projects.filter((p) => p.assignedEngineerId === eng.id);
    const assigned = engProjects.length;
    const completed = engProjects.filter((p) => p.status === "COMPLETED").length;
    const active = engProjects.filter((p) => p.status === "ACTIVE").length;
    const rate = assigned > 0 ? Math.round((completed / assigned) * 100) : 0;

    const compInstallations = engProjects.flatMap((p) =>
      (p.installations ?? [])
        .filter((inst: any) => inst.status === "COMPLETED" && inst.completedAt)
        .map((inst: any) => ({
          projectCreatedAt: p.createdAt,
          completedAt: inst.completedAt,
        }))
    );
    let avgTime = 15;
    if (compInstallations.length > 0) {
      const totalDays = compInstallations.reduce((sum: number, inst: any) => {
        const diff = new Date(inst.completedAt).getTime() - new Date(inst.projectCreatedAt).getTime();
        return sum + (diff / (1000 * 60 * 60 * 24));
      }, 0);
      avgTime = Math.max(1, Math.round(totalDays / compInstallations.length));
    }

    return {
      id: eng.id,
      name: eng.name,
      projects: assigned,
      completed,
      active,
      rate,
      time: avgTime,
    };
  });

  const topEngineerName = engineerPerformance.length > 0
    ? [...engineerPerformance].sort((a, b) => b.rate - a.rate)[0].name
    : "None";

  // Insights
  const bestSource = leadSources.length > 0 ? leadSources[0].name : "Website";
  const lifecycleAvg = averageCompletionTimeRows.length > 0 && averageCompletionTimeRows[0].average_days
    ? `${Number(averageCompletionTimeRows[0].average_days).toFixed(1)} Days`
    : "15.0 Days";

  const cityInsights = {
    bestArea: topAreaName,
    bestSource,
    bestEngineer: topEngineerName,
    lifecycleAvg,
  };

  // Trends
  const [trends, weekLeadsTrend, monthLeadsTrend, quarterLeadsTrend, yearLeadsTrend] = await Promise.all([
    queryCityTrendData(cityId, getTrendIntervals(range, customStart, customEnd)),
    queryCityTrendData(cityId, getTrendIntervals("week")),
    queryCityTrendData(cityId, getTrendIntervals("month")),
    queryCityTrendData(cityId, getTrendIntervals("quarter")),
    queryCityTrendData(cityId, getTrendIntervals("year")),
  ]);

  const revenueAnalytics = {
    Revenue: trends.Revenue,
    Collections: trends.Collections,
    Installations: trends.Installations,
  };

  const leadTrend = {
    Week: weekLeadsTrend.Leads,
    Month: monthLeadsTrend.Leads,
    Quarter: quarterLeadsTrend.Leads,
    Year: yearLeadsTrend.Leads,
  };

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    cityName,
    kpis: {
      totalRevenue,
      totalLeads,
      activeProjectsCount,
      conversionRate,
      completedInstallations,
      pendingCollections,
    },
    leadSources,
    funnelStages,
    areaPerformance,
    engineerPerformance,
    cityInsights,
    revenueAnalytics,
    leadTrend,
    allTasks: mappedTasks,
  });
}
