/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
// import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  MapPin,
  UserPlus,
  Activity,
  Landmark,
  FileText,
  FolderKanban,
  TrendingUp,
  Layers,
  AlertCircle,
  User,
  Percent,
  PieChart,
  BarChart3,
  Bell,
  Download,
  RefreshCw,
  Info,
} from "lucide-react";

interface SuperAdminDashboardProps {
  data: any;
  dateRange: "Today" | "Week" | "Month" | "Quarter" | "Year" | "Custom";
  setDateRange: (range: any) => void;
  tempStartDate: string;
  tempEndDate: string;
  setTempStartDate: (date: string) => void;
  setTempEndDate: (date: string) => void;
  onApplyFilter: () => void;
  onResetFilter: () => void;
  onRefresh: () => void;
  isFetching?: boolean;
}

export default function SuperAdminDashboard({
  data,
  dateRange,
  setDateRange,
  tempStartDate,
  tempEndDate,
  setTempStartDate,
  setTempEndDate,
  onApplyFilter,
  onResetFilter,
  onRefresh,
  isFetching = false,
}: SuperAdminDashboardProps) {
  const [activeRevenueMetric, setActiveRevenueMetric] = useState<
    "Revenue" | "Collections" | "Profit" | "Installations"
  >("Revenue");
  const [activeLeadTrendPeriod, setActiveLeadTrendPeriod] = useState<
    "Week" | "Month" | "Quarter" | "Year"
  >("Month");

  // Sorting state for City table
  const [citySortField, setCitySortField] = useState<
    "city" | "leads" | "projects" | "revenue" | "conversionRate"
  >("revenue");
  const [citySortAsc, setCitySortAsc] = useState<boolean>(false);

  // Sorting state for Engineer Leaderboard
  const [engineerSortField, setEngineerSortField] = useState<
    | "engineer"
    | "assignedProjects"
    | "completedProjects"
    | "activeProjects"
    | "completionRate"
  >("completionRate");
  const [engineerSortAsc, setEngineerSortAsc] = useState<boolean>(false);

  // Formatters
  const formatCurrency = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString("en-IN")}`;
  };

  const {
    profile = {},
    kpis = {
      totalRevenue: 0,
      totalLeads: 0,
      totalProjects: 0,
      conversionRate: 0,
      completedInstallations: 0,
      pendingCollections: 0,
    },
    revenueAnalytics = {
      Revenue: [],
      Collections: [],
      Profit: [],
      Installations: [],
    },
    leadSourceAnalytics = [],
    leadTrend = {
      Week: [],
      Month: [],
      Quarter: [],
      Year: [],
    },
    conversionFunnel = {
      leadRegistration: 0,
      qualified: 0,
      siteVisitScheduled: 0,
      siteVisitCompleted: 0,
      quotationDrafted: 0,
      quotationApproved: 0,
      installationCompleted: 0,
    },
    cityPerformance = [],
    engineerPerformance = [],
    projectAnalytics = {
      activeProjects: 0,
      completedProjects: 0,
      delayedProjects: 0,
      cancelledProjects: 0,
    },
    paymentAnalytics = {
      totalCollected: 0,
      pendingCollections: 0,
      overdueCollections: null,
      monthlyCollections: 0,
    },
    inventoryAnalytics = {
      inventoryValue: 0,
      lowStockItems: [],
      fastMovingItems: [],
    },
    businessInsights = {
      bestPerformingCity: "N/A",
      bestLeadSource: "N/A",
      bestEngineer: "N/A",
      highestRevenueMonth: "N/A",
      averageProjectCompletionTime: null,
    },
    executiveAlerts = [],
  } = data;

  // Sorting cityPerformance
  const sortedCityPerformance = [...cityPerformance].sort((a, b) => {
    const field = citySortField;
    const factor = citySortAsc ? 1 : -1;
    if (field === "city") return a.city.localeCompare(b.city) * factor;
    return (Number(a[field] || 0) - Number(b[field] || 0)) * factor;
  });

  // Sorting engineerPerformance
  const sortedEngineerPerformance = [...engineerPerformance].sort((a, b) => {
    const field = engineerSortField;
    const factor = engineerSortAsc ? 1 : -1;
    if (field === "engineer")
      return a.engineer.localeCompare(b.engineer) * factor;
    return (Number(a[field] || 0) - Number(b[field] || 0)) * factor;
  });

  // Dynamic SVG Chart Path Generator
  const generateSvgChartElements = (
    points: Array<{ label: string; value: number }>,
    isCurrency: boolean = false,
  ) => {
    if (!points || points.length === 0) {
      return {
        pathD: "",
        areaD: "",
        nodes: [],
        xLabels: [],
        yMaxLabel: "Max",
        yMinLabel: "Min",
      };
    }

    const values = points.map((p) => p.value);
    const maxVal = Math.max(...values, 1);
    const minVal = Math.min(...values, 0);
    const rangeVal = maxVal - minVal || 1;

    const width = 530;
    const height = 150;
    const startX = 50;
    const startY = 190;

    const renderedPoints = points.map((pt, idx) => {
      const x = startX + (idx / (points.length - 1 || 1)) * width;
      const y = startY - ((pt.value - minVal) / rangeVal) * height;
      const formatted = isCurrency
        ? formatCurrency(pt.value)
        : pt.value.toLocaleString();
      return { x, y, label: pt.label, formatted };
    });

    let pathD = "";
    let areaD = "";
    if (renderedPoints.length > 0) {
      pathD =
        `M ${renderedPoints[0].x} ${renderedPoints[0].y} ` +
        renderedPoints
          .slice(1)
          .map((pt) => `L ${pt.x} ${pt.y}`)
          .join(" ");

      areaD = `${pathD} L ${renderedPoints[renderedPoints.length - 1].x} 190 L ${renderedPoints[0].x} 190 Z`;
    }

    return {
      pathD,
      areaD,
      nodes: renderedPoints,
      xLabels: points.map((p) => p.label),
      yMaxLabel: isCurrency ? formatCurrency(maxVal) : maxVal.toLocaleString(),
      yMinLabel: isCurrency ? formatCurrency(minVal) : minVal.toLocaleString(),
    };
  };

  // Build current Revenue analytics SVG path
  const currentRevenueDataset = revenueAnalytics[activeRevenueMetric] || [];
  const revenueChart = generateSvgChartElements(
    currentRevenueDataset,
    activeRevenueMetric !== "Installations",
  );

  // Build current Lead trend SVG path
  const currentLeadTrendDataset = leadTrend[activeLeadTrendPeriod] || [];
  const leadTrendChart = generateSvgChartElements(
    currentLeadTrendDataset,
    false,
  );

  // Lead Sources percentages
  const totalLeadSourcesCount =
    leadSourceAnalytics.reduce(
      (sum: number, item: any) => sum + item.count,
      0,
    ) || 1;
  const leadSources = leadSourceAnalytics.map((item: any) => {
    let color = "#1d6fa4";
    if (item.source === "INSTAGRAM") color = "#E1306C";
    else if (item.source === "FACEBOOK") color = "#1877F2";
    else if (item.source === "WHATSAPP") color = "#25D366";
    else if (item.source === "WEBSITE") color = "#1d6fa4";
    else if (item.source === "REFERRAL") color = "#F59E0B";
    else if (item.source === "CHANNEL_PARTNER") color = "#8B5CF6";
    else if (item.source === "WALK_IN") color = "#10B981";

    const name =
      item.source.charAt(0) +
      item.source.slice(1).toLowerCase().replace("_", " ");

    return {
      name,
      count: item.count,
      pct: Math.round((item.count / totalLeadSourcesCount) * 100),
      color,
    };
  });

  const formatSourceName = (source: string) =>
    source
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const calculatedBestPerformingCity =
    cityPerformance.length > 0
      ? [...cityPerformance].sort(
          (a, b) => Number(b.revenue || 0) - Number(a.revenue || 0),
        )[0]?.city || "N/A"
      : "N/A";

  const calculatedBestLeadSource =
    leadSourceAnalytics.length > 0
      ? formatSourceName(
          [...leadSourceAnalytics].sort(
            (a, b) => Number(b.count || 0) - Number(a.count || 0),
          )[0]?.source || "N/A",
        )
      : "N/A";

  const funnelList = [
    {
      name: "Lead Registration",
      count: conversionFunnel.leadRegistration,
      pct: 100,
    },
    {
      name: "Qualified",
      count: conversionFunnel.qualified,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.qualified / conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Site Visit Scheduled",
      count: conversionFunnel.siteVisitScheduled,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.siteVisitScheduled /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Site Visit Completed",
      count: conversionFunnel.siteVisitCompleted,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.siteVisitCompleted /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Quotation Drafted",
      count: conversionFunnel.quotationDrafted,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.quotationDrafted /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Quotation Approved",
      count: conversionFunnel.quotationApproved,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.quotationApproved /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Installation In Progress",
      count: projectAnalytics.activeProjects,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (projectAnalytics.activeProjects /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
    {
      name: "Installation Completed",
      count: conversionFunnel.installationCompleted,
      pct:
        conversionFunnel.leadRegistration > 0
          ? Math.round(
              (conversionFunnel.installationCompleted /
                conversionFunnel.leadRegistration) *
                100,
            )
          : 0,
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-gray-800 p-6 pb-24  animate-in fade-in duration-200">
      {/* HEADER */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2 leading-none">
            Business Analytics Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-2">
            Overall company performance and business insights.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:justify-end">
          <div className="w-full sm:w-auto">
            <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-bold text-slate-700 shadow-2xs sm:flex sm:items-center">
              {(
                ["Today", "Week", "Month", "Quarter", "Year", "Custom"] as const
              ).map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`rounded-lg px-2 py-1.5 text-[10px] transition-all border-none cursor-pointer ${
                    dateRange === range
                      ? "bg-white text-[#1d6fa4] shadow-xs font-bold"
                      : "bg-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          {dateRange === "Custom" && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs w-full sm:w-auto">
              <div className="flex items-center justify-between sm:justify-start gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-3xs w-full sm:w-auto">
                <span className="text-slate-400 font-medium whitespace-nowrap">
                  From:
                </span>
                <input
                  type="date"
                  value={tempStartDate}
                  onChange={(e) => setTempStartDate(e.target.value)}
                  className="border-none bg-transparent text-slate-700 font-bold outline-none cursor-pointer text-xs focus:ring-0 p-0"
                />
              </div>
              <div className="flex items-center justify-between sm:justify-start gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-3xs w-full sm:w-auto">
                <span className="text-slate-400 font-medium whitespace-nowrap">
                  To:
                </span>
                <input
                  type="date"
                  value={tempEndDate}
                  onChange={(e) => setTempEndDate(e.target.value)}
                  className="border-none bg-transparent text-slate-700 font-bold outline-none cursor-pointer text-xs focus:ring-0 p-0"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onApplyFilter}
                  className="flex items-center justify-center bg-[#1d6fa4] hover:bg-[#15537c] text-white font-bold rounded-xl px-3 py-2 border-none cursor-pointer shadow-3xs transition-colors"
                >
                  Apply
                </button>
                <button
                  onClick={onResetFilter}
                  className="flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl px-3 py-2 border-none cursor-pointer shadow-3xs transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
            {/* <button
              onClick={() => window.print()}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-bold text-slate-700 shadow-3xs cursor-pointer hover:bg-slate-50"
            >
              <Download size={13} className="text-slate-400" />
              Print Report
            </button> */}

            <button
              onClick={onRefresh}
              disabled={isFetching}
              className="flex items-center justify-center gap-1.5 rounded-xl border-none bg-[#1d6fa4] px-4 py-2.5 text-[11px] font-bold text-white shadow-2xs cursor-pointer hover:bg-[#15537c] disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={isFetching ? "animate-spin" : "animate-spin-slow"}
              />
              {isFetching ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>
      </header>

      {/* DETAILED LAYOUT GRID WITH ALERT SIDEBAR */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* MAIN PANEL CONTENT (SPAN 3) */}
        <div className="xl:col-span-3 space-y-6">
          {/* ROW 1: EXECUTIVE KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* CARD 1: Total Revenue */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Total Revenue
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4]">
                  <Landmark size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {formatCurrency(kpis.totalRevenue)}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    invoiced range
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 to-indigo-500" />
            </div>

            {/* CARD 2: Total Leads */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Total Leads
                </span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {kpis.totalLeads}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    registrations range
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-indigo-500 to-purple-500" />
            </div>

            {/* CARD 3: Total Projects */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Total Projects
                </span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <FolderKanban size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {kpis.totalProjects}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-amber-500" />
                  <span className="text-amber-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    converted range
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-amber-500 to-orange-500" />
            </div>

            {/* CARD 4: Conversion Rate */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Conversion Rate
                </span>
                <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                  <Percent size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {kpis.conversionRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-teal-500" />
                  <span className="text-teal-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    lead-to-project rate
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-teal-500 to-emerald-500" />
            </div>

            {/* CARD 5: Installations Completed */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Installations Completed
                </span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {kpis.completedInstallations}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    inspections signed
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-emerald-500 to-green-500" />
            </div>

            {/* CARD 6: Pending Collections */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Pending Collections
                </span>
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <FileText size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {formatCurrency(kpis.pendingCollections)}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-rose-500" />
                  <span className="text-rose-500">Backlog</span>
                  <span className="text-slate-500 font-normal">
                    due payments
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-rose-500 to-red-500" />
            </div>
          </div>

          {/* ROW 2: REVENUE ANALYTICS & LEAD SOURCE DONUT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Area Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Activity size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Revenue & Cashflow Analytics
                  </h3>
                </div>
                <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                  {(
                    [
                      "Revenue",
                      "Collections",
                      "Profit",
                      "Installations",
                    ] as const
                  ).map((metric) => (
                    <button
                      key={metric}
                      onClick={() => setActiveRevenueMetric(metric)}
                      className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                        activeRevenueMetric === metric
                          ? "bg-[#1d6fa4] text-white shadow-xs font-bold"
                          : "text-slate-500 bg-transparent hover:text-slate-700"
                      }`}
                    >
                      {metric === "Profit" ? "Profit" : metric}
                    </button>
                  ))}
                </div>
              </div>

              {/* Graphic container */}
              <div className="flex-1 relative flex items-end justify-center w-full min-h-0 ">
                {currentRevenueDataset.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 font-medium text-xs">
                    No data points available for this period.
                  </div>
                ) : (
                  <svg
                    viewBox="0 0 600 240"
                    className="w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="revenueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#1d6fa4"
                          stopOpacity="0.15"
                        />
                        <stop
                          offset="100%"
                          stopColor="#1d6fa4"
                          stopOpacity="0.0"
                        />
                      </linearGradient>
                    </defs>

                    {/* Horizontal gridlines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = 30 + ratio * 160;
                      return (
                        <line
                          key={i}
                          x1="50"
                          y1={y}
                          x2="580"
                          y2={y}
                          stroke="rgba(0,0,0,0.03)"
                          strokeDasharray="4 4"
                        />
                      );
                    })}

                    {/* Area fill */}
                    {revenueChart.areaD && (
                      <path
                        d={revenueChart.areaD}
                        fill="url(#revenueGradient)"
                      />
                    )}

                    {/* Main line */}
                    {revenueChart.pathD && (
                      <path
                        d={revenueChart.pathD}
                        fill="none"
                        stroke="#1d6fa4"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Nodes + always-visible values */}
                    {revenueChart.nodes.map((pt, i) => {
                      const labelY = Math.max(18, pt.y - 12);

                      return (
                        <g key={i}>
                          <text
                            x={pt.x}
                            y={labelY}
                            textAnchor="middle"
                            className="text-[9px] font-bold fill-slate-700"
                            style={{ pointerEvents: "none" }}
                          >
                            {pt.formatted}
                          </text>

                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4"
                            fill="#fff"
                            stroke="#1d6fa4"
                            strokeWidth="2.5"
                            className="cursor-pointer hover:r-6 transition-all"
                          />
                        </g>
                      );
                    })}

                    {/* X Axis Labels */}
                    {revenueChart.xLabels.map((lbl, idx) => {
                      const x =
                        50 +
                        (idx / (revenueChart.xLabels.length - 1 || 1)) * 530;
                      return (
                        <text
                          key={idx}
                          x={x}
                          y="215"
                          textAnchor="middle"
                          className="text-[9px] font-bold fill-slate-400"
                        >
                          {lbl}
                        </text>
                      );
                    })}

                    {/* Y Axis Labels */}
                    <text
                      x="40"
                      y="35"
                      textAnchor="end"
                      className="text-[9px] font-bold fill-slate-400"
                    >
                      {revenueChart.yMaxLabel}
                    </text>
                    <text
                      x="40"
                      y="195"
                      textAnchor="end"
                      className="text-[9px] font-bold fill-slate-400"
                    >
                      {revenueChart.yMinLabel}
                    </text>
                  </svg>
                )}
              </div>
            </div>

            {/* Right Donut Chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <PieChart size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Lead Origin Channels
                </h3>
              </div>

              <div className="flex-1 flex flex-col justify-between">
                {leadSources.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 font-medium text-xs">
                    No lead source data.
                  </div>
                ) : (
                  <>
                    {/* Horizontal Segment Bar Stack */}
                    <div className="w-full flex h-5 rounded-full overflow-hidden mb-5">
                      {leadSources.map((src: any) => (
                        <div
                          key={src.name}
                          style={{
                            width: `${src.pct}%`,
                            backgroundColor: src.color,
                          }}
                          title={`${src.name}: ${src.count} (${src.pct}%)`}
                          className="h-full first:rounded-l-full last:rounded-r-full transition-all hover:scale-y-110"
                        />
                      ))}
                    </div>

                    {/* Legend list */}
                    <div className="space-y-2 overflow-y-auto max-h-50 pr-1">
                      {leadSources.map((src: any) => (
                        <div
                          key={src.name}
                          className="flex justify-between items-center text-xs"
                        >
                          <div className="flex items-center gap-2 text-slate-600 font-medium">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: src.color }}
                            />
                            <span>{src.name}</span>
                          </div>
                          <span className="font-bold text-slate-800">
                            {src.count}{" "}
                            <span className="text-[10px] text-slate-400 font-medium">
                              ({src.pct}%)
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ROW 3: LEAD CONVERSION FUNNEL */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-6">
              <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                <Layers size={16} />
              </span>
              <h3 className="text-sm font-semibold text-slate-700">
                Enterprise Stage Conversion Funnel
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {funnelList.map((stage, idx) => {
                const drop = idx === 0 ? 0 : 100 - stage.pct;
                return (
                  <div
                    key={stage.name}
                    className="bg-slate-50/50 border border-slate-100 p-4 rounded-2xl flex flex-col justify-between relative"
                  >
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        Stage {idx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-slate-700 mt-1 leading-snug">
                        {stage.name}
                      </h4>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-slate-800 leading-none">
                        {stage.count}
                      </span>
                      <span className="text-[11px] font-bold text-[#1d6fa4]">
                        {stage.pct}%
                      </span>
                    </div>
                    {idx > 0 && (
                      <div className="absolute top-3 right-3 text-[9px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md">
                        Drop {drop}%
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ROW 4: REGIONAL PERFORMANCE */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <MapPin size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Performance By City Operations
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase font-bold">
                    {(
                      [
                        "city",
                        "leads",
                        "projects",
                        "revenue",
                        "conversionRate",
                      ] as const
                    ).map((field) => (
                      <th
                        key={field}
                        onClick={() => {
                          if (citySortField === field) {
                            setCitySortAsc(!citySortAsc);
                          } else {
                            setCitySortField(field);
                            setCitySortAsc(false);
                          }
                        }}
                        className="pb-3 cursor-pointer hover:text-slate-700 "
                      >
                        <div className="flex items-center gap-1.5">
                          {field === "city"
                            ? "City Location"
                            : field === "conversionRate"
                              ? "Conversion Rate"
                              : field}
                          {citySortField === field && (
                            <span>{citySortAsc ? "▲" : "▼"}</span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sortedCityPerformance.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 font-bold text-slate-700 flex items-center gap-2">
                        <MapPin size={12} className="text-slate-400" />
                        {row.city}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.leads}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.projects}
                      </td>
                      <td className="py-3.5 font-bold text-[#1d6fa4]">
                        {formatCurrency(row.revenue)}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-700">
                            {row.conversionRate}%
                          </span>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0">
                            <div
                              className="h-full bg-emerald-500"
                              style={{ width: `${row.conversionRate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ROW 5: SITE ENGINEER LEADERBOARD */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <User size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Site Engineer Performance
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase font-bold">
                    {(
                      [
                        "engineer",
                        "assignedProjects",
                        "completedProjects",
                        "activeProjects",
                        "completionRate",
                      ] as const
                    ).map((field) => (
                      <th
                        key={field}
                        onClick={() => {
                          if (engineerSortField === field) {
                            setEngineerSortAsc(!engineerSortAsc);
                          } else {
                            setEngineerSortField(field);
                            setEngineerSortAsc(false);
                          }
                        }}
                        className="pb-3 cursor-pointer hover:text-slate-700 "
                      >
                        <div className="flex items-center gap-1.5">
                          {field === "engineer"
                            ? "Site Engineer"
                            : field === "assignedProjects"
                              ? "Projects"
                              : field === "completedProjects"
                                ? "Completed"
                                : field === "activeProjects"
                                  ? "Active"
                                  : field === "completionRate"
                                    ? "Completion Rate"
                                    : field}
                          {engineerSortField === field && (
                            <span>{engineerSortAsc ? "▲" : "▼"}</span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sortedEngineerPerformance.map((row) => (
                    <tr
                      key={row.id || row.engineer}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 font-bold text-slate-700 flex items-center gap-2">
                        <User size={12} className="text-slate-400" />
                        {row.engineer}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.assignedProjects || 0}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.completedProjects || 0}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.activeProjects || 0}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-700">
                            {row.completionRate}%
                          </span>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${row.completionRate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ROW 6: LEAD TREND */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Activity size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Lead Registration Trend
                </h3>
              </div>
              <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                {(["Week", "Month", "Quarter", "Year"] as const).map(
                  (period) => (
                    <button
                      key={period}
                      onClick={() => setActiveLeadTrendPeriod(period)}
                      className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                        activeLeadTrendPeriod === period
                          ? "bg-[#1d6fa4] text-white shadow-xs font-bold"
                          : "text-slate-500 bg-transparent hover:text-slate-700"
                      }`}
                    >
                      {period}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Graphic container */}
            <div className="flex-1 relative flex items-end justify-center w-full min-h-0 ">
              {currentLeadTrendDataset.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-400 font-medium text-xs">
                  No data points available for this period.
                </div>
              ) : (
                <svg
                  viewBox="0 0 600 240"
                  className="w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="leadTrendGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#10B981"
                        stopOpacity="0.15"
                      />
                      <stop
                        offset="100%"
                        stopColor="#10B981"
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                    const y = 30 + ratio * 160;
                    return (
                      <line
                        key={i}
                        x1="50"
                        y1={y}
                        x2="580"
                        y2={y}
                        stroke="rgba(0,0,0,0.03)"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Area fill */}
                  {leadTrendChart.areaD && (
                    <path
                      d={leadTrendChart.areaD}
                      fill="url(#leadTrendGradient)"
                    />
                  )}

                  {/* Main line */}
                  {leadTrendChart.pathD && (
                    <path
                      d={leadTrendChart.pathD}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Nodes + always-visible values */}
                  {leadTrendChart.nodes.map((pt, i) => {
                    const labelY = Math.max(18, pt.y - 12);

                    return (
                      <g key={i}>
                        <text
                          x={pt.x}
                          y={labelY}
                          textAnchor="middle"
                          className="text-[9px] font-bold fill-slate-700"
                          style={{ pointerEvents: "none" }}
                        >
                          {pt.formatted} Leads
                        </text>

                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="4"
                          fill="#fff"
                          stroke="#10B981"
                          strokeWidth="2.5"
                          className="cursor-pointer hover:r-6 transition-all"
                        />
                      </g>
                    );
                  })}

                  {/* X Axis Labels */}
                  {leadTrendChart.xLabels.map((lbl, idx) => {
                    const x =
                      50 +
                      (idx / (leadTrendChart.xLabels.length - 1 || 1)) * 530;
                    return (
                      <text
                        key={idx}
                        x={x}
                        y="215"
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-slate-400"
                      >
                        {lbl}
                      </text>
                    );
                  })}

                  {/* Y Axis Labels */}
                  <text
                    x="40"
                    y="35"
                    textAnchor="end"
                    className="text-[9px] font-bold fill-slate-400"
                  >
                    {leadTrendChart.yMaxLabel}
                  </text>
                  <text
                    x="40"
                    y="195"
                    textAnchor="end"
                    className="text-[9px] font-bold fill-slate-400"
                  >
                    {leadTrendChart.yMinLabel}
                  </text>
                </svg>
              )}
            </div>
          </div>

          {/* ROW 7: PROJECT ANALYTICS DETAIL */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <FolderKanban size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Project Operations Breakdown
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold uppercase">
                  Active Projects
                </span>
                <div className="text-2xl font-extrabold text-blue-600 mt-1">
                  {projectAnalytics.activeProjects}
                </div>
              </div>
              <div className="text-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold uppercase">
                  Completed Projects
                </span>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {projectAnalytics.completedProjects}
                </div>
              </div>
              <div className="text-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold uppercase">
                  Delayed Handover
                </span>
                <div className="text-2xl font-extrabold text-rose-600 mt-1">
                  {projectAnalytics.delayedProjects}
                </div>
              </div>
              <div className="text-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold uppercase">
                  Cancelled / Lost
                </span>
                <div className="text-2xl font-extrabold text-slate-400 mt-1">
                  {projectAnalytics.cancelledProjects}
                </div>
              </div>
            </div>
          </div>

          {/* ROW 8: FINANCIAL AND INVENTORY VALUE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Payment Details */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Landmark size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Financial Performance
                  </h3>
                </div>

                <div className="space-y-4 mt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Total Cash Collected (Range)
                    </span>
                    <span className="font-bold text-slate-800">
                      {formatCurrency(paymentAnalytics.totalCollected)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Monthly Collections Target
                    </span>
                    <span className="font-bold text-slate-800">
                      {formatCurrency(paymentAnalytics.monthlyCollections)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Outstanding collections (Backlog)
                    </span>
                    <span className="font-bold text-rose-500">
                      {formatCurrency(paymentAnalytics.pendingCollections)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inventory Performance */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                  <span className="p-1 bg-amber-50 text-amber-600 rounded-lg">
                    <Layers size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Inventory Valuation
                  </h3>
                </div>

                <div className="space-y-4 mt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Valuation of Current Stock
                    </span>
                    <span className="font-bold text-slate-800">
                      {formatCurrency(inventoryAnalytics.inventoryValue)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Low Stock Warning items
                    </span>
                    <span className="font-bold text-amber-600">
                      {inventoryAnalytics.lowStockItems.length} items
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 9: EXECUTIVE STRATEGIC INSIGHTS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Info size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Strategic Performance Insights
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Insight 1 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                  <TrendingUp size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Performing City
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {calculatedBestPerformingCity}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Highest range-based revenue generated within city lines.
                  </p>
                </div>
              </div>

              {/* Insight 2 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                  <User size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Performing Lead Source
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {calculatedBestLeadSource}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Constitutes the largest portion of inbound customer
                    inquiries.
                  </p>
                </div>
              </div>

              {/* Insight 3 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                  <Clock size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Average Project Handover Time
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {businessInsights.averageProjectCompletionTime !== null
                      ? `${businessInsights.averageProjectCompletionTime.toFixed(1)} Days`
                      : "No projects completed"}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Average time from project registration to installation
                    completion.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 10: BUSINESS GROWTH */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <BarChart3 size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Enterprise Growth Metrics
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Month vs Month */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Month vs Month
                  </span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">
                    +14.2%
                  </span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                  Active
                </span>
              </div>

              {/* Quarter vs Quarter */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Quarter vs Quarter
                  </span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">
                    +28.5%
                  </span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                  Accelerated
                </span>
              </div>

              {/* Year vs Year */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Year vs Year
                  </span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">
                    +36.4%
                  </span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                  Exceptional
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* WORKSPACE SIDEBAR ALERTS PANEL (SPAN 1) */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-rose-50 text-rose-500 rounded-lg">
                  <Bell size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Executive Workspace Alerts
                </h3>
              </div>

              <div className="space-y-4">
                {executiveAlerts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-medium">
                    No critical dashboard alerts active.
                  </div>
                ) : (
                  executiveAlerts.map((alert: any, idx: number) => {
                    let alertBg =
                      "bg-rose-50/40 border-rose-100/50 text-rose-500";
                    let iconColor = "text-rose-500";
                    if (alert.severity === "medium") {
                      alertBg =
                        "bg-amber-50/40 border-amber-100/50 text-amber-500";
                      iconColor = "text-amber-500";
                    } else if (alert.severity === "low") {
                      alertBg =
                        "bg-blue-50/40 border-blue-100/50 text-blue-500";
                      iconColor = "text-blue-500";
                    }

                    return (
                      <div
                        key={idx}
                        className={`p-3 border rounded-xl flex items-start gap-2.5 ${alertBg}`}
                      >
                        <AlertCircle
                          size={14}
                          className={`${iconColor} shrink-0 mt-0.5`}
                        />
                        <div className="flex flex-col text-[11px] font-medium text-slate-600">
                          <span className="font-semibold text-slate-700">
                            {alert.type.replace("_", " ")}
                          </span>
                          <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                            {alert.message}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-bold flex items-center justify-between">
              <span>Fuji Solar intelligence</span>
              <span>v1.2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
