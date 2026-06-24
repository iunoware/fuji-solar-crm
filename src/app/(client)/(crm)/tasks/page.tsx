"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Users,
  Briefcase,
  Wrench,
  Clock,
  CheckCircle2,
  Calendar,
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  X,
  FileText,
  ClipboardList,
  MapPin,
  Phone,
  Mail,
  User,
  Info,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

interface CityItem {
  id: string;
  name: string;
}

export default function AdminTasksPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [engineers, setEngineers] = useState<any[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [dateFilter, setDateFilter] = useState("THIS_MONTH");
  const [selectedEngineer, setSelectedEngineer] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedCapacity, setSelectedCapacity] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Sort state
  const [sortField, setSortField] = useState("projectCode");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Assignment Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedProjectForAssign, setSelectedProjectForAssign] = useState<any | null>(null);
  const [assignEngineerId, setAssignEngineerId] = useState("");
  const [assignPriority, setAssignPriority] = useState("NORMAL");
  const [assignExpectedDate, setAssignExpectedDate] = useState("");
  const [assignNotes, setAssignNotes] = useState("");

  // Details Drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedProjectForDetails, setSelectedProjectForDetails] = useState<any | null>(null);

  const fetchPageData = async () => {
    try {
      setIsLoading(true);
      const [projectsRes, citiesRes] = await Promise.all([
        axios.get("/api/projects").catch(() => ({ data: { projects: [], engineers: [] } })),
        axios.get("/api/cities").catch(() => ({ data: [] })),
      ]);

      setProjects(projectsRes.data.projects || []);
      setEngineers(projectsRes.data.engineers || []);
      setCities(citiesRes.data || []);
    } catch (error) {
      console.error("Error loading task assignment details:", error);
      toast.error("Failed to load project execution data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, []);

  // Stage progress mappings
  const getStageProgress = (stage: string) => {
    switch (stage) {
      case "LEAD": return 5;
      case "LEAD_FOLLOWUP": return 10;
      case "SITE_VISIT": return 20;
      case "SITE_VISIT_COMPLETED": return 30;
      case "QUOTATION_ISSUED": return 40;
      case "QUOTATION_APPROVED": return 50;
      case "INVOICE_ISSUED": return 60;
      case "PAYMENT_RECEIVED": return 70;
      case "INSTALLATION_STARTED": return 80;
      case "MATERIAL_RECONCILIATION": return 90;
      case "INSTALLATION_COMPLETED": return 95;
      case "SERVICE_MAINTENANCE": return 100;
      default: return 0;
    }
  };

  const getStageLabel = (stage: string) => {
    return stage ? stage.replace(/_/g, " ") : "LEAD";
  };

  const isProjectDelayed = (p: any) => {
    if (p.status !== "ACTIVE") return false;
    const lastUpdate = new Date(p.updatedAt || p.createdAt).getTime();
    const diffDays = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
    return diffDays > 14;
  };

  // KPI Computations
  const kpiStats = useMemo(() => {
    const total = projects.length;
    const unassigned = projects.filter(p => !p.assignedEngineerId).length;
    const assigned = projects.filter(p => p.assignedEngineerId).length;
    const completed = projects.filter(p => p.status === "COMPLETED").length;
    const delayed = projects.filter(isProjectDelayed).length;
    const inProgress = projects.filter(p => p.status === "ACTIVE" && p.assignedEngineerId && !isProjectDelayed(p)).length;

    return { total, unassigned, assigned, inProgress, delayed, completed };
  }, [projects]);

  // Form submission handler
  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectForAssign) return;

    // Simulate backend update in local state for prototype purposes
    setProjects(prev =>
      prev.map(p => {
        if (p.id === selectedProjectForAssign.id) {
          const eng = engineers.find(e => e.id === assignEngineerId);
          return {
            ...p,
            assignedEngineerId: assignEngineerId || null,
            assignedEngineer: eng || null,
            priority: assignPriority,
            expectedCompletionDate: assignExpectedDate,
            notes: assignNotes,
            // Advance stage to site visit if was lead
            customer: {
              ...p.customer,
              currentStage: p.customer.currentStage === "LEAD" ? "SITE_VISIT" : p.customer.currentStage,
            },
          };
        }
        return p;
      })
    );

    toast.success("Engineer assigned successfully!");
    setIsAssignModalOpen(false);

    // Reset Form
    setSelectedProjectForAssign(null);
    setAssignEngineerId("");
    setAssignPriority("NORMAL");
    setAssignExpectedDate("");
    setAssignNotes("");
  };

  // Sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects
      .filter(p => {
        // Search query (customer name, project code)
        const matchSearch =
          p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.projectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.customer.name.toLowerCase().includes(searchQuery.toLowerCase());

        // Engineer filter
        const matchEngineer =
          selectedEngineer === "all"
            ? true
            : selectedEngineer === "unassigned"
              ? !p.assignedEngineerId
              : p.assignedEngineerId === selectedEngineer;

        // Status filter
        const matchStatus =
          selectedStatus === "all"
            ? true
            : selectedStatus === "delayed"
              ? isProjectDelayed(p)
              : selectedStatus === "unassigned"
                ? !p.assignedEngineerId
                : p.status === selectedStatus;

        // City filter
        const matchCity =
          selectedCity === "all" ? true : p.customer.cityId === selectedCity;

        // Priority filter
        const matchPriority =
          selectedPriority === "all" ? true : (p.priority || "NORMAL") === selectedPriority;

        // Capacity filter
        let matchCapacity = true;
        const kw = Number(p.systemKw);
        if (selectedCapacity === "under-5") {
          matchCapacity = kw < 5;
        } else if (selectedCapacity === "5-10") {
          matchCapacity = kw >= 5 && kw <= 10;
        } else if (selectedCapacity === "above-10") {
          matchCapacity = kw > 10;
        }

        return matchSearch && matchEngineer && matchStatus && matchCity && matchCapacity && matchPriority;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        // Deep matching for relations
        if (sortField === "customerName") {
          valA = a.customer.name;
          valB = b.customer.name;
        } else if (sortField === "location") {
          valA = a.customer.city?.name || "";
          valB = b.customer.city?.name || "";
        } else if (sortField === "engineer") {
          valA = a.assignedEngineer?.name || "";
          valB = b.assignedEngineer?.name || "";
        } else if (sortField === "progress") {
          valA = getStageProgress(a.customer.currentStage);
          valB = getStageProgress(b.customer.currentStage);
        }

        if (typeof valA === "string") {
          return sortDirection === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        } else {
          return sortDirection === "asc" ? valA - valB : valB - valA;
        }
      });
  }, [
    projects,
    searchQuery,
    selectedEngineer,
    selectedStatus,
    selectedCity,
    selectedCapacity,
    selectedPriority,
    sortField,
    sortDirection,
  ]);

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-950 tracking-tight">Tasks</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Assign and monitor project execution activities
          </p>
        </div>
        <button
          onClick={() => {
            const unassignedProj = projects.find(p => !p.assignedEngineerId);
            setSelectedProjectForAssign(unassignedProj || projects[0]);
            setAssignEngineerId(engineers[0]?.id || "");
            setIsAssignModalOpen(true);
          }}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2.5 text-xs font-bold transition-all shadow-xs border-none"
        >
          <Plus size={15} />
          Assign Project
        </button>
      </header>

      {/* TOP KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Unassigned */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Unassigned</span>
            <span className="p-1.5 rounded-lg bg-gray-100 text-gray-500">
              <User size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-950 block leading-none">{kpiStats.unassigned}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Awaiting site assignment</span>
          </div>
        </div>

        {/* Assigned */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Assigned</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
              <Users size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-955 block leading-none">{kpiStats.assigned}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Survey or material prep</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">In Progress</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Wrench size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-950 block leading-none">{kpiStats.inProgress}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Active solar installations</span>
          </div>
        </div>

        {/* Delayed */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border-rose-100 bg-rose-50/10">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-rose-650 uppercase tracking-wider">Delayed</span>
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Clock size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-rose-600 block leading-none">{kpiStats.delayed}</span>
            <span className="text-[9px] text-rose-455 font-bold block mt-2">Inactive for &gt; 14 days</span>
          </div>
        </div>

        {/* Completed */}
        <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#10b981] block leading-none">{kpiStats.completed}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Commissioned & handed over</span>
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="bg-white border border-gray-200 rounded-[20px] p-4 shadow-sm flex flex-col gap-4">
        {/* Row 1: Search & Date preset */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by project, customer, id..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 pl-9 text-xs font-semibold text-gray-700 shadow-xs focus:outline-none focus:border-[#1d6fa4]"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1 text-[11px] font-bold">
            {["TODAY", "THIS_WEEK", "THIS_MONTH", "THIS_YEAR"].map(range => (
              <button
                key={range}
                onClick={() => setDateFilter(range)}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  dateFilter === range
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {range.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Select Filter Dropdowns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 border-t border-gray-100 pt-3">
          {/* Engineer */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Engineer</label>
            <select
              value={selectedEngineer}
              onChange={e => setSelectedEngineer(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Engineers</option>
              <option value="unassigned">Unassigned Only</option>
              {engineers.map(eng => (
                <option key={eng.id} value={eng.id}>
                  {eng.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="unassigned">Unassigned</option>
              <option value="ACTIVE">Active (In progress)</option>
              <option value="delayed">Delayed</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>

          {/* City */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">City</label>
            <select
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Cities</option>
              {cities.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Capacity */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Capacity</label>
            <select
              value={selectedCapacity}
              onChange={e => setSelectedCapacity(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Capacities</option>
              <option value="under-5">Under 5 kW</option>
              <option value="5-10">5 kW - 10 kW</option>
              <option value="above-10">Above 10 kW</option>
            </select>
          </div>

          {/* Priority */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Priority</label>
            <select
              value={selectedPriority}
              onChange={e => setSelectedPriority(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="HIGH">High</option>
              <option value="NORMAL">Normal</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* MAIN TABLE */}
      <section className="bg-white border border-gray-200 rounded-[20px] p-6 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto rounded-xl border border-gray-150">
          <table className="min-w-full divide-y divide-gray-150 text-left text-xs font-semibold">
            <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("projectCode")}>
                  <span className="flex items-center gap-1">
                    Project ID
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("customerName")}>
                  <span className="flex items-center gap-1">
                    Customer
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("location")}>
                  <span className="flex items-center gap-1">
                    Location
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("systemKw")}>
                  <span className="flex items-center gap-1">
                    Capacity
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("engineer")}>
                  <span className="flex items-center gap-1">
                    Assigned Engineer
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3">Stage</th>
                <th className="px-5 py-3 cursor-pointer select-none hover:text-gray-900" onClick={() => handleSort("progress")}>
                  <span className="flex items-center gap-1">
                    Progress
                    <ArrowUpDown size={11} />
                  </span>
                </th>
                <th className="px-5 py-3">Expected Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 bg-white text-gray-700">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-12 text-center text-gray-400 font-semibold">
                    No active projects found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p, idx) => {
                  const progress = getStageProgress(p.customer.currentStage);
                  const isDelayed = isProjectDelayed(p);
                  return (
                    <tr key={p.id || idx} className="hover:bg-gray-50/50">
                      <td className="px-5 py-3.5 font-bold text-gray-900">{p.projectCode}</td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">{p.customer?.name}</td>
                      <td className="px-5 py-3.5 text-gray-500">{p.customer?.city?.name || "Chennai"}</td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">{p.systemKw} kW</td>
                      <td className="px-5 py-3.5">
                        {p.assignedEngineer ? (
                          <span className="font-bold text-gray-950">{p.assignedEngineer.name}</span>
                        ) : (
                          <span className="inline-block rounded-full bg-gray-100 border border-gray-200 text-gray-500 px-2 py-0.5 text-[9px] font-extrabold uppercase">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[10px] text-gray-500 font-bold">
                        {getStageLabel(p.customer.currentStage)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-[#1d6fa4] h-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="font-extrabold text-gray-900 text-[10px]">{progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[10px] text-gray-400 font-bold">
                        {p.expectedCompletionDate
                          ? new Date(p.expectedCompletionDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                          : "TBD"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                          p.status === "COMPLETED"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : isDelayed
                              ? "border-rose-250 bg-rose-50 text-rose-600 animate-pulse"
                              : p.assignedEngineerId
                                ? "border-blue-200 bg-blue-50 text-blue-700"
                                : "border-gray-200 bg-gray-50 text-gray-500"
                        }`}>
                          {p.status === "COMPLETED"
                            ? "Completed"
                            : isDelayed
                              ? "Delayed"
                              : p.assignedEngineerId
                                ? "In Progress"
                                : "Unassigned"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-1">
                        {!p.assignedEngineerId ? (
                          <button
                            onClick={() => {
                              setSelectedProjectForAssign(p);
                              setAssignEngineerId(engineers[0]?.id || "");
                              setAssignPriority(p.priority || "NORMAL");
                              setIsAssignModalOpen(true);
                            }}
                            className="bg-[#1d6fa4] hover:bg-[#15537c] text-white px-2 py-1 rounded-lg text-[10px] font-bold border-none cursor-pointer"
                          >
                            Assign Engineer
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedProjectForAssign(p);
                              setAssignEngineerId(p.assignedEngineerId || "");
                              setAssignPriority(p.priority || "NORMAL");
                              setAssignExpectedDate(p.expectedCompletionDate || "");
                              setAssignNotes(p.notes || "");
                              setIsAssignModalOpen(true);
                            }}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-lg text-[10px] font-bold border border-gray-200 cursor-pointer"
                          >
                            Reassign
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedProjectForDetails(p);
                            setIsDrawerOpen(true);
                          }}
                          className="bg-white hover:bg-blue-50/50 text-[#1d6fa4] border border-gray-250 px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* PROJECT ASSIGNMENT MODAL */}
      {isAssignModalOpen && selectedProjectForAssign && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[20px] w-full max-w-md p-6 shadow-2xl border border-gray-150 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">
                {selectedProjectForAssign.assignedEngineerId ? "Reassign Site Engineer" : "Assign Site Engineer"}
              </h3>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAssignSubmit} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Target Project</label>
                <div className="bg-gray-50 border border-gray-150 rounded-xl px-3.5 py-2 font-bold text-gray-800">
                  {selectedProjectForAssign.projectCode} - {selectedProjectForAssign.projectName} ({selectedProjectForAssign.systemKw} kW)
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Engineer *</label>
                <select
                  required
                  value={assignEngineerId}
                  onChange={e => setAssignEngineerId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4]"
                >
                  <option value="" disabled>Choose an engineer...</option>
                  {engineers.map(eng => (
                    <option key={eng.id} value={eng.id}>
                      {eng.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Priority *</label>
                  <select
                    value={assignPriority}
                    onChange={e => setAssignPriority(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4]"
                  >
                    <option value="HIGH">High</option>
                    <option value="NORMAL">Normal</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Expected Completion *</label>
                  <input
                    type="date"
                    required
                    value={assignExpectedDate}
                    onChange={e => setAssignExpectedDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Execution Instructions / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Insert remarks or tasks details for the field team..."
                  value={assignNotes}
                  onChange={e => setAssignNotes(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4] resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 font-bold border-solid cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT DETAILS DRAWER */}
      {isDrawerOpen && selectedProjectForDetails && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/35 backdrop-blur-xs transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Panel */}
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-250 z-10 border-l border-gray-150">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  {selectedProjectForDetails.projectCode}
                </span>
                <h3 className="text-sm font-extrabold text-gray-900 mt-0.5">
                  {selectedProjectForDetails.projectName}
                </h3>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 mt-6 text-xs">
              {/* Customer details */}
              <div className="bg-gray-50 border border-gray-150 rounded-xl p-4 space-y-2">
                <h4 className="font-extrabold text-gray-950 uppercase text-[10px] tracking-wider mb-2 flex items-center gap-1.5 text-[#1d6fa4]">
                  <Info size={13} />
                  Customer Information
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Name</span>
                    <span className="block font-bold text-gray-800">{selectedProjectForDetails.customer?.name}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Phone</span>
                    <span className="block font-bold text-gray-800">{selectedProjectForDetails.customer?.phone}</span>
                  </div>
                  <div className="space-y-0.5 col-span-2">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Email</span>
                    <span className="block font-medium text-gray-700">{selectedProjectForDetails.customer?.email || "No email registered"}</span>
                  </div>
                  <div className="space-y-0.5 col-span-2">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Address</span>
                    <span className="block text-gray-600 text-[11px] leading-relaxed">
                      {selectedProjectForDetails.customer?.address || "No address details available."}
                    </span>
                  </div>
                </div>
              </div>

              {/* Project metrics */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-gray-950 uppercase text-[10px] tracking-wider">Project Capacity & Status</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="border border-gray-150 rounded-xl p-3 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">Size</span>
                    <span className="text-sm font-extrabold text-gray-900 block mt-1">{selectedProjectForDetails.systemKw} kW</span>
                  </div>
                  <div className="border border-gray-150 rounded-xl p-3 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">Priority</span>
                    <span className="text-sm font-extrabold text-amber-600 block mt-1">
                      {selectedProjectForDetails.priority || "NORMAL"}
                    </span>
                  </div>
                  <div className="border border-gray-150 rounded-xl p-3 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">Progress</span>
                    <span className="text-sm font-extrabold text-[#1d6fa4] block mt-1">
                      {getStageProgress(selectedProjectForDetails.customer?.currentStage)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Workflow timeline visualization */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-gray-950 uppercase text-[10px] tracking-wider">Pipeline Checklist</h4>
                <div className="space-y-2 mt-2 pl-3">
                  {[
                    "LEAD",
                    "SITE_VISIT",
                    "SITE_VISIT_COMPLETED",
                    "QUOTATION_ISSUED",
                    "INSTALLATION_STARTED",
                    "INSTALLATION_COMPLETED",
                    "SERVICE_MAINTENANCE",
                  ].map((stage, i) => {
                    const currentProgress = getStageProgress(selectedProjectForDetails.customer?.currentStage);
                    const stageProgress = getStageProgress(stage);
                    const isDone = currentProgress >= stageProgress;

                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center border text-[9px] font-extrabold shrink-0 ${
                          isDone
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-gray-250 text-gray-400"
                        }`}>
                          {isDone ? "✓" : i + 1}
                        </span>
                        <span className={`font-bold ${isDone ? "text-gray-800" : "text-gray-400"}`}>
                          {getStageLabel(stage)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mock photo submissions */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-gray-955 uppercase text-[10px] tracking-wider">Site Survey Photos</h4>
                <div className="grid grid-cols-3 gap-2.5 mt-2">
                  {[
                    "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=150&auto=format&fit=crop&q=60",
                    "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=150&auto=format&fit=crop&q=60",
                    "https://images.unsplash.com/photo-1620027131497-6f0c2e071759?w=150&auto=format&fit=crop&q=60",
                  ].map((src, idx) => (
                    <div key={idx} className="relative rounded-lg overflow-hidden border border-gray-200 h-20 bg-gray-100 group cursor-zoom-in">
                      <img src={src} alt="Solar Survey" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Action instructions */}
              {selectedProjectForDetails.notes && (
                <div className="space-y-1 bg-amber-50/40 border border-amber-100 rounded-xl p-3.5">
                  <span className="text-[9px] font-bold text-amber-800 uppercase block">Supervisor Instructions</span>
                  <p className="text-amber-900 font-semibold leading-relaxed text-[11px] mt-1">
                    {selectedProjectForDetails.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
