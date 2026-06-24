"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Briefcase,
  Wrench,
  Clock,
  CheckCircle2,
  Calendar,
  Filter,
  PlusCircle,
  X,
  FileText,
  MapPin,
  Phone,
  User,
  ArrowLeft,
  Check,
  ChevronRight,
  TrendingUp,
  Image as ImageIcon,
  AlertCircle,
  UserCheck,
} from "lucide-react";

interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: string;
  createdAt: string;
  priority?: string;
  expectedCompletionDate?: string;
  notes?: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    address: string | null;
    city: {
      name: string;
    } | null;
    currentStage: string;
  };
  assignedEngineer?: {
    id: string;
    name: string;
  } | null;
}

// 11-step visual solar installation workflow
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

export default function SiteEngineerProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [engineers, setEngineers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock Login Site Engineer state
  const [activeEngineerId, setActiveEngineerId] = useState<string>("all");

  // Grid filter states
  const [statusTab, setStatusTab] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "DELAYED">("ALL");
  const [cityFilter, setCityFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");
  const [dueDateFilter, setDueDateFilter] = useState("all");

  // Detail view state
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Update Progress Modal state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [modalStageId, setModalStageId] = useState(WORKFLOW_STAGES[0].id);
  const [modalStatus, setModalStatus] = useState("ACTIVE");
  const [modalRemarks, setModalRemarks] = useState("");
  const [mockUploadedImages, setMockUploadedImages] = useState<string[]>([]);

  // Local progress histories mapped by projectId
  const [projectProgressMap, setProjectProgressMap] = useState<Record<string, {
    currentStageId: string;
    completedStageIds: string[];
    timeline: Array<{ stageLabel: string; date: string; remarks: string; images: string[] }>;
  }>>({});

  const fetchPageData = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get("/api/projects");
      const fetchedProjects = res.data.projects || [];
      const fetchedEngineers = res.data.engineers || [];

      setProjects(fetchedProjects);
      setEngineers(fetchedEngineers);

      // Default active engineer to the first engineer if available
      if (fetchedEngineers.length > 0 && activeEngineerId === "all") {
        setActiveEngineerId(fetchedEngineers[0].id);
      }

      // Initialize local prototype timeline maps for each project
      const progressMap: typeof projectProgressMap = {};
      fetchedProjects.forEach((p: ProjectItem) => {
        // Map database stage to workflow index
        const dbStage = p.customer?.currentStage;
        let activeIdx = 0;
        if (dbStage === "SITE_VISIT") activeIdx = 1;
        else if (dbStage === "SITE_VISIT_COMPLETED") activeIdx = 2;
        else if (dbStage === "INVOICE_ISSUED" || dbStage === "PAYMENT_RECEIVED") activeIdx = 3;
        else if (dbStage === "INSTALLATION_STARTED") activeIdx = 6;
        else if (dbStage === "INSTALLATION_COMPLETED") activeIdx = 8;
        else if (dbStage === "MATERIAL_RECONCILIATION") activeIdx = 9;
        else if (dbStage === "SERVICE_MAINTENANCE" || p.status === "COMPLETED") activeIdx = 10;

        const completedStageIds = WORKFLOW_STAGES.slice(0, activeIdx + 1).map(s => s.id);
        const currentStageId = WORKFLOW_STAGES[activeIdx]?.id || WORKFLOW_STAGES[0].id;

        // Build some realistic timeline cards
        const timeline = WORKFLOW_STAGES.slice(0, activeIdx + 1).map((s, i) => ({
          stageLabel: s.label,
          date: new Date(new Date(p.createdAt).getTime() + i * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
          remarks: i === 0 ? "Project checklist initialized" : `Verification step for ${s.label} completed.`,
          images: i === 2 ? [
            "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=120&auto=format&fit=crop&q=60"
          ] : [],
        }));

        progressMap[p.id] = {
          currentStageId,
          completedStageIds,
          timeline: timeline.reverse(),
        };
      });

      setProjectProgressMap(progressMap);
    } catch (err) {
      console.error("Error loading Site Engineer portal data:", err);
      toast.error("Failed to load assigned project logs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, []);

  const isProjectDelayed = (p: ProjectItem) => {
    if (p.status !== "ACTIVE") return false;
    const lastUpdate = new Date(p.createdAt).getTime();
    const diffDays = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
    return diffDays > 14;
  };

  // Filter projects by active mock engineer login
  const engineerProjects = useMemo(() => {
    if (activeEngineerId === "all") return projects;
    return projects.filter(p => p.assignedEngineerId === activeEngineerId);
  }, [projects, activeEngineerId]);

  // Compute local metrics
  const kpis = useMemo(() => {
    const assigned = engineerProjects.length;
    const active = engineerProjects.filter(p => p.status === "ACTIVE").length;
    const completed = engineerProjects.filter(p => p.status === "COMPLETED").length;
    const delayed = engineerProjects.filter(isProjectDelayed).length;
    
    // Due today count
    const todayStr = new Date().toISOString().split("T")[0];
    const dueToday = engineerProjects.filter(
      p => p.expectedCompletionDate?.split("T")[0] === todayStr
    ).length;

    return { assigned, active, dueToday, delayed, completed };
  }, [engineerProjects]);

  // Filter Grid Items
  const filteredGridProjects = useMemo(() => {
    return engineerProjects.filter(p => {
      // 1. Tab Status filters
      if (statusTab === "ACTIVE") {
        if (p.status !== "ACTIVE") return false;
      } else if (statusTab === "COMPLETED") {
        if (p.status !== "COMPLETED") return false;
      } else if (statusTab === "DELAYED") {
        if (!isProjectDelayed(p)) return false;
      }

      // 2. City Filter
      if (cityFilter !== "all" && p.customer?.city?.name !== cityFilter) return false;

      // 3. Priority/Capacity filter
      let matchCapacity = true;
      const kw = Number(p.systemKw);
      if (capacityFilter === "under-5") {
        matchCapacity = kw < 5;
      } else if (capacityFilter === "5-10") {
        matchCapacity = kw >= 5 && kw <= 10;
      } else if (capacityFilter === "above-10") {
        matchCapacity = kw > 10;
      }
      if (!matchCapacity) return false;

      // 4. Due Date filter
      if (dueDateFilter === "overdue") {
        if (p.status === "COMPLETED" || !p.expectedCompletionDate) return false;
        return new Date(p.expectedCompletionDate).getTime() < Date.now();
      } else if (dueDateFilter === "week") {
        if (!p.expectedCompletionDate) return false;
        const diff = new Date(p.expectedCompletionDate).getTime() - Date.now();
        return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
      }

      return true;
    });
  }, [engineerProjects, statusTab, cityFilter, capacityFilter, dueDateFilter]);

  // Handle progress form submission
  const handleUpdateProgressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    const projProgress = projectProgressMap[selectedProject.id];
    if (!projProgress) return;

    const targetStageIndex = WORKFLOW_STAGES.findIndex(s => s.id === modalStageId);
    if (targetStageIndex === -1) return;

    // Compile newly completed stage IDs up to the selected stage
    const newlyCompletedIds = WORKFLOW_STAGES.slice(0, targetStageIndex + 1).map(s => s.id);
    const completedStages = Array.from(new Set([...projProgress.completedStageIds, ...newlyCompletedIds]));
    
    const stageObj = WORKFLOW_STAGES[targetStageIndex];

    const newTimelineItem = {
      stageLabel: stageObj.label,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      remarks: modalRemarks || `Status changed to ${modalStatus}.`,
      images: mockUploadedImages,
    };

    // Update timelines copy
    const updatedMap = {
      ...projectProgressMap,
      [selectedProject.id]: {
        currentStageId: modalStageId,
        completedStageIds: completedStages,
        timeline: [newTimelineItem, ...projProgress.timeline],
      },
    };
    setProjectProgressMap(updatedMap);

    // Update active project copy
    setProjects(prev =>
      prev.map(p => {
        if (p.id === selectedProject.id) {
          const updatedProj = {
            ...p,
            status: modalStatus === "COMPLETED" ? "COMPLETED" : modalStatus === "DELAYED" ? "ACTIVE" : "ACTIVE",
            customer: {
              ...p.customer,
              currentStage: modalStageId,
            },
          };
          // Synchronize currently opened details
          setSelectedProject(updatedProj);
          return updatedProj;
        }
        return p;
      })
    );

    toast.success(`Workflow progressed to: ${stageObj.label}`);
    setIsUpdateModalOpen(false);

    // Reset Form
    setModalRemarks("");
    setMockUploadedImages([]);
  };

  // Mock Uploading photo
  const handleAddMockPhoto = () => {
    const urls = [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=200&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1620027131497-6f0c2e071759?w=200&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&auto=format&fit=crop&q=60",
    ];
    const randomUrl = urls[Math.floor(Math.random() * urls.length)];
    setMockUploadedImages(prev => [...prev, randomUrl]);
    toast.success("Site photo attached successfully!");
  };

  // Get active progress of a project for rendering cards
  const getProjectActiveProgressInfo = (projectId: string) => {
    const progress = projectProgressMap[projectId];
    if (!progress) return { percent: 0, label: "ASSIGNED" };

    const activeStage = WORKFLOW_STAGES.find(s => s.id === progress.currentStageId);
    return {
      percent: activeStage ? activeStage.percent : 10,
      label: activeStage ? activeStage.label : "Project Assigned",
    };
  };

  const getCityOptions = useMemo(() => {
    const citiesSet = new Set(projects.map(p => p.customer?.city?.name).filter(Boolean));
    return Array.from(citiesSet);
  }, [projects]);

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-955 tracking-tight">My Projects</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Manage assigned installations and update project progress
          </p>
        </div>

        {/* Mock user switcher */}
        <div className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold shadow-xs">
          <UserCheck size={14} className="text-[#1d6fa4]" />
          <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Mock Login:</span>
          <select
            value={activeEngineerId}
            onChange={e => {
              setActiveEngineerId(e.target.value);
              setSelectedProject(null); // Close details when engineer changes
            }}
            className="bg-transparent border-none font-extrabold text-gray-900 focus:outline-none cursor-pointer"
          >
            <option value="all">All Engineers View</option>
            {engineers.map(eng => (
              <option key={eng.id} value={eng.id}>
                {eng.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* RENDER VIEW: DETAILS WORKSPACE OR GRID */}
      {selectedProject ? (
        /* ==================== PROJECT DETAILS VIEW ==================== */
        <div className="flex flex-col gap-6 animate-in fade-in duration-150">
          {/* Back Action Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedProject(null)}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl px-3 py-1.5 font-bold transition-all shadow-xs"
            >
              <ArrowLeft size={13} />
              Back to My Projects
            </button>
            <button
              onClick={() => {
                const progress = projectProgressMap[selectedProject.id];
                setModalStageId(progress?.currentStageId || WORKFLOW_STAGES[0].id);
                setModalStatus(selectedProject.status);
                setIsUpdateModalOpen(true);
              }}
              className="flex cursor-pointer items-center gap-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-extrabold rounded-xl shadow-xs border-none transition-all"
            >
              <PlusCircle size={14} />
              Update Progress
            </button>
          </div>

          {/* Details layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Timelines and specs */}
            <div className="lg:col-span-2 space-y-6">
              {/* Technical Profile Card */}
              <div className="bg-white border border-gray-200 rounded-[20px] p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      {selectedProject.projectCode}
                    </span>
                    <h2 className="text-base font-extrabold text-gray-950 mt-1">
                      {selectedProject.projectName}
                    </h2>
                  </div>
                  <span className={`inline-block rounded-full border px-3 py-1 text-[9px] font-extrabold uppercase ${
                    selectedProject.status === "COMPLETED"
                      ? "border-emerald-250 bg-emerald-50 text-emerald-700"
                      : isProjectDelayed(selectedProject)
                        ? "border-rose-250 bg-rose-50 text-rose-600"
                        : "border-blue-200 bg-blue-50 text-blue-700"
                  }`}>
                    {selectedProject.status === "COMPLETED" ? "Completed" : isProjectDelayed(selectedProject) ? "Delayed" : "Active"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-5 mt-5 text-xs">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">Customer Details</span>
                    <span className="font-extrabold text-gray-900 block">{selectedProject.customer?.name}</span>
                    <span className="text-gray-400 block font-semibold">{selectedProject.customer?.phone}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">Installation Location</span>
                    <span className="text-gray-700 block leading-relaxed">
                      {selectedProject.customer?.address || "No address registration."}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">System Specifications</span>
                    <span className="font-extrabold text-gray-900 block">{selectedProject.systemKw} kW Peak Power</span>
                    <span className="text-gray-400 block font-semibold">
                      Due: {selectedProject.expectedCompletionDate
                        ? new Date(selectedProject.expectedCompletionDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                        : "TBD"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Visual Pipeline progress timeline */}
              <div className="bg-white border border-gray-200 rounded-[20px] p-6 shadow-sm">
                <h3 className="text-sm font-bold text-gray-950 pb-4 border-b border-gray-100">
                  Installation Workflow Timeline
                </h3>
                <div className="relative pl-10 mt-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-0 before:w-0.5 before:bg-gray-100">
                  {WORKFLOW_STAGES.map((stage) => {
                    const progress = projectProgressMap[selectedProject.id];
                    const isDone = progress?.completedStageIds.includes(stage.id);
                    const isActive = progress?.currentStageId === stage.id;

                    return (
                      <div key={stage.id} className="relative">
                        {/* Circle Indicator */}
                        <div className={`absolute -left-10 top-0.5 h-6.5 w-6.5 rounded-full border-2 bg-white flex items-center justify-center transition-all ${
                          isDone
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : isActive
                              ? "border-[#1d6fa4] text-[#1d6fa4]"
                              : "border-gray-200 text-gray-400"
                        }`}>
                          {isDone ? (
                            <Check size={11} className="stroke-[3]" />
                          ) : (
                            <span className="text-[8px] font-extrabold">{stage.percent}%</span>
                          )}
                        </div>

                        {/* Stage details */}
                        <div className="flex flex-col">
                          <span className={`text-xs font-bold ${
                            isDone ? "text-gray-805" : isActive ? "text-[#1d6fa4] font-extrabold" : "text-gray-400"
                          }`}>
                            {stage.label}
                          </span>
                          {/* If completed, pull remarks from mock timeline logs */}
                          {(() => {
                            const logs = progress?.timeline.filter(t => t.stageLabel === stage.label);
                            if (logs && logs.length > 0) {
                              return (
                                <div className="mt-1.5 space-y-1.5">
                                  {logs.map((log, idx) => (
                                    <div key={idx} className="bg-gray-50 border border-gray-150 rounded-lg p-2.5 text-[10px]">
                                      <p className="text-gray-600 leading-relaxed font-semibold">{log.remarks}</p>
                                      <div className="flex justify-between items-center text-[8px] text-gray-400 font-bold mt-1.5">
                                        <span>Completed: {log.date}</span>
                                      </div>
                                      {log.images && log.images.length > 0 && (
                                        <div className="flex gap-1.5 mt-2">
                                          {log.images.map((img, i) => (
                                            <img key={i} src={img} alt="Step upload" className="w-12 h-10 object-cover rounded border" />
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Widgets */}
            <div className="space-y-6">
              {/* Timeline feed widget */}
              <div className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider pb-3 border-b border-gray-100">
                  Timeline History
                </h3>
                <div className="mt-4 space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {projectProgressMap[selectedProject.id]?.timeline.map((log, idx) => (
                    <div key={idx} className="relative pl-5 before:absolute before:left-1.5 before:top-1.5 before:bottom-0 before:w-0.5 before:bg-gray-100 last:before:hidden text-[11px]">
                      <div className="absolute left-0 top-1 h-3 w-3 rounded-full border border-[#1d6fa4] bg-white" />
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-905">{log.stageLabel}</span>
                        <span className="text-[10px] text-gray-450 mt-0.5 font-semibold leading-relaxed">{log.remarks}</span>
                        <span className="text-[8px] text-gray-400 font-bold mt-1">{log.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Remarks Box */}
              {selectedProject.notes && (
                <div className="bg-amber-50/30 border border-amber-100 rounded-[20px] p-5">
                  <h4 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle size={14} />
                    Manager Instructions
                  </h4>
                  <p className="text-xs text-amber-900 leading-relaxed font-semibold mt-2.5">
                    {selectedProject.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== PROJECT LIST GRID VIEW ==================== */
        <>
          {/* TOP KPI CARDS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Assigned Projects</span>
                <span className="p-1.5 rounded-lg bg-gray-50 text-gray-500">
                  <Briefcase size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-gray-950 block leading-none">{kpis.assigned}</span>
                <span className="text-[9px] text-gray-400 font-bold block mt-2">Projects in queue</span>
              </div>
            </div>

            <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Projects</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
                  <Wrench size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-gray-955 block leading-none">{kpis.active}</span>
                <span className="text-[9px] text-gray-400 font-bold block mt-2">Undergoing execution</span>
              </div>
            </div>

            <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Due Today</span>
                <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <Calendar size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-amber-600 block leading-none">{kpis.dueToday}</span>
                <span className="text-[9px] text-gray-400 font-bold block mt-2">Targets expiring today</span>
              </div>
            </div>

            <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border-rose-100 bg-rose-50/10">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-rose-650 uppercase tracking-wider">Delayed Projects</span>
                <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                  <Clock size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-rose-600 block leading-none">{kpis.delayed}</span>
                <span className="text-[9px] text-rose-455 font-bold block mt-2">Critical milestones missed</span>
              </div>
            </div>

            <div className="group flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed</span>
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={14} />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-[#10b981] block leading-none">{kpis.completed}</span>
                <span className="text-[9px] text-gray-400 font-bold block mt-2">Successful site deliveries</span>
              </div>
            </div>
          </section>

          {/* FILTER BAR */}
          <section className="bg-white border border-gray-200 rounded-[20px] p-4 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              {/* Status Preset Tabs */}
              <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1 text-[11px] font-bold">
                {(["ALL", "ACTIVE", "COMPLETED", "DELAYED"] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setStatusTab(tab)}
                    className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                      statusTab === tab
                        ? "bg-[#1d6fa4] text-white shadow-xs"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    {tab === "ALL" ? "All Projects" : tab.replace("_", " ")}
                  </button>
                ))}
              </div>

              {/* Filters dropdown */}
              <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                {/* City */}
                <select
                  value={cityFilter}
                  onChange={e => setCityFilter(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Cities</option>
                  {getCityOptions.map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>

                {/* Capacity */}
                <select
                  value={capacityFilter}
                  onChange={e => setCapacityFilter(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Sizes</option>
                  <option value="under-5">Under 5 kW</option>
                  <option value="5-10">5 kW - 10 kW</option>
                  <option value="above-10">Above 10 kW</option>
                </select>

                {/* Due Date */}
                <select
                  value={dueDateFilter}
                  onChange={e => setDueDateFilter(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">Any Due Date</option>
                  <option value="overdue">Overdue Projects</option>
                  <option value="week">Due within 7 Days</option>
                </select>
              </div>
            </div>
          </section>

          {/* PROJECT CARDS GRID */}
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredGridProjects.length === 0 ? (
              <div className="col-span-full bg-white border border-gray-200 rounded-[20px] p-12 text-center text-gray-400 font-bold">
                No active projects assigned under this view filter.
              </div>
            ) : (
              filteredGridProjects.map((p) => {
                const { percent, label } = getProjectActiveProgressInfo(p.id);
                const isDelayed = isProjectDelayed(p);
                return (
                  <div
                    key={p.id}
                    className="bg-white border border-gray-200 rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Code & Status */}
                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <span className="text-[#1d6fa4] uppercase">{p.projectCode}</span>
                        <span className={`px-2 py-0.5 rounded-full border text-[9px] uppercase ${
                          p.status === "COMPLETED"
                            ? "border-emerald-250 bg-emerald-50 text-emerald-700"
                            : isDelayed
                              ? "border-rose-250 bg-rose-50 text-rose-600 animate-pulse"
                              : "border-blue-200 bg-blue-50 text-blue-700"
                        }`}>
                          {p.status === "COMPLETED" ? "Completed" : isDelayed ? "Delayed" : "Active"}
                        </span>
                      </div>

                      {/* Title & Customer */}
                      <h3 className="text-sm font-extrabold text-gray-950 mt-2.5 leading-snug">{p.projectName}</h3>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-450 font-semibold">
                        <User size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{p.customer?.name}</span>
                      </div>

                      {/* Location & specs */}
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-450 font-semibold">
                        <MapPin size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{p.customer?.city?.name || "Chennai"}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-100 text-xs">
                        <div>
                          <span className="text-[9px] font-bold text-gray-400 uppercase block">Size</span>
                          <span className="font-extrabold text-gray-800">{p.systemKw} kW</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-gray-400 uppercase block">Target Date</span>
                          <span className="font-bold text-gray-800 text-[10px]">
                            {p.expectedCompletionDate
                              ? new Date(p.expectedCompletionDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
                              : "TBD"}
                          </span>
                        </div>
                      </div>

                      {/* Stage progress */}
                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span>Stage: {label}</span>
                          <span className="text-[#1d6fa4]">{percent}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-[#1d6fa4] h-full transition-all duration-300" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => setSelectedProject(p)}
                        className="flex-1 cursor-pointer bg-white hover:bg-gray-50 border border-gray-250 text-gray-700 py-1.5 rounded-lg text-[10px] font-bold transition-all text-center"
                      >
                        Open Project
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProject(p);
                          const progress = projectProgressMap[p.id];
                          setModalStageId(progress?.currentStageId || WORKFLOW_STAGES[0].id);
                          setModalStatus(p.status);
                          setIsUpdateModalOpen(true);
                        }}
                        className="flex-1 cursor-pointer bg-[#1d6fa4] hover:bg-[#15537c] text-white py-1.5 rounded-lg text-[10px] font-bold border-none transition-all text-center animate-in fade-in"
                      >
                        Update Progress
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </>
      )}

      {/* UPDATE PROGRESS MODAL */}
      {isUpdateModalOpen && selectedProject && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[20px] w-full max-w-md p-6 shadow-2xl border border-gray-150 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Update Project Progress</h3>
              <button
                onClick={() => setIsUpdateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleUpdateProgressSubmit} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Active Installation Stage *</label>
                <select
                  value={modalStageId}
                  onChange={e => setModalStageId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  {WORKFLOW_STAGES.map(stage => (
                    <option key={stage.id} value={stage.id}>
                      {stage.label} ({stage.percent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Project Status *</label>
                <select
                  value={modalStatus}
                  onChange={e => setModalStatus(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
                >
                  <option value="ACTIVE">Active (In Progress)</option>
                  <option value="DELAYED">Delayed</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Remarks / Progress Log *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Record activity reports, measurements, wiring notes..."
                  value={modalRemarks}
                  onChange={e => setModalRemarks(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#1d6fa4] resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Upload Site Images</label>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={handleAddMockPhoto}
                    className="flex cursor-pointer items-center justify-center gap-1.5 border border-dashed border-gray-300 hover:border-[#1d6fa4] rounded-lg px-3 py-2.5 bg-gray-50/50 hover:bg-blue-50/10 transition-all font-bold text-gray-500 hover:text-[#1d6fa4]"
                  >
                    <ImageIcon size={14} />
                    Attach Site Photo
                  </button>
                </div>
                {mockUploadedImages.length > 0 && (
                  <div className="flex gap-1.5 mt-3">
                    {mockUploadedImages.map((src, i) => (
                      <div key={i} className="relative w-12 h-10 border rounded overflow-hidden">
                        <img src={src} alt="Upload thumb" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setMockUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-0 right-0 bg-black/60 text-white rounded-bl p-0.5 border-none cursor-pointer"
                        >
                          <X size={8} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 font-bold border-solid cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none cursor-pointer"
                >
                  Save Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
