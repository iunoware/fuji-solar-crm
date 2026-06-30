/* eslint-disable react-hooks/purity */
import { useMemo } from "react";
import {
  Search,
  RotateCcw,
  DownloadCloud,
  FileText,
  Plus,
  Eye,
  User,
  MapPin,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectItem } from "../page";

// Define the Stage mapping list from original pipeline stepper for compatibility
// export const STAGES_LIST = [
//   { key: "QUOTATION_APPROVED", label: "Approved" },
//   { key: "INVOICE_ISSUED", label: "Invoiced" },
//   { key: "PAYMENT_RECEIVED", label: "Deposit Paid" },
//   { key: "INSTALLATION_SCHEDULED", label: "Scheduled" },
//   { key: "INSTALLATION_STARTED", label: "Installing" },
//   { key: "INSTALLATION_COMPLETED", label: "Installed" },
//   { key: "MATERIAL_RECONCILIATION", label: "Reconciled" },
//   { key: "NET_METERING", label: "Net Metering" },
//   { key: "SERVICE_MAINTENANCE", label: "Handover" },
// ];

export const STAGES_LIST = [
  { key: "QUOTATION_APPROVED", label: "Approved" },
  { key: "INVOICE_GENERATED", label: "Invoiced" },
  { key: "PAYMENT_RECEIVED", label: "Deposit Paid" },
  { key: "INSTALLATION_IN_PROGRESS", label: "Installing" },
  { key: "INSTALLATION_COMPLETED", label: "Installed" },
  { key: "RECONCILIATION_PENDING", label: "Reconciled" },
  { key: "SERVICE_MAINTENANCE", label: "Handover" },
];

export const getProjectStageKey = (project: ProjectItem): string => {
  const stage = project.customer.currentStage;
  // If the project is completed, force completion stage
  if (project.status === "COMPLETED") return "SERVICE_MAINTENANCE";
  return stage;
};

interface ProjectsTableProps {
  projects: ProjectItem[];
  allProjects: ProjectItem[];
  totalCount: number;
  engineers: Array<{ id: string; name: string }>;
  cities: Array<{ id: string; name: string }>;

  searchQuery: string;
  setSearchQuery: (val: string) => void;
  stageFilter: string;
  setStageFilter: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  engineerFilter: string;
  setEngineerFilter: (val: string) => void;
  capacityFilter: string;
  setCapacityFilter: (val: string) => void;
  cityFilter: string;
  setCityFilter: (val: string) => void;

  sortField: "createdAt" | "systemKw" | "projectCode" | "customerName";
  setSortField: (
    field: "createdAt" | "systemKw" | "projectCode" | "customerName",
  ) => void;
  sortDirection: "asc" | "desc";
  setSortDirection: (dir: "asc" | "desc") => void;

  currentPage: number;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;

  onSelectProject: (project: ProjectItem) => void;

  // Date filter props to be rendered in the unified grid
  datePeriod: string;
  onPeriodChange: (val: string) => void;
  customFrom: string;
  customTo: string;
  onCustomDateChange: (type: "from" | "to", dateVal: string) => void;

  // Header actions
  onRefresh: () => void;
  isRefreshing: boolean;
  onExport: () => void;
  onNewProjectClick: () => void;
}

