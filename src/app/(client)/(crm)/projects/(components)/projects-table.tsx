import React, { useState, useMemo } from "react";
import { Search, RotateCcw, DownloadCloud, FileText, Plus, Eye, User, MapPin, ArrowUpDown, ChevronLeft, ChevronRight, FolderKanban } from "lucide-react";
import { toast } from "sonner";
import { ProjectItem } from "../page";

// Define the Stage mapping list from original pipeline stepper for compatibility
export const STAGES_LIST = [
  { key: "QUOTATION_APPROVED", label: "Approved" },
  { key: "INVOICE_ISSUED", label: "Invoiced" },
  { key: "PAYMENT_RECEIVED", label: "Deposit Paid" },
  { key: "INSTALLATION_SCHEDULED", label: "Scheduled" },
  { key: "INSTALLATION_STARTED", label: "Installing" },
  { key: "INSTALLATION_COMPLETED", label: "Installed" },
  { key: "MATERIAL_RECONCILIATION", label: "Reconciled" },
  { key: "NET_METERING", label: "Net Metering" },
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
  engineers: Array<{ id: string; name: string }>;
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
      className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 pr-7 text-xs text-gray-750 font-semibold outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white cursor-pointer appearance-none ${className}`}
      style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 6px center' }}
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
  engineers,
  onSelectProject,
  datePeriod,
  onPeriodChange,
  customFrom,
  customTo,
  onCustomDateChange,
  onRefresh,
  isRefreshing,
  onExport,
}: ProjectsTableProps) {
  // Local filters matching the user request
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [engineerFilter, setEngineerFilter] = useState("All");
  const [capacityFilter, setCapacityFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");

  // Sort states
  const [sortField, setSortField] = useState<"createdAt" | "systemKw" | "projectCode" | "customerName">("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Extract cities from projects
  const cities = useMemo(() => {
    const cityMap = new Map<string, string>();
    projects.forEach((p) => {
      if (p.customer.city?.id && p.customer.city?.name) {
        cityMap.set(p.customer.city.id, p.customer.city.name);
      }
    });
    return Array.from(cityMap.entries()).map(([id, name]) => ({ value: id, label: name }));
  }, [projects]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    setCurrentPage(1);
  };

  // Filter projects based on toolbar filter states
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        p.projectCode.toLowerCase().includes(query) ||
        p.projectName.toLowerCase().includes(query) ||
        p.customer.name.toLowerCase().includes(query) ||
        p.customer.phone.includes(query);

      // 2. Stage Filter
      const stageKey = getProjectStageKey(p);
      const matchesStage = stageFilter === "All" || stageKey === stageFilter;

      // 3. Status Filter
      const matchesStatus = statusFilter === "All" || p.status === statusFilter;

      // 4. Engineer Filter
      const matchesEngineer =
        engineerFilter === "All" ||
        (engineerFilter === "Unassigned" && !p.assignedEngineerId) ||
        p.assignedEngineerId === engineerFilter;

      // 5. Capacity Filter
      const kw = Number(p.systemKw);
      let matchesCapacity = true;
      if (capacityFilter === "Small") {
        matchesCapacity = kw < 5;
      } else if (capacityFilter === "Medium") {
        matchesCapacity = kw >= 5 && kw <= 10;
      } else if (capacityFilter === "Large") {
        matchesCapacity = kw > 10;
      }

      // 6. City Filter
      const matchesCity = cityFilter === "All" || p.customer.city?.id === cityFilter;

      return matchesSearch && matchesStage && matchesStatus && matchesEngineer && matchesCapacity && matchesCity;
    });
  }, [projects, searchQuery, stageFilter, statusFilter, engineerFilter, capacityFilter, cityFilter]);

  // Sort filtered projects
  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((a, b) => {
      let valA: any;
      let valB: any;

      if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (sortField === "systemKw") {
        valA = Number(a.systemKw);
        valB = Number(b.systemKw);
      } else if (sortField === "customerName") {
        valA = a.customer.name.toLowerCase();
        valB = b.customer.name.toLowerCase();
      } else {
        valA = a.projectCode.toLowerCase();
        valB = b.projectCode.toLowerCase();
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredProjects, sortField, sortDirection]);

  // Paginate sorted projects
  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProjects.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProjects, currentPage]);

  const totalPages = Math.max(1, Math.ceil(sortedProjects.length / itemsPerPage));

  // Stage mapping config helper
  const getStageLabel = (project: ProjectItem) => {
    const key = getProjectStageKey(project);
    const item = STAGES_LIST.find((s) => s.key === key);
    return item ? item.label : "Initiated";
  };

  const getStageBadgeColor = (project: ProjectItem) => {
    const key = getProjectStageKey(project);
    switch (key) {
      case "QUOTATION_APPROVED":
        return "border-purple-200 bg-purple-50 text-purple-700";
      case "INVOICE_ISSUED":
        return "border-indigo-200 bg-indigo-50 text-indigo-700";
      case "PAYMENT_RECEIVED":
        return "border-sky-200 bg-sky-50 text-sky-700";
      case "INSTALLATION_SCHEDULED":
        return "border-cyan-200 bg-cyan-50 text-cyan-700";
      case "INSTALLATION_STARTED":
        return "border-amber-200 bg-amber-50 text-amber-700";
      case "INSTALLATION_COMPLETED":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
      case "MATERIAL_RECONCILIATION":
        return "border-teal-200 bg-teal-50 text-teal-700";
      case "NET_METERING":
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

  // Dynamic summary values based on filtered results
  const totalCapacity = useMemo(() => {
    const sum = filteredProjects.reduce((acc, p) => acc + Number(p.systemKw), 0);
    return `${sum.toFixed(1)} kW`;
  }, [filteredProjects]);

  const activeInstallations = useMemo(() => {
    return filteredProjects.filter(
      (p) => p.status === "ACTIVE" && getProjectStageKey(p) === "INSTALLATION_STARTED"
    ).length;
  }, [filteredProjects]);

  const projectsThisMonth = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    return filteredProjects.filter((p) => {
      const d = new Date(p.createdAt);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    }).length;
  }, [filteredProjects]);

  const citiesCoveredCount = useMemo(() => {
    const uniqueCities = new Set(filteredProjects.map((p) => p.customer.city?.id).filter(Boolean));
    return uniqueCities.size;
  }, [filteredProjects]);

  const handleCreateProjectMock = () => {
    toast.success("Create Project workflow initialized. Form will link to operations database.");
  };

  const handleReportsMock = () => {
    toast.info("Opening operational reports. Data exported to pipeline logger.");
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm select-none">
      {/* Header Panel */}
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col">
            <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
              Projects Management
            </h2>
            <span className="mt-1 text-xs text-gray-400">
              Manage solar installation projects, monitor progress, assign engineers, and track completion.
            </span>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={onExport}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <DownloadCloud size={14} />
              Export Projects
            </button>

            <button
              type="button"
              onClick={handleReportsMock}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <FileText size={14} />
              Project Reports
            </button>

            <button
              type="button"
              onClick={handleCreateProjectMock}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
            >
              <Plus size={14} />
              New Project
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-7">
          <div className="relative md:col-span-2 xl:col-span-2">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by code, customer name, mobile..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-8.5 pr-8.5 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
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

          <div className="flex gap-2">
            <FilterSelect
              value={cityFilter}
              onChange={(val) => {
                setCityFilter(val);
                setCurrentPage(1);
              }}
              className="flex-1"
              options={[
                { value: "All", label: "All Cities" },
                ...cities,
              ]}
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
        </div>

        {/* Custom Range inline panel */}
        {datePeriod === "Custom Range" && (
          <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-2.5 border border-gray-150 animate-in slide-in-from-left-2 duration-150">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
              <span>From:</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => onCustomDateChange("from", e.target.value)}
                className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold outline-none focus:border-[#1d6fa4] cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
              <span>To:</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => onCustomDateChange("to", e.target.value)}
                className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold outline-none focus:border-[#1d6fa4] cursor-pointer"
              />
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[10px] uppercase font-bold text-gray-400 hover:text-gray-600 transition-colors ml-auto"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Project Summary Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium">
            <span>Total Capacity: <strong className="text-gray-800">{totalCapacity}</strong></span>
            <span>Active Installations: <strong className="text-gray-800">{activeInstallations}</strong></span>
            <span>Projects This Month: <strong className="text-gray-800">{projectsThisMonth}</strong></span>
            <span>Cities Covered: <strong className="text-gray-800">{citiesCoveredCount}</strong></span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-semibold">
            <MapPin size={13} />
            Tamil Nadu operations
          </div>
        </div>
      </div>

      {/* Grid container */}
      <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
            <FolderKanban size={32} className="mb-3 text-gray-300" />
            <h3 className="mb-1 text-xs font-bold text-gray-800">
              No Projects Found
            </h3>
            <p className="text-[11px] text-gray-400 mb-4 max-w-xs leading-normal">
              Create your first solar project to start tracking installations and progress.
            </p>
            <button
              type="button"
              onClick={handleCreateProjectMock}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
            >
              Create Project
            </button>
          </div>
        ) : (
          <table className="w-full min-w-362.5 border-collapse text-left">
            <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
              <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                <th
                  onClick={() => handleSort("projectCode")}
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Project ID
                    <ArrowUpDown size={12} className="shrink-0" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("customerName")}
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Customer Name
                    <ArrowUpDown size={12} className="shrink-0" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("systemKw")}
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Capacity
                    <ArrowUpDown size={12} className="shrink-0" />
                  </div>
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Location</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Project Stage</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Engineer</th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 cursor-pointer hover:text-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Start Date
                    <ArrowUpDown size={12} className="shrink-0" />
                  </div>
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {paginatedProjects.map((project) => (
                <tr
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="hover:bg-gray-50/80 transition-colors duration-150 cursor-pointer"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-gray-850">
                    {project.projectCode}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-gray-850">
                    {project.customer.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-gray-850">
                    {Number(project.systemKw)} kW
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600 font-semibold">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} className="text-gray-400 shrink-0" />
                      {project.customer.city?.name || "Tamil Nadu"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold leading-none tracking-wide ${getStageBadgeColor(
                        project
                      )}`}
                    >
                      {getStageLabel(project)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-750 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5.5 h-5.5 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-[10px] font-bold shrink-0">
                        <User size={10} />
                      </div>
                      <span className="truncate max-w-[120px]">
                        {project.assignedEngineer?.name || "Unassigned"}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-550 font-medium">
                    {formatDate(project.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold leading-none tracking-wide ${getStatusBadgeColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-center" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectProject(project)}
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-[#1d6fa4] hover:bg-gray-50 transition-colors cursor-pointer bg-white"
                      title="View Details"
                    >
                      <Eye size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="p-3.5 border-t border-gray-100 flex items-center justify-between bg-white shrink-0 select-none">
        <span className="text-[11px] text-gray-400 font-semibold">
          Showing {Math.min(sortedProjects.length, (currentPage - 1) * itemsPerPage + 1)} to{" "}
          {Math.min(sortedProjects.length, currentPage * itemsPerPage)} of {sortedProjects.length} projects
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-white"
          >
            <ChevronLeft size={14} />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-2.5 py-1 rounded text-xs font-bold ${
                currentPage === i + 1
                  ? "bg-[#1d6fa4] text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer bg-white"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-white"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
