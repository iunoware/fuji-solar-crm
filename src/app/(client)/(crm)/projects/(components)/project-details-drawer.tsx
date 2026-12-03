// src\app\(client)\(crm)\projects\(components)\project-details-drawer.tsx

/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  // Calendar,
  CheckCircle2,
  Compass,
  CreditCard,
  DollarSign,
  History,
  IndianRupee,
  Layers,
  Loader2,
  Mail,
  PackageCheck,
  Phone,
  Receipt,
  Truck,
  User,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectItem } from "../page";
import ProjectWorkPanel from "./ProjectWorkPanel";

interface TeamMemberItem {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  cityId?: string | null;
}

interface InstallationProgressNote {
  id: string;
  remarks: string;
  projectStatus: string;
  mode: "COMPLETE_STAGE" | "ADD_NOTE";
  date: string;
  updatedBy: {
    id: string;
    name: string;
  } | null;
}

interface InstallationProgressStage {
  stageId: string;
  stageLabel: string;
  isCompleted: boolean;
  latestDate: string | null;
  notes: InstallationProgressNote[];
}

interface InstallationProgressResponse {
  projectId: string;
  completedStageIds: string[];
  completionPercent: number;
  completedStages: number;
  totalStages: number;
  stages: InstallationProgressStage[];
  timeline: Array<
    InstallationProgressNote & {
      stageId: string;
      stageLabel: string;
    }
  >;
}

interface ProjectPhoto {
  id: string;
  stageId: string;
  fileName: string;
  url: string;
  uploadedByName: string;
  createdAt: string;
}

interface DetailsDrawerProps {
  project: ProjectItem | null;
  engineers: TeamMemberItem[];
  siteAssessors: TeamMemberItem[];
  onClose: () => void;
  onProjectUpdated: (updatedProject: ProjectItem) => void;
  onProjectDeleted: (projectId: string) => void;
}

type TabType =
  | "overview"
  | "timeline"
  | "installation"
  | "materials"
  | "payments"
  | "team"
  | "contractors"
  | "siteAssessment";

const selectArrowStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' strokeLinejoin='round' strokeWidth='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
  backgroundSize: "11px",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 8px center",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatDate(date?: string | null) {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date?: string | null) {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatQty(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2);
}

function normalizeStage(stage: string) {
  switch (stage) {
    case "INVOICE_ISSUED":
      return "INVOICE_GENERATED";
    case "INSTALLATION_STARTED":
      return "INSTALLATION_IN_PROGRESS";
    case "MATERIAL_RECONCILIATION":
      return "RECONCILIATION_PENDING";
    default:
      return stage;
  }
}

function getStageLabel(stage: string) {
  switch (normalizeStage(stage)) {
    case "QUOTATION_APPROVED":
      return "Quotation Approved";
    case "INVOICE_GENERATED":
      return "Invoice Generated";
    case "PAYMENT_RECEIVED":
      return "Payment Received";
    case "INSTALLATION_IN_PROGRESS":
      return "Installation In Progress";
    case "INSTALLATION_COMPLETED":
      return "Installation Completed";
    case "RECONCILIATION_PENDING":
      return "Reconciliation Pending";
    case "SERVICE_MAINTENANCE":
      return "Service / Handover";
    default:
      return stage
        .split("_")
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ");
  }
}

function getProgressPercentage(stage: string, status: string) {
  if (status === "COMPLETED") return 100;

  switch (normalizeStage(stage)) {
    case "QUOTATION_APPROVED":
      return 35;
    case "INVOICE_GENERATED":
      return 45;
    case "PAYMENT_RECEIVED":
      return 60;
    case "INSTALLATION_IN_PROGRESS":
      return 75;
    case "INSTALLATION_COMPLETED":
      return 90;
    case "RECONCILIATION_PENDING":
      return 95;
    case "SERVICE_MAINTENANCE":
      return 100;
    default:
      return 20;
  }
}

function getPaymentStatus(
  invoiceAmount: number,
  totalPaid: number,
  invoiceStatus?: string,
) {
  if (!invoiceAmount) return "No Invoice";

  if (invoiceStatus === "PAID" || totalPaid >= invoiceAmount - 1) {
    return "Fully Paid";
  }

  if (totalPaid > 0) {
    return "Partially Paid";
  }

  return "Pending";
}

