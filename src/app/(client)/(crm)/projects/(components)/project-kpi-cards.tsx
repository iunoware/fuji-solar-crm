import React from "react";
import { FolderKanban, Activity, CheckCircle2, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { ProjectItem } from "../page";

import { type LucideIcon } from "lucide-react";

interface KpiCardsProps {
  projects: ProjectItem[];
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  iconClassName,
  desc,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  desc?: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-150 bg-white p-4.5 shadow-sm relative overflow-hidden transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{title}</p>
        <p className="mt-2 text-28 font-bold text-gray-900 leading-none">{value}</p>
        {desc && <p className="text-[10px] text-gray-400 font-semibold mt-1.5">{desc}</p>}
      </div>
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${iconClassName}`}
      >
        <Icon size={18} />
      </div>
    </div>
  );
}

export default function ProjectKpiCards({ projects }: KpiCardsProps) {
  const isProjectDelayed = (project: ProjectItem) => {
    if (project.status !== "ACTIVE" && project.status !== "ON_HOLD") return false;
    if (project.customer.currentStage === "SERVICE_MAINTENANCE") return false;
    const lastUpdate = new Date(project.updatedAt || project.createdAt).getTime();
    const diffDays = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
    return diffDays > 14;
  };

  const totalProjects = projects.length;

  const inProgressProjects = projects.filter(
    (p) =>
      p.status === "ACTIVE" &&
      [
        "QUOTATION_APPROVED",
        "INVOICE_ISSUED",
        "PAYMENT_RECEIVED",
        "INSTALLATION_STARTED",
        "INSTALLATION_COMPLETED",
        "MATERIAL_RECONCILIATION",
      ].includes(p.customer.currentStage)
  ).length;

  const completedProjects = projects.filter(
    (p) => p.status === "COMPLETED" || p.customer.currentStage === "SERVICE_MAINTENANCE"
  ).length;

  const delayedProjects = projects.filter(isProjectDelayed).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        title="Total Projects"
        value={String(totalProjects)}
        icon={FolderKanban}
        iconClassName="bg-blue-50 text-[#1d6fa4]"
        desc="Cumulative residential & commercial"
      />
      <SummaryCard
        title="In Progress"
        value={String(inProgressProjects)}
        icon={Activity}
        iconClassName="bg-amber-50 text-amber-600"
        desc="Currently in pipeline stages"
      />
      <SummaryCard
        title="Completed Projects"
        value={String(completedProjects)}
        icon={CheckCircle2}
        iconClassName="bg-emerald-50 text-emerald-600"
        desc="Fully reconciled and commissioned"
      />
      <SummaryCard
        title="Delayed Projects"
        value={String(delayedProjects)}
        icon={Clock}
        iconClassName="bg-rose-50 text-rose-600"
        desc="Stuck in current stage > 14 days"
      />
    </div>
  );
}
