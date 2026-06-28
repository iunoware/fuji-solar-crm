"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  Calendar,
  CheckCircle2,
  Phone,
  MapPin,
  Wrench,
  Plus,
  ArrowRight,
  MessageSquare,
  Check,
  X,
  User,
  Activity,
  PlusCircle,
  FileText,
  ClipboardList,
  FolderKanban,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Layers,
  Settings,
  AlertCircle,
  ArrowUpRight,
  CheckSquare,
  DollarSign,
  Percent,
  Inbox,
  ChevronRight,
  Briefcase,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

interface SiteEngineerDashboardProps {
  profile: any;
  leads: any[];
  projects: any[];
  engineers: any[];
  conversations: any[];
  cities: any[];
  paymentsData: any;
  allTasks: any[];
  pendingFollowupLeads: any[];
  recentLeads: any[];
  upcomingSiteVisits: any[];
  unreadConversations: any[];
  recentActivity: any[];
  setIsAddLeadOpen: (val: boolean) => void;
  setIsAddTaskOpen: (val: boolean) => void;
  setTaskCustomer: (val: string) => void;
  setSelectedLeadForCall: (val: any) => void;
  setIsLogCallOpen: (val: boolean) => void;
  handleToggleTask: (task: any) => void;
}

const WORKFLOW_STAGES = [
  { id: "ASSIGNED", label: "Project Assigned", percent: 10 },
  { id: "SITE_VISIT", label: "Site Visit Completed", percent: 20 },
  { id: "SURVEY", label: "Survey Completed", percent: 30 },
  { id: "MATERIAL", label: "Material Received", percent: 40 },
  { id: "FRAME", label: "Frame Installation", percent: 50 },
  { id: "PANEL", label: "Panel Installation", percent: 60 },
  { id: "INVERTER", label: "Inverter Installation", percent: 70 },
  { id: "WIRING", label: "Wiring Completed", percent: 80 },
  { id: "TESTING", label: "Testing Completed", percent: 90 },
  { id: "NET_METER", label: "Net Meter Applied", percent: 95 },
  { id: "COMPLETED", label: "Project Completed", percent: 100 },
];

