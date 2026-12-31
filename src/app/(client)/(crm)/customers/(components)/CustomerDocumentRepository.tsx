// src\app\(client)\(crm)\customers\(components)\CustomerDocumentRepository.tsx
"use client";

import { useState, useMemo } from "react";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  CheckCheck,
  Truck,
  X,
  Calendar,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import {
  type CustomerDetail,
  // type ProjectDetail,
  type SiteAssessment,
  type CompletionReport,
  type MaterialIssue,
} from "./CustomerDetailTabs";
import DispatchSlipModal, {
  type DispatchSlipData,
} from "../../inventory/(components)/DispatchSlipModal";

export type DocumentTypeCategory =
  | "SITE_ASSESSMENT"
  | "COMPLETION_REPORT"
  | "STOCK_OUT_SLIP";

export interface RepositoryItem {
  id: string;
  documentType: DocumentTypeCategory;
  documentTypeName: string;
  documentName: string;
  projectCode: string;
  projectName: string;
  projectId?: string;
  isAvailable: boolean;
  createdAt: string | null;
  detailsSummary: string;
  detailPills: Array<{ label: string; value: string }>;
  rawRecord?: SiteAssessment | CompletionReport | MaterialIssue | null;
}

interface CustomerDocumentRepositoryProps {
  customer: CustomerDetail;
}

