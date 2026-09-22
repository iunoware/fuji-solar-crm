/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "@/db/prisma";
import { LeadSource, CampaignStatus, PipelineStage } from "@prisma/client";

export const AD_SOURCES: LeadSource[] = ["FACEBOOK", "INSTAGRAM", "WHATSAPP"];

export const CONVERTED_STAGES: PipelineStage[] = [
  "QUOTATION_APPROVED",
  "INVOICE_GENERATED",
  "PAYMENT_RECEIVED",
  "INSTALLATION_IN_PROGRESS",
  "INSTALLATION_COMPLETED",
  "RECONCILIATION_PENDING",
  "SERVICE_MAINTENANCE",
];

export interface GetCampaignsInput {
  search?: string;
  status?: string;
  cityId?: string;
  source?: string;
  month?: string;
  year?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Helper to construct Date filter ranges for Campaigns
function getDateRangeFilter(
  month?: string,
  year?: string,
  dateFrom?: string,
  dateTo?: string,
) {
  const where: any = {};

  if (dateFrom || dateTo) {
    where.startDate = {};
    if (dateFrom) {
      where.startDate.gte = new Date(dateFrom);
    }
    if (dateTo) {
      where.startDate.lte = new Date(dateTo);
    }
  } else if (month || year) {
    const activeYear = year && year !== "All" ? parseInt(year) : new Date().getFullYear();

    if (month && month !== "All") {
      const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      const monthIndex = monthNames.indexOf(month);
      if (monthIndex !== -1) {
        const start = new Date(activeYear, monthIndex, 1);
        const end = new Date(activeYear, monthIndex + 1, 0, 23, 59, 59, 999);
        where.startDate = { gte: start, lte: end };
      }
    } else if (year && year !== "All") {
      const start = new Date(activeYear, 0, 1);
      const end = new Date(activeYear, 11, 31, 23, 59, 59, 999);
      where.startDate = { gte: start, lte: end };
    }
  }

  return where;
}

// Helper to construct Date filter ranges for Customer (using createdAt)
function getCustomerDateRangeFilter(
  month?: string,
  year?: string,
  dateFrom?: string,
  dateTo?: string,
) {
  const where: any = {};

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) {
      where.createdAt.gte = new Date(dateFrom);
    }
    if (dateTo) {
      where.createdAt.lte = new Date(dateTo);
    }
  } else if (month || year) {
    const activeYear = year && year !== "All" ? parseInt(year) : new Date().getFullYear();

    if (month && month !== "All") {
      const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      const monthIndex = monthNames.indexOf(month);
      if (monthIndex !== -1) {
        const start = new Date(activeYear, monthIndex, 1);
        const end = new Date(activeYear, monthIndex + 1, 0, 23, 59, 59, 999);
        where.createdAt = { gte: start, lte: end };
      }
    } else if (year && year !== "All") {
      const start = new Date(activeYear, 0, 1);
      const end = new Date(activeYear, 11, 31, 23, 59, 59, 999);
      where.createdAt = { gte: start, lte: end };
    }
  }

  return where;
}

