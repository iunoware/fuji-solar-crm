// src\app\(client)\(crm)\my-projects\page.tsx

/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  Suspense,
} from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  PencilLine,
  PlusCircle,
  ShieldAlert,
  Trash2,
  User,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import CompletionReportForm, {
  makeInitialReport,
  CompletionReportValues,
} from "@/components/CompletionReportForm";

type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
type EditableProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED";
type ProgressMode = "COMPLETE_STAGE" | "ADD_NOTE";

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

export type WorkflowStageId =
  | "SITE_VISIT"
  | "SURVEY"
  | "MATERIAL"
  | "PANEL_VERIFICATION"
  | "CIVIL_WORK"
  | "FRAME"
  | "PANEL"
  | "INVERTER"
  | "EARTHING"
  | "LIGHTNING_ARRESTER"
  | "WIRING"
  | "TESTING"
  | "NET_METER"
  | "GOOGLE_REVIEW"
  | "COMPLETED";

export const WORKFLOW_STAGES: Array<{
  id: WorkflowStageId;
  label: string;
}> = [
  { id: "SITE_VISIT", label: "Site Visit Completed" },
  { id: "SURVEY", label: "Survey Completed" },
  { id: "MATERIAL", label: "Material Received" },
  { id: "PANEL_VERIFICATION", label: "Panel Number Verification" },
  { id: "CIVIL_WORK", label: "Civil Work" },
  { id: "FRAME", label: "Frame Installation" },
  { id: "PANEL", label: "Panel Installation" },
  { id: "INVERTER", label: "Inverter Installation" },
  { id: "EARTHING", label: "Earthing" },
  { id: "LIGHTNING_ARRESTER", label: "Lightning Arrester" },
  { id: "WIRING", label: "Wiring Completed" },
  { id: "TESTING", label: "Testing Completed" },
  { id: "NET_METER", label: "Net Meter Applied" },
  { id: "GOOGLE_REVIEW", label: "Google Review" },
  { id: "COMPLETED", label: "Project Completed" },
];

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

interface ProjectSerial {
  id: string;
  serialNumber: string;
  isVerified: boolean;
  correctedSerialNumber: string | null;
  correctedAt: string | null;
  correctedByName: string | null;
  materialName: string;
  issueNumber: string;
}

interface ProjectProgress {
  completedStageIds: WorkflowStageId[];
  stages: Array<{
    id: WorkflowStageId;
    label: string;
    completed: boolean;
  }>;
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
  invoiceNumber: string | null;
  hasCompletionReport: boolean;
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

interface StagePhoto {
  id: string;
  stageId: WorkflowStageId;
  fileName: string;
  url: string;
  createdAt: string;
  uploadedByName: string;
  canDelete: boolean;
}

interface NewPhoto {
  file: File;
  preview: string;
}

const emptyProgress: ProjectProgress = {
  completedStageIds: [],
  completionPercent: 0,
  completedStages: 0,
  totalStages: WORKFLOW_STAGES.length,
  timeline: [],
  stages: [],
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

// function getDefaultModalStage(progress: ProjectProgress): WorkflowStageId | null {
//   return (
//     WORKFLOW_STAGES.find((stage) => !progress.completedStageIds.includes(stage.id))?.id ??
//     null
//   );
// }

function getDefaultModalStage(
  progress: ProjectProgress,
): WorkflowStageId | null {
  return progress.stages.find((stage) => !stage.completed)?.id ?? null;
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

      if (
        new Date(item.date).getTime() >
        new Date(existingGroup.latestDate).getTime()
      ) {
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
      new Date(second.latestDate).getTime() -
      new Date(first.latestDate).getTime(),
  );
}

function isProjectDelayedAt(project: ProjectItem, referenceTime: number) {
  if (project.status === "COMPLETED" || !project.expectedCompletionDate) {
    return false;
  }

  const dueDate = new Date(project.expectedCompletionDate).getTime();

  return dueDate < referenceTime;
}

type TaskTab = "ASSESSMENTS" | "PROJECTS";

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Loader2 className="animate-spin text-[#1d6fa4]" size={28} />
    </div>
  );
}

export default function MyProjectsWrapper() {
  // useSearchParams (used for the ?customerId= deep link) needs a Suspense boundary
  return (
    <Suspense fallback={<PageLoader />}>
      <MyTasksPage />
    </Suspense>
  );
}

