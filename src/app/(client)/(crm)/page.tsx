/* eslint-disable react-hooks/purity */
// this is a demo commit
// This is to test the hosting
// Gonna merge this to the main from praveen branch

/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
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
  Landmark,
  ClipboardList,
  FolderKanban,
} from "lucide-react";
import Link from "next/link";
import SuperAdminHome from "./(components)/SuperAdminHome";
import CityAdminHome from "./(components)/CityAdminHome";
// import SiteEngineerHome from "./(components)/SiteEngineerHome";
// import SiteAssessorHome from "./(components)/SiteAssessorHome";
import SiteStaffHome from "@/app/(client)/(crm)/(components)/SiteStaffHome";

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role:
    | "SUPER_ADMIN"
    | "MANAGER"
    | "CITY_ADMIN"
    | "SITE_ENGINEER"
    | "SITE_ASSESSOR";
  cityId?: string | null;
}

interface LeadItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  currentStage: string;
  createdAt: string;
  source: string;
  city?: {
    id: string;
    name: string;
  };
  reminders?: Array<{
    id: string;
    title: string;
    description: string | null;
    reminderDate: string;
    isCompleted: boolean;
  }>;
}

interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: string;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    cityId?: string | null;
    city?: {
      id: string;
      name: string;
    };
  };
  assignedEngineer?: {
    id?: string;
    name: string;
  } | null;
  assignedEngineerId?: string | null;
  siteVisits?: Array<{
    id: string;
    visitDate: string;
    status: string;
    remarks?: string | null;
  }>;
  installations?: Array<{
    id: string;
    installationDate: string;
    status: string;
    remarks?: string | null;
  }>;
  quotations?: Array<{
    id: string;
    quotationNumber: string;
    status: string;
    finalAmount: number;
  }>;
}

interface ConversationItem {
  id: string;
  platform: "WHATSAPP" | "INSTAGRAM" | "FACEBOOK";
  customerName: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

interface CityItem {
  id: string;
  name: string;
}

export default function HomePage() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [engineers, setEngineers] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Extra data for the common Site Engineer / Site Assessor home
  const [pendingAssessments, setPendingAssessments] = useState<any[]>([]);
  const [assessmentsDoneThisMonth, setAssessmentsDoneThisMonth] = useState(0);
  const [completedProjectsThisMonth, setCompletedProjectsThisMonth] =
    useState(0);
  const [siteVisits, setSiteVisits] = useState<any[]>([]);
  const [installations, setInstallations] = useState<any[]>([]);

