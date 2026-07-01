// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable react-hooks/set-state-in-effect */
// "use client";

// import { useState, useEffect, useMemo, useCallback } from "react";
// import { RefreshCw } from "lucide-react";
// import { toast } from "sonner";

// import ProjectKpiCards from "./(components)/project-kpi-cards";
// import ProjectsTable from "./(components)/projects-table";
// import ProjectDetailsDrawer from "./(components)/project-details-drawer";
// import ProjectsBottomAnalytics from "./(components)/projects-bottom-analytics";
// import ProjectsPeriodFilter from "./(components)/projects-period-filter";
// import NewProjectModal from "./(components)/new-project-modal";

// // Declarations of database relation structures for TS safety
// export interface ProjectItem {
//   id: string;
//   projectCode: string;
//   projectName: string;
//   systemKw: number;
//   status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
//   createdAt: string;
//   updatedAt: string;
//   expectedStartDate?: string | null;
//   expectedCompletionDate?: string | null;
//   notes?: string | null;
//   priority?: string | null;
//   installationType?: string | null;
//   customerId: string;
//   assignedEngineerId?: string | null;
//   customer: {
//     id: string;
//     name: string;
//     phone: string;
//     email?: string | null;
//     address?: string | null;
//     currentStage: string;
//     city: {
//       id: string;
//       name: string;
//     };
//     channelPartner?: {
//       id: string;
//       name: string;
//     } | null;
//     customerDocuments: Array<{
//       id: string;
//       documentId: string;
//       documentValue: string;
//       remarks?: string | null;
//       document: {
//         id: string;
//         name: string;
//         inputType: string;
//         isRequired: boolean;
//       };
//     }>;
//   };
//   assignedEngineer?: {
//     id: string;
//     name: string;
//     email: string;
//     phone?: string | null;
//   } | null;
//   siteVisits: Array<{
//     id: string;
//     visitDate: string;
//     status: string;
//     remarks?: string | null;
//     completedAt?: string | null;
//   }>;
//   installations: Array<{
//     id: string;
//     installationDate: string;
//     status: string;
//     remarks?: string | null;
//     completedAt?: string | null;
//   }>;
//   quotations: Array<{
//     id: string;
//     quotationNumber: string;
//     amount: number;
//     discount: number;
//     gst: number;
//     finalAmount: number;
//     status: string;
//   }>;
//   invoices: Array<{
//     id: string;
//     invoiceNumber: string;
//     amount: number;
//     status: string;
//     createdAt: string;
//     payments: Array<{
//       id: string;
//       amount: number;
//       paymentMode: string;
//       transactionId?: string | null;
//       paidAt: string;
//     }>;
//   }>;
//   materialReconciliations: Array<{
//     id: string;
//     requiredQty: number;
//     issuedQty: number;
//     usedQty: number;
//     remainingQty: number;
//     material: {
//       id: string;
//       name: string;
//       unit: string;
//       category: {
//         id: string;
//         name: string;
//       };
//       brand: {
//         id: string;
//         name: string;
//       };
//     };
//   }>;
// }

// export default function ProjectsPage() {
//   const [projects, setProjects] = useState<ProjectItem[]>([]);
//   const [allProjects, setAllProjects] = useState<ProjectItem[]>([]);
//   const [kpiFilteredProjects, setKpiFilteredProjects] = useState<ProjectItem[]>([]);
//   const [engineers, setEngineers] = useState<Array<{ id: string; name: string }>>([]);
//   const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

//   // Filter and selection states lifted from ProjectsTable
//   const [searchQuery, setSearchQuery] = useState("");
//   const [stageFilter, setStageFilter] = useState("All");
//   const [statusFilter, setStatusFilter] = useState("All");
//   const [engineerFilter, setEngineerFilter] = useState("All");
//   const [capacityFilter, setCapacityFilter] = useState("All");
//   const [cityFilter, setCityFilter] = useState("All");

//   // Sort states lifted from ProjectsTable
//   const [sortField, setSortField] = useState<
//     "createdAt" | "systemKw" | "projectCode" | "customerName"
//   >("createdAt");
//   const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

//   // Pagination states lifted from ProjectsTable
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);

//   const [activeDetailProject, setActiveDetailProject] = useState<ProjectItem | null>(
//     null,
//   );

