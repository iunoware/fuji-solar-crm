import { prisma } from "@/db/prisma";
import { LeadSource, CampaignStatus, PipelineStage } from "@prisma/client";

export const CONVERTED_STAGES: PipelineStage[] = [
  "QUOTATION_APPROVED",
  "INVOICE_GENERATED",
  "PAYMENT_RECEIVED",
  "INSTALLATION_IN_PROGRESS",
  "INSTALLATION_COMPLETED",
  "RECONCILIATION_PENDING",
  "SERVICE_MAINTENANCE"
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

// Helper to construct Date filter ranges
function getDateRangeFilter(month?: string, year?: string, dateFrom?: string, dateTo?: string) {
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
    const activeYear = year ? parseInt(year) : new Date().getFullYear();
    
    if (month && month !== "All") {
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      const monthIndex = monthNames.indexOf(month);
      if (monthIndex !== -1) {
        const start = new Date(activeYear, monthIndex, 1);
        const end = new Date(activeYear, monthIndex + 1, 0, 23, 59, 59, 999);
        where.startDate = { gte: start, lte: end };
      }
    } else if (year) {
      const start = new Date(activeYear, 0, 1);
      const end = new Date(activeYear, 11, 31, 23, 59, 59, 999);
      where.startDate = { gte: start, lte: end };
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
      { notes: { contains: search, mode: "insensitive" } }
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
  if (source && source !== "All") {
    whereClause.source = source as LeadSource;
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
          name: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      startDate: "desc"
    }
  });

  return campaigns;
}

export async function getCampaignPerformanceStats(campaigns: any[]) {
  if (campaigns.length === 0) return [];

  console.log(`[Marketing Service] Fetching performance for ${campaigns.length} campaigns`);

  return Promise.all(
    campaigns.map(async (camp) => {
      const cityCondition = camp.cityId ? { cityId: camp.cityId } : {};
      
      const dateRange: any = {
        gte: new Date(camp.startDate)
      };
      if (camp.endDate) {
        dateRange.lte = new Date(camp.endDate);
      }

      const [leads, conversions] = await Promise.all([
        prisma.customer.count({
          where: {
            source: camp.source,
            ...cityCondition,
            createdAt: dateRange
          }
        }),
        prisma.customer.count({
          where: {
            source: camp.source,
            ...cityCondition,
            currentStage: { in: CONVERTED_STAGES },
            createdAt: dateRange
          }
        })
      ]);

      const spend = Number(camp.amount);
      const cpl = leads > 0 ? Math.round(spend / leads) : 0;
      const cpa = conversions > 0 ? Math.round(spend / conversions) : 0;

      return {
        id: camp.id,
        name: camp.name,
        source: camp.source,
        city: camp.city?.name || "All Cities",
        cityId: camp.cityId,
        spend,
        leads,
        conversions,
        cpl,
        cpa,
        status: camp.status,
        startDate: camp.startDate.toISOString().split("T")[0],
        endDate: camp.endDate ? camp.endDate.toISOString().split("T")[0] : null,
        notes: camp.notes || "",
        createdBy: camp.createdBy?.name || "System"
      };
    })
  );
}

export async function getMarketingAnalytics(input: GetCampaignsInput) {
  console.log("[Marketing Service] Computing aggregated dashboard analytics");
  
  // 1. Fetch campaigns matching the filters
  const campaigns = await getMarketingCampaigns(input);

  if (campaigns.length === 0) {
    return {
      totalSpend: 0,
      totalLeads: 0,
      totalConversions: 0,
      conversionRate: 0,
      cpl: 0,
      cpa: 0,
      averageSpend: 0,
      monthlySpend: Array(12).fill(0).map((_, i) => ({
        month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
        spend: 0
      })),
      leadsBySource: [],
      conversionsBySource: [],
      monthlyLeadsAndConversions: Array(12).fill(0).map((_, i) => ({
        month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
        leads: 0,
        conversions: 0
      })),
      campaignsList: []
    };
  }

  // Calculate Total Spend from matching campaigns
  const totalSpend = campaigns.reduce((sum, c) => sum + Number(c.amount), 0);

  // 2. Build campaign conditions for matching Customer leads
  const orConditions = campaigns.map(camp => {
    const cond: any = {
      source: camp.source,
      createdAt: {
        gte: new Date(camp.startDate),
        ...(camp.endDate ? { lte: new Date(camp.endDate) } : {})
      }
    };
    if (camp.cityId) {
      cond.cityId = camp.cityId;
    }
    return cond;
  });

  // 3. Query dynamic leads and conversions using UNION (OR) matching in single DB counts
  const [totalLeads, totalConversions] = await Promise.all([
    prisma.customer.count({
      where: {
        OR: orConditions
      }
    }),
    prisma.customer.count({
      where: {
        currentStage: { in: CONVERTED_STAGES },
        OR: orConditions
      }
    })
  ]);

  // 4. Calculate Rate and Averages
  const conversionRate = totalLeads > 0 ? Math.round((totalConversions / totalLeads) * 1000) / 10 : 0;
  const cpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;
  const cpa = totalConversions > 0 ? Math.round(totalSpend / totalConversions) : 0;
  const averageSpend = Math.round(totalSpend / campaigns.length);

  // 5. Monthly spend groupings (in-memory grouping across filtered campaigns)
  const monthlySpendMap = new Map<number, number>();
  campaigns.forEach(camp => {
    const month = new Date(camp.startDate).getMonth(); // 0-11
    const amount = Number(camp.amount);
    monthlySpendMap.set(month, (monthlySpendMap.get(month) || 0) + amount);
  });

  const monthShortNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlySpend = monthShortNames.map((name, idx) => ({
    month: name,
    spend: monthlySpendMap.get(idx) || 0
  }));

  // 6. Group leads & conversions by month of creation
  const matchedCustomers = await prisma.customer.findMany({
    where: {
      OR: orConditions
    },
    select: {
      createdAt: true,
      currentStage: true
    }
  });

  const monthlyLeadsMap = new Map<number, number>();
  const monthlyConversionsMap = new Map<number, number>();

  matchedCustomers.forEach(cust => {
    const month = new Date(cust.createdAt).getMonth(); // 0-11
    monthlyLeadsMap.set(month, (monthlyLeadsMap.get(month) || 0) + 1);
    if (CONVERTED_STAGES.includes(cust.currentStage)) {
      monthlyConversionsMap.set(month, (monthlyConversionsMap.get(month) || 0) + 1);
    }
  });

  const monthlyLeadsAndConversions = monthShortNames.map((name, idx) => ({
    month: name,
    leads: monthlyLeadsMap.get(idx) || 0,
    conversions: monthlyConversionsMap.get(idx) || 0
  }));

  // 7. Group leads & conversions by source
  const [leadsGroup, conversionsGroup] = await Promise.all([
    prisma.customer.groupBy({
      by: ["source"],
      where: {
        OR: orConditions
      },
      _count: {
        id: true
      }
    }),
    prisma.customer.groupBy({
      by: ["source"],
      where: {
        currentStage: { in: CONVERTED_STAGES },
        OR: orConditions
      },
      _count: {
        id: true
      }
    })
  ]);

  const leadsBySource = leadsGroup.map(g => ({
    source: g.source,
    count: (g._count as any)?.id ?? 0
  }));

  const conversionsBySource = conversionsGroup.map(g => ({
    source: g.source,
    count: (g._count as any)?.id ?? 0
  }));

  // 8. Get full details including campaign performance stats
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
    campaignsList
  };
}