export async function getMarketingCampaigns(input: GetCampaignsInput) {
  const { search, status, cityId, source, month, year, dateFrom, dateTo } = input;

  const whereClause: any = {};

  // Search filter (searches campaign name or notes)
  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { notes: { contains: search, mode: "insensitive" } },
    ];
  }

  // Status filter
  if (status && status !== "All") {
    whereClause.status = status as CampaignStatus;
  }

  // City filter
  if (cityId && cityId !== "All") {
    whereClause.cityId = cityId;
  }

  // Source filter
  // if (source && source !== "All") {
  //   whereClause.source = source as LeadSource;
  // }

  if (source && source !== "All") {
    whereClause.source = source === "ADS" ? { in: AD_SOURCES } : (source as LeadSource);
  }

  // Date range/month/year filter
  const dateFilters = getDateRangeFilter(month, year, dateFrom, dateTo);
  if (dateFilters.startDate) {
    whereClause.startDate = dateFilters.startDate;
  }

  const campaigns = await prisma.marketingCampaign.findMany({
    where: whereClause,
    include: {
      city: {
        select: {
          id: true,
          name: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });

  return campaigns;
}

export async function getCampaignPerformanceStats(campaigns: any[]) {
  if (campaigns.length === 0) return [];

  console.log(`[Marketing Service] Serializing ${campaigns.length} campaigns`);

  return campaigns.map((camp) => {
    const spend = Number(camp.amount);
    return {
      id: camp.id,
      name: camp.name,
      source: camp.source,
      city: camp.city?.name || "All Cities",
      cityId: camp.cityId,
      spend,
      status: camp.status,
      startDate: camp.startDate.toISOString().split("T")[0],
      endDate: camp.endDate ? camp.endDate.toISOString().split("T")[0] : null,
      notes: camp.notes || "",
      createdBy: camp.createdBy?.name || "System",
    };
  });
}

export async function getMarketingAnalytics(input: GetCampaignsInput) {
  console.log("[Marketing Service] Computing dynamic aggregated dashboard analytics");

  const { source, cityId, month, year, dateFrom, dateTo } = input;

  // 1. Fetch campaigns matching the filters
  const campaigns = await getMarketingCampaigns(input);

  // Total Marketing Spend = SUM(all marketing spend records after applying active filters)
  const totalSpend = campaigns.reduce((sum, c) => sum + Number(c.amount), 0);

  // 2. Query customers (leads) matching the filters (Month, Year, Date Range, Source, City)
  // Count customers where source is one of the paid marketing sources.
  // const paidSources: LeadSource[] = ["FACEBOOK", "INSTAGRAM", "INDIAMART", "JUSTDIAL"];

  // const customerWhereClause: any = {};

  // if (source && source !== "All") {
  //   const selectedSource = source as LeadSource;
  //   if (paidSources.includes(selectedSource)) {
  //     customerWhereClause.source = selectedSource;
  //   } else {
  //     // Non-paid source explicitly selected yields 0 marketing leads
  //     customerWhereClause.source = "NONE";
  //   }
  // } else {
  //   customerWhereClause.source = { in: paidSources };
  // }

  const customerWhereClause: any = {};

  if (source && source !== "All") {
    customerWhereClause.source = source === "ADS" ? { in: AD_SOURCES } : "NONE";
  } else {
    customerWhereClause.source = { in: AD_SOURCES };
  }

  if (cityId && cityId !== "All") {
    customerWhereClause.cityId = cityId;
  }

  // Filter customers by createdAt date filters
  const customerDateFilters = getCustomerDateRangeFilter(month, year, dateFrom, dateTo);
  if (customerDateFilters.createdAt) {
    customerWhereClause.createdAt = customerDateFilters.createdAt;
  }

  // 3. Query matching customer counts
  // Converted Leads = Marketing Leads whose currentStage is QUOTATION_APPROVED or any stage after it.
  const [totalLeads, totalConversions] = await Promise.all([
    prisma.customer.count({
      where: customerWhereClause,
    }),
    prisma.customer.count({
      where: {
        ...customerWhereClause,
        currentStage: { in: CONVERTED_STAGES },
      },
    }),
  ]);

  // 4. Calculate Rate and Averages
  const conversionRate =
    totalLeads > 0 ? Math.round((totalConversions / totalLeads) * 1000) / 10 : 0;
  const cpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;
  const cpa = totalConversions > 0 ? Math.round(totalSpend / totalConversions) : 0;
  const averageSpend =
    campaigns.length > 0 ? Math.round(totalSpend / campaigns.length) : 0;

  // 5. Monthly spend groupings
  const monthlySpendMap = new Map<number, number>();
  campaigns.forEach((camp) => {
    const m = new Date(camp.startDate).getMonth(); // 0-11
    monthlySpendMap.set(m, (monthlySpendMap.get(m) || 0) + Number(camp.amount));
  });

  const monthShortNames = [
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
  const monthlySpend = monthShortNames.map((name, idx) => ({
    month: name,
    spend: monthlySpendMap.get(idx) || 0,
  }));

  // 6. Group leads & conversions by month of creation (filtered)
  const matchedCustomers = await prisma.customer.findMany({
    where: customerWhereClause,
    select: {
      createdAt: true,
      currentStage: true,
    },
  });

  const monthlyLeadsMap = new Map<number, number>();
  const monthlyConversionsMap = new Map<number, number>();

  matchedCustomers.forEach((cust) => {
    const m = new Date(cust.createdAt).getMonth(); // 0-11
    monthlyLeadsMap.set(m, (monthlyLeadsMap.get(m) || 0) + 1);
    if (CONVERTED_STAGES.includes(cust.currentStage)) {
      monthlyConversionsMap.set(m, (monthlyConversionsMap.get(m) || 0) + 1);
    }
  });

  const monthlyLeadsAndConversions = monthShortNames.map((name, idx) => ({
    month: name,
    leads: monthlyLeadsMap.get(idx) || 0,
    conversions: monthlyConversionsMap.get(idx) || 0,
  }));

  // 7. Group leads & conversions by source
  const [leadsGroup, conversionsGroup] = await Promise.all([
    prisma.customer.groupBy({
      by: ["source"],
      where: customerWhereClause,
      _count: {
        id: true,
      },
    }),
    prisma.customer.groupBy({
      by: ["source"],
      where: {
        ...customerWhereClause,
        currentStage: { in: CONVERTED_STAGES },
      },
      _count: {
        id: true,
      },
    }),
  ]);

  const leadsBySource = leadsGroup.map((g) => ({
    source: g.source,
    count: (g._count as any)?.id ?? 0,
  }));

  const conversionsBySource = conversionsGroup.map((g) => ({
    source: g.source,
    count: (g._count as any)?.id ?? 0,
  }));

  // 8. Get formatted display campaigns
  const campaignsList = await getCampaignPerformanceStats(campaigns);

  return {
    totalSpend,
    totalLeads,
    totalConversions,
    conversionRate,
    cpl,
    cpa,
    averageSpend,
    monthlySpend,
    leadsBySource,
    conversionsBySource,
    monthlyLeadsAndConversions,
    campaignsList,
  };
}