//   // Date Range Filter States
//   const [datePeriod, setDatePeriod] = useState("All Time");
//   const [customFrom, setCustomFrom] = useState(
//     new Date(new Date().getFullYear(), new Date().getMonth(), 1)
//       .toISOString()
//       .split("T")[0],
//   );
//   const [customTo, setCustomTo] = useState(new Date().toISOString().split("T")[0]);

//   // Global projects period filter states
//   const [projectsPeriod, setProjectsPeriod] = useState("All Time");
//   const [projectsCustomRange, setProjectsCustomRange] = useState({
//     from: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
//       .toISOString()
//       .split("T")[0],
//     to: new Date().toISOString().split("T")[0],
//   });

//   // Load selection from sessionStorage on mount to prevent hydration gaps
//   useEffect(() => {
//     if (typeof window !== "undefined") {
//       const persisted = sessionStorage.getItem("fuji_projects_date_period");
//       if (persisted) {
//         const allowed = [
//           "Today",
//           "This Month",
//           "Last Month",
//           "This Year",
//           "Custom Range",
//         ];
//         if (allowed.includes(persisted)) {
//           setDatePeriod(persisted);
//         }
//       }
//       const savedFrom = sessionStorage.getItem("fuji_projects_date_from");
//       const savedTo = sessionStorage.getItem("fuji_projects_date_to");
//       if (savedFrom) setCustomFrom(savedFrom);
//       if (savedTo) setCustomTo(savedTo);

//       // Restore projects analytics period
//       const persistedProjPeriod = sessionStorage.getItem(
//         "fuji_projects_analytics_period",
//       );
//       if (persistedProjPeriod) {
//         const allowed = [
//           "Today",
//           "This Month",
//           "Last Month",
//           "This Year",
//           "Custom Range",
//         ];
//         if (allowed.includes(persistedProjPeriod)) {
//           setProjectsPeriod(persistedProjPeriod);
//         }
//       }
//       const persistedProjRange = sessionStorage.getItem(
//         "fuji_projects_analytics_custom_range",
//       );
//       if (persistedProjRange) {
//         try {
//           setProjectsCustomRange(JSON.parse(persistedProjRange));
//         } catch (e) {
//           console.error("Failed to parse persisted projects range:", e);
//         }
//       }
//     }
//   }, []);

//   // Fetch projects list
//   const fetchData = useCallback(
//     async (isSilent = false) => {
//       try {
//         if (!isSilent) setIsLoading(true);
//         else setIsRefreshing(true);

//         const params = new URLSearchParams();
//         params.set("backend", "true");
//         params.set("search", searchQuery);
//         params.set("stage", stageFilter);
//         params.set("status", statusFilter);
//         params.set("engineer", engineerFilter);
//         params.set("capacity", capacityFilter);
//         params.set("city", cityFilter);
//         params.set("datePeriod", datePeriod);
//         params.set("from", customFrom);
//         params.set("to", customTo);

//         params.set("projectsPeriod", projectsPeriod);
//         params.set("projectsFrom", projectsCustomRange.from);
//         params.set("projectsTo", projectsCustomRange.to);

//         params.set("page", String(currentPage));
//         params.set("limit", "8");
//         params.set("sortBy", sortField);
//         params.set("sortOrder", sortDirection);

//         const res = await fetch(`/api/projects?${params.toString()}`);
//         if (!res.ok) throw new Error("Could not load projects data");

//         const data = await res.json();
//         setProjects(data.projects || []);
//         setAllProjects(data.allProjects || []);
//         setKpiFilteredProjects(data.kpiProjects || []);
//         setTotalCount(data.totalCount || 0);
//         setEngineers(data.engineers || []);
//         setCities(data.cities || []);
//       } catch (err: any) {
//         console.error(err);
//         toast.error(err.message || "Failed to query project database");
//       } finally {
//         setIsLoading(false);
//         setIsRefreshing(false);
//       }
//     },
//     [
//       searchQuery,
//       stageFilter,
//       statusFilter,
//       engineerFilter,
//       capacityFilter,
//       cityFilter,
//       datePeriod,
//       customFrom,
//       customTo,
//       projectsPeriod,
//       projectsCustomRange,
//       currentPage,
//       sortField,
//       sortDirection,
//     ],
//   );

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   // Synchronize active project inside drawer when general state updates
//   useEffect(() => {
//     if (activeDetailProject) {
//       const found = projects.find((p) => p.id === activeDetailProject.id);
//       if (found) {
//         setActiveDetailProject(found);
//       }
//     }
//   }, [projects, activeDetailProject]);