export default function CustomerDocumentRepository({
  customer,
}: CustomerDocumentRepositoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedProject, setSelectedProject] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [selectedDispatchSlip, setSelectedDispatchSlip] =
    useState<DispatchSlipData | null>(null);

  const handleViewDispatchSlip = (item: RepositoryItem) => {
    const issue = item.rawRecord as MaterialIssue;

    if (!issue) return;

    const project = customer.projects?.find((p) => p.id === item.projectId);

    const slipData: DispatchSlipData = {
      issueNumber: issue.issueNumber,
      issuedAt: issue.issuedAt,

      projectCode: project?.projectCode || item.projectCode,
      projectName: project?.projectName || item.projectName,

      customerName: customer.name,
      customerPhone: customer.phone || "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      deliveryAddress: (customer as any).address || "",

      deliveryVehicleNo: issue.deliveryVehicleNo || "",
      deliveryPersonName: issue.deliveryPersonName || "",
      deliveryPersonPhone: issue.deliveryPersonPhone || "",

      receivedByName: issue.receivedByName || "",
      receivedByPhone: issue.receivedByPhone || "",

      remarks: issue.remarks || "",
      issuedByName: issue.issuedBy?.name || "",

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items: (issue.items || []).map((item: any) => ({
        id: item.id,
        materialName: item.inventory?.material?.name || "Unknown Material",
        categoryName: item.inventory?.category?.name || "",
        brandName: item.inventory?.brand?.name || "",
        unit: item.inventory?.material?.unit || "",
        issuedQty: String(item.issuedQty || 0),
        usedQty: String(item.usedQty || 0),
        returnedQty: String(item.returnedQty || 0),
      })),
    };

    setSelectedDispatchSlip(slipData);
  };

  // Modal preview state
  const [previewItem, setPreviewItem] = useState<RepositoryItem | null>(null);

  // 1. Build unified document list across all customer projects and customer-level records
  const repositoryItems = useMemo<RepositoryItem[]>(() => {
    const items: RepositoryItem[] = [];
    const projects = customer.projects || [];

    // Track which assessment IDs and completion report IDs are mapped to projects
    const mappedAssessmentIds = new Set<string>();
    const mappedCompletionIds = new Set<string>();

    // Process each project
    projects.forEach((p) => {
      const code = p.projectCode || "N/A";
      const name = p.projectName || "Solar Project";

      // --- DOCUMENT 1: Site Assessment Report ---
      if (p.siteAssessment) {
        mappedAssessmentIds.add(p.siteAssessment.id);
        const a = p.siteAssessment;
        items.push({
          id: `site-assess-${a.id}`,
          documentType: "SITE_ASSESSMENT",
          documentTypeName: "Site Assessment Report",
          documentName: `Site Assessment Report - ${code}`,
          projectCode: code,
          projectName: name,
          projectId: p.id,
          isAvailable: true,
          createdAt: a.completedAt || a.createdAt || null,
          detailsSummary: `${a.recommendedSystemCapacity || "Custom"} · ${
            a.roofAreaSqFt ? `${a.roofAreaSqFt} sq.ft` : "Roof Surveyed"
          } · ${a.assessedBy?.name || "Assessor"}`,
          detailPills: [
            { label: "Capacity", value: a.recommendedSystemCapacity || "—" },
            {
              label: "Roof Area",
              value: a.roofAreaSqFt ? `${a.roofAreaSqFt} sq.ft` : "—",
            },
            {
              label: "Facing",
              value: a.entranceFacing || a.structureDirection || "—",
            },
            { label: "Assessor", value: a.assessedBy?.name || "—" },
          ],
          rawRecord: a,
        });
      } else {
        items.push({
          id: `site-assess-missing-${p.id}`,
          documentType: "SITE_ASSESSMENT",
          documentTypeName: "Site Assessment Report",
          documentName: `Site Assessment Report - ${code}`,
          projectCode: code,
          projectName: name,
          projectId: p.id,
          isAvailable: false,
          createdAt: null,
          detailsSummary: "Site assessment not completed for this project",
          detailPills: [
            { label: "Status", value: "Survey Pending" },
            {
              label: "System Size",
              value: p.systemKw ? `${p.systemKw} kW` : "—",
            },
          ],
          rawRecord: null,
        });
      }

      // --- DOCUMENT 2: Project Completion Report ---
      if (p.completionReports && p.completionReports.length > 0) {
        p.completionReports.forEach((r, idx) => {
          mappedCompletionIds.add(r.id);
          const suffix = p.completionReports.length > 1 ? ` (V${idx + 1})` : "";
          items.push({
            id: `completion-${r.id}`,
            documentType: "COMPLETION_REPORT",
            documentTypeName: "Project Completion Report",
            documentName: `Completion Report - ${code}${suffix}`,
            projectCode: code,
            projectName: name,
            projectId: p.id,
            isAvailable: true,
            createdAt:
              r.completedAt || r.installationDate || r.createdAt || null,
            detailsSummary: `${r.systemType} · ${
              r.systemCapacity || r.capacity
            } · ${r.totalPanels ? `${r.totalPanels} panels` : "Commissioned"} · ${
              r.siteInChargeName || r.siteEngineer?.name || "Engineer"
            }`,
            detailPills: [
              { label: "Type", value: r.systemType || "—" },
              {
                label: "Capacity",
                value: r.systemCapacity || r.capacity || "—",
              },
              {
                label: "Panels",
                value: r.totalPanels ? `${r.totalPanels} modules` : "—",
              },
              {
                label: "Engineer",
                value: r.siteInChargeName || r.siteEngineer?.name || "—",
              },
            ],
            rawRecord: r,
          });
        });
      } else {
        items.push({
          id: `completion-missing-${p.id}`,
          documentType: "COMPLETION_REPORT",
          documentTypeName: "Project Completion Report",
          documentName: `Completion Report - ${code}`,
          projectCode: code,
          projectName: name,
          projectId: p.id,
          isAvailable: false,
          createdAt: null,
          detailsSummary: "Commissioning report not submitted for this project",
          detailPills: [
            { label: "Status", value: "Commissioning Pending" },
            { label: "Project Status", value: p.status || "In Progress" },
          ],
          rawRecord: null,
        });
      }

      // --- DOCUMENT 3: Stock Out Slip (Delivery Challan) ---
      if (p.materialIssues && p.materialIssues.length > 0) {
        p.materialIssues.forEach((issue) => {
          const itemCount = issue.items?.length || 0;
          items.push({
            id: `stockout-${issue.id}`,
            documentType: "STOCK_OUT_SLIP",
            documentTypeName: "Stock Out Slip (Delivery Challan)",
            documentName: `Delivery Challan (${issue.issueNumber})`,
            projectCode: code,
            projectName: name,
            projectId: p.id,
            isAvailable: true,
            createdAt: issue.issuedAt,
            detailsSummary: `Challan #${issue.issueNumber} · ${itemCount} materials dispatched · ${
              issue.deliveryVehicleNo
                ? `Vehicle: ${issue.deliveryVehicleNo}`
                : "Dispatched"
            }`,
            detailPills: [
              { label: "Challan #", value: issue.issueNumber },
              { label: "Materials", value: `${itemCount} items` },
              {
                label: "Transporter",
                value: issue.deliveryPersonName || "Direct Dispatch",
              },
              { label: "Vehicle", value: issue.deliveryVehicleNo || "—" },
            ],
            rawRecord: issue,
          });
        });
      } else {
        items.push({
          id: `stockout-missing-${p.id}`,
          documentType: "STOCK_OUT_SLIP",
          documentTypeName: "Stock Out Slip (Delivery Challan)",
          documentName: `Stock Out Slip - ${code}`,
          projectCode: code,
          projectName: name,
          projectId: p.id,
          isAvailable: false,
          createdAt: null,
          detailsSummary:
            "No material dispatch / stock out slips generated yet",
          detailPills: [
            { label: "Status", value: "No Dispatch Recorded" },
            { label: "Project Code", value: code },
          ],
          rawRecord: null,
        });
      }
    });

    // Check for any customer-level assessments not yet linked to a project
    if (customer.siteAssessments && customer.siteAssessments.length > 0) {
      customer.siteAssessments.forEach((a) => {
        if (!mappedAssessmentIds.has(a.id)) {
          items.push({
            id: `site-assess-customer-${a.id}`,
            documentType: "SITE_ASSESSMENT",
            documentTypeName: "Site Assessment Report",
            documentName: `Site Assessment Report (Pre-Project Lead)`,
            projectCode: "Pre-Project",
            projectName: a.buildingOwnerName || "Initial Survey",
            isAvailable: true,
            createdAt: a.completedAt || a.createdAt || null,
            detailsSummary: `${a.recommendedSystemCapacity || "Custom"} · ${
              a.roofAreaSqFt ? `${a.roofAreaSqFt} sq.ft` : "Surveyed"
            } · ${a.assessedBy?.name || "Assessor"}`,
            detailPills: [
              { label: "Capacity", value: a.recommendedSystemCapacity || "—" },
              { label: "Area", value: a.area || "—" },
              { label: "Assessor", value: a.assessedBy?.name || "—" },
            ],
            rawRecord: a,
          });
        }
      });
    }

    // Check for any customer-level completion reports
    if (customer.completionReports && customer.completionReports.length > 0) {
      customer.completionReports.forEach((r) => {
        if (!mappedCompletionIds.has(r.id)) {
          items.push({
            id: `completion-customer-${r.id}`,
            documentType: "COMPLETION_REPORT",
            documentTypeName: "Project Completion Report",
            documentName: `Completion Report (Customer Level)`,
            projectCode: "Customer Level",
            projectName: r.systemType || "Commissioning",
            isAvailable: true,
            createdAt:
              r.completedAt || r.installationDate || r.createdAt || null,
            detailsSummary: `${r.systemType} · ${
              r.systemCapacity || r.capacity
            } · ${r.siteInChargeName || "Completed"}`,
            detailPills: [
              { label: "Type", value: r.systemType || "—" },
              {
                label: "Capacity",
                value: r.systemCapacity || r.capacity || "—",
              },
            ],
            rawRecord: r,
          });
        }
      });
    }

    return items;
  }, [customer]);

  // 2. Metrics for KPI Header
  const metrics = useMemo(() => {
    const total = repositoryItems.length;
    const available = repositoryItems.filter((i) => i.isAvailable).length;

    const siteAssessments = repositoryItems.filter(
      (i) => i.documentType === "SITE_ASSESSMENT",
    );
    const siteAssessmentsAvail = siteAssessments.filter(
      (i) => i.isAvailable,
    ).length;

    const completionReports = repositoryItems.filter(
      (i) => i.documentType === "COMPLETION_REPORT",
    );
    const completionReportsAvail = completionReports.filter(
      (i) => i.isAvailable,
    ).length;

    const stockOutSlips = repositoryItems.filter(
      (i) => i.documentType === "STOCK_OUT_SLIP",
    );
    const stockOutSlipsAvail = stockOutSlips.filter(
      (i) => i.isAvailable,
    ).length;

    return {
      total,
      available,
      siteAssessmentsAvail,
      siteAssessmentsTotal: siteAssessments.length,
      completionReportsAvail,
      completionReportsTotal: completionReports.length,
      stockOutSlipsAvail,
      stockOutSlipsTotal: stockOutSlips.length,
    };
  }, [repositoryItems]);

  // 3. Filtered items
  const filteredItems = useMemo(() => {
    return repositoryItems.filter((item) => {
      // Type filter
      if (selectedType !== "ALL" && item.documentType !== selectedType) {
        return false;
      }
      // Project filter
      if (selectedProject !== "ALL" && item.projectCode !== selectedProject) {
        return false;
      }
      // Status filter
      if (selectedStatus === "AVAILABLE" && !item.isAvailable) return false;
      if (selectedStatus === "NOT_AVAILABLE" && item.isAvailable) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.documentName.toLowerCase().includes(q);
        const matchesProject =
          item.projectCode.toLowerCase().includes(q) ||
          item.projectName.toLowerCase().includes(q);
        const matchesSummary = item.detailsSummary.toLowerCase().includes(q);
        const matchesType = item.documentTypeName.toLowerCase().includes(q);
        return matchesName || matchesProject || matchesSummary || matchesType;
      }

      return true;
    });
  }, [
    repositoryItems,
    selectedType,
    selectedProject,
    selectedStatus,
    searchQuery,
  ]);

  // Unique projects list for filter dropdown
  const uniqueProjectCodes = useMemo(() => {
    const set = new Set<string>();
    customer.projects?.forEach((p) => {
      if (p.projectCode) set.add(p.projectCode);
    });
    return Array.from(set);
  }, [customer.projects]);

  // 4. Download handler for PDF
  const handleDownloadPdf = async (item: RepositoryItem) => {
    if (!item.isAvailable || !item.rawRecord) {
      toast.error("Document is not available for download.");
      return;
    }

    setDownloadingId(item.id);
    let typeParam = "";
    if (item.documentType === "SITE_ASSESSMENT") typeParam = "site-assessment";
    else if (item.documentType === "COMPLETION_REPORT")
      typeParam = "completion-report";
    else if (item.documentType === "STOCK_OUT_SLIP") typeParam = "stock-out";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recordId = (item.rawRecord as any).id;
    const downloadToastId = toast.loading(
      `Generating PDF for ${item.documentName}...`,
    );

    try {
      const res = await fetch(
        `/api/documents/export/pdf?type=${typeParam}&id=${recordId}`,
      );

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          errJson.error || `Download failed with status ${res.status}`,
        );
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Extract filename from header or construct fallback
      const contentDisposition = res.headers.get("content-disposition");
      let downloadName = `${item.documentName.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match?.[1]) downloadName = match[1];
      }

      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`Downloaded ${downloadName}`, { id: downloadToastId });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Document PDF download error:", err);
      toast.error(err.message || "Failed to download document PDF.", {
        id: downloadToastId,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  // Helper badge for document type
  const getTypeBadge = (type: DocumentTypeCategory) => {
    switch (type) {
      case "SITE_ASSESSMENT":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
            <ShieldCheck size={11} /> Site Assessment
          </span>
        );
      case "COMPLETION_REPORT":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800">
            <CheckCheck size={11} /> Completion Report
          </span>
        );
      case "STOCK_OUT_SLIP":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-800">
            <Truck size={11} /> Stock Out Slip
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Header Banner & Metrics */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-[#1d6fa4] border border-sky-100">
                <FileSpreadsheet size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 m-0">
                Centralized Document Repository
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500 font-medium m-0">
              Complete project documentation archives for{" "}
              <span className="font-bold text-slate-800">{customer.name}</span>.
              View and download Site Assessments, Completion Reports, and
              Delivery Challans.
            </p>
          </div>
        </div>

        {/* KPI Mini-cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-slate-100 pt-4">
          <div className="rounded-lg bg-slate-50 border border-slate-150 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Documents
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-slate-800">
                {metrics.available}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                / {metrics.total} tracked
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-emerald-50/50 border border-emerald-150 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Site Assessments
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-emerald-800">
                {metrics.siteAssessmentsAvail}
              </span>
              <span className="text-xs text-emerald-600/70 font-medium">
                / {metrics.siteAssessmentsTotal} available
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-sky-50/50 border border-sky-150 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
              Completion Reports
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-sky-800">
                {metrics.completionReportsAvail}
              </span>
              <span className="text-xs text-sky-600/70 font-medium">
                / {metrics.completionReportsTotal} available
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-purple-50/50 border border-purple-150 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
              Delivery Challans
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-purple-800">
                {metrics.stockOutSlipsAvail}
              </span>
              <span className="text-xs text-purple-600/70 font-medium">
                dispatches
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Filters & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between shadow-xs">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search document name, project code, or specs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1d6fa4] focus:bg-white focus:outline-none transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Document Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:border-[#1d6fa4] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Document Types</option>
            <option value="SITE_ASSESSMENT">Site Assessment Reports</option>
            <option value="COMPLETION_REPORT">
              Project Completion Reports
            </option>
            <option value="STOCK_OUT_SLIP">Stock Out Slips (Challans)</option>
          </select>

          {/* Project Filter */}
          {uniqueProjectCodes.length > 0 && (
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:border-[#1d6fa4] focus:outline-none cursor-pointer"
            >
              <option value="ALL">
                All Projects ({uniqueProjectCodes.length})
              </option>
              {uniqueProjectCodes.map((code) => (
                <option key={code} value={code}>
                  Project {code}
                </option>
              ))}
            </select>
          )}

          {/* Availability Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:border-[#1d6fa4] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available Only</option>
            <option value="NOT_AVAILABLE">Not Available Only</option>
          </select>

          {(searchQuery ||
            selectedType !== "ALL" ||
            selectedProject !== "ALL" ||
            selectedStatus !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedType("ALL");
                setSelectedProject("ALL");
                setSelectedStatus("ALL");
              }}
              className="text-xs font-semibold text-[#1d6fa4] hover:underline px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 3. Document Repository Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Document Name & Type</th>
                <th className="py-3 px-4">Associated Project</th>
                <th className="py-3 px-4">Creation Date</th>
                <th className="py-3 px-4">Key Specifications / Summary</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <FileText
                      size={32}
                      className="mx-auto mb-2 text-slate-300 stroke-[1.5]"
                    />
                    <p className="font-semibold text-slate-600 m-0">
                      No documents found
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1 m-0">
                      Try adjusting your search terms or filters above.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      item.isAvailable
                        ? "hover:bg-slate-50/80"
                        : "bg-slate-50/40 text-slate-500"
                    }`}
                  >
                    {/* Column 1: Document Name & Type */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          {getTypeBadge(item.documentType)}
                        </div>
                        <span
                          className={`font-bold ${
                            item.isAvailable
                              ? "text-slate-900"
                              : "text-slate-500"
                          }`}
                        >
                          {item.documentName}
                        </span>
                      </div>
                    </td>

                    {/* Column 2: Associated Project */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="inline-flex w-fit items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {item.projectCode}
                        </span>
                        <span className="text-[11px] text-slate-500 truncate max-w-40 font-medium">
                          {item.projectName}
                        </span>
                      </div>
                    </td>

                    {/* Column 3: Creation Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 font-medium">
                      {item.createdAt ? (
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-400" />
                          <span>
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 font-semibold">—</span>
                      )}
                    </td>

                    {/* Column 4: Relevant Details */}
                    <td className="py-3.5 px-4 max-w-xs">
                      {item.isAvailable ? (
                        <div className="flex flex-wrap gap-1">
                          {item.detailPills.map((pill, pIdx) => (
                            <span
                              key={pIdx}
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-700"
                              title={`${pill.label}: ${pill.value}`}
                            >
                              <span className="text-slate-400 font-medium mr-1">
                                {pill.label}:
                              </span>
                              <span className="font-semibold">
                                {pill.value}
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          {item.detailsSummary}
                        </span>
                      )}
                    </td>

                    {/* Column 5: Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.isAvailable ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 size={12} /> Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-250 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                          <Clock size={12} /> Not Available
                        </span>
                      )}
                    </td>

                    {/* Column 6: Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {item.isAvailable ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            // onClick={() => setPreviewItem(item)}
                            onClick={() => {
                              if (item.documentType === "STOCK_OUT_SLIP") {
                                handleViewDispatchSlip(item);
                              } else {
                                setPreviewItem(item);
                              }
                            }}
                            title="Preview document details"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-[#1d6fa4] transition active:scale-95"
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          {/* <button
                            type="button"
                            onClick={() => handleDownloadPdf(item)}
                            disabled={downloadingId === item.id}
                            title="Download official PDF document"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-[#1d6fa4] px-2.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#15537c] transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Download
                              size={13}
                              className={
                                downloadingId === item.id
                                  ? "animate-bounce"
                                  : ""
                              }
                            />
                            <span>
                              {downloadingId === item.id
                                ? "Downloading..."
                                : "PDF"}
                            </span>
                          </button> */}
                          {item.documentType !== "STOCK_OUT_SLIP" && (
                            <button
                              type="button"
                              onClick={() => handleDownloadPdf(item)}
                              disabled={downloadingId === item.id}
                              title="Download official PDF document"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-[#1d6fa4] px-2.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#15537c] transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Download
                                size={13}
                                className={
                                  downloadingId === item.id
                                    ? "animate-bounce"
                                    : ""
                                }
                              />
                              <span>
                                {downloadingId === item.id
                                  ? "Downloading..."
                                  : "PDF"}
                              </span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400 select-none">
                          Not Available
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Document Detailed Preview Modal */}
      {previewItem && (
        <DocumentPreviewModal
          item={previewItem}
          customer={customer}
          onClose={() => setPreviewItem(null)}
          onDownload={() => handleDownloadPdf(previewItem)}
          isDownloading={downloadingId === previewItem.id}
        />
      )}
      {selectedDispatchSlip && (
        <DispatchSlipModal
          isOpen={true}
          onClose={() => setSelectedDispatchSlip(null)}
          slipData={selectedDispatchSlip}
        />
      )}
    </div>
  );
}

//  DOCUMENT PREVIEW MODAL
function DocumentPreviewModal({
  item,
  customer,
  onClose,
  onDownload,
  isDownloading,
}: {
  item: RepositoryItem;
  customer: CustomerDetail;
  onClose: () => void;
  onDownload: () => void;
  isDownloading: boolean;
}) {
  // const handlePrint = () => {
  //   window.print();
  // };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100 shadow-inner">
              <FileText size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {item.projectCode}
                </span>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  {item.documentName}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 m-0 font-medium">
                Customer:{" "}
                <span className="font-semibold text-slate-700">
                  {customer.name}
                </span>{" "}
                · {item.documentTypeName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* <button
              type="button"
              onClick={handlePrint}
              title="Print document preview"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
            >
              <Printer size={13} />
              <span>Print</span>
            </button> */}

            <button
              type="button"
              onClick={onDownload}
              disabled={isDownloading}
              title="Download official PDF"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15537c] transition shadow-2xs"
            >
              <Download
                size={13}
                className={isDownloading ? "animate-bounce" : ""}
              />
              <span>{isDownloading ? "Downloading..." : "Download PDF"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 text-xs">
          {/* Metadata Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-150 bg-slate-50 p-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Customer Name
              </span>
              <p className="mt-0.5 font-bold text-slate-800 m-0">
                {customer.name}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Contact Phone
              </span>
              <p className="mt-0.5 font-bold text-slate-800 m-0">
                {customer.phone || "—"}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Project Ref
              </span>
              <p className="mt-0.5 font-bold text-slate-800 m-0">
                {item.projectCode} · {item.projectName}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Document Date
              </span>
              <p className="mt-0.5 font-bold text-slate-800 m-0">
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
          </div>

          {/* Conditional Content by Document Type */}
          {item.documentType === "SITE_ASSESSMENT" && (
            <SiteAssessmentPreviewSection
              assessment={item.rawRecord as SiteAssessment}
            />
          )}

          {item.documentType === "COMPLETION_REPORT" && (
            <CompletionReportPreviewSection
              report={item.rawRecord as CompletionReport}
            />
          )}

          {item.documentType === "STOCK_OUT_SLIP" && (
            <StockOutPreviewSection issue={item.rawRecord as MaterialIssue} />
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5 text-xs text-slate-500">
          <span className="font-medium text-[11px]">
            Official Fuji Solar Document Repository · Authorized Access Only
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

//  SPECIFIC DOCUMENT PREVIEW RENDERERS ──
function PreviewField({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  const displayVal =
    value !== null && value !== undefined && String(value).trim() !== ""
      ? String(value)
      : "—";
  return (
    <div className="rounded-lg border border-slate-150 bg-white p-2.5 shadow-2xs">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <p className="mt-1 font-semibold text-slate-800 m-0 text-xs">
        {displayVal}
      </p>
    </div>
  );
}

function SiteAssessmentPreviewSection({
  assessment,
}: {
  assessment?: SiteAssessment | null;
}) {
  if (!assessment) return null;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Building & Location Survey
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <PreviewField
            label="Building Owner Name"
            value={assessment.buildingOwnerName}
          />
          <PreviewField label="Site / Situated Area" value={assessment.area} />
          <PreviewField
            label="Entrance Facing"
            value={assessment.entranceFacing}
          />
          <PreviewField
            label="Number of Floors"
            value={assessment.numberOfFloors}
          />
          <PreviewField
            label="Main Electrical Box"
            value={assessment.mainBoxLocation}
          />
          <PreviewField
            label="Inverter Placement"
            value={assessment.inverterPlacement}
          />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Rooftop & Structural Feasibility
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <PreviewField
            label="Recommended Capacity"
            value={assessment.recommendedSystemCapacity}
          />
          <PreviewField
            label="Roof Area (sq ft)"
            value={
              assessment.roofAreaSqFt
                ? `${assessment.roofAreaSqFt} sq. ft.`
                : null
            }
          />
          <PreviewField label="Shadow Issues" value={assessment.shadowIssue} />
          <PreviewField
            label="Structure Requirement"
            value={assessment.structureRequirement}
          />
          <PreviewField
            label="Structure Direction"
            value={assessment.structureDirection}
          />
          <PreviewField
            label="Earth Pit Space"
            value={assessment.earthPitSpace}
          />
          <PreviewField
            label="Panel Upload Feasibility"
            value={assessment.panelUploadingFeasibility}
          />
          <PreviewField
            label="Assessed By"
            value={assessment.assessedBy?.name}
          />
        </div>
      </div>

      {assessment.customerInstructions && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Customer Instructions / Special Requests
          </span>
          <p className="mt-1 text-slate-700 m-0 leading-relaxed font-medium">
            {assessment.customerInstructions}
          </p>
        </div>
      )}
    </div>
  );
}

function fmtDate(value: string | null | undefined) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CompletionReportPreviewSection({
  report,
}: {
  report?: CompletionReport | null;
}) {
  if (!report) return null;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          System Overview & Equipment Specs
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <PreviewField label="System Type" value={report.systemType} />
          <PreviewField
            label="Project Start Date"
            value={fmtDate(report.projectStartDate)}
          />
          <PreviewField
            label="Project End Date"
            value={fmtDate(report.projectEndDate)}
          />
          <PreviewField label="Panel Make" value={report.systemMake} />
          <PreviewField
            label="System Capacity"
            value={report.systemCapacity || report.capacity}
          />
          <PreviewField
            label="Total Modules"
            value={report.totalPanels ? `${report.totalPanels} panels` : null}
          />
          <PreviewField
            label="Inverter Model"
            value={report.inverterMakeModel}
          />
          <PreviewField
            label="Inverter Capacity"
            value={report.inverterCapacity}
          />
          <PreviewField label="Phase" value={report.phase} />
          <PreviewField label="MPPT Channels" value={report.numberOfMppt} />
          <PreviewField label="Voc" value={report.voc} />
          <PreviewField label="Vmp" value={report.vmp} />
          <PreviewField label="Vac" value={report.vac} />
          <PreviewField
            label="Max Current AC/DC"
            value={`${report.maxCurrentAc || "—"} / ${report.maxCurrentDc || "—"}`}
          />
        </div>
      </div>

      {report.panelSerialNumbers && report.panelSerialNumbers.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Panel Serial Numbers ({report.panelSerialNumbers.length} total)
          </span>
          <p className="mt-1 text-[11px] font-mono text-slate-700 m-0 break-all leading-relaxed">
            {report.panelSerialNumbers.join(", ")}
          </p>
        </div>
      )}

      {report.inverterSerialNumbers &&
        report.inverterSerialNumbers.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Inverter Serial Numbers
            </span>
            <p className="mt-1 text-[11px] font-mono text-slate-700 m-0 break-all leading-relaxed">
              {report.inverterSerialNumbers.join(", ")}
            </p>
          </div>
        )}

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Inspection Checklist & Team Sign-off
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <PreviewField
            label="Site In-Charge"
            value={report.siteInChargeName}
          />
          <PreviewField
            label="Site Engineer"
            value={report.siteEngineer?.name || report.submittedBy?.name}
          />
          <PreviewField
            label="Transport Vehicle"
            value={report.vehicleDetails}
          />
          <PreviewField
            label="Connection / Tariff"
            value={report.serviceConnectionNo || report.serviceTariff}
          />
          <PreviewField label="RMS Monitoring" value={report.rmsDetails} />
          <PreviewField
            label="Mounting Structure"
            value={report.structureDetails}
          />
          <PreviewField label="Earth Resistance" value={report.earthDetails} />
          <PreviewField
            label="Customer Photo Captured"
            value={report.photoWithCustomer ? "Yes" : "No"}
          />
          <PreviewField label="Portal Name" value={report.portalName} />
          <PreviewField label="Portal User ID" value={report.portalUserId} />
          <PreviewField label="Portal Password" value={report.portalPassword} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Customer Digital Signature
        </h4>
        {report.clientSignature ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Client Sign-Off Confirmation
              </span>
              <p className="text-xs text-slate-600 m-0">
                Acknowledged and signed by {report.customerName || "Customer"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm inline-block">
              <img
                src={report.clientSignature}
                alt="Customer Signature"
                className="h-14 w-auto max-w-[200px] object-contain"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Client Sign-Off
            </span>
            <span className="text-xs text-slate-400 italic">Not Provided</span>
          </div>
        )}
      </div>
    </div>
  );
}

function StockOutPreviewSection({ issue }: { issue?: MaterialIssue | null }) {
  if (!issue) return null;
  const items = issue.items || [];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Logistics & Receiver Details
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <PreviewField label="Challan / Issue No" value={issue.issueNumber} />
          <PreviewField
            label="Issued By"
            value={issue.issuedBy?.name || "Warehouse In-Charge"}
          />
          <PreviewField
            label="Vehicle Number"
            value={issue.deliveryVehicleNo}
          />
          <PreviewField
            label="Delivery Person"
            value={
              issue.deliveryPersonName
                ? `${issue.deliveryPersonName} (${issue.deliveryPersonPhone || "—"})`
                : null
            }
          />
          <PreviewField
            label="Receiver (Site Rep)"
            value={
              issue.receivedByName
                ? `${issue.receivedByName} (${issue.receivedByPhone || "—"})`
                : null
            }
          />
          <PreviewField
            label="Delivery Notes / Remarks"
            value={issue.remarks || "Direct Project Dispatch"}
          />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1d6fa4] mb-2 m-0">
          Dispatched Materials ({items.length} items)
        </h4>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Material Name</th>
                <th className="py-2.5 px-3 text-right">Dispatched Qty</th>
                <th className="py-2.5 px-3 text-center">Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {items.map((item, idx) => {
                const mat = item.inventory?.material;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-800">
                      {mat?.name || "Material Item"}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-slate-900">
                      {item.issuedQty}
                    </td>
                    <td className="py-2 px-3 text-center text-slate-500">
                      {mat?.unit || "Pcs"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {issue.remarks && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Dispatch Remarks
          </span>
          <p className="mt-1 text-slate-700 m-0 font-medium">{issue.remarks}</p>
        </div>
      )}
    </div>
  );
}