function MyTasksPage() {
  const searchParams = useSearchParams();
  const hasDeepLink = Boolean(searchParams.get("customerId"));

  // null = that section has not finished loading yet
  const [assessmentCount, setAssessmentCount] = useState<number | null>(null);
  const [projectCount, setProjectCount] = useState<number | null>(null);
  const [chosenTab, setChosenTab] = useState<TaskTab | null>(
    hasDeepLink ? "ASSESSMENTS" : null,
  );

  const [assessmentActiveCount, setAssessmentActiveCount] = useState(0);
  const [projectActiveCount, setProjectActiveCount] = useState(0);

  const isReady = assessmentCount !== null && projectCount !== null;
  const hasAssessments = (assessmentCount ?? 0) > 0;
  const hasProjects = (projectCount ?? 0) > 0;

  // The user's pick wins, but only if that tab actually has something in it
  const activeTab: TaskTab | null =
    chosenTab === "ASSESSMENTS" && hasAssessments
      ? "ASSESSMENTS"
      : chosenTab === "PROJECTS" && hasProjects
        ? "PROJECTS"
        : hasAssessments
          ? "ASSESSMENTS"
          : hasProjects
            ? "PROJECTS"
            : null;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 pb-24 text-gray-800 md:pt-6 pt-16">
      <header className="mb-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-950">
          My Work
        </h1>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          Site assessments and installation projects assigned to you
        </p>
      </header>

      {/* Tabs only appear when the user has BOTH kinds of work */}
      {/* {hasAssessments && hasProjects && (
      )} */}
      <div className="mb-6 flex flex-wrap items-center gap-6 border-b border-slate-200">
        {(
          [
            {
              id: "ASSESSMENTS",
              label: "Site Assessments",
              // count: assessmentCount,
              count: assessmentActiveCount,
            },
            {
              id: "PROJECTS",
              label: "Installation Projects",
              // count: projectCount,
              count: projectActiveCount,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setChosenTab(tab.id)}
            className={`-mb-px flex cursor-pointer items-center gap-2 border-b-2 bg-transparent pb-3 pt-1 text-sm font-bold transition ${
              activeTab === tab.id
                ? "border-[#1d6fa4] text-[#1d6fa4]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                activeTab === tab.id
                  ? "bg-[#1d6fa4]/10 text-[#1d6fa4]"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {!isReady && <PageLoader />}

      {isReady && !activeTab && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
          <Briefcase size={40} className="mb-3 text-slate-300" />
          <p className="text-sm font-bold text-slate-500">
            Nothing assigned to you yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            Site assessments and installation projects will show up here once
            they are assigned to you.
          </p>
        </div>
      )}

      {/* Both sections stay MOUNTED so each one can load its data and report its count.
          The inactive one is just hidden. */}
      <div className={activeTab === "ASSESSMENTS" ? "" : "hidden"}>
        <SiteAssessorProjectsPage
          onCountChange={setAssessmentCount}
          onActiveCountChange={setAssessmentActiveCount}
        />
      </div>

      <div className={activeTab === "PROJECTS" ? "" : "hidden"}>
        <SiteEngineerProjectsPage
          onCountChange={setProjectCount}
          onActiveCountChange={setProjectActiveCount}
        />
      </div>
    </div>
  );
}

function ReadOnlyAssessmentField({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
        {label}
      </label>

      <input
        type="text"
        value={
          value !== null && value !== undefined && String(value).trim() !== ""
            ? String(value)
            : "—"
        }
        readOnly
        className="px-3 py-2 border border-slate-200 rounded-lg text-xs bg-gray-50 text-gray-500 cursor-not-allowed font-medium"
      />
    </div>
  );
}

function SiteAssessorProjectsPage({
  onCountChange,
  onActiveCountChange,
}: {
  onCountChange: (count: number) => void;
  onActiveCountChange: (count: number) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const customerIdParam = searchParams.get("customerId");

  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isViewAssessmentModalOpen, setIsViewAssessmentModalOpen] =
    useState(false);

  const [statusTab, setStatusTab] = useState<"CURRENT" | "COMPLETED">(
    "CURRENT",
  );

  // Unified Site Assessment form fields including capacity and transitionNote
  const [siteAssessmentForm, setSiteAssessmentForm] = useState({
    buildingOwnerName: "",
    area: "",
    entranceFacing: "",
    numberOfFloors: "",
    mainBoxLocation: "",
    inverterPlacement: "",
    roofAreaSqFt: "",
    shadowIssue: "No",
    structureRequirement: "Normal (3'-5')",
    structureDirection: "",
    earthPitSpace: "Suitable",
    panelUploadingFeasibility: "OK",
    recommendedSystemCapacity: "1 kW",
    customSystemCapacity: "",
    customerInstructions: "",
    transitionNote: "",
  });

  const filteredProjects = useMemo(() => {
    if (statusTab === "COMPLETED") {
      return projects.filter(
        (project) => project.currentStage === "SITE_VISIT_COMPLETED",
      );
    }

    return projects.filter(
      (project) => project.currentStage === "SITE_VISIT_SCHEDULED",
    );
  }, [projects, statusTab]);

  const currentProjectsCount = useMemo(() => {
    return projects.filter(
      (project) => project.currentStage === "SITE_VISIT_SCHEDULED",
    ).length;
  }, [projects]);

  const completedProjectsCount = useMemo(() => {
    return projects.filter(
      (project) => project.currentStage === "SITE_VISIT_COMPLETED",
    ).length;
  }, [projects]);

  const kpis = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentDate = now.getDate();

    let assignedToday = 0;
    let completedThisMonth = 0;

    for (const project of projects) {
      if (
        project.currentStage === "SITE_VISIT_SCHEDULED" &&
        project.assignedDate
      ) {
        const d = new Date(project.assignedDate);
        if (
          !isNaN(d.getTime()) &&
          d.getFullYear() === currentYear &&
          d.getMonth() === currentMonth &&
          d.getDate() === currentDate
        ) {
          assignedToday++;
        }
      }

      if (
        project.currentStage === "SITE_VISIT_COMPLETED" &&
        project.completedAt
      ) {
        const d = new Date(project.completedAt);
        if (
          !isNaN(d.getTime()) &&
          d.getFullYear() === currentYear &&
          d.getMonth() === currentMonth
        ) {
          completedThisMonth++;
        }
      }
    }

    return {
      assigned: projects.length,
      pending: currentProjectsCount,
      assignedToday,
      completed: completedProjectsCount,
      completedThisMonth,
    };
  }, [projects, currentProjectsCount, completedProjectsCount]);

  const handleInputChange = (field: string, val: string) => {
    setSiteAssessmentForm((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const fetchProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await axios.get("/api/assessor/projects");
      const fetchedProjects = res.data.projects || [];
      setProjects(fetchedProjects);

      // Deep link support
      if (customerIdParam) {
        const found = fetchedProjects.find(
          (p: any) => p.id === customerIdParam,
        );
        // if (found) {
        if (found && found.currentStage === "SITE_VISIT_SCHEDULED") {
          setSelectedProject(found);
          setSiteAssessmentForm({
            buildingOwnerName: found.name || "",
            area: "",
            entranceFacing: "",
            numberOfFloors: "",
            mainBoxLocation: "",
            inverterPlacement: "",
            roofAreaSqFt: "",
            shadowIssue: "No",
            structureRequirement: "Normal (3'-5')",
            structureDirection: "",
            earthPitSpace: "Suitable",
            panelUploadingFeasibility: "OK",
            recommendedSystemCapacity: "1 kW",
            customSystemCapacity: "",
            customerInstructions: "",
            transitionNote: "",
          });
          setIsAssessmentModalOpen(true);
        }
      }
    } catch (err) {
      console.error("Error loading assessor projects:", err);
      toast.error("Failed to load assigned projects");
    } finally {
      setIsLoading(false);
    }
  }, [customerIdParam]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (!isLoading) onCountChange(projects.length);
  }, [isLoading, projects.length, onCountChange]);

  useEffect(() => {
    if (!isLoading) onActiveCountChange(currentProjectsCount);
  }, [isLoading, currentProjectsCount, onActiveCountChange]);

  const handleOpenAssessment = (project: any) => {
    setSelectedProject(project);
    setSiteAssessmentForm({
      buildingOwnerName: project.name || "",
      area: "",
      entranceFacing: "",
      numberOfFloors: "",
      mainBoxLocation: "",
      inverterPlacement: "",
      roofAreaSqFt: "",
      shadowIssue: "No",
      structureRequirement: "Normal (3'-5')",
      structureDirection: "",
      earthPitSpace: "Suitable",
      panelUploadingFeasibility: "OK",
      recommendedSystemCapacity: "1 kW",
      customSystemCapacity: "",
      customerInstructions: "",
      transitionNote: "",
    });
    setIsAssessmentModalOpen(true);
  };

  const handleViewAssessment = (project: any) => {
    const assessment = project.latestAssessment;

    if (!assessment) {
      toast.error("Site assessment data was not found");
      return;
    }

    setSelectedProject(project);

    setSiteAssessmentForm({
      buildingOwnerName: assessment.buildingOwnerName || "",
      area: assessment.area || "",
      entranceFacing: assessment.entranceFacing || "",
      numberOfFloors:
        assessment.numberOfFloors !== null &&
        assessment.numberOfFloors !== undefined
          ? String(assessment.numberOfFloors)
          : "",
      mainBoxLocation: assessment.mainBoxLocation || "",
      inverterPlacement: assessment.inverterPlacement || "",
      roofAreaSqFt:
        assessment.roofAreaSqFt !== null &&
        assessment.roofAreaSqFt !== undefined
          ? String(assessment.roofAreaSqFt)
          : "",
      shadowIssue: assessment.shadowIssue || "",
      structureRequirement: assessment.structureRequirement || "",
      structureDirection: assessment.structureDirection || "",
      earthPitSpace: assessment.earthPitSpace || "",
      panelUploadingFeasibility: assessment.panelUploadingFeasibility || "",
      recommendedSystemCapacity: assessment.recommendedSystemCapacity || "",
      customSystemCapacity: "",
      customerInstructions: assessment.customerInstructions || "",
      transitionNote: assessment.transitionNote || "",
    });

    setIsViewAssessmentModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAssessmentModalOpen(false);
    setSelectedProject(null);
    const params = new URLSearchParams(window.location.search);
    params.delete("customerId");
    router.replace(`/my-projects?${params.toString()}`);
  };

  const handleCloseViewAssessment = () => {
    setIsViewAssessmentModalOpen(false);
    setSelectedProject(null);
  };

  const handleSubmitAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    const f = siteAssessmentForm;
    if (!f.buildingOwnerName.trim()) {
      toast.error("Building Owner Name is required.");
      return;
    }
    if (!f.area.trim()) {
      toast.error("Situated At (Area) is required.");
      return;
    }
    if (!f.entranceFacing.trim()) {
      toast.error("Entrance Facing is required.");
      return;
    }
    if (!f.numberOfFloors.trim() || isNaN(Number(f.numberOfFloors))) {
      toast.error("Number of Floors must be a valid number.");
      return;
    }
    if (!f.mainBoxLocation.trim()) {
      toast.error("Main Box Location is required.");
      return;
    }
    if (!f.inverterPlacement.trim()) {
      toast.error("Inverter Box Placement is required.");
      return;
    }
    if (!f.roofAreaSqFt.trim() || isNaN(Number(f.roofAreaSqFt))) {
      toast.error("Roof Top Area must be a valid number.");
      return;
    }
    if (!f.structureDirection.trim()) {
      toast.error("Structure Direction is required.");
      return;
    }
    if (
      f.recommendedSystemCapacity === "Custom" &&
      !f.customSystemCapacity.trim()
    ) {
      toast.error("Please enter the custom system capacity.");
      return;
    }
    if (f.transitionNote.trim().length < 10) {
      toast.error("Transition note must be at least 10 characters long.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        customerId: selectedProject.id,
        currentStage: "SITE_VISIT_COMPLETED",
        note: f.transitionNote.trim(),
        siteAssessmentData: {
          buildingOwnerName: f.buildingOwnerName.trim(),
          area: f.area.trim(),
          entranceFacing: f.entranceFacing.trim(),
          numberOfFloors: f.numberOfFloors.trim(),
          mainBoxLocation: f.mainBoxLocation.trim(),
          inverterPlacement: f.inverterPlacement.trim(),
          roofAreaSqFt: f.roofAreaSqFt.trim(),
          shadowIssue: f.shadowIssue,
          structureRequirement: f.structureRequirement,
          structureDirection: f.structureDirection.trim(),
          earthPitSpace: f.earthPitSpace,
          panelUploadingFeasibility: f.panelUploadingFeasibility,
          recommendedSystemCapacity: f.recommendedSystemCapacity,
          customSystemCapacity: f.customSystemCapacity.trim(),
          customerInstructions: f.customerInstructions.trim(),
        },
      };

      const res = await axios.patch("/api/pipeline", payload);
      if (res.status === 200) {
        toast.success("Site assessment submitted successfully!");
        handleCloseModal();
        fetchProjects();
      }
    } catch (err: any) {
      console.error("Error submitting assessment:", err);
      toast.error(err.response?.data?.error || "Failed to submit assessment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";

    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading && projects.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-[#1d6fa4]" size={28} />
      </div>
    );
  }

  return (
    <div className="relative text-gray-800 animate-in fade-in duration-200 ">
      {/* KPI CARDS */}
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Assigned Visits",
            value: kpis.assigned,
            helper: "Total site visits assigned",
            icon: Briefcase,
            color: "text-slate-500",
          },
          {
            label: "Pending Visits",
            value: kpis.pending,
            helper: "Awaiting your assessment",
            icon: Clock,
            color: "text-amber-600",
          },
          {
            label: "Assigned Today",
            value: kpis.assignedToday,
            helper: "New visits received today",
            icon: Calendar,
            color: "text-[#1d6fa4]",
          },
          {
            label: "Completed",
            value: kpis.completed,
            helper: `${kpis.completedThisMonth} this month`,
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
                  className={`block text-2xl font-bold leading-none ${item.color}`}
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

      {/* FILTER TABS & REFRESH */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setStatusTab("CURRENT")}
            className={`cursor-pointer rounded-lg border-none px-4 py-2 text-xs font-bold transition ${
              statusTab === "CURRENT"
                ? "bg-[#1d6fa4] text-white shadow-sm"
                : "bg-transparent text-slate-600 hover:bg-slate-50"
            }`}
          >
            Current ({currentProjectsCount})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("COMPLETED")}
            className={`cursor-pointer rounded-lg border-none px-4 py-2 text-xs font-bold transition ${
              statusTab === "COMPLETED"
                ? "bg-[#1d6fa4] text-white shadow-sm"
                : "bg-transparent text-slate-600 hover:bg-slate-50"
            }`}
          >
            Completed ({completedProjectsCount})
          </button>
        </div>

        <button
          type="button"
          onClick={fetchProjects}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          Refresh Projects
        </button>
      </div>

      {/* {projects.length === 0 ? ( */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-12 text-center flex flex-col items-center justify-center">
          <Briefcase size={40} className="text-slate-350 mb-3" />
          {/* <p className="text-sm font-bold text-slate-500">
            No projects currently assigned
          </p> */}
          <p className="text-sm font-bold text-slate-500">
            {statusTab === "COMPLETED"
              ? "No completed site assessments"
              : "No current site assessments"}
          </p>
          {/* <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Once a client moves to SITE_VISIT_SCHEDULED and you are assigned as the
            assessor, it will appear here.
          </p> */}
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            {statusTab === "COMPLETED"
              ? "Completed site assessments will appear here."
              : "Once a customer is assigned for a site visit, it will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* {projects.map((project) => ( */}
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 tracking-tight">
                      {project.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Phone:{" "}
                      <span className="text-slate-500 font-bold">
                        {project.phone}
                      </span>
                    </p>
                  </div>
                  {/* <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                    Scheduled
                  </span> */}
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      project.currentStage === "SITE_VISIT_COMPLETED"
                        ? "text-emerald-700 bg-emerald-50"
                        : "text-amber-600 bg-amber-50"
                    }`}
                  >
                    {project.currentStage === "SITE_VISIT_COMPLETED"
                      ? "Completed"
                      : "Scheduled"}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs border-t border-slate-50 pt-4 text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">
                      City
                    </span>
                    <span className="font-semibold text-slate-800">
                      {project.city}
                    </span>
                  </div>

                  {project.address && (
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-slate-400 font-bold uppercase text-[9px] shrink-0 mt-0.5">
                        Address
                      </span>
                      <span className="font-semibold text-slate-800 text-right line-clamp-2">
                        {project.address}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">
                      System Capacity
                    </span>
                    <span className="font-semibold text-slate-800">
                      {project.systemCapacity
                        ? `${project.systemCapacity} kW`
                        : "—"}
                    </span>
                  </div>

                  {/* <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">
                      Assigned Date
                    </span>
                    <span className="font-semibold text-slate-800">
                      {formatDate(project.assignedDate)}
                    </span>
                  </div> */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">
                      {project.currentStage === "SITE_VISIT_COMPLETED"
                        ? "Completed Date"
                        : "Assigned Date"}
                    </span>

                    <span className="font-semibold text-slate-800">
                      {formatDate(
                        project.currentStage === "SITE_VISIT_COMPLETED"
                          ? project.completedAt
                          : project.assignedDate,
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">
                      Sales Representative
                    </span>
                    <span className="font-semibold text-slate-800">
                      {project.salesRep}
                    </span>
                  </div>
                </div>
              </div>

              {project.currentStage === "SITE_VISIT_COMPLETED" ? (
                <button
                  type="button"
                  onClick={() => handleViewAssessment(project)}
                  className="w-full mt-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border border-emerald-100 text-xs font-bold rounded-xl cursor-pointer transition-all"
                >
                  View Completed Assessment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOpenAssessment(project)}
                  className="w-full mt-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer text-center"
                >
                  Open Site Assessment
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ASSESSMENT MODAL */}
      {isAssessmentModalOpen && selectedProject && (
        <div className="fixed inset-0 z-9999 flex items-start md:items-center justify-center overflow-y-auto p-3 md:p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
          <form
            onSubmit={handleSubmitAssessment}
            className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]"
          >
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#1d6fa4]">
                  Site Audit Checklist
                </span>
                <h3 className="text-sm font-bold text-slate-800 m-0 mt-0.5">
                  Site Assessment: {selectedProject.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-slate-100 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[70vh]">
              {/* SECTION 1: Customer Information */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  1. Customer Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Building Owner Name{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={siteAssessmentForm.buildingOwnerName}
                      onChange={(e) =>
                        handleInputChange("buildingOwnerName", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Situated At (Area/Locality){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={siteAssessmentForm.area}
                      placeholder="e.g. Indiranagar Sector 2"
                      onChange={(e) =>
                        handleInputChange("area", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: Building Information */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  2. Building Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Entrance Facing <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. East Facing"
                      value={siteAssessmentForm.entranceFacing}
                      onChange={(e) =>
                        handleInputChange("entranceFacing", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Number of Floors <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2"
                      value={siteAssessmentForm.numberOfFloors}
                      onChange={(e) =>
                        handleInputChange("numberOfFloors", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Roof Assessment */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  3. Roof TOP Assessment
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Roof Top Area Suitable for Solar (Sq. Ft.){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1200"
                      value={siteAssessmentForm.roofAreaSqFt}
                      onChange={(e) =>
                        handleInputChange("roofAreaSqFt", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Shadow Issue <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={siteAssessmentForm.shadowIssue}
                      onChange={(e) =>
                        handleInputChange("shadowIssue", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white cursor-pointer font-medium"
                    >
                      <option value="No">No (Shadow Free)</option>
                      <option value="Yes (Partial)">Yes (Partial)</option>
                      <option value="Yes (Major)">Yes (Major)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Structure Height Requirement{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={siteAssessmentForm.structureRequirement}
                      onChange={(e) =>
                        handleInputChange(
                          "structureRequirement",
                          e.target.value,
                        )
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white cursor-pointer font-medium"
                    >
                      <option value="Normal (3'-5')">
                        Normal (3&apos;-5&apos;)
                      </option>
                      <option value="Elevated (above 6')">
                        Elevated (above 6&apos;)
                      </option>
                      <option value="Ground Mount">Ground Mount</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Structure Orientation Direction{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. True South"
                      value={siteAssessmentForm.structureDirection}
                      onChange={(e) =>
                        handleInputChange("structureDirection", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: Electrical & Feasibility */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  4. Electrical & Feasibility
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Main Box Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ground Floor parking area"
                      value={siteAssessmentForm.mainBoxLocation}
                      onChange={(e) =>
                        handleInputChange("mainBoxLocation", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Inverter Box Placement Location{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Staircase Headroom"
                      value={siteAssessmentForm.inverterPlacement}
                      onChange={(e) =>
                        handleInputChange("inverterPlacement", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Earth Pit Space <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={siteAssessmentForm.earthPitSpace}
                      onChange={(e) =>
                        handleInputChange("earthPitSpace", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white cursor-pointer font-medium"
                    >
                      <option value="Suitable">Suitable</option>
                      <option value="Difficult">Difficult</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Panel Uploading Space Feasibility{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={siteAssessmentForm.panelUploadingFeasibility}
                      onChange={(e) =>
                        handleInputChange(
                          "panelUploadingFeasibility",
                          e.target.value,
                        )
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white cursor-pointer font-medium"
                    >
                      <option value="OK">OK</option>
                      <option value="Difficult">Difficult</option>
                      <option value="Not Possible">Not Possible</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 5: Recommendations */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  5. Technical Recommendations
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Recommended System Capacity{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={siteAssessmentForm.recommendedSystemCapacity}
                      onChange={(e) =>
                        handleInputChange(
                          "recommendedSystemCapacity",
                          e.target.value,
                        )
                      }
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white cursor-pointer font-medium"
                    >
                      <option value="1 kW">1 kW</option>
                      <option value="2 kW">2 kW</option>
                      <option value="3 kW">3 kW</option>
                      <option value="5 kW">5 kW</option>
                      <option value="7 kW">7 kW</option>
                      <option value="10 kW">10 kW</option>
                      <option value="15 kW">15 kW</option>
                      <option value="20 kW">20 kW</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                  {siteAssessmentForm.recommendedSystemCapacity ===
                    "Custom" && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Enter Custom Capacity{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 25 kW"
                        required
                        value={siteAssessmentForm.customSystemCapacity}
                        onChange={(e) =>
                          handleInputChange(
                            "customSystemCapacity",
                            e.target.value,
                          )
                        }
                        className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 6: Notes & Instructions */}
              <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4">
                <h4 className="text-[10px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                  6. Extra Instructions & Comments
                </h4>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Customer Instructions / Particular Notes
                  </label>
                  <textarea
                    value={siteAssessmentForm.customerInstructions}
                    rows={2}
                    onChange={(e) =>
                      handleInputChange("customerInstructions", e.target.value)
                    }
                    placeholder="e.g. Client requested structure to be elevated, shadow free from water tank"
                    className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                  />
                </div>
              </div>

              {/* SECTION 7: Transition Note */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Transition Comment (Note){" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={siteAssessmentForm.transitionNote}
                  required
                  rows={3}
                  onChange={(e) =>
                    handleInputChange("transitionNote", e.target.value)
                  }
                  placeholder="Summarize the audit outcome (minimum 10 characters)..."
                  className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] transition-all bg-white font-medium"
                />
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                  <span>Note required to complete transition</span>
                  <span
                    className={
                      siteAssessmentForm.transitionNote.trim().length >= 10
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }
                  >
                    {siteAssessmentForm.transitionNote.trim().length} / 10
                    characters
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl font-bold text-xs bg-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  siteAssessmentForm.transitionNote.trim().length < 10
                }
                className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs border-none cursor-pointer shadow-xs transition-all flex items-center gap-1.5"
              >
                {isSubmitting ? "Submitting..." : "Submit Site Assessment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW COMPLETED ASSESSMENT MODAL */}
      {isViewAssessmentModalOpen &&
        selectedProject &&
        selectedProject.latestAssessment && (
          <div className="fixed inset-0 z-9999 flex items-start md:items-center justify-center overflow-y-auto p-3 md:p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
            <div className="w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] md:max-h-[calc(100vh-2rem)] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]">
              <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 m-0">
                  View Site Assessment Checklist
                </h3>

                <button
                  type="button"
                  onClick={handleCloseViewAssessment}
                  className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs font-semibold flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <span>
                    Site Assessor:{" "}
                    <span className="font-bold text-slate-800">
                      {selectedProject.latestAssessment.assessedBy?.name ||
                        selectedProject.siteAssessorName ||
                        "—"}
                    </span>
                  </span>

                  <span>
                    Completed At:{" "}
                    <span className="font-bold text-slate-800">
                      {selectedProject.latestAssessment.completedAt
                        ? new Date(
                            selectedProject.latestAssessment.completedAt,
                          ).toLocaleString("en-IN")
                        : "—"}
                    </span>
                  </span>
                </div>

                <fieldset
                  disabled
                  className="border-none p-0 m-0 flex flex-col gap-6"
                >
                  {/* CUSTOMER INFORMATION */}
                  <div className="flex flex-col gap-3.5 border-b border-gray-100 pb-4">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Customer Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ReadOnlyAssessmentField
                        label="Building Owner Name"
                        value={siteAssessmentForm.buildingOwnerName}
                      />

                      <ReadOnlyAssessmentField
                        label="Situated At (Area)"
                        value={siteAssessmentForm.area}
                      />
                    </div>
                  </div>

                  {/* BUILDING INFORMATION */}
                  <div className="flex flex-col gap-3.5 border-b border-gray-100 pb-4">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Building Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ReadOnlyAssessmentField
                        label="Entrance Facing"
                        value={siteAssessmentForm.entranceFacing}
                      />

                      <ReadOnlyAssessmentField
                        label="Number of Floors"
                        value={siteAssessmentForm.numberOfFloors}
                      />
                    </div>
                  </div>

                  {/* ROOF ASSESSMENT */}
                  <div className="flex flex-col gap-3.5 border-b border-gray-100 pb-4">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Roof Assessment
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ReadOnlyAssessmentField
                        label="Roof Top Area Suitable for Solar (Sq. Ft.)"
                        value={siteAssessmentForm.roofAreaSqFt}
                      />

                      <ReadOnlyAssessmentField
                        label="Shadow Issue"
                        value={siteAssessmentForm.shadowIssue}
                      />

                      <ReadOnlyAssessmentField
                        label="Structure Requirement"
                        value={siteAssessmentForm.structureRequirement}
                      />

                      <ReadOnlyAssessmentField
                        label="Structure Direction"
                        value={siteAssessmentForm.structureDirection}
                      />
                    </div>
                  </div>

                  {/* ELECTRICAL INFORMATION */}
                  <div className="flex flex-col gap-3.5 border-b border-gray-100 pb-4">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Electrical & Feasibility Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ReadOnlyAssessmentField
                        label="Main Box Location"
                        value={siteAssessmentForm.mainBoxLocation}
                      />

                      <ReadOnlyAssessmentField
                        label="Inverter / AC-DC Box Placement"
                        value={siteAssessmentForm.inverterPlacement}
                      />

                      <ReadOnlyAssessmentField
                        label="Earth Pit Space"
                        value={siteAssessmentForm.earthPitSpace}
                      />

                      <ReadOnlyAssessmentField
                        label="Panel Uploading Space Feasibility"
                        value={siteAssessmentForm.panelUploadingFeasibility}
                      />
                    </div>
                  </div>

                  {/* RECOMMENDATIONS */}
                  <div className="flex flex-col gap-3.5 border-b border-gray-100 pb-4">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Recommendations
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ReadOnlyAssessmentField
                        label="Recommended System Capacity"
                        value={siteAssessmentForm.recommendedSystemCapacity}
                      />
                    </div>
                  </div>

                  {/* CUSTOMER INSTRUCTIONS */}
                  <div className="flex flex-col gap-3.5">
                    <h4 className="text-[11px] font-bold text-[#1d6fa4] uppercase tracking-wider m-0">
                      Notes & Comments
                    </h4>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Any Other Instructions / Customer Requests
                      </label>

                      <textarea
                        value={siteAssessmentForm.customerInstructions || "—"}
                        readOnly
                        rows={2}
                        className="px-3 py-2 border border-slate-200 rounded-lg text-xs bg-gray-50 text-gray-500 cursor-not-allowed font-medium"
                      />
                    </div>
                  </div>
                </fieldset>

                {/* TRANSITION NOTE */}
                <div className="flex flex-col gap-1.5 mt-1 border-t border-gray-100 pt-4">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Transition Comment (Note)
                  </label>

                  <textarea
                    value={siteAssessmentForm.transitionNote || "—"}
                    readOnly
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-gray-50 text-gray-500 cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              <div className="shrink-0 px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleCloseViewAssessment}
                  className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-bold text-xs border-none cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

function SiteEngineerProjectsPage({
  onCountChange,
  onActiveCountChange,
}: {
  onCountChange: (count: number) => void;
  onActiveCountChange: (count: number) => void;
}) {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [currentEngineer, setCurrentEngineer] = useState<
    ProjectsResponse["currentEngineer"] | null
  >(null);
  const [completionReport, setCompletionReport] =
    useState<CompletionReportValues | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [referenceTime, setReferenceTime] = useState(0);

  const [serials, setSerials] = useState<ProjectSerial[]>([]);
  const [checkedSerialIds, setCheckedSerialIds] = useState<string[]>([]);
  const [correctedInputs, setCorrectedInputs] = useState<
    Record<string, string>
  >({});

  const [photos, setPhotos] = useState<StagePhoto[]>([]);
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);

  const [photoToDelete, setPhotoToDelete] = useState<StagePhoto | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const [statusTab, setStatusTab] = useState<
    "ALL" | "ACTIVE" | "COMPLETED" | "DELAYED"
  >(
    // "ALL",
    "ACTIVE",
  );
  const [cityFilter, setCityFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");
  const [dueDateFilter, setDueDateFilter] = useState("all");

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ProgressMode>("COMPLETE_STAGE");
  const [modalStageId, setModalStageId] =
    useState<WorkflowStageId>("SITE_VISIT");
  const [modalStatus, setModalStatus] =
    useState<EditableProjectStatus>("ACTIVE");
  const [modalRemarks, setModalRemarks] = useState("");

  // Completion report popup + edit period
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [isReportSaving, setIsReportSaving] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [editAccess, setEditAccess] = useState<{
    canEdit: boolean;
    editableUntil: string | null;
  }>({ canEdit: true, editableUntil: null });

  // Editing a stage note
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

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

      const response = await axios.get<ProjectsResponse>(
        "/api/site-engineer/projects",
      );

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

  useEffect(() => {
    if (!isLoading) onCountChange(projects.length);
  }, [isLoading, projects.length, onCountChange]);

  useEffect(() => {
    if (!isLoading) {
      onActiveCountChange(
        projects.filter(
          (project) =>
            project.status === "ACTIVE" || project.status === "ON_HOLD",
        ).length,
      );
    }
  }, [isLoading, projects, onActiveCountChange]);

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
        (project) =>
          project.status === "ACTIVE" || project.status === "ON_HOLD",
      ).length,
      dueToday: projects.filter(
        (project) =>
          todayKey &&
          project.expectedCompletionDate?.split("T")[0] === todayKey,
      ).length,
      delayed: projects.filter(isProjectDelayed).length,
      completed: projects.filter((project) => project.status === "COMPLETED")
        .length,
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

        const diff =
          new Date(project.expectedCompletionDate).getTime() - referenceTime;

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
      projects
        .map((project) => project.customer.city?.name)
        .filter(Boolean) as string[],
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

  // const modalStageOptions =
  //   modalMode === "ADD_NOTE"
  //     ? WORKFLOW_STAGES.filter((stage) => stage.id === modalStageId)
  //     : WORKFLOW_STAGES.filter(
  //         (stage) => !modalProgress.completedStageIds.includes(stage.id),
  //       );
  const modalStageOptions =
    modalMode === "ADD_NOTE"
      ? WORKFLOW_STAGES.filter((stage) => stage.id === modalStageId)
      : modalProgress.stages.filter((stage) => !stage.completed);

  const selectedGroupedProgress = useMemo(
    () => groupProgressTimeline(selectedProgress.timeline),
    [selectedProgress.timeline],
  );

  const needsSerialVerification =
    isUpdateModalOpen &&
    modalStageId === "PANEL_VERIFICATION" &&
    selectedProject?.status !== "COMPLETED" &&
    serials.length > 0;

  const toggleSerial = (serialId: string) =>
    setCheckedSerialIds((previous) =>
      previous.includes(serialId)
        ? previous.filter((id) => id !== serialId)
        : [...previous, serialId],
    );

  const resetSerialInputs = useCallback((list: ProjectSerial[]) => {
    setCheckedSerialIds(list.filter((s) => s.isVerified).map((s) => s.id));
    setCorrectedInputs(
      Object.fromEntries(
        list.map((s) => [s.id, s.correctedSerialNumber ?? ""]),
      ),
    );
  }, []);

  useEffect(() => {
    resetSerialInputs(serials);
  }, [serials, resetSerialInputs]);

  const changeCorrected = (serialId: string, value: string) => {
    setCorrectedInputs((previous) => ({ ...previous, [serialId]: value }));

    if (value.trim()) {
      setCheckedSerialIds((previous) =>
        previous.includes(serialId) ? previous : [...previous, serialId],
      );
    }
  };

  const isSerialChecked = (serial: ProjectSerial) =>
    checkedSerialIds.includes(serial.id) ||
    Boolean(correctedInputs[serial.id]?.trim());

  const checkedSerialCount = serials.filter(isSerialChecked).length;

  const correctedSerialCount = serials.filter((serial) => {
    const typed = correctedInputs[serial.id]?.trim();
    return Boolean(typed) && typed !== serial.serialNumber;
  }).length;

  // const needsCompletionReport =
  //   isUpdateModalOpen &&
  //   !!selectedProject &&
  //   !selectedProject.hasCompletionReport &&
  //   modalMode === "COMPLETE_STAGE" &&
  //   (modalStageId === "COMPLETED" || modalStatus === "COMPLETED");

  // useEffect(() => {
  //   if (!needsCompletionReport || completionReport || !selectedProject) return;

  //   setCompletionReport({
  //     ...makeInitialReport({
  //       name: selectedProject.customer.name,
  //       phone: selectedProject.customer.phone,
  //       address: selectedProject.customer.address,
  //       systemKw: selectedProject.systemKw,
  //     }),
  //     invoiceNumber: selectedProject.invoiceNumber ?? "",
  //   });
  // }, [needsCompletionReport, completionReport, selectedProject]);

  // useEffect(() => {
  //   if (!needsCompletionReport || completionReport || !selectedProject) return;

  //   setCompletionReport({
  //     ...makeInitialReport({
  //       name: selectedProject.customer.name,
  //       phone: selectedProject.customer.phone,
  //       address: selectedProject.customer.address,
  //       systemKw: selectedProject.systemKw,
  //     }),
  //     invoiceNumber: selectedProject.invoiceNumber ?? "",
  //   });

  //   // Prefill panel serials (corrected number if the engineer changed it)
  //   axios
  //     .get<{ serials: string[] }>(
  //       `/api/projects/${selectedProject.id}/panel-serials`,
  //     )
  //     .then((response) => {
  //       const list = response.data.serials ?? [];

  //       if (list.length === 0) return;

  //       setCompletionReport((previous) => {
  //         if (!previous) return previous;

  //         // don't overwrite if the engineer already typed something
  //         const alreadyTyped = previous.panelSerialNumbers.some((s: string) =>
  //           s.trim(),
  //         );
  //         if (alreadyTyped) return previous;

  //         return {
  //           ...previous,
  //           panelSerialNumbers: list,
  //           totalPanels: String(list.length),
  //         };
  //       });
  //     })
  //     .catch(() => {});
  // }, [needsCompletionReport, completionReport, selectedProject]);

  useEffect(() => {
    if (isUpdateModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isUpdateModalOpen]);

  const photosOfStage = (stageId: WorkflowStageId) =>
    photos.filter((photo) => photo.stageId === stageId);

  const addNewPhotos = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setNewPhotos((previous) => [
      ...previous,
      ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);

    event.target.value = "";
  };

  const removeNewPhoto = (index: number) => {
    setNewPhotos((previous) => {
      URL.revokeObjectURL(previous[index].preview);
      return previous.filter((_, i) => i !== index);
    });
  };

  const clearNewPhotos = () => {
    newPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setNewPhotos([]);
  };

  // const deletePhoto = (photoId: string) => {
  //   toast("Delete this photo?", {
  //     description: "This cannot be undone.",
  //     descriptionClassName: "!text-slate-700",
  //     duration: 10000,
  //     position: "top-center",
  //     style: {
  //       "--normal-bg": "#F9CC7E",
  //       "--normal-text": "#000000",
  //       "--normal-border": "#E5B85F",
  //       backgroundColor: "#F9CC7E",
  //       color: "#000000",
  //     } as React.CSSProperties,
  //     actionButtonStyle: {
  //       backgroundColor: "#D1D5DB",
  //       color: "#000000",
  //       padding: "8px",
  //       borderRadius: "8px",
  //       cursor: "pointer",
  //       fontWeight: 500,
  //       textWrap: "nowrap",
  //     },
  //     cancelButtonStyle: {
  //       backgroundColor: "#E5E7EB",
  //       color: "#000000",
  //       padding: "8px",
  //       borderRadius: "8px",
  //       cursor: "pointer",
  //       fontWeight: 500,
  //       textWrap: "nowrap",
  //     },
  //     action: {
  //       label: "Delete",
  //       onClick: async () => {
  //         try {
  //           await axios.delete(`/api/project-photos/${photoId}`);
  //           setPhotos((previous) => previous.filter((photo) => photo.id !== photoId));
  //           toast.success("Photo deleted");
  //         } catch (error) {
  //           toast.error(getErrorMessage(error));
  //         }
  //       },
  //     },
  //     cancel: {
  //       label: "Cancel",
  //       onClick: () => {},
  //     },
  //   });
  // };

  async function deletePhoto() {
    if (!photoToDelete) return;

    try {
      setIsDeletingPhoto(true);

      await axios.delete(`/api/project-photos/${photoToDelete.id}`);

      setPhotos((previous) =>
        previous.filter((photo) => photo.id !== photoToDelete.id),
      );
      setPhotoToDelete(null);
      toast.success("Photo deleted");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeletingPhoto(false);
    }
  }

  const openProgressModal = (project: ProjectItem) => {
    const progress =
      projectProgressMap[project.id] ?? project.progress ?? emptyProgress;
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
    // setCheckedSerialIds([]);
    resetSerialInputs(serials);
    clearNewPhotos();
  };

  const openStageNoteModal = (
    project: ProjectItem,
    stageId: WorkflowStageId,
  ) => {
    setSelectedProject(project);
    setModalMode("ADD_NOTE");
    setModalStageId(stageId);
    setModalStatus(getEditableStatus(project.status));
    setModalRemarks("");
    // setCompletionReport(null);
    setIsUpdateModalOpen(true);
    // setCheckedSerialIds([]);
    resetSerialInputs(serials);
    clearNewPhotos();
  };

  const closeUpdateModal = () => {
    if (isSaving) return;

    setIsUpdateModalOpen(false);
    setModalMode("COMPLETE_STAGE");
    setModalRemarks("");
    // setCompletionReport(null);
    // setCheckedSerialIds([]);
    resetSerialInputs(serials);
    clearNewPhotos();
  };

  const handleUpdateProgressSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!selectedProject || isSaving) return;

    const progress =
      projectProgressMap[selectedProject.id] ??
      selectedProject.progress ??
      emptyProgress;

    if (
      modalMode === "COMPLETE_STAGE" &&
      progress.completedStageIds.includes(modalStageId)
    ) {
      toast.error("This stage is already completed. Use Add note instead.");
      return;
    }

    if (
      modalMode === "ADD_NOTE" &&
      !progress.completedStageIds.includes(modalStageId)
    ) {
      toast.error("Complete this stage before adding extra notes.");
      return;
    }

    // let completionReportData: Record<string, any> | undefined;

    // if (needsCompletionReport) {
    //   const r = completionReport;

    //   if (!r) {
    //     toast.error("The completion report is still loading. Try again.");
    //     return;
    //   }

    try {
      setIsSaving(true);

      // If the project is being completed, the server saves this under "COMPLETED"
      const photoStageId =
        modalMode === "COMPLETE_STAGE" && modalStatus === "COMPLETED"
          ? "COMPLETED"
          : modalStageId;

      // upload photos first (they lock once the project is completed)
      if (newPhotos.length > 0) {
        const formData = new FormData();
        formData.append("stageId", photoStageId);
        newPhotos.forEach((photo) => formData.append("files", photo.file));

        await axios.post(
          `/api/projects/${selectedProject.id}/photos`,
          formData,
        );
        clearNewPhotos();
      }

      const response = await axios.post<ProgressUpdateResponse>(
        `/api/site-engineer/projects/${selectedProject.id}/progress`,
        {
          stageId: modalStageId,
          projectStatus: modalStatus,
          remarks: modalRemarks,
          mode: modalMode,
          // completionReportData,
          verifiedSerialIds: needsSerialVerification
            ? checkedSerialIds
            : undefined,
          serialCorrections: needsSerialVerification
            ? correctedInputs
            : undefined,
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
      setCheckedSerialIds([]);
      void fetchSerials(updatedProject.id);
      void fetchPhotos(updatedProject.id);
      void fetchAccess(updatedProject.id);
      setIsUpdateModalOpen(false);
      setModalMode("COMPLETE_STAGE");
      setModalRemarks("");
      setCompletionReport(null);
      setReferenceTime(new Date().getTime());

      toast.success(
        modalMode === "ADD_NOTE"
          ? "Stage note added"
          : "Project progress updated",
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const fetchAccess = useCallback(async (projectId: string) => {
    try {
      const response = await axios.get(
        `/api/site-engineer/projects/${projectId}/completion-report`,
      );
      setEditAccess({
        canEdit: response.data.canEdit,
        editableUntil: response.data.editableUntil ?? null,
      });
    } catch {
      setEditAccess({ canEdit: true, editableUntil: null });
    }
  }, []);

  const openReport = async () => {
    if (!selectedProject) return;

    setIsReportOpen(true);
    setIsReportLoading(true);

    try {
      const response = await axios.get(
        `/api/site-engineer/projects/${selectedProject.id}/completion-report`,
      );
      const { report, defaults, hasSignature: signed } = response.data;

      setHasSignature(Boolean(signed));

      if (report) {
        // keep saved dates, otherwise use the project's dates
        setCompletionReport({
          ...report,
          projectStartDate:
            report.projectStartDate || defaults.projectStartDate,
          projectEndDate: report.projectEndDate || defaults.projectEndDate,
        });
      } else {
        const initial: CompletionReportValues = {
          ...makeInitialReport({
            name: selectedProject.customer.name,
            phone: selectedProject.customer.phone,
            address: selectedProject.customer.address,
            systemKw: selectedProject.systemKw,
          }),
          invoiceNumber: selectedProject.invoiceNumber ?? "",
          projectStartDate: defaults.projectStartDate,
          projectEndDate: defaults.projectEndDate,
        };

        // fill the panel serials (corrected number if the engineer changed it)
        try {
          const serialResponse = await axios.get<{ serials: string[] }>(
            `/api/projects/${selectedProject.id}/panel-serials`,
          );
          const list = serialResponse.data.serials ?? [];

          if (list.length > 0) {
            initial.panelSerialNumbers = list;
            initial.totalPanels = String(list.length);
          }
        } catch {}

        setCompletionReport(initial);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setIsReportOpen(false);
    } finally {
      setIsReportLoading(false);
    }
  };

  const saveReport = async () => {
    if (!selectedProject || !completionReport) return;

    try {
      setIsReportSaving(true);

      await axios.put(
        `/api/site-engineer/projects/${selectedProject.id}/completion-report`,
        completionReport,
      );

      const updated = { ...selectedProject, hasCompletionReport: true };
      setSelectedProject(updated);
      setProjects((previous) =>
        previous.map((p) => (p.id === updated.id ? updated : p)),
      );

      toast.success("Completion report saved");
      setIsReportOpen(false);
      setCompletionReport(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsReportSaving(false);
    }
  };

  const saveNote = async () => {
    if (!selectedProject || !editingNoteId) return;

    const text = editingNoteText.trim();
    if (!text) {
      toast.error("Note cannot be empty");
      return;
    }

    const projectId = selectedProject.id;
    const noteId = editingNoteId;

    try {
      setIsSavingNote(true);

      await axios.patch(
        `/api/site-engineer/projects/${projectId}/notes/${noteId}`,
        {
          remarks: text,
        },
      );

      setProjectProgressMap((previous) => {
        const old = previous[projectId];
        if (!old) return previous;

        return {
          ...previous,
          [projectId]: {
            ...old,
            timeline: old.timeline.map((n) =>
              n.id === noteId ? { ...n, remarks: text } : n,
            ),
          },
        };
      });

      setEditingNoteId(null);
      toast.success("Note updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSavingNote(false);
    }
  };

  const fetchSerials = useCallback(async (projectId: string) => {
    try {
      const response = await axios.get<{ serials: ProjectSerial[] }>(
        `/api/site-engineer/projects/${projectId}/serials`,
      );
      setSerials(response.data.serials);
    } catch {
      setSerials([]);
    }
  }, []);

  const fetchPhotos = useCallback(async (projectId: string) => {
    try {
      const response = await axios.get<{ photos: StagePhoto[] }>(
        `/api/projects/${projectId}/photos`,
      );
      setPhotos(response.data.photos);
    } catch {
      setPhotos([]);
    }
  }, []);

  const selectedProjectId = selectedProject?.id ?? null;

  // useEffect(() => {
  //   if (!selectedProjectId) {
  //     setSerials([]);
  //     return;
  //   }

  //   void fetchSerials(selectedProjectId);
  // }, [selectedProjectId, fetchSerials]);

  // useEffect(() => {
  //   if (!selectedProjectId) {
  //     setSerials([]);
  //     setPhotos([]);
  //     return;
  //   }

  //   void fetchSerials(selectedProjectId);
  //   void fetchPhotos(selectedProjectId);
  // }, [selectedProjectId, fetchSerials, fetchPhotos]);

  useEffect(() => {
    if (!selectedProjectId) {
      setSerials([]);
      setPhotos([]);
      return;
    }

    setEditingNoteId(null);
    void fetchSerials(selectedProjectId);
    void fetchPhotos(selectedProjectId);
    void fetchAccess(selectedProjectId);
  }, [selectedProjectId, fetchSerials, fetchPhotos, fetchAccess]);

  if (accessDenied) {
    return (
      <div className="grid min-h-[40vh] place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-lg font-bold text-slate-950">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You don&apos;t have permission to access the Site Engineer Projects
            page.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center bg-slate-50 text-slate-900 scheme:light">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-700 shadow-sm">
          <Loader2 size={18} className="animate-spin text-[#1d6fa4]" />
          Loading assigned projects
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="grid min-h-[40vh] place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircle size={24} />
          </div>
          <h1 className="text-lg font-bold text-slate-950">
            Failed to load projects
          </h1>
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
    <div className="flex flex-col gap-6 text-slate-900 scheme:light">
      {selectedProject ? (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:text-slate-950"
            >
              <ArrowLeft size={13} />
              Back
              <span className="hidden sm:inline">to My Projects</span>
            </button>
            {selectedProject.status !== "COMPLETED" && (
              <button
                type="button"
                onClick={() => openProgressModal(selectedProject)}
                className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border-none bg-[#1d6fa4] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#15537c] sm:px-4"
              >
                <PlusCircle size={14} />
                Update Progress
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {selectedProject.projectCode}
                    </span>
                    <h2 className="mt-1 text-base font-bold text-slate-950">
                      {selectedProject.projectName}
                    </h2>
                  </div>

                  <span
                    className={`inline-block rounded-full border px-3 py-1 text-[9px] font-bold uppercase ${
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
                    <span className="block font-bold text-slate-950">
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
                    <span className="block font-bold text-slate-950">
                      {selectedProject.systemKw} kW Peak Power
                    </span>
                    <span className="block font-semibold text-slate-500">
                      Due: {formatDate(selectedProject.expectedCompletionDate)}
                    </span>
                  </div>
                </div>
              </div>
              {selectedProject.status === "COMPLETED" && (
                <p
                  className={`rounded-xl border p-3 text-xs font-semibold ${
                    editAccess.canEdit
                      ? "border-amber-100 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  {editAccess.canEdit
                    ? `This project is completed. You can still edit it${
                        editAccess.editableUntil
                          ? ` until ${formatDateTime(editAccess.editableUntil)}`
                          : ""
                      }.`
                    : "The 5-day edit period is over. This project is locked."}
                </p>
              )}

              <div className="flex items-center justify-between gap-4 rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">
                    Project Completion Report
                  </h3>
                  <p className="mt-1 text-[10px] font-semibold text-slate-500">
                    {selectedProject.hasCompletionReport
                      ? "Report saved."
                      : "Not filled yet. It is required before completing the project."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openReport}
                  className="shrink-0 cursor-pointer rounded-xl border-none bg-[#1d6fa4] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#15537c]"
                >
                  {!editAccess.canEdit
                    ? "View Report"
                    : selectedProject.hasCompletionReport
                      ? "Edit Report"
                      : "Fill Report"}
                </button>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">
                      Completed Work
                    </h3>
                    <p className="mt-1 text-[10px] font-semibold text-slate-500">
                      Completed stages are grouped here. Use Add note for extra
                      updates.
                    </p>
                  </div>

                  {/* <span className="rounded-full bg-[#1d6fa4]/10 px-3 py-1 text-[10px] font-bold text-[#1d6fa4]"> */}
                  <span className="rounded-full bg-[#1d6fa4]/10 px-3 py-1 text-[10px] text-nowrap font-bold text-[#1d6fa4]">
                    {selectedProgress.completedStages}/
                    {selectedProgress.totalStages} done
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
                      style={{
                        width: `${selectedProgress.completionPercent}%`,
                      }}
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
                            <span className="text-xs font-bold text-slate-950">
                              {group.stageLabel}
                            </span>
                            <p className="mt-1 text-[9px] font-bold text-slate-500">
                              Last updated: {formatDateTime(group.latestDate)}
                            </p>
                          </div>
                          {editAccess.canEdit && (
                            <button
                              type="button"
                              onClick={() =>
                                openStageNoteModal(
                                  selectedProject,
                                  group.stageId,
                                )
                              }
                              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[9px] font-bold text-slate-600 transition hover:border-[#1d6fa4] hover:text-[#1d6fa4]"
                            >
                              <PencilLine size={11} />
                              Add note
                            </button>
                          )}
                        </div>

                        <div className="mt-3 space-y-2">
                          {/* {group.notes.map((note) => (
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
                          ))} */}
                          {group.notes.map((note) => (
                            <div
                              key={note.id}
                              className="rounded-lg border border-slate-200 bg-white p-3"
                            >
                              {editingNoteId === note.id ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={3}
                                    value={editingNoteText}
                                    onChange={(e) =>
                                      setEditingNoteText(e.target.value)
                                    }
                                    className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingNoteId(null)}
                                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSavingNote}
                                      onClick={saveNote}
                                      className="cursor-pointer rounded-lg border-none bg-[#1d6fa4] px-3 py-1 text-[10px] font-bold text-white disabled:opacity-60"
                                    >
                                      {isSavingNote ? "Saving..." : "Save"}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs font-semibold leading-relaxed text-slate-700">
                                  {note.remarks}
                                </p>
                              )}

                              <div className="mt-2 flex items-center justify-between gap-3 text-[9px] font-bold text-slate-500">
                                <span>{formatDateTime(note.date)}</span>
                                <span className="flex items-center gap-3">
                                  Updated by {displayText(note.updatedBy?.name)}
                                  {editAccess.canEdit &&
                                    editingNoteId !== note.id && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingNoteId(note.id);
                                          setEditingNoteText(note.remarks);
                                        }}
                                        className="cursor-pointer border-none bg-transparent text-[9px] font-bold text-[#1d6fa4] hover:underline"
                                      >
                                        Edit
                                      </button>
                                    )}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {photosOfStage(group.stageId).length > 0 && (
                          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {photosOfStage(group.stageId).map((photo) => (
                              <div key={photo.id} className="relative">
                                <a
                                  href={photo.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <img
                                    src={photo.url}
                                    alt={photo.fileName}
                                    className="h-20 w-full rounded-lg border border-slate-200 object-cover"
                                  />
                                </a>

                                {photo.canDelete && (
                                  <button
                                    type="button"
                                    // onClick={() => deletePhoto(photo.id)}
                                    onClick={() => setPhotoToDelete(photo)}
                                    className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-none bg-white/90 text-rose-600 shadow-sm"
                                    aria-label="Delete photo"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* pending work */}
            {/* <div className="space-y-6">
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
            </div> */}

            {/* work status */}
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Work Status
              </h3>

              <div className="mt-4 space-y-2">
                {selectedProgress.stages.map((stage) => (
                  <div
                    key={stage.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs font-bold ${
                      stage.completed
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-rose-200 bg-rose-50 text-rose-600"
                    }`}
                  >
                    <span>{stage.label}</span>
                    {stage.completed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock size={14} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {serials.length > 0 && (
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Dispatched Serial Numbers
                </h3>

                <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                  {serials.map((serial) => (
                    <div
                      key={serial.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs font-bold ${
                        serial.isVerified
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-rose-200 bg-rose-50 text-rose-600"
                      }`}
                    >
                      {/* <span className="font-mono">{serial.serialNumber}</span>
                      <span className="text-[10px]">
                        {serial.isVerified ? "Verified" : "Not verified"}
                      </span> */}
                      <div className="min-w-0">
                        <span className="font-mono">
                          {serial.correctedSerialNumber ?? serial.serialNumber}
                        </span>
                        {serial.correctedSerialNumber && (
                          <span className="ml-2 font-mono font-semibold text-slate-400 line-through">
                            {serial.serialNumber}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px]">
                        {serial.correctedSerialNumber
                          ? "Corrected"
                          : serial.isVerified
                            ? "Verified"
                            : "Not verified"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
                    <span
                      className={`rounded-lg bg-slate-50 p-1.5 ${item.color}`}
                    >
                      <Icon size={14} />
                    </span>
                  </div>
                  <div className="mt-3">
                    <span
                      className={`block text-2xl font-bold leading-none ${item.color}`}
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
              {/* <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-bold"> */}
              <div className="flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-bold md:w-auto">
                {(["ALL", "ACTIVE", "COMPLETED", "DELAYED"] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusTab(tab)}
                      className={`shrink-0 cursor-pointer rounded-lg border-none px-3 py-1.5 transition ${
                        statusTab === tab
                          ? "bg-[#1d6fa4] text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      {tab === "ALL" ? "All Projects" : tab}
                    </button>
                  ),
                )}
              </div>

              {/* <div className="grid w-full grid-cols-3 gap-3 md:w-auto"> */}
              <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 md:w-auto">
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
                const progress =
                  projectProgressMap[project.id] ?? emptyProgress;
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

                      <h3 className="mt-2.5 text-sm font-bold leading-snug text-slate-950">
                        {project.projectName}
                      </h3>

                      <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <User size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">
                          {project.customer.name}
                        </span>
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
                          <span className="font-bold text-slate-800">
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
                            {progress.completedStages}/{progress.totalStages}{" "}
                            tasks done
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
                      {project.status !== "COMPLETED" && (
                        <button
                          type="button"
                          onClick={() => openProgressModal(project)}
                          className="flex-1 cursor-pointer rounded-lg border-none bg-[#1d6fa4] py-1.5 text-center text-[10px] font-bold text-white transition hover:bg-[#15537c]"
                        >
                          Update Progress
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </>
      )}

      {isUpdateModalOpen && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-sm sm:p-4">
          <div className="flex w-full max-w-md flex-col overflow-hidden rounded-[20px] border border-slate-200 bg-white text-slate-900 shadow-2xl max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-32px)]">
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="min-w-0 pr-2">
                <h3 className="truncate text-sm font-bold text-slate-950">
                  {modalMode === "ADD_NOTE"
                    ? "Add Stage Note"
                    : "Update Project Progress"}
                </h3>
                <p className="truncate text-[11px] font-semibold text-slate-500">
                  {selectedProject.projectName} ({selectedProject.projectCode})
                </p>
              </div>

              <button
                type="button"
                onClick={closeUpdateModal}
                className="cursor-pointer rounded-lg p-1 border-none bg-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition shrink-0"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleUpdateProgressSubmit}
              className="flex flex-1 flex-col min-h-0 overflow-hidden text-xs text-slate-900"
            >
              {/* Independently Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 space-y-4">
                <div
                  className={
                    modalMode === "COMPLETE_STAGE"
                      ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
                      : "space-y-4"
                  }
                >
                  <div className="min-w-0">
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
                      className="w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      {modalStageOptions.map((stage) => (
                        <option key={stage.id} value={stage.id}>
                          {stage.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {modalMode === "COMPLETE_STAGE" && (
                    <div className="min-w-0">
                      <label className="mb-1 block font-bold text-slate-700">
                        Project Status *
                      </label>

                      <select
                        value={modalStatus}
                        onChange={(event) =>
                          setModalStatus(
                            event.target.value as EditableProjectStatus,
                          )
                        }
                        className="w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="ON_HOLD">On Hold</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* {needsCompletionReport && completionReport && (
                  <>
                    <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs font-semibold text-amber-800 wrap-break-word">
                      Completing the project requires a completion report. Fill
                      it in below.
                    </p>
                    <CompletionReportForm
                      values={completionReport}
                      onChange={setCompletionReport}
                    />
                  </>
                )} */}
                {modalMode === "COMPLETE_STAGE" &&
                  (modalStageId === "COMPLETED" ||
                    modalStatus === "COMPLETED") &&
                  !selectedProject.hasCompletionReport && (
                    <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                      To complete the project, fill and save the Project
                      Completion Report first (with the start and end dates).
                      Use the report card on the project page.
                    </p>
                  )}

                {/* {needsSerialVerification && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-700">
                        Serial numbers ({checkedSerialIds.length}/{serials.length}{" "}
                        verified)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedSerialIds(
                            checkedSerialIds.length === serials.length
                              ? []
                              : serials.map((serial) => serial.id),
                          )
                        }
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600"
                      >
                        {checkedSerialIds.length === serials.length
                          ? "Clear all"
                          : "Verify all"}
                      </button>
                    </div>

                    <div className="max-h-52 space-y-1.5 overflow-y-auto">
                      {serials.map((serial) => (
                        <label
                          key={serial.id}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        >
                          <input
                            type="checkbox"
                            checked={checkedSerialIds.includes(serial.id)}
                            onChange={() => toggleSerial(serial.id)}
                          />
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {serial.serialNumber}
                          </span>
                          <span className="ml-auto text-[10px] font-semibold text-slate-500">
                            {serial.materialName}
                          </span>
                        </label>
                      ))}
                    </div>

                    {checkedSerialIds.length < serials.length && (
                      <p className="mt-2 text-[10px] font-semibold text-amber-700">
                        Leave a serial unchecked if it does not match, and explain in the
                        remarks below (for example: got 305, installed 308).
                      </p>
                    )}
                  </div>
                )} */}

                {needsSerialVerification && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-700">
                        Serial numbers ({checkedSerialCount}/{serials.length}{" "}
                        checked
                        {correctedSerialCount > 0
                          ? `, ${correctedSerialCount} corrected`
                          : ""}
                        )
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedSerialIds(
                            checkedSerialCount === serials.length
                              ? []
                              : serials.map((serial) => serial.id),
                          )
                        }
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600"
                      >
                        {checkedSerialCount === serials.length
                          ? "Clear all"
                          : "Verify all"}
                      </button>
                    </div>

                    <div className="max-h-64 space-y-1.5 overflow-y-auto">
                      {serials.map((serial) => {
                        const hasCorrection = Boolean(
                          correctedInputs[serial.id]?.trim(),
                        );

                        return (
                          <div
                            key={serial.id}
                            className="space-y-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          >
                            <label className="flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSerialChecked(serial)}
                                disabled={hasCorrection}
                                onChange={() => toggleSerial(serial.id)}
                              />
                              <span className="font-mono text-xs font-bold text-slate-900">
                                {serial.serialNumber}
                              </span>
                              <span className="ml-auto text-[10px] font-semibold text-slate-500">
                                {serial.materialName}
                              </span>
                            </label>

                            <input
                              type="text"
                              value={correctedInputs[serial.id] ?? ""}
                              onChange={(event) =>
                                changeCorrected(serial.id, event.target.value)
                              }
                              placeholder="Actual serial (if different)"
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <p className="mt-2 text-[10px] font-semibold text-slate-500">
                      Tick the serials that match. If the received panel has a
                      different serial, type the actual serial in the box under
                      it. Clear the box to remove a correction. Then explain in
                      the remarks below.
                    </p>
                  </div>
                )}

                {/* {selectedProject.status !== "COMPLETED" && ( */}
                {editAccess.canEdit && (
                  <div className="min-w-0">
                    <label className="mb-1 block font-bold text-slate-700">
                      Photos
                    </label>

                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs font-bold text-slate-600 transition hover:border-[#1d6fa4] hover:text-[#1d6fa4]">
                      <ImagePlus size={14} />
                      Add photos
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={addNewPhotos}
                        className="hidden"
                      />
                    </label>

                    {newPhotos.length > 0 && (
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {newPhotos.map((photo, index) => (
                          <div key={photo.preview} className="relative">
                            <img
                              src={photo.preview}
                              alt={photo.file.name}
                              className="h-16 w-full rounded-lg border border-slate-200 object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeNewPhoto(index)}
                              className="absolute -right-1 -top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border-none bg-rose-600 text-white"
                              aria-label="Remove photo"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="min-w-0">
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
                    className="w-full min-w-0 resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3.5 sm:px-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={closeUpdateModal}
                  disabled={isSaving}
                  className="w-full sm:w-auto cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 text-center"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving || modalStageOptions.length === 0}
                  className="w-full sm:w-auto flex cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-5 py-2 font-bold text-white shadow-sm transition hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60 text-center"
                >
                  {isSaving && <Loader2 size={13} className="animate-spin" />}
                  {/* {modalMode === "ADD_NOTE"
                    ? "Save Note"
                    : needsCompletionReport
                      ? "Submit Report & Complete"
                      : "Save Progress"} */}
                  {modalMode === "ADD_NOTE" ? "Save Note" : "Save Progress"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isReportOpen && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-sm sm:p-4">
          <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-[20px] border border-slate-200 bg-white text-slate-900 shadow-2xl max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-32px)]">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="min-w-0 pr-2">
                <h3 className="truncate text-sm font-bold text-slate-950">
                  Project Completion Report
                </h3>
                <p className="truncate text-[11px] font-semibold text-slate-500">
                  {selectedProject.projectName} ({selectedProject.projectCode})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsReportOpen(false);
                  setCompletionReport(null);
                }}
                className="shrink-0 cursor-pointer rounded-lg border-none bg-transparent p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
              {isReportLoading || !completionReport ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-[#1d6fa4]" size={24} />
                </div>
              ) : (
                <CompletionReportForm
                  values={completionReport}
                  onChange={setCompletionReport}
                  readOnly={!editAccess.canEdit}
                  hasSignature={hasSignature}
                />
              )}
            </div>

            {editAccess.canEdit && (
              <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 px-5 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsReportOpen(false);
                    setCompletionReport(null);
                  }}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isReportSaving || isReportLoading}
                  onClick={saveReport}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-[#1d6fa4] px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
                >
                  {isReportSaving && (
                    <Loader2 size={13} className="animate-spin" />
                  )}
                  Save Report
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {photoToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close delete confirmation"
            onClick={() => {
              if (!isDeletingPhoto) setPhotoToDelete(null);
            }}
            className="absolute inset-0 cursor-default border-none bg-black/50 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-photo-title"
            className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Trash2 size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  id="delete-photo-title"
                  className="text-sm font-bold text-slate-950"
                >
                  Delete this photo?
                </h3>
                <p className="mt-1 text-xs font-semibold leading-5 text-slate-600">
                  This cannot be undone.
                </p>
              </div>
            </div>

            <img
              src={photoToDelete.url}
              alt={photoToDelete.fileName}
              className="mt-4 h-40 w-full rounded-xl border border-slate-200 object-cover"
            />

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={() => setPhotoToDelete(null)}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={deletePhoto}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-rose-600 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeletingPhoto ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