//   // Fetch full project by ID when opening the drawer
//   const handleSelectProject = async (pItem: ProjectItem) => {
//     try {
//       setActiveDetailProject(pItem);
//       const res = await fetch(`/api/projects/${pItem.id}`);
//       if (!res.ok) throw new Error("Failed to load project details");
//       const fullProject = await res.json();
//       setActiveDetailProject(fullProject);
//     } catch (err: any) {
//       console.error(err);
//       toast.error("Failed to load full project details");
//     }
//   };

//   // Handle updates inside child components (like details drawer re-assignments)
//   const handleProjectUpdated = (updated: ProjectItem) => {
//     setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
//     setAllProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
//     setKpiFilteredProjects((prev) =>
//       prev.map((p) => (p.id === updated.id ? updated : p)),
//     );
//     setActiveDetailProject(updated);
//   };

//   const handlePeriodChange = (val: string) => {
//     setDatePeriod(val);
//     setCurrentPage(1);
//     if (typeof window !== "undefined") {
//       sessionStorage.setItem("fuji_projects_date_period", val);
//     }
//   };

//   const handleCustomDateChange = (type: "from" | "to", dateVal: string) => {
//     setCurrentPage(1);
//     if (type === "from") {
//       setCustomFrom(dateVal);
//       if (typeof window !== "undefined")
//         sessionStorage.setItem("fuji_projects_date_from", dateVal);
//     } else {
//       setCustomTo(dateVal);
//       if (typeof window !== "undefined")
//         sessionStorage.setItem("fuji_projects_date_to", dateVal);
//     }
//   };

//   const handleProjectsPeriodChange = (val: string) => {
//     setProjectsPeriod(val);
//     if (typeof window !== "undefined") {
//       sessionStorage.setItem("fuji_projects_analytics_period", val);
//     }
//   };

//   const handleProjectsCustomRangeChange = (range: { from: string; to: string }) => {
//     setProjectsCustomRange(range);
//     if (typeof window !== "undefined") {
//       sessionStorage.setItem(
//         "fuji_projects_analytics_custom_range",
//         JSON.stringify(range),
//       );
//     }
//   };

//   const formatCustomDateString = (dateStr: string): string => {
//     if (!dateStr) return "";
//     const d = new Date(dateStr);
//     if (isNaN(d.getTime())) return "";
//     const day = String(d.getDate()).padStart(2, "0");
//     const months = [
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
//     const month = months[d.getMonth()];
//     const year = d.getFullYear();
//     return `${day} ${month} ${year}`;
//   };

//   const projectsPeriodLabel = useMemo(() => {
//     if (projectsPeriod === "Custom Range") {
//       return `${formatCustomDateString(projectsCustomRange.from)} - ${formatCustomDateString(projectsCustomRange.to)}`;
//     }
//     return projectsPeriod;
//   }, [projectsPeriod, projectsCustomRange]);

//   // Simulated export to CSV for ERP dashboard completeness
//   const handleExport = () => {
//     if (allProjects.length === 0) {
//       toast.error("No project data available to export");
//       return;
//     }

//     const headers =
//       "Project Code,Customer Name,Capacity,City,Stage,Engineer,Start Date,Status\n";
//     const csvContent =
//       headers +
//       allProjects
//         .map((p) => {
//           const en = p.assignedEngineer?.name || "Unassigned";
//           const isDelayed =
//             p.status !== "COMPLETED" &&
//             p.expectedCompletionDate &&
//             new Date(p.expectedCompletionDate).getTime() < Date.now();
//           const displayStatus = isDelayed ? "DELAYED" : p.status;
//           return `"${p.projectCode}","${p.customer.name}",${p.systemKw},"${p.customer.city?.name}","${p.customer.currentStage}","${en}","${p.createdAt.split("T")[0]}","${displayStatus}"`;
//         })
//         .join("\n");