  // Modals state
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isLogCallOpen, setIsLogCallOpen] = useState(false);
  const [selectedLeadForCall, setSelectedLeadForCall] =
    useState<LeadItem | null>(null);

  // Form states
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCity, setLeadCity] = useState("");
  const [leadSource, setLeadSource] = useState("WHATSAPP");
  const [leadAgent, setLeadAgent] = useState("");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskCustomer, setTaskCustomer] = useState("");

  const [callRemark, setCallRemark] = useState("");

  const [siteAssessments, setSiteAssessments] = useState<any[]>([]);

  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  // Super Admin / City Admin specific state
  const [paymentsData, setPaymentsData] = useState<any>(null);
  const [allTasksState, setAllTasksState] = useState<any[]>([]);

  // Time ticks
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/home");
      const {
        profile: userProfile,
        leads: homeLeads,
        projects: homeProjects,
        engineers: homeEngineers,
        conversations: homeConversations,
        cities: homeCities,
        paymentsData: homePaymentsData,
        allTasks: homeTasks,
        siteAssessments: homeSiteAssessments,
        pendingAssessments: homePendingAssessments,
        assessmentsDoneThisMonth: homeAssessmentsDone,
        completedProjectsThisMonth: homeProjectsDone,
        siteVisits: homeSiteVisits,
        installations: homeInstallations,
      } = response.data;

      setSiteAssessments(homeSiteAssessments || []);
      setPendingAssessments(homePendingAssessments || []);
      setAssessmentsDoneThisMonth(homeAssessmentsDone || 0);
      setCompletedProjectsThisMonth(homeProjectsDone || 0);
      setSiteVisits(homeSiteVisits || []);
      setInstallations(homeInstallations || []);
      setProfile(userProfile);
      setLeads(homeLeads || []);
      setProjects(homeProjects || []);
      setEngineers(homeEngineers || []);
      setConversations(homeConversations || []);
      setCities(homeCities || []);
      setPaymentsData(homePaymentsData || null);
      setAllTasksState(homeTasks || []);
    } catch (error) {
      console.error("Error fetching workspace dashboard data:", error);
      toast.error("Failed to load workspace data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Time-of-day greeting
  const greeting = useMemo(() => {
    if (!currentTime) return "Welcome";
    const hour = currentTime.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, [currentTime]);

  const formattedDate = useMemo(() => {
    if (!currentTime) return "";
    return currentTime.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, [currentTime]);

  const formattedTime = useMemo(() => {
    if (!currentTime) return "";
    return currentTime.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [currentTime]);

  // Date Check Helpers
  const isToday = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  // KPIs Calculations
  const kpis = useMemo(() => {
    const newLeadsToday = leads.filter((l) => isToday(l.createdAt)).length;

    // Pending Followups: uncompleted reminders
    let pendingFollowups = 0;
    let tasksDueToday = 0;

    leads.forEach((l) => {
      if (l.reminders) {
        l.reminders.forEach((r) => {
          if (!r.isCompleted) {
            pendingFollowups += 1;
            if (isToday(r.reminderDate)) {
              tasksDueToday += 1;
            }
          }
        });
      }
    });

    // Site Visits Today
    let siteVisitsToday = 0;
    projects.forEach((p) => {
      if (p.siteVisits) {
        p.siteVisits.forEach((v) => {
          if (v.status !== "CANCELLED" && isToday(v.visitDate)) {
            siteVisitsToday += 1;
          }
        });
      }
    });

    return {
      newLeadsToday,
      pendingFollowups,
      siteVisitsToday,
      tasksDueToday,
    };
  }, [leads, projects]);

  // Task list compiler
  const allTasks = useMemo(() => {
    if (allTasksState.length > 0) {
      return allTasksState;
    }
    const list: any[] = [];
    leads.forEach((l) => {
      if (l.reminders) {
        l.reminders.forEach((r) => {
          list.push({
            ...r,
            customerName: l.name,
            customerId: l.id,
          });
        });
      }
    });

    // Sort tasks: uncompleted first, then by due date
    return list.sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) {
        return a.isCompleted ? 1 : -1;
      }
      return (
        new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime()
      );
    });
  }, [leads, allTasksState]);

  // Pending follow-ups compiler (leads with overdue/today followups)
  const pendingFollowupLeads = useMemo(() => {
    return leads
      .filter((l) => {
        if (!l.reminders) return false;
        return l.reminders.some((r) => !r.isCompleted);
      })
      .slice(0, 4);
  }, [leads]);

  // Recent leads compiler
  const recentLeads = useMemo(() => {
    return [...leads]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [leads]);

  // Upcoming Site Visits compiler
  const upcomingSiteVisits = useMemo(() => {
    const list: any[] = [];
    projects.forEach((p) => {
      if (p.siteVisits) {
        p.siteVisits.forEach((v) => {
          if (v.status !== "COMPLETED" && v.status !== "CANCELLED") {
            list.push({
              ...v,
              projectCode: p.projectCode,
              projectName: p.projectName,
              customerName: p.customer.name,
              assignedEngineer: p.assignedEngineer?.name || "Unassigned",
            });
          }
        });
      }
    });

    return list
      .sort(
        (a, b) =>
          new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime(),
      )
      .slice(0, 4);
  }, [projects]);

  // Unread conversations list
  const unreadConversations = useMemo(() => {
    return conversations.filter((c) => c.unreadCount > 0).slice(0, 4);
  }, [conversations]);

  // Recent Activity Simulated Log
  const recentActivity = useMemo(() => {
    const list: any[] = [];

    // Leads creations
    leads.slice(0, 3).forEach((l) => {
      list.push({
        id: `lead-${l.id}`,
        title: "New Lead Registered",
        desc: `${l.name} from ${l.city?.name || "Unknown"} via ${l.source}`,
        time: new Date(l.createdAt),
        type: "lead",
      });
    });

    // Completed Site Visits
    projects.forEach((p) => {
      if (p.siteVisits) {
        p.siteVisits.forEach((v) => {
          if (v.status === "COMPLETED") {
            list.push({
              id: `visit-${v.id}`,
              title: "Site Visit Completed",
              desc: `Completed for ${p.projectName} by ${p.assignedEngineer?.name || "engineer"}`,
              time: new Date(v.visitDate),
              type: "visit",
            });
          }
        });
      }
    });

    // Sort by time desc
    return list.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 5);
  }, [leads, projects]);

  // Actions
  const handleToggleTask = async (task: any) => {
    try {
      const updatedStatus = !task.isCompleted;

      // Optimistic update
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id === task.customerId && l.reminders) {
            return {
              ...l,
              reminders: l.reminders.map((r) =>
                r.id === task.id ? { ...r, isCompleted: updatedStatus } : r,
              ),
            };
          }
          return l;
        }),
      );

      await axios.patch(`/api/leads/${task.customerId}/reminders`, {
        reminderId: task.id,
        isCompleted: updatedStatus,
      });

      toast.success(
        updatedStatus ? "Task marked completed" : "Task marked active",
      );
    } catch (error) {
      console.error("Error toggling task:", error);
      toast.error("Failed to update task status");
      // Revert
      fetchDashboardData();
    }
  };

  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim() || !leadCity) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim() || null,
        cityId: leadCity,
        assignedUserId: leadAgent || profile?.id || "",
        source: leadSource,
      };

      await axios.post("/api/leads", payload);
      toast.success("Lead created successfully");
      setIsAddLeadOpen(false);
      // Reset
      setLeadName("");
      setLeadPhone("");
      setLeadEmail("");
      setLeadCity("");
      setLeadSource("WHATSAPP");

      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to create lead");
    }
  };

  const handleAddTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskDueDate || !taskCustomer) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await axios.post(`/api/leads/${taskCustomer}/reminders`, {
        title: taskTitle.trim(),
        reminderDate: new Date(taskDueDate).toISOString(),
      });

      toast.success("Task added successfully");
      setIsAddTaskOpen(false);
      setTaskTitle("");
      setTaskDueDate("");
      setTaskCustomer("");

      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to create task");
    }
  };

  const handleLogCallSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callRemark.trim() || !selectedLeadForCall) return;

    try {
      await axios.post(`/api/leads/${selectedLeadForCall.id}/remarks`, {
        remark: callRemark.trim(),
      });

      toast.success("Call remark logged successfully");
      setIsLogCallOpen(false);
      setCallRemark("");
      setSelectedLeadForCall(null);

      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to log call remark");
    }
  };

  const formatTaskTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const isTodayVal =
      d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
    const timeStr = d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return isTodayVal
      ? `Today, ${timeStr}`
      : `${d.getDate()} ${d.toLocaleString("default", { month: "short" })}, ${timeStr}`;
  };

  const getTaskPriority = (task: any) => {
    if (task.isCompleted) return "Completed";
    const dueTime = new Date(task.reminderDate).getTime();
    const nowTime = Date.now();
    if (dueTime < nowTime) return "Overdue";
    if (dueTime - nowTime < 24 * 60 * 60 * 1000) return "High";
    return "Normal";
  };

  if (isLoading) {
    return (
      <div className="flex min-h-full flex-col gap-6 bg-gray-50 text-gray-800 p-4 pb-10 pt-15 md:pt-4 ">
        {/* Welcome Header Skeleton */}
        <div
          className="bg-white rounded-[20px] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-pulse"
          style={{
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
          }}
        >
          <div className="space-y-2">
            <div className="h-6 w-48 bg-gray-200 rounded" />
            <div className="h-4 w-32 bg-gray-100 rounded" />
          </div>
          <div className="h-5 w-40 bg-gray-200 rounded" />
        </div>

        {/* KPIs Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-[20px] border border-gray-200 p-5 h-24 animate-pulse shadow-sm"
            />
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div
              className="bg-white rounded-[20px] p-6 h-80 animate-pulse"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            />
            <div
              className="bg-white rounded-[20px] p-6 h-80 animate-pulse"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            />
          </div>
          <div className="space-y-6">
            <div
              className="bg-white rounded-[20px] p-6 h-60 animate-pulse"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            />
            <div
              className="bg-white rounded-[20px] p-6 h-80 animate-pulse"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  const renderDashboardContent = () => {
    if (profile?.role === "SUPER_ADMIN" || profile?.role === "MANAGER") {
      return (
        <SuperAdminHome
          profile={profile}
          leads={leads}
          projects={projects}
          engineers={engineers}
          conversations={conversations}
          cities={cities}
          paymentsData={paymentsData}
          allTasks={allTasks}
          pendingFollowupLeads={pendingFollowupLeads}
          recentLeads={recentLeads}
          upcomingSiteVisits={upcomingSiteVisits}
          unreadConversations={unreadConversations}
          recentActivity={recentActivity}
          setIsAddLeadOpen={setIsAddLeadOpen}
          setIsAddTaskOpen={setIsAddTaskOpen}
          setTaskCustomer={setTaskCustomer}
          setSelectedLeadForCall={setSelectedLeadForCall}
          setIsLogCallOpen={setIsLogCallOpen}
          handleToggleTask={handleToggleTask}
        />
      );
    }

    if (profile?.role === "CITY_ADMIN") {
      return (
        <CityAdminHome
          profile={profile}
          leads={leads}
          projects={projects}
          engineers={engineers}
          conversations={conversations}
          cities={cities}
          paymentsData={paymentsData}
          allTasks={allTasks}
          pendingFollowupLeads={pendingFollowupLeads}
          recentLeads={recentLeads}
          upcomingSiteVisits={upcomingSiteVisits}
          unreadConversations={unreadConversations}
          recentActivity={recentActivity}
          setIsAddLeadOpen={setIsAddLeadOpen}
          setIsAddTaskOpen={setIsAddTaskOpen}
          setTaskCustomer={setTaskCustomer}
          setSelectedLeadForCall={setSelectedLeadForCall}
          setIsLogCallOpen={setIsLogCallOpen}
          handleToggleTask={handleToggleTask}
        />
      );
    }

    // if (profile?.role === "SITE_ENGINEER") {
    //   return (
    //     <SiteEngineerHome
    //       profile={profile}
    //       leads={leads}
    //       projects={projects}
    //       engineers={engineers}
    //       conversations={conversations}
    //       cities={cities}
    //       paymentsData={paymentsData}
    //       allTasks={allTasks}
    //       pendingFollowupLeads={pendingFollowupLeads}
    //       recentLeads={recentLeads}
    //       upcomingSiteVisits={upcomingSiteVisits}
    //       unreadConversations={unreadConversations}
    //       recentActivity={recentActivity}
    //       setIsAddLeadOpen={setIsAddLeadOpen}
    //       setIsAddTaskOpen={setIsAddTaskOpen}
    //       setTaskCustomer={setTaskCustomer}
    //       setSelectedLeadForCall={setSelectedLeadForCall}
    //       setIsLogCallOpen={setIsLogCallOpen}
    //       handleToggleTask={handleToggleTask}
    //     />
    //   );
    // }

    // if (profile?.role === "SITE_ASSESSOR") {
    //   return (
    //     <SiteAssessorHome
    //       profile={profile}
    //       projects={projects}
    //       siteAssessments={siteAssessments}
    //       allTasks={allTasks}
    //       setIsAddTaskOpen={setIsAddTaskOpen}
    //       setTaskCustomer={setTaskCustomer}
    //       handleToggleTask={handleToggleTask}
    //     />
    //   );
    // }

    if (
      profile?.role === "SITE_ENGINEER" ||
      profile?.role === "SITE_ASSESSOR"
    ) {
      return (
        <div className="p-4 pb-10 pt-15 md:pt-4">
          <SiteStaffHome
            profile={profile}
            projects={projects}
            pendingAssessments={pendingAssessments}
            assessmentsDoneThisMonth={assessmentsDoneThisMonth}
            completedProjectsThisMonth={completedProjectsThisMonth}
            siteVisits={siteVisits}
            installations={installations}
            allTasks={allTasksState}
          />
        </div>
      );
    }

    return (
      <div className="flex min-h-full flex-col gap-6 bg-gray-50 text-gray-800 p-4 pb-10 pt-15 md:pt-4  animate-in fade-in duration-200">
        {/* SECTION 1: Welcome Header */}
        <header
          className="bg-white rounded-[20px] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-300"
          style={{
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
          }}
        >
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              {/* <span>👋</span> */}
              {greeting},{" "}
              <span className="text-[#1d6fa4]">{profile?.name}</span>!
            </h1>
            <p className="text-xs text-gray-400 font-semibold mt-1">
              Role:{" "}
              <span className="text-gray-650">
                {String(profile?.role || "").replace("_", " ")}
              </span>{" "}
              • Welcome back to your solar workspace.
            </p>
          </div>
          <div className="flex items-center gap-2.5 bg-gray-50 border border-gray-150 rounded-xl px-4 py-2 text-xs font-bold text-gray-700">
            <Calendar size={14} className="text-[#1d6fa4]" />
            <span className="text-gray-700">{formattedDate}</span>
            <span className="text-gray-300">|</span>
            <Clock size={14} className="text-gray-400" />
            <span className="text-gray-700">{formattedTime}</span>
          </div>
        </header>

        {/* SECTION 2: Action KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1 */}
          <div className="group flex items-center justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                New Leads Today
              </span>
              <span className="mt-2 text-2xl font-bold text-gray-900 leading-none">
                {kpis.newLeadsToday}
              </span>
              <span className="text-[10px] text-gray-400 font-medium mt-2">
                Registered today
              </span>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1d6fa4] transition-transform duration-300 group-hover:scale-105 shrink-0">
              <UserPlus size={20} />
            </div>
          </div>

          {/* Card 2 */}
          <div className="group flex items-center justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Pending Follow-ups
              </span>
              <span className="mt-2 text-2xl font-bold text-gray-900 leading-none">
                {kpis.pendingFollowups}
              </span>
              <span className="text-[10px] text-gray-400 font-medium mt-2">
                Leads pending contact
              </span>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
              <PhoneCall size={20} />
            </div>
          </div>

          {/* Card 3 */}
          <div className="group flex items-center justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Site Visits Today
              </span>
              <span className="mt-2 text-2xl font-bold text-gray-900 leading-none">
                {kpis.siteVisitsToday}
              </span>
              <span className="text-[10px] text-gray-400 font-medium mt-2">
                Visits scheduled today
              </span>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
              <MapPin size={20} />
            </div>
          </div>

          {/* Card 4 */}
          <div className="group flex items-center justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Tasks Due Today
              </span>
              <span className="mt-2 text-2xl font-bold text-gray-900 leading-none">
                {kpis.tasksDueToday}
              </span>
              <span className="text-[10px] text-gray-400 font-medium mt-2">
                Due by midnight
              </span>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition-transform duration-300 group-hover:scale-105 shrink-0">
              <CheckCircle2 size={20} />
            </div>
          </div>
        </section>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (Span 2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* SECTION 3: My Tasks Widget */}
            <div
              className="bg-white rounded-[20px] overflow-hidden"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                    <ClipboardList size={16} />
                  </span>
                  <h2 className="text-sm font-bold text-gray-900">
                    My Tasks & Reminders
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {profile?.role !== "SITE_ENGINEER" && (
                    <button
                      onClick={() => {
                        if (leads.length === 0) {
                          toast.error(
                            "Please add a lead first before creating a task",
                          );
                          return;
                        }
                        setTaskCustomer(leads[0]?.id || "");
                        setIsAddTaskOpen(true);
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] text-white px-3 py-1.5 text-xs font-semibold transition-all border-none"
                    >
                      <Plus size={13} />
                      Add Task
                    </button>
                  )}
                  <Link
                    href="/leads"
                    className="text-xs text-gray-400 hover:text-gray-600 font-bold transition-all px-2.5 py-1.5 hover:bg-gray-50 rounded-lg flex items-center gap-1 border border-transparent"
                  >
                    View All
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>

              <div className="p-4 divide-y divide-[rgba(0,0,0,0.06)] max-h-80 overflow-y-auto scrollbar-thin">
                {allTasks.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 text-xs font-semibold flex flex-col items-center justify-center gap-1.5">
                    <span className="text-gray-400">No tasks found.</span>
                    {profile?.role !== "SITE_ENGINEER" && (
                      <span className="text-[10px] text-gray-400 font-medium">
                        Add task to assign callbacks.
                      </span>
                    )}
                  </div>
                ) : (
                  allTasks.map((task) => {
                    const priority = getTaskPriority(task);
                    return (
                      <div
                        key={task.id}
                        className={`py-3 flex items-start justify-between gap-4 transition-all duration-150 ${task.isCompleted ? "opacity-60 bg-gray-50/20" : ""}`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleTask(task)}
                            className={`mt-0.5 cursor-pointer flex h-4 w-4 items-center justify-center rounded border transition-colors ${task.isCompleted ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300 bg-white hover:border-[#1d6fa4]"}`}
                          >
                            {task.isCompleted && (
                              <Check size={11} className="stroke-3" />
                            )}
                          </button>
                          <div className="flex flex-col">
                            <span
                              className={`text-xs font-semibold text-gray-800 ${task.isCompleted ? "line-through text-gray-400 " : ""}`}
                            >
                              {task.title}
                            </span>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-[10px] text-gray-400 font-bold">
                              <span className="text-gray-550 font-bold">
                                {task.customerName}
                              </span>
                              <span className="text-gray-400">•</span>
                              <span className="flex items-center gap-1 text-gray-400">
                                <Clock size={10} />
                                {formatTaskTime(task.reminderDate)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide leading-none ${task.isCompleted ? "border-emerald-250 bg-emerald-50 text-emerald-700" : priority === "Overdue" ? "border-rose-250 bg-rose-50 text-rose-600 animate-pulse" : priority === "High" ? "border-amber-250 bg-amber-50 text-amber-700" : "border-blue-200 bg-blue-50 text-blue-700"}`}
                        >
                          {priority}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* SECTION 4: Pending Follow-ups & Recent Leads */}
            {profile?.role !== "SITE_ENGINEER" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pending Follow-ups */}
                <div
                  className="bg-white rounded-[20px] overflow-hidden flex flex-col"
                  style={{
                    boxShadow:
                      "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-amber-50 text-amber-600">
                        <PhoneCall size={14} />
                      </span>
                      <h2 className="text-sm font-bold text-gray-900">
                        Pending Follow-ups
                      </h2>
                    </div>
                  </div>
                  <div className="p-4 flex-1 space-y-3.5">
                    {pendingFollowupLeads.length === 0 ? (
                      <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                        All lead call-backs are up-to-date!
                      </div>
                    ) : (
                      pendingFollowupLeads.map((lead) => (
                        <div
                          key={lead.id}
                          className="flex items-center justify-between gap-3 text-xs bg-gray-50/40 rounded-xl p-3 border-0 shadow-xs"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-gray-800 truncate">
                              {lead.name}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold mt-0.5">
                              {lead.phone}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedLeadForCall(lead);
                              setIsLogCallOpen(true);
                            }}
                            className="flex cursor-pointer items-center justify-center rounded-lg bg-white border border-gray-200 text-[#1d6fa4] hover:bg-blue-50/30 hover:border-[#1d6fa4]/20 px-2.5 py-1.5 text-[10px] font-bold tracking-wide transition-all"
                          >
                            Log Call
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Recent Leads */}
                <div
                  className="bg-white rounded-[20px] overflow-hidden flex flex-col"
                  style={{
                    boxShadow:
                      "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-blue-50 text-[#1d6fa4]">
                        <User size={14} />
                      </span>
                      <h2 className="text-sm font-bold text-gray-900">
                        Recent Leads
                      </h2>
                    </div>
                  </div>
                  <div className="p-4 flex-1 space-y-3.5">
                    {recentLeads.length === 0 ? (
                      <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                        No leads registered yet.
                      </div>
                    ) : (
                      recentLeads.map((lead) => (
                        <div
                          key={lead.id}
                          className="flex items-center justify-between gap-3 text-xs border-b border-[rgba(0,0,0,0.06)] pb-2.5 last:border-0 last:pb-0"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-gray-850 truncate">
                              {lead.name}
                            </span>
                            <span className="text-[10px] text-gray-455 font-semibold mt-0.5">
                              {lead.city?.name || "Tamil Nadu"}
                            </span>
                          </div>
                          <span className="inline-block rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-[9px] font-bold text-blue-700 tracking-wide">
                            {lead.currentStage.replace("_", " ")}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 6 & 7: Site Visits & Conversations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Upcoming Site Visits */}
              <div
                className="bg-white rounded-[20px] overflow-hidden flex flex-col"
                style={{
                  boxShadow:
                    "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
                }}
              >
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-lg bg-emerald-50 text-emerald-600">
                      <MapPin size={14} />
                    </span>
                    <h2 className="text-sm font-bold text-gray-900">
                      Upcoming Site Visits
                    </h2>
                  </div>
                  <Link
                    href="/projects"
                    className="text-[10px] uppercase font-bold text-gray-400 hover:text-[#1d6fa4] transition-colors"
                  >
                    Projects Panel
                  </Link>
                </div>

                <div className="p-4 flex-1 space-y-4 max-h-80 overflow-y-auto scrollbar-thin">
                  {upcomingSiteVisits.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                      No upcoming site surveys scheduled.
                    </div>
                  ) : (
                    upcomingSiteVisits.map((visit) => (
                      <div
                        key={visit.id}
                        className="relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-0 before:w-0.5 before:bg-[rgba(0,0,0,0.06)] last:before:hidden"
                      >
                        <div className="absolute left-0 top-1 h-4 w-4 rounded-full border-2 border-emerald-500 bg-white" />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-805">
                            {visit.customerName} ({visit.projectCode})
                          </span>
                          <span className="text-[10px] text-gray-400 font-bold mt-0.5">
                            {new Date(visit.visitDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                              },
                            )}{" "}
                            at{" "}
                            {new Date(visit.visitDate).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                          {visit.remarks && (
                            <p className="text-[10px] text-gray-450 italic mt-1 bg-gray-50/50 p-1.5 rounded-lg border-0">
                              {visit.remarks}
                            </p>
                          )}
                          <span className="text-[9px] text-gray-400 font-bold mt-1">
                            Engineer: {visit.assignedEngineer}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Conversations */}
              <div
                className="bg-white rounded-[20px] overflow-hidden flex flex-col"
                style={{
                  boxShadow:
                    "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
                }}
              >
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                      <MessageSquare size={14} />
                    </span>
                    <h2 className="text-sm font-bold text-gray-900">
                      Unread Chats
                    </h2>
                  </div>
                  <Link
                    href="/conversations"
                    className="text-[10px] uppercase font-bold text-gray-400 hover:text-[#1d6fa4] transition-colors"
                  >
                    Inbox
                  </Link>
                </div>

                <div className="p-4 flex-1 space-y-4 max-h-80 overflow-y-auto scrollbar-thin">
                  {unreadConversations.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                      No unread customer messages.
                    </div>
                  ) : (
                    unreadConversations.map((conv) => (
                      <div
                        key={conv.id}
                        className="flex items-center justify-between gap-3 text-xs border-b border-[rgba(0,0,0,0.06)] pb-2.5 last:border-0 last:pb-0"
                      >
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-1.5 w-1.5 rounded-full bg-[#1d6fa4]`}
                            />
                            <span className="font-bold text-gray-800 truncate">
                              {conv.customerName}
                            </span>
                            <span className="text-[9px] font-bold uppercase bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
                              {conv.platform}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 truncate mt-1 font-medium">
                            {conv.lastMessage || "Media attachment"}
                          </p>
                        </div>
                        <span className="h-5 w-5 rounded-full bg-[#1d6fa4] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                          {conv.unreadCount}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* SECTION 8: Quick Actions */}
            <div
              className="bg-white rounded-[20px] p-5"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            >
              <div className="mb-4 flex items-center gap-2">
                <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                  <Activity size={15} />
                </span>
                <h2 className="text-sm font-bold text-gray-900">
                  Workspace Quick Actions
                </h2>
              </div>

              <div className="flex flex-col gap-2.5">
                {profile?.role !== "SITE_ENGINEER" && (
                  <>
                    <button
                      onClick={() => {
                        setLeadName("");
                        setLeadPhone("");
                        setLeadEmail("");
                        setLeadCity(cities[0]?.id || "");
                        setLeadAgent(profile?.id || "");
                        setIsAddLeadOpen(true);
                      }}
                      className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-gray-50/70 hover:bg-white p-3.5 text-xs font-bold text-gray-750 transition-all  hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0"
                    >
                      <UserPlus size={15} className="text-[#1d6fa4]" />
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
                      }}
                      className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-gray-50/70 hover:bg-white p-3.5 text-xs font-bold text-gray-750 transition-all  hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0"
                    >
                      <ClipboardList size={15} className="text-amber-500" />
                      Add Task / Reminder
                    </button>
                  </>
                )}

                <Link
                  href="/projects"
                  className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-gray-50/70 hover:bg-white p-3.5 text-xs font-bold text-gray-750 transition-all  hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0"
                >
                  <FolderKanban size={15} className="text-emerald-500" />
                  Manage Projects Pipeline
                </Link>

                {profile?.role !== "SITE_ENGINEER" && (
                  <Link
                    href="/payments"
                    className="flex w-full items-center gap-3 cursor-pointer rounded-xl bg-gray-50/70 hover:bg-white p-3.5 text-xs font-bold text-gray-755 transition-all  hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0"
                  >
                    <Landmark size={15} className="text-purple-500" />
                    Record Inbound Payment
                  </Link>
                )}
              </div>
            </div>

            {/* SECTION 9: Recent Activity / Notifications Feed */}
            <div
              className="bg-white rounded-[20px] p-5 flex flex-col"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
              }}
            >
              <div className="mb-4 flex items-center gap-2">
                <span className="p-1 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
                  <Activity size={15} />
                </span>
                <h2 className="text-sm font-bold text-gray-900">
                  Workspace Activity Feed
                </h2>
              </div>

              <div className="flex-1 space-y-4 max-h-96 overflow-y-auto scrollbar-thin">
                {recentActivity.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                    No recent activities recorded.
                  </div>
                ) : (
                  recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start gap-3 text-xs"
                    >
                      <span className="mt-0.5 p-1 rounded bg-gray-50/80 border-0 shrink-0">
                        {act.type === "lead" ? (
                          <UserPlus size={11} className="text-[#1d6fa4]" />
                        ) : (
                          <MapPin size={11} className="text-emerald-500" />
                        )}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-gray-855">
                          {act.title}
                        </span>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5 leading-normal">
                          {act.desc}
                        </p>
                        <span className="text-[9px] text-gray-300 font-bold mt-1">
                          {act.time.toLocaleTimeString("en-IN", {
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
          </div>
        </div>
      </div>
    );
  };

  const isForcedLight =
    profile?.role === "CITY_ADMIN" ||
    profile?.role === "SITE_ENGINEER" ||
    profile?.role === "SITE_ASSESSOR";

  return (
    <div
      data-theme={isForcedLight ? "light" : undefined}
      className={
        isForcedLight
          ? "forced-light min-h-screen bg-slate-50 text-slate-900"
          : "h-full w-full"
      }
      style={isForcedLight ? { colorScheme: "light" } : undefined}
    >
      {renderDashboardContent()}

      {/* Add Lead Modal */}
      {isAddLeadOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs ">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-150">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Register New Customer Lead
              </h2>
              <button
                onClick={() => setIsAddLeadOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5 outline-none"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddLeadSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Mobile Phone *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={leadPhone}
                  onChange={(e) =>
                    setLeadPhone(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="e.g. 9876543210"
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="e.g. ramesh@gmail.com"
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  City / Operation Base *
                </label>
                <select
                  required
                  value={leadCity}
                  onChange={(e) => setLeadCity(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  <option value="" className="text-gray-700">
                    Select city
                  </option>
                  {cities.map((city) => (
                    <option
                      key={city.id}
                      value={city.id}
                      className="text-gray-700"
                    >
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Lead Source *
                </label>
                <select
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  <option value="WHATSAPP" className="text-gray-700">
                    WhatsApp
                  </option>
                  <option value="INSTAGRAM" className="text-gray-700">
                    Instagram
                  </option>
                  <option value="FACEBOOK" className="text-gray-700">
                    Facebook
                  </option>
                  <option value="WALK_IN" className="text-gray-700">
                    Walk-in
                  </option>
                  <option value="REFERRAL" className="text-gray-700">
                    Referral
                  </option>
                  <option value="CHANNEL_PARTNER" className="text-gray-700">
                    Channel Partner
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Assign Agent *
                </label>
                <select
                  required
                  value={leadAgent}
                  onChange={(e) => setLeadAgent(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  <option value="" className="text-gray-700">
                    Select agent
                  </option>
                  <option value={profile?.id} className="text-gray-700">
                    {profile?.name} (You)
                  </option>
                  {engineers.map((eng) => (
                    <option
                      key={eng.id}
                      value={eng.id}
                      className="text-gray-700"
                    >
                      {eng.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => setIsAddLeadOpen(false)}
                  className="rounded-lg border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-750 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer border-none"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs ">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-150">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Add Task & Follow-up Reminder
              </h2>
              <button
                onClick={() => setIsAddTaskOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5 outline-none"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Select Customer *
                </label>
                <select
                  required
                  value={taskCustomer}
                  onChange={(e) => setTaskCustomer(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  <option value="" className="text-gray-700">
                    Choose a lead
                  </option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id} className="text-gray-700">
                      {l.name} ({l.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Send updated solar panel quotation"
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700">
                  Due Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-805 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => setIsAddTaskOpen(false)}
                  className="rounded-lg border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-750 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer border-none"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Call Modal */}
      {isLogCallOpen && selectedLeadForCall && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs ">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-150">
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Log Follow-up Call Remarks
              </h2>
              <button
                onClick={() => {
                  setIsLogCallOpen(false);
                  setSelectedLeadForCall(null);
                }}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5 outline-none"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleLogCallSubmit} className="space-y-4">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-150">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Lead Details
                </p>
                <p className="text-xs font-bold text-gray-800 mt-1">
                  {selectedLeadForCall.name}
                </p>
                <p className="text-xs text-gray-500 font-bold">
                  {selectedLeadForCall.phone}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700">
                  Call Outcome / Remark *
                </label>
                <textarea
                  required
                  rows={4}
                  value={callRemark}
                  onChange={(e) => setCallRemark(e.target.value)}
                  placeholder="e.g. Customer agreed to site survey. Scheduled for Friday."
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white transition-all resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogCallOpen(false);
                    setSelectedLeadForCall(null);
                  }}
                  className="rounded-lg border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-755 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer border-none"
                >
                  Log Call Remark
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