function FilterSelect({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      // className={`h-8.5 min-w-0 rounded-lg border text-gray-700 border-gray-200 bg-gray-50 px-3 pr-7 text-xs text-gray-750 font-semibold outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white cursor-pointer appearance-none ${className}`}
      className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 pr-7 text-xs font-semibold text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white cursor-pointer appearance-none scheme:light ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
        backgroundSize: "12px",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 6px center",
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default function ProjectsTable({
  projects,
  allProjects,
  totalCount,
  engineers,
  cities,
  searchQuery,
  setSearchQuery,
  stageFilter,
  setStageFilter,
  statusFilter,
  setStatusFilter,
  engineerFilter,
  setEngineerFilter,
  capacityFilter,
  setCapacityFilter,
  cityFilter,
  setCityFilter,
  sortField,
  setSortField,
  sortDirection,
  setSortDirection,
  currentPage,
  setCurrentPage,
  onSelectProject,
  datePeriod,
  onPeriodChange,
  customFrom,
  customTo,
  onCustomDateChange,
  onRefresh,
  isRefreshing,
  onExport,
  onNewProjectClick,
}: ProjectsTableProps) {
  // Map cities list to options format
  const cityOptions = useMemo(() => {
    return cities.map((c) => ({ value: c.id, label: c.name }));
  }, [cities]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    setCurrentPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 8));

  // Stage mapping config helper
  const getStageLabel = (project: ProjectItem) => {
    const key = getProjectStageKey(project);
    const item = STAGES_LIST.find((s) => s.key === key);
    return item ? item.label : "Initiated";
  };

  // const getStageBadgeColor = (project: ProjectItem) => {
  //   const key = getProjectStageKey(project);
  //   switch (key) {
  //     case "QUOTATION_APPROVED":
  //       return "border-purple-200 bg-purple-50 text-purple-700";
  //     case "INVOICE_GENERATED": // Support DB stage key directly
  //     case "INVOICE_ISSUED":
  //       return "border-indigo-200 bg-indigo-50 text-indigo-700";
  //     case "PAYMENT_RECEIVED":
  //       return "border-sky-200 bg-sky-50 text-sky-700";
  //     case "INSTALLATION_SCHEDULED":
  //       return "border-cyan-200 bg-cyan-50 text-cyan-700";
  //     case "INSTALLATION_IN_PROGRESS": // Support DB stage key directly
  //     case "INSTALLATION_STARTED":
  //       return "border-amber-200 bg-amber-50 text-amber-700";
  //     case "INSTALLATION_COMPLETED":
  //       return "border-emerald-200 bg-emerald-50 text-emerald-700";
  //     case "RECONCILIATION_PENDING": // Support DB stage key directly
  //     case "MATERIAL_RECONCILIATION":
  //       return "border-teal-200 bg-teal-50 text-teal-700";
  //     case "NET_METERING":
  //       return "border-blue-200 bg-blue-50 text-blue-700";
  //     default:
  //       return "border-gray-200 bg-gray-50 text-gray-500";
  //   }
  // };

  const getStageBadgeColor = (project: ProjectItem) => {
    const key = getProjectStageKey(project);

    switch (key) {
      case "QUOTATION_APPROVED":
        return "border-purple-200 bg-purple-50 text-purple-700";

      case "INVOICE_GENERATED":
        return "border-indigo-200 bg-indigo-50 text-indigo-700";

      case "PAYMENT_RECEIVED":
        return "border-sky-200 bg-sky-50 text-sky-700";

      case "INSTALLATION_IN_PROGRESS":
        return "border-amber-200 bg-amber-50 text-amber-700";
      case "INSTALLATION_COMPLETED":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";

      case "RECONCILIATION_PENDING":
        return "border-teal-200 bg-teal-50 text-teal-700";

      case "SERVICE_MAINTENANCE":
        return "border-blue-200 bg-blue-50 text-blue-700";

      default:
        return "border-gray-200 bg-gray-50 text-gray-500";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
      case "ACTIVE":
        return "border-[#1d6fa4]/25 bg-[#1d6fa4]/5 text-[#1d6fa4]";
      case "ON_HOLD":
        return "border-amber-200 bg-amber-50 text-amber-700";
      case "CANCELLED":
        return "border-rose-200 bg-rose-50 text-rose-700";
      default:
        return "border-gray-200 bg-gray-50 text-gray-500";
    }
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStageFilter("All");
    setStatusFilter("All");
    setEngineerFilter("All");
    setCapacityFilter("All");
    setCityFilter("All");
    onPeriodChange("This Month");
  };

  // Dynamic summary values based on all matching filtered results
  const totalCapacity = useMemo(() => {
    const sum = allProjects.reduce((acc, p) => acc + Number(p.systemKw), 0);
    return `${sum.toFixed(1)} kW`;
  }, [allProjects]);

  const activeInstallations = useMemo(() => {
    return allProjects.filter(
      (p) =>
        p.status === "ACTIVE" &&
        // ["INSTALLATION_STARTED", "INSTALLATION_IN_PROGRESS"].includes(
        //   getProjectStageKey(p),
        // ),
        getProjectStageKey(p) === "INSTALLATION_IN_PROGRESS",
    ).length;
  }, [allProjects]);

  const projectsThisMonth = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    return allProjects.filter((p) => {
      const d = new Date(p.createdAt);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    }).length;
  }, [allProjects]);

  const citiesCoveredCount = useMemo(() => {
    const uniqueCities = new Set(
      allProjects.map((p) => p.customer.city?.id).filter(Boolean),
    );
    return uniqueCities.size;
  }, [allProjects]);

  const handleReportsMock = () => {
    toast.info("Opening operational reports. Data exported to pipeline logger.");
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
      {/* Header Panel */}
      <div className="flex flex-col gap-4.5 p-5">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col">
            <h2 className="m-0 text-lg font-bold leading-tight text-gray-900 tracking-tight">
              Projects Management
            </h2>
            <span className="mt-1 text-xs text-gray-400 font-medium">
              Manage solar installation projects, monitor progress, assign engineers, and
              track completion.
            </span>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
            >
              <RotateCcw
                size={14}
                className={isRefreshing ? "animate-spin text-[#1d6fa4]" : "text-gray-500"}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={onExport}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98]"
            >
              <DownloadCloud size={14} className="text-gray-500" />
              Export Projects
            </button>

            <button
              type="button"
              onClick={handleReportsMock}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98]"
            >
              <FileText size={14} className="text-gray-500" />
              Project Reports
            </button>

            <button
              type="button"
              onClick={onNewProjectClick}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-4 py-2 text-xs font-bold text-white transition-all shadow-sm hover:shadow active:scale-[0.98] border-none"
            >
              <Plus size={14} />
              New Project
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-gray-100 pt-4">
          <div className="relative min-w-60 flex-1 max-w-sm">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by code, customer name, mobile..."
              className="h-9 w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 hover:border-gray-300"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600 bg-transparent border-none p-0.5 outline-none"
                title="Clear search"
              >
                <ChevronRight size={14} />
              </button>
            )}
          </div>

          <FilterSelect
            value={stageFilter}
            onChange={(val) => {
              setStageFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "All", label: "All Stages" },
              ...STAGES_LIST.map((s) => ({ value: s.key, label: s.label })),
            ]}
          />

          <FilterSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "All", label: "All Statuses" },
              { value: "ACTIVE", label: "Active" },
              { value: "ON_HOLD", label: "On Hold" },
              { value: "DELAYED", label: "Delayed" },
              { value: "COMPLETED", label: "Completed" },
              { value: "CANCELLED", label: "Cancelled" },
            ]}
          />

          <FilterSelect
            value={engineerFilter}
            onChange={(val) => {
              setEngineerFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "All", label: "All Engineers" },
              { value: "Unassigned", label: "Unassigned" },
              ...engineers.map((e) => ({ value: e.id, label: e.name })),
            ]}
          />

          <FilterSelect
            value={capacityFilter}
            onChange={(val) => {
              setCapacityFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "All", label: "All Capacities" },
              { value: "Small", label: "< 5 kW" },
              { value: "Medium", label: "5 kW - 10 kW" },
              { value: "Large", label: "> 10 kW" },
            ]}
          />

          <FilterSelect
            value={cityFilter}
            onChange={(val) => {
              setCityFilter(val);
              setCurrentPage(1);
            }}
            options={[{ value: "All", label: "All Cities" }, ...cityOptions]}
          />

          <FilterSelect
            value={datePeriod}
            onChange={(val) => {
              onPeriodChange(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "Today", label: "Today" },
              { value: "This Month", label: "This Month" },
              { value: "Last Month", label: "Last Month" },
              { value: "This Year", label: "This Year" },
              { value: "Custom Range", label: "Custom Range" },
            ]}
          />
        </div>

        {/* Custom Range inline panel */}
        {datePeriod === "Custom Range" && (
          <div className="flex flex-wrap items-center gap-4 bg-gray-50/50 rounded-xl p-3 border border-gray-200/60 animate-in slide-in-from-left-2 duration-150">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
              <span>From:</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => onCustomDateChange("from", e.target.value)}
                // className="h-8.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-[#1d6fa4] hover:border-gray-300 cursor-pointer shadow-xs"
                className="h-8.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 outline-none focus:border-[#1d6fa4] hover:border-gray-300 cursor-pointer shadow-xs scheme:light"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
              <span>To:</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => onCustomDateChange("to", e.target.value)}
                // className="h-8.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-[#1d6fa4] hover:border-gray-300 cursor-pointer shadow-xs"
                className="h-8.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 outline-none focus:border-[#1d6fa4] hover:border-gray-300 cursor-pointer shadow-xs scheme:light"
              />
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[10px] uppercase font-bold text-gray-400 hover:text-gray-650 transition-colors ml-auto bg-transparent border-none cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Project Summary Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 pt-3.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-400 font-medium">
            <span>
              Total Capacity:{" "}
              <strong className="text-gray-700 font-bold">{totalCapacity}</strong>
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:inline" />
            <span>
              Active Installations:{" "}
              <strong className="text-gray-700 font-bold">{activeInstallations}</strong>
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:inline" />
            <span>
              Projects This Month:{" "}
              <strong className="text-gray-700 font-bold">{projectsThisMonth}</strong>
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:inline" />
            <span>
              Cities Covered:{" "}
              <strong className="text-gray-700 font-bold">{citiesCoveredCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-semibold">
            <MapPin size={12} className="text-[#1d6fa4]/70" />
            Tamil Nadu Operations
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="min-h-0 flex-1 overflow-auto bg-white border-t border-gray-100">
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white py-20 text-center animate-in fade-in duration-200">
            <div className="p-4 rounded-full bg-gray-50 text-gray-350 mb-3 border border-gray-100">
              <FolderKanban size={32} />
            </div>
            <h3 className="mb-1 text-sm font-bold text-gray-800">No Projects Found</h3>
            <p className="text-xs text-gray-400 mb-4 max-w-xs leading-normal">
              No project records fit the active filter parameters. Adjust filters or
              register a new project.
            </p>
            <button
              type="button"
              onClick={onNewProjectClick}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#15537c] border-none"
            >
              Create Project
            </button>
          </div>
        ) : (
          <table className="w-full min-w-362.5 border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50 backdrop-blur-[2px] sticky top-0 z-10">
                <th
                  onClick={() => handleSort("projectCode")}
                  className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors "
                >
                  <div className="flex items-center gap-1">
                    Project ID
                    <ArrowUpDown size={11} className="shrink-0 text-gray-350" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("customerName")}
                  className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors "
                >
                  <div className="flex items-center gap-1">
                    Customer Name
                    <ArrowUpDown size={11} className="shrink-0 text-gray-350" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("systemKw")}
                  className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors "
                >
                  <div className="flex items-center gap-1">
                    Capacity
                    <ArrowUpDown size={11} className="shrink-0 text-gray-350" />
                  </div>
                </th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 ">
                  Location
                </th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 ">
                  Project Stage
                </th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 ">
                  Engineer
                </th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors "
                >
                  <div className="flex items-center gap-1">
                    Start Date
                    <ArrowUpDown size={11} className="shrink-0 text-gray-350" />
                  </div>
                </th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 ">
                  Status
                </th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 text-center ">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {projects.map((project) => {
                const isDelayed =
                  project.status !== "COMPLETED" &&
                  project.expectedCompletionDate &&
                  new Date(project.expectedCompletionDate).getTime() < Date.now();
                return (
                  <tr
                    key={project.id}
                    onClick={() => onSelectProject(project)}
                    className="hover:bg-gray-55/30 transition-colors duration-150 cursor-pointer"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-gray-900">
                      {project.projectCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-gray-900">
                      {project.customer.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-extrabold text-[#1d6fa4]">
                      {Number(project.systemKw)} kW
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-gray-500 font-semibold">
                      <div className="flex items-center gap-1">
                        <MapPin size={11} className="text-gray-400 shrink-0" />
                        {project.customer.city?.name || "Tamil Nadu"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide leading-none uppercase ${getStageBadgeColor(
                          project,
                        )}`}
                      >
                        {getStageLabel(project)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-700 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5.5 h-5.5 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 text-[10px] font-bold shrink-0">
                          <User size={10} />
                        </div>
                        <span className="truncate max-w-30 text-gray-600 font-medium">
                          {project.assignedEngineer?.name || "Unassigned"}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-gray-400 font-semibold">
                      {formatDate(project.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {isDelayed ? (
                        <span className="inline-block rounded-full border border-rose-200 bg-rose-50 text-rose-700 px-2.5 py-0.5 text-[10px] font-bold tracking-wide leading-none uppercase animate-pulse">
                          Delayed
                        </span>
                      ) : (
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide leading-none uppercase ${getStatusBadgeColor(
                            project.status,
                          )}`}
                        >
                          {project.status}
                        </span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3.5 text-xs text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => onSelectProject(project)}
                        className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-[#1d6fa4] hover:bg-blue-50/30 hover:border-[#1d6fa4]/20 transition-all cursor-pointer bg-white active:scale-90 flex items-center justify-center mx-auto"
                        title="View Details"
                      >
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white shrink-0 ">
        <span className="text-xs text-gray-400 font-semibold">
          Showing {Math.min(totalCount, (currentPage - 1) * 8 + 1)} to{" "}
          {Math.min(totalCount, currentPage * 8)} of {totalCount} projects
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-white transition-all"
          >
            <ChevronLeft size={14} />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                currentPage === i + 1
                  ? "bg-[#1d6fa4] text-white shadow-xs"
                  : "border border-gray-200 text-gray-605 hover:bg-gray-50 cursor-pointer bg-white hover:border-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-white transition-all"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
