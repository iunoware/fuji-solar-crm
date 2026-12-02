/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileCheck2,
  FolderKanban,
  MapPin,
  Phone,
  Ruler,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

interface SiteAssessorHomeProps {
  profile: any;
  projects: any[];
  siteAssessments: any[];
  allTasks: any[];
  setIsAddTaskOpen: (value: boolean) => void;
  setTaskCustomer: (value: string) => void;
  handleToggleTask: (task: any) => void;
}

type TaskTab = "Pending" | "Completed";

function isSameDay(dateValue: string | Date | null | undefined, target: Date) {
  if (!dateValue) return false;

  const date = new Date(dateValue);

  return (
    date.getDate() === target.getDate() &&
    date.getMonth() === target.getMonth() &&
    date.getFullYear() === target.getFullYear()
  );
}

function formatAssessmentStatus(status?: string) {
  if (!status) return "Pending";

  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusClasses(status?: string) {
  switch (status) {
    case "COMPLETED":
    case "APPROVED":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";

    case "IN_PROGRESS":
      return "border-blue-100 bg-blue-50 text-blue-700";

    case "REJECTED":
    case "CANCELLED":
      return "border-rose-100 bg-rose-50 text-rose-700";

    default:
      return "border-amber-100 bg-amber-50 text-amber-700";
  }
}

export default function SiteAssessorHome({
  profile,
  projects,
  siteAssessments,
  allTasks,
  setIsAddTaskOpen,
  setTaskCustomer,
  handleToggleTask,
}: SiteAssessorHomeProps) {
  const [formattedTime, setFormattedTime] = useState("");
  const [activeTaskTab, setActiveTaskTab] = useState<TaskTab>("Pending");

  const now = new Date();
  const assessorId = profile?.id;

  useEffect(() => {
    const updateTime = () => {
      setFormattedTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    };

    updateTime();

    const timer = setInterval(updateTime, 1000);

    return () => clearInterval(timer);
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

  const formattedDate = useMemo(() => {
    return now.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  /*
   * Supported assignment shapes:
   *
   * project.assignedAssessorId
   * project.siteAssessorId
   * project.assignedSiteAssessorId
   * project.assignedAssessor.id
   * project.siteAssessors[]
   * project.siteAssessments[].assessedById
   *
   * Keep the conditions matching your final Prisma/API response.
   */
  const myProjects = useMemo(() => {
    return projects.filter((project) => {
      const directlyAssigned =
        project.assignedAssessorId === assessorId ||
        project.siteAssessorId === assessorId ||
        project.assignedSiteAssessorId === assessorId ||
        project.assignedAssessor?.id === assessorId;

      const assignedThroughList = project.siteAssessors?.some(
        (assessor: any) =>
          assessor.id === assessorId ||
          assessor.userId === assessorId ||
          assessor.assessorId === assessorId,
      );

      const hasOwnAssessment = project.siteAssessments?.some(
        (assessment: any) =>
          assessment.assessedById === assessorId ||
          assessment.assessedBy?.id === assessorId,
      );

      return directlyAssigned || assignedThroughList || hasOwnAssessment;
    });
  }, [projects, assessorId]);

  const myAssessments = useMemo(() => {
    return myProjects.flatMap((project) => {
      const assessments = project.siteAssessments || [];

      return assessments
        .filter(
          (assessment: any) =>
            assessment.assessedById === assessorId ||
            assessment.assessedBy?.id === assessorId,
        )
        .map((assessment: any) => ({
          ...assessment,
          projectId: project.id,
          projectCode: project.projectCode,
          projectName: project.projectName,
          customer: project.customer,
        }));
    });
  }, [myProjects, assessorId]);

  const myTasks = useMemo(() => {
    return allTasks
      .filter(
        (task) =>
          task.assignedToId === assessorId ||
          task.assignedTo?.id === assessorId,
      )
      .sort(
        (a, b) =>
          new Date(a.dueAt || 0).getTime() - new Date(b.dueAt || 0).getTime(),
      );
  }, [allTasks, assessorId]);

  const pendingTasks = useMemo(() => {
    return myTasks.filter((task) => task.status === "PENDING");
  }, [myTasks]);

  const completedTasks = useMemo(() => {
    return myTasks.filter((task) => task.status === "COMPLETED");
  }, [myTasks]);

  const visibleTasks =
    activeTaskTab === "Pending" ? pendingTasks : completedTasks;

  const assessmentProjects = useMemo(() => {
    return myProjects.map((project) => {
      const ownAssessments = (project.siteAssessments || [])
        .filter(
          (assessment: any) =>
            assessment.assessedById === assessorId ||
            assessment.assessedBy?.id === assessorId,
        )
        .sort(
          (a: any, b: any) =>
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime(),
        );

      const latestAssessment = ownAssessments[0] || null;

      const visits = [...(project.siteVisits || [])]
        .filter((visit: any) => visit.visitDate)
        .sort(
          (a: any, b: any) =>
            new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime(),
        );

      const todayVisit =
        visits.find((visit: any) => isSameDay(visit.visitDate, now)) || null;

      const upcomingVisit =
        visits.find(
          (visit: any) =>
            new Date(visit.visitDate).getTime() > now.getTime() &&
            !isSameDay(visit.visitDate, now),
        ) || null;

      return {
        ...project,
        latestAssessment,
        todayScheduledDate: todayVisit?.visitDate || null,
        upcomingScheduledDate: upcomingVisit?.visitDate || null,
      };
    });
  }, [myProjects, assessorId]);

  const activeAssessmentProjects = useMemo(() => {
    return assessmentProjects.filter((project) => {
      const assessmentStatus = project.latestAssessment?.status;

      const assessmentIsOpen =
        !assessmentStatus ||
        assessmentStatus === "PENDING" ||
        assessmentStatus === "IN_PROGRESS";

      const projectIsOpen =
        project.status !== "COMPLETED" &&
        project.status !== "CANCELLED" &&
        project.status !== "INSTALLATION_COMPLETED";

      return assessmentIsOpen && projectIsOpen;
    });
  }, [assessmentProjects]);

  const todayAssessments = useMemo(() => {
    return assessmentProjects
      .filter((project) => project.todayScheduledDate)
      .sort(
        (a, b) =>
          new Date(a.todayScheduledDate).getTime() -
          new Date(b.todayScheduledDate).getTime(),
      );
  }, [assessmentProjects]);

  const upcomingAssessments = useMemo(() => {
    return assessmentProjects
      .filter((project) => project.upcomingScheduledDate)
      .sort(
        (a, b) =>
          new Date(a.upcomingScheduledDate).getTime() -
          new Date(b.upcomingScheduledDate).getTime(),
      )
      .slice(0, 6);
  }, [assessmentProjects]);

  const pendingAssessmentProjects = useMemo(() => {
    return activeAssessmentProjects.filter((project) => {
      const status = project.latestAssessment?.status;

      return !project.latestAssessment || status === "PENDING";
    });
  }, [activeAssessmentProjects]);

  const inProgressAssessmentProjects = useMemo(() => {
    return activeAssessmentProjects.filter(
      (project) => project.latestAssessment?.status === "IN_PROGRESS",
    );
  }, [activeAssessmentProjects]);

  const completedAssessments = useMemo(() => {
    return myAssessments.filter(
      (assessment) =>
        assessment.status === "COMPLETED" || assessment.status === "APPROVED",
    );
  }, [myAssessments]);

  const completedThisMonth = useMemo(() => {
    return completedAssessments.filter((assessment) => {
      const completedDate = new Date(
        assessment.assessedAt ||
          assessment.completedAt ||
          assessment.updatedAt ||
          assessment.createdAt,
      );

      return (
        completedDate.getMonth() === now.getMonth() &&
        completedDate.getFullYear() === now.getFullYear()
      );
    }).length;
  }, [completedAssessments]);

  const pendingSiteVisits = useMemo(() => {
    return myProjects.filter(
      (p) => p.customer?.currentStage === "SITE_VISIT_SCHEDULED",
    ).length;
  }, [myProjects]);

  const projectsAssignedToday = useMemo(() => {
    return myProjects.filter((p) => {
      if (!p.customer?.siteAssessorAssignedAt) return false;
      return isSameDay(p.customer.siteAssessorAssignedAt, now);
    }).length;
  }, [myProjects]);

  const overdueTasks = useMemo(() => {
    return pendingTasks.filter(
      (task) => task.dueAt && new Date(task.dueAt).getTime() < now.getTime(),
    );
  }, [pendingTasks]);

  const recentActivity = useMemo(() => {
    return [...myAssessments]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      )
      .slice(0, 8);
  }, [myAssessments]);

  const handleAddTask = () => {
    if (myProjects.length === 0) {
      toast.error("No projects are assigned to you.");
      return;
    }

    setTaskCustomer(myProjects[0]?.customer?.id || "");
    setIsAddTaskOpen(true);
  };

  return (
    <div
      data-theme="light"
      className="forced-light flex min-h-full flex-col gap-6 bg-[#f5f7fb] p-4 pb-20 pt-15 text-slate-900 animate-in fade-in duration-200 md:pt-4"
      style={{ colorScheme: "light" }}
    >
      {/* Header */}
      <header className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          {/* <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {greeting},
          </span>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
            {profile?.name}
          </h1> */}
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2 leading-none">
            {greeting}, <span className="text-[#1d6fa4]">{profile?.name}</span>!
          </h1>

          <p className="mt-1 text-xs font-semibold text-slate-500">
            Your assigned site assessments and field schedule
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f5f7fb] px-4 py-2 text-xs font-bold text-slate-700">
          <Calendar size={14} className="text-[#1d6fa4]" />

          <span>{formattedDate}</span>

          <span className="text-slate-300">|</span>

          <Clock size={14} className="text-slate-500" />

          <span className="font-mono">{formattedTime}</span>
        </div>
      </header>

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <DashboardCard
          label="Pending Site Visits"
          value={pendingSiteVisits}
          description="Awaiting assessment checklist"
          icon={<Clock size={16} />}
          iconClassName="bg-amber-50 text-amber-600"
        />

        <DashboardCard
          label="Completed This Month"
          value={completedThisMonth}
          description="Checklists submitted this month"
          icon={<CheckCircle2 size={16} />}
          iconClassName="bg-emerald-50 text-emerald-600"
        />

        <DashboardCard
          label="Projects Assigned Today"
          value={projectsAssignedToday}
          description="New assignments today"
          icon={<Calendar size={16} />}
          iconClassName="bg-sky-50 text-[#1d6fa4]"
        />
      </section>

      {/* Today schedule and tasks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Today&apos;s Site Assessment Schedule
            </h2>

            <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
              Customers and sites scheduled for assessment today
            </p>
          </div>

          <div className="mt-5 max-h-72 flex-1 space-y-4 overflow-y-auto pr-1">
            {todayAssessments.length === 0 ? (
              <EmptyState message="No site assessments are scheduled for today." />
            ) : (
              todayAssessments.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1d6fa4]">
                      <MapPin size={15} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-xs font-bold text-slate-900">
                        {project.customer?.name || project.projectName}
                      </h3>

                      <p className="mt-1 text-[10px] font-semibold text-slate-500">
                        {project.projectCode} •{" "}
                        {project.customer?.address ||
                          project.customer?.city?.name ||
                          "Location unavailable"}
                      </p>

                      {project.todayScheduledDate && (
                        <p className="mt-1 text-[10px] font-bold text-[#1d6fa4]">
                          {new Date(
                            project.todayScheduledDate,
                          ).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                    {project.customer?.phone && (
                      <a
                        href={`tel:${project.customer.phone}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                      >
                        <Phone size={12} />
                      </a>
                    )}

                    <Link
                      href={`/my-projects?id=${project.id}`}
                      className="rounded-lg bg-[#1d6fa4] px-3 py-2 text-[10px] font-bold text-white transition hover:bg-[#15537c]"
                    >
                      {project.latestAssessment
                        ? "Continue Assessment"
                        : "Start Assessment"}
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Tasks & Reminders
            </h2>

            {/* <button
              type="button"
              onClick={handleAddTask}
              className="cursor-pointer rounded-lg border-none bg-slate-100 px-2.5 py-1.5 text-[10px] font-bold text-slate-700 transition hover:bg-slate-200"
            >
              + Add Task
            </button> */}
          </div>

          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            Action items assigned to you
          </p>

          <div className="mt-4 flex gap-1.5 border-b border-slate-200 pb-2">
            {(["Pending", "Completed"] as TaskTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTaskTab(tab)}
                className={`cursor-pointer rounded-lg border px-3 py-1 text-[10px] font-bold transition ${
                  activeTaskTab === tab
                    ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-4 max-h-56 flex-1 space-y-3 overflow-y-auto pr-1">
            {visibleTasks.length === 0 ? (
              <EmptyState
                message={`No ${activeTaskTab.toLowerCase()} tasks.`}
              />
            ) : (
              visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    {/* <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      className={`mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border ${
                        task.status === "COMPLETED"
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {task.status === "COMPLETED" && <Check size={11} />}
                    </button> */}

                    <div className="min-w-0">
                      <p
                        className={`truncate text-xs font-bold ${
                          task.status === "COMPLETED"
                            ? "text-slate-400 line-through"
                            : "text-slate-700"
                        }`}
                      >
                        {task.title}
                      </p>

                      {/* {task.reminderDate && (
                        <p className="mt-1 text-[10px] font-semibold text-slate-500">
                          Due{" "}
                          {new Date(task.reminderDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      )} */}
                      {task.dueAt && (
                        <p className="mt-1 text-[10px] font-semibold text-slate-500">
                          Due{" "}
                          {new Date(task.dueAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                    </div>
                  </div>

                  {task.status === "PENDING" &&
                    task.dueAt &&
                    new Date(task.dueAt).getTime() < now.getTime() && (
                      <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                        OVERDUE
                      </span>
                    )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Assigned projects */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              My Assigned Assessment Sites
            </h2>

            <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
              Open a customer project to enter rooftop and technical assessment
              details
            </p>
          </div>

          <Link
            href="/my-projects"
            className="text-xs font-bold text-[#1d6fa4] hover:underline"
          >
            View all projects
          </Link>
        </div>

        {activeAssessmentProjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs font-semibold text-slate-500 shadow-sm">
            No site assessment projects are currently assigned to you.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {activeAssessmentProjects.map((project) => {
              const assessment = project.latestAssessment;
              const status = assessment?.status || "PENDING";

              return (
                <div
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[9px] font-bold text-slate-500">
                        {project.projectCode || "Project"}
                      </span>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${getStatusClasses(
                          status,
                        )}`}
                      >
                        {formatAssessmentStatus(status)}
                      </span>
                    </div>

                    <h3 className="mt-4 truncate text-sm font-bold text-slate-900">
                      {project.customer?.name || project.projectName}
                    </h3>

                    <div className="mt-3 space-y-2 text-[10px] font-semibold text-slate-500">
                      <p className="flex items-start gap-2">
                        <MapPin size={12} className="mt-0.5 shrink-0" />

                        <span className="line-clamp-2">
                          {project.customer?.address ||
                            project.customer?.city?.name ||
                            "Address not available"}
                        </span>
                      </p>

                      {project.systemKw && (
                        <p className="flex items-center gap-2">
                          <Ruler size={12} />

                          <span>{Number(project.systemKw)} kW system</span>
                        </p>
                      )}

                      {assessment?.structureType && (
                        <p>
                          Structure:{" "}
                          <span className="font-bold text-slate-700">
                            {formatAssessmentStatus(assessment.structureType)}
                          </span>
                        </p>
                      )}

                      {assessment?.structureRequirement && (
                        <p>
                          Structure Requirement:{" "}
                          <span className="font-bold text-slate-700">
                            {assessment.structureRequirement}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-200 pt-3">
                    <Link
                      href={`/my-projects?id=${project.id}`}
                      className="block w-full rounded-lg border border-[#1d6fa4]/30 px-3 py-2 text-center text-[10px] font-bold text-[#1d6fa4] transition hover:border-[#1d6fa4] hover:bg-blue-50"
                    >
                      {assessment
                        ? "View / Continue Assessment"
                        : "Start Assessment"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming and alerts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-sm font-bold text-slate-900">
              Upcoming Site Assessments
            </h2>

            <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
              Future site assessment appointments
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#f5f7fb] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Scheduled Date</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {upcomingAssessments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center font-semibold text-slate-500"
                    >
                      No upcoming assessments scheduled.
                    </td>
                  </tr>
                ) : (
                  upcomingAssessments.map((project) => (
                    <tr
                      key={project.id}
                      className="text-slate-700 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {project.customer?.name || project.projectName}
                      </td>

                      <td className="max-w-40 truncate px-4 py-3.5">
                        {project.customer?.city?.name ||
                          project.customer?.address ||
                          "Not provided"}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-[10px] font-medium">
                        {new Date(project.upcomingScheduledDate).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/my-projects?id=${project.id}`}
                          className="text-[10px] font-bold text-[#1d6fa4] hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div> */}

        <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">
            Assessment Alerts
          </h2>

          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            Items requiring your attention
          </p>

          <div className="mt-5 space-y-3">
            {overdueTasks.length === 0 &&
            pendingAssessmentProjects.length === 0 &&
            inProgressAssessmentProjects.length === 0 ? (
              <EmptyState message="No pending alerts. Your assessment work is up to date." />
            ) : (
              <>
                {overdueTasks.length > 0 && (
                  <AlertCard
                    title="Overdue tasks"
                    description={`${overdueTasks.length} assigned ${
                      overdueTasks.length === 1 ? "task is" : "tasks are"
                    } overdue.`}
                    type="danger"
                  />
                )}

                {pendingAssessmentProjects.length > 0 && (
                  <AlertCard
                    title="Pending site assessments"
                    description={`${pendingAssessmentProjects.length} assigned ${
                      pendingAssessmentProjects.length === 1
                        ? "site has"
                        : "sites have"
                    } not been assessed yet.`}
                    type="warning"
                  />
                )}

                {inProgressAssessmentProjects.length > 0 && (
                  <AlertCard
                    title="Draft assessments"
                    description={`${inProgressAssessmentProjects.length} ${
                      inProgressAssessmentProjects.length === 1
                        ? "assessment is"
                        : "assessments are"
                    } still in progress.`}
                    type="info"
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">
            My Recent Assessment Activity
          </h2>

          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            Recently created and updated site assessments
          </p>

          <div className="mt-5 max-h-72 space-y-4 overflow-y-auto">
            {recentActivity.length === 0 ? (
              <EmptyState message="No assessment activity has been recorded yet." />
            ) : (
              recentActivity.map((assessment) => (
                <div
                  key={assessment.id}
                  className="flex items-start gap-3.5 text-xs"
                >
                  <span className="mt-0.5 rounded-lg border border-slate-200 bg-[#f5f7fb] p-1.5">
                    {assessment.status === "COMPLETED" ||
                    assessment.status === "APPROVED" ? (
                      <CheckCircle2 size={12} className="text-emerald-500" />
                    ) : (
                      <ClipboardCheck size={12} className="text-[#1d6fa4]" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="font-bold text-slate-700">
                      {formatAssessmentStatus(assessment.status)} Assessment
                    </p>

                    <p className="mt-0.5 text-[10px] leading-normal text-slate-500">
                      {assessment.customer?.name || assessment.projectName} •{" "}
                      {assessment.projectCode}
                    </p>

                    <p className="mt-1 text-[9px] font-semibold text-slate-400">
                      {new Date(
                        assessment.updatedAt || assessment.createdAt,
                      ).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

interface DashboardCardProps {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconClassName: string;
}

function DashboardCard({
  label,
  value,
  description,
  icon,
  iconClassName,
}: DashboardCardProps) {
  return (
    <div className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>

        <span className="mt-1.5 text-2xl font-bold leading-none text-slate-900">
          {value}
        </span>

        <span className="mt-2.5 text-[9px] font-bold text-slate-500">
          {description}
        </span>
      </div>

      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${iconClassName}`}
      >
        {icon}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-10 text-center text-xs font-semibold text-slate-500">
      {message}
    </div>
  );
}

interface AlertCardProps {
  title: string;
  description: string;
  type: "danger" | "warning" | "info";
}

function AlertCard({ title, description, type }: AlertCardProps) {
  const classes = {
    danger: {
      container: "border-rose-100 bg-rose-50/60",
      icon: "text-rose-500",
    },
    warning: {
      container: "border-amber-100 bg-amber-50/60",
      icon: "text-amber-500",
    },
    info: {
      container: "border-blue-100 bg-blue-50/60",
      icon: "text-blue-500",
    },
  };

  return (
    <div
      className={`flex gap-3 rounded-xl border p-3.5 ${classes[type].container}`}
    >
      <TriangleAlert
        size={15}
        className={`mt-0.5 shrink-0 ${classes[type].icon}`}
      />

      <div>
        <p className="text-[11px] font-bold text-slate-900">{title}</p>

        <p className="mt-0.5 text-[10px] font-semibold leading-normal text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
