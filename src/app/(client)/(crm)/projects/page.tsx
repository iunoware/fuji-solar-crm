"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { RefreshCw, FileText, DownloadCloud, Layers } from "lucide-react";
import { toast } from "sonner";

import ProjectKpiCards from "./(components)/project-kpi-cards";
import ProjectPipelineOverview from "./(components)/project-pipeline-overview";
import ProjectsTable from "./(components)/projects-table";
import ProjectDetailsDrawer from "./(components)/project-details-drawer";
import ProjectsBottomAnalytics from "./(components)/projects-bottom-analytics";
import ProjectsPeriodFilter from "./(components)/projects-period-filter";
import { isDateInPeriod } from "@/lib/payments-date-utils";

// Declarations of database relation structures for TS safety
export interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  customerId: string;
  assignedEngineerId?: string | null;
  customer: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    currentStage: string;
    city: {
      id: string;
      name: string;
    };
    channelPartner?: {
      id: string;
      name: string;
    } | null;
    customerDocuments: Array<{
      id: string;
      documentId: string;
      documentValue: string;
      remarks?: string | null;
      document: {
        id: string;
        name: string;
        inputType: string;
        isRequired: boolean;
      };
    }>;
  };
  assignedEngineer?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  } | null;
  siteVisits: Array<{
    id: string;
    visitDate: string;
    status: string;
    remarks?: string | null;
    completedAt?: string | null;
  }>;
  installations: Array<{
    id: string;
    installationDate: string;
    status: string;
    remarks?: string | null;
    completedAt?: string | null;
  }>;
  quotations: Array<{
    id: string;
    quotationNumber: string;
    amount: number;
    discount: number;
    gst: number;
    finalAmount: number;
    status: string;
  }>;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    amount: number;
    status: string;
    createdAt: string;
    payments: Array<{
      id: string;
      amount: number;
      paymentMode: string;
      transactionId?: string | null;
      paidAt: string;
    }>;
  }>;
  materialReconciliations: Array<{
    id: string;
    requiredQty: number;
    issuedQty: number;
    usedQty: number;
    remainingQty: number;
    material: {
      id: string;
      name: string;
      unit: string;
      category: {
        id: string;
        name: string;
      };
      brand: {
        id: string;
        name: string;
      };
    };
  }>;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [engineers, setEngineers] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter and selection states
  const [selectedPipelineStage, setSelectedPipelineStage] = useState<
    string | null
  >(null);
  const [activeDetailProject, setActiveDetailProject] =
    useState<ProjectItem | null>(null);

  // Date Range Filter States
  const [datePeriod, setDatePeriod] = useState("This Month");
  const [customFrom, setCustomFrom] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
  );
  const [customTo, setCustomTo] = useState(
    new Date().toISOString().split("T")[0],
  );

  // Global projects period filter states
  const [projectsPeriod, setProjectsPeriod] = useState("This Month");
  const [projectsCustomRange, setProjectsCustomRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    to: new Date().toISOString().split("T")[0],
  });

  // Load selection from sessionStorage on mount to prevent hydration gaps
  useEffect(() => {
    if (typeof window !== "undefined") {
      const persisted = sessionStorage.getItem("fuji_projects_date_period");
      if (persisted) {
        const allowed = [
          "Today",
          "This Month",
          "Last Month",
          "This Year",
          "Custom Range",
        ];
        if (allowed.includes(persisted)) {
          setDatePeriod(persisted);
        }
      }
      const savedFrom = sessionStorage.getItem("fuji_projects_date_from");
      const savedTo = sessionStorage.getItem("fuji_projects_date_to");
      if (savedFrom) setCustomFrom(savedFrom);
      if (savedTo) setCustomTo(savedTo);

      // Restore projects analytics period
      const persistedProjPeriod = sessionStorage.getItem("fuji_projects_analytics_period");
      if (persistedProjPeriod) {
        const allowed = ["Today", "This Month", "Last Month", "This Year", "Custom Range"];
        if (allowed.includes(persistedProjPeriod)) {
          setProjectsPeriod(persistedProjPeriod);
        }
      }
      const persistedProjRange = sessionStorage.getItem("fuji_projects_analytics_custom_range");
      if (persistedProjRange) {
        try {
          setProjectsCustomRange(JSON.parse(persistedProjRange));
        } catch (e) {
          console.error("Failed to parse persisted projects range:", e);
        }
      }
    }
  }, []);

  // Fetch projects list
  const fetchData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsLoading(true);
      else setIsRefreshing(true);

      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Could not load projects data");

      const data = await res.json();
      setProjects(data.projects || []);
      setEngineers(data.engineers || []);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to query project database");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Synchronize active project inside drawer when general state updates
  useEffect(() => {
    if (activeDetailProject) {
      const found = projects.find((p) => p.id === activeDetailProject.id);
      if (found) {
        setActiveDetailProject(found);
      }
    }
  }, [projects, activeDetailProject]);

  // Handle updates inside child components (like details drawer re-assignments)
  const handleProjectUpdated = (updated: ProjectItem) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handlePeriodChange = (val: string) => {
    setDatePeriod(val);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_projects_date_period", val);
    }
  };

  const handleCustomDateChange = (type: "from" | "to", dateVal: string) => {
    if (type === "from") {
      setCustomFrom(dateVal);
      if (typeof window !== "undefined")
        sessionStorage.setItem("fuji_projects_date_from", dateVal);
    } else {
      setCustomTo(dateVal);
      if (typeof window !== "undefined")
        sessionStorage.setItem("fuji_projects_date_to", dateVal);
    }
  };

  // Filter projects by date period
  const dateFilteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const pDate = new Date(p.createdAt);
      return isDateInPeriod(pDate, datePeriod, {
        from: customFrom,
        to: customTo,
      });
    });
  }, [projects, datePeriod, customFrom, customTo]);

  const handleProjectsPeriodChange = (val: string) => {
    setProjectsPeriod(val);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_projects_analytics_period", val);
    }
  };

  const handleProjectsCustomRangeChange = (range: { from: string; to: string }) => {
    setProjectsCustomRange(range);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_projects_analytics_custom_range", JSON.stringify(range));
    }
  };

  const formatCustomDateString = (dateStr: string): string => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const projectsPeriodLabel = useMemo(() => {
    if (projectsPeriod === "Custom Range") {
      return `${formatCustomDateString(projectsCustomRange.from)} - ${formatCustomDateString(projectsCustomRange.to)}`;
    }
    return projectsPeriod;
  }, [projectsPeriod, projectsCustomRange]);

  // Filter projects by global Projects Period for KPI cards ONLY
  const kpiFilteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const created = new Date(p.createdAt);
      const updated = new Date(p.updatedAt || p.createdAt);
      return (
        isDateInPeriod(created, projectsPeriod, projectsCustomRange) ||
        isDateInPeriod(updated, projectsPeriod, projectsCustomRange)
      );
    });
  }, [projects, projectsPeriod, projectsCustomRange]);

  // Simulated export to CSV for ERP dashboard completeness
  const handleExport = () => {
    if (dateFilteredProjects.length === 0) {
      toast.error("No project data available to export");
      return;
    }

    const headers =
      "Project Code,Customer Name,Capacity,City,Stage,Engineer,Start Date,Status\n";
    const csvContent =
      headers +
      dateFilteredProjects
        .map((p) => {
          const en = p.assignedEngineer?.name || "Unassigned";
          return `"${p.projectCode}","${p.customer.name}",${p.systemKw},"${p.customer.city?.name}","${p.customer.currentStage}","${en}","${p.createdAt.split("T")[0]}","${p.status}"`;
        })
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `fuji_projects_${datePeriod.toLowerCase().replace(" ", "_")}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(
      `Exported ${dateFilteredProjects.length} projects successfully`,
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full w-full bg-gray-50 items-center justify-center p-8 select-none animate-in fade-in duration-300">
        <div className="flex flex-col items-center gap-3 bg-white p-6.5 rounded-2xl border border-gray-200 shadow-sm max-w-sm w-full text-center">
          <RefreshCw size={24} className="text-[#1d6fa4] animate-spin" />
          <span className="text-xs font-bold text-gray-800">
            Syncing with operations database...
          </span>
          <span className="text-[10px] text-gray-400 font-medium">
            Fetching real-time solar project pipelines
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4 select-none animate-in fade-in duration-200">
      {/* GLOBAL PROJECTS PERIOD FILTER */}
      <ProjectsPeriodFilter
        selectedPeriod={projectsPeriod}
        onPeriodChange={handleProjectsPeriodChange}
        customRange={projectsCustomRange}
        onCustomRangeChange={handleProjectsCustomRangeChange}
      />

      {/* KPI metric SUMMARY CARDS */}
      <ProjectKpiCards projects={kpiFilteredProjects} periodLabel={projectsPeriodLabel} />

      {/* MAIN OPERATIONS DATA GRID TABLE */}
      <ProjectsTable
        projects={dateFilteredProjects}
        engineers={engineers}
        datePeriod={datePeriod}
        onPeriodChange={handlePeriodChange}
        customFrom={customFrom}
        customTo={customTo}
        onCustomDateChange={handleCustomDateChange}
        onRefresh={() => fetchData(true)}
        isRefreshing={isRefreshing}
        onExport={handleExport}
        onSelectProject={setActiveDetailProject}
      />

      {/* BOTTOM OPERATIONAL ANALYTICS */}
      <ProjectsBottomAnalytics
        projects={dateFilteredProjects}
        engineers={engineers}
      />

      {/* RIGHT SLIDE SHEET DETAIL DRAWERS */}
      <ProjectDetailsDrawer
        project={activeDetailProject}
        engineers={engineers}
        onClose={() => setActiveDetailProject(null)}
        onProjectUpdated={handleProjectUpdated}
      />
    </div>
  );
}
