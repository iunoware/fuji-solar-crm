import { prisma } from "@/db/prisma";
import { serialize, getDateRange, getTrendIntervals } from "./common";
import { CurrentUser } from "@/lib/current-user";
import { UserRole } from "@prisma/client";

async function queryTrendData(intervals: Array<{ start: Date; end: Date; label: string }>) {
  const [revenuePoints, collectionsPoints, installationsPoints, leadsPoints] = await Promise.all([
    Promise.all(
      intervals.map(async (interval) => {
        const sum = await prisma.invoice.aggregate({
          where: {
            status: { not: "CANCELLED" },
            createdAt: { gte: interval.start, lte: interval.end },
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

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const toNumber = (value: unknown) =>
  value === null || value === undefined ? 0 : Number(value);

const buildMonthlySeries = (
  revenueRows: Array<{ month: string; month_date: Date; revenue: string }> = [],
  collectionsRows: Array<{
    month: string;
    month_date: Date;
    collections: string;
  }> = [],
) => {
  const monthMap = new Map<
    string,
    { month: string; revenue: number; collections: number }
  >();

  revenueRows.forEach((row) => {
    monthMap.set(row.month, {
      month: row.month,
      revenue: toNumber(row.revenue),
      collections: 0,
    });
  });

  collectionsRows.forEach((row) => {
    const existing = monthMap.get(row.month);
    if (existing) {
      existing.collections = toNumber(row.collections);
      return;
    }

    monthMap.set(row.month, {
      month: row.month,
      revenue: 0,
      collections: toNumber(row.collections),
    });
  });

  return [...monthMap.values()].sort(
    (a, b) => MONTH_LABELS.indexOf(a.month) - MONTH_LABELS.indexOf(b.month),
  );
};

export async function getSuperAdminDashboardData(
  user: CurrentUser,
  range: string = "month",
  customStart?: string | null,
  customEnd?: string | null
) {
  const { start, end } = getDateRange(range, customStart, customEnd);

  const [
    totalLeads,
    totalProjects,
    invoiceSum,
    projectStatusGroups,
    completedInstallations,
    leadSourceGroups,
    customerStageGroups,
    engineerProjectGroups,
    engineers,
    paymentsCollected,
    pendingInvoices,
    cityPerformanceRows,
    inventoryValueRows,
    lowStockItems,
    averageCompletionTimeRows,
  ] = await Promise.all([
    prisma.customer.count({
      where: {
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
    }),
    prisma.project.count({
      where: {
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
    }),
    prisma.invoice.aggregate({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: start, lte: end },
      },
      _sum: { amount: true },
    }),
    prisma.project.groupBy({
      by: ["status"],
      where: {
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
      _count: { id: true },
    }),
    prisma.installation.count({
      where: {
        status: "COMPLETED",
        completedAt: { gte: start, lte: end },
      },
    }),
    prisma.customer.groupBy({
      by: ["source"],
      where: {
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
      _count: { source: true },
    }),
    prisma.customer.groupBy({
      by: ["currentStage"],
      where: {
        deletedAt: null,
        createdAt: { gte: start, lte: end },
      },
      _count: { currentStage: true },
    }),
    prisma.project.groupBy({
      by: ["assignedEngineerId", "status"],
      where: {
        deletedAt: null,
        assignedEngineerId: { not: null },
        createdAt: { gte: start, lte: end },
      },
      _count: { id: true },
    }),
    prisma.user.findMany({
      where: {
        role: UserRole.SITE_ENGINEER,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.payment.aggregate({
      where: {
        paidAt: { gte: start, lte: end },
      },
      _sum: { amount: true },
    }),
    prisma.invoice.findMany({
      where: {
        status: { in: ["PENDING", "PARTIALLY_PAID"] },
      },
      select: {
        amount: true,
        payments: { select: { amount: true } },
      },
    }),
    prisma.$queryRaw<
      Array<{
        city_id: string;
        city: string;
        leads: string;
        projects: string;
        revenue: string;
      }>
    >`
      SELECT
        c.id AS city_id,
        c.name AS city,
        COUNT(DISTINCT cust.id) AS leads,
        COUNT(DISTINCT p.id) AS projects,
        COALESCE(SUM(i.amount), 0) AS revenue
      FROM "cities" c
      LEFT JOIN "customers" cust
        ON cust."cityId" = c.id
        AND cust."deletedAt" IS NULL
        AND cust."createdAt" >= ${start}
        AND cust."createdAt" <= ${end}
      LEFT JOIN "projects" p
        ON p."customerId" = cust.id
        AND p."deletedAt" IS NULL
        AND p."createdAt" >= ${start}
        AND p."createdAt" <= ${end}
      LEFT JOIN "invoices" i
        ON i."projectId" = p.id
        AND i."status" <> 'CANCELLED'
        AND i."createdAt" >= ${start}
        AND i."createdAt" <= ${end}
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `,
    prisma.$queryRaw<Array<{ inventory_value: string }>>`
      SELECT COALESCE(SUM("quantity" * COALESCE("purchaseCost", 0)), 0) AS inventory_value
      FROM "inventory"
      WHERE "deletedAt" IS NULL AND "isActive" = true
    `,
    prisma.inventory.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        minimumStock: { not: null },
      },
      select: {
        id: true,
        quantity: true,
        purchaseCost: true,
        minimumStock: true,
        material: { select: { name: true } },
        city: { select: { name: true } },
      },
    }),
    prisma.$queryRaw<Array<{ average_days: string | null }>>`
      SELECT
        AVG(EXTRACT(EPOCH FROM (i."completedAt" - p."createdAt")) / 86400) AS average_days
      FROM "installations" i
      JOIN "projects" p
        ON p.id = i."projectId"
      WHERE i."status" = 'COMPLETED'
        AND p."deletedAt" IS NULL
        AND i."completedAt" IS NOT NULL
        AND i."completedAt" >= ${start}
        AND i."completedAt" <= ${end}
    `,
  ]);

  const [trends, weekLeadsTrend, monthLeadsTrend, quarterLeadsTrend, yearLeadsTrend] = await Promise.all([
    queryTrendData(getTrendIntervals(range, customStart, customEnd)),
    queryTrendData(getTrendIntervals("week")),
    queryTrendData(getTrendIntervals("month")),
    queryTrendData(getTrendIntervals("quarter")),
    queryTrendData(getTrendIntervals("year")),
  ]);

  const revenueAnalytics = {
    Revenue: trends.Revenue,
    Collections: trends.Collections,
    Profit: trends.Profit,
    Installations: trends.Installations,
  };

  const leadTrend = {
    Week: weekLeadsTrend.Leads,
    Month: monthLeadsTrend.Leads,
    Quarter: quarterLeadsTrend.Leads,
    Year: yearLeadsTrend.Leads,
  };

  const totalRevenue = toNumber(invoiceSum._sum.amount);
  const completedInstallationsCount = completedInstallations;

  const statusCounts = projectStatusGroups.reduce<Record<string, number>>(
    (acc, group) => {
      acc[group.status] = group._count.id;
      return acc;
    },
    {},
  );

  const activeProjects = statusCounts["ACTIVE"] ?? 0;
  const completedProjects = statusCounts["COMPLETED"] ?? 0;
  const cancelledProjects = statusCounts["CANCELLED"] ?? 0;
  const delayedProjects = await prisma.project.count({
    where: {
      deletedAt: null,
      status: "ACTIVE",
      expectedCompletionDate: { lt: new Date() },
    },
  });

  const pendingCollections = pendingInvoices.reduce((sum, invoice) => {
    const received = invoice.payments.reduce(
      (sub, payment) => sub + toNumber(payment.amount),
      0,
    );
    return sum + Math.max(0, toNumber(invoice.amount) - received);
  }, 0);

  const inventoryValue =
    inventoryValueRows.length > 0
      ? toNumber(inventoryValueRows[0].inventory_value)
      : 0;

  const lowStockList = lowStockItems
    .filter(
      (item) =>
        item.minimumStock !== null &&
        item.quantity !== null &&
        toNumber(item.quantity) <= toNumber(item.minimumStock),
    )
    .map((item) => ({
      id: item.id,
      material: item.material.name,
      city: item.city.name,
      quantity: toNumber(item.quantity),
      minimumStock: toNumber(item.minimumStock),
      purchaseCost: toNumber(item.purchaseCost),
    }))
    .slice(0, 10);

  const engineerMap = new Map<
    string,
    {
      assignedProjects: number;
      completedProjects: number;
      activeProjects: number;
    }
  >();
  engineerProjectGroups.forEach((group) => {
    const key = group.assignedEngineerId as string;
    const existing = engineerMap.get(key) ?? {
      assignedProjects: 0,
      completedProjects: 0,
      activeProjects: 0,
    };

    existing.assignedProjects += group._count.id;
    if (group.status === "COMPLETED") {
      existing.completedProjects += group._count.id;
    }
    if (group.status === "ACTIVE") {
      existing.activeProjects += group._count.id;
    }

    engineerMap.set(key, existing);
  });

  const engineerPerformance = engineers.map((engineer) => {
    const counts = engineerMap.get(engineer.id) ?? {
      assignedProjects: 0,
      completedProjects: 0,
      activeProjects: 0,
    };

    const completionRate = counts.assignedProjects
      ? Math.round((counts.completedProjects / counts.assignedProjects) * 100)
      : 0;

    return {
      engineer: engineer.name,
      assignedProjects: counts.assignedProjects,
      completedProjects: counts.completedProjects,
      activeProjects: counts.activeProjects,
      completionRate,
    };
  });

  const cityPerformance = cityPerformanceRows.map((row) => {
    const leads = toNumber(row.leads);
    const projects = toNumber(row.projects);
    const revenue = toNumber(row.revenue);
    return {
      city: row.city,
      leads,
      projects,
      revenue,
      conversionRate: leads > 0 ? Math.round((projects / leads) * 100) : 0,
    };
  });

  const leadSourceAnalytics = leadSourceGroups.map((group) => ({
    source: group.source,
    count: group._count.source,
  }));

  const stageCounts = customerStageGroups.reduce<Record<string, number>>(
    (acc, group) => {
      acc[group.currentStage] = group._count.currentStage;
      return acc;
    },
    {},
  );

  const conversionFunnel = {
    leadRegistration: stageCounts["LEAD_REGISTRATION"] ?? 0,
    qualified: stageCounts["QUALIFIED"] ?? 0,
    siteVisitScheduled: stageCounts["SITE_VISIT_SCHEDULED"] ?? 0,
    siteVisitCompleted: stageCounts["SITE_VISIT_COMPLETED"] ?? 0,
    quotationDrafted: stageCounts["QUOTATION_DRAFTED"] ?? 0,
    quotationApproved: stageCounts["QUOTATION_APPROVED"] ?? 0,
    installationCompleted: stageCounts["INSTALLATION_COMPLETED"] ?? 0,
  };

  const totalCollected = toNumber(paymentsCollected._sum.amount);
  const monthlyCollectionsRow = await prisma.$queryRaw<
    Array<{ total: string }>
  >`
    SELECT COALESCE(SUM("amount"), 0) AS total
    FROM "payments"
    WHERE date_trunc('month', "paidAt") = date_trunc('month', now())
  `;
  const monthlyCollections =
    monthlyCollectionsRow.length > 0
      ? toNumber(monthlyCollectionsRow[0].total)
      : 0;

  const highestRevenueMonth =
    revenueAnalytics.Revenue && revenueAnalytics.Revenue.length > 0
      ? revenueAnalytics.Revenue.reduce<{ label: string; value: number } | null>(
          (best, item) => {
            if (best === null) return item;
            return item.value > best.value ? item : best;
          },
          null
        )?.label ?? null
      : null;

  const bestPerformingCity = cityPerformance.reduce<string | null>(
    (best, item) => {
      if (!best) return item.city;
      const bestRevenue =
        cityPerformance.find((entry) => entry.city === best)?.revenue ?? 0;
      return item.revenue > bestRevenue ? item.city : best;
    },
    null,
  );

  const bestLeadSource = leadSourceAnalytics.reduce<string | null>(
    (best, item) => {
      if (!best) return item.source;
      const bestCount =
        leadSourceAnalytics.find((entry) => entry.source === best)?.count ?? 0;
      return item.count > bestCount ? item.source : best;
    },
    null,
  );

  const bestEngineer = engineerPerformance.reduce<string | null>(
    (best, item) => {
      if (!best) return item.engineer;
      const bestRate =
        engineerPerformance.find((entry) => entry.engineer === best)
          ?.completionRate ?? 0;
      return item.completionRate > bestRate ? item.engineer : best;
    },
    null,
  );

  const averageProjectCompletionTime =
    averageCompletionTimeRows.length > 0 &&
    averageCompletionTimeRows[0].average_days
      ? Number(averageCompletionTimeRows[0].average_days)
      : null;

  const alerts = [] as Array<{
    type: string;
    message: string;
    severity: "critical" | "high" | "medium" | "low";
    value?: number;
  }>;

  if (delayedProjects > 0) {
    alerts.push({
      type: "DELAYED_PROJECTS",
      message: `${delayedProjects} projects are delayed and require immediate attention.`,
      severity: "high",
      value: delayedProjects,
    });
  }

  if (pendingCollections > 0) {
    alerts.push({
      type: "PENDING_COLLECTIONS",
      message: `₹${pendingCollections.toLocaleString("en-IN")} pending collections need follow-up.`,
      severity: "high",
      value: pendingCollections,
    });
  }

  if (lowStockList.length > 0) {
    alerts.push({
      type: "LOW_STOCK",
      message: `${lowStockList.length} inventory items are below minimum stock levels.`,
      severity: "medium",
      value: lowStockList.length,
    });
  }

  const totalLeadsCount = totalLeads;
  const totalProjectsCount = totalProjects;
  const conversionRate =
    totalLeadsCount > 0
      ? Math.round((totalProjectsCount / totalLeadsCount) * 100)
      : 0;
  if (conversionRate > 0 && conversionRate < 25) {
    alerts.push({
      type: "LOW_CONVERSION",
      message: `Conversion is at ${conversionRate}% and below the healthy threshold.`,
      severity: "medium",
      value: conversionRate,
    });
  }

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    kpis: {
      totalRevenue,
      totalLeads,
      totalProjects,
      conversionRate,
      completedInstallations: completedInstallationsCount,
      pendingCollections,
    },
    revenueAnalytics,
    leadSourceAnalytics,
    leadTrend,
    conversionFunnel,
    cityPerformance,
    engineerPerformance,
    projectAnalytics: {
      activeProjects,
      completedProjects,
      delayedProjects,
      cancelledProjects,
    },
    paymentAnalytics: {
      totalCollected,
      pendingCollections,
      overdueCollections: null,
      monthlyCollections,
    },
    inventoryAnalytics: {
      inventoryValue,
      lowStockItems: lowStockList,
      fastMovingItems: [],
    },
    businessInsights: {
      bestPerformingCity,
      bestLeadSource,
      bestEngineer,
      highestRevenueMonth,
      averageProjectCompletionTime,
    },
    executiveAlerts: alerts,
  });
}
