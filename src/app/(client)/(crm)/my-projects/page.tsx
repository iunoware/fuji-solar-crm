// "use client";

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import { toast } from "sonner";
// import {
//   AlertCircle,
//   ArrowLeft,
//   Briefcase,
//   Calendar,
//   CheckCircle2,
//   Clock,
//   Loader2,
//   MapPin,
//   PencilLine,
//   PlusCircle,
//   ShieldAlert,
//   User,
//   UserCheck,
//   Wrench,
//   X,
// } from "lucide-react";

// type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
// type EditableProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED";

// type WorkflowStageId =
//   | "SITE_VISIT"
//   | "SURVEY"
//   | "MATERIAL"
//   | "FRAME"
//   | "PANEL"
//   | "INVERTER"
//   | "WIRING"
//   | "TESTING"
//   | "NET_METER"
//   | "COMPLETED";

// interface ProgressTimelineItem {
//   id: string;
//   stageId: WorkflowStageId;
//   stageLabel: string;
//   remarks: string;
//   projectStatus: string;
//   date: string;
//   updatedBy: {
//     id: string;
//     name: string;
//   } | null;
// }

// interface ProjectProgress {
//   completedStageIds: WorkflowStageId[];
//   completionPercent: number;
//   completedStages: number;
//   totalStages: number;
//   timeline: ProgressTimelineItem[];
// }

// interface ProjectItem {
//   id: string;
//   projectCode: string;
//   projectName: string;
//   systemKw: number;
//   status: ProjectStatus;
//   createdAt: string;
//   updatedAt: string;
//   expectedStartDate: string | null;
//   expectedCompletionDate: string | null;
//   notes: string | null;
//   priority: string | null;
//   installationType: string | null;
//   assignedEngineerId: string | null;
//   assignedEngineer: {
//     id: string;
//     name: string;
//   } | null;
//   customer: {
//     id: string;
//     name: string;
//     phone: string;
//     email: string | null;
//     address: string | null;
//     city: {
//       name: string;
//     } | null;
//     currentStage: string;
//   };
//   progress: ProjectProgress;
// }

// interface ProjectsResponse {
//   currentEngineer: {
//     id: string;
//     name: string;
//     cityId: string | null;
//   };
//   projects: ProjectItem[];
// }

// interface ProgressUpdateResponse {
//   project: ProjectItem;
//   progress: ProjectProgress;
// }

// const WORKFLOW_STAGES: Array<{
//   id: WorkflowStageId;
//   label: string;
// }> = [
//   { id: "SITE_VISIT", label: "Site Visit Completed" },
//   { id: "SURVEY", label: "Survey Completed" },
//   { id: "MATERIAL", label: "Material Received" },
//   { id: "FRAME", label: "Frame Installation" },
//   { id: "PANEL", label: "Panel Installation" },
//   { id: "INVERTER", label: "Inverter Installation" },
//   { id: "WIRING", label: "Wiring Completed" },
//   { id: "TESTING", label: "Testing Completed" },
//   { id: "NET_METER", label: "Net Meter Applied" },
//   { id: "COMPLETED", label: "Project Completed" },
// ];

// const emptyProgress: ProjectProgress = {
//   completedStageIds: [],
//   completionPercent: 0,
//   completedStages: 0,
//   totalStages: WORKFLOW_STAGES.length,
//   timeline: [],
// };

// const INITIAL_REFERENCE_TIME = Date.now();

// function getErrorMessage(error: unknown) {
//   if (axios.isAxiosError(error)) {
//     const message = error.response?.data?.error;

//     if (typeof message === "string" && message.trim()) {
//       return message;
//     }
//   }

//   return "Something went wrong";
// }

// function formatDate(value: string | null) {
//   if (!value) return "—";

//   return new Date(value).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatShortDate(value: string | null) {
//   if (!value) return "—";

//   return new Date(value).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//   });
// }

// function formatDateTime(value: string) {
//   return new Date(value).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// function displayText(value: string | null | undefined) {
//   return value?.trim() ? value : "—";
// }

// function getEditableStatus(status: ProjectStatus): EditableProjectStatus {
//   if (status === "COMPLETED") return "COMPLETED";
//   if (status === "ON_HOLD") return "ON_HOLD";

//   return "ACTIVE";
// }

// function buildProgressMap(projects: ProjectItem[]) {
//   const nextProgressMap: Record<string, ProjectProgress> = {};

//   projects.forEach((project) => {
//     nextProgressMap[project.id] = project.progress ?? emptyProgress;
//   });

//   return nextProgressMap;
// }

// // function getDefaultModalStage(progress: ProjectProgress) {
// //   return (
// //     WORKFLOW_STAGES.find((stage) => !progress.completedStageIds.includes(stage.id))?.id ??
// //     "COMPLETED"
// //   );
// // }
// function getDefaultModalStage(progress: ProjectProgress): WorkflowStageId | null {
//   return (
//     WORKFLOW_STAGES.find((stage) => !progress.completedStageIds.includes(stage.id))?.id ??
//     null
//   );
// }

// interface StageNoteGroup {
//   stageId: WorkflowStageId;
//   stageLabel: string;
//   latestDate: string;
//   notes: ProgressTimelineItem[];
// }

// function groupProgressTimeline(timeline: ProgressTimelineItem[]) {
//   const groupMap = new Map<WorkflowStageId, StageNoteGroup>();

//   timeline.forEach((item) => {
//     const existingGroup = groupMap.get(item.stageId);

//     if (existingGroup) {
//       existingGroup.notes.push(item);

//       if (new Date(item.date).getTime() > new Date(existingGroup.latestDate).getTime()) {
//         existingGroup.latestDate = item.date;
//       }

//       return;
//     }

//     groupMap.set(item.stageId, {
//       stageId: item.stageId,
//       stageLabel: item.stageLabel,
//       latestDate: item.date,
//       notes: [item],
//     });
//   });

//   return Array.from(groupMap.values()).sort(
//     (first, second) =>
//       new Date(second.latestDate).getTime() - new Date(first.latestDate).getTime(),
//   );
// }

// function isProjectDelayedAt(project: ProjectItem, referenceTime: number) {
//   if (project.status === "COMPLETED" || !project.expectedCompletionDate) {
//     return false;
//   }

//   const dueDate = new Date(project.expectedCompletionDate).getTime();

//   return dueDate < referenceTime;
// }

// export default function SiteEngineerProjectsPage() {
//   const [projects, setProjects] = useState<ProjectItem[]>([]);
//   const [currentEngineer, setCurrentEngineer] = useState<
//     ProjectsResponse["currentEngineer"] | null
//   >(null);

//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [accessDenied, setAccessDenied] = useState(false);
//   const [loadError, setLoadError] = useState("");
//   const [referenceTime, setReferenceTime] = useState(INITIAL_REFERENCE_TIME);

//   const [statusTab, setStatusTab] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "DELAYED">(
//     "ALL",
//   );
//   const [cityFilter, setCityFilter] = useState("all");
//   const [capacityFilter, setCapacityFilter] = useState("all");
//   const [dueDateFilter, setDueDateFilter] = useState("all");

