import React, { useMemo } from "react";
import { Calendar, AlertTriangle, UserCheck, Clock, MapPin, Sparkles } from "lucide-react";
import { ProjectItem } from "../page";

interface BottomAnalyticsProps {
  projects: ProjectItem[];
  engineers: Array<{ id: string; name: string }>;
}

export default function ProjectsBottomAnalytics({ projects, engineers }: BottomAnalyticsProps) {
  // 1. Helper to detect delayed project
  const getDelayDays = (p: ProjectItem) => {
    if (p.status !== "ACTIVE" && p.status !== "ON_HOLD") return 0;
    if (p.customer.currentStage === "SERVICE_MAINTENANCE") return 0;
    const lastUpdate = new Date(p.updatedAt || p.createdAt).getTime();
    const diffDays = Math.floor((Date.now() - lastUpdate) / (1000 * 60 * 60 * 24));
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
      .slice(0, 4); // Display top 4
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
      .slice(0, 4); // Display top 4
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

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case "QUOTATION_APPROVED":
        return "Approved";
      case "INVOICE_ISSUED":
        return "Invoiced";
      case "PAYMENT_RECEIVED":
        return "Paid";
      case "INSTALLATION_STARTED":
        return "Installing";
      case "INSTALLATION_COMPLETED":
        return "Installed";
      case "MATERIAL_RECONCILIATION":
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4.5 select-none mt-2.5">
      
      {/* Panel 1: Upcoming Installations */}
      <div className="bg-white rounded-xl border border-gray-150 p-4 flex flex-col shadow-sm">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-1.5 shrink-0">
          <Calendar size={14} className="text-[#1d6fa4]" /> Upcoming Installations
        </h3>
        
        <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 max-h-[220px]">
          {upcomingInstallations.length > 0 ? (
            upcomingInstallations.map((inst) => (
              <div key={inst.id} className="flex justify-between items-start p-2.5 rounded-lg bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#1d6fa4]">{inst.project.projectCode}</span>
                    <span className="text-[9px] bg-[#1d6fa4]/10 text-[#1d6fa4] font-extrabold px-1 py-0.2 rounded">
                      {Number(inst.project.systemKw)}kW
                    </span>
                  </div>
                  <h4 className="text-[11px] font-bold text-gray-800 leading-tight mt-0.5 truncate">{inst.project.customer.name}</h4>
                  <div className="text-[9px] text-gray-400 mt-1 flex items-center gap-0.5">
                    <MapPin size={9} /> {inst.project.customer.city?.name} • Eng. {inst.project.assignedEngineer?.name || "None"}
                  </div>
                </div>
                
                <div className="text-right shrink-0 flex flex-col items-end">
                  <span className="text-[10px] font-bold text-gray-700 bg-white border border-gray-150 px-1.5 py-0.5 rounded">
                    {new Date(inst.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </span>
                  <span className="text-[9px] font-extrabold text-blue-600 mt-1 uppercase animate-pulse">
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
      </div>

      {/* Panel 2: Delayed Projects */}
      <div className="bg-white rounded-xl border border-gray-150 p-4 flex flex-col shadow-sm">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-1.5 shrink-0">
          <AlertTriangle size={14} className="text-rose-500" /> Delayed Operations
        </h3>
        
        <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 max-h-[220px]">
          {delayedList.length > 0 ? (
            delayedList.map(({ project, delayDays }) => (
              <div key={project.id} className="flex justify-between items-start p-2.5 rounded-lg bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-gray-800">{project.projectCode}</span>
                    <span className="text-[9px] bg-rose-50 text-rose-600 border border-rose-100 font-extrabold px-1.5 py-0.2 rounded uppercase">
                      {getStageLabel(project.customer.currentStage)}
                    </span>
                  </div>
                  <h4 className="text-[11px] font-bold text-gray-800 leading-tight mt-0.5 truncate">{project.customer.name}</h4>
                  <div className="text-[9px] text-gray-400 mt-1">
                    Assigned: {project.assignedEngineer?.name || "Unassigned"}
                  </div>
                </div>
                
                <div className="text-right shrink-0 flex flex-col items-end">
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 flex items-center gap-0.5">
                    <Clock size={10} /> {delayDays} days
                  </span>
                  <span className="text-[9px] text-gray-400 mt-1.5 font-bold uppercase">Stagnant</span>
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
      <div className="bg-white rounded-xl border border-gray-150 p-4 flex flex-col shadow-sm">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-1.5 shrink-0">
          <UserCheck size={14} className="text-emerald-500" /> Site Engineer Workload
        </h3>
        
        <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 max-h-[220px]">
          {workloadData.length > 0 ? (
            workloadData.map((w) => {
              // Color loads dynamically
              let barColor = "bg-[#1d6fa4]";
              let loadLabel = "Standard Load";
              if (w.activeCount >= 4) {
                barColor = "bg-rose-500";
                loadLabel = "Critical Load";
              } else if (w.activeCount >= 2) {
                barColor = "bg-amber-500";
                loadLabel = "Moderate Load";
              } else if (w.activeCount === 0) {
                barColor = "bg-gray-300";
                loadLabel = "Available";
              }

              return (
                <div key={w.id} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-800">{w.name}</span>
                    <span className="font-bold text-gray-500">
                      {w.activeCount} active <span className="text-[9px] text-gray-400 font-semibold">({loadLabel})</span>
                    </span>
                  </div>
                  
                  {/* Load bar */}
                  <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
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
  );
}
