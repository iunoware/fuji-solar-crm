// src\app\(client)\(crm)\projects\(components)\project-kpi-cards.tsx

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/purity */

import {
  FolderKanban,
  Activity,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { ProjectItem } from "../page";

import { type LucideIcon } from "lucide-react";

interface KpiCardsProps {
  projects: ProjectItem[];
  periodLabel?: string;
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
    <div className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-xs relative overflow-hidden transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5 ">
      <div className="flex flex-col">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {title}
        </p>
        <p className="mt-2.5 text-2xl font-extrabold text-gray-900 leading-none">
          {value}
        </p>
        {desc && <p className="text-[10px] text-gray-400 font-medium mt-2">{desc}</p>}
      </div>
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 transition-transform duration-300 group-hover:scale-105 ${iconClassName}`}
      >
        <Icon
          size={20}
          className="transition-transform duration-300 group-hover:rotate-6"
        />
      </div>
    </div>
  );
}

export default function ProjectKpiCards({ projects, periodLabel }: KpiCardsProps) {
  const isProjectDelayed = (project: ProjectItem) => {
    if (project.status !== "ACTIVE" && project.status !== "ON_HOLD") return false;
    if (project.customer.currentStage === "SERVICE_MAINTENANCE") return false;
    const lastUpdate = new Date(project.updatedAt || project.createdAt).getTime();
    const diffDays = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
    return diffDays > 14;
  };

  const totalProjects = projects.length;

  // const inProgressProjects = projects.filter(
  //   (p) =>
  //     p.status === "ACTIVE" &&
  //     [
  //       "QUOTATION_APPROVED",
  //       "INVOICE_ISSUED",
  //       "PAYMENT_RECEIVED",
  //       "INSTALLATION_STARTED",
  //       "INSTALLATION_COMPLETED",
  //       "MATERIAL_RECONCILIATION",
  //     ].includes(p.customer.currentStage)
  // ).length;

  const inProgressProjects = projects.filter(
    (p) =>
      p.status === "ACTIVE" &&
      [
        "QUOTATION_APPROVED",
        "INVOICE_GENERATED",
        "PAYMENT_RECEIVED",
        "INSTALLATION_IN_PROGRESS",
        "INSTALLATION_COMPLETED",
        "RECONCILIATION_PENDING",
      ].includes(p.customer.currentStage),
  ).length;

  const completedProjects = projects.filter(
    (p) => p.status === "COMPLETED" || p.customer.currentStage === "SERVICE_MAINTENANCE",
  ).length;

  const delayedProjects = projects.filter(isProjectDelayed).length;

  const currentPeriod = periodLabel || "This Month";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryCard
        title="Total Projects"
        value={String(totalProjects)}
        icon={FolderKanban}
        iconClassName="bg-blue-50 text-[#1d6fa4]"
        desc={`For ${currentPeriod}`}
      />
      <SummaryCard
        title="In Progress"
        value={String(inProgressProjects)}
        icon={Activity}
        iconClassName="bg-amber-50 text-amber-600"
        desc={`For ${currentPeriod}`}
      />
      <SummaryCard
        title="Completed Projects"
        value={String(completedProjects)}
        icon={CheckCircle2}
        iconClassName="bg-emerald-50 text-emerald-600"
        desc={`For ${currentPeriod}`}
      />
    </div>
  );
}
