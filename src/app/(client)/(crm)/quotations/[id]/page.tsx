/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// src\app\(client)\(crm)\quotations\[id]\page.tsx

"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Info, RefreshCw, Clock } from "lucide-react";
import { toast } from "sonner";

// Component Imports
import Header from "@/components/quotations/details/Header";
import StatusBanner from "@/components/quotations/details/StatusBanner";
import OverviewTab from "@/components/quotations/details/OverviewTab";
import TechnicalTab from "@/components/quotations/details/TechnicalTab";
import CommercialTab from "@/components/quotations/details/CommercialTab";
import PreviewTab from "@/components/quotations/details/PreviewTab";
import TimelineTab from "@/components/quotations/details/TimelineTab";
import SummaryPanel from "@/components/quotations/details/SummaryPanel";
import ActionBar from "@/components/quotations/details/ActionBar";
import TemplateSelectionDialog from "@/components/quotations/details/generate-doc/TemplateSelectionDialog";
import DocumentDownloadCenter from "@/components/quotations/details/DocumentDownloadCenter";
import RejectModal from "@/components/quotations/approval/RejectModal";
import RevisionHistoryCard from "@/components/quotations/details/RevisionHistoryCard";
import QuotationDownloadOverlay from "@/components/quotations/QuotationDownloadOverlay";
import { Modal } from "@/components/ui/Modal";

import { downloadQuotationPdf } from "@/lib/quotation-download";

interface QuotationComment {
  id: string;
  userName: string;
  role: string;
  time: string;
  comment: string;
}

interface QuotationHistory {
  id: string;
  action: string;
  time: string;
}

interface Quotation {
  id: string;
  quotationNumber?: string;
  customerName: string;
  mobileNumber: string;
  email?: string;
  address: string;
  city: string;
  ebNumber: string;
  gstNumber: string;
  quotationDate: string;
  projectType: "Residential" | "Commercial" | "Industrial";
  subsidyScheme: string;
  systemSizeKw: number;
  panelBrand: string;
  panelWattage: number;
  panelQuantity: number;
  inverterBrand: string;
  inverterModel: string;
  structureType: string;
  batteryIncluded: boolean;
  batteryCapacity?: string;
  batteryMake?: string;
  batteryDescription?: string;
  batteryQuantity?: number | null;
  ratePerKw: number;
  discount: number;
  gst: number;
  subtotal?: number;
  additionalCharges?: number;
  totalAmount: number;
  paymentTerms: string;
  validity: string;
  annualGeneration: number;
  monthlySavings: number;
  paybackPeriod: number;
  plantLife?: number | null;
  notes: string;
  internalRemarks: string;
  template: string;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  lastUpdated: string;
  status:
    | "Draft"
    | "Pending Approval"
    | "Approved"
    | "Changes Requested"
    | "Rejected"
    | "Customer Rejected"
    | "Sent"
    | "Cancelled";
  rejectedBy?: string;
  rejectedDate?: string;
  rejectionReason?: string;
  projectId?: string;
  parentQuotationId?: string;
  parentQuotationNumber?: string;
  comments: QuotationComment[];
  history: QuotationHistory[];
  category:
    | "Solar System"
    | "Solar Water Heater"
    | "Solar Water Pump"
    | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A" | "—";
  version: string;

  // Commercial / Electrical fields
  companyName?: string;
  customerType?: string;
  contactPersonName?: string;
  sanctionedLoad?: number | null;
  sanctionedLoadUnit?: string;
  exportConfiguration?: string;
  zeroExportDevice?: string;
  ebSanctionNotes?: string;
  ebSanctionLeft?: string;
  ebSanctionRight?: string;
  ebSanctionUpgradeRequired?: boolean;
  currentEbSanctionedLoad?: number | null;
  requiredEbSanctionedLoad?: number | null;
  sanctionLoadUpgradeFee?: number | null;
  ebBillFrequency?: string;
  bankLoan?: boolean;
  acCableScope?: boolean;
  govtApprovalScope?: boolean;
  civilWorkScope?: boolean;
  wifiScope?: boolean;
  unloadingScope?: boolean;