export default function ProjectDetailsDrawer({
  project,
  engineers,
  siteAssessors,
  onClose,
  onProjectUpdated,
  onProjectDeleted,
}: DetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isSavingEngineer, setIsSavingEngineer] = useState(false);
  const [isSavingSiteAssessor, setIsSavingSiteAssessor] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [installationProgress, setInstallationProgress] =
    useState<InstallationProgressResponse | null>(null);
  const [isLoadingInstallationProgress, setIsLoadingInstallationProgress] =
    useState(false);
  const [installationProgressError, setInstallationProgressError] =
    useState("");
  const [installationProgressReloadKey, setInstallationProgressReloadKey] =
    useState(0);
  const [photos, setPhotos] = useState<ProjectPhoto[]>([]);

  const [isContractorFormOpen, setIsContractorFormOpen] = useState(false);
  const [isSavingContractor, setIsSavingContractor] = useState(false);
  const [editingContractorId, setEditingContractorId] = useState<string | null>(
    null,
  );

  const [contractorToDelete, setContractorToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [isDeletingContractor, setIsDeletingContractor] = useState(false);

  const [contractorForm, setContractorForm] = useState({
    workType: "STRUCTURE_FITTING",
    contractorName: "",
    companyName: "",
    phone: "",
    address: "",
    workDescription: "",
    startedAt: "",
    completedAt: "",
    remarks: "",
  });

  const resetContractorForm = () => {
    setEditingContractorId(null);

    setContractorForm({
      workType: "STRUCTURE_FITTING",
      contractorName: "",
      companyName: "",
      phone: "",
      address: "",
      workDescription: "",
      startedAt: "",
      completedAt: "",
      remarks: "",
    });
  };

  useEffect(() => {
    if (project) {
      setActiveTab("overview");
      setInstallationProgress(null);
      setInstallationProgressError("");
      setPhotos([]);
      setIsDeleteOpen(false);
      setDeleteReason("");
    }
  }, [project]);

  useEffect(() => {
    if (!project || activeTab !== "installation") return;

    let isMounted = true;

    async function loadInstallationProgress() {
      if (!project) return;
      try {
        setIsLoadingInstallationProgress(true);
        setInstallationProgressError("");

        const res = await fetch(
          `/api/projects/${project.id}/installation-progress`,
          {
            cache: "no-store",
          },
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load installation progress");
        }

        if (isMounted) {
          setInstallationProgress(data);
        }

        // photos (if this fails, the progress still shows)
        const photoRes = await fetch(`/api/projects/${project.id}/photos`, {
          cache: "no-store",
        });
        const photoData = await photoRes.json();

        if (isMounted && photoRes.ok) {
          setPhotos(photoData.photos);
        }
      } catch (error: any) {
        if (isMounted) {
          setInstallationProgressError(
            error.message || "Failed to load installation progress",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingInstallationProgress(false);
        }
      }
    }

    loadInstallationProgress();

    return () => {
      isMounted = false;
    };
  }, [activeTab, project, installationProgressReloadKey]);

  const latestInvoice = useMemo(() => {
    if (!project?.invoices?.length) return null;

    return [...project.invoices].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  }, [project]);

  const materialIssues = project?.materialIssues;

  const usedMaterialsSummary = useMemo(() => {
    if (!materialIssues || materialIssues.length === 0) {
      return [];
    }

    // if (!project?.materialIssues || project.materialIssues.length === 0) {
    //   return [];
    // }

    const map = new Map<
      string,
      {
        materialId: string;
        name: string;
        unit: string;
        brandName: string;
        categoryName: string;
        totalQty: number;
        lastStockOutAt: string;
      }
    >();

    // for (const issue of project.materialIssues) {
    for (const issue of materialIssues) {
      for (const item of issue.items) {
        const mat = item.inventory?.material;
        if (!mat) continue;

        const qty = Number(item.issuedQty || 0);
        const existing = map.get(mat.id);

        if (existing) {
          existing.totalQty += qty;
          if (new Date(issue.issuedAt) > new Date(existing.lastStockOutAt)) {
            existing.lastStockOutAt = issue.issuedAt;
          }
        } else {
          map.set(mat.id, {
            materialId: mat.id,
            name: mat.name,
            unit: mat.unit,
            brandName: mat.brand?.name || "No Brand",
            categoryName: mat.category?.name || "Uncategorized",
            totalQty: qty,
            lastStockOutAt: issue.issuedAt,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [materialIssues]);

  if (!project) return null;

  const normalizedStage = normalizeStage(project.customer.currentStage);
  const progressPercent = getProgressPercentage(
    normalizedStage,
    project.status,
  );
  const completedInstallationStages =
    installationProgress?.stages.filter((stage) => stage.isCompleted) ?? [];

  const photosOfStage = (stageId: string) =>
    photos.filter((photo) => photo.stageId === stageId);

  const projectPayments = project.payments ?? [];
  const quotationAmount = project.quotation
    ? Number(project.quotation.finalAmount)
    : 0;
  // total = invoice amount if invoice exists, else quotation amount
  const totalAmount = latestInvoice
    ? Number(latestInvoice.amount)
    : quotationAmount;
  const totalPaid = projectPayments.reduce(
    (sum, p) => sum + Number(p.amount),
    0,
  );
  const pendingAmount = Math.max(0, totalAmount - totalPaid);
  const paymentStatus = getPaymentStatus(
    totalAmount,
    totalPaid,
    latestInvoice?.status,
  );

  const canShowReconciliation = [
    "INSTALLATION_COMPLETED",
    "RECONCILIATION_PENDING",
    "SERVICE_MAINTENANCE",
  ].includes(normalizedStage);

  const timelineSteps = [
    { label: "Quotation Approved", key: "QUOTATION_APPROVED" },
    { label: "Invoice Generated", key: "INVOICE_GENERATED" },
    { label: "Payment Received", key: "PAYMENT_RECEIVED" },
    { label: "Installation In Progress", key: "INSTALLATION_IN_PROGRESS" },
    { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
    { label: "Reconciliation Pending", key: "RECONCILIATION_PENDING" },
    { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
  ];

  const currentTimelineIndex = timelineSteps.findIndex(
    (step) => step.key === normalizedStage,
  );

  const handleEngineerChange = async (engineerId: string) => {
    try {
      setIsSavingEngineer(true);

      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          assignedEngineerId: engineerId || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to assign site engineer");
      }

      toast.success(
        engineerId
          ? "Site engineer assigned successfully"
          : "Site engineer removed successfully",
      );

      onProjectUpdated(data);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to update site engineer");
    } finally {
      setIsSavingEngineer(false);
    }
  };

  const handleSiteAssessorChange = async (siteAssessorId: string) => {
    try {
      setIsSavingSiteAssessor(true);

      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          siteAssessorId: siteAssessorId || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to assign site assessor");
      }

      toast.success(
        siteAssessorId
          ? "Site assessor assigned successfully"
          : "Site assessor removed successfully",
      );

      onProjectUpdated(data);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to update site assessor");
    } finally {
      setIsSavingSiteAssessor(false);
    }
  };

  const refreshProject = async () => {
    const res = await fetch(`/api/projects/${project.id}`, {
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to refresh project");
    }

    onProjectUpdated(data);
  };

  const handleSaveContractor = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!contractorForm.contractorName.trim()) {
      toast.error("Contractor name is required");
      return;
    }

    try {
      setIsSavingContractor(true);

      const url = editingContractorId
        ? `/api/projects/${project.id}/contractor-works/${editingContractorId}`
        : `/api/projects/${project.id}/contractor-works`;

      const res = await fetch(url, {
        method: editingContractorId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contractorForm),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save contractor work");
      }

      toast.success(
        editingContractorId
          ? "Contractor work updated"
          : "Contractor work added",
      );

      resetContractorForm();
      setIsContractorFormOpen(false);
      await refreshProject();
    } catch (error: any) {
      toast.error(error.message || "Failed to save contractor work");
    } finally {
      setIsSavingContractor(false);
    }
  };

  const handleEditContractor = (
    work: NonNullable<ProjectItem["contractorWorks"]>[number],
  ) => {
    setEditingContractorId(work.id);

    setContractorForm({
      workType: work.workType,
      contractorName: work.contractorName,
      companyName: work.companyName || "",
      phone: work.phone || "",
      address: work.address || "",
      workDescription: work.workDescription || "",
      startedAt: work.startedAt?.split("T")[0] || "",
      completedAt: work.completedAt?.split("T")[0] || "",
      remarks: work.remarks || "",
    });

    setIsContractorFormOpen(true);
  };

  // const handleDeleteContractor = async (workId: string) => {
  //   const confirmed = window.confirm(
  //     "Are you sure you want to delete this contractor work?",
  //   );

  //   if (!confirmed) return;

  //   try {
  //     const res = await fetch(`/api/projects/${project.id}/contractor-works/${workId}`, {
  //       method: "DELETE",
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       throw new Error(data.error || "Failed to delete contractor work");
  //     }

  //     toast.success("Contractor work deleted");
  //     await refreshProject();
  //   } catch (error: any) {
  //     toast.error(error.message || "Failed to delete contractor work");
  //   }
  // };

  const handleDeleteContractor = async () => {
    if (!contractorToDelete) return;

    try {
      setIsDeletingContractor(true);

      const res = await fetch(
        `/api/projects/${project.id}/contractor-works/${contractorToDelete.id}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete contractor work");
      }

      toast.success("Contractor work deleted successfully");

      setContractorToDelete(null);

      await refreshProject();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete contractor work");
    } finally {
      setIsDeletingContractor(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!deleteReason.trim()) {
      toast.error("Reason is required");
      return;
    }

    try {
      setIsDeletingProject(true);

      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: deleteReason.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete project");
      }

      toast.success("Project deleted");
      setIsDeleteOpen(false);
      setDeleteReason("");
      onProjectDeleted(project.id);
      onClose();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete project");
    } finally {
      setIsDeletingProject(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end scheme:light">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-150 flex-col bg-white text-slate-900 shadow-2xl pt-12 md:pt-4">
        <div className="shrink-0 border-b border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#1d6fa4]/15 bg-[#1d6fa4]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1d6fa4]">
                  {project.projectCode}
                </span>

                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {project.status}
                </span>
              </div>

              <h3 className="mt-2 truncate text-sm font-bold text-slate-950">
                {project.projectName}
              </h3>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                {getStageLabel(normalizedStage)}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-none bg-transparent p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span>Project Progress</span>
              <span>{progressPercent}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1d6fa4] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 border-b overflow-auto border-slate-100 bg-slate-50/60 text-center">
          {(
            [
              "overview",
              "timeline",
              "installation",
              "materials",
              "payments",
              "team",
              "contractors",
              "siteAssessment",
            ] as TabType[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 cursor-pointer border-none bg-transparent px-2 py-3 text-[9px] font-bold uppercase tracking-wider transition ${
                activeTab === tab
                  ? "bg-white text-black"
                  : "text-gray-400 hover:text-gray-800"
              }`}
            >
              {/* {tab} */}
              {tab === "siteAssessment" ? "Site Assessment" : tab}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/30 p-4">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <User size={12} className="text-[#1d6fa4]" />
                  Customer Information
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-slate-500">Name</span>
                    <span className="text-right font-bold text-slate-900">
                      {project.customer.name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-slate-500">Phone</span>
                    <span className="flex items-center gap-1 text-right font-bold text-slate-900">
                      <Phone size={11} className="text-slate-400" />
                      {project.customer.phone}
                    </span>
                  </div>

                  {project.customer.email && (
                    <div className="flex justify-between gap-4">
                      <span className="font-semibold text-slate-500">
                        Email
                      </span>
                      <span className="flex min-w-0 items-center gap-1 truncate text-right font-bold text-slate-900">
                        <Mail size={11} className="shrink-0 text-slate-400" />
                        {project.customer.email}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
                    <span className="shrink-0 font-semibold text-slate-500">
                      Site Address
                    </span>
                    <span className="max-w-70 text-right font-bold text-slate-800">
                      {project.customer.address || "Not provided"}
                      {project.customer.city?.name
                        ? `, ${project.customer.city.name}`
                        : ""}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Layers size={12} className="text-[#1d6fa4]" />
                  Project Specifications
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      System Capacity
                    </span>
                    <div className="mt-1 text-sm font-bold text-slate-950">
                      {Number(project.systemKw)} kW
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Structure Requirement
                    </span>
                    <div className="mt-1 text-xs font-bold text-slate-950">
                      {project.siteAssessment?.structureRequirement ||
                        "Not set"}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Start Date
                    </span>
                    <div className="mt-1 text-xs font-bold text-slate-950">
                      {formatDate(project.expectedStartDate)}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Completion Date
                    </span>
                    <div className="mt-1 text-xs font-bold text-slate-950">
                      {formatDate(project.expectedCompletionDate)}
                    </div>
                  </div>
                </div>

                {project.notes && (
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Notes
                    </span>
                    <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
                      {project.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <IndianRupee size={12} className="text-[#1d6fa4]" />
                  Payment Snapshot
                </h4>

                {totalAmount > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-slate-500">
                        {latestInvoice ? "Invoice" : "Quotation"}
                      </div>
                      <div className="mt-1 text-xs font-extrabold text-slate-950">
                        {formatCurrency(totalAmount)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-emerald-600">
                        Paid
                      </div>
                      <div className="mt-1 text-xs font-bold text-emerald-700">
                        {formatCurrency(totalPaid)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-amber-600">
                        Pending
                      </div>
                      <div className="mt-1 text-xs font-bold text-amber-700">
                        {formatCurrency(pendingAmount)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        size={15}
                        className="mt-0.5 text-amber-600"
                      />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          No quotation amount found for this project.
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Create an invoice first. This project page will only
                          reflect values from the invoice and payments table.
                        </p>

                        <a
                          href={`/invoices?projectId=${project.id}`}
                          className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
                        >
                          Go to Invoices
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                  Delete Project
                </h4>

                <p className="mt-1 text-[11px] font-semibold leading-5 text-red-700">
                  {/* Use this only for projects created by mistake. The customer will move to
                  the Lost stage. */}
                  Use this only for projects created by mistake. Issued stock
                  will be returned to inventory and the customer will move to
                  the Lost stage.
                </p>

                {!isDeleteOpen ? (
                  <button
                    type="button"
                    onClick={() => setIsDeleteOpen(true)}
                    className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                  >
                    Delete Project
                  </button>
                ) : (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={deleteReason}
                      onChange={(event) => setDeleteReason(event.target.value)}
                      rows={2}
                      placeholder="Reason for deleting this project *"
                      className="w-full resize-none rounded-lg border border-red-200 bg-white px-3 py-2 text-xs outline-none"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={isDeletingProject}
                        onClick={() => {
                          setIsDeleteOpen(false);
                          setDeleteReason("");
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        disabled={isDeletingProject || !deleteReason.trim()}
                        onClick={handleDeleteProject}
                        className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {isDeletingProject ? "Deleting..." : "Confirm Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Compass size={12} className="text-[#1d6fa4]" />
                  Project Timeline
                </h4>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-[11px] font-semibold leading-5 text-blue-800">
                  This section is read-only. Pipeline movement should be handled
                  only from the Pipeline page.
                </div>

                <div className="mt-4 space-y-3">
                  {timelineSteps.map((step, index) => {
                    const isCompleted =
                      project.status === "COMPLETED" ||
                      (currentTimelineIndex >= 0 &&
                        index < currentTimelineIndex);
                    const isActive =
                      project.status !== "COMPLETED" &&
                      index === currentTimelineIndex;

                    return (
                      <div key={step.key} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold ${
                              isCompleted
                                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                : isActive
                                  ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                                  : "border-slate-200 bg-slate-50 text-slate-400"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 size={14} />
                            ) : (
                              index + 1
                            )}
                          </div>

                          {index < timelineSteps.length - 1 && (
                            <div className="h-8 w-px bg-slate-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pb-2">
                          <div
                            className={`text-xs font-bold ${
                              isActive ? "text-[#1d6fa4]" : "text-slate-900"
                            }`}
                          >
                            {step.label}
                          </div>

                          <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                            {isActive
                              ? "Current stage"
                              : isCompleted
                                ? "Completed"
                                : "Upcoming"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Calendar size={12} className="text-[#1d6fa4]" />
                  Installation Records
                </h4>

                {project.installations?.length ? (
                  <div className="space-y-2">
                    {project.installations.map((installation) => (
                      <div
                        key={installation.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-slate-900">
                            {installation.status}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500">
                            {formatDate(installation.installationDate)}
                          </span>
                        </div>

                        {installation.remarks && (
                          <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-600">
                            {installation.remarks}
                          </p>
                        )}

                        {installation.completedAt && (
                          <p className="mt-1 text-[10px] font-bold text-emerald-600">
                            Completed: {formatDateTime(installation.completedAt)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                    No installation record found yet.
                  </div>
                )}
              </div> */}
            </div>
          )}

          {activeTab === "installation" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <Wrench size={12} className="text-[#1d6fa4]" />
                      Site Engineer Installation Progress
                    </h4>
                    <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-500">
                      {/* Shows only work updates submitted by the assigned site
                      engineer. */}
                      Report, stage notes and photos. Admins and managers can
                      edit anytime.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setInstallationProgress(null);
                      setInstallationProgressError("");
                      setInstallationProgressReloadKey((value) => value + 1);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 transition hover:border-[#1d6fa4] hover:text-[#1d6fa4]"
                  >
                    Refresh
                  </button>
                </div>

                {isLoadingInstallationProgress ? (
                  <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-5 text-xs font-bold text-slate-600">
                    <Loader2
                      size={15}
                      className="animate-spin text-[#1d6fa4]"
                    />
                    Loading installation progress...
                  </div>
                ) : installationProgressError ? (
                  <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-xs font-semibold text-red-700">
                    {installationProgressError}
                  </div>
                ) : installationProgress ? (
                  <>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Completed
                        </div>
                        <div className="mt-1 text-sm font-bold text-slate-950">
                          {installationProgress.completedStages}/
                          {installationProgress.totalStages}
                        </div>
                      </div>

                      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-blue-600">
                          Progress
                        </div>
                        <div className="mt-1 text-sm font-bold text-blue-700">
                          {installationProgress.completionPercent}%
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-emerald-600">
                          Updates
                        </div>
                        <div className="mt-1 text-sm font-bold text-emerald-700">
                          {installationProgress.timeline.length}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <span>Installation Completion</span>
                        <span>{installationProgress.completionPercent}%</span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#1d6fa4] transition-all"
                          style={{
                            width: `${installationProgress.completionPercent}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* <div className="mt-5 space-y-3">
                      {completedInstallationStages.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500">
                          No site engineer progress updates found yet.
                        </div>
                      ) : (
                        completedInstallationStages.map((stage) => (
                          <div
                            key={stage.stageId}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs font-bold text-slate-950">
                                  {stage.stageLabel}
                                </div>
                                <div className="mt-1 text-[10px] font-bold text-slate-500">
                                  Last updated: {formatDateTime(stage.latestDate)}
                                </div>
                              </div>

                              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-bold uppercase text-emerald-700">
                                Done
                              </span>
                            </div>

                            <div className="mt-3 space-y-2">
                              {stage.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className="rounded-lg border border-slate-200 bg-white p-3"
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="text-[9px] font-bold uppercase text-slate-500">
                                      {note.mode === "ADD_NOTE"
                                        ? "Additional Note"
                                        : "Stage Completed"}
                                    </span>
                                    <span className="text-[9px] font-bold text-slate-500">
                                      {formatDateTime(note.date)}
                                    </span>
                                  </div>

                                  <p className="mt-2 text-xs font-semibold leading-5 text-slate-700">
                                    {note.remarks || "No remarks added."}
                                  </p>

                                  <p className="mt-2 text-[10px] font-bold text-slate-500">
                                    Updated by {note.updatedBy?.name || "Unknown user"}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {photosOfStage(stage.stageId).length > 0 && (
                              <div className="mt-3">
                                <div className="mb-1.5 text-[9px] font-bold uppercase text-slate-500">
                                  Photos ({photosOfStage(stage.stageId).length})
                                </div>

                                <div className="grid grid-cols-4 gap-2">
                                  {photosOfStage(stage.stageId).map((photo) => (
                                    <a
                                      key={photo.id}
                                      href={photo.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      title={`${photo.uploadedByName} · ${formatDateTime(photo.createdAt)}`}
                                    >
                                      <img
                                        src={photo.url}
                                        alt={photo.fileName}
                                        className="h-16 w-full rounded-lg border border-slate-200 object-cover"
                                      />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div> */}
                    <div className="mt-5">
                      <ProjectWorkPanel
                        key={`${project.id}-${installationProgressReloadKey}`}
                        projectId={project.id}
                        systemKw={String(project.systemKw)}
                        invoiceNumber={
                          project.invoices?.[0]?.invoiceNumber ?? null
                        }
                        customer={{
                          name: project.customer.name,
                          phone: project.customer.phone,
                          address: project.customer.address,
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500">
                    Open this tab to load installation progress.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "materials" && (
            <div className="space-y-5">
              {/* SECTION 1: USED MATERIALS (FROM INVENTORY STOCK OUT) */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-800">
                    <Truck size={14} className="text-blue-600" />
                    Used Materials (Stock Out)
                  </h4>
                  {usedMaterialsSummary.length > 0 && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-100">
                      {usedMaterialsSummary.length} Material
                      {usedMaterialsSummary.length > 1 ? "s" : ""} Issued
                    </span>
                  )}
                </div>

                {usedMaterialsSummary.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                    <Truck size={24} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-600">
                      No materials have been issued to this project yet.
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Materials issued via Inventory Stock Out will
                      automatically appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-3 py-2.5 font-bold">Material</th>
                          <th className="px-3 py-2.5 font-bold">
                            Brand & Category
                          </th>
                          <th className="px-3 py-2.5 text-right font-bold">
                            Quantity Used
                          </th>
                          <th className="px-3 py-2.5 text-right font-bold">
                            Last Stock Out
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {usedMaterialsSummary.map((mat) => (
                          <tr
                            key={mat.materialId}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="px-3 py-2.5 font-bold text-slate-900">
                              {mat.name}
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">
                              <span className="inline-flex items-center gap-1 font-semibold text-[11px]">
                                <span className="rounded bg-violet-50 text-violet-700 px-1.5 py-0.5 border border-violet-100">
                                  {mat.brandName}
                                </span>
                                <span className="rounded bg-blue-50 text-blue-700 px-1.5 py-0.5 border border-blue-100">
                                  {mat.categoryName}
                                </span>
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right font-black text-slate-900 text-sm">
                              {formatQty(mat.totalQty)}{" "}
                              <span className="text-[11px] font-bold text-slate-500">
                                {mat.unit}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                              {formatDateTime(mat.lastStockOutAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* SECTION 2: STOCK OUT TRANSACTIONS BREAKDOWN / HISTORY */}
              {project?.materialIssues && project.materialIssues.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-800">
                    <History size={14} className="text-slate-600" />
                    Stock Out History ({project.materialIssues.length} Dispatch
                    {project.materialIssues.length > 1 ? "es" : ""})
                  </h4>

                  <div className="space-y-3">
                    {project.materialIssues.map((issue) => (
                      <div
                        key={issue.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-slate-900 text-white font-mono text-[10px] font-bold px-2 py-0.5">
                              {issue.issueNumber}
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              {formatDateTime(issue.issuedAt)}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 font-semibold">
                            Issued by{" "}
                            <span className="font-bold text-slate-700">
                              {issue.issuedBy?.name || "Admin"}
                            </span>
                          </div>
                        </div>

                        {/* Logistics & receiver info */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase block">
                              Vehicle No:
                            </span>
                            <span className="font-bold text-slate-800">
                              {issue.deliveryVehicleNo || "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase block">
                              Driver:
                            </span>
                            <span className="font-semibold text-slate-800">
                              {issue.deliveryPersonName || "—"}{" "}
                              {issue.deliveryPersonPhone
                                ? `(${issue.deliveryPersonPhone})`
                                : ""}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase block">
                              Receiver:
                            </span>
                            <span className="font-semibold text-slate-800">
                              {issue.receivedByName || "—"}{" "}
                              {issue.receivedByPhone
                                ? `(${issue.receivedByPhone})`
                                : ""}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase block">
                              Delivery Address:
                            </span>
                            <span className="font-semibold text-slate-800 truncate block">
                              {issue.deliveryAddress || "—"}
                            </span>
                          </div>
                        </div>

                        {issue.remarks && (
                          <div className="text-[11px] text-slate-600 bg-amber-50/60 border border-amber-100 rounded-md p-1.5">
                            <span className="font-bold text-amber-800">
                              Remarks:
                            </span>{" "}
                            {issue.remarks}
                          </div>
                        )}

                        {/* Items in this issue */}
                        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100 text-[9px] uppercase tracking-wider text-slate-500">
                              <tr>
                                <th className="px-2.5 py-1.5 font-bold">
                                  Item Issued
                                </th>
                                <th className="px-2.5 py-1.5 text-right font-bold">
                                  Qty
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {issue.items.map((item) => (
                                <tr key={item.id}>
                                  {/* <td className="px-2.5 py-1.5 font-bold text-slate-800">
                                    {item.inventory?.material?.name || "Material"}
                                  </td> */}
                                  <td className="px-2.5 py-1.5 font-bold text-slate-800">
                                    {item.inventory?.material?.name ||
                                      "Material"}

                                    {(item as any).serials?.length > 0 && (
                                      <div className="mt-1.5 space-y-1">
                                        {(item as any).serials.map(
                                          (serial: any) => (
                                            <div
                                              key={serial.id}
                                              className="font-mono text-[10px] font-semibold text-slate-700"
                                            >
                                              {serial.correctedSerialNumber ? (
                                                <div className="rounded border border-amber-200 bg-amber-50 px-1.5 py-1 text-amber-800">
                                                  <div>
                                                    <span className="font-sans text-slate-500">
                                                      Admin entered:{" "}
                                                    </span>
                                                    <span className="line-through">
                                                      {serial.serialNumber}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-sans text-slate-500">
                                                      Corrected to:{" "}
                                                    </span>
                                                    {
                                                      serial.correctedSerialNumber
                                                    }
                                                  </div>
                                                  <div className="font-sans text-[9px] text-amber-700">
                                                    Changed by{" "}
                                                    {serial.correctedBy?.name ||
                                                      "Unknown"}{" "}
                                                    ·{" "}
                                                    {formatDateTime(
                                                      serial.correctedAt,
                                                    )}
                                                  </div>
                                                </div>
                                              ) : (
                                                <span>
                                                  {serial.serialNumber}
                                                </span>
                                              )}
                                            </div>
                                          ),
                                        )}
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-right font-black text-slate-900">
                                    {formatQty(Number(item.issuedQty))}{" "}
                                    <span className="text-[10px] text-slate-500 font-normal">
                                      {item.inventory?.material?.unit || ""}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3: MATERIAL RECONCILIATION */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <PackageCheck size={12} className="text-[#1d6fa4]" />
                  Material Reconciliation
                </h4>

                {!canShowReconciliation ? (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <div>
                        <div className="text-xs font-bold text-amber-800">
                          Reconciliation is not required yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Material reconciliation should be handled after
                          installation is completed.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : project.materialReconciliations?.length ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-3 py-2 font-bold">Material</th>
                          <th className="px-3 py-2 text-right font-bold">
                            Req.
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Issued
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Used
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Remain
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100 bg-white">
                        {project.materialReconciliations.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2">
                              <div className="font-bold text-slate-900">
                                {item.material.name}
                              </div>
                              <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                                {item.material.brand.name} ·{" "}
                                {item.material.category.name}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.requiredQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.issuedQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.usedQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-900">
                              {formatQty(Number(item.remainingQty))}{" "}
                              <span className="text-[10px] text-slate-500">
                                {item.material.unit}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                    No material reconciliation records found for this project.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <DollarSign size={12} className="text-[#1d6fa4]" />
                  Payment Details
                </h4>

                {totalAmount <= 0 ? (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <Receipt size={15} className="mt-0.5 text-amber-600" />
                      <div>
                        <div className="text-xs font-bold text-amber-800">
                          Invoice not created yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Payment details cannot be calculated until an invoice
                          exists for this project.
                        </p>

                        <a
                          href={`/invoices?projectId=${project.id}`}
                          className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
                        >
                          Go to Invoices
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          {latestInvoice
                            ? "Invoice Amount"
                            : "Quotation Amount"}
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {formatCurrency(totalAmount)}
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-emerald-600">
                          Paid
                        </div>
                        <div className="mt-1 text-xs font-bold text-emerald-700">
                          {formatCurrency(totalPaid)}
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-amber-600">
                          Pending
                        </div>
                        <div className="mt-1 text-xs font-bold text-amber-700">
                          {formatCurrency(pendingAmount)}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[9px] font-bold uppercase text-slate-500">
                            Latest Invoice
                          </div>
                          <div className="mt-1 text-xs font-extrabold text-slate-950">
                            {latestInvoice
                              ? latestInvoice.invoiceNumber
                              : "No invoice yet"}
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase ${
                            paymentStatus === "Fully Paid"
                              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                              : paymentStatus === "Partially Paid"
                                ? "border-amber-100 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-white text-slate-600"
                          }`}
                        >
                          {paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Payment History
                      </div>

                      {projectPayments.length ? (
                        <div className="divide-y divide-slate-100">
                          {projectPayments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex items-center justify-between gap-3 px-3 py-2"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                  <CreditCard size={14} />
                                </div>

                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-slate-900">
                                    {payment.paymentMode.replaceAll("_", " ")}
                                  </div>
                                  <div className="truncate text-[10px] font-semibold text-slate-500">
                                    {payment.transactionId ||
                                      "No transaction ID"}{" "}
                                    · {formatDate(payment.paidAt)}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 text-xs font-bold text-emerald-700">
                                {formatCurrency(Number(payment.amount))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs font-semibold text-slate-500">
                          No payment records found for this project.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === "team" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Users size={12} className="text-[#1d6fa4]" />
                  Team Management
                </h4>

                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Assigned Site Engineer
                    </label>

                    <select
                      value={project.assignedEngineerId || ""}
                      disabled={isSavingEngineer}
                      onChange={(event) =>
                        handleEngineerChange(event.target.value)
                      }
                      className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-xs font-bold text-slate-800 outline-none transition focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      style={selectArrowStyle}
                    >
                      <option value="">Unassigned</option>

                      {engineers.map((engineer) => (
                        <option key={engineer.id} value={engineer.id}>
                          {engineer.name}
                        </option>
                      ))}
                    </select>

                    {isSavingEngineer && (
                      <p className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-[#1d6fa4]">
                        <Loader2 size={11} className="animate-spin" />
                        Updating site engineer...
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Assigned Site Assessor
                    </label>

                    <select
                      value={project.customer.siteAssessorId || ""}
                      disabled={isSavingSiteAssessor}
                      onChange={(event) =>
                        handleSiteAssessorChange(event.target.value)
                      }
                      className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-xs font-bold text-slate-800 outline-none transition focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      style={selectArrowStyle}
                    >
                      <option value="">Unassigned</option>

                      {siteAssessors.map((siteAssessor) => (
                        <option key={siteAssessor.id} value={siteAssessor.id}>
                          {siteAssessor.name}
                        </option>
                      ))}
                    </select>

                    {isSavingSiteAssessor && (
                      <p className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-[#1d6fa4]">
                        <Loader2 size={11} className="animate-spin" />
                        Updating site assessor...
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-3 rounded-xl border border-slate-100 bg-white p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Current Assignments
                  </div>

                  {project.assignedEngineer ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d6fa4]/10 text-xs font-bold text-[#1d6fa4]">
                          {project.assignedEngineer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Site Engineer
                          </div>

                          <div className="truncate text-xs font-bold text-slate-900">
                            {project.assignedEngineer.name}
                          </div>

                          <div className="truncate text-[10px] font-semibold text-slate-500">
                            {project.assignedEngineer.email ||
                              "No email provided"}
                          </div>
                        </div>
                      </div>

                      <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-bold uppercase text-emerald-700">
                        Assigned
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <UserCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <div className="text-xs font-bold text-amber-800">
                          No site engineer assigned
                        </div>

                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Select a site engineer above to assign this project.
                        </p>
                      </div>
                    </div>
                  )}

                  {project.customer.siteAssessor ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                          {project.customer.siteAssessor.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Site Assessor
                          </div>

                          <div className="truncate text-xs font-bold text-slate-900">
                            {project.customer.siteAssessor.name}
                          </div>

                          <div className="truncate text-[10px] font-semibold text-slate-500">
                            {project.customer.siteAssessor.email ||
                              "No email provided"}
                          </div>
                        </div>
                      </div>

                      <span className="rounded-full border border-violet-100 bg-violet-50 px-2 py-1 text-[9px] font-bold uppercase text-violet-700">
                        Assigned
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <UserCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <div className="text-xs font-bold text-amber-800">
                          No site assessor assigned
                        </div>

                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Select a site assessor above to assign this customer.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {engineers.length === 0 && (
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-semibold text-red-700">
                    No active site engineers found. Create or activate a
                    SITE_ENGINEER user first.
                  </div>
                )}

                {siteAssessors.length === 0 && (
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-semibold text-red-700">
                    No active site assessors found. Create or activate a
                    SITE_ASSESSOR user first.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "contractors" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Contractor / Outsourced Work
                    </h4>

                    <p className="mt-1 text-[11px] font-semibold text-slate-500">
                      Track external contractors and the work assigned to them.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetContractorForm();
                      setIsContractorFormOpen(true);
                    }}
                    className="rounded-lg bg-[#1d6fa4] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#15537c]"
                  >
                    Add Contractor
                  </button>
                </div>

                {isContractorFormOpen && (
                  <form
                    onSubmit={handleSaveContractor}
                    className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={contractorForm.workType}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            workType: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <option value="STRUCTURE_FITTING">
                          Structure Fitting
                        </option>
                        <option value="WIRING">Wiring</option>
                        <option value="ELECTRICAL">Electrical</option>
                        <option value="OTHER">Other</option>
                      </select>

                      <input
                        value={contractorForm.contractorName}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            contractorName: event.target.value,
                          }))
                        }
                        placeholder="Contractor name *"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        required
                      />

                      <input
                        value={contractorForm.companyName}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            companyName: event.target.value,
                          }))
                        }
                        placeholder="Company name"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />

                      <input
                        value={contractorForm.phone}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            phone: event.target.value,
                          }))
                        }
                        placeholder="Phone number"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />

                      <div className="space-y-1.5">
                        <label
                          htmlFor="startDate"
                          className="block text-[10px] ml-2 font-bold uppercase tracking-wider text-slate-500"
                        >
                          Start Date
                        </label>

                        <input
                          type="date"
                          id="startDate"
                          value={contractorForm.startedAt}
                          onChange={(event) =>
                            setContractorForm((previous) => ({
                              ...previous,
                              startedAt: event.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="endDate"
                          className="block text-[10px] ml-2 font-bold uppercase tracking-wider text-slate-500"
                        >
                          End Date
                        </label>

                        <input
                          type="date"
                          id="endDate"
                          value={contractorForm.completedAt}
                          min={contractorForm.startedAt || undefined}
                          onChange={(event) =>
                            setContractorForm((previous) => ({
                              ...previous,
                              completedAt: event.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#1d6fa4]"
                        />
                      </div>

                      {/* <input
                        type="date"
                        id="startDate"
                        value={contractorForm.startedAt}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            startedAt: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />

                      <input
                        type="date"
                        id="endDate"
                        value={contractorForm.completedAt}
                        min={contractorForm.startedAt || undefined}
                        onChange={(event) =>
                          setContractorForm((previous) => ({
                            ...previous,
                            completedAt: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      /> */}
                    </div>

                    <textarea
                      value={contractorForm.workDescription}
                      onChange={(event) =>
                        setContractorForm((previous) => ({
                          ...previous,
                          workDescription: event.target.value,
                        }))
                      }
                      placeholder="Clearly describe the work assigned..."
                      rows={3}
                      className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />

                    <input
                      value={contractorForm.address}
                      onChange={(event) =>
                        setContractorForm((previous) => ({
                          ...previous,
                          address: event.target.value,
                        }))
                      }
                      placeholder="Contractor address"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />

                    <textarea
                      value={contractorForm.remarks}
                      onChange={(event) =>
                        setContractorForm((previous) => ({
                          ...previous,
                          remarks: event.target.value,
                        }))
                      }
                      placeholder="Remarks"
                      rows={2}
                      className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          resetContractorForm();
                          setIsContractorFormOpen(false);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSavingContractor}
                        className="rounded-lg bg-[#1d6fa4] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                      >
                        {isSavingContractor
                          ? "Saving..."
                          : editingContractorId
                            ? "Update Work"
                            : "Add Work"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {project.contractorWorks?.length ? (
                project.contractorWorks.map((work) => (
                  <div
                    key={work.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-slate-950">
                          {work.contractorName}
                        </div>

                        <div className="mt-1 text-[10px] font-bold uppercase text-[#1d6fa4]">
                          {work.workType.replaceAll("_", " ")}
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase ${
                          work.completedAt
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {work.completedAt ? "Completed" : "In Progress"}
                      </span>
                    </div>

                    {work.companyName && (
                      <p className="mt-2 text-[11px] font-semibold text-slate-600">
                        {work.companyName}
                      </p>
                    )}

                    {work.workDescription && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Work Description
                        </div>
                        <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
                          {work.workDescription}
                        </p>
                      </div>
                    )}

                    {work.remarks && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Remarks
                        </div>
                        <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
                          {work.remarks}
                        </p>
                      </div>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="font-bold text-slate-500">
                          Started:
                        </span>{" "}
                        {formatDate(work.startedAt)}
                      </div>

                      <div>
                        <span className="font-bold text-slate-500">
                          Completed:
                        </span>{" "}
                        {formatDate(work.completedAt)}
                      </div>

                      <div>
                        <span className="font-bold text-slate-500">Phone:</span>{" "}
                        {work.phone || "Not provided"}
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditContractor(work)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-bold text-slate-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setContractorToDelete({
                            id: work.id,
                            name: work.contractorName,
                          })
                        }
                        className="rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-[10px] font-bold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-xs font-semibold text-slate-500">
                  No contractor work has been assigned to this project.
                </div>
              )}
            </div>
          )}

          {activeTab === "siteAssessment" && (
            <div className="space-y-4">
              {project.siteAssessment ? (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <CheckCircle2 size={13} className="text-[#1d6fa4]" />
                          Site Assessment
                        </h4>

                        <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-500">
                          Read-only site assessment information submitted by the
                          site assessor.
                        </p>
                      </div>

                      <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-bold uppercase text-emerald-700">
                        Completed
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Building Owner
                        </div>
                        <div className="mt-1 text-xs font-extrabold text-slate-950">
                          {project.siteAssessment.buildingOwnerName ||
                            "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Area
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.area || "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Entrance Facing
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.entranceFacing ||
                            "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Number of Floors
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.numberOfFloors ??
                            "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Roof Area
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.roofAreaSqFt
                            ? `${project.siteAssessment.roofAreaSqFt} sq. ft.`
                            : "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-blue-600">
                          Recommended Capacity
                        </div>
                        <div className="mt-1 text-xs font-bold text-blue-700">
                          {project.siteAssessment.recommendedSystemCapacity ||
                            "Not provided"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <Layers size={12} className="text-[#1d6fa4]" />
                      Electrical and Equipment Placement
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <span className="shrink-0 font-semibold text-slate-500">
                          Main Box Location
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {project.siteAssessment.mainBoxLocation ||
                            "Not provided"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <span className="shrink-0 font-semibold text-slate-500">
                          Inverter Placement
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {project.siteAssessment.inverterPlacement ||
                            "Not provided"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <span className="shrink-0 font-semibold text-slate-500">
                          Earth Pit Space
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {project.siteAssessment.earthPitSpace ||
                            "Not provided"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="shrink-0 font-semibold text-slate-500">
                          Panel Uploading
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {project.siteAssessment.panelUploadingFeasibility ||
                            "Not provided"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <Wrench size={12} className="text-[#1d6fa4]" />
                      Structure Details
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Structure Requirement
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.structureRequirement ||
                            "Not provided"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Structure Direction
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-950">
                          {project.siteAssessment.structureDirection ||
                            "Not provided"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-amber-600">
                        Shadow Issue
                      </div>
                      <p className="mt-1 text-xs font-semibold leading-5 text-amber-800">
                        {project.siteAssessment.shadowIssue ||
                          "No information provided"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <UserCheck size={12} className="text-[#1d6fa4]" />
                      Instructions and Assessment Notes
                    </h4>

                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Customer Instructions
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs font-semibold leading-5 text-slate-700">
                          {project.siteAssessment.customerInstructions ||
                            "No instructions added"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Assessment Notes
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs font-semibold leading-5 text-slate-700">
                          {project.siteAssessment.transitionNote ||
                            "No notes added"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <User size={12} className="text-[#1d6fa4]" />
                      Assessment Completion
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between gap-4">
                        <span className="font-semibold text-slate-500">
                          Assessed By
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {project.siteAssessment.assessedBy?.name ||
                            "Unknown assessor"}
                        </span>
                      </div>

                      {project.siteAssessment.assessedBy?.email && (
                        <div className="flex justify-between gap-4">
                          <span className="font-semibold text-slate-500">
                            Assessor Email
                          </span>
                          <span className="text-right font-bold text-slate-900">
                            {project.siteAssessment.assessedBy.email}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
                        <span className="font-semibold text-slate-500">
                          Completed Date
                        </span>
                        <span className="text-right font-bold text-slate-900">
                          {formatDateTime(project.siteAssessment.completedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <AlertTriangle size={18} />
                  </div>

                  <div className="mt-3 text-xs font-bold text-slate-900">
                    Site assessment not completed
                  </div>

                  <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-500">
                    The assigned site assessor has not submitted the site
                    assessment for this project yet.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {contractorToDelete && (
        <div className="fixed inset-0 z-999 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Close delete confirmation"
            onClick={() => {
              if (!isDeletingContractor) {
                setContractorToDelete(null);
              }
            }}
            className="absolute inset-0 cursor-default border-none bg-black/50 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-contractor-title"
            className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  id="delete-contractor-title"
                  className="text-md font-bold text-slate-950"
                >
                  Delete contractor work?
                </h3>

                <p className="mt-2 text-xs font-semibold leading-5 text-slate-600">
                  Are you sure you want to delete the contractor work assigned
                  to{" "}
                  <span className="font-bold text-slate-900">
                    {contractorToDelete.name}
                  </span>
                  ?
                </p>

                <p className="mt-2 text-[11px] font-semibold text-red-600">
                  This action cannot be undone.
                </p>
              </div>

              <button
                type="button"
                disabled={isDeletingContractor}
                onClick={() => setContractorToDelete(null)}
                className="rounded-lg border-none bg-transparent p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingContractor}
                onClick={() => setContractorToDelete(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeletingContractor}
                onClick={handleDeleteContractor}
                className="inline-flex min-w-25 items-center justify-center gap-2 rounded-lg border border-red-600 bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeletingContractor ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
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
