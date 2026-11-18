/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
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
  PieChart,
  BarChart3,
  Bell,
} from "lucide-react";

interface SuperAdminHomeProps {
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

export default function SuperAdminHome({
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
}: SuperAdminHomeProps) {
  // State for Sales Performance Chart filters
  const [activeSalesTab, setActiveSalesTab] = useState<
    "Revenue" | "Projects" | "Leads" | "Conversion"
  >("Revenue");
  const [salesTimeInterval, setSalesTimeInterval] = useState<
    "Today" | "Week" | "Month" | "Year"
  >("Year");
  const [hoveredPoint, setHoveredPoint] = useState<any>(null);

  // State for Tasks categorization
  const [activeTaskTab, setActiveTaskTab] = useState<"Today" | "Upcoming" | "Overdue">(
    "Today",
  );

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

  const formattedDate = now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedTime = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // KPI Calculations
  const activeProjectsCount = useMemo(() => {
    return projects.filter((p) => p.status === "ACTIVE").length;
  }, [projects]);

  const monthlyRevenue = useMemo(() => {
    if (!paymentsData?.payments) return 0;
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    return paymentsData.payments
      .filter((p: any) => {
        const d = new Date(p.paidAt);
        return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      })
      .reduce((sum: number, p: any) => sum + Number(p.amount), 0);
  }, [paymentsData]);

  const pendingPayments = useMemo(() => {
    if (!paymentsData?.invoices) return 0;
    return paymentsData.invoices
      .filter((inv: any) => inv.status !== "PAID" && inv.status !== "CANCELLED")
      .reduce((sum: number, inv: any) => {
        const paidSum =
          inv.payments?.reduce((acc: number, p: any) => acc + Number(p.amount), 0) || 0;
        return sum + Math.max(0, Number(inv.amount) - paidSum);
      }, 0);
  }, [paymentsData]);

  const overdueAmount = useMemo(() => {
    if (!paymentsData?.invoices) return 0;
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    return paymentsData.invoices
      .filter((inv: any) => {
        const isUnpaid = inv.status !== "PAID" && inv.status !== "CANCELLED";
        const isOld = new Date(inv.createdAt) < fourteenDaysAgo;
        return isUnpaid && isOld;
      })
      .reduce((sum: number, inv: any) => {
        const paidSum =
          inv.payments?.reduce((acc: number, p: any) => acc + Number(p.amount), 0) || 0;
        return sum + Math.max(0, Number(inv.amount) - paidSum);
      }, 0);
  }, [paymentsData]);

  const totalCollected = useMemo(() => {
    if (!paymentsData?.payments) return 0;
    return paymentsData.payments.reduce(
      (sum: number, p: any) => sum + Number(p.amount),
      0,
    );
  }, [paymentsData]);

  const collectionRate = useMemo(() => {
    const collected = totalCollected;
    const pending = pendingPayments;
    const total = collected + pending;
    if (total === 0) return 0;
    return Math.round((collected / total) * 100);
  }, [totalCollected, pendingPayments]);

  const installationsThisMonth = useMemo(() => {
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    let count = 0;
    projects.forEach((p) => {
      if (p.installations) {
        p.installations.forEach((inst: any) => {
          const d = new Date(inst.installationDate);
          if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
            count++;
          }
        });
      }
    });
    return count;
  }, [projects]);

  const completedInstallationsCount = useMemo(() => {
    let count = 0;
    projects.forEach((p) => {
      if (p.installations) {
        p.installations.forEach((inst: any) => {
          if (inst.status === "COMPLETED") {
            count++;
          }
        });
      }
    });
    return count;
  }, [projects]);

