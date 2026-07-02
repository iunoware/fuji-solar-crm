/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/purity */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useMemo, useState } from "react";
import {
  Calendar,
  AlertTriangle,
  UserCheck,
  Clock,
  MapPin,
  BarChart3,
  PieChart,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import { ProjectItem } from "../page";
import { isDateInPeriod, getPeriodRange } from "@/lib/payments-date-utils";

interface BottomAnalyticsProps {
  projects: ProjectItem[];
  engineers: Array<{ id: string; name: string }>;
}

const getProjectStageKey = (project: ProjectItem): string => {
  const stage = project.customer.currentStage;
  if (project.status === "COMPLETED") return "SERVICE_MAINTENANCE";
  return stage;
};

// const STAGES_LIST = [
//   { key: "QUOTATION_APPROVED", label: "Approved", color: "#a855f7" },
//   { key: "INVOICE_ISSUED", label: "Invoiced", color: "#6366f1" },
//   { key: "PAYMENT_RECEIVED", label: "Paid", color: "#0ea5e9" },
//   { key: "INSTALLATION_SCHEDULED", label: "Scheduled", color: "#06b6d4" },
//   { key: "INSTALLATION_STARTED", label: "Installing", color: "#f59e0b" },
//   { key: "INSTALLATION_COMPLETED", label: "Installed", color: "#10b981" },
//   { key: "MATERIAL_RECONCILIATION", label: "Reconciled", color: "#0d9488" },
//   { key: "NET_METERING", label: "Net Metering", color: "#3b82f6" },
//   { key: "SERVICE_MAINTENANCE", label: "Handover", color: "#64748b" },
// ];

const STAGES_LIST = [
  { key: "QUOTATION_APPROVED", label: "Approved", color: "#a855f7" },
  { key: "INVOICE_GENERATED", label: "Invoiced", color: "#6366f1" },
  { key: "PAYMENT_RECEIVED", label: "Paid", color: "#0ea5e9" },
  { key: "INSTALLATION_IN_PROGRESS", label: "Installing", color: "#f59e0b" },
  { key: "INSTALLATION_COMPLETED", label: "Installed", color: "#10b981" },
  { key: "RECONCILIATION_PENDING", label: "Reconciled", color: "#0d9488" },
  { key: "SERVICE_MAINTENANCE", label: "Handover", color: "#2563eb" },
];

function ChartPeriodSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-7.5 rounded-lg border border-gray-200 bg-white px-2.5 pr-6 text-[10px] font-bold text-gray-500 outline-none focus:border-[#1d6fa4] transition-all cursor-pointer appearance-none hover:border-gray-300 shadow-xs"
      style={{
        backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' strokeWidth='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
        backgroundSize: "10px",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 6px center",
      }}
    >
      {/* <option value="All">All</option> */}
      <option value="Today">Today</option>
      <option value="This Month">This Month</option>
      <option value="Last Month">Last Month</option>
      <option value="This Year">This Year</option>
    </select>
  );
}