//   const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
//   const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
//   const [isAddingStageNote, setIsAddingStageNote] = useState(false);
//   const [modalStageId, setModalStageId] = useState<WorkflowStageId>("SITE_VISIT");
//   const [modalStatus, setModalStatus] = useState<EditableProjectStatus>("ACTIVE");
//   const [modalRemarks, setModalRemarks] = useState("");

//   const [projectProgressMap, setProjectProgressMap] = useState<
//     Record<string, ProjectProgress>
//   >({});

//   const applyProjectsResponse = useCallback((data: ProjectsResponse) => {
//     const fetchedProjects = data.projects ?? [];

//     setProjects(fetchedProjects);
//     setProjectProgressMap(buildProgressMap(fetchedProjects));
//     setCurrentEngineer(data.currentEngineer);
//     setReferenceTime(Date.now());
//   }, []);

//   const handleLoadError = useCallback((error: unknown) => {
//     if (
//       axios.isAxiosError(error) &&
//       (error.response?.status === 401 || error.response?.status === 403)
//     ) {
//       setAccessDenied(true);
//       return;
//     }

//     const message = getErrorMessage(error);
//     setLoadError(message);
//     toast.error(message);
//   }, []);

//   const fetchPageData = useCallback(async () => {
//     try {
//       setIsLoading(true);
//       setAccessDenied(false);
//       setLoadError("");

//       const response = await axios.get<ProjectsResponse>("/api/site-engineer/projects");

//       applyProjectsResponse(response.data);
//     } catch (error) {
//       handleLoadError(error);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [applyProjectsResponse, handleLoadError]);

//   useEffect(() => {
//     let isMounted = true;

//     axios
//       .get<ProjectsResponse>("/api/site-engineer/projects")
//       .then((response) => {
//         if (!isMounted) return;

//         applyProjectsResponse(response.data);
//       })
//       .catch((error: unknown) => {
//         if (!isMounted) return;

//         handleLoadError(error);
//       })
//       .finally(() => {
//         if (!isMounted) return;

//         setIsLoading(false);
//       });

//     return () => {
//       isMounted = false;
//     };
//   }, [applyProjectsResponse, handleLoadError]);

//   const isProjectDelayed = useCallback(
//     (project: ProjectItem) => isProjectDelayedAt(project, referenceTime),
//     [referenceTime],
//   );

//   const todayKey = useMemo(
//     () => new Date(referenceTime).toISOString().split("T")[0],
//     [referenceTime],
//   );

//   const kpis = useMemo(() => {
//     return {
//       assigned: projects.length,
//       active: projects.filter(
//         (project) => project.status === "ACTIVE" || project.status === "ON_HOLD",
//       ).length,
//       dueToday: projects.filter(
//         (project) => project.expectedCompletionDate?.split("T")[0] === todayKey,
//       ).length,
//       delayed: projects.filter(isProjectDelayed).length,
//       completed: projects.filter((project) => project.status === "COMPLETED").length,
//     };
//   }, [projects, isProjectDelayed, todayKey]);

//   const filteredGridProjects = useMemo(() => {
//     return projects.filter((project) => {
//       if (statusTab === "ACTIVE") {
//         if (project.status !== "ACTIVE" && project.status !== "ON_HOLD") {
//           return false;
//         }
//       }

//       if (statusTab === "COMPLETED" && project.status !== "COMPLETED") {
//         return false;
//       }

//       if (statusTab === "DELAYED" && !isProjectDelayed(project)) {
//         return false;
//       }

//       if (cityFilter !== "all" && project.customer.city?.name !== cityFilter) {
//         return false;
//       }

//       const kw = Number(project.systemKw);

//       if (capacityFilter === "under-5" && kw >= 5) return false;
//       if (capacityFilter === "5-10" && (kw < 5 || kw > 10)) return false;
//       if (capacityFilter === "above-10" && kw <= 10) return false;

//       if (dueDateFilter === "overdue") {
//         return isProjectDelayed(project);
//       }

//       if (dueDateFilter === "week") {
//         if (!project.expectedCompletionDate) return false;

//         const diff = new Date(project.expectedCompletionDate).getTime() - referenceTime;

//         return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
//       }

//       return true;
//     });
//   }, [
//     projects,
//     statusTab,
//     cityFilter,
//     capacityFilter,
//     dueDateFilter,
//     isProjectDelayed,
//     referenceTime,
//   ]);

//   const cityOptions = useMemo(() => {
//     const cities = new Set(
//       projects.map((project) => project.customer.city?.name).filter(Boolean) as string[],
//     );

//     return Array.from(cities);
//   }, [projects]);

//   const selectedProgress = selectedProject
//     ? (projectProgressMap[selectedProject.id] ??
//       selectedProject.progress ??
//       emptyProgress)
//     : emptyProgress;

//   const modalProgress = selectedProject
//     ? (projectProgressMap[selectedProject.id] ??
//       selectedProject.progress ??
//       emptyProgress)
//     : emptyProgress;

//   const modalStageOptions = isAddingStageNote
//     ? WORKFLOW_STAGES.filter((stage) => stage.id === modalStageId)
//     : WORKFLOW_STAGES.filter(
//         (stage) => !modalProgress.completedStageIds.includes(stage.id),
//       );

//   // const openProgressModal = (project: ProjectItem) => {
//   //   const progress = projectProgressMap[project.id] ?? project.progress;

//   //   setSelectedProject(project);
//   //   setModalStageId(getDefaultModalStage(progress ?? emptyProgress));
//   //   setModalStatus(getEditableStatus(project.status));
//   //   setModalRemarks("");
//   //   setIsUpdateModalOpen(true);
//   // };

//   const openProgressModal = (project: ProjectItem) => {
//     const progress = projectProgressMap[project.id] ?? project.progress ?? emptyProgress;
//     const nextStageId = getDefaultModalStage(progress);

//     if (!nextStageId) {
//       toast.info(
//         "All stages are already completed. Add notes from the completed stage card.",
//       );
//       return;
//     }

//     setModalStageId(nextStageId);
//     setModalStatus(getEditableStatus(project.status));

//     setSelectedProject(project);
//     setIsUpdateModalOpen(true);
//     setIsAddingStageNote(false);
//     setModalRemarks("");
//   };

//   const openStageNoteModal = (project: ProjectItem, stageId: WorkflowStageId) => {
//     setSelectedProject(project);
//     setModalStageId(stageId);
//     setModalStatus(getEditableStatus(project.status));
//     setModalRemarks("");
//     setIsAddingStageNote(true);
//     setIsUpdateModalOpen(true);
//   };

//   const handleUpdateProgressSubmit = async (event: React.FormEvent) => {
//     event.preventDefault();

//     if (!selectedProject || isSaving) return;

//     try {
//       setIsSaving(true);

//       const progress =
//         projectProgressMap[selectedProject.id] ??
//         selectedProject.progress ??
//         emptyProgress;

//       if (!isAddingStageNote && progress.completedStageIds.includes(modalStageId)) {
//         toast.error("This stage is already completed. Use the pen icon to add a note.");
//         return;
//       }

//       const response = await axios.post<ProgressUpdateResponse>(
//         `/api/site-engineer/projects/${selectedProject.id}/progress`,
//         {
//           stageId: modalStageId,
//           projectStatus: modalStatus,
//           remarks: modalRemarks,
//           mode: isAddingStageNote ? "ADD_NOTE" : "COMPLETE_STAGE",
//         },
//       );