export default function SiteEngineerDashboard({
  profile,
  leads,
  projects,
  engineers,
  conversations,
  cities,
  paymentsData,
  allTasks,
  pendingFollowupLeads,
  recentLeads,
  upcomingSiteVisits,
  unreadConversations,
  recentActivity,
  setIsAddLeadOpen,
  setIsAddTaskOpen,
  setTaskCustomer,
  setSelectedLeadForCall,
  setIsLogCallOpen,
  handleToggleTask,
}: SiteEngineerDashboardProps) {
  // Active states
  const [activeTaskTab, setActiveTaskTab] = useState<"Pending" | "In Progress" | "Completed">("Pending");
  const [selectedProjectIdForChecklist, setSelectedProjectIdForChecklist] = useState<string>("");
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Notes state (Admin notes marked as read locally)
  const [readNotes, setReadNotes] = useState<Record<string, boolean>>({});

  // Mock Modal States for local actions
  const [isUpdateProgressOpen, setIsUpdateProgressOpen] = useState(false);
  const [selectedProjectForUpdate, setSelectedProjectForUpdate] = useState<any>(null);
  const [updateStageId, setUpdateStageId] = useState("ASSIGNED");
  const [updateRemarks, setUpdateRemarks] = useState("");

  const [isRequestMaterialOpen, setIsRequestMaterialOpen] = useState(false);
  const [reqMaterialName, setReqMaterialName] = useState("");
  const [reqQty, setReqQty] = useState("");
  const [reqProject, setReqProject] = useState("");
  const [mockMaterialRequests, setMockMaterialRequests] = useState<any[]>([]);

  // Time metrics
  const now = new Date();
  const greeting = useMemo(() => {
    const hour = now.getHours();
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

  const [formattedTime, setFormattedTime] = useState("");
  useEffect(() => {
    setFormattedTime(
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    );
    const timer = setInterval(() => {
      setFormattedTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter datasets strictly assigned to this site engineer
  const myEngineerId = profile?.id;

  const myProjects = useMemo(() => {
    return projects.filter((p) => p.assignedEngineerId === myEngineerId);
  }, [projects, myEngineerId]);

  // Set default project for checklist widget
  useEffect(() => {
    if (myProjects.length > 0 && !selectedProjectIdForChecklist) {
      setSelectedProjectIdForChecklist(myProjects[0].id);
    }
  }, [myProjects, selectedProjectIdForChecklist]);

  const selectedProjectForChecklist = useMemo(() => {
    return myProjects.find((p) => p.id === selectedProjectIdForChecklist);
  }, [myProjects, selectedProjectIdForChecklist]);

  const myTasks = useMemo(() => {
    return allTasks.filter((t) => t.assignedToId === myEngineerId);
  }, [allTasks, myEngineerId]);

  const mySiteVisits = useMemo(() => {
    return myProjects.flatMap((p) => {
      return (p.siteVisits || []).map((sv: any) => ({
        ...sv,
        projectCode: p.projectCode,
        customerName: p.customer?.name,
        location: p.customer?.address || "Tamil Nadu",
        phone: p.customer?.phone,
      }));
    });
  }, [myProjects]);

  const myInstallations = useMemo(() => {
    return myProjects.flatMap((p) => {
      return (p.installations || []).map((inst: any) => ({
        ...inst,
        projectCode: p.projectCode,
        customerName: p.customer?.name,
        location: p.customer?.address || "Tamil Nadu",
        phone: p.customer?.phone,
      }));
    });
  }, [myProjects]);

  const myMaterialReconciliations = useMemo(() => {
    return myProjects.flatMap((p) => {
      return (p.materialReconciliations || []).map((mr: any) => ({
        ...mr,
        projectCode: p.projectCode,
        projectName: p.projectName,
        customerName: p.customer?.name,
      }));
    });
  }, [myProjects]);

  // KPI calculations
  const kpis = useMemo(() => {
    const todayStr = now.toDateString();

    const assignedCount = myProjects.filter((p) => p.status === "ACTIVE").length;

    const todayVisits = mySiteVisits.filter(
      (sv) => new Date(sv.visitDate).toDateString() === todayStr && sv.status !== "CANCELLED",
    ).length;

    const pendingTasksCount = myTasks.filter((t) => !t.isCompleted).length;

    const installationsInProgress = myProjects.filter(
      (p) =>
        p.status === "ACTIVE" &&
        (p.customer?.currentStage === "INSTALLATION_IN_PROGRESS" ||
          p.customer?.currentStage === "INSTALLATION_STARTED"),
    ).length;

    const completedThisMonth = myProjects.filter(
      (p) =>
        p.status === "COMPLETED" &&
        new Date(p.updatedAt).getMonth() === now.getMonth() &&
        new Date(p.updatedAt).getFullYear() === now.getFullYear(),
    ).length;

    const pendingMaterialRequests = myMaterialReconciliations.filter(
      (mr) => Number(mr.issuedQty) === 0,
    ).length;

    return {
      assignedCount,
      todayVisits,
      pendingTasksCount,
      installationsInProgress,
      completedThisMonth,
      pendingMaterialRequests,
    };
  }, [myProjects, mySiteVisits, myTasks, myMaterialReconciliations]);

  // Today's Work Schedule (Visits + Installations scheduled for today)
  const todaySchedule = useMemo(() => {
    const todayStr = now.toDateString();
    const list: any[] = [];

    mySiteVisits.forEach((sv) => {
      if (new Date(sv.visitDate).toDateString() === todayStr) {
        list.push({
          id: sv.id,
          time: new Date(sv.visitDate),
          customerName: sv.customerName,
          location: sv.location,
          type: "Site Survey",
          status: sv.status,
          phone: sv.phone,
        });
      }
    });

    myInstallations.forEach((inst) => {
      if (new Date(inst.installationDate).toDateString() === todayStr) {
        list.push({
          id: inst.id,
          time: new Date(inst.installationDate),
          customerName: inst.customerName,
          location: inst.location,
          type: "Installation",
          status: inst.status,
          phone: inst.phone,
        });
      }
    });

    return list.sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [mySiteVisits, myInstallations]);

  // Today's Tasks check lists
  const tasksCategorized = useMemo(() => {
    const pending = myTasks.filter((t) => !t.isCompleted && t.priority !== "URGENT");
    const urgent = myTasks.filter((t) => !t.isCompleted && t.priority === "URGENT");
    const completed = myTasks.filter((t) => t.isCompleted);

    return {
      Pending: [...urgent, ...pending],
      "In Progress": pending.slice(0, Math.max(0, pending.length - 2)), // Mock In Progress category
      Completed: completed,
    };
  }, [myTasks]);

  const activeTaskListRender = useMemo(() => {
    if (activeTaskTab === "Completed") return tasksCategorized.Completed;
    if (activeTaskTab === "In Progress") return tasksCategorized["In Progress"];
    return tasksCategorized.Pending;
  }, [activeTaskTab, tasksCategorized]);

  // Dynamic workflow percentage calculation
  const getStagePercent = (stage: string) => {
    const match = WORKFLOW_STAGES.find((s) => s.id === stage);
    return match ? match.percent : 10;
  };

  const getStageLabel = (stage: string) => {
    const match = WORKFLOW_STAGES.find((s) => s.id === stage);
    return match ? match.label : "Project Assigned";
  };

  // dynamic progress checklist calculations for chosen project
  const checklistSteps = useMemo(() => {
    if (!selectedProjectForChecklist) return [];
    const currentPercent = getStagePercent(selectedProjectForChecklist.customer?.currentStage || "");

    return [
      { label: "Site Survey Completed", done: currentPercent >= 20 },
      { label: "Structure Installed", done: currentPercent >= 50 },
      { label: "Solar Panels Installed", done: currentPercent >= 60 },
      { label: "Wiring Completed", done: currentPercent >= 80 },
      { label: "Inverter Installed", done: currentPercent >= 70 },
      { label: "Testing", done: currentPercent >= 90 },
      { label: "Handover", done: currentPercent === 100 },
    ];
  }, [selectedProjectForChecklist]);

  // Office notes: comments left on engineer's projects
  const officeNotes = useMemo(() => {
    const list: any[] = [];
    myProjects.forEach((p) => {
      if (p.notes) {
        list.push({
          id: `proj-note-${p.id}`,
          sender: "Branch Administrator",
          date: new Date(p.updatedAt),
          message: p.notes,
          projectCode: p.projectCode,
        });
      }
      // If customer has remarks, capture them too
      if (p.customer?.remarks) {
        p.customer.remarks.forEach((rem: any) => {
          list.push({
            id: `rem-note-${rem.id}`,
            sender: rem.createdBy?.name || "Admin Office",
            date: new Date(rem.createdAt),
            message: rem.remark,
            projectCode: p.projectCode,
          });
        });
      }
    });
    return list.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [myProjects]);

  // Upcoming dispatches
  const upcomingScheduleList = useMemo(() => {
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    return mySiteVisits
      .filter((sv) => new Date(sv.visitDate) > todayEnd)
      .map((sv) => ({
        id: sv.id,
        customerName: sv.customerName,
        location: sv.location,
        visitDate: sv.visitDate,
        phone: sv.phone,
        status: sv.status,
      }))
      .sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime());
  }, [mySiteVisits]);

  // Personal site engineer timeline feed
  const engineerActivityLog = useMemo(() => {
    const logs: any[] = [];

    myProjects.forEach((p) => {
      logs.push({
        id: `activity-init-${p.id}`,
        title: "Project Assigned",
        desc: `Solar project assigned to engineer for client ${p.customer?.name}.`,
        time: new Date(p.createdAt),
        type: "assignment",
      });

      if (p.status === "COMPLETED") {
        logs.push({
          id: `activity-comp-${p.id}`,
          title: "Project Handover Completed",
          desc: `Completed testing & handed over kW grid for ${p.customer?.name}.`,
          time: new Date(p.updatedAt),
          type: "completed",
        });
      }
    });

    mySiteVisits.forEach((sv) => {
      if (sv.status === "COMPLETED") {
        logs.push({
          id: `activity-sv-${sv.id}`,
          title: "Site Visit Completed",
          desc: `Completed site survey layout assessment for customer ${sv.customerName}.`,
          time: new Date(sv.visitDate),
          type: "visit",
        });
      }
    });

    mockMaterialRequests.forEach((req) => {
      logs.push({
        id: `mock-req-${req.id}`,
        title: "Material Requested",
        desc: `Requested ${req.quantity} of ${req.materialName} for project ${req.projectCode}.`,
        time: req.date,
        type: "material",
      });
    });

    return logs.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 10);
  }, [myProjects, mySiteVisits, mockMaterialRequests]);

  // Notifications Sidebar calculations
  const notificationsList = useMemo(() => {
    const list: any[] = [];

    // Overdue tasks
    const overdueTasks = myTasks.filter(
      (t) => !t.isCompleted && new Date(t.reminderDate) < now,
    );
    if (overdueTasks.length > 0) {
      list.push({
        title: "Overdue Tasks Pending",
        desc: `You have ${overdueTasks.length} unresolved tasks past due.`,
        type: "danger",
      });
    }

    // Material updates
    const partiallyIssued = myMaterialReconciliations.filter(
      (mr) => Number(mr.issuedQty) > 0 && Number(mr.issuedQty) < Number(mr.requiredQty),
    );
    if (partiallyIssued.length > 0) {
      list.push({
        title: "Material Requests Update",
        desc: `${partiallyIssued.length} project items have been partially issued by dispatch.`,
        type: "warning",
      });
    }

    // Upcoming survey deadlines
    const urgentVisits = mySiteVisits.filter((sv) => {
      if (sv.status !== "SCHEDULED") return false;
      const diff = new Date(sv.visitDate).getTime() - now.getTime();
      return diff > 0 && diff < 3 * 60 * 60 * 1000; // Next 3 hours
    });
    if (urgentVisits.length > 0) {
      list.push({
        title: "Site Survey Dispatch",
        desc: `Site visit survey scheduled in less than 3 hours for ${urgentVisits[0].customerName}.`,
        type: "warning",
      });
    }

    // Unread office notes
    const unreadNotesCount = officeNotes.filter((n) => !readNotes[n.id]).length;
    if (unreadNotesCount > 0) {
      list.push({
        title: "New Office Remark",
        desc: `You have ${unreadNotesCount} unread remarks from the Branch Admin.`,
        type: "info",
      });
    }

    return list;
  }, [myTasks, myMaterialReconciliations, mySiteVisits, officeNotes, readNotes]);

  // Actions
  const handleStartVisit = (visit: any) => {
    toast.success(`Site survey started for ${visit.customerName}. Route dispatch logged.`);
  };

  const handleUpdateProgressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectForUpdate) return;
    toast.success(`Project stage updated to ${getStageLabel(updateStageId)} for ${selectedProjectForUpdate.customer?.name}.`);
    setIsUpdateProgressOpen(false);
  };

  const handleRequestMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqProject || !reqMaterialName || !reqQty) {
      toast.error("Please fill in all material request fields");
      return;
    }
    const proj = myProjects.find((p) => p.id === reqProject);
    const newReq = {
      id: Math.random().toString(),
      materialName: reqMaterialName,
      quantity: reqQty,
      projectCode: proj ? proj.projectCode : "Solar Grid",
      date: new Date(),
      status: "Pending",
    };
    setMockMaterialRequests([newReq, ...mockMaterialRequests]);
    toast.success(`Request for ${reqQty} of ${reqMaterialName} sent to operations admin successfully.`);
    setIsRequestMaterialOpen(false);
    setReqMaterialName("");
    setReqQty("");
  };

  const handleMarkNoteRead = (id: string) => {
    setReadNotes({ ...readNotes, [id]: true });
    toast.success("Note marked as read");
  };

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 dark:bg-slate-950 p-4 pb-20 pt-15 md:pt-4 select-none animate-in fade-in duration-200">
      
      {/* HEADER */}
      <header
        className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-[20px] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs"
      >
        <div>
          <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider">
            {greeting},
          </span>
          <h1 className="text-xl font-extrabold text-gray-900 dark:text-slate-100 mt-0.5 tracking-tight">
            {profile?.name}
          </h1>
          <p className="text-xs text-gray-450 dark:text-slate-400 font-semibold mt-1">
            Today's Schedule & Assigned Work
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-155 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 dark:text-slate-350">
          <Calendar size={14} className="text-[#1d6fa4]" />
          <span>{formattedDate}</span>
          <span className="text-gray-300 dark:text-slate-700">|</span>
          <Clock size={14} className="text-gray-450 dark:text-slate-500" />
          <span className="font-mono">{formattedTime}</span>
        </div>
      </header>

      {/* FIRST ROW: Operations KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        
        {/* Assigned Projects */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Assigned Projects
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.assignedCount}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Active installations
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30 text-[#1d6fa4] transition-transform duration-300 group-hover:scale-105 shrink-0">
            <Briefcase size={16} />
          </div>
        </div>

        {/* Today's Site Visits */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider truncate">
              Today's Site Visits
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.todayVisits}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Scheduled dispatches
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/30 text-purple-650 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <MapPin size={16} />
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-855 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Pending Tasks
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.pendingTasksCount}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Assigned checklist
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <CheckSquare size={16} />
          </div>
        </div>

        {/* Installations In Progress */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Installations IP
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.installationsInProgress}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Active structural phases
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <Wrench size={16} />
          </div>
        </div>

        {/* Completed This Month */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Completed Month
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.completedThisMonth}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Delivered panels
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 dark:bg-pink-950/30 text-pink-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <UserCheck size={16} />
          </div>
        </div>

        {/* Material Requests Pending */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Materials Pending
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.pendingMaterialRequests}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Awaiting office dispatch
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-650 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <ClipboardList size={16} />
          </div>
        </div>

      </section>

      {/* SECOND ROW: Today's Schedule & Today's Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Schedule Timeline */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Today's Field Schedule
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Assigned dispatches, surveys, and panel operations scheduled for today
            </p>
          </div>

          <div className="space-y-4 mt-5 flex-1 max-h-72 overflow-y-auto scrollbar-thin pr-1">
            {todaySchedule.length === 0 ? (
              <div className="text-center py-14 text-gray-400 dark:text-slate-500 font-semibold text-xs">
                No site dispatches scheduled for today. Take a quick rest or update pending tasks!
              </div>
            ) : (
              todaySchedule.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between border border-gray-100 dark:border-slate-800/80 rounded-xl p-3.5 gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-[#1d6fa4] shrink-0 font-mono font-bold text-[10px]">
                      {item.time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <div className="min-w-0">
                      <span className="font-extrabold text-gray-900 dark:text-slate-100 block text-xs">
                        {item.customerName}
                      </span>
                      <span className="text-[10px] text-gray-450 dark:text-slate-500 font-bold block mt-0.5">
                        {item.type} • {item.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <span className="inline-block rounded-full bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/60 px-2 py-0.5 text-[9px] font-bold text-amber-600 uppercase">
                      {item.status}
                    </span>
                    <button
                      onClick={() => handleStartVisit(item)}
                      className="cursor-pointer border-none rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] text-white px-3 py-1.5 text-[10px] font-bold transition-all"
                    >
                      Start Visit
                    </button>
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-gray-200 dark:border-slate-800 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-slate-850 text-gray-550 dark:text-slate-400"
                    >
                      <Phone size={12} />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
                Checklist Reminders
              </h3>
              <button
                onClick={() => {
                  if (myProjects.length === 0) {
                    toast.error("Please add an assigned project first before creating tasks");
                    return;
                  }
                  setTaskCustomer(myProjects[0]?.customer?.id || "");
                  setIsAddTaskOpen(true);
                }}
                className="cursor-pointer border-none rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 text-gray-700 dark:text-slate-300 font-bold px-2 py-1 text-[10px] transition-all"
              >
                + Add Task
              </button>
            </div>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Action items assigned to you
            </p>
          </div>

          {/* Sub tabs */}
          <div className="flex gap-1.5 mt-4 border-b border-gray-100 dark:border-slate-800/80 pb-2">
            {(["Pending", "In Progress", "Completed"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTaskTab(tab)}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all border cursor-pointer ${
                  activeTaskTab === tab
                    ? "bg-[#1d6fa4] text-white border-[#1d6fa4]"
                    : "bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-55 dark:hover:bg-slate-850"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-3 mt-4 flex-1 max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {activeTaskListRender.length === 0 ? (
              <div className="text-center py-10 text-gray-400 dark:text-slate-500 font-semibold text-xs">
                No tasks in this category.
              </div>
            ) : (
              activeTaskListRender.map((task) => (
                <div key={task.id} className="flex items-start justify-between border-b border-gray-50 dark:border-slate-800/40 pb-2.5 gap-3">
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => {
                        handleToggleTask(task);
                        toast.success(`Task status toggled for "${task.title}"`);
                      }}
                      className="mt-0.5 cursor-pointer flex h-4 w-4 items-center justify-center rounded border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#1d6fa4] text-white shrink-0"
                    >
                      {task.isCompleted && <Check size={11} className="stroke-[3] text-emerald-500" />}
                    </button>
                    <div className="min-w-0">
                      <span className={`text-xs font-bold block ${task.isCompleted ? "line-through text-gray-400 dark:text-slate-550" : "text-gray-800 dark:text-slate-200"}`}>
                        {task.title}
                      </span>
                      <span className="text-[10px] text-gray-450 dark:text-slate-500 font-semibold block mt-0.5 truncate">
                        {task.customerName || "Solar Task"} • Due {new Date(task.reminderDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </span>
                    </div>
                  </div>
                  {task.priority === "URGENT" && !task.isCompleted && (
                    <span className="shrink-0 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-600 text-[9px] font-extrabold px-1.5 py-0.5 border border-rose-100 dark:border-rose-900">
                      URGENT
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </section>

      {/* THIRD ROW: Assigned Projects Cards */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
            My Assigned Installation Projects
          </h3>
          <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
            Active solar grids currently assigned to your execution roster
          </p>
        </div>

        {myProjects.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 text-center text-gray-400 dark:text-slate-500 font-semibold text-xs shadow-xs">
            No projects currently assigned to you. Contact the Branch Office to request dispatches.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {myProjects.map((proj) => {
              const pct = getStagePercent(proj.customer?.currentStage || "");
              return (
                <div
                  key={proj.id}
                  className="bg-white dark:bg-slate-900 border border-gray-250 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] font-bold text-gray-400 dark:text-slate-500">
                        {proj.projectCode}
                      </span>
                      <span className="inline-block rounded bg-blue-50 dark:bg-blue-950/20 text-[#1d6fa4] px-2 py-0.5 text-[9px] font-extrabold border border-blue-100 dark:border-blue-900">
                        {proj.systemKw} kW
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                        {proj.customer?.name}
                      </h4>
                      <p className="text-[10px] font-bold text-gray-450 dark:text-slate-500 truncate mt-0.5">
                        Stage: {getStageLabel(proj.customer?.currentStage || "")}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-bold text-gray-400 dark:text-slate-500">
                        <span>Workflow Progress</span>
                        <span className="text-gray-900 dark:text-white font-extrabold">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-slate-800/80 pt-3 mt-4 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setSelectedProjectForUpdate(proj);
                        setUpdateStageId(proj.customer?.currentStage || "ASSIGNED");
                        setIsUpdateProgressOpen(true);
                      }}
                      className="cursor-pointer border border-[#1d6fa4]/30 hover:border-[#1d6fa4] rounded-lg bg-transparent text-[#1d6fa4] font-bold text-[10px] px-2.5 py-1.5 transition-all w-1/2 text-center"
                    >
                      Update
                    </button>
                    <Link
                      href={`/my-projects?id=${proj.id}`}
                      className="border border-gray-200 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-350 font-bold text-[10px] px-2.5 py-1.5 transition-all w-1/2 text-center"
                    >
                      Open Link
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* FOURTH ROW: Installation Progress Checklist Selector */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* checklist widget */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
                  Project Installation Workflow Checklist
                </h3>
                <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
                  Track structural checkpoints for your ongoing panels
                </p>
              </div>

              {/* Selector */}
              {myProjects.length > 0 && (
                <select
                  value={selectedProjectIdForChecklist}
                  onChange={(e) => setSelectedProjectIdForChecklist(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-gray-50 dark:bg-slate-950 text-xs px-3 py-2 text-gray-700 dark:text-slate-300 outline-none focus:border-[#1d6fa4]"
                >
                  {myProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.customer?.name} ({p.projectCode})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Steps Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              {checklistSteps.length === 0 ? (
                <div className="col-span-2 text-center py-10 text-gray-400 dark:text-slate-500 text-xs font-semibold">
                  No active project selected.
                </div>
              ) : (
                checklistSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border ${
                      step.done
                        ? "bg-emerald-50/45 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-400"
                        : "bg-gray-50/50 dark:bg-slate-950/20 border-gray-150 dark:border-slate-850 text-gray-500 dark:text-slate-450"
                    }`}
                  >
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full shrink-0 ${
                      step.done
                        ? "bg-emerald-500 text-white"
                        : "border-2 border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    }`}>
                      {step.done && <Check size={12} className="stroke-[3.5]" />}
                    </span>
                    <span className="text-xs font-bold">{step.label}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar/Context Notifications */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Operations Notifications
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Critical updates from the branch operations center
            </p>
          </div>

          <div className="space-y-3.5 mt-5 flex-1 max-h-64 overflow-y-auto scrollbar-thin">
            {notificationsList.length === 0 ? (
              <div className="text-center py-14 text-gray-400 dark:text-slate-500 text-xs font-semibold">
                No new notifications. Roster clear!
              </div>
            ) : (
              notificationsList.map((notif, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex gap-3 ${
                    notif.type === "danger"
                      ? "bg-rose-50/55 dark:bg-rose-950/10 border-rose-100 dark:border-rose-900/60"
                      : notif.type === "warning"
                        ? "bg-amber-50/55 dark:bg-amber-950/10 border-amber-100 dark:border-amber-900/60"
                        : "bg-blue-50/55 dark:bg-blue-950/10 border-blue-100 dark:border-blue-900/60"
                  }`}
                >
                  <AlertCircle size={15} className={`mt-0.5 shrink-0 ${notif.type === "danger" ? "text-rose-500" : notif.type === "warning" ? "text-amber-500" : "text-blue-500"}`} />
                  <div>
                    <span className="text-[11px] font-extrabold text-gray-900 dark:text-slate-100 block">
                      {notif.title}
                    </span>
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 font-semibold mt-0.5 leading-normal">
                      {notif.desc}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </section>

      {/* FIFTH ROW: Material Requests */}
      <section
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs"
      >
        <div className="p-5 border-b border-gray-100 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Material Issues & Reconciliations
            </h3>
            <p className="text-[11px] text-gray-455 dark:text-slate-500 font-semibold mt-0.5">
              Material reconciliations and stock requests assigned to your branch projects
            </p>
          </div>
          <button
            onClick={() => {
              if (myProjects.length === 0) {
                toast.error("Please add an assigned project first before requesting materials");
                return;
              }
              setReqProject(myProjects[0]?.id || "");
              setIsRequestMaterialOpen(true);
            }}
            className="cursor-pointer border-none rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] text-white px-3.5 py-1.5 text-xs font-bold transition-all"
          >
            Request Material
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-slate-950/40 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Material Description</th>
                <th className="py-3.5 px-4">Associated Project</th>
                <th className="py-3.5 px-4">Qty Required</th>
                <th className="py-3.5 px-4">Qty Issued</th>
                <th className="py-3.5 px-4">Remaining Balance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {myMaterialReconciliations.length === 0 && mockMaterialRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold">
                    No active materials requested for your projects yet.
                  </td>
                </tr>
              ) : (
                <>
                  {mockMaterialRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-gray-900 dark:text-slate-100">
                        {req.materialName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium">{req.projectCode}</td>
                      <td className="py-3.5 px-4">{req.quantity}</td>
                      <td className="py-3.5 px-4">0</td>
                      <td className="py-3.5 px-4">{req.quantity}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block rounded-full bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 px-2.5 py-0.5 text-[9px] font-extrabold text-[#1d6fa4] uppercase">
                          Pending Approval
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => toast.info(`Viewing details for material request: ${req.materialName}`)}
                          className="cursor-pointer border-none bg-transparent text-[10px] font-bold text-[#1d6fa4] hover:underline"
                        >
                          View Request
                        </button>
                      </td>
                    </tr>
                  ))}
                  {myMaterialReconciliations.map((mr) => {
                    const status = Number(mr.issuedQty) === Number(mr.requiredQty)
                      ? "Fully Issued"
                      : Number(mr.issuedQty) > 0
                        ? "Partially Issued"
                        : "Awaiting Dispatch";
                    return (
                      <tr key={mr.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                        <td className="py-3.5 px-5 font-bold text-gray-900 dark:text-slate-100">
                          {mr.material?.name || "Solar Material"}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium">
                          {mr.projectCode}
                        </td>
                        <td className="py-3.5 px-4">{Number(mr.requiredQty)}</td>
                        <td className="py-3.5 px-4">{Number(mr.issuedQty)}</td>
                        <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-slate-100">
                          {Number(mr.remainingQty)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${
                            status === "Fully Issued"
                              ? "bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-emerald-600"
                              : status === "Partially Issued"
                                ? "bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 text-amber-600"
                                : "bg-gray-100 dark:bg-slate-800 text-gray-500"
                          }`}>
                            {status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => toast.info(`Material: ${mr.material?.name || "Item"}. Required: ${Number(mr.requiredQty)}. Status: ${status}`)}
                            className="cursor-pointer border-none bg-transparent text-[10px] font-bold text-[#1d6fa4] hover:underline"
                          >
                            View Request
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SIXTH ROW & SEVENTH ROW: Office Notes & Upcoming Visits */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Recent notes from Admin / Office */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Admin Office Remarks & Notes
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Direct notifications, updates, and feedback remarks left by the branch team
            </p>
          </div>

          <div className="space-y-4 mt-5 flex-1 max-h-72 overflow-y-auto scrollbar-thin pr-1">
            {officeNotes.length === 0 ? (
              <div className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold text-xs">
                No recent comments or notes from the office team.
              </div>
            ) : (
              officeNotes.map((note) => (
                <div
                  key={note.id}
                  className={`border rounded-xl p-3.5 space-y-2 relative transition-all ${
                    readNotes[note.id]
                      ? "bg-gray-50/45 dark:bg-slate-950/20 border-gray-150 dark:border-slate-850 opacity-60"
                      : "bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-gray-900 dark:text-slate-100 text-xs">
                        {note.sender}
                      </span>
                      <span className="text-[10px] text-gray-450 dark:text-slate-550 block mt-0.5">
                        Project: {note.projectCode} • {note.date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </span>
                    </div>
                    {!readNotes[note.id] && (
                      <button
                        onClick={() => handleMarkNoteRead(note.id)}
                        className="cursor-pointer border-none rounded-lg bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 text-gray-500 hover:text-gray-700 px-2.5 py-1 text-[9px] font-bold"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-650 dark:text-slate-350 leading-relaxed font-semibold">
                    {note.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming site visits */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800/80">
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Upcoming Site Surveys & Visits
            </h3>
            <p className="text-[11px] text-gray-455 dark:text-slate-500 font-semibold mt-0.5">
              Scheduled surveys and layouts dispatches in future dates
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-slate-950/40 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Scheduled Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                {upcomingScheduleList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold">
                      No future site surveys scheduled.
                    </td>
                  </tr>
                ) : (
                  upcomingScheduleList.map((sv) => (
                    <tr key={sv.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                      <td className="py-3 px-5 font-bold text-gray-900 dark:text-slate-100">
                        {sv.customerName}
                      </td>
                      <td className="py-3 px-4 truncate max-w-[120px]">{sv.location}</td>
                      <td className="py-3 px-4 font-mono font-medium">
                        {new Date(sv.visitDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded-full bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 px-2 py-0.5 text-[9px] font-bold text-[#1d6fa4]">
                          {sv.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          onClick={() => toast.success(`Route view details for ${sv.customerName}`)}
                          className="cursor-pointer border-none bg-transparent text-[10px] font-bold text-[#1d6fa4] hover:underline"
                        >
                          View Route
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </section>

      {/* EIGHTH ROW: Activity Timeline */}
      <section
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between"
      >
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
            My Operational Activity Feed
          </h3>
          <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
            Log history of dispatches, survey completions, and material requests completed by you
          </p>
        </div>

        <div className="space-y-4 mt-5 flex-1 max-h-72 overflow-y-auto scrollbar-thin">
          {engineerActivityLog.length === 0 ? (
            <div className="text-center py-10 text-gray-450 dark:text-slate-500 font-semibold text-xs">
              No recent activity recorded. Run field dispatches to populate this log!
            </div>
          ) : (
            engineerActivityLog.map((act) => (
              <div key={act.id} className="flex items-start gap-3.5 text-xs">
                <span className="mt-0.5 p-1 rounded-lg bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-850 shrink-0">
                  {act.type === "completed" ? (
                    <CheckCircle2 size={11} className="text-emerald-500" />
                  ) : act.type === "material" ? (
                    <ClipboardList size={11} className="text-[#1d6fa4]" />
                  ) : act.type === "visit" ? (
                    <MapPin size={11} className="text-purple-500" />
                  ) : (
                    <FolderKanban size={11} className="text-amber-500" />
                  )}
                </span>
                <div className="min-w-0">
                  <span className="font-bold text-gray-800 dark:text-slate-200">
                    {act.title}
                  </span>
                  <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5 leading-normal">
                    {act.desc}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* FLOAT QUICK ACTIONS DECK */}
      <div className="fixed bottom-6 right-6 z-[9999]">
        <button
          onClick={() => setShowQuickActions(!showQuickActions)}
          className="flex items-center justify-center h-12 w-12 rounded-full bg-[#1d6fa4] hover:bg-[#15537c] text-white shadow-xl hover:scale-105 transition-all cursor-pointer border-none outline-none"
        >
          {showQuickActions ? <X size={20} /> : <Plus size={20} />}
        </button>

        {showQuickActions && (
          <div className="absolute bottom-14 right-0 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col gap-2 min-w-56 animate-in slide-in-from-bottom-5 duration-200">
            <button
              onClick={() => {
                if (myProjects.length === 0) {
                  toast.error("Please add an assigned project first");
                  return;
                }
                setSelectedProjectForUpdate(myProjects[0]);
                setUpdateStageId(myProjects[0].customer?.currentStage || "ASSIGNED");
                setIsUpdateProgressOpen(true);
                setShowQuickActions(false);
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-750 dark:text-slate-350 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <Wrench size={14} className="text-[#1d6fa4]" />
              Update Project Status
            </button>
            <button
              onClick={() => {
                if (myProjects.length === 0) {
                  toast.error("Please add an assigned project first");
                  return;
                }
                setReqProject(myProjects[0]?.id || "");
                setIsRequestMaterialOpen(true);
                setShowQuickActions(false);
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-755 dark:text-slate-355 hover:bg-gray-55 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <ClipboardList size={14} className="text-amber-500" />
              Request Materials
            </button>
            <Link
              href="/my-projects"
              onClick={() => setShowQuickActions(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-755 dark:text-slate-355 hover:bg-gray-50 dark:hover:bg-slate-855 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <FolderKanban size={14} className="text-emerald-500" />
              View Assigned Projects
            </Link>
            <Link
              href="/tasks"
              onClick={() => setShowQuickActions(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-755 dark:text-slate-355 hover:bg-gray-50 dark:hover:bg-slate-855 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <CheckSquare size={14} className="text-purple-500" />
              View All Checklist Tasks
            </Link>
          </div>
        )}
      </div>

      {/* LOCAL MOCK MODALS */}
      
      {/* 1. Update progress stage Modal */}
      {isUpdateProgressOpen && selectedProjectForUpdate && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs select-none">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl animate-in zoom-in-95 duration-150 border border-gray-100 dark:border-slate-800">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-gray-105">
                Update Installation Stage Progress
              </h2>
              <button
                onClick={() => setIsUpdateProgressOpen(false)}
                className="text-gray-400 dark:text-gray-555 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5 outline-none"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUpdateProgressSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-750 dark:text-gray-300">
                  Customer Project
                </label>
                <div className="bg-gray-50 dark:bg-slate-950 p-3 rounded-lg border border-gray-200 dark:border-slate-800 font-bold text-xs text-gray-800 dark:text-slate-200">
                  {selectedProjectForUpdate.customer?.name} ({selectedProjectForUpdate.projectCode})
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Select Workflow Stage *
                </label>
                <select
                  required
                  value={updateStageId}
                  onChange={(e) => setUpdateStageId(e.target.value)}
                  className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2.5 text-xs text-gray-755 dark:text-gray-300 outline-none cursor-pointer"
                >
                  {WORKFLOW_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.percent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-305">
                  Update Remarks / Log notes
                </label>
                <textarea
                  rows={4}
                  value={updateRemarks}
                  onChange={(e) => setUpdateRemarks(e.target.value)}
                  placeholder="e.g. Structure erection is complete. Mounting solar plates next."
                  className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2 text-xs text-gray-808 dark:text-gray-202 outline-none focus:border-[#1d6fa4] transition-all resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-800 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => setIsUpdateProgressOpen(false)}
                  className="rounded-lg border border-gray-200 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-850 px-4 py-2 text-xs font-bold text-gray-755 dark:text-gray-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer border-none"
                >
                  Log stage update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Request Material Modal */}
      {isRequestMaterialOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs select-none">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl animate-in zoom-in-95 duration-150 border border-gray-100 dark:border-slate-800">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-gray-105">
                Request Solar Materials From Warehouse
              </h2>
              <button
                onClick={() => setIsRequestMaterialOpen(false)}
                className="text-gray-400 dark:text-gray-555 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5 outline-none"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleRequestMaterialSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-750 dark:text-gray-300">
                  Select Project *
                </label>
                <select
                  required
                  value={reqProject}
                  onChange={(e) => setReqProject(e.target.value)}
                  className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2.5 text-xs text-gray-755 dark:text-gray-300 outline-none cursor-pointer"
                >
                  {myProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.customer?.name} ({p.projectCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Material item description *
                </label>
                <input
                  type="text"
                  required
                  value={reqMaterialName}
                  onChange={(e) => setReqMaterialName(e.target.value)}
                  placeholder="e.g. 4mm DC Solar Cable (Meters)"
                  className="rounded-lg border border-gray-205 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2 text-xs text-gray-805 dark:text-gray-202 outline-none focus:border-[#1d6fa4] transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Quantity Required *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  placeholder="e.g. 100"
                  className="rounded-lg border border-gray-205 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2 text-xs text-gray-805 dark:text-gray-202 outline-none focus:border-[#1d6fa4] transition-all"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-800 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => setIsRequestMaterialOpen(false)}
                  className="rounded-lg border border-gray-200 bg-white dark:bg-slate-900 hover:bg-gray-55 dark:hover:bg-slate-850 px-4 py-2 text-xs font-bold text-gray-755 dark:text-gray-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer border-none"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