//     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.setAttribute("href", url);
//     link.setAttribute(
//       "download",
//       `fuji_projects_${datePeriod.toLowerCase().replace(" ", "_")}.csv`,
//     );
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     toast.success(`Exported ${allProjects.length} projects successfully`);
//   };

//   if (isLoading) {
//     return (
//       <div className="flex flex-col h-full w-full bg-gray-50 items-center justify-center p-8  animate-in fade-in duration-300">
//         <div className="flex flex-col items-center gap-3 bg-white p-6.5 rounded-2xl border border-gray-200 shadow-sm max-w-sm w-full text-center">
//           <RefreshCw size={24} className="text-[#1d6fa4] animate-spin" />
//           <span className="text-xs font-bold text-gray-800">
//             Syncing with operations database...
//           </span>
//           <span className="text-[10px] text-gray-400 font-medium">
//             Fetching real-time solar project pipelines
//           </span>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4  animate-in fade-in duration-200">
//       {/* GLOBAL PROJECTS PERIOD FILTER */}
//       <ProjectsPeriodFilter
//         selectedPeriod={projectsPeriod}
//         onPeriodChange={handleProjectsPeriodChange}
//         customRange={projectsCustomRange}
//         onCustomRangeChange={handleProjectsCustomRangeChange}
//       />

//       {/* KPI metric SUMMARY CARDS */}
//       <ProjectKpiCards projects={kpiFilteredProjects} periodLabel={projectsPeriodLabel} />

//       {/* MAIN OPERATIONS DATA GRID TABLE */}
//       <ProjectsTable
//         projects={projects}
//         allProjects={allProjects}
//         totalCount={totalCount}
//         engineers={engineers}
//         cities={cities}
//         searchQuery={searchQuery}
//         setSearchQuery={setSearchQuery}
//         stageFilter={stageFilter}
//         setStageFilter={setStageFilter}
//         statusFilter={statusFilter}
//         setStatusFilter={setStatusFilter}
//         engineerFilter={engineerFilter}
//         setEngineerFilter={setEngineerFilter}
//         capacityFilter={capacityFilter}
//         setCapacityFilter={setCapacityFilter}
//         cityFilter={cityFilter}
//         setCityFilter={setCityFilter}
//         sortField={sortField}
//         setSortField={setSortField}
//         sortDirection={sortDirection}
//         setSortDirection={setSortDirection}
//         currentPage={currentPage}
//         setCurrentPage={setCurrentPage}
//         datePeriod={datePeriod}
//         onPeriodChange={handlePeriodChange}
//         customFrom={customFrom}
//         customTo={customTo}
//         onCustomDateChange={handleCustomDateChange}
//         onRefresh={() => fetchData(true)}
//         isRefreshing={isRefreshing}
//         onExport={handleExport}
//         onSelectProject={handleSelectProject}
//         onNewProjectClick={() => setIsNewProjectModalOpen(true)}
//       />

//       {/* BOTTOM OPERATIONAL ANALYTICS */}
//       <ProjectsBottomAnalytics projects={allProjects} engineers={engineers} />

//       {/* RIGHT SLIDE SHEET DETAIL DRAWERS */}
//       <ProjectDetailsDrawer
//         project={activeDetailProject}
//         engineers={engineers}
//         onClose={() => setActiveDetailProject(null)}
//         onProjectUpdated={handleProjectUpdated}
//       />

//       {/* NEW PROJECT MODAL */}
//       <NewProjectModal
//         isOpen={isNewProjectModalOpen}
//         onClose={() => setIsNewProjectModalOpen(false)}
//         onSuccess={() => fetchData(true)}
//         engineers={engineers}
//         cities={cities}
//       />
//     </div>
//   );
// }

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import ProjectKpiCards from "./(components)/project-kpi-cards";
import ProjectsTable from "./(components)/projects-table";
import ProjectDetailsDrawer from "./(components)/project-details-drawer";
import ProjectsBottomAnalytics from "./(components)/projects-bottom-analytics";
import ProjectsPeriodFilter from "./(components)/projects-period-filter";
import NewProjectModal from "./(components)/new-project-modal";

