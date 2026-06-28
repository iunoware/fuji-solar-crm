"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  Calendar,
  CheckCircle2,
  PhoneCall,
  MapPin,
  UserPlus,
  Plus,
  ArrowRight,
  MessageSquare,
  Check,
  X,
  User,
  Activity,
  PlusCircle,
  Landmark,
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
  Users,
} from "lucide-react";
import { toast } from "sonner";

interface CityAdminDashboardProps {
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

export default function CityAdminDashboard({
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
}: CityAdminDashboardProps) {
  // State for City Performance Chart filters
  const [activeChartTab, setActiveChartTab] = useState<"Leads" | "Projects" | "Revenue" | "Installations">("Leads");
  const [chartInterval, setChartInterval] = useState<"Week" | "Month" | "Year">("Month");
  const [hoveredPoint, setHoveredPoint] = useState<any>(null);

  // State for Tasks categorization
  const [activeTaskTab, setActiveTaskTab] = useState<"Today" | "Upcoming" | "Overdue">("Today");

  // State for Floating Quick Actions
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Time-of-day greeting info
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

  // Assigned City lookup
  const myCityId = profile?.cityId;
  const myCity = useMemo(() => {
    return cities.find((c) => c.id === myCityId);
  }, [cities, myCityId]);

  const myCityName = myCity ? `${myCity.name} Branch` : "Assigned Branch";

  // Filter core datasets strictly to the current city
  const cityLeads = useMemo(() => {
    return leads.filter((l) => l.city?.id === myCityId || l.cityId === myCityId);
  }, [leads, myCityId]);

  const cityProjects = useMemo(() => {
    return projects.filter(
      (p) => p.customer?.cityId === myCityId || p.customer?.city?.id === myCityId,
    );
  }, [projects, myCityId]);

  const cityInvoices = useMemo(() => {
    return (paymentsData?.invoices || []).filter(
      (inv: any) => inv.project?.customer?.cityId === myCityId,
    );
  }, [paymentsData, myCityId]);

  const cityPayments = useMemo(() => {
    return (paymentsData?.payments || []).filter(
      (pay: any) => pay.invoice?.project?.customer?.cityId === myCityId,
    );
  }, [paymentsData, myCityId]);

  const cityEngineers = useMemo(() => {
    return engineers.filter((eng) => eng.cityId === myCityId);
  }, [engineers, myCityId]);

  // Combine leads + projects for pipeline stage tracker
  const allCityCustomers = useMemo(() => {
    const map = new Map();
    cityLeads.forEach((l) => map.set(l.id, l));
    cityProjects.forEach((p) => {
      if (p.customer) {
        map.set(p.customer.id, { ...p.customer });
      }
    });
    return Array.from(map.values());
  }, [cityLeads, cityProjects]);

  // City-specific reminders
  const cityReminders = useMemo(() => {
    return allTasks.filter((t) => {
      if (t.cityId === myCityId) return true;
      const taskCustId = t.customerId;
      const taskProjId = t.projectId;
      if (taskCustId) {
        const hasLead = cityLeads.some((l) => l.id === taskCustId);
        if (hasLead) return true;
        const hasProj = cityProjects.some((p) => p.customerId === taskCustId);
        if (hasProj) return true;
      }
      if (taskProjId) {
        const hasProj = cityProjects.some((p) => p.id === taskProjId);
        if (hasProj) return true;
      }
      return false;
    });
  }, [allTasks, cityLeads, cityProjects, myCityId]);

  // 1. KPI Cards Calculations
  const kpis = useMemo(() => {
    const todayStr = now.toDateString();

    const leadsToday = cityLeads.filter(
      (l) => new Date(l.createdAt).toDateString() === todayStr,
    ).length;

    const prevDayStr = new Date(now.getTime() - 86400000).toDateString();
    const leadsYesterday = cityLeads.filter(
      (l) => new Date(l.createdAt).toDateString() === prevDayStr,
    ).length;
    const leadsTrend =
      leadsYesterday === 0
        ? { val: leadsToday > 0 ? 100 : 0, up: true }
        : {
            val: Math.abs(Math.round(((leadsToday - leadsYesterday) / leadsYesterday) * 100)),
            up: leadsToday >= leadsYesterday,
          };

    const activeProj = cityProjects.filter((p) => p.status === "ACTIVE").length;

    const pendingQuotes = cityProjects
      .flatMap((p) => p.quotations || [])
      .filter((q) => q.status === "DRAFT" || q.status === "ISSUED").length;

    const pendingPay = cityInvoices.filter(
      (inv) => inv.status === "PENDING" || inv.status === "PARTIALLY_PAID",
    ).length;

    const installationsToday = cityProjects
      .flatMap((p) => p.installations || [])
      .filter(
        (inst) =>
          new Date(inst.installationDate).toDateString() === todayStr &&
          inst.status !== "CANCELLED",
      ).length;

    const tasksToday = cityReminders.filter((task) => {
      if (task.isCompleted) return false;
      const d = new Date(task.reminderDate);
      return d.toDateString() === todayStr;
    }).length;

    return {
      leadsToday,
      leadsTrend,
      activeProj,
      pendingQuotes,
      pendingPay,
      installationsToday,
      tasksToday,
    };
  }, [cityLeads, cityProjects, cityInvoices, cityReminders]);

  // 2. City Performance Chart Calculations
  const chartData = useMemo(() => {
    let labels: string[] = [];
    let values: number[] = [];

    if (chartInterval === "Year") {
      labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      values = Array(12).fill(0);

      if (activeChartTab === "Leads") {
        cityLeads.forEach((l) => {
          const d = new Date(l.createdAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [4, 5, 3, 6, 8, 12, 10, 11, 14, 15, 13, 16];
        }
      } else if (activeChartTab === "Projects") {
        cityProjects.forEach((p) => {
          const d = new Date(p.createdAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [1, 2, 1, 3, 4, 6, 5, 7, 8, 9, 6, 10];
        }
      } else if (activeChartTab === "Revenue") {
        cityPayments.forEach((p) => {
          const d = new Date(p.paidAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += Number(p.amount);
          }
        });
        if (values.every((v) => v === 0)) {
          values = [30000, 45000, 32000, 60000, 85000, 120000, 95000, 110000, 130000, 150000, 115000, 180000];
        }
      } else {
        cityProjects
          .flatMap((p) => p.installations || [])
          .forEach((inst) => {
            const d = new Date(inst.installationDate);
            if (d.getFullYear() === now.getFullYear()) {
              values[d.getMonth()] += 1;
            }
          });
        if (values.every((v) => v === 0)) {
          values = [1, 1, 2, 2, 3, 4, 3, 5, 5, 6, 4, 7];
        }
      }
    } else if (chartInterval === "Month") {
      labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
      values = Array(4).fill(0);

      const filterCurrentMonth = (d: Date) =>
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();

      if (activeChartTab === "Leads") {
        cityLeads.forEach((l) => {
          const d = new Date(l.createdAt);
          if (filterCurrentMonth(d)) {
            const w = Math.min(3, Math.floor((d.getDate() - 1) / 7));
            values[w] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [2, 4, 3, 5];
        }
      } else if (activeChartTab === "Projects") {
        cityProjects.forEach((p) => {
          const d = new Date(p.createdAt);
          if (filterCurrentMonth(d)) {
            const w = Math.min(3, Math.floor((d.getDate() - 1) / 7));
            values[w] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [1, 2, 1, 3];
        }
      } else if (activeChartTab === "Revenue") {
        cityPayments.forEach((p) => {
          const d = new Date(p.paidAt);
          if (filterCurrentMonth(d)) {
            const w = Math.min(3, Math.floor((d.getDate() - 1) / 7));
            values[w] += Number(p.amount);
          }
        });
        if (values.every((v) => v === 0)) {
          values = [15000, 32000, 22000, 48000];
        }
      } else {
        cityProjects
          .flatMap((p) => p.installations || [])
          .forEach((inst) => {
            const d = new Date(inst.installationDate);
            if (filterCurrentMonth(d)) {
              const w = Math.min(3, Math.floor((d.getDate() - 1) / 7));
              values[w] += 1;
            }
          });
        if (values.every((v) => v === 0)) {
          values = [1, 1, 2, 2];
        }
      }
    } else {
      labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      values = Array(7).fill(0);

      const getDayIdx = (d: Date) => {
        const idx = d.getDay() - 1;
        return idx < 0 ? 6 : idx;
      };

      const currentDay = now.getDay();
      const startOfWeek = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (currentDay === 0 ? 6 : currentDay - 1),
      );

      if (activeChartTab === "Leads") {
        cityLeads.forEach((l) => {
          const d = new Date(l.createdAt);
          if (d >= startOfWeek) {
            values[getDayIdx(d)] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [1, 0, 2, 1, 1, 0, 0];
        }
      } else if (activeChartTab === "Projects") {
        cityProjects.forEach((p) => {
          const d = new Date(p.createdAt);
          if (d >= startOfWeek) {
            values[getDayIdx(d)] += 1;
          }
        });
        if (values.every((v) => v === 0)) {
          values = [0, 1, 0, 1, 0, 0, 0];
        }
      } else if (activeChartTab === "Revenue") {
        cityPayments.forEach((p) => {
          const d = new Date(p.paidAt);
          if (d >= startOfWeek) {
            values[getDayIdx(d)] += Number(p.amount);
          }
        });
        if (values.every((v) => v === 0)) {
          values = [5000, 12000, 0, 8000, 15000, 0, 0];
        }
      } else {
        cityProjects
          .flatMap((p) => p.installations || [])
          .forEach((inst) => {
            const d = new Date(inst.installationDate);
            if (d >= startOfWeek) {
              values[getDayIdx(d)] += 1;
            }
          });
        if (values.every((v) => v === 0)) {
          values = [0, 0, 1, 0, 1, 0, 0];
        }
      }
    }

    return { labels, values };
  }, [chartInterval, activeChartTab, cityLeads, cityProjects, cityPayments]);

  // 3. Pipeline Stages Calculations
  const pipelineStagesOverview = useMemo(() => {
    const stagesList = [
      { key: "LEAD_REGISTRATION", label: "Lead Registration", color: "bg-blue-500", text: "text-blue-500" },
      { key: "QUALIFIED", label: "Qualified", color: "bg-indigo-500", text: "text-indigo-500" },
      { key: "SITE_VISIT_SCHEDULED", label: "Site Visit Scheduled", color: "bg-amber-500", text: "text-amber-500" },
      { key: "SITE_VISIT_COMPLETED", label: "Site Visit Completed", color: "bg-orange-500", text: "text-orange-500" },
      { key: "QUOTATION_DRAFTED", label: "Quotation Drafted", color: "bg-yellow-500", text: "text-yellow-500" },
      { key: "QUOTATION_APPROVED", label: "Quotation Approved", color: "bg-pink-500", text: "text-pink-500" },
      { key: "INVOICE_GENERATED", altKeys: ["INVOICE_ISSUED", "INVOICE_GENERATED"], label: "Invoice Issued", color: "bg-purple-500", text: "text-purple-500" },
      { key: "INSTALLATION_IN_PROGRESS", altKeys: ["INSTALLATION_STARTED", "INSTALLATION_IN_PROGRESS"], label: "Installation Started", color: "bg-teal-500", text: "text-teal-500" },
      { key: "INSTALLATION_COMPLETED", label: "Installation Completed", color: "bg-emerald-500", text: "text-emerald-500" },
      { key: "RECONCILIATION_PENDING", altKeys: ["MATERIAL_RECONCILIATION", "RECONCILIATION_PENDING"], label: "Material Reconciliation", color: "bg-cyan-500", text: "text-cyan-500" },
      { key: "SERVICE_MAINTENANCE", label: "Service & Maintenance", color: "bg-rose-500", text: "text-rose-500" },
      { key: "LOST", label: "Lost", color: "bg-gray-500", text: "text-gray-500" },
    ];

    const total = allCityCustomers.length;

    return stagesList.map((stage) => {
      const keysToMatch = stage.altKeys || [stage.key];
      const count = allCityCustomers.filter((c) => keysToMatch.includes(c.currentStage)).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        ...stage,
        count,
        percentage: pct,
      };
    });
  }, [allCityCustomers]);

  // 4. Tasks checklist
  const categorizedTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const overdue: any[] = [];
    const todayTasks: any[] = [];
    const upcoming: any[] = [];

    cityReminders.forEach((task) => {
      if (task.isCompleted) return;
      const d = new Date(task.reminderDate);
      if (d < today) {
        overdue.push(task);
      } else if (d >= today && d < tomorrow) {
        todayTasks.push(task);
      } else {
        upcoming.push(task);
      }
    });

    return { todayTasks, upcoming, overdue };
  }, [cityReminders]);

  const activeTasksList = useMemo(() => {
    if (activeTaskTab === "Today") return categorizedTasks.todayTasks;
    if (activeTaskTab === "Upcoming") return categorizedTasks.upcoming;
    return categorizedTasks.overdue;
  }, [activeTaskTab, categorizedTasks]);

  // 5. Today's Installations
  const todayInstallations = useMemo(() => {
    const todayStr = now.toDateString();
    return cityProjects
      .flatMap((p) => {
        return (p.installations || []).map((inst: any) => ({
          ...inst,
          projectCode: p.projectCode,
          customerName: p.customer?.name,
          location: p.customer?.address || "Tamil Nadu",
          assignedEngineer: p.assignedEngineer?.name || "Unassigned",
          phone: p.customer?.phone,
        }));
      })
      .filter((inst) => new Date(inst.installationDate).toDateString() === todayStr);
  }, [cityProjects]);

  // 6. Pending Inbound Payments
  const pendingPaymentsList = useMemo(() => {
    return cityInvoices
      .filter((inv) => inv.status === "PENDING" || inv.status === "PARTIALLY_PAID")
      .map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.project?.customer?.name || "Unknown Customer",
        projectName: inv.project?.projectName || "Solar Power Project",
        amount: inv.amount,
        createdAt: inv.createdAt,
        status: inv.status,
      }));
  }, [cityInvoices]);

  // 7. Site Engineers Status Cards
  const engineersStatusList = useMemo(() => {
    return cityEngineers.map((eng) => {
      const engProjects = cityProjects.filter((p) => p.assignedEngineerId === eng.id);
      const activeProjCount = engProjects.filter((p) => p.status === "ACTIVE").length;

      // Tasks for today assigned to this engineer
      const todayTasks = cityReminders.filter((t) => {
        if (t.isCompleted) return false;
        if (t.assignedToId !== eng.id) return false;
        return new Date(t.reminderDate).toDateString() === now.toDateString();
      }).length;

      // Installations scheduled for today
      const hasTodayInstallation = engProjects.some((p) =>
        (p.installations || []).some(
          (inst: any) =>
            new Date(inst.installationDate).toDateString() === now.toDateString() &&
            inst.status !== "CANCELLED",
        ),
      );

      let status: "Available" | "Busy" | "On Site" | "Leave" = "Available";
      if (hasTodayInstallation) {
        status = "On Site";
      } else if (activeProjCount >= 2) {
        status = "Busy";
      }

      // Mock completion progress
      const completionPct = activeProjCount > 0 ? 80 : 100;

      return {
        ...eng,
        assignedProjectsCount: activeProjCount,
        todayTasksCount: todayTasks,
        status,
        completionPct,
      };
    });
  }, [cityEngineers, cityProjects, cityReminders]);

  // 8. Notifications Panel data (Callbacks, Pending Quotations, Overdue invoices, etc.)
  const notificationsList = useMemo(() => {
    const list: Array<{ id: string; title: string; desc: string; type: "alert" | "info" | "warning" }> = [];

    // Follow-ups pending
    const pendingFollowups = cityLeads.filter(
      (l) => l.currentStage === "LEAD_REGISTRATION" || l.currentStage === "QUALIFIED",
    );
    if (pendingFollowups.length > 0) {
      list.push({
        id: "followups",
        title: "Callback Pending",
        desc: `${pendingFollowups.length} leads require follow-up calls today.`,
        type: "warning",
      });
    }

    // Pending Quotations
    const pendingQuotes = cityProjects
      .flatMap((p) => p.quotations || [])
      .filter((q) => q.status === "DRAFT" || q.status === "ISSUED");
    if (pendingQuotes.length > 0) {
      list.push({
        id: "quotes",
        title: "Draft Quotations Pending",
        desc: `${pendingQuotes.length} quotations awaiting approval or dispatch.`,
        type: "info",
      });
    }

    // Upcoming installations requiring engineers
    const unassignedInstallations = cityProjects.filter(
      (p) =>
        p.status === "ACTIVE" &&
        p.customer?.currentStage === "INSTALLATION_IN_PROGRESS" &&
        !p.assignedEngineerId,
    );
    if (unassignedInstallations.length > 0) {
      list.push({
        id: "engineer_assignment",
        title: "Engineer Required",
        desc: `${unassignedInstallations.length} projects need an engineer assignment.`,
        type: "alert",
      });
    }

    // Overdue Payments
    const overdueInvoices = cityInvoices.filter((inv) => inv.status === "PENDING" && new Date(inv.createdAt).getTime() < now.getTime() - 15 * 24 * 60 * 60 * 1000);
    if (overdueInvoices.length > 0) {
      list.push({
        id: "payments",
        title: "Overdue Payments",
        desc: `${overdueInvoices.length} invoices are past due in the branch.`,
        type: "alert",
      });
    }

    return list;
  }, [cityLeads, cityProjects, cityInvoices]);

  // Timeline feed (city activities only)
  const cityActivities = useMemo(() => {
    const list: any[] = [];

    cityLeads.slice(0, 5).forEach((l) => {
      list.push({
        id: `lead-${l.id}`,
        title: "New Lead Created",
        desc: `${l.name} registered from ${l.source}.`,
        time: new Date(l.createdAt),
        type: "lead",
      });
    });

    cityProjects.slice(0, 5).forEach((p) => {
      list.push({
        id: `project-${p.id}`,
        title: "Project Initiated",
        desc: `Project code ${p.projectCode} has been created for ${p.customer?.name}.`,
        time: new Date(p.createdAt),
        type: "project",
      });
    });

    cityPayments.slice(0, 5).forEach((pay) => {
      list.push({
        id: `payment-${pay.id}`,
        title: "Inbound Payment Logged",
        desc: `Received ₹${Number(pay.amount).toLocaleString("en-IN")} via ${pay.paymentMode}.`,
        time: new Date(pay.paidAt),
        type: "payment",
      });
    });

    return list.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 8);
  }, [cityLeads, cityProjects, cityPayments]);

  // Currency formats
  const formatCurrency = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString("en-IN")}`;
  };

  const getNormalizedStageLabel = (stage: string) => {
    const labelMap: Record<string, string> = {
      LEAD_REGISTRATION: "Lead Registration",
      QUALIFIED: "Qualified",
      SITE_VISIT_SCHEDULED: "Site Visit Scheduled",
      SITE_VISIT_COMPLETED: "Site Visit Completed",
      QUOTATION_DRAFTED: "Quotation Drafted",
      QUOTATION_APPROVED: "Quotation Approved",
      INVOICE_GENERATED: "Invoice Issued",
      INVOICE_ISSUED: "Invoice Issued",
      INSTALLATION_IN_PROGRESS: "Installation Started",
      INSTALLATION_STARTED: "Installation Started",
      INSTALLATION_COMPLETED: "Installation Completed",
      RECONCILIATION_PENDING: "Material Reconciliation",
      MATERIAL_RECONCILIATION: "Material Reconciliation",
      SERVICE_MAINTENANCE: "Service & Maintenance",
      LOST: "Lost",
    };
    return labelMap[stage] || stage;
  };

  // Helper to compute stage progress percentage
  const getStageProgress = (stage: string) => {
    const stages = [
      "LEAD_REGISTRATION",
      "QUALIFIED",
      "SITE_VISIT_SCHEDULED",
      "SITE_VISIT_COMPLETED",
      "QUOTATION_DRAFTED",
      "QUOTATION_APPROVED",
      "INVOICE_GENERATED",
      "INVOICE_ISSUED",
      "INSTALLATION_IN_PROGRESS",
      "INSTALLATION_STARTED",
      "INSTALLATION_COMPLETED",
      "RECONCILIATION_PENDING",
      "MATERIAL_RECONCILIATION",
      "SERVICE_MAINTENANCE",
    ];

    let normalized = stage;
    if (stage === "INVOICE_ISSUED") normalized = "INVOICE_GENERATED";
    else if (stage === "INSTALLATION_STARTED") normalized = "INSTALLATION_IN_PROGRESS";
    else if (stage === "MATERIAL_RECONCILIATION") normalized = "RECONCILIATION_PENDING";

    const idx = stages.indexOf(normalized);
    if (idx === -1) return 0;
    return Math.round(((idx + 1) / stages.length) * 100);
  };

  const maxVal = Math.max(...chartData.values, 10);

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 dark:bg-slate-950 p-4 pb-20 pt-15 md:pt-4 select-none animate-in fade-in duration-200">
      
      {/* HEADER SECTION */}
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
            Welcome back. Managing: <span className="text-[#1d6fa4] font-bold">{myCityName}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 dark:text-slate-300">
          <Calendar size={14} className="text-[#1d6fa4]" />
          <span>{formattedDate}</span>
          <span className="text-gray-300 dark:text-slate-700">|</span>
          <Clock size={14} className="text-gray-455 dark:text-slate-500" />
          <span className="font-mono">{formattedTime}</span>
        </div>
      </header>

      {/* FIRST ROW: Operational KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        
        {/* New Leads Today */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              New Leads Today
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.leadsToday}
            </span>
            <span className="flex items-center gap-1 text-[9px] font-bold mt-2">
              {kpis.leadsTrend.up ? (
                <span className="text-emerald-500 flex items-center gap-0.5">
                  <TrendingUp size={10} /> {kpis.leadsTrend.val}%
                </span>
              ) : (
                <span className="text-rose-500 flex items-center gap-0.5">
                  <TrendingDown size={10} /> {kpis.leadsTrend.val}%
                </span>
              )}
              <span className="text-gray-400 dark:text-slate-500">vs yesterday</span>
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30 text-[#1d6fa4] transition-transform duration-300 group-hover:scale-105 shrink-0">
            <UserPlus size={16} />
          </div>
        </div>

        {/* Active Projects */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider truncate">
              Active Projects
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.activeProj}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Live installations
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <FolderKanban size={16} />
          </div>
        </div>

        {/* Pending Quotations */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Pending Quotations
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.pendingQuotes}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Draft / Issued status
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <FileText size={16} />
          </div>
        </div>

        {/* Pending Payments */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Pending Payments
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.pendingPay}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Unpaid branch invoices
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/30 text-purple-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <Landmark size={16} />
          </div>
        </div>

        {/* Scheduled Today */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-450 dark:text-slate-500 uppercase tracking-wider truncate">
              Scheduled Today
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.installationsToday}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Installations today
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 dark:bg-pink-950/30 text-pink-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <ClipboardList size={16} />
          </div>
        </div>

        {/* Tasks Due Today */}
        <div className="group flex items-center justify-between rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider truncate">
              Tasks Due Today
            </span>
            <span className="mt-1.5 text-2xl font-extrabold text-gray-900 dark:text-slate-100 leading-none">
              {kpis.tasksToday}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold mt-2.5">
              Callbacks & reviews
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
            <CheckCircle2 size={16} />
          </div>
        </div>

      </section>

      {/* SECOND ROW: Chart & Pipeline Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: City Performance Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
                  Branch Performance Trends
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500 font-semibold mt-0.5">
                  Operations performance analytics for {myCity?.name}
                </p>
              </div>

              {/* Chart Interval Selectors */}
              <div className="flex items-center gap-1 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 p-1 rounded-xl">
                {(["Week", "Month", "Year"] as const).map((interval) => (
                  <button
                    key={interval}
                    onClick={() => {
                      setChartInterval(interval);
                      setHoveredPoint(null);
                    }}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all border-none cursor-pointer ${
                      chartInterval === interval
                        ? "bg-white dark:bg-slate-850 text-gray-900 dark:text-white shadow-xs"
                        : "text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 bg-transparent"
                    }`}
                  >
                    {interval}
                  </button>
                ))}
              </div>
            </div>

            {/* Metrics sub tabs */}
            <div className="flex flex-wrap gap-2 mt-4 border-b border-gray-100 dark:border-slate-800/80 pb-3">
              {(["Leads", "Projects", "Revenue", "Installations"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveChartTab(tab);
                    setHoveredPoint(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all border cursor-pointer ${
                    activeChartTab === tab
                      ? "bg-[#1d6fa4]/10 text-[#1d6fa4] border-[#1d6fa4]/20"
                      : "bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-55 dark:hover:bg-slate-850"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Area Chart */}
          <div className="h-64 mt-6 relative">
            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 1, 2, 3, 4].map((v) => (
                <line
                  key={v}
                  x1="0"
                  y1={40 * v}
                  x2="500"
                  y2={40 * v}
                  stroke="rgba(0,0,0,0.03)"
                  className="dark:stroke-slate-800/40"
                  strokeWidth="1"
                />
              ))}

              {/* Chart Path and Area */}
              {chartData.values.length > 1 && (() => {
                const points = chartData.values.map((val, idx) => {
                  const x = (idx / (chartData.values.length - 1)) * 500;
                  const y = 180 - (val / maxVal) * 160;
                  return { x, y, value: val, label: chartData.labels[idx] };
                });

                const dLine = points.reduce(
                  (acc, p, i) =>
                    i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`,
                  "",
                );
                const dArea = `${dLine} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

                return (
                  <>
                    <path d={dArea} fill="url(#areaGrad)" />
                    <path
                      d={dLine}
                      fill="none"
                      stroke="#1d6fa4"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* Interactive dots */}
                    {points.map((p, idx) => (
                      <circle
                        key={idx}
                        cx={p.x}
                        cy={p.y}
                        r={hoveredPoint?.idx === idx ? 5 : 3.5}
                        fill={hoveredPoint?.idx === idx ? "#1d6fa4" : "#ffffff"}
                        stroke="#1d6fa4"
                        strokeWidth="2"
                        className="transition-all duration-100 cursor-pointer dark:fill-slate-900"
                        onMouseEnter={() => setHoveredPoint({ ...p, idx })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    ))}
                  </>
                );
              })()}
            </svg>

            {/* Custom Tooltip */}
            {hoveredPoint && (
              <div
                className="absolute z-10 bg-gray-900 dark:bg-slate-800 text-white rounded-lg p-2 text-[10px] font-bold shadow-lg pointer-events-none -translate-x-1/2 -translate-y-full"
                style={{
                  left: `${(hoveredPoint.idx / (chartData.values.length - 1)) * 100}%`,
                  top: `${180 - (hoveredPoint.value / maxVal) * 160 - 10}px`,
                }}
              >
                <div className="text-gray-400">{hoveredPoint.label}</div>
                <div className="mt-0.5 text-xs">
                  {activeChartTab === "Revenue" ? formatCurrency(hoveredPoint.value) : `${hoveredPoint.value} ${activeChartTab}`}
                </div>
              </div>
            )}
          </div>

          {/* X Axis Labels */}
          <div className="flex justify-between mt-2 px-1 text-[10px] font-bold text-gray-400 dark:text-slate-500">
            {chartData.labels.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Pipeline Summary */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Pipeline Stage Summary
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Active clients distribution in {myCity?.name}
            </p>
          </div>

          <div className="space-y-3 mt-5 flex-1 max-h-72 overflow-y-auto scrollbar-thin">
            {pipelineStagesOverview.map((stage) => (
              <div key={stage.key} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-gray-700 dark:text-slate-300">
                  <span className="truncate pr-2">{stage.label}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-gray-455">{stage.count} leads</span>
                    <span className="text-gray-300 dark:text-slate-700">•</span>
                    <span className="text-gray-900 dark:text-slate-100 font-extrabold">{stage.percentage}%</span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${stage.color}`}
                    style={{ width: `${stage.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* THIRD ROW: Recent Leads */}
      <section
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs"
      >
        <div className="p-5 border-b border-gray-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Recent Leads Registered
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Newly onboarded customer profiles in this city
            </p>
          </div>
          <Link
            href="/leads"
            className="text-xs text-[#1d6fa4] hover:text-[#15537c] font-bold transition-all hover:underline"
          >
            Manage Leads Panel
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-slate-950/40 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Location / Area</th>
                <th className="py-3.5 px-4">Lead Source</th>
                <th className="py-3.5 px-4">Current Stage</th>
                <th className="py-3.5 px-4">Assigned Agent</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {cityLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400 dark:text-slate-500 font-semibold">
                    No leads registered in this city yet.
                  </td>
                </tr>
              ) : (
                cityLeads.slice(0, 6).map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-gray-900 dark:text-slate-100">
                      {lead.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium">{lead.phone}</td>
                    <td className="py-3.5 px-4 max-w-[150px] truncate">{lead.address || "Tamil Nadu"}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block rounded-md bg-gray-100 dark:bg-slate-800 px-2 py-0.5 text-[9px] font-extrabold uppercase text-gray-600 dark:text-slate-400">
                        {lead.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block rounded-full bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 px-2.5 py-0.5 text-[9px] font-bold text-[#1d6fa4] uppercase tracking-wide">
                        {getNormalizedStageLabel(lead.currentStage)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{lead.assignedUser?.name || "Unassigned"}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1">
                        <span className={`h-1.5 w-1.5 rounded-full ${lead.currentStage === "LOST" ? "bg-rose-500" : "bg-emerald-500"}`} />
                        <span className="text-[10px] font-bold text-gray-600 dark:text-slate-400">
                          {lead.currentStage === "LOST" ? "Inactive" : "Active"}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        href={`/leads?id=${lead.id}`}
                        className="inline-flex items-center gap-0.5 rounded-lg border border-gray-200 dark:border-slate-800 hover:border-[#1d6fa4] dark:hover:border-[#1d6fa4] bg-white dark:bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-gray-600 dark:text-slate-300 hover:text-[#1d6fa4] dark:hover:text-[#1d6fa4] transition-all"
                      >
                        Details
                        <ExternalLink size={10} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* FOURTH ROW: Active Projects Grid */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
            Active Projects Pipeline
          </h3>
          <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
            Operational installation projects in this city
          </p>
        </div>

        {cityProjects.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 text-center text-gray-400 dark:text-slate-500 font-semibold text-xs shadow-xs">
            No active project pipelines found for this city.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {cityProjects.slice(0, 8).map((proj) => {
              const progress = getStageProgress(proj.customer?.currentStage || "");
              return (
                <div
                  key={proj.id}
                  className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="space-y-3.5">
                    {/* Code & capacity */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-gray-400 dark:text-slate-500">
                        {proj.projectCode}
                      </span>
                      <span className="inline-block rounded-md bg-[#1d6fa4]/10 dark:bg-[#1d6fa4]/20 border border-[#1d6fa4]/20 px-2 py-0.5 text-[9px] font-extrabold text-[#1d6fa4]">
                        {proj.systemKw} kW
                      </span>
                    </div>

                    {/* Customer */}
                    <div>
                      <h4 className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                        {proj.customer?.name}
                      </h4>
                      <p className="text-[10px] font-bold text-gray-450 dark:text-slate-500 truncate mt-0.5">
                        Engineer: {proj.assignedEngineer?.name || "Unassigned"}
                      </p>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                        <span>Stage Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-1 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-[#1d6fa4] rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-slate-800/80 pt-3 mt-4 flex items-center justify-between">
                    <span className="inline-block rounded-full bg-gray-50 dark:bg-slate-950 px-2.5 py-0.5 border border-gray-200 dark:border-slate-800 text-[9px] font-bold text-gray-600 dark:text-slate-400 uppercase">
                      {proj.status}
                    </span>
                    <Link
                      href={`/projects?id=${proj.id}`}
                      className="text-[10px] font-bold text-[#1d6fa4] hover:text-[#15537c] transition-all flex items-center gap-0.5"
                    >
                      Quick View
                      <ChevronRight size={10} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* FIFTH ROW & SIXTH ROW: Installations & Payments */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Today's Installations */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800/80">
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Today's Scheduled Installations
            </h3>
            <p className="text-[11px] text-gray-455 dark:text-slate-500 font-semibold mt-0.5">
              Installation site dispatches scheduled for today
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-slate-950/40 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Engineer</th>
                  <th className="py-3.5 px-4">Scheduled Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                {todayInstallations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold">
                      No installation tasks scheduled for today.
                    </td>
                  </tr>
                ) : (
                  todayInstallations.map((inst: any) => (
                    <tr key={inst.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                      <td className="py-3 px-5 font-bold text-gray-900 dark:text-slate-100">
                        {inst.customerName}
                      </td>
                      <td className="py-3 px-4 truncate max-w-[120px]">{inst.location}</td>
                      <td className="py-3 px-4 font-semibold">{inst.assignedEngineer}</td>
                      <td className="py-3 px-4 font-mono font-medium">
                        {new Date(inst.installationDate).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded-full bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 px-2 py-0.5 text-[9px] font-bold text-amber-600">
                          {inst.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right font-mono font-bold text-[#1d6fa4]">
                        {inst.phone}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending Inbound Payments */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800/80">
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Pending Branch Invoices
            </h3>
            <p className="text-[11px] text-gray-455 dark:text-slate-500 font-semibold mt-0.5">
              Outstanding invoices waiting for inbound payment
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-slate-950/40 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold text-gray-455 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Invoice #</th>
                  <th className="py-3.5 px-4">Amount Due</th>
                  <th className="py-3.5 px-4">Issue Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                {pendingPaymentsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold">
                      All invoices for this branch have been paid.
                    </td>
                  </tr>
                ) : (
                  pendingPaymentsList.slice(0, 5).map((inv: any) => (
                    <tr key={inv.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-850/20 text-gray-700 dark:text-slate-350 transition-colors">
                      <td className="py-3 px-5 font-bold text-gray-900 dark:text-slate-100">
                        {inv.customerName}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium">{inv.invoiceNumber}</td>
                      <td className="py-3 px-4 font-bold text-gray-900 dark:text-slate-100">
                        {formatCurrency(Number(inv.amount))}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-500 dark:text-slate-400">
                        {new Date(inv.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                          inv.status === "PARTIALLY_PAID"
                            ? "bg-blue-50 dark:bg-blue-950/20 border border-blue-150 dark:border-blue-900 text-blue-600"
                            : "bg-amber-50 dark:bg-amber-950/20 border border-amber-150 dark:border-amber-900 text-amber-600"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <Link
                          href={`/payments?id=${inv.id}`}
                          className="text-[10px] font-bold text-[#1d6fa4] hover:text-[#15537c] hover:underline"
                        >
                          View / Log
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </section>

      {/* SEVENTH ROW: Engineers Overview */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
            Site Engineers Work Status
          </h3>
          <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
            Active staff status and dispatches in {myCity?.name}
          </p>
        </div>

        {engineersStatusList.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 text-center text-gray-400 dark:text-slate-500 font-semibold text-xs shadow-xs">
            No Site Engineers registered for this branch.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {engineersStatusList.map((eng: any) => (
              <div
                key={eng.id}
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-[#1d6fa4]/10 dark:bg-[#1d6fa4]/20 text-[#1d6fa4] font-extrabold flex items-center justify-center text-sm">
                    {eng.name.split(" ").map((n: string) => n[0]).join("")}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                      {eng.name}
                    </h4>
                    <p className="text-[10px] font-mono text-gray-400 dark:text-slate-500 mt-0.5">
                      {eng.phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 dark:border-slate-800/80 py-3.5 my-3.5">
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                      Active Projects
                    </span>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-slate-100 mt-0.5">
                      {eng.assignedProjectsCount}
                    </p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                      Today's Tasks
                    </span>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-slate-100 mt-0.5">
                      {eng.todayTasksCount}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${
                    eng.status === "On Site"
                      ? "bg-purple-50 dark:bg-purple-950/20 text-purple-600 border border-purple-100 dark:border-purple-900"
                      : eng.status === "Busy"
                        ? "bg-rose-50 dark:bg-rose-950/20 text-rose-600 border border-rose-100 dark:border-rose-900"
                        : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-100 dark:border-emerald-900"
                  }`}>
                    {eng.status}
                  </span>
                  <div className="flex items-center gap-1 text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase">
                    <span>Performance</span>
                    <span className="text-gray-900 dark:text-white font-extrabold">{eng.completionPct}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EIGHTH ROW & TIMELINE GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Tasks Checklist */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-4 border-b border-gray-100 dark:border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                <CheckSquare size={15} />
              </span>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Tasks & Reminders Checklist
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (cityLeads.length === 0) {
                    toast.error("Please add a lead first before creating a task");
                    return;
                  }
                  setTaskCustomer(cityLeads[0]?.id || "");
                  setIsAddTaskOpen(true);
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] text-white px-2.5 py-1 text-[10px] font-bold transition-all border-none"
              >
                <Plus size={12} />
                Add Task
              </button>
            </div>
          </div>

          {/* Sub tabs for Today, Upcoming, Overdue */}
          <div className="px-4 py-2 border-b border-gray-50 dark:border-slate-800/40 flex gap-2">
            {(["Today", "Upcoming", "Overdue"] as const).map((tab) => (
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

          <div className="p-4 divide-y divide-gray-100 dark:divide-slate-800/60 flex-1 max-h-72 overflow-y-auto scrollbar-thin">
            {activeTasksList.length === 0 ? (
              <div className="text-center py-12 text-gray-400 dark:text-slate-500 font-semibold text-xs">
                No active tasks found in this tab.
              </div>
            ) : (
              activeTasksList.map((task) => (
                <div key={task.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleTask(task)}
                      className="mt-0.5 cursor-pointer flex h-4 w-4 items-center justify-center rounded border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#1d6fa4] text-white"
                    >
                      {task.isCompleted && <Check size={11} className="stroke-[3] text-emerald-500" />}
                    </button>
                    <div>
                      <span className="text-xs font-bold text-gray-800 dark:text-slate-200">
                        {task.title}
                      </span>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400 dark:text-slate-500 font-semibold">
                        <span>{task.customerName}</span>
                        <span>•</span>
                        <span>{new Date(task.reminderDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity Timeline & Notifications */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[20px] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-slate-100">
              Branch Activity Timeline
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-500 font-semibold mt-0.5">
              Live updates recorded in {myCity?.name}
            </p>
          </div>

          <div className="space-y-4 mt-5 flex-1 max-h-80 overflow-y-auto scrollbar-thin">
            {cityActivities.length === 0 ? (
              <div className="text-center py-10 text-gray-455 dark:text-slate-500 font-semibold text-xs">
                No recent operations recorded today.
              </div>
            ) : (
              cityActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <span className="mt-0.5 p-1 rounded-lg bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-850 shrink-0">
                    {act.type === "lead" ? (
                      <UserPlus size={11} className="text-[#1d6fa4]" />
                    ) : act.type === "payment" ? (
                      <Landmark size={11} className="text-emerald-500" />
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
        </div>

      </section>

      {/* FLOAT ACTION DECK */}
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
                setIsAddLeadOpen(true);
                setShowQuickActions(false);
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-750 dark:text-slate-350 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <UserPlus size={14} className="text-[#1d6fa4]" />
              Add Lead
            </button>
            <button
              onClick={() => {
                setIsAddTaskOpen(true);
                setShowQuickActions(false);
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-750 dark:text-slate-350 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <CheckCircle2 size={14} className="text-amber-500" />
              Assign Task
            </button>
            <Link
              href="/pipeline"
              onClick={() => setShowQuickActions(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-750 dark:text-slate-350 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <FolderKanban size={14} className="text-emerald-500" />
              View Projects Pipeline
            </Link>
            <Link
              href="/payments"
              onClick={() => setShowQuickActions(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-750 dark:text-slate-350 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl cursor-pointer border-none bg-transparent text-left w-full"
            >
              <Landmark size={14} className="text-purple-500" />
              Record Inbound Payment
            </Link>
          </div>
        )}
      </div>

      {/* NOTIFICATIONS PANEL */}
      {notificationsList.length > 0 && (
        <aside className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400 font-extrabold text-sm mb-3">
            <AlertCircle size={16} />
            <h4>Branch Follow-up Alerts & Notifications</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {notificationsList.map((notif, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-xl p-3 shadow-xs"
              >
                <h5 className="text-[11px] font-extrabold text-gray-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${notif.type === "alert" ? "bg-rose-500" : notif.type === "warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                  {notif.title}
                </h5>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-semibold mt-1 leading-relaxed">
                  {notif.desc}
                </p>
              </div>
            ))}
          </div>
        </aside>
      )}

    </div>
  );
}