export default function ProjectsBottomAnalytics({
  projects,
  engineers,
}: BottomAnalyticsProps) {
  // Local period states for charts
  const [capacityPeriod, setCapacityPeriod] = useState("This Month");
  const [stagePeriod, setStagePeriod] = useState("This Month");

  // 1. Helper to detect delayed project
  const getDelayDays = (p: ProjectItem) => {
    if (p.status !== "ACTIVE" && p.status !== "ON_HOLD") return 0;
    if (p.customer.currentStage === "SERVICE_MAINTENANCE") return 0;
    const lastUpdate = new Date(p.updatedAt || p.createdAt).getTime();
    const diffDays = Math.floor(
      (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24),
    );
    return diffDays;
  };

  const delayedList = useMemo(() => {
    return projects
      .filter((p) => getDelayDays(p) > 14)
      .map((p) => ({
        project: p,
        delayDays: getDelayDays(p),
      }))
      .sort((a, b) => b.delayDays - a.delayDays)
      .slice(0, 4);
  }, [projects]);

  // 2. Filter Upcoming Installations
  const upcomingInstallations = useMemo(() => {
    const installs: Array<{
      id: string;
      date: string;
      project: ProjectItem;
      remarks?: string | null;
    }> = [];

    projects.forEach((p) => {
      p.installations?.forEach((inst) => {
        if (inst.status === "SCHEDULED") {
          installs.push({
            id: inst.id,
            date: inst.installationDate,
            project: p,
            remarks: inst.remarks,
          });
        }
      });
    });

    return installs
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 4);
  }, [projects]);

  // 3. Compute Engineer Workload
  const workloadData = useMemo(() => {
    const activeProjectCounts: Record<string, number> = {};
    engineers.forEach((e) => {
      activeProjectCounts[e.id] = 0;
    });

    projects.forEach((p) => {
      if (
        p.assignedEngineerId &&
        (p.status === "ACTIVE" || p.status === "ON_HOLD")
      ) {
        if (activeProjectCounts[p.assignedEngineerId] !== undefined) {
          activeProjectCounts[p.assignedEngineerId]++;
        } else {
          activeProjectCounts[p.assignedEngineerId] = 1;
        }
      }
    });

    return engineers.map((eng) => {
      const activeCount = activeProjectCounts[eng.id] || 0;
      // Assume max workload cap of 5 projects for load indicator
      const loadPercentage = Math.min(100, (activeCount / 5) * 100);
      return {
        id: eng.id,
        name: eng.name,
        activeCount,
        loadPercentage,
      };
    });
  }, [projects, engineers]);

  // 4. Calculate Stage Distribution
  const stageStats = useMemo(() => {
    const filtered = projects.filter((p) =>
      isDateInPeriod(new Date(p.createdAt), stagePeriod),
    );

    const counts: Record<string, number> = {};
    STAGES_LIST.forEach((s) => (counts[s.key] = 0));

    filtered.forEach((p) => {
      const key = getProjectStageKey(p);
      if (counts[key] !== undefined) counts[key]++;
    });

    const total = filtered.length || 1;
    return STAGES_LIST.map((stage) => {
      const count = counts[stage.key] || 0;
      const pct = (count / total) * 100;
      return {
        ...stage,
        count,
        pct,
      };
    });
  }, [projects, stagePeriod]);

  // Donut Circle Stroke Math
  const donutCircles = useMemo(() => {
    let currentOffset = 0;
    return stageStats.map((item) => {
      const strokeDash = `${item.pct} ${100 - item.pct}`;
      const strokeOffset = 100 - currentOffset + 25; // Align rotation starting at 12 o'clock
      currentOffset += item.pct;
      return {
        ...item,
        strokeDash,
        strokeOffset,
      };
    });
  }, [stageStats]);

  // 5. Calculate Solar Capacity (kW) Trend Data
  const trendData = useMemo(() => {
    const { from, to } = getPeriodRange(capacityPeriod);
    const rangeMs = to.getTime() - from.getTime();
    const rangeDays = rangeMs / (24 * 60 * 60 * 1000);

    const filtered = projects.filter((p) => {
      const date = new Date(p.createdAt);
      return date.getTime() >= from.getTime() && date.getTime() <= to.getTime();
    });

    // A. DAY VIEW: Group by days for short ranges (Today, Yesterday)
    if (capacityPeriod === "Today" || rangeDays <= 2) {
      const hoursCount = 24;
      const result: any[] = [];
      for (let i = 0; i < hoursCount; i += 4) {
        result.push({
          label: `${i}:00`,
          kw: 0,
          timestamp: from.getTime() + i * 60 * 60 * 1000,
        });
      }

      filtered.forEach((p) => {
        const pDate = new Date(p.createdAt);
        const hour = pDate.getHours();
        const bucket = Math.floor(hour / 4);
        if (bucket >= 0 && bucket < result.length) {
          result[bucket].kw += Number(p.systemKw);
        }
      });
      return result;
    }

    // B. MONTH VIEW: Group by weeks
    if (
      capacityPeriod === "This Month" ||
      capacityPeriod === "Last Month" ||
      rangeDays <= 31
    ) {
      const result = [
        { label: "W1", kw: 0, startDay: 1, endDay: 7 },
        { label: "W2", kw: 0, startDay: 8, endDay: 14 },
        { label: "W3", kw: 0, startDay: 15, endDay: 21 },
        { label: "W4", kw: 0, startDay: 22, endDay: 28 },
        { label: "W5", kw: 0, startDay: 29, endDay: 31 },
      ];

      filtered.forEach((p) => {
        const pDate = new Date(p.createdAt);
        const dayOfMonth = pDate.getDate();
        const foundWeek = result.find(
          (w) => dayOfMonth >= w.startDay && dayOfMonth <= w.endDay,
        );
        if (foundWeek) {
          foundWeek.kw += Number(p.systemKw);
        }
      });
      return result.map((w) => ({ label: w.label, kw: w.kw }));
    }

    // C. YEAR VIEW: Group by months
    const monthNames = [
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
    const result: Record<
      string,
      { label: string; kw: number; orderKey: number }
    > = {};

    let current = new Date(from.getFullYear(), from.getMonth(), 1);
    const end = new Date(to.getFullYear(), to.getMonth(), 1);

    while (current.getTime() <= end.getTime()) {
      const key = `${current.getFullYear()}-${current.getMonth()}`;
      result[key] = {
        label: `${monthNames[current.getMonth()]} ${current.getFullYear().toString().slice(-2)}`,
        kw: 0,
        orderKey: current.getTime(),
      };
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
    }

    filtered.forEach((p) => {
      const pDate = new Date(p.createdAt);
      const key = `${pDate.getFullYear()}-${pDate.getMonth()}`;
      if (result[key]) {
        result[key].kw += Number(p.systemKw);
      }
    });

    return Object.values(result).sort((a, b) => a.orderKey - b.orderKey);
  }, [projects, capacityPeriod]);

  // Coordinate Calculations for Trend SVG
  const lineChartPath = useMemo(() => {
    if (trendData.length === 0)
      return { line: "", area: "", points: [], maxVal: 0 };

    const maxVal = Math.max(...trendData.map((d) => d.kw), 10);
    const width = 450;
    const height = 90;
    const paddingLeft = 30;
    const paddingTop = 10;

    const divisor = trendData.length > 1 ? trendData.length - 1 : 1;
    const points = trendData.map((d, index) => {
      const x =
        trendData.length > 1
          ? paddingLeft + (index / divisor) * (width - paddingLeft)
          : paddingLeft + (width - paddingLeft) / 2;
      const y = paddingTop + height - (d.kw / maxVal) * height;
      return { x, y };
    });

    const linePath = points.reduce((acc, p, index) => {
      return (
        acc + `${index === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      );
    }, "");

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} L ${points[0].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} Z`
        : "";

    return { line: linePath, area: areaPath, points, maxVal };
  }, [trendData]);

  // const getStageLabel = (stage: string) => {
  //   switch (stage) {
  //     case "QUOTATION_APPROVED":
  //       return "Approved";
  //     case "INVOICE_ISSUED":
  //       return "Invoiced";
  //     case "PAYMENT_RECEIVED":
  //       return "Paid";
  //     case "INSTALLATION_STARTED":
  //       return "Installing";
  //     case "INSTALLATION_COMPLETED":
  //       return "Installed";
  //     case "MATERIAL_RECONCILIATION":
  //       return "Reconcile";
  //     case "SERVICE_MAINTENANCE":
  //       return "Handover";
  //     default:
  //       return "Initiated";
  //   }
  // };
  const getStageLabel = (stage: string) => {
    switch (stage) {
      case "QUOTATION_APPROVED":
        return "Approved";
      case "INVOICE_GENERATED":
        return "Invoiced";
      case "PAYMENT_RECEIVED":
        return "Paid";
      case "INSTALLATION_IN_PROGRESS":
        return "Installing";
      case "INSTALLATION_COMPLETED":
        return "Installed";
      case "RECONCILIATION_PENDING":
        return "Reconcile";
      case "SERVICE_MAINTENANCE":
        return "Handover";
      default:
        return "Initiated";
    }
  };

  const getCountdownLabel = (dateString: string) => {
    const diffTime = new Date(dateString).getTime() - Date.now();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    return `In ${diffDays} days`;
  };

  const activeInvoicesCount = useMemo(() => {
    return projects.filter((p) =>
      isDateInPeriod(new Date(p.createdAt), stagePeriod),
    ).length;
  }, [projects, stagePeriod]);

  return (
    <div className="flex flex-col gap-6  mt-1.5">
      {/* Top Section: Lists and Workloads */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Panel 1: Upcoming Installations */}
        {/* <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col shadow-xs hover:shadow-sm transition-all duration-200">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0">
            <Calendar size={14} className="text-[#1d6fa4]" /> Upcoming Installations
          </h3>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3 max-h-55 scrollbar-none pr-0.5">
            {upcomingInstallations.length > 0 ? (
              upcomingInstallations.map((inst) => (
                <div
                  key={inst.id}
                  className="flex justify-between items-start p-3 rounded-xl bg-gray-50/50 border border-gray-200/80 hover:bg-gray-50 hover:border-gray-300 transition-all duration-150"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-[#1d6fa4]">
                        {inst.project.projectCode}
                      </span>
                      <span className="text-[9px] bg-[#1d6fa4]/10 text-[#1d6fa4] font-extrabold px-1.5 py-0.2 rounded">
                        {Number(inst.project.systemKw)} kW
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-800 leading-tight mt-1 truncate">
                      {inst.project.customer.name}
                    </h4>
                    <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 font-medium">
                      <MapPin size={10} className="text-gray-350 shrink-0" />
                      <span className="truncate">
                        {inst.project.customer.city?.name} • Eng.{" "}
                        {inst.project.assignedEngineer?.name || "None"}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end">
                    <span className="text-[10px] font-extrabold text-gray-600 bg-white border border-gray-200 px-2 py-0.5 rounded-lg shadow-xs">
                      {new Date(inst.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                    <span className="text-[9px] font-extrabold text-blue-600 mt-1.5 uppercase tracking-wide animate-pulse">
                      {getCountdownLabel(inst.date)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 text-xs font-semibold">
                No upcoming installations scheduled.
              </div>
            )}
          </div>
        </div> */}

        {/* Panel 2: Delayed Projects */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col shadow-xs hover:shadow-sm transition-all duration-200">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0">
            <AlertTriangle size={14} className="text-rose-500" /> Delayed
            Operations
          </h3>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3 max-h-55 scrollbar-none pr-0.5">
            {delayedList.length > 0 ? (
              delayedList.map(({ project, delayDays }) => (
                <div
                  key={project.id}
                  className="flex justify-between items-start p-3 rounded-xl bg-gray-50/50 border border-gray-200/80 hover:bg-gray-50 hover:border-gray-300 transition-all duration-150"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-gray-800">
                        {project.projectCode}
                      </span>
                      <span className="text-[9px] bg-rose-50 text-rose-600 border border-rose-100 font-extrabold px-1.5 py-0.2 rounded uppercase">
                        {getStageLabel(project.customer.currentStage)}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-800 leading-tight mt-1 truncate">
                      {project.customer.name}
                    </h4>
                    <div className="text-[10px] text-gray-400 mt-1 font-semibold">
                      Assigned: {project.assignedEngineer?.name || "Unassigned"}
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end">
                    <span className="text-[10px] font-bold text-rose-650 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 flex items-center gap-0.5">
                      <Clock size={10} /> {delayDays} days
                    </span>
                    <span className="text-[9px] text-rose-450 mt-1.5 font-bold uppercase tracking-wider">
                      Stagnant
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 text-xs font-semibold">
                All active projects are on schedule. Excellent!
              </div>
            )}
          </div>
        </div>

        {/* Panel 3: Engineer Workload */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col shadow-xs hover:shadow-sm transition-all duration-200">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0">
            <UserCheck size={14} className="text-emerald-500" /> Site Engineer
            Workload
          </h3>

          <div className="flex-1 overflow-y-auto flex flex-col gap-4 max-h-55 scrollbar-none pr-0.5">
            {workloadData.length > 0 ? (
              workloadData.map((w) => {
                // Color loads dynamically
                let barColor = "bg-[#1d6fa4]";
                let loadLabel = "Standard";
                let badgeStyle =
                  "bg-blue-50 text-blue-700 border border-blue-100";
                if (w.activeCount >= 4) {
                  barColor = "bg-rose-500";
                  loadLabel = "Critical";
                  badgeStyle =
                    "bg-rose-50 text-rose-700 border border-rose-100 animate-pulse";
                } else if (w.activeCount >= 2) {
                  barColor = "bg-amber-500";
                  loadLabel = "Moderate";
                  badgeStyle =
                    "bg-amber-50 text-amber-700 border border-amber-100";
                } else if (w.activeCount === 0) {
                  barColor = "bg-gray-300";
                  loadLabel = "Available";
                  badgeStyle =
                    "bg-gray-50 text-gray-500 border border-gray-200";
                }

                return (
                  <div
                    key={w.id}
                    className="flex flex-col gap-1.5 transition-all duration-150 hover:bg-gray-50/30 p-1.5 rounded-lg"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-800">{w.name}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-gray-700">
                          {w.activeCount} active
                        </span>
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase ${badgeStyle}`}
                        >
                          {loadLabel}
                        </span>
                      </div>
                    </div>

                    {/* Load bar */}
                    <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden shadow-inner mt-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${w.loadPercentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 text-xs font-semibold">
                No active engineers to display.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Charts Panel */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col gap-4 hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                <BarChart3 size={15} />
              </span>
              <div>
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">kW Capacity Trend</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Cumulative solar plant sizes initialized</p>
              </div>
            </div>
            <ChartPeriodSelect value={capacityPeriod} onChange={setCapacityPeriod} />
          </div>

          
          <div className="relative w-full h-44 flex items-center justify-center pt-2">
            <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
              <defs>
                <linearGradient id="capacityChartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              
              <line x1="30" y1="10" x2="480" y2="10" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="30" y1="50" x2="480" y2="50" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="30" y1="100" x2="480" y2="100" stroke="#e5e7eb" strokeWidth="1" />


              <text x="22" y="13" fill="#9ca3af" fontSize="8" fontWeight="bold" textAnchor="end">{lineChartPath.maxVal.toFixed(1)} kW</text>
              <text x="22" y="53" fill="#9ca3af" fontSize="8" fontWeight="bold" textAnchor="end">{(lineChartPath.maxVal / 2).toFixed(1)} kW</text>
              <text x="22" y="103" fill="#9ca3af" fontSize="8" fontWeight="bold" textAnchor="end">0 kW</text>


              {lineChartPath.area && (
                <path d={lineChartPath.area} fill="url(#capacityChartGradient)" className="transition-all duration-300" />
              )}


              {lineChartPath.line && (
                <path d={lineChartPath.line} fill="none" stroke="#1d6fa4" strokeWidth="2.5" strokeLinecap="round" className="transition-all duration-300" />
              )}


              {lineChartPath.points &&
                lineChartPath.points.map((p, idx) => {
                  const kwVal = trendData[idx].kw;
                  return (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="3.5"
                        fill="#ffffff"
                        stroke="#1d6fa4"
                        strokeWidth="2"
                        className="hover:r-5 hover:fill-[#1d6fa4] transition-all duration-150"
                      />
                      <text
                        x={p.x}
                        y={p.y - 8}
                        fill="#374151"
                        fontSize="8"
                        fontWeight="extrabold"
                        textAnchor="middle"
                        className="opacity-0 group-hover:opacity-100 transition-opacity bg-white duration-150 pointer-events-none"
                      >
                        {kwVal.toFixed(1)} kW
                      </text>
                    </g>
                  );
                })}


              {lineChartPath.points &&
                lineChartPath.points.map((p, idx) => (
                  <text key={idx} x={p.x} y="115" fill="#6b7280" fontSize="8" fontWeight="bold" textAnchor="middle">
                    {trendData[idx].label}
                  </text>
                ))}
            </svg>
          </div>
        </div>


        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col gap-4 hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                <PieChart size={15} />
              </span>
              <div>
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Stage Breakdown</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Pipeline milestone metrics share</p>
              </div>
            </div>
            <ChartPeriodSelect value={stagePeriod} onChange={setStagePeriod} />
          </div>

          
          <div className="flex items-center justify-around flex-row gap-2 h-44">
            
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f3f4f6" strokeWidth="4.5" />
                {donutCircles.map((circle, idx) => (
                  circle.pct > 0 && (
                    <circle
                      key={idx}
                      cx="21"
                      cy="21"
                      r="15.915"
                      fill="transparent"
                      stroke={circle.color}
                      strokeWidth="4.5"
                      strokeDasharray={circle.strokeDash}
                      strokeDashoffset={circle.strokeOffset}
                      className="transition-all duration-350 hover:stroke-[5.5px] cursor-pointer"
                      title={`${circle.label}: ${circle.count} (${circle.pct.toFixed(0)}%)`}
                    />
                  )
                ))}
              </svg>
              <div className="absolute flex flex-col items-center justify-center leading-none text-center">
                <span className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Projects</span>
                <span className="text-sm font-extrabold text-gray-800 mt-1">{activeInvoicesCount}</span>
              </div>
            </div>

            
            <div className="flex-1 overflow-y-auto max-h-40 flex flex-col gap-1.5 pl-2 scrollbar-none">
              {stageStats.map((item, index) => (
                item.count > 0 && (
                  <div key={index} className="flex items-center gap-1.5 text-[10px] hover:bg-gray-50/50 p-1 rounded transition-colors">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="font-semibold text-gray-650 flex justify-between w-full min-w-0 pr-1 gap-2">
                      <span className="truncate font-bold">{item.label}</span>
                      <span className="font-extrabold text-gray-900 shrink-0">
                        {item.count} <span className="text-[8px] text-gray-400 font-medium">({item.pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                  </div>
                )
              ))}
              {activeInvoicesCount === 0 && (
                <div className="text-[10px] text-gray-400 text-center font-medium py-8">
                  No projects in selected period.
                </div>
              )}
            </div>
          </div>
        </div>

      </div> */}
    </div>
  );
}
