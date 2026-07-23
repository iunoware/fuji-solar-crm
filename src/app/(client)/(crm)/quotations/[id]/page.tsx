"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info, RefreshCw } from "lucide-react";
import { toast } from "sonner";

// Component Imports
import Header from "@/components/quotations/details/Header";
import StatusBanner from "@/components/quotations/details/StatusBanner";
import OverviewTab from "@/components/quotations/details/OverviewTab";
import TechnicalTab from "@/components/quotations/details/TechnicalTab";
import CommercialTab from "@/components/quotations/details/CommercialTab";
import PreviewTab from "@/components/quotations/details/PreviewTab";
import TimelineTab from "@/components/quotations/details/TimelineTab";
import CommentsTab from "@/components/quotations/details/CommentsTab";
import SummaryPanel from "@/components/quotations/details/SummaryPanel";
import ActionBar from "@/components/quotations/details/ActionBar";
import TemplateSelectionDialog from "@/components/quotations/details/generate-doc/TemplateSelectionDialog";
import DocumentDownloadCenter from "@/components/quotations/details/DocumentDownloadCenter";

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
  plantLife: number;
  notes: string;
  internalRemarks: string;
  template: string;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  lastUpdated: string;
  status: "Draft" | "Pending Approval" | "Approved" | "Changes Requested" | "Sent" | "Cancelled";
  comments: QuotationComment[];
  history: QuotationHistory[];
  category: "Solar System" | "Solar Water Heater" | "Solar Water Pump" | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A";
  version: string;
  
  // Custom Product specs
  heaterCapacity?: string;
  tankType?: string;
  tubeType?: string;
  standMaterial?: string;
  heaterWarranty?: string;
  pumpType?: string;
  pumpMotor?: string;
  pipeDetails?: string;
  pumpWarranty?: string;
  lightPole?: string;
  lightBattery?: string;
  lightPanel?: string;
  lightLedWattage?: string;
  lightBackup?: string;
  warrantySummary?: string;
}