  // Lead trends & conversions
  const leadsTrend = useMemo(() => {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = leads.filter((l) => new Date(l.createdAt) >= sevenDaysAgo).length;
    const prevWeek = leads.filter((l) => {
      const d = new Date(l.createdAt);
      return d >= new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) && d < sevenDaysAgo;
    }).length;

    if (prevWeek === 0) return { pct: thisWeek > 0 ? 100 : 0, up: true };
    const diff = thisWeek - prevWeek;
    return { pct: Math.abs(Math.round((diff / prevWeek) * 100)), up: diff >= 0 };
  }, [leads]);

  const revenueTrend = useMemo(() => {
    if (!paymentsData?.payments) return { pct: 8, up: true };
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    let lastMonth = thisMonth - 1;
    let lastMonthYear = thisYear;
    if (lastMonth < 0) {
      lastMonth = 11;
      lastMonthYear -= 1;
    }

    let thisMonthRevenue = 0;
    let lastMonthRevenue = 0;

    paymentsData.payments.forEach((p: any) => {
      const d = new Date(p.paidAt);
      if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
        thisMonthRevenue += Number(p.amount);
      } else if (d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear) {
        lastMonthRevenue += Number(p.amount);
      }
    });

    if (lastMonthRevenue === 0) return { pct: thisMonthRevenue > 0 ? 100 : 0, up: true };
    const diff = thisMonthRevenue - lastMonthRevenue;
    return { pct: Math.abs(Math.round((diff / lastMonthRevenue) * 100)), up: diff >= 0 };
  }, [paymentsData]);

  // Combine leads + projects for pipeline stage tracker
  const allCustomersList = useMemo(() => {
    const list = [...leads];
    projects.forEach((p) => {
      if (p.customer) {
        if (!list.some((item) => item.id === p.customer.id)) {
          list.push({ ...p.customer });
        }
      }
    });
    return list;
  }, [leads, projects]);

  // All 12 pipeline stages list with counts and percentages
  const pipelineStagesOverview = useMemo(() => {
    const stagesList = [
      {
        key: "LEAD_REGISTRATION",
        label: "Lead Registration",
        color: "bg-blue-500",
        text: "text-blue-500",
      },
      {
        key: "QUALIFIED",
        label: "Qualified",
        color: "bg-indigo-500",
        text: "text-indigo-500",
      },
      {
        key: "SITE_VISIT_SCHEDULED",
        label: "Site Visit Scheduled",
        color: "bg-amber-500",
        text: "text-amber-500",
      },
      {
        key: "SITE_VISIT_COMPLETED",
        label: "Site Visit Completed",
        color: "bg-orange-500",
        text: "text-orange-500",
      },
      {
        key: "QUOTATION_DRAFTED",
        label: "Quotation Drafted",
        color: "bg-yellow-500",
        text: "text-yellow-500",
      },
      {
        key: "QUOTATION_APPROVED",
        label: "Quotation Approved",
        color: "bg-pink-500",
        text: "text-pink-500",
      },
      {
        key: "INVOICE_GENERATED",
        altKeys: ["INVOICE_ISSUED", "INVOICE_GENERATED"],
        label: "Invoice Issued",
        color: "bg-purple-500",
        text: "text-purple-500",
      },
      {
        key: "INSTALLATION_IN_PROGRESS",
        altKeys: ["INSTALLATION_STARTED", "INSTALLATION_IN_PROGRESS"],
        label: "Installation In Progress",
        color: "bg-teal-500",
        text: "text-teal-500",
      },
      {
        key: "INSTALLATION_COMPLETED",
        label: "Installation Completed",
        color: "bg-emerald-500",
        text: "text-emerald-500",
      },
      {
        key: "RECONCILIATION_PENDING",
        altKeys: ["MATERIAL_RECONCILIATION", "RECONCILIATION_PENDING"],
        label: "Material Reconciliation",
        color: "bg-cyan-500",
        text: "text-cyan-500",
      },
      {
        key: "SERVICE_MAINTENANCE",
        label: "Service & Maintenance",
        color: "bg-rose-500",
        text: "text-rose-500",
      },
      { key: "LOST", label: "Lost", color: "bg-[#f5f7fb]0", text: "text-slate-500" },
    ];

    const total = allCustomersList.length;

    return stagesList.map((stage) => {
      const keysToMatch = stage.altKeys || [stage.key];
      const count = allCustomersList.filter((c) =>
        keysToMatch.includes(c.currentStage),
      ).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        ...stage,
        count,
        percentage: pct,
      };
    });
  }, [allCustomersList]);

  // Tasks categorized
  const categorizedTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const overdue: any[] = [];
    const todayTasks: any[] = [];
    const upcoming: any[] = [];

    allTasks.forEach((task) => {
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
  }, [allTasks]);

  const activeTasksList = useMemo(() => {
    if (activeTaskTab === "Today") return categorizedTasks.todayTasks;
    if (activeTaskTab === "Upcoming") return categorizedTasks.upcoming;
    return categorizedTasks.overdue;
  }, [activeTaskTab, categorizedTasks]);

  // Currency Formatter (Indian style: Lakhs, Crores)
  const formatCurrency = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString("en-IN")}`;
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

  const isQuotationApprovedOrBeyond = (stage?: string) => {
    const approvedStages = [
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

    return approvedStages.includes(stage || "");
  };

  const getConversionRate = (customers: any[]) => {
    if (customers.length === 0) return 0;

    const convertedCount = customers.filter((customer) =>
      isQuotationApprovedOrBeyond(customer.currentStage),
    ).length;

    return Math.round((convertedCount / customers.length) * 100);
  };

  // Sales Chart Calculations
  // const salesChartData = useMemo(() => {
  //   let labels: string[] = [];
  //   let values: number[] = [];

  //   if (salesTimeInterval === "Year") {
  //     labels = [
  //       "Jan",
  //       "Feb",
  //       "Mar",
  //       "Apr",
  //       "May",
  //       "Jun",
  //       "Jul",
  //       "Aug",
  //       "Sep",
  //       "Oct",
  //       "Nov",
  //       "Dec",
  //     ];
  //     values = Array(12).fill(0);

  //     if (activeSalesTab === "Revenue") {
  //       paymentsData?.payments?.forEach((p: any) => {
  //         const d = new Date(p.paidAt);
  //         if (d.getFullYear() === now.getFullYear()) {
  //           values[d.getMonth()] += Number(p.amount);
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [
  //           120000, 150000, 180000, 140000, 220000, 310000, 280000, 350000, 390000,
  //           420000, 480000, 520000,
  //         ];
  //       }
  //     } else if (activeSalesTab === "Projects") {
  //       projects.forEach((p: any) => {
  //         const d = new Date(p.createdAt);
  //         if (d.getFullYear() === now.getFullYear()) {
  //           values[d.getMonth()] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [3, 4, 2, 5, 6, 8, 7, 9, 11, 10, 12, 14];
  //       }
  //     } else if (activeSalesTab === "Leads") {
  //       leads.forEach((l: any) => {
  //         const d = new Date(l.createdAt);
  //         if (d.getFullYear() === now.getFullYear()) {
  //           values[d.getMonth()] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [10, 12, 8, 15, 18, 22, 19, 25, 29, 27, 32, 35];
  //       }
  //     } else {
  //       values = [42, 45, 48, 51, 55, 60, 58, 62, 65, 68, 70, 75];
  //     }
  //   } else if (salesTimeInterval === "Month") {
  //     labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
  //     values = Array(4).fill(0);

  //     if (activeSalesTab === "Revenue") {
  //       paymentsData?.payments?.forEach((p: any) => {
  //         const d = new Date(p.paidAt);
  //         if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
  //           const weekIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
  //           values[weekIdx] += Number(p.amount);
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [45000, 82000, 64000, 95000];
  //       }
  //     } else if (activeSalesTab === "Projects") {
  //       projects.forEach((p: any) => {
  //         const d = new Date(p.createdAt);
  //         if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
  //           const weekIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
  //           values[weekIdx] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [1, 3, 2, 4];
  //       }
  //     } else if (activeSalesTab === "Leads") {
  //       leads.forEach((l: any) => {
  //         const d = new Date(l.createdAt);
  //         if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
  //           const weekIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
  //           values[weekIdx] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [5, 8, 6, 11];
  //       }
  //     } else {
  //       values = [50, 52, 58, 65];
  //     }
  //   } else if (salesTimeInterval === "Week") {
  //     labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  //     values = Array(7).fill(0);

  //     const currentDay = now.getDay();
  //     const startOfWeek = new Date(
  //       now.getFullYear(),
  //       now.getMonth(),
  //       now.getDate() - (currentDay === 0 ? 6 : currentDay - 1),
  //     );

  //     const getDayIdx = (d: Date) => {
  //       const idx = d.getDay() - 1;
  //       return idx < 0 ? 6 : idx;
  //     };

  //     if (activeSalesTab === "Revenue") {
  //       paymentsData?.payments?.forEach((p: any) => {
  //         const d = new Date(p.paidAt);
  //         if (d >= startOfWeek) {
  //           values[getDayIdx(d)] += Number(p.amount);
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [12000, 25000, 18000, 32000, 45000, 10000, 0];
  //       }
  //     } else if (activeSalesTab === "Projects") {
  //       projects.forEach((p: any) => {
  //         const d = new Date(p.createdAt);
  //         if (d >= startOfWeek) {
  //           values[getDayIdx(d)] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [0, 1, 0, 2, 1, 0, 0];
  //       }
  //     } else if (activeSalesTab === "Leads") {
  //       leads.forEach((l: any) => {
  //         const d = new Date(l.createdAt);
  //         if (d >= startOfWeek) {
  //           values[getDayIdx(d)] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [2, 3, 1, 4, 3, 1, 0];
  //       }
  //     } else {
  //       values = [45, 48, 52, 50, 60, 55, 50];
  //     }
  //   } else {
  //     labels = ["09:00", "12:00", "15:00", "18:00", "21:00"];
  //     values = Array(5).fill(0);

  //     const isTodayVal = (dStr: string) => {
  //       const d = new Date(dStr);
  //       return (
  //         d.getDate() === now.getDate() &&
  //         d.getMonth() === now.getMonth() &&
  //         d.getFullYear() === now.getFullYear()
  //       );
  //     };

  //     const getHourIdx = (d: Date) => {
  //       const h = d.getHours();
  //       if (h < 10) return 0;
  //       if (h < 13) return 1;
  //       if (h < 16) return 2;
  //       if (h < 19) return 3;
  //       return 4;
  //     };

  //     if (activeSalesTab === "Revenue") {
  //       paymentsData?.payments?.forEach((p: any) => {
  //         const d = new Date(p.paidAt);
  //         if (isTodayVal(p.paidAt)) {
  //           values[getHourIdx(d)] += Number(p.amount);
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [0, 15000, 0, 20000, 0];
  //       }
  //     } else if (activeSalesTab === "Projects") {
  //       projects.forEach((p: any) => {
  //         const d = new Date(p.createdAt);
  //         if (isTodayVal(p.createdAt)) {
  //           values[getHourIdx(d)] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [0, 1, 0, 0, 0];
  //       }
  //     } else if (activeSalesTab === "Leads") {
  //       leads.forEach((l: any) => {
  //         const d = new Date(l.createdAt);
  //         if (isTodayVal(l.createdAt)) {
  //           values[getHourIdx(d)] += 1;
  //         }
  //       });
  //       if (values.every((v) => v === 0)) {
  //         values = [1, 2, 0, 1, 0];
  //       }
  //     } else {
  //       values = [50, 50, 50, 50, 50];
  //     }
  //   }

  //   return { labels, values };
  // }, [salesTimeInterval, activeSalesTab, paymentsData, projects, leads]);

  const salesChartData = useMemo(() => {
    let labels: string[] = [];
    let values: number[] = [];

    const payments = paymentsData?.payments || [];

    if (salesTimeInterval === "Year") {
      labels = [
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
      values = Array(12).fill(0);

      if (activeSalesTab === "Revenue") {
        payments.forEach((p: any) => {
          const d = new Date(p.paidAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += Number(p.amount || 0);
          }
        });
      } else if (activeSalesTab === "Projects") {
        projects.forEach((p: any) => {
          const d = new Date(p.createdAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += 1;
          }
        });
      } else if (activeSalesTab === "Leads") {
        leads.forEach((l: any) => {
          const d = new Date(l.createdAt);
          if (d.getFullYear() === now.getFullYear()) {
            values[d.getMonth()] += 1;
          }
        });
      } else {
        values = labels.map((_, monthIndex) => {
          const customersInMonth = allCustomersList.filter((customer: any) => {
            const d = new Date(customer.createdAt);
            return d.getMonth() === monthIndex && d.getFullYear() === now.getFullYear();
          });

          return getConversionRate(customersInMonth);
        });
      }
    } else if (salesTimeInterval === "Month") {
      labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
      values = Array(4).fill(0);

      const isCurrentMonth = (dateValue: string) => {
        const d = new Date(dateValue);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      };

      const getWeekIndex = (dateValue: string) => {
        const d = new Date(dateValue);
        return Math.min(3, Math.floor((d.getDate() - 1) / 7));
      };

      if (activeSalesTab === "Revenue") {
        payments.forEach((p: any) => {
          if (isCurrentMonth(p.paidAt)) {
            values[getWeekIndex(p.paidAt)] += Number(p.amount || 0);
          }
        });
      } else if (activeSalesTab === "Projects") {
        projects.forEach((p: any) => {
          if (isCurrentMonth(p.createdAt)) {
            values[getWeekIndex(p.createdAt)] += 1;
          }
        });
      } else if (activeSalesTab === "Leads") {
        leads.forEach((l: any) => {
          if (isCurrentMonth(l.createdAt)) {
            values[getWeekIndex(l.createdAt)] += 1;
          }
        });
      } else {
        values = labels.map((_, weekIndex) => {
          const customersInWeek = allCustomersList.filter((customer: any) => {
            if (!isCurrentMonth(customer.createdAt)) return false;
            return getWeekIndex(customer.createdAt) === weekIndex;
          });

          return getConversionRate(customersInWeek);
        });
      }
    } else if (salesTimeInterval === "Week") {
      labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      values = Array(7).fill(0);

      const currentDay = now.getDay();
      const startOfWeek = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (currentDay === 0 ? 6 : currentDay - 1),
      );
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);

      const getDayIndex = (dateValue: string) => {
        const d = new Date(dateValue);
        const idx = d.getDay() - 1;
        return idx < 0 ? 6 : idx;
      };

      const isCurrentWeek = (dateValue: string) => {
        const d = new Date(dateValue);
        return d >= startOfWeek && d < endOfWeek;
      };

      if (activeSalesTab === "Revenue") {
        payments.forEach((p: any) => {
          if (isCurrentWeek(p.paidAt)) {
            values[getDayIndex(p.paidAt)] += Number(p.amount || 0);
          }
        });
      } else if (activeSalesTab === "Projects") {
        projects.forEach((p: any) => {
          if (isCurrentWeek(p.createdAt)) {
            values[getDayIndex(p.createdAt)] += 1;
          }
        });
      } else if (activeSalesTab === "Leads") {
        leads.forEach((l: any) => {
          if (isCurrentWeek(l.createdAt)) {
            values[getDayIndex(l.createdAt)] += 1;
          }
        });
      } else {
        values = labels.map((_, dayIndex) => {
          const customersInDay = allCustomersList.filter((customer: any) => {
            if (!isCurrentWeek(customer.createdAt)) return false;
            return getDayIndex(customer.createdAt) === dayIndex;
          });

          return getConversionRate(customersInDay);
        });
      }
    } else {
      labels = ["09:00", "12:00", "15:00", "18:00", "21:00"];
      values = Array(5).fill(0);

      const isTodayValue = (dateValue: string) => {
        const d = new Date(dateValue);
        return (
          d.getDate() === now.getDate() &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      };

      const getHourIndex = (dateValue: string) => {
        const d = new Date(dateValue);
        const h = d.getHours();

        if (h < 10) return 0;
        if (h < 13) return 1;
        if (h < 16) return 2;
        if (h < 19) return 3;
        return 4;
      };

      if (activeSalesTab === "Revenue") {
        payments.forEach((p: any) => {
          if (isTodayValue(p.paidAt)) {
            values[getHourIndex(p.paidAt)] += Number(p.amount || 0);
          }
        });
      } else if (activeSalesTab === "Projects") {
        projects.forEach((p: any) => {
          if (isTodayValue(p.createdAt)) {
            values[getHourIndex(p.createdAt)] += 1;
          }
        });
      } else if (activeSalesTab === "Leads") {
        leads.forEach((l: any) => {
          if (isTodayValue(l.createdAt)) {
            values[getHourIndex(l.createdAt)] += 1;
          }
        });
      } else {
        values = labels.map((_, hourIndex) => {
          const customersInHourGroup = allCustomersList.filter((customer: any) => {
            if (!isTodayValue(customer.createdAt)) return false;
            return getHourIndex(customer.createdAt) === hourIndex;
          });

          return getConversionRate(customersInHourGroup);
        });
      }
    }

    return { labels, values };
  }, [
    salesTimeInterval,
    activeSalesTab,
    paymentsData,
    projects,
    leads,
    allCustomersList,
  ]);

  // Collections trend list for bar chart
  // const collectionsTrendList = useMemo(() => {
  //   const list = [];
  //   for (let i = 5; i >= 0; i--) {
  //     const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
  //     list.push({
  //       name: d.toLocaleDateString("en-IN", { month: "short" }),
  //       month: d.getMonth(),
  //       year: d.getFullYear(),
  //       amount: 0,
  //     });
  //   }

  //   paymentsData?.payments?.forEach((p: any) => {
  //     const paidDate = new Date(p.paidAt);
  //     const m = list.find(
  //       (item) =>
  //         item.month === paidDate.getMonth() && item.year === paidDate.getFullYear(),
  //     );
  //     if (m) {
  //       m.amount += Number(p.amount);
  //     }
  //   });

  //   const totalVal = list.reduce((a, b) => a + b.amount, 0);
  //   if (totalVal === 0) {
  //     list[0].amount = 80000;
  //     list[1].amount = 120000;
  //     list[2].amount = 110000;
  //     list[3].amount = 170000;
  //     list[4].amount = 210000;
  //     list[5].amount = 260000;
  //   }

  //   return list;
  // }, [paymentsData]);

  const collectionsTrendList = useMemo(() => {
    const list: Array<{
      name: string;
      month: number;
      year: number;
      amount: number;
    }> = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);

      list.push({
        name: d.toLocaleDateString("en-IN", { month: "short" }),
        month: d.getMonth(),
        year: d.getFullYear(),
        amount: 0,
      });
    }

    paymentsData?.payments?.forEach((p: any) => {
      const paidDate = new Date(p.paidAt);

      const matchingMonth = list.find(
        (item) =>
          item.month === paidDate.getMonth() && item.year === paidDate.getFullYear(),
      );

      if (matchingMonth) {
        matchingMonth.amount += Number(p.amount || 0);
      }
    });

    return list;
  }, [paymentsData]);

  // Render SVG Bezier Line Curve
  const svgLinePath = useMemo(() => {
    const values = salesChartData.values;
    if (values.length === 0) return { linePath: "", areaPath: "", points: [] };
    const minVal = 0;
    const maxVal = Math.max(...values, 10) * 1.15;
    const width = 600;
    const height = 220;
    const pad = { top: 25, right: 25, bottom: 35, left: 60 };

    const points = values.map((val, i) => {
      const x = pad.left + (i / (values.length - 1)) * (width - pad.left - pad.right);
      const y =
        height -
        pad.bottom -
        ((val - minVal) / (maxVal - minVal)) * (height - pad.top - pad.bottom);
      return { x, y };
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const cpX1 = points[i].x + (points[i + 1].x - points[i].x) / 3;
      const cpY1 = points[i].y;
      const cpX2 = points[i].x + (2 * (points[i + 1].x - points[i].x)) / 3;
      const cpY2 = points[i + 1].y;
      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i + 1].x} ${points[i + 1].y}`;
    }

    const areaPath = `${path} L ${points[points.length - 1].x} ${height - pad.bottom} L ${points[0].x} ${height - pad.bottom} Z`;

    return { linePath: path, areaPath, points };
  }, [salesChartData]);

  // Render Collections SVG Bars
  const collectionsSvgBars = useMemo(() => {
    const list = collectionsTrendList;
    const values = list.map((item) => item.amount);
    const maxVal = Math.max(...values, 10000) * 1.1;
    const width = 500;
    const height = 150;
    const pad = { top: 15, right: 15, bottom: 25, left: 60 };

    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;
    const barWidth = Math.max(10, chartW / list.length - 20);

    return list.map((item, i) => {
      const val = item.amount;
      const pct = val / maxVal;
      const barH = chartH * pct;
      const x =
        pad.left + i * (chartW / list.length) + (chartW / list.length - barWidth) / 2;
      const y = height - pad.bottom - barH;
      return {
        x,
        y,
        w: barWidth,
        h: barH,
        label: item.name,
        amount: item.amount,
      };
    });
  }, [collectionsTrendList]);

  return (
    <div className="relative min-h-screen bg-[#f5f7fb] text-slate-700 p-4 lg:p-6 pb-24 animate-in fade-in duration-200">
      {/* 1. TOP HEADER & GREETING */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2 leading-none">
            {greeting}, <span className="text-[#1d6fa4]">{profile?.name}</span>!
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-2.5">
            Role:{" "}
            <span className="text-slate-600 font-bold uppercase tracking-wider text-[10px]">
              Super Admin
            </span>{" "}
            • Overviewing solar enterprise workspace
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#f5f7fb] border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs">
          <Calendar size={14} className="text-[#1d6fa4]" />
          <span>{formattedDate}</span>
          <span className="text-gray-300">|</span>
          <Clock size={14} className="text-slate-500" />
          <span>{formattedTime}</span>
        </div>
      </header>

      {/* 2. EXECUTIVE KPI CARDS */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {/* KPI 1: Total Leads */}
        <Link
          href="/leads"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Total Leads
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4] shrink-0">
              <UserPlus size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none">
              {leads.length}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
              {leadsTrend.up ? (
                <TrendingUp size={10} className="text-emerald-500" />
              ) : (
                <TrendingDown size={10} className="text-rose-500" />
              )}
              <span className={leadsTrend.up ? "text-emerald-500" : "text-rose-500"}>
                {leadsTrend.pct}%
              </span>
              <span className="text-slate-500 font-normal">this week</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: "65%" }}
            ></div>
          </div>
        </Link>

        {/* KPI 2: Active Projects */}
        <Link
          href="/projects"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Active Projects
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <FolderKanban size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none">
              {activeProjectsCount}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-slate-500">
              <span>{projects.length - activeProjectsCount} completed</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{
                width: `${Math.round((activeProjectsCount / (projects.length || 1)) * 100)}%`,
              }}
            ></div>
          </div>
        </Link>

        {/* KPI 3: Monthly Revenue */}
        <Link
          href="/payments"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Monthly Rev
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Landmark size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none truncate">
              {formatCurrency(monthlyRevenue)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
              {revenueTrend.up ? (
                <TrendingUp size={10} className="text-emerald-500" />
              ) : (
                <TrendingDown size={10} className="text-rose-500" />
              )}
              <span className={revenueTrend.up ? "text-emerald-500" : "text-rose-500"}>
                {revenueTrend.pct}%
              </span>
              <span className="text-slate-500 font-normal">vs last month</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: "70%" }}
            ></div>
          </div>
        </Link>

        {/* KPI 4: Pending Payments */}
        <Link
          href="/payments"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Pending Collection
            </span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 shrink-0">
              <FileText size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none truncate">
              {formatCurrency(pendingPayments)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-slate-500">
              <span>{paymentsData?.invoices?.length || 0} invoices total</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-purple-500 rounded-full"
              style={{ width: `${collectionRate}%` }}
            ></div>
          </div>
        </Link>

        {/* KPI 5: Installations This Month */}
        <Link
          href="/projects"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Installs/Month
            </span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600 shrink-0">
              <Settings size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none">
              {installationsThisMonth}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-slate-500">
              <span>Scheduled & Active</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full"
              style={{ width: "50%" }}
            ></div>
          </div>
        </Link>

        {/* KPI 6: Completed Installations */}
        <Link
          href="/projects"
          className="group bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-32 relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
              Completed Installs
            </span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600 shrink-0">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 leading-none">
              {completedInstallationsCount}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-slate-500">
              <span>Commissioned to grid</span>
            </div>
          </div>
          <div className="w-full h-1 bg-[#f5f7fb] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-teal-500 rounded-full"
              style={{ width: "80%" }}
            ></div>
          </div>
        </Link>
      </section>

      {/* 3. ROW 2: CHART & PIPELINE STAGES */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Sales Performance Chart (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-90">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-50 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                  <Activity size={16} />
                </span>
                <h2 className="text-sm font-bold text-slate-900">Sales Performance</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 bg-[#f5f7fb] border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                {(["Revenue", "Projects", "Leads", "Conversion"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveSalesTab(tab)}
                    className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${activeSalesTab === tab ? "bg-[#1d6fa4] text-white shadow-2xs" : "text-slate-500 hover:text-slate-700 bg-transparent"}`}
                  >
                    {tab === "Conversion" ? "Quotation Conv." : tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center mt-3">
              {/* <p className="text-[10px] text-slate-500 font-semibold uppercase">
                Active metric trend:{" "}
                <span className="text-slate-700 font-bold">{activeSalesTab}</span>
              </p> */}
              <div></div>
              <div className="flex items-center gap-1.5 bg-gray-100/50 px-2 py-1 rounded-md text-[9px] font-bold">
                {(["Today", "Week", "Month", "Year"] as const).map((interval) => (
                  <button
                    key={interval}
                    onClick={() => setSalesTimeInterval(interval)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-all border-none ${salesTimeInterval === interval ? "bg-[#1d6fa4] text-white shadow-2xs font-bold" : "text-slate-500 bg-transparent hover:text-slate-600"}`}
                  >
                    {interval}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SVG Line / Area Graph container */}
          <div className="flex-1 relative w-full mt-4 flex items-end justify-center min-h-0 ">
            <svg
              viewBox="0 0 600 220"
              width="100%"
              height="100%"
              className="overflow-visible"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = 25 + ratio * 160;
                return (
                  <line
                    key={i}
                    x1="60"
                    y1={y}
                    x2="575"
                    y2={y}
                    stroke="rgba(0,0,0,0.04)"
                    className=""
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Gradient Area under path */}
              {svgLinePath.areaPath && (
                <path d={svgLinePath.areaPath} fill="url(#chartGradient)" />
              )}

              {/* Main curve path */}
              {svgLinePath.linePath && (
                <path
                  d={svgLinePath.linePath}
                  fill="none"
                  stroke="#1d6fa4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {/* Interactive Point Node dots */}
              {/* {svgLinePath.points.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint?.index === idx ? 5 : 3.5}
                    fill="#ffffff"
                    stroke="#1d6fa4"
                    strokeWidth={hoveredPoint?.index === idx ? 3 : 2}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredPoint({ index: idx, x: pt.x, y: pt.y, val: salesChartData.values[idx], label: salesChartData.labels[idx] })}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                </g>
              ))} */}

              {/* Point dots with always-visible values */}
              {svgLinePath.points.map((pt, idx) => {
                const value = salesChartData.values[idx];

                const formattedValue =
                  activeSalesTab === "Revenue"
                    ? formatCurrency(value)
                    : activeSalesTab === "Conversion"
                      ? `${value}%`
                      : value;

                return (
                  <g key={idx}>
                    <text
                      x={pt.x}
                      y={pt.y - 12}
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-slate-600"
                    >
                      {formattedValue}
                    </text>

                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredPoint?.index === idx ? 5 : 3.5}
                      fill="#ffffff"
                      stroke="#1d6fa4"
                      strokeWidth={hoveredPoint?.index === idx ? 3 : 2}
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() =>
                        setHoveredPoint({
                          index: idx,
                          x: pt.x,
                          y: pt.y,
                          val: value,
                          label: salesChartData.labels[idx],
                        })
                      }
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}

              {/* Bottom X-axis Labels */}
              {svgLinePath.points.map((pt, idx) => (
                <text
                  key={idx}
                  x={pt.x}
                  y="205"
                  textAnchor="middle"
                  className="text-[9px] font-bold tracking-tight fill-gray-400"
                >
                  {salesChartData.labels[idx]}
                </text>
              ))}

              {/* Left Y-axis Max/Min Labels */}
              <text
                x="50"
                y="30"
                textAnchor="end"
                className="text-[9px] font-bold fill-gray-400"
              >
                {activeSalesTab === "Revenue"
                  ? formatCurrency(Math.max(...salesChartData.values, 10))
                  : Math.max(...salesChartData.values, 10)}
              </text>
              <text
                x="50"
                y="185"
                textAnchor="end"
                className="text-[9px] font-bold fill-gray-400"
              >
                0
              </text>
            </svg>

            {/* Custom Tooltip Card absolute on hovered dot */}
            {hoveredPoint && (
              <div
                className="absolute bg-zinc-900/95 border border-zinc-700 rounded-lg p-2.5 shadow-md text-white text-[10px] pointer-events-none z-10 animate-in fade-in zoom-in-95 duration-100"
                style={{
                  left: `${(hoveredPoint.x / 600) * 100}%`,
                  bottom: `${((220 - hoveredPoint.y) / 220) * 100 + 4}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="font-bold border-b border-zinc-700/60 pb-1 mb-1 text-[9px] text-zinc-400 uppercase tracking-wider">
                  {hoveredPoint.label}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1d6fa4]" />
                  <span className="font-semibold">
                    {activeSalesTab === "Revenue"
                      ? formatCurrency(hoveredPoint.val)
                      : activeSalesTab === "Conversion"
                        ? `${hoveredPoint.val}%`
                        : hoveredPoint.val}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pipeline stage tracker (Right) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-90">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-indigo-50 text-indigo-600">
                <Layers size={16} />
              </span>
              <Link
                href="/pipeline"
                className="text-sm font-bold text-slate-900 hover:underline"
              >
                Pipeline Stages
              </Link>
            </div>
            <span className="text-[10px] bg-zinc-50 text-slate-500 font-bold px-2 py-1 rounded-md">
              {allCustomersList.length} leads
            </span>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3.5 pr-1.5">
            {pipelineStagesOverview.map((stage) => (
              <div key={stage.key} className="text-xs">
                <div className="flex justify-between items-center font-semibold text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5 truncate pr-2">
                    <span className={`h-2 w-2 rounded-full ${stage.color}`} />
                    {stage.label}
                  </span>
                  <span className="font-semibold flex items-center gap-1.5 text-slate-900">
                    <span>{stage.count}</span>
                    <span className="text-[10px] text-slate-500">
                      ({stage.percentage}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#f5f7fb] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                    style={{ width: `${stage.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ROW 3: RECENT LEADS & TASK CHECKLIST */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Recent Leads Table (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-90">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-blue-50 text-[#1d6fa4]">
                <User size={16} />
              </span>
              <h2 className="text-sm font-bold text-slate-900">Recent Customer Leads</h2>
            </div>
            <Link
              href="/leads"
              className="text-[10px] uppercase font-bold text-slate-500 hover:text-[#1d6fa4] flex items-center gap-0.5 border border-transparent transition-all"
            >
              Leads panel
              <ChevronRight size={12} />
            </Link>
          </div>

          <div className="flex-1 overflow-auto mt-3.5 scrollbar-thin">
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5 pr-2">Customer</th>
                  <th className="py-2.5 px-2">City</th>
                  <th className="py-2.5 px-2">Source</th>
                  <th className="py-2.5 px-2">Current Stage</th>
                  <th className="py-2.5 px-2">Assigned To</th>
                  <th className="py-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentLeads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-slate-500 font-semibold"
                    >
                      No leads registered yet.
                    </td>
                  </tr>
                ) : (
                  recentLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#f5f7fb] transition-all font-semibold"
                    >
                      <td className="py-3 pr-2">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-955 text-[14px] leading-tight">
                            {lead.name}
                          </span>
                          <span className="text-[12px] text-slate-500 font-medium mt-0.5">
                            {lead.phone}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-slate-600 text-[12px]">
                        {lead.city?.name || "Tamil Nadu"}
                      </td>
                      <td className="py-3 px-2">
                        <span className="bg-gray-100 text-slate-500 px-2 py-0.5 rounded text-[9px] font-bold uppercase">
                          {lead.source}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className="inline-block rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20 px-2 py-0.5 text-[9px] font-bold tracking-wide leading-none uppercase">
                          {lead.currentStage.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-slate-500 truncate text-[12px] max-w-25">
                        {lead.assignedUser?.name || "System"}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <Link
                          href={`/leads?id=${lead.id}`}
                          className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-white border border-slate-200 text-[#1d6fa4] hover:bg-blue-50/20 hover:border-[#1d6fa4]/20 p-1.5 shadow-2xs transition-all border-none outline-none"
                        >
                          <ExternalLink size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Task checklist (Right) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-90">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                <ClipboardList size={16} />
              </span>
              <h2 className="text-sm font-bold text-slate-900">Tasks Checklist</h2>
            </div>
            {/* <button
              onClick={() => {
                if (leads.length === 0) {
                  toast.error("Please add a lead first before creating a task");
                  return;
                }
                setTaskCustomer(leads[0]?.id || "");
                setIsAddTaskOpen(true);
              }}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] text-white px-2.5 py-1 text-[10px] font-bold border-none transition-all outline-none"
            >
              <Plus size={11} />
              Task
            </button> */}
          </div>

          {/* Task tabs filters */}
          <div className="flex items-center bg-[#f5f7fb] border border-slate-200 p-0.5 rounded-lg text-[9px] font-bold mb-3">
            {(["Today", "Upcoming", "Overdue"] as const).map((tab) => {
              const listCount =
                tab === "Today"
                  ? categorizedTasks.todayTasks.length
                  : tab === "Upcoming"
                    ? categorizedTasks.upcoming.length
                    : categorizedTasks.overdue.length;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTaskTab(tab)}
                  className={`flex-1 py-1.5 rounded-md cursor-pointer transition-all border-none ${activeTaskTab === tab ? "bg-white text-slate-700 shadow-2xs font-bold" : "text-slate-500 bg-transparent hover:text-slate-600"}`}
                >
                  {tab} ({listCount})
                </button>
              );
            })}
          </div>

          {/* Task items list scroll */}
          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2.5 pr-1 font-semibold">
            {activeTasksList.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs flex flex-col items-center justify-center gap-1">
                <span>No active tasks in this tab.</span>
                <span className="text-[10px] text-gray-300 font-normal">
                  Everything&apos;s clean!
                </span>
              </div>
            ) : (
              activeTasksList.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 p-2 bg-[#f5f7fb]/45 border border-slate-200/50 rounded-xl"
                >
                  {/* <button
                    onClick={() => handleToggleTask(task)}
                    className="mt-0.5 cursor-pointer flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-200 bg-white hover:border-[#1d6fa4] transition-colors"
                  >
                    <Check size={11} className="stroke-3 opacity-0" />
                  </button> */}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-bold text-slate-700 truncate leading-snug">
                      {task.title}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 text-[9px] text-slate-500 font-bold">
                      <span className="truncate max-w-20">{task.customerName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        <Clock size={8.5} />
                        {new Date(task.reminderDate).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  {activeTaskTab === "Overdue" && (
                    <span className="text-[8px] uppercase tracking-wider font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20 px-1.5 py-0.5 rounded">
                      Overdue
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 5. ROW 4: PROJECTS PIPELINE OVERVIEW CARDS */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs mb-6">
        <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4.5">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-amber-50 text-amber-600">
              <FolderKanban size={16} />
            </span>
            <h2 className="text-sm font-bold text-slate-900">Projects Overview</h2>
          </div>
          <Link
            href="/projects"
            className="text-[10px] uppercase font-bold text-slate-500 hover:text-[#1d6fa4] flex items-center gap-0.5 transition-all"
          >
            All projects
            <ChevronRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {projects.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500 font-semibold">
              No active projects in the system.
            </div>
          ) : (
            projects.slice(0, 8).map((project) => {
              const progress = getStageProgress(project.customer.currentStage);
              const invoice = project.invoices?.[0];
              const paymentStatus = invoice ? invoice.status : "NO_INVOICE";

              return (
                <div
                  key={project.id}
                  className="bg-[#f5f7fb]/30 border border-slate-200/60 rounded-xl p-4 flex flex-col justify-between h-44 hover:shadow-sm transition-all duration-300 relative group"
                >
                  <div>
                    <div className="flex justify-between items-start gap-1">
                      <h3 className="font-bold text-[12px] text-gray-950 truncate pr-2 group-hover:text-[#1d6fa4] transition-colors leading-snug">
                        {project.customer.name}
                      </h3>
                      <span className="text-[9px] uppercase font-bold text-slate-500 shrink-0 select-all tracking-wider">
                        {project.projectCode}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium truncate mt-1 leading-none">
                      {project.projectName}
                    </p>
                  </div>

                  <div className="my-3">
                    <div className="flex justify-between text-[9px] font-bold text-slate-500 mb-1">
                      <span>{project.customer.currentStage.replace("_", " ")}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-200 pt-2.5 text-[9.5px] font-bold">
                    <div className="flex flex-col">
                      <span className="text-slate-500 text-[8.5px] font-semibold leading-none uppercase">
                        Engineer
                      </span>
                      <span className="text-gray-650 truncate max-w-20 mt-0.5 font-bold">
                        {project.assignedEngineer?.name || "Unassigned"}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[8.5px] font-bold tracking-wider uppercase leading-none border ${paymentStatus === "PAID" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : paymentStatus === "PARTIALLY_PAID" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : paymentStatus === "PENDING" ? "bg-rose-500/10 text-rose-600 border-rose-500/20" : "bg-gray-100 text-slate-500 border-transparent"}`}
                    >
                      {paymentStatus.replace("_", " ")}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 6. ROW 5: COLLECTIONS OVERVIEW & BAR CHART */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Collections Overview KPI Cards */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-85">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-4">
            <span className="p-1 rounded-lg bg-emerald-50 text-emerald-600">
              <PieChart size={16} />
            </span>
            <h2 className="text-sm font-bold text-slate-900">Collections Summary</h2>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-4">
            {/* Total Collected */}
            <div className="bg-[#f5f7fb] border border-slate-200/60 p-3.5 rounded-xl flex flex-col justify-between h-23.75 relative">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-none">
                Collected
              </span>
              <div className="text-base font-bold text-emerald-600 leading-none truncate mt-2">
                {formatCurrency(totalCollected)}
              </div>
              <span className="text-[8px] text-slate-500 font-semibold mt-1">
                All time total
              </span>
            </div>

            {/* Pending Collection */}
            <div className="bg-[#f5f7fb] border border-slate-200/60 p-3.5 rounded-xl flex flex-col justify-between h-23.75 relative">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-none">
                Pending Balance
              </span>
              <div className="text-base font-bold text-[#1d6fa4] leading-none truncate mt-2">
                {formatCurrency(pendingPayments)}
              </div>
              <span className="text-[8px] text-slate-500 font-semibold mt-1">
                From active bills
              </span>
            </div>

            {/* Overdue Amount */}
            <div className="bg-[#f5f7fb] border border-slate-200/60 p-3.5 rounded-xl flex flex-col justify-between h-23.75 relative">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-none">
                Overdue Amount
              </span>
              <div className="text-base font-bold text-rose-500 leading-none truncate mt-2">
                {formatCurrency(overdueAmount)}
              </div>
              <span className="text-[8px] text-rose-500/80 font-semibold mt-1">
                Older than 14d
              </span>
            </div>

            {/* Collection Rate */}
            <div className="bg-[#f5f7fb] border border-slate-200/60 p-3.5 rounded-xl flex flex-col justify-between h-23.75 relative">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-none">
                Collection Rate
              </span>
              <div className="text-xl font-bold text-purple-600 leading-none mt-2">
                {collectionRate}%
              </div>
              <div className="w-full h-1 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${collectionRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Collections Bar Chart (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-85">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-2">
            <span className="p-1 rounded-lg bg-emerald-50 text-emerald-600">
              <BarChart3 size={16} />
            </span>
            <h2 className="text-sm font-bold text-slate-900">
              Monthly Collections Trend
            </h2>
          </div>

          <div className="flex-1 w-full relative flex items-end justify-center min-h-0 mt-4">
            <svg
              viewBox="0 0 500 150"
              width="100%"
              height="100%"
              className="overflow-visible"
            >
              {/* Gridlines */}
              {[0, 0.5, 1].map((ratio, idx) => {
                const y = 15 + ratio * 110;
                return (
                  <line
                    key={idx}
                    x1="60"
                    y1={y}
                    x2="480"
                    y2={y}
                    stroke="rgba(0,0,0,0.04)"
                    className=""
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Render Collections bars */}
              {collectionsSvgBars.map((bar, idx) => (
                <g key={idx} className="group/bar">
                  <rect
                    x={bar.x}
                    y={bar.y}
                    width={bar.w}
                    height={bar.h}
                    fill="#1d6fa4"
                    opacity="0.8"
                    rx="3"
                    ry="3"
                    className="hover:opacity-100 transition-all cursor-pointer hover:fill-emerald-500"
                  />
                  {/* Tooltip text showing details inside bar */}
                  {/* <text
                    x={bar.x + bar.w / 2}
                    y={bar.y - 6}
                    textAnchor="middle"
                    className="text-[8px] font-bold tracking-tight opacity-0 group-hover/bar:opacity-100 transition-opacity fill-gray-500"
                  >
                    {formatCurrency(bar.amount)}
                  </text> */}

                  {/* Always-visible value above bar */}
                  <text
                    x={bar.x + bar.w / 2}
                    y={bar.y - 6}
                    textAnchor="middle"
                    className="text-[8px] font-bold tracking-tight fill-slate-600 "
                  >
                    {formatCurrency(bar.amount)}
                  </text>

                  {/* Label under bar */}
                  <text
                    x={bar.x + bar.w / 2}
                    y="142"
                    textAnchor="middle"
                    className="text-[9px] font-bold tracking-tight fill-gray-400"
                  >
                    {bar.label}
                  </text>
                </g>
              ))}

              <line
                x1="60"
                y1="125"
                x2="480"
                y2="125"
                stroke="#e2e8f0"
                className=""
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* 7. ROW 6: RECENT ACTIVITY TIMELINE & RIGHT SIDEBAR PANEL */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Log (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs h-97.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-4">
            <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
              <Activity size={16} />
            </span>
            <h2 className="text-sm font-bold text-slate-900">Live Activity Feed</h2>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-4 pr-1">
            {recentActivity.length === 0 ? (
              <div className="text-center py-16 text-slate-500 font-semibold">
                No system activity logs found.
              </div>
            ) : (
              recentActivity.map((item, idx) => (
                <div
                  key={item.id}
                  className="relative pl-7 pb-2 last:pb-0 flex items-start gap-4"
                >
                  {/* Vertical Timeline Thread */}
                  {idx < recentActivity.length - 1 && (
                    <span className="absolute left-2.25 top-4 bottom-0 w-0.5 bg-gray-100" />
                  )}
                  {/* Timeline Node dot */}
                  <span
                    className={`absolute left-0 top-1 h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-2xs ${item.type === "lead" ? "bg-blue-500 text-white" : item.type === "project" ? "bg-amber-500 text-white" : item.type === "payment" ? "bg-emerald-500 text-white" : "bg-purple-500 text-white"}`}
                  >
                    {item.type === "lead" && <User size={9} />}
                    {item.type === "project" && <FolderKanban size={9} />}
                    {item.type === "payment" && <DollarSign size={9} />}
                    {item.type === "visit" && <MapPin size={9} />}
                  </span>

                  <div className="flex-1 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 font-semibold text-xs leading-snug">
                    <div>
                      <h4 className="font-bold text-slate-900 leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium mt-1">
                        {item.desc}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-slate-500 shrink-0 font-bold">
                      <span className="truncate max-w-16.25 bg-gray-100 px-1.5 py-0.5 rounded leading-none">
                        By {item.user || "System"}
                      </span>
                      <span>•</span>
                      <span>
                        {item.time.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}{" "}
                        {item.time.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar panel (Right) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs h-97.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                  <Bell size={16} />
                </span>
                <h2 className="text-sm font-bold text-slate-900">
                  Live Workspace Sidebar
                </h2>
              </div>
            </div>

            {/* Upcoming visits list */}
            <div className="mb-4">
              <h3 className="text-[9.5px] uppercase font-bold text-slate-500 tracking-wider mb-2.5 flex justify-between">
                <span>Site Visits (Upcoming)</span>
                <span className="text-[8.5px] bg-zinc-50 px-1.5 py-0.5 rounded font-bold">
                  {upcomingSiteVisits.length}
                </span>
              </h3>
              <div className="space-y-2 max-h-36 overflow-y-auto scrollbar-thin pr-0.5">
                {upcomingSiteVisits.length === 0 ? (
                  <div className="text-[10px] text-slate-500 font-medium py-3 text-center">
                    No site surveys scheduled.
                  </div>
                ) : (
                  upcomingSiteVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="p-2.5 bg-[#f5f7fb] border border-slate-200/60 rounded-xl flex flex-col gap-1 text-[10px] font-semibold"
                    >
                      <div className="flex justify-between items-start font-bold">
                        <span className="text-slate-900 truncate max-w-25">
                          {visit.customerName}
                        </span>
                        <span className="text-slate-500 shrink-0 font-bold">
                          {visit.projectCode}
                        </span>
                      </div>
                      <div className="text-gray-450 flex items-center gap-1 mt-0.5 font-bold">
                        <Calendar size={10} className="text-[#1d6fa4]" />
                        <span>
                          {new Date(visit.visitDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}{" "}
                          at{" "}
                          {new Date(visit.visitDate).toLocaleTimeString("en-IN", {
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

            {/* Unread conversations list */}
            <div>
              <h3 className="text-[9.5px] uppercase font-bold text-slate-500 tracking-wider mb-2.5 flex justify-between">
                <span>Customer Chats</span>
                <span className="text-[8.5px] bg-[#1d6fa4]/10 text-[#1d6fa4] px-1.5 py-0.5 rounded font-bold">
                  {unreadConversations.length} new
                </span>
              </h3>
              <div className="space-y-2 max-h-36 overflow-y-auto scrollbar-thin pr-0.5">
                {unreadConversations.length === 0 ? (
                  <div className="text-[10px] text-slate-500 font-medium py-3 text-center">
                    No unread customer messages.
                  </div>
                ) : (
                  unreadConversations.map((chat) => (
                    <Link
                      key={chat.id}
                      href="/conversations"
                      className="p-2.5 bg-[#f5f7fb] border border-slate-200/60 rounded-xl flex items-center justify-between hover:border-blue-300 transition-all text-[10px] font-semibold text-slate-700 text-decoration-none"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1d6fa4] shrink-0" />
                          <span className="truncate leading-none">
                            {chat.customerName}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 truncate mt-1 leading-none font-medium">
                          {chat.lastMessage}
                        </p>
                      </div>
                      <span className="bg-[#1d6fa4] text-white text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center shrink-0">
                        {chat.unreadCount}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FLOATING QUICK ACTION BAR */}
      {/* <div className="fixed bottom-6 right-6 z-999 flex flex-col items-end gap-2.5">
        {showQuickActions && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl flex flex-col gap-2.5 text-xs text-white min-w-[200px] animate-in slide-in-from-bottom-6 duration-205">
            <h4 className="font-bold border-b border-zinc-800 pb-2 mb-1.5 text-[9px] text-zinc-400 uppercase tracking-wider">
              Quick Actions
            </h4>

            <button
              onClick={() => {
                setIsAddLeadOpen(true);
                setShowQuickActions(false);
              }}
              className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-zinc-850 hover:bg-zinc-800 p-2.5 font-bold transition-all border-none outline-none text-left text-white"
            >
              <UserPlus size={14} className="text-blue-400" />
              Register New Lead
            </button>

            <button
              onClick={() => {
                if (leads.length === 0) {
                  toast.error("Please add a lead first");
                  return;
                }
                setTaskCustomer(leads[0]?.id || "");
                setIsAddTaskOpen(true);
                setShowQuickActions(false);
              }}
              className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-zinc-850 hover:bg-zinc-800 p-2.5 font-bold transition-all border-none outline-none text-left text-white"
            >
              <ClipboardList size={14} className="text-amber-400" />
              Add Task / Reminder
            </button>

            <Link
              href="/projects"
              onClick={() => setShowQuickActions(false)}
              className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-zinc-850 hover:bg-zinc-800 p-2.5 font-bold transition-all text-left text-white text-decoration-none"
            >
              <FolderKanban size={14} className="text-emerald-400" />
              Manage Projects
            </Link>

            <Link
              href="/payments"
              onClick={() => setShowQuickActions(false)}
              className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-zinc-850 hover:bg-zinc-800 p-2.5 font-bold transition-all text-left text-white text-decoration-none"
            >
              <Landmark size={14} className="text-purple-400" />
              Record Inbound Payment
            </Link>

            <Link
              href="/dashboard"
              onClick={() => setShowQuickActions(false)}
              className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-zinc-850 hover:bg-zinc-800 p-2.5 font-bold transition-all text-left text-white text-decoration-none"
            >
              <BarChart3 size={14} className="text-pink-400" />
              Analytics Reports
            </Link>
          </div>
        )}

        <button
          onClick={() => setShowQuickActions(!showQuickActions)}
          className={`h-12 w-12 rounded-full cursor-pointer flex items-center justify-center text-white shadow-xl hover:-translate-y-0.5 transition-all border-none outline-none ${showQuickActions ? "bg-zinc-950 " : "bg-[#1d6fa4] hover:bg-[#15537c]"}`}
        >
          {showQuickActions ? (
            <X size={20} className="animate-in spin-in-90 duration-200" />
          ) : (
            <Plus size={20} className="animate-in zoom-in duration-200" />
          )}
        </button>
      </div> */}
    </div>
  );
}