  // Custom Product specs & aliases
  heaterCapacity?: string;
  capacityLpd?: number | null;
  tankType?: string;
  innerTankMaterial?: string;
  outerTankMaterial?: string;
  outerFinishColor?: string;
  insulation?: string;
  standMaterial?: string;
  standFrame?: string;
  collectorType?: string;
  numberOfTubes?: string;
  tubeType?: string;
  waterHeaterType?: string;
  backupHeater?: string;
  heatingCoil?: string;
  heatingCoilKw?: number | null;
  deliveryTerms?: string;
  spaceOccupied?: string;
  waterHeaterWarranty?: string;
  heaterWarranty?: string;

  pumpType?: string;
  pumpCapacity?: string;
  pumpHead?: string;
  headInMeters?: number | null;
  dischargeLpd?: number | null;
  motorRatingHp?: number | null;
  phaseConnection?: string;
  giStructureHeight?: string;
  giStructureSets?: number | null;
  pvModuleCapacity?: string;
  controllerType?: string;
  civilScope?: string;
  plumbingScope?: string;
  plantCost?: number | null;
  solarCameraCost?: number | null;
  unitConsists?: string;
  annexureText?: string;
  pumpMotor?: string;
  pipeDetails?: string;
  pumpWarranty?: string;

  lightPole?: string;
  poleHeight?: string;
  lightBattery?: string;
  batterySpecs?: string;
  batteryLife?: string;
  lightPanel?: string;
  pvPanelWattage?: number | null;
  pvPanelType?: string;
  lightLedWattage?: string;
  wattage?: number | null;
  lumens?: number | null;
  luminaireType?: string;
  lightBackup?: string;
  autonomyDays?: number | null;
  ledLife?: string;
  streetLightWarranty?: string;
  transportAndInstallation?: string;

  warranty?: string;
  warrantySummary?: string;
  timeRequired?: string;
  spaceRequired?: string;
  components?: any[];
  timelines?: any[];
}