//       const updatedProject = response.data.project;
//       const updatedProgress = response.data.progress;

//       setProjects((previousProjects) =>
//         previousProjects.map((project) =>
//           project.id === updatedProject.id ? updatedProject : project,
//         ),
//       );

//       setProjectProgressMap((previousMap) => ({
//         ...previousMap,
//         [updatedProject.id]: updatedProgress,
//       }));

//       setSelectedProject(updatedProject);
//       setIsUpdateModalOpen(false);
//       setModalRemarks("");

//       toast.success(isAddingStageNote ? "Stage note added" : "Project progress updated");
//     } catch (error) {
//       toast.error(getErrorMessage(error));
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   if (accessDenied) {
//     return (
//       <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
//         <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
//           <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
//             <ShieldAlert size={24} />
//           </div>
//           <h1 className="text-lg font-bold text-slate-950">Access denied</h1>
//           <p className="mt-2 text-sm leading-6 text-slate-600">
//             You don&apos;t have permission to access the Site Engineer Projects page.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-900 scheme:light">
//         <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-700 shadow-sm">
//           <Loader2 size={18} className="animate-spin text-[#1d6fa4]" />
//           Loading assigned projects
//         </div>
//       </div>
//     );
//   }

//   if (loadError) {
//     return (
//       <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
//         <div className="mx-auto max-w-xl rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm">
//           <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
//             <AlertCircle size={24} />
//           </div>
//           <h1 className="text-lg font-bold text-slate-950">Failed to load projects</h1>
//           <p className="mt-2 text-sm leading-6 text-slate-600">{loadError}</p>
//           <button
//             type="button"
//             onClick={fetchPageData}
//             className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
//           >
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex min-h-full select-none flex-col gap-6 bg-slate-50 p-6 pb-12 text-slate-900 scheme:light">
//       <header className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
//         <div>
//           <h1 className="text-xl font-extrabold tracking-tight text-slate-950">
//             My Projects
//           </h1>
//           <p className="mt-1 text-xs font-semibold text-slate-500">
//             Manage assigned installations and update project progress
//           </p>
//         </div>

//         <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-sm">
//           <UserCheck size={14} className="text-[#1d6fa4]" />
//           <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
//             Site Engineer
//           </span>
//           <span className="font-extrabold text-slate-950">
//             {displayText(currentEngineer?.name)}
//           </span>
//         </div>
//       </header>

//       {selectedProject ? (
//         <div className="flex flex-col gap-6">
//           <div className="flex items-center justify-between">
//             <button
//               type="button"
//               onClick={() => setSelectedProject(null)}
//               className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:text-slate-950"
//             >
//               <ArrowLeft size={13} />
//               Back to My Projects
//             </button>

//             <button
//               type="button"
//               onClick={() => openProgressModal(selectedProject)}
//               className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#15537c]"
//             >
//               <PlusCircle size={14} />
//               Update Progress
//             </button>
//           </div>

//           <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
//             <div className="space-y-6 lg:col-span-2">
//               <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm">
//                 <div className="flex items-start justify-between gap-4">
//                   <div>
//                     <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                       {selectedProject.projectCode}
//                     </span>
//                     <h2 className="mt-1 text-base font-extrabold text-slate-950">
//                       {selectedProject.projectName}
//                     </h2>
//                   </div>

//                   <span
//                     className={`inline-block rounded-full border px-3 py-1 text-[9px] font-extrabold uppercase ${
//                       selectedProject.status === "COMPLETED"
//                         ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                         : selectedProject.status === "ON_HOLD" ||
//                             isProjectDelayed(selectedProject)
//                           ? "border-rose-200 bg-rose-50 text-rose-600"
//                           : "border-blue-200 bg-blue-50 text-blue-700"
//                     }`}
//                   >
//                     {selectedProject.status === "COMPLETED"
//                       ? "Completed"
//                       : selectedProject.status === "ON_HOLD"
//                         ? "On Hold"
//                         : isProjectDelayed(selectedProject)
//                           ? "Delayed"
//                           : "Active"}
//                   </span>
//                 </div>

//                 <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-xs md:grid-cols-3">
//                   <div className="space-y-1">
//                     <span className="block text-[9px] font-bold uppercase text-slate-500">
//                       Customer Details
//                     </span>
//                     <span className="block font-extrabold text-slate-950">
//                       {selectedProject.customer.name}
//                     </span>
//                     <span className="block font-semibold text-slate-500">
//                       {selectedProject.customer.phone}
//                     </span>
//                   </div>

//                   <div className="space-y-1">
//                     <span className="block text-[9px] font-bold uppercase text-slate-500">
//                       Installation Location
//                     </span>
//                     <span className="block leading-relaxed text-slate-700">
//                       {displayText(selectedProject.customer.address)}
//                     </span>
//                   </div>

//                   <div className="space-y-1">
//                     <span className="block text-[9px] font-bold uppercase text-slate-500">
//                       System Specifications
//                     </span>
//                     <span className="block font-extrabold text-slate-950">
//                       {selectedProject.systemKw} kW Peak Power
//                     </span>
//                     <span className="block font-semibold text-slate-500">
//                       Due: {formatDate(selectedProject.expectedCompletionDate)}
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm">
//                 <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
//                   <div>
//                     <h3 className="text-sm font-bold text-slate-950">Completed Work</h3>
//                     <p className="mt-1 text-[10px] font-semibold text-slate-500">
//                       Only completed updates are shown here. Pending work is not
//                       displayed.
//                     </p>
//                   </div>

//                   <span className="rounded-full bg-[#1d6fa4]/10 px-3 py-1 text-[10px] font-extrabold text-[#1d6fa4]">
//                     {selectedProgress.completedStages}/{selectedProgress.totalStages} done
//                   </span>
//                 </div>

//                 <div className="mt-4 space-y-2">
//                   <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
//                     <span>Overall completion</span>
//                     <span className="text-[#1d6fa4]">
//                       {selectedProgress.completionPercent}%
//                     </span>
//                   </div>

//                   <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
//                     <div
//                       className="h-full bg-[#1d6fa4] transition-all duration-300"
//                       style={{ width: `${selectedProgress.completionPercent}%` }}
//                     />
//                   </div>
//                 </div>

//                 <div className="mt-6 space-y-4">
//                   {selectedProgress.timeline.length === 0 ? (
//                     <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-semibold text-slate-500">
//                       No progress updates recorded yet.
//                     </p>
//                   ) : (
//                     selectedProgress.timeline.map((log) => (
//                       <div
//                         key={log.id}
//                         className="rounded-xl border border-slate-200 bg-slate-50 p-4"
//                       >
//                         <div className="flex items-center justify-between gap-3">
//                           <span className="text-xs font-extrabold text-slate-950">
//                             {log.stageLabel}
//                           </span>

//                           <span className="text-[9px] font-bold text-slate-500">
//                             {formatDateTime(log.date)}
//                           </span>
//                         </div>

//                         <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-700">
//                           {log.remarks}
//                         </p>

//                         <p className="mt-2 text-[9px] font-bold text-slate-500">
//                           Updated by {displayText(log.updatedBy?.name)}
//                         </p>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-6">
//               <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
//                 <h3 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
//                   Timeline History
//                 </h3>

//                 {/* <div className="mt-4 max-h-100 space-y-4 overflow-y-auto pr-1">
//                   {selectedProgress.timeline.length ===
//                   0 ? (
//                     <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-semibold text-slate-500">
//                       No progress updates recorded.
//                     </p>
//                   ) : (
//                     selectedProgress.timeline.map((log) => (
//                       <div
//                         key={log.id}
//                         className="relative pl-5 text-[11px] text-slate-700 before:absolute before:bottom-0 before:left-1.5 before:top-1.5 before:w-0.5 before:bg-slate-100 last:before:hidden"
//                       >
//                         <div className="absolute left-0 top-1 h-3 w-3 rounded-full border border-[#1d6fa4] bg-white" />
//                         <div className="flex flex-col">
//                           <span className="font-bold text-slate-950">
//                             {log.stageLabel}
//                           </span>
//                           <span className="mt-0.5 text-[10px] font-semibold leading-relaxed text-slate-600">
//                             {log.remarks}
//                           </span>
//                           <span className="mt-1 text-[8px] font-bold text-slate-500">
//                             {formatDateTime(log.date)}
//                           </span>
//                         </div>
//                       </div>
//                     ))
//                   )}
//                 </div> */}
//                 <div className="mt-6 space-y-4">
//                   {selectedProgress.timeline.length === 0 ? (
//                     <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-semibold text-slate-500">
//                       No progress updates recorded yet.
//                     </p>
//                   ) : (
//                     selectedProgress.timeline.map((log) => (
//                       <div
//                         key={log.id}
//                         className="rounded-xl border border-slate-200 bg-slate-50 p-4"
//                       >
//                         <div className="flex items-center justify-between gap-3">
//                           <span className="text-xs font-extrabold text-slate-950">
//                             {log.stageLabel}
//                           </span>

//                           <span className="text-[9px] font-bold text-slate-500">
//                             {formatDateTime(log.date)}
//                           </span>
//                         </div>

//                         <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-700">
//                           {log.remarks}
//                         </p>

//                         <p className="mt-2 text-[9px] font-bold text-slate-500">
//                           Updated by {displayText(log.updatedBy?.name)}
//                         </p>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               </div>

//               {selectedProject.notes && (
//                 <div className="rounded-[20px] border border-amber-100 bg-amber-50 p-5 text-amber-900">
//                   <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
//                     <AlertCircle size={14} />
//                     Manager Instructions
//                   </h4>
//                   <p className="mt-2.5 text-xs font-semibold leading-relaxed text-amber-900">
//                     {selectedProject.notes}
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       ) : (
//         <>
//           <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
//             {[
//               {
//                 label: "Assigned Projects",
//                 value: kpis.assigned,
//                 helper: "Projects in queue",
//                 icon: Briefcase,
//                 color: "text-slate-500",
//               },
//               {
//                 label: "Active Projects",
//                 value: kpis.active,
//                 helper: "Undergoing execution",
//                 icon: Wrench,
//                 color: "text-[#1d6fa4]",
//               },
//               {
//                 label: "Due Today",
//                 value: kpis.dueToday,
//                 helper: "Targets expiring today",
//                 icon: Calendar,
//                 color: "text-amber-600",
//               },
//               {
//                 label: "Delayed Projects",
//                 value: kpis.delayed,
//                 helper: "Critical milestones missed",
//                 icon: Clock,
//                 color: "text-rose-600",
//               },
//               {
//                 label: "Completed",
//                 value: kpis.completed,
//                 helper: "Successful site deliveries",
//                 icon: CheckCircle2,
//                 color: "text-emerald-600",
//               },
//             ].map((item) => {
//               const Icon = item.icon;

//               return (
//                 <div
//                   key={item.label}
//                   className="flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
//                 >
//                   <div className="flex items-start justify-between">
//                     <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                       {item.label}
//                     </span>
//                     <span className={`rounded-lg bg-slate-50 p-1.5 ${item.color}`}>
//                       <Icon size={14} />
//                     </span>
//                   </div>
//                   <div className="mt-3">
//                     <span
//                       className={`block text-2xl font-extrabold leading-none ${item.color}`}
//                     >
//                       {item.value}
//                     </span>
//                     <span className="mt-2 block text-[9px] font-bold text-slate-500">
//                       {item.helper}
//                     </span>
//                   </div>
//                 </div>
//               );
//             })}
//           </section>

//           <section className="flex flex-col gap-4 rounded-[20px] border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
//             <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
//               <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-bold">
//                 {(["ALL", "ACTIVE", "COMPLETED", "DELAYED"] as const).map((tab) => (
//                   <button
//                     key={tab}
//                     type="button"
//                     onClick={() => setStatusTab(tab)}
//                     className={`cursor-pointer rounded-lg border-none px-3 py-1.5 transition ${
//                       statusTab === tab
//                         ? "bg-[#1d6fa4] text-white shadow-sm"
//                         : "text-slate-600 hover:text-slate-950"
//                     }`}
//                   >
//                     {tab === "ALL" ? "All Projects" : tab}
//                   </button>
//                 ))}
//               </div>

//               <div className="grid w-full grid-cols-3 gap-3 md:w-auto">
//                 <select
//                   value={cityFilter}
//                   onChange={(event) => setCityFilter(event.target.value)}
//                   className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
//                 >
//                   <option value="all">All Cities</option>
//                   {cityOptions.map((city) => (
//                     <option key={city} value={city}>
//                       {city}
//                     </option>
//                   ))}
//                 </select>

//                 <select
//                   value={capacityFilter}
//                   onChange={(event) => setCapacityFilter(event.target.value)}
//                   className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
//                 >
//                   <option value="all">All Sizes</option>
//                   <option value="under-5">Under 5 kW</option>
//                   <option value="5-10">5 kW - 10 kW</option>
//                   <option value="above-10">Above 10 kW</option>
//                 </select>

//                 <select
//                   value={dueDateFilter}
//                   onChange={(event) => setDueDateFilter(event.target.value)}
//                   className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
//                 >
//                   <option value="all">Any Due Date</option>
//                   <option value="overdue">Overdue Projects</option>
//                   <option value="week">Due within 7 Days</option>
//                 </select>
//               </div>
//             </div>
//           </section>

//           <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
//             {filteredGridProjects.length === 0 ? (
//               <div className="col-span-full rounded-[20px] border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-500">
//                 No projects found for the selected filters.
//               </div>
//             ) : (
//               filteredGridProjects.map((project) => {
//                 const progress = projectProgressMap[project.id] ?? emptyProgress;
//                 const percent = progress.completionPercent;
//                 const delayed = isProjectDelayed(project);

//                 return (
//                   <div
//                     key={project.id}
//                     className="flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition hover:shadow-md"
//                   >
//                     <div>
//                       <div className="flex items-center justify-between text-[10px] font-bold">
//                         <span className="uppercase text-[#1d6fa4]">
//                           {project.projectCode}
//                         </span>
//                         <span
//                           className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${
//                             project.status === "COMPLETED"
//                               ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                               : project.status === "ON_HOLD" || delayed
//                                 ? "border-rose-200 bg-rose-50 text-rose-600"
//                                 : "border-blue-200 bg-blue-50 text-blue-700"
//                           }`}
//                         >
//                           {project.status === "COMPLETED"
//                             ? "Completed"
//                             : project.status === "ON_HOLD"
//                               ? "On Hold"
//                               : delayed
//                                 ? "Delayed"
//                                 : "Active"}
//                         </span>
//                       </div>

//                       <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-slate-950">
//                         {project.projectName}
//                       </h3>

//                       <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-slate-600">
//                         <User size={13} className="shrink-0 text-slate-400" />
//                         <span className="truncate">{project.customer.name}</span>
//                       </div>

//                       <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-slate-600">
//                         <MapPin size={13} className="shrink-0 text-slate-400" />
//                         <span className="truncate">
//                           {displayText(project.customer.city?.name)}
//                         </span>
//                       </div>

//                       <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs">
//                         <div>
//                           <span className="block text-[9px] font-bold uppercase text-slate-500">
//                             Size
//                           </span>
//                           <span className="font-extrabold text-slate-800">
//                             {project.systemKw} kW
//                           </span>
//                         </div>

//                         <div>
//                           <span className="block text-[9px] font-bold uppercase text-slate-500">
//                             Target Date
//                           </span>
//                           <span className="text-[10px] font-bold text-slate-800">
//                             {formatShortDate(project.expectedCompletionDate)}
//                           </span>
//                         </div>
//                       </div>

//                       <div className="mt-4 space-y-1.5">
//                         <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
//                           <span>
//                             {progress.completedStages}/{progress.totalStages} tasks done
//                           </span>
//                           <span className="text-[#1d6fa4]">{percent}%</span>
//                         </div>

//                         <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
//                           <div
//                             className="h-full bg-[#1d6fa4] transition-all duration-300"
//                             style={{ width: `${percent}%` }}
//                           />
//                         </div>

//                         <span className="block text-[10px] font-bold text-slate-500">
//                           {percent}% completed
//                         </span>
//                       </div>
//                     </div>

//                     <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
//                       <button
//                         type="button"
//                         onClick={() => setSelectedProject(project)}
//                         className="flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white py-1.5 text-center text-[10px] font-bold text-slate-700 transition hover:bg-slate-50"
//                       >
//                         Open Project
//                       </button>

//                       <button
//                         type="button"
//                         onClick={() => openProgressModal(project)}
//                         className="flex-1 cursor-pointer rounded-lg border-none bg-[#1d6fa4] py-1.5 text-center text-[10px] font-bold text-white transition hover:bg-[#15537c]"
//                       >
//                         Update Progress
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </section>
//         </>
//       )}

//       {isUpdateModalOpen && selectedProject && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm">
//           <div className="w-full max-w-md rounded-[20px] border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
//             <div className="flex items-center justify-between border-b border-slate-100 pb-4">
//               <h3 className="text-sm font-bold text-slate-950">
//                 Update Project Progress
//               </h3>

//               <button
//                 type="button"
//                 onClick={() => setIsUpdateModalOpen(false)}
//                 className="cursor-pointer border-none bg-transparent text-slate-400 hover:text-slate-700"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <form
//               onSubmit={handleUpdateProgressSubmit}
//               className="mt-4 space-y-4 text-xs text-slate-900"
//             >
//               <div>
//                 <label className="mb-1 block font-bold text-slate-700">
//                   Active Installation Stage *
//                 </label>

//                 <select
//                   value={modalStageId}
//                   onChange={(event) => {
//                     const nextStage = event.target.value as WorkflowStageId;

//                     setModalStageId(nextStage);

//                     if (nextStage === "COMPLETED") {
//                       setModalStatus("COMPLETED");
//                     }
//                   }}
//                   className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
//                 >
//                   {WORKFLOW_STAGES.map((stage) => (
//                     <option key={stage.id} value={stage.id}>
//                       {stage.label}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-1 block font-bold text-slate-700">
//                   Project Status *
//                 </label>

//                 <select
//                   value={modalStatus}
//                   onChange={(event) =>
//                     setModalStatus(event.target.value as EditableProjectStatus)
//                   }
//                   className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
//                 >
//                   <option value="ACTIVE">Active</option>
//                   <option value="ON_HOLD">On Hold</option>
//                   <option value="COMPLETED">Completed</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-1 block font-bold text-slate-700">
//                   Remarks / Progress Log *
//                 </label>

//                 <textarea
//                   required
//                   rows={3}
//                   value={modalRemarks}
//                   onChange={(event) => setModalRemarks(event.target.value)}
//                   className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
//                 />
//               </div>

//               <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
//                 <button
//                   type="button"
//                   onClick={() => setIsUpdateModalOpen(false)}
//                   disabled={isSaving}
//                   className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   disabled={isSaving}
//                   className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-5 py-2 font-bold text-white shadow-sm transition hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   {isSaving && <Loader2 size={13} className="animate-spin" />}
//                   Save Progress
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  PencilLine,
  PlusCircle,
  ShieldAlert,
  User,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";

type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
type EditableProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED";
type ProgressMode = "COMPLETE_STAGE" | "ADD_NOTE";

type WorkflowStageId =
  | "SITE_VISIT"
  | "SURVEY"
  | "MATERIAL"
  | "FRAME"
  | "PANEL"
  | "INVERTER"
  | "WIRING"
  | "TESTING"
  | "NET_METER"
  | "COMPLETED";

interface ProgressTimelineItem {
  id: string;
  stageId: WorkflowStageId;
  stageLabel: string;
  remarks: string;
  projectStatus: string;
  progressMode: string;
  date: string;
  updatedBy: {
    id: string;
    name: string;
  } | null;
}

interface ProjectProgress {
  completedStageIds: WorkflowStageId[];
  completionPercent: number;
  completedStages: number;
  totalStages: number;
  timeline: ProgressTimelineItem[];
}

interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  expectedStartDate: string | null;
  expectedCompletionDate: string | null;
  notes: string | null;
  priority: string | null;
  installationType: string | null;
  assignedEngineerId: string | null;
  assignedEngineer: {
    id: string;
    name: string;
  } | null;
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
  progress: ProjectProgress;
}