// Declarations of database relation structures for TS safety
export interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  expectedStartDate?: string | null;
  expectedCompletionDate?: string | null;
  notes?: string | null;
  priority?: string | null;
  installationType?: string | null;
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

function AccessDeniedScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 [color-scheme:light]">
      <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert size={24} />
        </div>
        <h1 className="text-lg font-bold text-slate-950">Access denied</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          You don&apos;t have permission to access the Projects page.
        </p>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [allProjects, setAllProjects] = useState<ProjectItem[]>([]);
  const [kpiFilteredProjects, setKpiFilteredProjects] = useState<ProjectItem[]>([]);
  const [engineers, setEngineers] = useState<Array<{ id: string; name: string }>>([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  // Filter and selection states lifted from ProjectsTable
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [engineerFilter, setEngineerFilter] = useState("All");
  const [capacityFilter, setCapacityFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");

  // Sort states lifted from ProjectsTable
  const [sortField, setSortField] = useState<
    "createdAt" | "systemKw" | "projectCode" | "customerName"
  >("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Pagination states lifted from ProjectsTable
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [activeDetailProject, setActiveDetailProject] = useState<ProjectItem | null>(
    null,
  );

  // Date Range Filter States
  const [datePeriod, setDatePeriod] = useState("All Time");
  const [customFrom, setCustomFrom] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
  );
  const [customTo, setCustomTo] = useState(new Date().toISOString().split("T")[0]);

  // Global projects period filter states
  const [projectsPeriod, setProjectsPeriod] = useState("All Time");
  const [projectsCustomRange, setProjectsCustomRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    to: new Date().toISOString().split("T")[0],
  });

  // Load selection from sessionStorage on mount to prevent hydration gaps
  useEffect(() => {
    if (typeof window !== "undefined") {
      const persisted = sessionStorage.getItem("fuji_projects_date_period");
      if (persisted) {
        const allowed = [
          "All Time",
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
      const persistedProjPeriod = sessionStorage.getItem(
        "fuji_projects_analytics_period",
      );
      if (persistedProjPeriod) {
        const allowed = [
          "All Time",
          "Today",
          "This Month",
          "Last Month",
          "This Year",
          "Custom Range",
        ];
        if (allowed.includes(persistedProjPeriod)) {
          setProjectsPeriod(persistedProjPeriod);
        }
      }
      const persistedProjRange = sessionStorage.getItem(
        "fuji_projects_analytics_custom_range",
      );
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
  const fetchData = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) setIsLoading(true);
        else setIsRefreshing(true);

        const params = new URLSearchParams();
        params.set("backend", "true");
        params.set("search", searchQuery);
        params.set("stage", stageFilter);
        params.set("status", statusFilter);
        params.set("engineer", engineerFilter);
        params.set("capacity", capacityFilter);
        params.set("city", cityFilter);
        params.set("datePeriod", datePeriod);
        params.set("from", customFrom);
        params.set("to", customTo);

        params.set("projectsPeriod", projectsPeriod);
        params.set("projectsFrom", projectsCustomRange.from);
        params.set("projectsTo", projectsCustomRange.to);

        params.set("page", String(currentPage));
        params.set("limit", "8");
        params.set("sortBy", sortField);
        params.set("sortOrder", sortDirection);

        const res = await fetch(`/api/projects?${params.toString()}`, {
          cache: "no-store",
        });

        if (res.status === 401 || res.status === 403) {
          setAccessDenied(true);
          return;
        }

        if (!res.ok) throw new Error("Could not load projects data");

        setAccessDenied(false);

        const data = await res.json();
        setProjects(data.projects || []);
        setAllProjects(data.allProjects || []);
        setKpiFilteredProjects(data.kpiProjects || []);
        setTotalCount(data.totalCount || 0);
        setEngineers(data.engineers || []);
        setCities(data.cities || []);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to query project database");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      searchQuery,
      stageFilter,
      statusFilter,
      engineerFilter,
      capacityFilter,
      cityFilter,
      datePeriod,
      customFrom,
      customTo,
      projectsPeriod,
      projectsCustomRange,
      currentPage,
      sortField,
      sortDirection,
    ],
  );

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

  // Fetch full project by ID when opening the drawer
  const handleSelectProject = async (pItem: ProjectItem) => {
    try {
      setActiveDetailProject(pItem);
      const res = await fetch(`/api/projects/${pItem.id}`, {
        cache: "no-store",
      });

      if (res.status === 401 || res.status === 403) {
        setAccessDenied(true);
        return;
      }

      if (!res.ok) throw new Error("Failed to load project details");

      setAccessDenied(false);

      const fullProject = await res.json();
      setActiveDetailProject(fullProject);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load full project details");
    }
  };

  // Handle updates inside child components (like details drawer re-assignments)
  const handleProjectUpdated = (updated: ProjectItem) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setAllProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setKpiFilteredProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p)),
    );
    setActiveDetailProject(updated);
  };

  const handlePeriodChange = (val: string) => {
    setDatePeriod(val);
    setCurrentPage(1);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_projects_date_period", val);
    }
  };

  const handleCustomDateChange = (type: "from" | "to", dateVal: string) => {
    setCurrentPage(1);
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

  const handleProjectsPeriodChange = (val: string) => {
    setProjectsPeriod(val);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_projects_analytics_period", val);
    }
  };

  const handleProjectsCustomRangeChange = (range: { from: string; to: string }) => {
    setProjectsCustomRange(range);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "fuji_projects_analytics_custom_range",
        JSON.stringify(range),
      );
    }
  };

  const formatCustomDateString = (dateStr: string): string => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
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

  // Simulated export to CSV for ERP dashboard completeness
  const handleExport = () => {
    if (allProjects.length === 0) {
      toast.error("No project data available to export");
      return;
    }

    const headers =
      "Project Code,Customer Name,Capacity,City,Stage,Engineer,Start Date,Status\n";
    const csvContent =
      headers +
      allProjects
        .map((p) => {
          const en = p.assignedEngineer?.name || "Unassigned";
          const isDelayed =
            p.status !== "COMPLETED" &&
            p.expectedCompletionDate &&
            new Date(p.expectedCompletionDate).getTime() < Date.now();
          const displayStatus = isDelayed ? "DELAYED" : p.status;
          return `"${p.projectCode}","${p.customer.name}",${p.systemKw},"${p.customer.city?.name}","${p.customer.currentStage}","${en}","${p.createdAt.split("T")[0]}","${displayStatus}"`;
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
    toast.success(`Exported ${allProjects.length} projects successfully`);
  };

  if (accessDenied) {
    return <AccessDeniedScreen />;
  }

  if (isLoading) {
    return (
      <div className="flex flex-col h-full w-full bg-gray-50 items-center justify-center p-8  animate-in fade-in duration-300">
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
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4  animate-in fade-in duration-200">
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
        projects={projects}
        allProjects={allProjects}
        totalCount={totalCount}
        engineers={engineers}
        cities={cities}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        stageFilter={stageFilter}
        setStageFilter={setStageFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        engineerFilter={engineerFilter}
        setEngineerFilter={setEngineerFilter}
        capacityFilter={capacityFilter}
        setCapacityFilter={setCapacityFilter}
        cityFilter={cityFilter}
        setCityFilter={setCityFilter}
        sortField={sortField}
        setSortField={setSortField}
        sortDirection={sortDirection}
        setSortDirection={setSortDirection}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        datePeriod={datePeriod}
        onPeriodChange={handlePeriodChange}
        customFrom={customFrom}
        customTo={customTo}
        onCustomDateChange={handleCustomDateChange}
        onRefresh={() => fetchData(true)}
        isRefreshing={isRefreshing}
        onExport={handleExport}
        onSelectProject={handleSelectProject}
        onNewProjectClick={() => setIsNewProjectModalOpen(true)}
      />

      {/* BOTTOM OPERATIONAL ANALYTICS */}
      <ProjectsBottomAnalytics projects={allProjects} engineers={engineers} />

      {/* RIGHT SLIDE SHEET DETAIL DRAWERS */}
      <ProjectDetailsDrawer
        project={activeDetailProject}
        engineers={engineers}
        onClose={() => setActiveDetailProject(null)}
        onProjectUpdated={handleProjectUpdated}
      />

      {/* NEW PROJECT MODAL */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onSuccess={() => fetchData(true)}
        engineers={engineers}
        cities={cities}
      />
    </div>
  );
}
