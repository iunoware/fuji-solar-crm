// src\app\(client)\(crm)\projects\(components)\projects-bottom-analytics.tsx

/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useMemo, useState } from "react";
import { AlertTriangle, UserCheck, Clock } from "lucide-react";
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
        backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' strokeLinejoin='round' strokeWidth='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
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

  const getDelayDays = (project: ProjectItem) => {
    if (
      project.status === "COMPLETED" ||
      project.status === "CANCELLED" ||
      !project.expectedCompletionDate
    ) {
      return 0;
    }

    const expectedTime = new Date(project.expectedCompletionDate).getTime();
    const currentTime = Date.now();

    if (Number.isNaN(expectedTime) || expectedTime >= currentTime) {
      return 0;
    }

    const difference = currentTime - expectedTime;

    return Math.max(1, Math.ceil(difference / (1000 * 60 * 60 * 24)));
  };

  const delayedList = useMemo(() => {
    return projects
      .filter((p) => getDelayDays(p) > 0)
      .map((p) => ({
        project: p,
        delayDays: getDelayDays(p),
      }))
      .sort((a, b) => b.delayDays - a.delayDays);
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
      if (p.assignedEngineerId && (p.status === "ACTIVE" || p.status === "ON_HOLD")) {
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
    const result: Record<string, { label: string; kw: number; orderKey: number }> = {};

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
    if (trendData.length === 0) return { line: "", area: "", points: [], maxVal: 0 };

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
      return acc + `${index === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }, "");

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} L ${points[0].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} Z`
        : "";

    return { line: linePath, area: areaPath, points, maxVal };
  }, [trendData]);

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
    return projects.filter((p) => isDateInPeriod(new Date(p.createdAt), stagePeriod))
      .length;
  }, [projects, stagePeriod]);

  return (
    <div className="flex flex-col gap-6  mt-1.5">
      {/* Top Section: Lists and Workloads */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Panel 2: Delayed Projects */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col shadow-xs hover:shadow-sm transition-all duration-200">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0">
            <AlertTriangle size={14} className="text-rose-500" /> Delayed Operations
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
                      <span className="text-[9px] bg-red-50 text-red-600 border border-red-100 font-extrabold px-1.5 py-0.2 rounded uppercase">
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
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-rose-100 flex items-center gap-0.5">
                      <Clock size={10} /> {delayDays} days
                    </span>
                    <span className="text-[9px] text-red-600 mt-1.5 font-bold uppercase tracking-wider">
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
            <UserCheck size={14} className="text-emerald-500" /> Site Engineer Workload
          </h3>

          <div className="flex-1 overflow-y-auto flex flex-col gap-4 max-h-55 scrollbar-none pr-0.5">
            {workloadData.length > 0 ? (
              workloadData.map((w) => {
                // Color loads dynamically
                let barColor = "bg-[#1d6fa4]";
                let loadLabel = "Standard";
                let badgeStyle = "bg-blue-50 text-blue-700 border border-blue-100";
                if (w.activeCount >= 4) {
                  barColor = "bg-rose-500";
                  loadLabel = "Critical";
                  badgeStyle =
                    "bg-rose-50 text-rose-700 border border-rose-100 animate-pulse";
                } else if (w.activeCount >= 2) {
                  barColor = "bg-amber-500";
                  loadLabel = "Moderate";
                  badgeStyle = "bg-amber-50 text-amber-700 border border-amber-100";
                } else if (w.activeCount === 0) {
                  barColor = "bg-gray-300";
                  loadLabel = "Available";
                  badgeStyle = "bg-gray-50 text-gray-500 border border-gray-200";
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
    </div>
  );
}