export default function ViewQuotationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [currentUser, setCurrentUser] = useState<any>({ role: "SUPER_ADMIN", name: "Super Admin" });
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  // Load detailed quotation from database API
  useEffect(() => {
    setIsLoading(true);
    async function loadQuotation() {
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
    }
    if (id) loadQuotation();
  }, [id]);

  // Stepper progress indicator based on active status
  const stepProgress = useMemo(() => {
    if (!quotation) return 0;
    switch (quotation.status) {
      case "Draft": return 20;
      case "Pending Approval": return 50;
      case "Changes Requested": return 35;
      case "Approved": return 80;
      case "Sent": return 100;
      default: return 10;
    }
  }, [quotation]);

  // Handlers for mock operations
  const handleDuplicate = () => {
    if (!quotation) return;
    toast.success(`Quotation ${quotation.quotationNumber} Duplicated!`, {
      description: "Added duplicated copy inside Draft listings."
    });
    router.push("/quotations");
  };

  const handlePdfDownload = () => {
    if (!quotation) return;
    toast.success("PDF Downloaded Successfully", {
      description: `Saved proposal for ${quotation.customerName} locally.`,
    });
    setQuotation((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        history: [
          ...prev.history,
          { id: `h-${Date.now()}`, action: "PDF Generated", time: "Just now" },
        ],
      };
    });
  };

  /** Called by TemplateSelectionDialog after a successful DOCX generation + download */
  const handleGenerateSuccess = (fileName: string, templateName: string) => {
    toast.success("Document Generated Successfully", {
      description: `${fileName} downloaded using template "${templateName}".`,
    });
    // Switch to Preview tab so user can see the result
    setActiveTab("preview");
    // Append both events to the UI timeline
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    setQuotation((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        history: [
          {
            id: `h-${Date.now()}-sel`,
            action: "Template Selected",
            time: now,
          },
          {
            id: `h-${Date.now()}-gen`,
            action: "DOCX Generated",
            time: now,
          },
          ...prev.history,
        ],
      };
    });
  };

  const handleApprove = () => {
    if (!quotation) return;
    setQuotation(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: "Approved",
        history: [
          ...prev.history,
          { id: `h-${Date.now()}`, action: "Approved", time: "Just now" }
        ]
      };
    });
    toast.success("Quotation approved successfully!");
  };

  const handleReject = () => {
    if (!quotation) return;
    const reason = prompt("Enter reasons for requesting revisions:") || "Commercial terms revision requested.";
    setQuotation(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: "Changes Requested",
        approvalNotes: reason,
        history: [
          ...prev.history,
          { id: `h-${Date.now()}`, action: "Changes Requested", time: "Just now" }
        ]
      };
    });
    toast.error("Quotation changes requested successfully.");
  };

  const handleSubmitForApproval = () => {
    if (!quotation) return;
    setQuotation(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: "Pending Approval",
        history: [
          ...prev.history,
          { id: `h-${Date.now()}`, action: "Submitted for Approval", time: "Just now" }
        ]
      };
    });
    toast.success("Submitted for approval successfully!");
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

  if (isLoading || !quotation) {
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

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-24">
      
      {/* View Header wrapper */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm shrink-0">
        <div className="mx-auto max-w-7xl">
          <Header
            quotation={quotation}
            isSuperAdmin={isSuperAdmin}
            isGenerating={isGenerating}
            onDuplicate={handleDuplicate}
            onPdfClick={handlePdfDownload}
            onGenerateDocxClick={() => setIsDialogOpen(true)}
          />
        </div>
      </div>

      {/* Main Container view */}
      <div className="mx-auto max-w-7xl w-full px-6 mt-5 flex-1 flex flex-col gap-5">
        
        {/* Ribbon Status Banner */}
        <StatusBanner quotation={quotation} />

        {/* Quotation Document Lifecycle Download Center */}
        <DocumentDownloadCenter
          quotationId={quotation.id}
          quotationNumber={quotation.quotationNumber}
          customerName={quotation.customerName}
          currentUserRole={currentUser.role}
        />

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
                  { id: "preview", label: "PDF Preview" },
                  { id: "timeline", label: "Timeline History" },
                  { id: "comments", label: `Comments (${quotation.comments.length})` }
                ].map(t => (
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
            <div className="min-h-[300px]">
              {activeTab === "overview" && <OverviewTab quotation={quotation} />}
              {activeTab === "technical" && <TechnicalTab quotation={quotation} />}
              {activeTab === "commercial" && <CommercialTab quotation={quotation} />}
              {activeTab === "preview" && <PreviewTab quotation={quotation} onDownload={handlePdfDownload} />}
              {activeTab === "timeline" && <TimelineTab history={quotation.history} quotationDate={quotation.quotationDate} />}
              {activeTab === "comments" && <CommentsTab comments={quotation.comments} onAddComment={handleAddComment} />}
            </div>

          </div>

          {/* Sticky Side Summary card (30%) - Hidden on Mobile */}
          <aside className="hidden lg:block w-full sticky top-24 shrink-0">
            <SummaryPanel
              quotation={quotation}
              onSubmit={handleSubmitForApproval}
              onPdfClick={handlePdfDownload}
              stepProgress={stepProgress}
            />
          </aside>

        </div>
      </div>

      {/* Bottom Sticky Action controls */}
      <ActionBar
        quotation={quotation}
        currentUserRole={currentUser.role}
        onApprove={handleApprove}
        onReject={handleReject}
        onSubmit={handleSubmitForApproval}
        onPdfClick={handlePdfDownload}
      />

      {/* Template Selection Dialog — mounted once, toggled by isDialogOpen */}
      <TemplateSelectionDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        quotationId={quotation.id}
        quotationNumber={quotation.quotationNumber}
        customerName={quotation.customerName}
        onSuccess={handleGenerateSuccess}
      />

    </div>
  );
}