interface ProjectsResponse {
  currentEngineer: {
    id: string;
    name: string;
    cityId: string | null;
  };
  projects: ProjectItem[];
}

interface ProgressUpdateResponse {
  project: ProjectItem;
  progress: ProjectProgress;
}

const WORKFLOW_STAGES: Array<{
  id: WorkflowStageId;
  label: string;
}> = [
  { id: "SITE_VISIT", label: "Site Visit Completed" },
  { id: "SURVEY", label: "Survey Completed" },
  { id: "MATERIAL", label: "Material Received" },
  { id: "FRAME", label: "Frame Installation" },
  { id: "PANEL", label: "Panel Installation" },
  { id: "INVERTER", label: "Inverter Installation" },
  { id: "WIRING", label: "Wiring Completed" },
  { id: "TESTING", label: "Testing Completed" },
  { id: "NET_METER", label: "Net Meter Applied" },
  { id: "COMPLETED", label: "Project Completed" },
];

const emptyProgress: ProjectProgress = {
  completedStageIds: [],
  completionPercent: 0,
  completedStages: 0,
  totalStages: WORKFLOW_STAGES.length,
  timeline: [],
};

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return "Something went wrong";
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function displayText(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function getEditableStatus(status: ProjectStatus): EditableProjectStatus {
  if (status === "COMPLETED") return "COMPLETED";
  if (status === "ON_HOLD") return "ON_HOLD";

  return "ACTIVE";
}

function buildProgressMap(projects: ProjectItem[]) {
  const nextProgressMap: Record<string, ProjectProgress> = {};

  projects.forEach((project) => {
    nextProgressMap[project.id] = project.progress ?? emptyProgress;
  });

  return nextProgressMap;
}

function getDefaultModalStage(progress: ProjectProgress): WorkflowStageId | null {
  return (
    WORKFLOW_STAGES.find((stage) => !progress.completedStageIds.includes(stage.id))?.id ??
    null
  );
}

interface StageNoteGroup {
  stageId: WorkflowStageId;
  stageLabel: string;
  latestDate: string;
  notes: ProgressTimelineItem[];
}

function groupProgressTimeline(timeline: ProgressTimelineItem[]) {
  const groupMap = new Map<WorkflowStageId, StageNoteGroup>();

  timeline.forEach((item) => {
    const existingGroup = groupMap.get(item.stageId);

    if (existingGroup) {
      existingGroup.notes.push(item);

      if (new Date(item.date).getTime() > new Date(existingGroup.latestDate).getTime()) {
        existingGroup.latestDate = item.date;
      }

      return;
    }

    groupMap.set(item.stageId, {
      stageId: item.stageId,
      stageLabel: item.stageLabel,
      latestDate: item.date,
      notes: [item],
    });
  });

  return Array.from(groupMap.values()).sort(
    (first, second) =>
      new Date(second.latestDate).getTime() - new Date(first.latestDate).getTime(),
  );
}

function isProjectDelayedAt(project: ProjectItem, referenceTime: number) {
  if (project.status === "COMPLETED" || !project.expectedCompletionDate) {
    return false;
  }

  const dueDate = new Date(project.expectedCompletionDate).getTime();

  return dueDate < referenceTime;
}

export default function SiteEngineerProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [currentEngineer, setCurrentEngineer] = useState<
    ProjectsResponse["currentEngineer"] | null
  >(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [referenceTime, setReferenceTime] = useState(0);

  const [statusTab, setStatusTab] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "DELAYED">(
    "ALL",
  );
  const [cityFilter, setCityFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");
  const [dueDateFilter, setDueDateFilter] = useState("all");

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ProgressMode>("COMPLETE_STAGE");
  const [modalStageId, setModalStageId] = useState<WorkflowStageId>("SITE_VISIT");
  const [modalStatus, setModalStatus] = useState<EditableProjectStatus>("ACTIVE");
  const [modalRemarks, setModalRemarks] = useState("");

  const [projectProgressMap, setProjectProgressMap] = useState<
    Record<string, ProjectProgress>
  >({});

  const applyProjectsResponse = useCallback((data: ProjectsResponse) => {
    const fetchedProjects = data.projects ?? [];

    setProjects(fetchedProjects);
    setProjectProgressMap(buildProgressMap(fetchedProjects));
    setCurrentEngineer(data.currentEngineer);
    setReferenceTime(new Date().getTime());
  }, []);

  const handleLoadError = useCallback((error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      (error.response?.status === 401 || error.response?.status === 403)
    ) {
      setAccessDenied(true);
      return;
    }

    const message = getErrorMessage(error);
    setLoadError(message);
    toast.error(message);
  }, []);

  const fetchPageData = useCallback(async () => {
    try {
      setIsLoading(true);
      setAccessDenied(false);
      setLoadError("");

      const response = await axios.get<ProjectsResponse>("/api/site-engineer/projects");

      applyProjectsResponse(response.data);
    } catch (error) {
      handleLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, [applyProjectsResponse, handleLoadError]);

  useEffect(() => {
    let isMounted = true;

    axios
      .get<ProjectsResponse>("/api/site-engineer/projects")
      .then((response) => {
        if (!isMounted) return;

        applyProjectsResponse(response.data);
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        handleLoadError(error);
      })
      .finally(() => {
        if (!isMounted) return;

        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [applyProjectsResponse, handleLoadError]);

  const isProjectDelayed = useCallback(
    (project: ProjectItem) => isProjectDelayedAt(project, referenceTime),
    [referenceTime],
  );

  const todayKey = useMemo(() => {
    if (!referenceTime) return "";

    return new Date(referenceTime).toISOString().split("T")[0];
  }, [referenceTime]);

  const kpis = useMemo(() => {
    return {
      assigned: projects.length,
      active: projects.filter(
        (project) => project.status === "ACTIVE" || project.status === "ON_HOLD",
      ).length,
      dueToday: projects.filter(
        (project) =>
          todayKey && project.expectedCompletionDate?.split("T")[0] === todayKey,
      ).length,
      delayed: projects.filter(isProjectDelayed).length,
      completed: projects.filter((project) => project.status === "COMPLETED").length,
    };
  }, [projects, isProjectDelayed, todayKey]);

  const filteredGridProjects = useMemo(() => {
    return projects.filter((project) => {
      if (statusTab === "ACTIVE") {
        if (project.status !== "ACTIVE" && project.status !== "ON_HOLD") {
          return false;
        }
      }

      if (statusTab === "COMPLETED" && project.status !== "COMPLETED") {
        return false;
      }

      if (statusTab === "DELAYED" && !isProjectDelayed(project)) {
        return false;
      }

      if (cityFilter !== "all" && project.customer.city?.name !== cityFilter) {
        return false;
      }

      const kw = Number(project.systemKw);

      if (capacityFilter === "under-5" && kw >= 5) return false;
      if (capacityFilter === "5-10" && (kw < 5 || kw > 10)) return false;
      if (capacityFilter === "above-10" && kw <= 10) return false;

      if (dueDateFilter === "overdue") {
        return isProjectDelayed(project);
      }

      if (dueDateFilter === "week") {
        if (!project.expectedCompletionDate || !referenceTime) return false;

        const diff = new Date(project.expectedCompletionDate).getTime() - referenceTime;

        return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
      }

      return true;
    });
  }, [
    projects,
    statusTab,
    cityFilter,
    capacityFilter,
    dueDateFilter,
    isProjectDelayed,
    referenceTime,
  ]);

  const cityOptions = useMemo(() => {
    const cities = new Set(
      projects.map((project) => project.customer.city?.name).filter(Boolean) as string[],
    );

    return Array.from(cities);
  }, [projects]);

  const selectedProgress = selectedProject
    ? (projectProgressMap[selectedProject.id] ??
      selectedProject.progress ??
      emptyProgress)
    : emptyProgress;

  const modalProgress = selectedProject
    ? (projectProgressMap[selectedProject.id] ??
      selectedProject.progress ??
      emptyProgress)
    : emptyProgress;

  const modalStageOptions =
    modalMode === "ADD_NOTE"
      ? WORKFLOW_STAGES.filter((stage) => stage.id === modalStageId)
      : WORKFLOW_STAGES.filter(
          (stage) => !modalProgress.completedStageIds.includes(stage.id),
        );

  const selectedGroupedProgress = useMemo(
    () => groupProgressTimeline(selectedProgress.timeline),
    [selectedProgress.timeline],
  );

  const openProgressModal = (project: ProjectItem) => {
    const progress = projectProgressMap[project.id] ?? project.progress ?? emptyProgress;
    const nextStageId = getDefaultModalStage(progress);

    if (!nextStageId) {
      toast.info(
        "All stages are already completed. Add notes from the completed stage card.",
      );
      return;
    }

    setSelectedProject(project);
    setModalMode("COMPLETE_STAGE");
    setModalStageId(nextStageId);
    setModalStatus(getEditableStatus(project.status));
    setModalRemarks("");
    setIsUpdateModalOpen(true);
  };

  const openStageNoteModal = (project: ProjectItem, stageId: WorkflowStageId) => {
    setSelectedProject(project);
    setModalMode("ADD_NOTE");
    setModalStageId(stageId);
    setModalStatus(getEditableStatus(project.status));
    setModalRemarks("");
    setIsUpdateModalOpen(true);
  };

  const closeUpdateModal = () => {
    if (isSaving) return;

    setIsUpdateModalOpen(false);
    setModalMode("COMPLETE_STAGE");
    setModalRemarks("");
  };

  const handleUpdateProgressSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!selectedProject || isSaving) return;

    const progress =
      projectProgressMap[selectedProject.id] ?? selectedProject.progress ?? emptyProgress;

    if (
      modalMode === "COMPLETE_STAGE" &&
      progress.completedStageIds.includes(modalStageId)
    ) {
      toast.error("This stage is already completed. Use Add note instead.");
      return;
    }

    if (modalMode === "ADD_NOTE" && !progress.completedStageIds.includes(modalStageId)) {
      toast.error("Complete this stage before adding extra notes.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await axios.post<ProgressUpdateResponse>(
        `/api/site-engineer/projects/${selectedProject.id}/progress`,
        {
          stageId: modalStageId,
          projectStatus: modalStatus,
          remarks: modalRemarks,
          mode: modalMode,
        },
      );

      const updatedProject = response.data.project;
      const updatedProgress = response.data.progress;

      setProjects((previousProjects) =>
        previousProjects.map((project) =>
          project.id === updatedProject.id ? updatedProject : project,
        ),
      );

      setProjectProgressMap((previousMap) => ({
        ...previousMap,
        [updatedProject.id]: updatedProgress,
      }));

      setSelectedProject(updatedProject);
      setIsUpdateModalOpen(false);
      setModalMode("COMPLETE_STAGE");
      setModalRemarks("");
      setReferenceTime(new Date().getTime());

      toast.success(
        modalMode === "ADD_NOTE" ? "Stage note added" : "Project progress updated",
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  if (accessDenied) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-lg font-bold text-slate-950">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You don&apos;t have permission to access the Site Engineer Projects page.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-900 scheme:light">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-700 shadow-sm">
          <Loader2 size={18} className="animate-spin text-[#1d6fa4]" />
          Loading assigned projects
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircle size={24} />
          </div>
          <h1 className="text-lg font-bold text-slate-950">Failed to load projects</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={fetchPageData}
            className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full select-none flex-col gap-6 bg-slate-50 p-6 pb-12 text-slate-900 scheme:light">
      <header className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-950">
            My Projects
          </h1>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Manage assigned installations and update project progress
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-sm">
          <UserCheck size={14} className="text-[#1d6fa4]" />
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Site Engineer
          </span>
          <span className="font-extrabold text-slate-950">
            {displayText(currentEngineer?.name)}
          </span>
        </div>
      </header>

      {selectedProject ? (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:text-slate-950"
            >
              <ArrowLeft size={13} />
              Back to My Projects
            </button>

            <button
              type="button"
              onClick={() => openProgressModal(selectedProject)}
              className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#15537c]"
            >
              <PlusCircle size={14} />
              Update Progress
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {selectedProject.projectCode}
                    </span>
                    <h2 className="mt-1 text-base font-extrabold text-slate-950">
                      {selectedProject.projectName}
                    </h2>
                  </div>

                  <span
                    className={`inline-block rounded-full border px-3 py-1 text-[9px] font-extrabold uppercase ${
                      selectedProject.status === "COMPLETED"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : selectedProject.status === "ON_HOLD" ||
                            isProjectDelayed(selectedProject)
                          ? "border-rose-200 bg-rose-50 text-rose-600"
                          : "border-blue-200 bg-blue-50 text-blue-700"
                    }`}
                  >
                    {selectedProject.status === "COMPLETED"
                      ? "Completed"
                      : selectedProject.status === "ON_HOLD"
                        ? "On Hold"
                        : isProjectDelayed(selectedProject)
                          ? "Delayed"
                          : "Active"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-xs md:grid-cols-3">
                  <div className="space-y-1">
                    <span className="block text-[9px] font-bold uppercase text-slate-500">
                      Customer Details
                    </span>
                    <span className="block font-extrabold text-slate-950">
                      {selectedProject.customer.name}
                    </span>
                    <span className="block font-semibold text-slate-500">
                      {selectedProject.customer.phone}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[9px] font-bold uppercase text-slate-500">
                      Installation Location
                    </span>
                    <span className="block leading-relaxed text-slate-700">
                      {displayText(selectedProject.customer.address)}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[9px] font-bold uppercase text-slate-500">
                      System Specifications
                    </span>
                    <span className="block font-extrabold text-slate-950">
                      {selectedProject.systemKw} kW Peak Power
                    </span>
                    <span className="block font-semibold text-slate-500">
                      Due: {formatDate(selectedProject.expectedCompletionDate)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">Completed Work</h3>
                    <p className="mt-1 text-[10px] font-semibold text-slate-500">
                      Completed stages are grouped here. Use Add note for extra updates.
                    </p>
                  </div>

                  <span className="rounded-full bg-[#1d6fa4]/10 px-3 py-1 text-[10px] font-extrabold text-[#1d6fa4]">
                    {selectedProgress.completedStages}/{selectedProgress.totalStages} done
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span>Overall completion</span>
                    <span className="text-[#1d6fa4]">
                      {selectedProgress.completionPercent}%
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-[#1d6fa4] transition-all duration-300"
                      style={{ width: `${selectedProgress.completionPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {selectedGroupedProgress.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-semibold text-slate-500">
                      No progress updates recorded yet.
                    </p>
                  ) : (
                    selectedGroupedProgress.map((group) => (
                      <div
                        key={group.stageId}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-xs font-extrabold text-slate-950">
                              {group.stageLabel}
                            </span>
                            <p className="mt-1 text-[9px] font-bold text-slate-500">
                              Last updated: {formatDateTime(group.latestDate)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              openStageNoteModal(selectedProject, group.stageId)
                            }
                            className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[9px] font-bold text-slate-600 transition hover:border-[#1d6fa4] hover:text-[#1d6fa4]"
                          >
                            <PencilLine size={11} />
                            Add note
                          </button>
                        </div>

                        <div className="mt-3 space-y-2">
                          {group.notes.map((note) => (
                            <div
                              key={note.id}
                              className="rounded-lg border border-slate-200 bg-white p-3"
                            >
                              <p className="text-xs font-semibold leading-relaxed text-slate-700">
                                {note.remarks}
                              </p>
                              <div className="mt-2 flex items-center justify-between gap-3 text-[9px] font-bold text-slate-500">
                                <span>{formatDateTime(note.date)}</span>
                                <span>
                                  Updated by {displayText(note.updatedBy?.name)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pending Work
                </h3>

                <div className="mt-4 space-y-2">
                  {WORKFLOW_STAGES.filter(
                    (stage) => !selectedProgress.completedStageIds.includes(stage.id),
                  ).length === 0 ? (
                    <p className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs font-bold text-emerald-700">
                      All project stages are completed.
                    </p>
                  ) : (
                    WORKFLOW_STAGES.filter(
                      (stage) => !selectedProgress.completedStageIds.includes(stage.id),
                    ).map((stage) => (
                      <div
                        key={stage.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-600"
                      >
                        {stage.label}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {selectedProject.notes && (
                <div className="rounded-[20px] border border-amber-100 bg-amber-50 p-5 text-amber-900">
                  <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    <AlertCircle size={14} />
                    Manager Instructions
                  </h4>
                  <p className="mt-2.5 text-xs font-semibold leading-relaxed text-amber-900">
                    {selectedProject.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                label: "Assigned Projects",
                value: kpis.assigned,
                helper: "Projects in queue",
                icon: Briefcase,
                color: "text-slate-500",
              },
              {
                label: "Active Projects",
                value: kpis.active,
                helper: "Undergoing execution",
                icon: Wrench,
                color: "text-[#1d6fa4]",
              },
              {
                label: "Due Today",
                value: kpis.dueToday,
                helper: "Targets expiring today",
                icon: Calendar,
                color: "text-amber-600",
              },
              {
                label: "Delayed Projects",
                value: kpis.delayed,
                helper: "Critical milestones missed",
                icon: Clock,
                color: "text-rose-600",
              },
              {
                label: "Completed",
                value: kpis.completed,
                helper: "Successful site deliveries",
                icon: CheckCircle2,
                color: "text-emerald-600",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {item.label}
                    </span>
                    <span className={`rounded-lg bg-slate-50 p-1.5 ${item.color}`}>
                      <Icon size={14} />
                    </span>
                  </div>
                  <div className="mt-3">
                    <span
                      className={`block text-2xl font-extrabold leading-none ${item.color}`}
                    >
                      {item.value}
                    </span>
                    <span className="mt-2 block text-[9px] font-bold text-slate-500">
                      {item.helper}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="flex flex-col gap-4 rounded-[20px] border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-bold">
                {(["ALL", "ACTIVE", "COMPLETED", "DELAYED"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusTab(tab)}
                    className={`cursor-pointer rounded-lg border-none px-3 py-1.5 transition ${
                      statusTab === tab
                        ? "bg-[#1d6fa4] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {tab === "ALL" ? "All Projects" : tab}
                  </button>
                ))}
              </div>

              <div className="grid w-full grid-cols-3 gap-3 md:w-auto">
                <select
                  value={cityFilter}
                  onChange={(event) => setCityFilter(event.target.value)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="all">All Cities</option>
                  {cityOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>

                <select
                  value={capacityFilter}
                  onChange={(event) => setCapacityFilter(event.target.value)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="all">All Sizes</option>
                  <option value="under-5">Under 5 kW</option>
                  <option value="5-10">5 kW - 10 kW</option>
                  <option value="above-10">Above 10 kW</option>
                </select>

                <select
                  value={dueDateFilter}
                  onChange={(event) => setDueDateFilter(event.target.value)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="all">Any Due Date</option>
                  <option value="overdue">Overdue Projects</option>
                  <option value="week">Due within 7 Days</option>
                </select>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredGridProjects.length === 0 ? (
              <div className="col-span-full rounded-[20px] border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-500">
                No projects found for the selected filters.
              </div>
            ) : (
              filteredGridProjects.map((project) => {
                const progress = projectProgressMap[project.id] ?? emptyProgress;
                const percent = progress.completionPercent;
                const delayed = isProjectDelayed(project);

                return (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="uppercase text-[#1d6fa4]">
                          {project.projectCode}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${
                            project.status === "COMPLETED"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : project.status === "ON_HOLD" || delayed
                                ? "border-rose-200 bg-rose-50 text-rose-600"
                                : "border-blue-200 bg-blue-50 text-blue-700"
                          }`}
                        >
                          {project.status === "COMPLETED"
                            ? "Completed"
                            : project.status === "ON_HOLD"
                              ? "On Hold"
                              : delayed
                                ? "Delayed"
                                : "Active"}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-slate-950">
                        {project.projectName}
                      </h3>

                      <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <User size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{project.customer.name}</span>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <MapPin size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">
                          {displayText(project.customer.city?.name)}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs">
                        <div>
                          <span className="block text-[9px] font-bold uppercase text-slate-500">
                            Size
                          </span>
                          <span className="font-extrabold text-slate-800">
                            {project.systemKw} kW
                          </span>
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold uppercase text-slate-500">
                            Target Date
                          </span>
                          <span className="text-[10px] font-bold text-slate-800">
                            {formatShortDate(project.expectedCompletionDate)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                          <span>
                            {progress.completedStages}/{progress.totalStages} tasks done
                          </span>
                          <span className="text-[#1d6fa4]">{percent}%</span>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-[#1d6fa4] transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>

                        <span className="block text-[10px] font-bold text-slate-500">
                          {percent}% completed
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white py-1.5 text-center text-[10px] font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        Open Project
                      </button>

                      <button
                        type="button"
                        onClick={() => openProgressModal(project)}
                        className="flex-1 cursor-pointer rounded-lg border-none bg-[#1d6fa4] py-1.5 text-center text-[10px] font-bold text-white transition hover:bg-[#15537c]"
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

      {isUpdateModalOpen && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[20px] border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-sm font-bold text-slate-950">
                {modalMode === "ADD_NOTE" ? "Add Stage Note" : "Update Project Progress"}
              </h3>

              <button
                type="button"
                onClick={closeUpdateModal}
                className="cursor-pointer border-none bg-transparent text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleUpdateProgressSubmit}
              className="mt-4 space-y-4 text-xs text-slate-900"
            >
              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  {modalMode === "ADD_NOTE"
                    ? "Selected Stage *"
                    : "Pending Installation Stage *"}
                </label>

                <select
                  value={modalStageId}
                  disabled={modalMode === "ADD_NOTE"}
                  onChange={(event) => {
                    const nextStage = event.target.value as WorkflowStageId;

                    setModalStageId(nextStage);

                    if (nextStage === "COMPLETED") {
                      setModalStatus("COMPLETED");
                    }
                  }}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                >
                  {modalStageOptions.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </div>

              {modalMode === "COMPLETE_STAGE" && (
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Project Status *
                  </label>

                  <select
                    value={modalStatus}
                    onChange={(event) =>
                      setModalStatus(event.target.value as EditableProjectStatus)
                    }
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  {modalMode === "ADD_NOTE"
                    ? "Additional Note *"
                    : "Remarks / Progress Log *"}
                </label>

                <textarea
                  required
                  rows={3}
                  value={modalRemarks}
                  onChange={(event) => setModalRemarks(event.target.value)}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeUpdateModal}
                  disabled={isSaving}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving || modalStageOptions.length === 0}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-5 py-2 font-bold text-white shadow-sm transition hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving && <Loader2 size={13} className="animate-spin" />}
                  {modalMode === "ADD_NOTE" ? "Save Note" : "Save Progress"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
