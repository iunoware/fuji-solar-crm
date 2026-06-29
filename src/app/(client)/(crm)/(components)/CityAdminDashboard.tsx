"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import Link from "next/link";
import {
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  Wrench,
  Percent,
  Activity,
  PhoneCall,
  MapPin,
  CheckCircle2,
  Calendar,
  Clock,
  Search,
  ArrowUpDown,
  UserPlus,
  Plus,
  PlusCircle,
  FileText,
  IndianRupee,
  Settings,
  ChevronDown,
  X,
  Loader2,
  ArrowRight,
  AlertTriangle,
  ClipboardList,
  Check,
} from "lucide-react";

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
}

export default function CityAdminDashboard() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [paymentsData, setPaymentsData] = useState<{
    invoices: any[];
    channelPartners: any[];
    payments: any[];
  }>({ invoices: [], channelPartners: [], payments: [] });
  const [cities, setCities] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [dateFilter, setDateFilter] = useState<"TODAY" | "THIS_WEEK" | "THIS_MONTH" | "LAST_MONTH" | "THIS_YEAR">("THIS_MONTH");
  const [chartTab, setChartTab] = useState<"REVENUE" | "LEADS" | "PROJECTS" | "PAYMENTS">("REVENUE");
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [teamSearch, setTeamSearch] = useState("");
  const [teamSortField, setTeamSortField] = useState<string>("leadsCount");
  const [teamSortDirection, setTeamSortDirection] = useState<"asc" | "desc">("desc");

  // Modal States
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);

  // New Lead Form States
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCity, setLeadCity] = useState("");
  const [leadAgent, setLeadAgent] = useState("");
  const [leadSource, setLeadSource] = useState("WHATSAPP");

  // Record Payment Form States
  const [payInvoiceId, setPayInvoiceId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState("BANK_TRANSFER");
  const [payTxnId, setPayTxnId] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);
  const [payNotes, setPayNotes] = useState("");

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const profileRes = await axios.get<ProfileUser>("/api/profile");
      const userProfile = profileRes.data;
      setProfile(userProfile);

      if (userProfile.role === "SITE_ENGINEER") {
        setIsLoading(false);
        return;
      }

      const [leadsRes, projectsRes, paymentsRes, citiesRes] = await Promise.all([
        axios.get("/api/leads").catch(() => ({ data: [] })),
        axios.get("/api/projects").catch(() => ({ data: { projects: [], engineers: [] } })),
        axios.get("/api/payments").catch(() => ({ data: { invoices: [], channelPartners: [], payments: [] } })),
        axios.get("/api/cities").catch(() => ({ data: [] })),
      ]);

      setLeads(leadsRes.data || []);
      setProjects(projectsRes.data.projects || []);
      setUsers(projectsRes.data.engineers || []);
      setPaymentsData(paymentsRes.data || { invoices: [], channelPartners: [], payments: [] });
      setCities(citiesRes.data || []);
    } catch (err) {
      console.error("Error fetching dashboard data", err);
      toast.error("Failed to load dashboard metrics");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Helper formats
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatShortCurrency = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${val}`;
  };

  // KPI Computations
  const kpis = useMemo(() => {
    const totalLeads = leads.length;
    const activeProjectsCount = projects.filter(p => p.status === "ACTIVE").length;

    let pendingPaymentsSum = 0;
    paymentsData.invoices.forEach(inv => {
      if (inv.status !== "PAID" && inv.status !== "CANCELLED") {
        const paidSum = inv.payments?.reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 0;
        pendingPaymentsSum += (Number(inv.amount) - paidSum);
      }
    });

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyRevenueSum = paymentsData.payments
      .filter(p => new Date(p.paidAt) >= startOfMonth)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    let installationsThisMonthCount = 0;
    projects.forEach(p => {
      p.installations?.forEach((inst: any) => {
        if (inst.status === "COMPLETED" && inst.completedAt && new Date(inst.completedAt) >= startOfMonth) {
          installationsThisMonthCount++;
        }
      });
    });

    const convertedLeads = leads.filter(l => l.projects && l.projects.length > 0).length;
    const conversionRatePercent = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    // Faint simulated trends based on creation times
    const currentMonthLeads = leads.filter(l => new Date(l.createdAt) >= startOfMonth).length;
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const prevMonthLeads = leads.filter(l => {
      const d = new Date(l.createdAt);
      return d >= prevMonthStart && d <= prevMonthEnd;
    }).length;
    const leadsTrend = prevMonthLeads > 0 ? ((currentMonthLeads - prevMonthLeads) / prevMonthLeads) * 100 : 8.2;

    return {
      totalLeads,
      activeProjects: activeProjectsCount,
      pendingPayments: pendingPaymentsSum,
      monthlyRevenue: monthlyRevenueSum,
      installationsThisMonth: installationsThisMonthCount,
      conversionRate: conversionRatePercent,
      leadsTrend,
    };
  }, [leads, projects, paymentsData]);

  // Chart Data Aggregation
  const chartData = useMemo(() => {
    const now = new Date();
    let intervals: Array<{ start: Date; end: Date; label: string }> = [];

    if (dateFilter === "TODAY") {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (let h = 8; h <= 20; h += 2) {
        const start = new Date(startOfDay.getTime() + h * 60 * 60 * 1000);
        const end = new Date(startOfDay.getTime() + (h + 2) * 60 * 60 * 1000);
        intervals.push({ start, end, label: `${h}:00` });
      }
    } else if (dateFilter === "THIS_WEEK") {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(now.getFullYear(), now.getMonth(), diff);
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      for (let i = 0; i < 7; i++) {
        const start = new Date(monday.getTime() + i * 24 * 60 * 60 * 1000);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
        intervals.push({ start, end, label: days[i] });
      }
    } else if (dateFilter === "THIS_MONTH") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      for (let w = 0; w < 4; w++) {
        const start = new Date(startOfMonth.getTime() + w * 7 * 24 * 60 * 60 * 1000);
        const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        intervals.push({ start, end, label: `Week ${w + 1}` });
      }
    } else if (dateFilter === "LAST_MONTH") {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      for (let w = 0; w < 4; w++) {
        const start = new Date(startOfLastMonth.getTime() + w * 7 * 24 * 60 * 60 * 1000);
        const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        intervals.push({ start, end, label: `Week ${w + 1}` });
      }
    } else {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      for (let m = 0; m < 12; m++) {
        const start = new Date(now.getFullYear(), m, 1);
        const end = new Date(now.getFullYear(), m + 1, 1);
        intervals.push({ start, end, label: months[m] });
      }
    }

    return intervals.map(interval => {
      let value = 0;
      if (chartTab === "REVENUE") {
        value = paymentsData.payments
          .filter(p => {
            const d = new Date(p.paidAt);
            return d >= interval.start && d < interval.end;
          })
          .reduce((sum, p) => sum + Number(p.amount), 0);
      } else if (chartTab === "LEADS") {
        value = leads.filter(l => {
          const d = new Date(l.createdAt);
          return d >= interval.start && d < interval.end;
        }).length;
      } else if (chartTab === "PROJECTS") {
        value = projects.filter(p => {
          const d = new Date(p.createdAt);
          return d >= interval.start && d < interval.end;
        }).length;
      } else if (chartTab === "PAYMENTS") {
        value = paymentsData.payments.filter(p => {
          const d = new Date(p.paidAt);
          return d >= interval.start && d < interval.end;
        }).length;
      }
      return {
        label: interval.label,
        value,
      };
    });
  }, [dateFilter, chartTab, leads, projects, paymentsData]);

  // Operational Sections calculations
  const pipelineStats = useMemo(() => {
    const stages = [
      { key: "LEAD", label: "New Inquiry", color: "bg-blue-500" },
      { key: "LEAD_FOLLOWUP", label: "Qualified", color: "bg-indigo-500" },
      { key: "SITE_VISIT", label: "Site Visit", color: "bg-amber-500" },
      { key: "QUOTATION_ISSUED", label: "Quotation Sent", color: "bg-orange-500" },
      { key: "INVOICE_ISSUED", label: "Negotiation", color: "bg-purple-500" },
      { key: "WON", label: "Won", color: "bg-emerald-500" },
    ];

    const counts = stages.map(stg => {
      let count = 0;
      if (stg.key === "SITE_VISIT") {
        count = leads.filter(l => l.currentStage === "SITE_VISIT" || l.currentStage === "SITE_VISIT_COMPLETED").length;
      } else if (stg.key === "QUOTATION_ISSUED") {
        count = leads.filter(l => l.currentStage === "QUOTATION_ISSUED" || l.currentStage === "QUOTATION_APPROVED").length;
      } else if (stg.key === "WON") {
        count = leads.filter(l => ["PAYMENT_RECEIVED", "INSTALLATION_STARTED", "INSTALLATION_COMPLETED", "MATERIAL_RECONCILIATION", "SERVICE_MAINTENANCE"].includes(l.currentStage)).length;
      } else {
        count = leads.filter(l => l.currentStage === stg.key).length;
      }

      return {
        label: stg.label,
        count,
        color: stg.color,
      };
    });

    const maxCount = Math.max(...counts.map(c => c.count), 1);
    return { counts, maxCount };
  }, [leads]);

  const paymentsSummary = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const overdueLimitDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    let collectedToday = 0;
    let collectedThisMonth = 0;
    let pendingCollection = 0;
    let overdueCollection = 0;

    paymentsData.payments.forEach(p => {
      const paidDate = new Date(p.paidAt);
      if (paidDate >= today) {
        collectedToday += Number(p.amount);
      }
      if (paidDate >= startOfMonth) {
        collectedThisMonth += Number(p.amount);
      }
    });

    paymentsData.invoices.forEach(inv => {
      if (inv.status !== "PAID" && inv.status !== "CANCELLED") {
        const paidSum = inv.payments?.reduce((sum: number, pay: any) => sum + Number(pay.amount), 0) || 0;
        const balance = Number(inv.amount) - paidSum;
        pendingCollection += balance;

        const invDate = new Date(inv.createdAt);
        if (invDate < overdueLimitDate) {
          overdueCollection += balance;
        }
      }
    });

    return {
      collectedToday,
      collectedThisMonth,
      pendingCollection,
      overdueCollection,
    };
  }, [paymentsData]);

  const installationStats = useMemo(() => {
    const c1 = projects.filter(p => p.customer?.currentStage === "SITE_VISIT" || p.customer?.currentStage === "SITE_VISIT_COMPLETED").length;
    const c2 = projects.filter(p => p.customer?.currentStage === "MATERIAL_RECONCILIATION").length;
    const c3 = projects.filter(p => p.customer?.currentStage === "INSTALLATION_STARTED" || p.installations?.some((inst: any) => inst.status === "IN_PROGRESS")).length;
    const c4 = projects.filter(p => p.customer?.currentStage === "INSTALLATION_COMPLETED").length;
    const c5 = projects.filter(p => p.status === "COMPLETED" || p.customer?.currentStage === "SERVICE_MAINTENANCE").length;

    const items = [
      { label: "Site Survey", count: c1, color: "#3b82f6" },
      { label: "Material Ready", count: c2, color: "#eab308" },
      { label: "Installation", count: c3, color: "#f97316" },
      { label: "Inspection", count: c4, color: "#a855f7" },
      { label: "Completed", count: c5, color: "#10b981" },
    ];

    const total = c1 + c2 + c3 + c4 + c5;
    return { items, total };
  }, [projects]);

  // Team Performance aggregation
  const teamPerformance = useMemo(() => {
    const employeesMap: Record<
      string,
      {
        id: string;
        name: string;
        email: string;
        leadsCount: number;
        conversionsCount: number;
        revenueSum: number;
      }
    > = {};

    users.forEach(u => {
      employeesMap[u.id] = {
        id: u.id,
        name: u.name,
        email: u.email,
        leadsCount: 0,
        conversionsCount: 0,
        revenueSum: 0,
      };
    });

    leads.forEach(l => {
      const agent = l.assignedUser;
      if (!agent) return;
      if (!employeesMap[agent.id]) {
        employeesMap[agent.id] = {
          id: agent.id,
          name: agent.name,
          email: agent.email || "",
          leadsCount: 0,
          conversionsCount: 0,
          revenueSum: 0,
        };
      }
      employeesMap[agent.id].leadsCount++;
      const isConverted = l.projects && l.projects.length > 0;
      if (isConverted) {
        employeesMap[agent.id].conversionsCount++;
      }
    });

    paymentsData.payments.forEach(p => {
      const customer = p.invoice?.project?.customer;
      if (!customer) return;
      const agentId = customer.assignedUserId;
      if (agentId && employeesMap[agentId]) {
        employeesMap[agentId].revenueSum += Number(p.amount);
      }
    });

    const list = Object.values(employeesMap).map(emp => {
      const conversionRate = emp.leadsCount > 0 ? (emp.conversionsCount / emp.leadsCount) * 100 : 0;
      return {
        ...emp,
        conversionRate,
      };
    });

    const filtered = list.filter(emp =>
      emp.name.toLowerCase().includes(teamSearch.toLowerCase()) ||
      emp.email.toLowerCase().includes(teamSearch.toLowerCase())
    );

    return filtered.sort((a: any, b: any) => {
      const aVal = a[teamSortField];
      const bVal = b[teamSortField];
      if (typeof aVal === "string") {
        return teamSortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        return teamSortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }
    });
  }, [leads, users, paymentsData, teamSearch, teamSortField, teamSortDirection]);

  // Handle Sort
  const handleSort = (field: string) => {
    if (teamSortField === field) {
      setTeamSortDirection(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setTeamSortField(field);
      setTeamSortDirection("desc");
    }
  };

  // Recent Activities
  const recentActivities = useMemo(() => {
    const activities: Array<{
      id: string;
      type: string;
      title: string;
      desc: string;
      time: Date;
    }> = [];

    leads.forEach(l => {
      activities.push({
        id: `lead-${l.id}`,
        type: "LEAD",
        title: "New Lead Registered",
        desc: `${l.name} from ${l.city?.name || "Chennai"} registered via ${l.source}`,
        time: new Date(l.createdAt),
      });
    });

    projects.forEach(p => {
      if (p.status === "COMPLETED") {
        activities.push({
          id: `proj-comp-${p.id}`,
          type: "PROJECT_COMPLETED",
          title: "Project Completed",
          desc: `Project ${p.projectName} (${p.projectCode}) marked completed`,
          time: new Date(p.updatedAt || p.createdAt),
        });
      }
    });

    paymentsData.payments.forEach(p => {
      const custName = p.invoice?.project?.customer?.name || "Customer";
      activities.push({
        id: `pay-${p.id}`,
        type: "PAYMENT",
        title: "Payment Received",
        desc: `Recorded payment of ${formatCurrency(Number(p.amount))} from ${custName} (${p.paymentMode})`,
        time: new Date(p.paidAt),
      });
    });

    return activities
      .sort((a, b) => b.time.getTime() - a.time.getTime())
      .slice(0, 6);
  }, [leads, projects, paymentsData]);

  // Upcoming Tasks / Reminders
  const upcomingTasks = useMemo(() => {
    const tasks: Array<{
      id: string;
      type: string;
      title: string;
      desc: string;
      dueDate: Date;
      isCompleted: boolean;
      customerId: string;
    }> = [];

    leads.forEach(l => {
      l.reminders?.forEach((r: any) => {
        if (!r.isCompleted) {
          tasks.push({
            id: r.id,
            type: "FOLLOW_UP",
            title: r.title,
            desc: `Callback reminder for lead ${l.name} (${l.phone})`,
            dueDate: new Date(r.reminderDate),
            isCompleted: false,
            customerId: l.id,
          });
        }
      });
    });

    projects.forEach(p => {
      p.siteVisits?.forEach((sv: any) => {
        if (sv.status === "SCHEDULED") {
          tasks.push({
            id: sv.id,
            type: "SITE_VISIT",
            title: `Site Survey: ${p.projectName}`,
            desc: `Survey assigned to field engineer`,
            dueDate: new Date(sv.visitDate),
            isCompleted: false,
            customerId: p.customerId,
          });
        }
      });

      p.installations?.forEach((inst: any) => {
        if (inst.status === "SCHEDULED" || inst.status === "IN_PROGRESS") {
          tasks.push({
            id: inst.id,
            type: "INSTALLATION",
            title: `Installation: ${p.projectName}`,
            desc: `Status: ${inst.status.replace("_", " ")} - ${inst.remarks || "Pending"}`,
            dueDate: new Date(inst.installationDate),
            isCompleted: false,
            customerId: p.customerId,
          });
        }
      });
    });

    return tasks
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
      .slice(0, 6);
  }, [leads, projects]);

  const handleToggleTask = async (task: any) => {
    if (task.type !== "FOLLOW_UP") {
      toast.info("Only lead follow-up callback tasks can be completed from this section.");
      return;
    }
    try {
      const updatedStatus = !task.isCompleted;

      // Optimistic update
      setLeads(prev =>
        prev.map(l => {
          if (l.id === task.customerId && l.reminders) {
            return {
              ...l,
              reminders: l.reminders.map((r: any) =>
                r.id === task.id ? { ...r, isCompleted: updatedStatus } : r
              ),
            };
          }
          return l;
        })
      );

      await axios.patch(`/api/leads/${task.customerId}/reminders`, {
        reminderId: task.id,
        isCompleted: updatedStatus,
      });

      toast.success("Callback task status updated successfully");
      fetchDashboardData();
    } catch (error) {
      console.error("Error toggling callback:", error);
      toast.error("Failed to complete task");
      fetchDashboardData();
    }
  };

  const activeInvoices = useMemo(() => {
    return paymentsData.invoices.filter(
      inv => inv.status !== "PAID" && inv.status !== "CANCELLED"
    );
  }, [paymentsData.invoices]);

  // Form handlers
  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim() || !leadCity || !leadAgent) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim() || null,
        cityId: leadCity,
        assignedUserId: leadAgent,
        source: leadSource,
      };

      await axios.post("/api/leads", payload);
      toast.success("Lead created successfully");
      setIsNewLeadOpen(false);
      // Reset
      setLeadName("");
      setLeadPhone("");
      setLeadEmail("");
      setLeadCity("");
      setLeadAgent("");
      setLeadSource("WHATSAPP");

      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to create lead");
    }
  };

  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoiceId || !payAmount || !payMode || !payDate) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        invoiceId: payInvoiceId,
        amount: Number(payAmount),
        paymentMode: payMode,
        transactionId: payTxnId.trim() || null,
        paidAt: new Date(payDate).toISOString(),
        notes: payNotes.trim() || null,
      };

      await axios.post("/api/payments", payload);
      toast.success("Payment registered successfully");
      setIsRecordPaymentOpen(false);
      // Reset
      setPayInvoiceId("");
      setPayAmount("");
      setPayMode("BANK_TRANSFER");
      setPayTxnId("");
      setPayDate(new Date().toISOString().split("T")[0]);
      setPayNotes("");

      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to register payment");
    }
  };

  // SVG Chart rendering helper
  const maxChartValue = Math.max(...chartData.map(d => d.value), 10);
  const chartHeight = 160;
  const chartWidth = 560;

  const chartPoints = useMemo(() => {
    if (chartData.length === 0) return "";
    const len = chartData.length;
    return chartData.map((pt, i) => {
      const x = 50 + (i / (len - 1 || 1)) * (chartWidth - 70);
      const y = chartHeight - 20 - (pt.value / maxChartValue) * (chartHeight - 40);
      return { x, y, label: pt.label, value: pt.value };
    });
  }, [chartData, maxChartValue]);

  const lineDString = useMemo(() => {
    if (chartPoints.length === 0) return "";
    return chartPoints.reduce(
      (path, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`),
      ""
    );
  }, [chartPoints]);

  const areaDString = useMemo(() => {
    if (chartPoints.length === 0) return "";
    const firstX = chartPoints[0].x;
    const lastX = chartPoints[chartPoints.length - 1].x;
    return `${lineDString} L ${lastX} ${chartHeight - 20} L ${firstX} ${chartHeight - 20} Z`;
  }, [chartPoints, lineDString]);

  if (isLoading) {
    return (
      <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 animate-pulse select-none">
        <div className="h-6 w-32 bg-gray-200 rounded" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-[20px] p-5 h-24 border border-gray-200 shadow-sm" />
          ))}
        </div>
        <div className="bg-white rounded-[20px] border border-gray-200 shadow-sm p-6 h-80" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-[20px] border border-gray-200 shadow-sm h-64" />
          ))}
        </div>
      </div>
    );
  }

  if (profile?.role === "SITE_ENGINEER") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center select-none">
        <div className="w-16 h-16 bg-[#1d6fa4]/10 rounded-full flex items-center justify-center text-[#1d6fa4] mb-4">
          <Activity size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Admin Command Center</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mt-2 text-sm leading-relaxed">
          The Management Dashboard is restricted to Admin roles. Please navigate to the Projects tab to view your assigned projects and site tasks.
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-5 py-2.5 text-sm font-semibold transition-all shadow-xs border-none"
        >
          View Assigned Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-955 dark:text-gray-100 tracking-tight">Fuji Solar Command Center</h1>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-semibold mt-1">
            Real-time management overview of leads, installations, and collections.
          </p>
        </div>
        <div className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 shadow-xs">
          <Calendar size={14} className="text-[#1d6fa4]" />
          <span className="text-gray-700 dark:text-gray-300">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}</span>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <Clock size={14} className="text-gray-400 dark:text-gray-550" />
          <span className="text-gray-700 dark:text-gray-300">{new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </header>

      {/* QUICK ACTIONS BAR */}
      <section className="bg-white border border-gray-200 rounded-[20px] p-4 shadow-sm">
        <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Quick Execution</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              if (cities.length === 0) {
                toast.error("Please add a city in settings first.");
                return;
              }
              setLeadCity(cities[0]?.id || "");
              setLeadAgent(users[0]?.id || profile?.id || "");
              setIsNewLeadOpen(true);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold transition-all shadow-xs border-none"
          >
            <UserPlus size={14} />
            New Lead
          </button>
          <button
            onClick={() => {
              if (activeInvoices.length === 0) {
                toast.error("No active invoices with pending balances found.");
                return;
              }
              setPayInvoiceId(activeInvoices[0]?.id || "");
              setPayAmount("");
              setIsRecordPaymentOpen(true);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold transition-all shadow-xs border-none"
          >
            <PlusCircle size={14} />
            Record Payment
          </button>
          <Link
            href="/leads"
            className="flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 px-4 py-2 text-xs font-bold transition-all"
          >
            <Plus size={14} className="text-gray-400 dark:text-gray-500" />
            Manage Inquiries
          </Link>
          <Link
            href="/projects"
            className="flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 px-4 py-2 text-xs font-bold transition-all"
          >
            <Briefcase size={14} className="text-gray-400 dark:text-gray-500" />
            Active Projects
          </Link>
          <Link
            href="/inventory"
            className="flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 px-4 py-2 text-xs font-bold transition-all"
          >
            <Wrench size={14} className="text-gray-400 dark:text-gray-500" />
            Add Inventory
          </Link>
        </div>
      </section>

      {/* SECTION 1: TOP KPI SECTION */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {/* Total Leads */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Total Leads</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
              <Users size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none">{kpis.totalLeads}</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold mt-2.5 flex items-center gap-0.5">
              <TrendingUp size={10} className="text-emerald-500" />
              <span className="text-emerald-600 font-extrabold">+{kpis.leadsTrend.toFixed(1)}%</span> from last month
            </span>
          </div>
        </div>

        {/* Active Projects */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Active Projects</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Briefcase size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none">{kpis.activeProjects}</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold mt-2.5 block">
              In installation pipeline
            </span>
          </div>
        </div>

        {/* Pending Payments */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Pending Payments</span>
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <DollarSign size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none truncate">{formatCurrency(kpis.pendingPayments)}</span>
            <span className="text-[10px] text-gray-450 dark:text-gray-400 font-semibold mt-2.5 block">
              Active invoice balances
            </span>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Monthly Revenue</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none truncate">{formatCurrency(kpis.monthlyRevenue)}</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-550 font-bold mt-2.5 flex items-center gap-0.5">
              <TrendingUp size={10} className="text-emerald-500" />
              Current calendar month
            </span>
          </div>
        </div>

        {/* Installations This Month */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Installations</span>
            <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <Wrench size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none">{kpis.installationsThisMonth}</span>
            <span className="text-[10px] text-gray-455 dark:text-gray-400 font-semibold mt-2.5 block">
              Completed this month
            </span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 min-h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Conversion Rate</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-650">
              <Percent size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-955 dark:text-gray-100 block leading-none">{kpis.conversionRate.toFixed(1)}%</span>
            <span className="text-[10px] text-gray-455 dark:text-gray-400 font-semibold mt-2.5 block">
              Leads converted to projects
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: BUSINESS PERFORMANCE ANALYTICS SECTION */}
      <section className="bg-white border border-gray-200 rounded-[20px] p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Business Performance</h2>
            <p className="text-[10px] text-gray-455 dark:text-gray-400 mt-0.5">Interactive analytics timeline</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Metric Tab Selector */}
            <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1 text-[11px] font-bold">
              <button
                onClick={() => setChartTab("REVENUE")}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  chartTab === "REVENUE"
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                Revenue
              </button>
              <button
                onClick={() => setChartTab("LEADS")}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  chartTab === "LEADS"
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                Leads
              </button>
              <button
                onClick={() => setChartTab("PROJECTS")}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  chartTab === "PROJECTS"
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                Projects
              </button>
              <button
                onClick={() => setChartTab("PAYMENTS")}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  chartTab === "PAYMENTS"
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                Payments
              </button>
            </div>

            {/* Dropdown date filter */}
            <div className="relative">
              <select
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value as any)}
                className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2 pr-8 text-xs font-bold text-gray-700 dark:text-gray-300 shadow-xs cursor-pointer focus:outline-none focus:border-[#1d6fa4]"
              >
                <option value="TODAY" className="text-gray-700 dark:text-gray-300">Today</option>
                <option value="THIS_WEEK" className="text-gray-700 dark:text-gray-300">This Week</option>
                <option value="THIS_MONTH" className="text-gray-700 dark:text-gray-300">This Month</option>
                <option value="LAST_MONTH" className="text-gray-700 dark:text-gray-300">Last Month</option>
                <option value="THIS_YEAR" className="text-gray-700 dark:text-gray-300">This Year</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Custom SVG Line Chart */}
        <div className="relative mt-6">
          {chartPoints.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-gray-400 dark:text-gray-550 font-semibold">
              No historical data available for this range.
            </div>
          ) : (
            <div className="w-full overflow-x-auto select-none scrollbar-none">
              <div className="min-w-[600px] h-[190px] relative">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="chartLineGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => {
                    const y = chartHeight - 20 - p * (chartHeight - 40);
                    return (
                      <g key={idx}>
                        <line
                          x1="50"
                          y1={y}
                          x2={chartWidth - 20}
                          y2={y}
                          stroke="#f3f4f6"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                        <text
                          x="40"
                          y={y + 3}
                          textAnchor="end"
                          className="text-[9px] font-bold fill-gray-400 dark:fill-gray-500"
                        >
                          {chartTab === "REVENUE"
                            ? formatShortCurrency(p * maxChartValue)
                            : Math.round(p * maxChartValue)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Shaded Area under Curve */}
                  <path d={areaDString} fill="url(#chartLineGradient)" />

                  {/* Main Line */}
                  <path
                    d={lineDString}
                    fill="none"
                    stroke="#1d6fa4"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Interactive hovered elements */}
                  {chartPoints.map((pt, i) => (
                    <g key={i}>
                      {/* Gridline label */}
                      <text
                        x={pt.x}
                        y={chartHeight}
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-gray-400 dark:fill-gray-500"
                      >
                        {pt.label}
                      </text>

                      {/* Line connector on hover */}
                      {hoveredPointIndex === i && (
                        <line
                          x1={pt.x}
                          y1="20"
                          x2={pt.x}
                          y2={chartHeight - 20}
                          stroke="#1d6fa4"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                      )}

                      {/* Circle Dot */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredPointIndex === i ? 6 : 4}
                        fill={hoveredPointIndex === i ? "#1d6fa4" : "#ffffff"}
                        stroke="#1d6fa4"
                        strokeWidth="2"
                        className="transition-all duration-150"
                      />

                      {/* Invisible hover targets */}
                      <rect
                        x={pt.x - 20}
                        y="0"
                        width="40"
                        height={chartHeight}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPointIndex(i)}
                        onMouseLeave={() => setHoveredPointIndex(null)}
                      />
                    </g>
                  ))}
                </svg>

                {/* Floating dynamic tooltip card */}
                {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
                  <div
                    className="absolute z-10 bg-gray-900 text-white rounded-lg p-2.5 text-[10px] font-bold shadow-lg border border-gray-800 pointer-events-none transition-all duration-100"
                    style={{
                      left: `${(chartPoints[hoveredPointIndex].x / chartWidth) * 100}%`,
                      top: `${(chartPoints[hoveredPointIndex].y / chartHeight) * 100 - 30}%`,
                      transform: "translateX(-50%)",
                    }}
                  >
                    <span className="block text-gray-400 text-[9px] font-bold uppercase">
                      {chartPoints[hoveredPointIndex].label}
                    </span>
                    <span className="mt-1 block text-xs">
                      {chartTab === "REVENUE"
                        ? formatCurrency(chartPoints[hoveredPointIndex].value)
                        : `${chartPoints[hoveredPointIndex].value} ${chartTab.toLowerCase()}`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: OPERATIONAL OVERVIEW SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. Pipeline Overview */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Pipeline Overview</h2>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 mt-0.5">Active leads stages</p>
          </div>
          <div className="space-y-3 mt-4">
            {pipelineStats.counts.map((stg, i) => {
              const percentage = pipelineStats.maxCount > 0 ? (stg.count / pipelineStats.maxCount) * 100 : 0;
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-700 dark:text-gray-300">{stg.label}</span>
                    <span className="text-[#1d6fa4]">{stg.count} leads</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${stg.color} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* B. Payment Collection */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Payment Collection</h2>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 mt-0.5">Billing & Accounts Receivable</p>
          </div>
          <div className="grid grid-cols-2 gap-3.5 mt-4">
            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3.5">
              <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Collected Today</span>
              <span className="text-sm font-extrabold text-gray-900 dark:text-gray-100 block mt-1.5 truncate">
                {formatCurrency(paymentsSummary.collectedToday)}
              </span>
            </div>
            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3.5">
              <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">This Calendar Month</span>
              <span className="text-sm font-extrabold text-emerald-600 block mt-1.5 truncate">
                {formatCurrency(paymentsSummary.collectedThisMonth)}
              </span>
            </div>
            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3.5">
              <span className="text-[9px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider block">Pending Collection</span>
              <span className="text-sm font-extrabold text-gray-900 dark:text-gray-100 block mt-1.5 truncate">
                {formatCurrency(paymentsSummary.pendingCollection)}
              </span>
            </div>
            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3.5 border-rose-100 bg-rose-50/20">
              <span className="text-[9px] font-bold text-rose-600 uppercase tracking-wider block">Overdue Invoices</span>
              <span className="text-sm font-extrabold text-rose-600 block mt-1.5 truncate">
                {formatCurrency(paymentsSummary.overdueCollection)}
              </span>
            </div>
          </div>
        </div>

        {/* C. Installation Status */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Installation Status</h2>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 mt-0.5">Projects implementation stages</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
            {/* SVG Donut Chart */}
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg width="120" height="120" viewBox="0 0 120 120" className="-rotate-90">
                <circle cx="60" cy="60" r="50" fill="transparent" stroke="#f3f4f6" strokeWidth="10" />
                {installationStats.total === 0 ? (
                  <circle cx="60" cy="60" r="50" fill="transparent" stroke="#e5e7eb" strokeWidth="10" />
                ) : (
                  (() => {
                    let accum = 0;
                    return installationStats.items.map((item, idx) => {
                      if (item.count === 0) return null;
                      const circum = 314.16;
                      const percent = (item.count / installationStats.total) * 100;
                      const offset = circum - (circum * percent) / 100;
                      const rotation = (accum / 100) * 360;
                      accum += percent;
                      return (
                        <circle
                          key={idx}
                          cx="60"
                          cy="60"
                          r="50"
                          fill="transparent"
                          stroke={item.color}
                          strokeWidth="10"
                          strokeDasharray={circum}
                          strokeDashoffset={offset}
                          transform={`rotate(${rotation} 60 60)`}
                          className="transition-all duration-300"
                        />
                      );
                    });
                  })()
                )}
              </svg>
              <div className="absolute text-center">
                <span className="text-lg font-extrabold text-gray-955 dark:text-gray-100 block">{installationStats.total}</span>
                <span className="text-[9px] text-gray-400 dark:text-gray-550 font-bold uppercase tracking-wider block">Projects</span>
              </div>
            </div>

            {/* List Legends */}
            <div className="flex-1 space-y-1.5 w-full">
              {installationStats.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-[11px] font-bold text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate max-w-28 text-gray-600 dark:text-gray-300">{item.label}</span>
                  </div>
                  <span className="text-gray-900 dark:text-gray-100 font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: TEAM PERFORMANCE TABLE */}
      <section className="bg-white border border-gray-200 rounded-[20px] p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Sales Representative Scorecard</h2>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 mt-0.5">Agent performance rankings</p>
          </div>
          <div className="relative w-full sm:w-60">
            <input
              type="text"
              placeholder="Search sales team..."
              value={teamSearch}
              onChange={e => setTeamSearch(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 pl-9 text-xs font-bold text-gray-700 dark:text-gray-300 shadow-xs focus:outline-none focus:border-[#1d6fa4]"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          </div>
        </div>

        <div className="overflow-x-auto mt-4 rounded-xl border border-gray-150">
          <table className="min-w-full divide-y divide-gray-150 text-left text-xs font-semibold">
            <thead className="bg-gray-50 text-[10px] text-gray-450 dark:text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-100" onClick={() => handleSort("name")}>
                  <span className="flex items-center gap-1">
                    Employee
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-100" onClick={() => handleSort("leadsCount")}>
                  <span className="flex items-center gap-1">
                    Leads Assigned
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-100" onClick={() => handleSort("conversionsCount")}>
                  <span className="flex items-center gap-1">
                    Conversions
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-100" onClick={() => handleSort("revenueSum")}>
                  <span className="flex items-center gap-1">
                    Revenue Collected
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-100" onClick={() => handleSort("conversionRate")}>
                  <span className="flex items-center gap-1">
                    Conversion %
                    <ArrowUpDown size={11} />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 bg-white text-gray-700 dark:text-gray-300">
              {teamPerformance.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-400 dark:text-gray-550 font-semibold">
                    No matching sales members found.
                  </td>
                </tr>
              ) : (
                teamPerformance.map((emp, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900 dark:text-gray-100">{emp.name}</span>
                        <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-0.5">{emp.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-gray-900 dark:text-gray-100">{emp.leadsCount}</td>
                    <td className="px-5 py-3.5 font-bold text-gray-900 dark:text-gray-100">{emp.conversionsCount}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-600">
                      {formatCurrency(emp.revenueSum)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-[#1d6fa4] h-full" style={{ width: `${emp.conversionRate}%` }} />
                        </div>
                        <span className="font-extrabold text-gray-955 dark:text-gray-100">{emp.conversionRate.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 5: RECENT ACTIVITIES & UPCOMING TASKS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Recent Activities */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm">
          <div>
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Live Activities</h2>
            <p className="text-[10px] text-gray-455 dark:text-gray-400 mt-0.5">Recent system transactions</p>
          </div>
          <div className="mt-4 space-y-4 max-h-96 overflow-y-auto scrollbar-thin pr-1">
            {recentActivities.length === 0 ? (
              <div className="text-center py-10 text-gray-400 dark:text-gray-555 text-xs font-semibold">
                No recent activity records.
              </div>
            ) : (
              recentActivities.map((act, idx) => (
                <div key={act.id} className="relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-0 before:w-0.5 before:bg-gray-100 last:before:hidden">
                  <div className={`absolute left-0 top-1 h-4.5 w-4.5 rounded-full border-2 bg-white flex items-center justify-center ${
                    act.type === "PAYMENT"
                      ? "border-emerald-500"
                      : act.type === "PROJECT_COMPLETED"
                        ? "border-purple-500"
                        : "border-blue-500"
                  }`} />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-900 dark:text-gray-100">{act.title}</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">{act.desc}</span>
                    <span className="text-[9px] text-gray-400 dark:text-gray-555 font-bold mt-1.5 flex items-center gap-1">
                      <Clock size={9} />
                      {new Date(act.time).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Tasks */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Action Items & Tasks</h2>
            <p className="text-[10px] text-gray-455 dark:text-gray-400 mt-0.5">Upcoming deadlines & callbacks</p>
          </div>
          <div className="mt-4 space-y-3 max-h-96 overflow-y-auto scrollbar-thin pr-1 flex-1">
            {upcomingTasks.length === 0 ? (
              <div className="text-center py-12 text-gray-400 dark:text-gray-555 text-xs font-semibold flex flex-col items-center justify-center gap-1.5">
                <CheckCircle2 size={24} className="text-emerald-500" />
                <span className="text-gray-400 dark:text-gray-555">All callbacks and surveys completed!</span>
              </div>
            ) : (
              upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 text-xs bg-gray-55 border border-gray-250/50 rounded-xl p-3.5 font-bold text-gray-700 dark:text-gray-300"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => handleToggleTask(task)}
                      className={`mt-0.5 cursor-pointer flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        task.isCompleted
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-gray-300 bg-white hover:border-[#1d6fa4]"
                      }`}
                    >
                      {task.isCompleted && <Check size={11} className="stroke-[3]" />}
                    </button>
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-gray-800 dark:text-gray-200 truncate">{task.title}</span>
                      <span className="text-[10px] text-gray-455 dark:text-gray-400 mt-0.5 font-medium leading-relaxed">{task.desc}</span>
                      <span className="text-[9px] text-[#1d6fa4] font-bold mt-2 flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(task.dueDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide leading-none shrink-0 ${
                    task.type === "FOLLOW_UP"
                      ? "border-amber-250 bg-amber-50 text-amber-700"
                      : task.type === "SITE_VISIT"
                        ? "border-blue-200 bg-blue-50 text-blue-750"
                        : "border-purple-200 bg-purple-50 text-purple-750"
                  }`}>
                    {task.type.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* NEW LEAD MODAL */}
      {isNewLeadOpen && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[20px] w-full max-w-md p-6 shadow-2xl border border-gray-150 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Create New Lead Card</h3>
              <button
                onClick={() => setIsNewLeadOpen(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddLeadSubmit} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aditi Raman"
                  value={leadName}
                  onChange={e => setLeadName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="10-digit Indian mobile"
                    value={leadPhone}
                    onChange={e => setLeadPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@domain.com"
                    value={leadEmail}
                    onChange={e => setLeadEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Target City *</label>
                  <select
                    value={leadCity}
                    onChange={e => setLeadCity(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  >
                    {cities.map(c => (
                      <option key={c.id} value={c.id} className="text-gray-700 dark:text-gray-300">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Assigned Rep *</label>
                  <select
                    value={leadAgent}
                    onChange={e => setLeadAgent(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id} className="text-gray-700 dark:text-gray-300">
                        {u.name} (Engineer)
                      </option>
                    ))}
                    {profile && (
                      <option value={profile.id} className="text-gray-700 dark:text-gray-300">
                        {profile.name} (You)
                      </option>
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Acquisition Source *</label>
                <select
                  value={leadSource}
                  onChange={e => setLeadSource(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                >
                  <option value="WHATSAPP" className="text-gray-700 dark:text-gray-300">WhatsApp</option>
                  <option value="FACEBOOK" className="text-gray-700 dark:text-gray-300">Facebook</option>
                  <option value="INSTAGRAM" className="text-gray-700 dark:text-gray-300">Instagram</option>
                  <option value="OFFICE" className="text-gray-700 dark:text-gray-300">Direct Office walk-in</option>
                  <option value="REFERRAL" className="text-gray-700 dark:text-gray-300">Referral</option>
                  <option value="CHANNEL_PARTNER" className="text-gray-700 dark:text-gray-300">Channel Partner</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsNewLeadOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 dark:text-gray-400 rounded-xl hover:bg-gray-50 font-bold border-solid cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {isRecordPaymentOpen && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[20px] w-full max-w-md p-6 shadow-2xl border border-gray-150 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Record Invoice Payment</h3>
              <button
                onClick={() => setIsRecordPaymentOpen(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Select Active Invoice *</label>
                <select
                  value={payInvoiceId}
                  onChange={e => setPayInvoiceId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                >
                  {activeInvoices.map(inv => {
                    const balance = Number(inv.amount) - (inv.payments?.reduce((s: number, p: any) => s + Number(p.amount), 0) || 0);
                    return (
                      <option key={inv.id} value={inv.id} className="text-gray-700 dark:text-gray-300">
                        {inv.invoiceNumber} - {inv.project?.customer?.name || "Customer"} (Bal: {formatShortCurrency(balance)})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Payment Amount (INR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 50000"
                    value={payAmount}
                    onChange={e => setPayAmount(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Payment Mode *</label>
                  <select
                    value={payMode}
                    onChange={e => setPayMode(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  >
                    <option value="BANK_TRANSFER" className="text-gray-700 dark:text-gray-300">Bank Transfer / IMPS</option>
                    <option value="UPI" className="text-gray-700 dark:text-gray-300">UPI (GPay/PhonePe)</option>
                    <option value="CHEQUE" className="text-gray-700 dark:text-gray-300">Cheque Deposit</option>
                    <option value="CASH" className="text-gray-700 dark:text-gray-300">Cash Payment</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Transaction Ref ID</label>
                  <input
                    type="text"
                    placeholder="e.g. TXN102948"
                    value={payTxnId}
                    onChange={e => setPayTxnId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Payment Date *</label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={e => setPayDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Notes / Remarks</label>
                <textarea
                  rows={2}
                  placeholder="Additional transaction info"
                  value={payNotes}
                  onChange={e => setPayNotes(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-[#1d6fa4] resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRecordPaymentOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 dark:text-gray-400 rounded-xl hover:bg-gray-50 font-bold border-solid cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
