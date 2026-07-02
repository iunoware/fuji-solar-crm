"use client";

import React, { useState } from "react";
import {
  Clock,
  Calendar,
  CheckCircle2,
  Activity,
  FolderKanban,
  TrendingUp,
  TrendingDown,
  Layers,
  Settings,
  AlertCircle,
  User,
  Percent,
  PieChart,
  BarChart3,
  Bell,
  Download,
  RefreshCw,
  Info,
  Wrench,
  ClipboardList,
} from "lucide-react";

interface SiteEngineerDashboardProps {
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

export default function SiteEngineerDashboard({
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
}: SiteEngineerDashboardProps) {
  const [activeChartMetric, setActiveChartMetric] = useState<
    "Completed" | "Visits" | "Installations" | "Tasks"
  >("Completed");

  const {
    profile = {},
    kpis = {
      totalAssigned: 0,
      completedCount: 0,
      activeInstallations: 0,
      totalSiteVisits: 0,
      pendingTasksCount: 0,
      completionRate: 0,
    },
    projectStatusBreakdown = [],
    workload = {
      currentActive: 0,
      maxCapacity: 8,
      capacityUsedPct: 0,
      available: 8,
      overdue: 0,
    },
    cityInsights = {
      fastestCompletion: "N/A",
    },
    performanceTrend = {
      Completed: [],
      Visits: [],
      Installations: [],
      Tasks: [],
    },
    allTasks = [],
  } = data;

  // Dynamic SVG Chart Path Generator
  const generateSvgChartElements = (
    points: Array<{ label: string; value: number }>,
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
      return { x, y, label: pt.label, formatted: pt.value.toLocaleString() };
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
      yMaxLabel: maxVal.toLocaleString(),
      yMinLabel: minVal.toLocaleString(),
    };
  };

  // Build current performance trend SVG path
  const currentDataset = performanceTrend[activeChartMetric] || [];
  const chartElements = generateSvgChartElements(currentDataset);

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-gray-800 p-6 pb-24 select-none animate-in fade-in duration-200">
      {/* HEADER */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 tracking-tight leading-none">
            Performance Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-2">
            Track your work progress, productivity, and project performance.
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
                    ? "bg-white text-[#1d6fa4] shadow-xs font-bold"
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
          {/* ROW 1: PERSONAL KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* CARD 1: Total Assigned */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Assigned Projects
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4]">
                  <FolderKanban size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.totalAssigned}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    active assignments
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 to-indigo-500" />
            </div>

            {/* CARD 2: Completed Projects */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Completed Projects
                </span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <CheckCircle2 size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.completedCount}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    signed-off range
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-indigo-500 to-purple-500" />
            </div>

            {/* CARD 3: Completed Site Visits */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Completed Site Visits
                </span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <ClipboardList size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.totalSiteVisits}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    surveys checked range
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-amber-500 to-orange-500" />
            </div>

            {/* CARD 4: Pending Action Items */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Pending Action Items
                </span>
                <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                  <Clock size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.pendingTasksCount}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-[#1d6fa4]" />
                  <span className="text-[#1d6fa4]">Backlog</span>
                  <span className="text-slate-500 font-normal">
                    reminders left
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-teal-500 to-emerald-500" />
            </div>

            {/* CARD 5: Completion Rate */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Completion Rate
                </span>
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <Percent size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {kpis.completionRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">Live</span>
                  <span className="text-slate-500 font-normal">
                    signed-off rate
                  </span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-rose-500 to-red-500" />
            </div>
          </div>

          {/* ROW 2: MONTHLY PERFORMANCE & STATUS DONUT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Monthly Performance Area Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Activity size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Monthly Performance
                  </h3>
                </div>
                <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                  {(
                    ["Completed", "Visits", "Installations", "Tasks"] as const
                  ).map((metric) => (
                    <button
                      key={metric}
                      onClick={() => setActiveChartMetric(metric)}
                      className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                        activeChartMetric === metric
                          ? "bg-[#1d6fa4] text-white shadow-xs font-bold"
                          : "text-slate-500 bg-transparent hover:text-slate-700"
                      }`}
                    >
                      {metric === "Completed"
                        ? "Projects Completed"
                        : metric === "Visits"
                          ? "Site Visits"
                          : metric === "Tasks"
                            ? "Tasks Completed"
                            : metric}
                    </button>
                  ))}
                </div>
              </div>

              {/* Graphic container */}
              <div className="flex-1 relative flex items-end justify-center w-full min-h-0 select-none">
                {currentDataset.length === 0 ? (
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
                        id="performanceGradient"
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
                    {chartElements.areaD && (
                      <path
                        d={chartElements.areaD}
                        fill="url(#performanceGradient)"
                      />
                    )}

                    {/* Main line */}
                    {chartElements.pathD && (
                      <path
                        d={chartElements.pathD}
                        fill="none"
                        stroke="#1d6fa4"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Nodes */}
                    {/* {chartElements.nodes.map((pt, i) => (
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
                    {chartElements.nodes.map((pt, i) => {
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
                    {chartElements.xLabels.map((lbl, idx) => {
                      const x =
                        50 +
                        (idx / (chartElements.xLabels.length - 1 || 1)) * 530;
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
                      {chartElements.yMaxLabel}
                    </text>
                    <text
                      x="40"
                      y="195"
                      textAnchor="end"
                      className="text-[9px] font-bold fill-slate-400"
                    >
                      {chartElements.yMinLabel}
                    </text>
                  </svg>
                )}
              </div>
            </div>

            {/* Project Status Distribution Donut */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-95">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <PieChart size={16} />
                </span>
                <h3 className="text-sm font-semibold text-slate-700">
                  Project Status
                </h3>
              </div>

              <div className="flex-1 flex flex-col justify-between">
                {projectStatusBreakdown.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 font-medium text-xs">
                    No status metrics.
                  </div>
                ) : (
                  <>
                    {/* Horizontal Segment Bar Stack */}
                    <div className="w-full flex h-5 rounded-full overflow-hidden mb-5">
                      {projectStatusBreakdown.map((src: any) => (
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

                    <div className="space-y-2 overflow-y-auto max-h-50 pr-1">
                      {projectStatusBreakdown.map((src: any) => (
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

          {/* ROW 3: WORKLOAD CAPACITY & DAILY OUTPUT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Workload */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Wrench size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Workload Capacity
                  </h3>
                </div>

                <div className="space-y-4 mt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Current Active Projects
                    </span>
                    <span className="font-bold text-slate-800">
                      {workload.currentActive} Projects
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Max Threshold Allocation Limit
                    </span>
                    <span className="font-bold text-slate-800">
                      {workload.maxCapacity} Projects
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Available Allocation Capacity
                    </span>
                    <span className="font-bold text-emerald-500">
                      {workload.available} Projects
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-[#1d6fa4]"
                      style={{ width: `${workload.capacityUsedPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Insights */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                  <span className="p-1 bg-amber-50 text-amber-600 rounded-lg">
                    <Info size={16} />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-700">
                    Personal Insights
                  </h3>
                </div>

                <div className="space-y-4 mt-2">
                  <div className="flex justify-between items-start text-xs gap-3">
                    <span className="text-slate-500 font-medium whitespace-nowrap">
                      Fastest Completed Project
                    </span>
                    <span className="font-bold text-slate-800 text-right">
                      {cityInsights.fastestCompletion}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Safety Metric Compliance
                    </span>
                    <span className="font-bold text-blue-600">100%</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      Customer Feedback Score
                    </span>
                    <span className="font-bold text-emerald-600">
                      4.8 / 5.0
                    </span>
                  </div>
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
