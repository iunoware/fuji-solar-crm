/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ListChecks,
  Wrench,
} from "lucide-react";

interface Props {
  profile: { id: string; name: string };
  projects: any[];
  pendingAssessments: any[];
  assessmentsDoneThisMonth: number;
  completedProjectsThisMonth: number;
  siteVisits: any[];
  installations: any[];
  allTasks: any[];
}

function isToday(value: string | null | undefined) {
  if (!value) return false;
  return new Date(value).toDateString() === new Date().toDateString();
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SiteStaffHome({
  profile,
  projects,
  pendingAssessments,
  assessmentsDoneThisMonth,
  completedProjectsThisMonth,
  siteVisits,
  installations,
  allTasks,
}: Props) {
  // Live time (starts empty to avoid a server/browser mismatch)
  const [now, setNow] = useState<Date | null>(null);
  const [taskTab, setTaskTab] = useState<"PENDING" | "COMPLETED">("PENDING");

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hour = now?.getHours() ?? 12;
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  //  Data
  const pendingTasks = allTasks.filter((t) => t.status === "PENDING");
  const completedTasks = allTasks.filter((t) => t.status === "COMPLETED");
  const shownTasks = taskTab === "PENDING" ? pendingTasks : completedTasks;

  const todayVisits = siteVisits.filter((v) => isToday(v.visitDate));
  const todayInstallations = installations.filter((i) =>
    isToday(i.installationDate),
  );

  // Only installations on projects assigned to ME
  const installationsInProgress = installations.filter(
    (i) =>
      i.status === "IN_PROGRESS" &&
      i.project?.assignedEngineerId === profile.id,
  );

  const completedThisMonth =
    assessmentsDoneThisMonth + completedProjectsThisMonth;

  //  Today's schedule
  const schedule = useMemo(() => {
    const items = [
      ...todayVisits.map((v) => ({
        id: v.id,
        type: "Site Visit",
        date: v.visitDate as string,
        title: v.project?.projectName ?? "Site visit",
        subtitle: v.project?.customer?.name ?? "",
      })),
      ...todayInstallations.map((i) => ({
        id: i.id,
        type: "Installation",
        date: i.installationDate as string,
        title: i.project?.projectName ?? "Installation",
        subtitle: i.project?.customer?.name ?? "",
      })),
    ];
    return items.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }, [todayVisits, todayInstallations]);

  //  Alerts
  const overdueTasks = pendingTasks.filter(
    (t) => t.dueAt && new Date(t.dueAt).getTime() < Date.now(),
  );
  const delayedProjects = projects.filter(
    (p) =>
      p.status !== "COMPLETED" &&
      p.expectedCompletionDate &&
      new Date(p.expectedCompletionDate).getTime() < Date.now(),
  );

  //  Recent activity (from project progress)
  const recentActivity = useMemo(() => {
    return projects
      .flatMap((p) =>
        (p.progress?.timeline ?? []).map((item: any) => ({
          ...item,
          projectName: p.projectName,
        })),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [projects]);

  const kpis = [
    {
      label: "Assigned Projects",
      value: projects.length,
      helper: "Projects assigned to you",
      icon: Briefcase,
      color: "text-slate-500",
    },
    {
      label: "Today's Visits",
      value: todayVisits.length,
      helper: "Site visits scheduled today",
      icon: Calendar,
      color: "text-[#1d6fa4]",
    },
    {
      label: "Pending Assessments",
      value: pendingAssessments.length,
      helper: "Awaiting your assessment",
      icon: ClipboardList,
      color: "text-amber-600",
    },
    {
      label: "Pending Tasks",
      value: pendingTasks.length,
      helper: `${overdueTasks.length} overdue`,
      icon: ListChecks,
      color: "text-rose-600",
    },
    {
      label: "Installations In Progress",
      value: installationsInProgress.length,
      helper: "On your projects",
      icon: Wrench,
      color: "text-[#1d6fa4]",
    },
    {
      label: "Completed This Month",
      value: completedThisMonth,
      helper: `${assessmentsDoneThisMonth} assessments + ${completedProjectsThisMonth} projects`,
      icon: CheckCircle2,
      color: "text-emerald-600",
    },
  ];

  return (
    <div className="flex flex-col gap-6 text-slate-900">
      {/* 1. HEADER */}
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-950">
            {greeting}, {profile.name}
          </h1>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            {now?.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <span className="text-lg font-bold text-[#1d6fa4]">
          {now?.toLocaleTimeString("en-IN") ?? ""}
        </span>
      </header>

      {/* 2. KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {item.label}
                </span>
                <span className={`rounded-lg bg-slate-50 p-1.5 ${item.color}`}>
                  <Icon size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span
                  className={`block text-2xl font-bold leading-none ${item.color}`}
                >
                  {item.value}
                </span>
                <span className="mt-2 block text-[10px] font-bold text-slate-500">
                  {item.helper}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. TODAY'S SCHEDULE */}
      <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-950">
          Today&apos;s Schedule
        </h2>
        <div className="mt-4 space-y-2">
          {schedule.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
              Nothing scheduled for today.
            </p>
          ) : (
            schedule.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-slate-500">
                    {item.subtitle}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block text-[10px] font-bold uppercase text-[#1d6fa4]">
                    {item.type}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">
                    {formatTime(item.date)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 4. TASKS (read-only) */}
      <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-950">Tasks</h2>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-bold">
            {(["PENDING", "COMPLETED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTaskTab(tab)}
                className={`cursor-pointer rounded-lg border-none px-3 py-1.5 transition ${
                  taskTab === tab
                    ? "bg-[#1d6fa4] text-white"
                    : "bg-transparent text-slate-600"
                }`}
              >
                {tab === "PENDING"
                  ? `Pending (${pendingTasks.length})`
                  : `Completed (${completedTasks.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {shownTasks.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
              No {taskTab.toLowerCase()} tasks.
            </p>
          ) : (
            shownTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {task.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-500">
                    {task.project?.projectCode} · {task.project?.customer?.name}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block text-[10px] font-bold uppercase text-amber-600">
                    {task.priority}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {task.status === "COMPLETED"
                      ? `Done ${formatDate(task.completedAt)}`
                      : `Due ${formatDate(task.dueAt)}`}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 5. MY PROJECTS */}
      <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-950">My Work</h2>
          <Link
            href="/my-projects"
            className="text-[11px] font-bold text-[#1d6fa4] hover:underline"
          >
            View all
          </Link>
        </div>

        {/* Pending assessments */}
        {pendingAssessments.length > 0 && (
          <div className="mt-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Pending Site Assessments
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {pendingAssessments.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{c.name}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
                      {c.city?.name ?? "—"} · {c.phone}
                    </p>
                    <p className="mt-1 text-[10px] font-bold text-amber-700">
                      Assigned{" "}
                      {formatDate(c.siteAssessorAssignedAt ?? c.updatedAt)}
                    </p>
                  </div>
                  <Link
                    href={`/my-projects?customerId=${c.id}`}
                    className="mt-3 block rounded-lg bg-[#1d6fa4] py-1.5 text-center text-[10px] font-bold text-white hover:bg-[#15537c]"
                  >
                    Open Site Assessment
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Installation projects */}
        <div className="mt-5">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Projects
          </h3>
          {projects.length === 0 ? (
            <p className="mt-2 rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
              No projects assigned to you yet.
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((p) => {
                const percent = p.progress?.completionPercent ?? 0;
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="uppercase text-[#1d6fa4]">
                        {p.projectCode}
                      </span>
                      <span className="uppercase text-slate-500">
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-900">
                      {p.projectName}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {p.customer?.name} · {p.systemKw} kW
                    </p>

                    <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-slate-500">
                      <span>
                        {p.progress?.completedStages ?? 0}/
                        {p.progress?.totalStages ?? 0} stages done
                      </span>
                      <span className="text-[#1d6fa4]">{percent}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-[#1d6fa4]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. ALERTS & RECENT ACTIVITY */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-950">Alerts</h2>
          <div className="mt-4 space-y-2">
            {overdueTasks.length === 0 && delayedProjects.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
                No alerts. You&apos;re all caught up.
              </p>
            )}
            {overdueTasks.length > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-600">
                <AlertCircle size={14} />
                {overdueTasks.length} overdue task(s)
              </div>
            )}
            {delayedProjects.length > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-700">
                <Clock size={14} />
                {delayedProjects.length} delayed project(s)
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-950">Recent Activity</h2>
          <div className="mt-4 space-y-2">
            {recentActivity.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
                No recent activity.
              </p>
            ) : (
              recentActivity.map((item: any) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <p className="text-xs font-bold text-slate-900">
                    {item.stageLabel}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {item.projectName} · {item.updatedBy?.name ?? "—"} ·{" "}
                    {formatDate(item.date)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
