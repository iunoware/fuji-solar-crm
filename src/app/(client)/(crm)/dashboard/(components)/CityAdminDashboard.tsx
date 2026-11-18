/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import {
  Clock,
  // Calendar,
  CheckCircle2,
  MapPin,
  UserPlus,
  Activity,
  Landmark,
  FileText,
  FolderKanban,
  TrendingUp,
  // TrendingDown,
  Layers,
  // Settings,
  // AlertCircle,
  User,
  Percent,
  PieChart,
  // BarChart3,
  Bell,
  Download,
  RefreshCw,
  Info,
} from "lucide-react";

interface CityAdminDashboardProps {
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

export default function CityAdminDashboard({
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
}: CityAdminDashboardProps) {
  const [activeRevenueMetric, setActiveRevenueMetric] = useState<
    "Revenue" | "Collections" | "Installations"
  >("Revenue");
  const [activeLeadTrendPeriod, setActiveLeadTrendPeriod] = useState<
    "Week" | "Month" | "Quarter" | "Year"
  >("Month");

  // Sorting state for Area performance
  const [areaSortField, setAreaSortField] = useState<
    "area" | "leads" | "projects" | "revenue" | "conversion"
  >("revenue");
  const [areaSortAsc, setAreaSortAsc] = useState<boolean>(false);

  // Sorting state for Engineer Performance
  const [engineerSortField, setEngineerSortField] = useState<
    "name" | "projects" | "completed" | "active" | "rate" | "time"
  >("rate");
  const [engineerSortAsc, setEngineerSortAsc] = useState<boolean>(false);

  // Formatters
  const formatCurrency = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString("en-IN")}`;
  };

  const {
    profile = {},
    cityName = "My City",
    kpis = {
      totalRevenue: 0,
      totalLeads: 0,
      activeProjectsCount: 0,
      conversionRate: 0,
      completedInstallations: 0,
      pendingCollections: 0,
    },
    leadSources = [],
    funnelStages = [],
    areaPerformance = [],
    engineerPerformance = [],
    cityInsights = {
      bestArea: "N/A",
      bestSource: "N/A",
      bestEngineer: "N/A",
      lifecycleAvg: "N/A",
    },
    revenueAnalytics = {
      Revenue: [],
      Collections: [],
      Installations: [],
    },
    leadTrend = {
      Week: [],
      Month: [],
      Quarter: [],
      Year: [],
    },
    allTasks = [],
  } = data;

  // Sorting areaPerformance
  const sortedAreaPerformance = [...areaPerformance].sort((a, b) => {
    const field = areaSortField;
    const factor = areaSortAsc ? 1 : -1;
    if (field === "area") return a.area.localeCompare(b.area) * factor;
    return (a[field] - b[field]) * factor;
  });

  // Sorting engineerPerformance
  const sortedEngineerPerformance = [...engineerPerformance].sort((a, b) => {
    const field = engineerSortField;
    const factor = engineerSortAsc ? 1 : -1;
    if (field === "name") return a.name.localeCompare(b.name) * factor;
    return (a[field] - b[field]) * factor;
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

  const calculatedBestArea =
    areaPerformance.length > 0
      ? [...areaPerformance].sort(
          (a, b) => Number(b.projects || 0) - Number(a.projects || 0),
        )[0]?.area || "N/A"
      : "N/A";

  const calculatedBestSource =
    leadSources.length > 0
      ? [...leadSources].sort(
          (a, b) => Number(b.count || 0) - Number(a.count || 0),
        )[0]?.name || "N/A"
      : "N/A";

  const calculatedBestEngineer =
    engineerPerformance.length > 0
      ? [...engineerPerformance].sort(
          (a, b) => Number(b.rate || 0) - Number(a.rate || 0),
        )[0]?.name || "N/A"
      : "N/A";

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-gray-800 p-6 pb-24  animate-in fade-in duration-200">
      {/* HEADER */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2 leading-none">
            {cityName} Operations Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-2">
            Region level lead conversion, installations, and performance
            parameters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 text-xs font-bold text-slate-700 shadow-2xs">
            {(
              ["Today", "Week", "Month", "Quarter", "Year", "Custom"] as const
            ).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all border-none text-[10px] ${
                  dateRange === range
                    ? "bg-[#1d6fa4] text-white shadow-xs font-bold"
                    : "text-slate-500 bg-transparent hover:text-slate-700"
                }`}
              >
                {range}
              </button>
            ))}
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

          {/* <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl px-4 py-2.5 text-[11px] font-bold text-slate-700 shadow-3xs cursor-pointer"
          >
            <Download size={13} className="text-slate-400" />
            Print Report
          </button> */}

          <button
            onClick={onRefresh}
            disabled={isFetching}
            className="flex items-center gap-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl px-4 py-2.5 text-[11px] font-bold shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={isFetching ? "animate-spin" : "animate-spin-slow"}
            />
            {isFetching ? "Loading..." : "Refresh"}
          </button>
        </div>
      </header>

      {/* DETAILED LAYOUT GRID WITH ALERT SIDEBAR */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* MAIN PANEL CONTENT (SPAN 3) */}
        <div className="xl:col-span-3 space-y-6">
          {/* ROW 1: EXECUTIVE KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* CARD 1: Revenue Generated */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Revenue Generated
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4]">
                  <Landmark size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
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
                <div className="text-2xl font-bold text-slate-900 leading-none">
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

            {/* CARD 3: Active Projects */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Active Projects
                </span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <FolderKanban size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.activeProjectsCount}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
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
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.conversionRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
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
                <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                  <CheckCircle2 size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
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
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-sky-500 to-blue-500" />
            </div>

            {/* CARD 6: Outstanding Collections */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Outstanding Collections
                </span>
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <FileText size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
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

          {/* ROW 2: REVENUE ANALYTICS & LEAD SOURCES DONUT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Analytics Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Activity size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Revenue Analytics
                  </h3>
                </div>
                <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                  {(["Revenue", "Collections", "Installations"] as const).map(
                    (metric) => (
                      <button
                        key={metric}
                        onClick={() => setActiveRevenueMetric(metric)}
                        className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                          activeRevenueMetric === metric
                            ? "bg-[#1d6fa4] text-white shadow-xs font-bold"
                            : "text-slate-500 bg-transparent hover:text-slate-700"
                        }`}
                      >
                        {metric}
                      </button>
                    ),
                  )}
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

                    {/* Nodes */}
                    {/* {revenueChart.nodes.map((pt, i) => (
                      <g key={i} className="group/node">
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="4"
                          fill="#fff"
                          stroke="#1d6fa4"
                          strokeWidth="2.5"
                          className="cursor-pointer hover:r-6 transition-all"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 12}
                          textAnchor="middle"
                          className="text-[9px] font-bold fill-slate-700 opacity-0 group-hover/node:opacity-100 transition-opacity bg-white px-1 py-0.5 rounded shadow-2xs border border-slate-100"
                        >
                          {pt.formatted}
                        </text>
                      </g>
                    ))} */}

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
                  Lead Sources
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
                Stage Conversion Funnel
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {funnelStages.map((stage: any, idx: number) => (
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
                    <span className="text-2xl font-bold text-slate-800 leading-none">
                      {stage.count}
                    </span>
                    <span className="text-[11px] font-bold text-[#1d6fa4]">
                      {stage.pct}%
                    </span>
                  </div>
                  {idx > 0 && (
                    <div className="absolute top-3 right-3 text-[9px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md">
                      Drop {stage.drop}%
                    </div>
                  )}
                </div>
              ))}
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
                  Area-wise Locality Performance
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase font-bold">
                    {(
                      [
                        "area",
                        "leads",
                        "projects",
                        "revenue",
                        "conversion",
                      ] as const
                    ).map((field) => (
                      <th
                        key={field}
                        onClick={() => {
                          if (areaSortField === field) {
                            setAreaSortAsc(!areaSortAsc);
                          } else {
                            setAreaSortField(field);
                            setAreaSortAsc(false);
                          }
                        }}
                        className="pb-3 cursor-pointer hover:text-slate-700 "
                      >
                        <div className="flex items-center gap-1.5">
                          {field === "area"
                            ? "Locality"
                            : field === "conversion"
                              ? "Conversion Rate"
                              : field}
                          {areaSortField === field && (
                            <span>{areaSortAsc ? "▲" : "▼"}</span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sortedAreaPerformance.map((row) => (
                    <tr
                      key={row.area}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 font-bold text-slate-700 flex items-center gap-2">
                        <MapPin size={12} className="text-slate-400" />
                        {row.area}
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
                            {row.conversion}%
                          </span>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0">
                            <div
                              className="h-full bg-emerald-500"
                              style={{ width: `${row.conversion}%` }}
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
                  Site Engineer Assignment Status
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase font-bold">
                    {(
                      [
                        "name",
                        "projects",
                        "completed",
                        "active",
                        "rate",
                        "time",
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
                          {field === "name"
                            ? "Site Engineer"
                            : field === "rate"
                              ? "Completion Rate"
                              : field === "time"
                                ? "Avg Handover"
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
                      key={row.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 font-bold text-slate-700 flex items-center gap-2">
                        <User size={12} className="text-slate-400" />
                        {row.name}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.projects}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.completed}
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.active}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-700">
                            {row.rate}%
                          </span>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${row.rate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 font-bold text-slate-700">
                        {row.time} Days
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

                  {/* Nodes */}
                  {/* {leadTrendChart.nodes.map((pt, i) => (
                    <g key={i} className="group/node">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#fff"
                        stroke="#10B981"
                        strokeWidth="2.5"
                        className="cursor-pointer hover:r-6 transition-all"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 12}
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-slate-700 opacity-0 group-hover/node:opacity-100 transition-opacity bg-white px-1 py-0.5 rounded shadow-2xs border border-slate-100"
                      >
                        {pt.formatted} Leads
                      </text>
                    </g>
                  ))} */}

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

          {/* ROW 7: REGIONAL PERFORMANCE INSIGHTS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Info size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Locality Strategic Performance Insights
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                  <TrendingUp size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Performing Locality
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {/* {cityInsights.bestArea} */}
                    {calculatedBestArea}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Highest volume of solar projects commissioned.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                  <PieChart size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Performing Lead Channel
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {/* {cityInsights.bestSource} */}
                    {calculatedBestSource}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Generated the most converted project inquiries.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                  <User size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Performing Engineer
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {/* {cityInsights.bestEngineer} */}
                    {calculatedBestEngineer}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Highest range-based project sign-off rate.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 mt-0.5">
                  <Clock size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                    Lifecycle Average
                  </span>
                  <span className="text-sm font-bold text-slate-800 mt-1">
                    {cityInsights.lifecycleAvg}
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">
                    Average duration from site registration to handover.
                  </p>
                </div>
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
                  Reminders & Tasks
                </h3>
              </div>

              <div className="space-y-4 max-h-125 overflow-y-auto pr-1">
                {allTasks.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-medium">
                    No active tasks or reminders.
                  </div>
                ) : (
                  allTasks.slice(0, 10).map((task: any) => {
                    let priorityBg =
                      "bg-slate-50 text-slate-600 border-slate-200/50";
                    if (task.priority === "HIGH") {
                      priorityBg =
                        "bg-rose-50 text-rose-600 border-rose-200/50";
                    } else if (task.priority === "MEDIUM") {
                      priorityBg =
                        "bg-amber-50 text-amber-600 border-amber-200/50";
                    }

                    return (
                      <div
                        key={task.id}
                        className="p-3 bg-slate-50/30 border border-slate-100 rounded-xl flex flex-col gap-1.5"
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className={`text-[8px] font-bold px-1.5 py-0.5 border rounded-md uppercase ${priorityBg}`}
                          >
                            {task.priority || "NORMAL"}
                          </span>
                          <span className="text-[8px] text-slate-400 font-bold">
                            {new Date(task.reminderDate).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-[11px] font-bold text-slate-700 leading-tight">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-[10px] text-slate-500 leading-snug">
                            {task.description}
                          </p>
                        )}
                        <div className="text-[9px] text-[#1d6fa4] font-semibold mt-1">
                          {task.projectCode
                            ? `Proj: ${task.projectCode}`
                            : `Cust: ${task.customerName}`}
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