export default function ViewQuotationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [currentUser, setCurrentUser] = useState<any>({
    role: "CITY_ADMIN",
    name: "User",
  });
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isApprovingProject, setIsApprovingProject] = useState(false);
  const [isApproveProjectOpen, setIsApproveProjectOpen] = useState(false);
  const [isCustomerRejectOpen, setIsCustomerRejectOpen] = useState(false);

  const isSuperAdmin =
    String(currentUser?.role) === "SUPER_ADMIN" ||
    String(currentUser?.role) === "MANAGER";

  // Fetch real authenticated user session (Critical Task 4)
  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const userObj = data.user || data;
          if (userObj && userObj.role) {
            setCurrentUser(userObj);
          }
        }
      } catch (err) {
        console.error("Failed to load user session:", err);
      }
    }
    loadUser();
  }, []);

  // Load detailed quotation from database API
  const loadQuotation = async () => {
    try {
      const res = await fetch(`/api/quotations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setQuotation(data.quotation || data);
      } else {
        toast.error("Quotation not found.");
      }
    } catch (err) {
      console.error("Error loading quotation:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      loadQuotation();
    }
  }, [id]);

  // Stepper progress indicator based on active status
  const stepProgress = useMemo(() => {
    if (!quotation) return 0;
    switch (quotation.status) {
      case "Draft":
        return 20;
      case "Pending Approval":
        return 50;
      case "Changes Requested":
        return 35;
      case "Approved":
        return 80;
      case "Sent":
        return 100;
      default:
        return 10;
    }
  }, [quotation]);

  // Handlers for real API operations
  const handleDuplicate = async () => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to duplicate quotation.");
      }
      toast.success(`Quotation ${quotation.quotationNumber} Duplicated!`, {
        description: `New draft created: ${data.quotationNumber}`,
      });
      router.push(`/quotations/${data.id}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to duplicate quotation.");
    }
  };

  const handlePdfDownload = async () => {
    if (!quotation) return;
    const isApprovedOrSent =
      quotation.status === "Approved" || quotation.status === "Sent";
    if (!isSuperAdmin && !isApprovedOrSent) {
      toast.error("Download is only available after quotation approval.");
      return;
    }
    const success = await downloadQuotationPdf(
      quotation.id,
      quotation.quotationNumber || quotation.id,
      quotation.customerName,
      quotation.status,
      quotation.category,
      quotation.variant,
    );
    if (success) {
      toast.success("PDF Downloaded Successfully");
      loadQuotation();
    }
  };

  /** Called by TemplateSelectionDialog after a successful DOCX generation + download */
  const handleGenerateSuccess = (fileName: string, templateName: string) => {
    toast.success("Document Generated Successfully", {
      description: `${fileName} downloaded using template "${templateName}".`,
    });
    setActiveTab("preview");
    loadQuotation();
  };

  const handleApprove = async () => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Approved" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to approve quotation.");
      }
      toast.success("Quotation approved successfully!");
      setQuotation(data.quotation || data);
    } catch (err: any) {
      toast.error(err.message || "Failed to approve quotation.");
    }
  };

  const handleRejectConfirm = async (reason: string) => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Rejected",
          rejectionReason: reason,
          approvalNotes: reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reject quotation.");
      }
      toast.error("Quotation rejected successfully.");
      setQuotation(data.quotation || data);
    } catch (err: any) {
      toast.error(err.message || "Failed to reject quotation.");
    } finally {
      setIsRejectModalOpen(false);
    }
  };

  const handleSendToCustomer = async () => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Sent" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to mark quotation as sent.");
      }
      toast.success("Quotation marked as sent.");
      setQuotation(data.quotation || data);
    } catch (err: any) {
      toast.error(err.message || "Failed to mark quotation as sent.");
    }
  };

  const handleCustomerRejectConfirm = async (reason: string) => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Customer Rejected",
          rejectionReason: reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reject quotation.");
      }
      toast.success("Marked as rejected by customer.", {
        description: 'Click "Create Revision" to make the next version.',
      });
      loadQuotation();
    } catch (err: any) {
      toast.error(err.message || "Failed to reject quotation.");
    } finally {
      setIsCustomerRejectOpen(false);
    }
  };

  const handleApproveProject = async () => {
    if (!quotation || isApprovingProject) return;
    // if (
    //   !confirm(
    //     "Did the customer approve this quotation? This will move the customer to Customer Approved and create the project.",
    //   )
    // ) {
    //   return;
    // }
    setIsApprovingProject(true);

    try {
      const res = await fetch(`/api/quotations/${id}/approve-project`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to approve project.");
      }
      toast.success("Project approved!", {
        description: `Project ${data.projectCode} created.`,
      });
      loadQuotation();
    } catch (err: any) {
      toast.error(err.message || "Failed to approve project.");
    } finally {
      setIsApprovingProject(false);
      setIsApproveProjectOpen(false);
    }
  };

  const handleCreateRevision = () => {
    if (!quotation) return;
    router.push(`/quotations/new?revisionOf=${id}`);
  };

  const handleSubmitForApproval = async () => {
    if (!quotation) return;
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Pending Approval" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit for approval.");
      }
      toast.success("Submitted for approval successfully!");
      setQuotation(data.quotation || data);
    } catch (err: any) {
      toast.error(err.message || "Failed to submit for approval.");
    }
  };

  const handleAddComment = async (commentText: string) => {
    if (!quotation || !commentText.trim()) return;
    try {
      const res = await fetch(`/api/quotations/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: commentText.trim() }),
      });
      if (res.ok) {
        toast.success("Comment posted successfully");
        const docRes = await fetch(`/api/quotations/${id}`);
        if (docRes.ok) {
          const data = await docRes.json();
          setQuotation(data.quotation || data);
        }
      } else {
        toast.error("Failed to post comment");
      }
    } catch (err) {
      console.error("Error posting comment:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-900 forced-light">
        <div className="text-center p-8 bg-white border border-slate-150 rounded-xl shadow-xs">
          <RefreshCw size={24} className="animate-spin mx-auto text-[#1d6fa4] mb-2" />
          <h2 className="text-xs font-bold text-slate-800 m-0">
            Loading quotation details...
          </h2>
        </div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-900 forced-light p-6">
        <div className="text-center p-8 bg-white border border-slate-200 rounded-2xl shadow-sm max-w-md w-full flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3">
            <Info size={24} />
          </div>
          <h2 className="text-base font-bold text-slate-900 mb-1">Quotation Not Found</h2>
          <p className="text-xs text-slate-500 mb-6 max-w-xs">
            The requested quotation record does not exist or has been removed from the
            system.
          </p>
          <Link
            href="/quotations"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#1d6fa4] text-white text-xs font-bold hover:bg-[#15537c] transition shadow-xs"
          >
            Return to Quotations List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-full flex-1 w-full flex flex-col font-sans">
      {/* View Header wrapper */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shadow-sm shrink-0">
        <div className="mx-auto max-w-7xl">
          <Header
            quotation={quotation}
            currentUserRole={currentUser.role}
            onPdfClick={handlePdfDownload}
          />
        </div>
      </div>

      {/* Main Container view */}
      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 mt-4 sm:mt-5 flex-1 flex flex-col gap-4 sm:gap-5 pb-6">
        {/* Pending Approval Top Banner */}
        {quotation.status === "Pending Approval" && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs select-none shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg shrink-0">
                <Clock size={20} className="animate-pulse" />
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-black text-amber-950 text-sm">
                    Pending Approval Review
                  </span>
                  <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-extrabold text-[10px]">
                    {quotation.version}
                  </span>
                </div>
                <span className="text-amber-800 font-semibold">
                  Submitted by{" "}
                  <strong className="text-slate-900">{quotation.createdBy}</strong> (
                  {quotation.createdRole}) on {quotation.createdDate}
                  {quotation.parentQuotationNumber && (
                    <>
                      {" "}
                      • Revision of{" "}
                      <strong className="text-[#1d6fa4]">
                        {quotation.parentQuotationNumber}
                      </strong>
                    </>
                  )}
                </span>
              </div>
            </div>
            {isSuperAdmin && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(true)}
                  className="px-4 py-1.5 bg-white border border-red-300 text-red-700 hover:bg-red-50 font-bold rounded-xl cursor-pointer transition shadow-xs text-xs"
                >
                  Reject
                </button>
                <Link
                  href={`/quotations/new?editAndApprove=${quotation.id}`}
                  className="px-4 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 font-bold rounded-xl cursor-pointer transition shadow-xs text-xs decoration-transparent"
                >
                  Edit & Approve
                </Link>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="px-4.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer transition shadow-xs text-xs"
                >
                  Approve Quotation
                </button>
              </div>
            )}
          </div>
        )}

        {/* Ribbon Status Banner */}
        <StatusBanner quotation={quotation} />

        {/* Quotation Document Lifecycle Download Center */}
        {/* <DocumentDownloadCenter
          quotationId={quotation.id}
          quotationNumber={quotation.quotationNumber}
          customerName={quotation.customerName}
          currentUserRole={currentUser.role}
          status={quotation.status}
          onDownload={handlePdfDownload}
        /> */}

        {/* Workspace Columns Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main workspace (70%) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Sticky Tabs Navigation */}
            <div className="sticky top-0 z-20 bg-[#f8fafc] py-2 border-b border-slate-200 select-none">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
                {[
                  { id: "overview", label: "Overview" },
                  { id: "technical", label: "Technical Details" },
                  { id: "commercial", label: "Commercial Specs" },
                  { id: "timeline", label: "Timeline History" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-95 border cursor-pointer ${
                      activeTab === t.id
                        ? "bg-[#1d6fa4] border-[#1d6fa4] text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-650 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Content view block */}
            <div className="min-h-75">
              {activeTab === "overview" && <OverviewTab quotation={quotation} />}
              {activeTab === "technical" && <TechnicalTab quotation={quotation} />}
              {activeTab === "commercial" && <CommercialTab quotation={quotation} />}
              {activeTab === "preview" && (
                <PreviewTab quotation={quotation} onDownload={handlePdfDownload} />
              )}
              {activeTab === "timeline" && (
                <TimelineTab
                  history={quotation.history}
                  timelines={(quotation as any).timelines || []}
                  quotationDate={quotation.quotationDate}
                />
              )}
            </div>
          </div>

          {/* Sticky Side Summary card (30%) - Hidden on Mobile */}
          <aside className="hidden lg:flex flex-col gap-4 w-full sticky top-24 shrink-0">
            {(quotation as any).revisionChain &&
              (quotation as any).revisionChain.length > 0 && (
                <RevisionHistoryCard chain={(quotation as any).revisionChain} />
              )}
            <SummaryPanel quotation={quotation} stepProgress={stepProgress} />
          </aside>
        </div>
      </div>

      {/* Bottom Sticky Action controls */}
      <ActionBar
        quotation={quotation}
        currentUserRole={currentUser.role}
        onApprove={handleApprove}
        onReject={() => setIsRejectModalOpen(true)}
        onSubmit={handleSubmitForApproval}
        onPdfClick={handlePdfDownload}
        onSendToCustomer={handleSendToCustomer}
        onCreateRevision={handleCreateRevision}
        // onApproveProject={handleApproveProject}
        onApproveProject={() => setIsApproveProjectOpen(true)}
        onCustomerReject={() => setIsCustomerRejectOpen(true)}
      />

      {/* Customer Reject Modal */}
      {isCustomerRejectOpen && (
        <RejectModal
          quotationNumber={quotation.quotationNumber || quotation.id}
          onClose={() => setIsCustomerRejectOpen(false)}
          onConfirm={handleCustomerRejectConfirm}
        />
      )}

      {/* Approve Project Modal */}
      {isApproveProjectOpen && (
        <Modal
          title="Approve Project"
          onClose={() => {
            if (!isApprovingProject) setIsApproveProjectOpen(false);
          }}
        >
          <p className="m-0 text-sm text-slate-600">
            Did the customer approve quotation{" "}
            <strong className="text-slate-900">
              {quotation.quotationNumber || quotation.id}
            </strong>
            ? This will move the customer to Customer Approved and create the project.
          </p>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isApprovingProject}
              onClick={() => setIsApproveProjectOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isApprovingProject}
              onClick={handleApproveProject}
              className="cursor-pointer rounded-lg border-none bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {isApprovingProject ? "Approving..." : "Yes, Approve Project"}
            </button>
          </div>
        </Modal>
      )}

      {/* Reject Modal */}
      {isRejectModalOpen && (
        <RejectModal
          quotationNumber={quotation.quotationNumber || quotation.id}
          onClose={() => setIsRejectModalOpen(false)}
          onConfirm={handleRejectConfirm}
        />
      )}

      {/* Template Selection Dialog — mounted once, toggled by isDialogOpen */}
      <TemplateSelectionDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        quotationId={quotation.id}
        quotationNumber={quotation.quotationNumber}
        customerName={quotation.customerName}
        onSuccess={handleGenerateSuccess}
      />

      {/* Quotation PDF Full-Screen Download Loader */}
      <QuotationDownloadOverlay />
    </div>
  );
}
