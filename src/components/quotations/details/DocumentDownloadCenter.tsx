"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Download,
  CheckCircle2,
  Send,
  RefreshCw,
  Archive,
  Lock,
  Printer,
  Share2,
  FileCheck2,
  History,
  ShieldCheck,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import TemplateSelectionDialog from "./generate-doc/TemplateSelectionDialog";

export interface DocumentInfo {
  id: string;
  version: string;
  versionNumber: number;
  fileName: string;
  filePath: string;
  status:
    | "NOT_GENERATED"
    | "DOCX_GENERATED"
    | "UNDER_REVIEW"
    | "VERIFIED"
    | "RELEASED"
    | "ARCHIVED";
  isCurrent?: boolean;
  isLocked?: boolean;
  templateName: string;
  generatedBy: string;
  generatedAt: string;
  verifiedBy?: string;
  releasedBy?: string;
}

interface DocumentDownloadCenterProps {
  quotationId: string;
  quotationNumber?: string;
  customerName: string;
  currentUserRole: string;
  /** Callback to trigger refresh on timeline or details page */
  onDocumentActionSuccess?: () => void;
}

export default function DocumentDownloadCenter({
  quotationId,
  quotationNumber,
  customerName,
  currentUserRole,
  onDocumentActionSuccess,
}: DocumentDownloadCenterProps) {
  const isSuperAdmin = currentUserRole === "SUPER_ADMIN";
  const [loading, setLoading] = useState(true);
  const [docStatus, setDocStatus] = useState<string>("NOT_GENERATED");
  const [currentDoc, setCurrentDoc] = useState<DocumentInfo | null>(null);
  const [history, setHistory] = useState<DocumentInfo[]>([]);

  // Dialogs & Modals
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [showRegenConfirm, setShowRegenConfirm] = useState(false);
  const [isActionProcessing, setIsActionProcessing] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, [quotationId]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/quotations/${quotationId}/documents`);
      if (res.ok) {
        const data = await res.json();
        setDocStatus(data.documentStatus || "NOT_GENERATED");
        setCurrentDoc(data.currentDocument || null);
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    } finally {
      setLoading(false);
    }
  };

  // Status Badge Colors & Icons
  const getDocumentStatusBadge = (status: string) => {
    const base =
      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border select-none";
    switch (status) {
      case "NOT_GENERATED":
        return (
          <span
            className={`${base} bg-slate-100 border-slate-200 text-slate-600`}
          >
            <FileText size={12} /> Not Generated
          </span>
        );
      case "DOCX_GENERATED":
      case "UNDER_REVIEW":
        return (
          <span
            className={`${base} bg-amber-50 border-amber-250 text-amber-800`}
          >
            <AlertTriangle size={12} /> Under Review
          </span>
        );
      case "VERIFIED":
        return (
          <span
            className={`${base} bg-[#1d6fa4]/10 border-[#1d6fa4]/30 text-[#1d6fa4]`}
          >
            <ShieldCheck size={12} /> Verified
          </span>
        );
      case "RELEASED":
        return (
          <span
            className={`${base} bg-emerald-50 border-emerald-200 text-emerald-800`}
          >
            <CheckCircle2 size={12} /> Released
          </span>
        );
      case "ARCHIVED":
        return (
          <span
            className={`${base} bg-slate-100 border-slate-300 text-slate-600`}
          >
            <Archive size={12} /> Archived
          </span>
        );
      default:
        return (
          <span
            className={`${base} bg-slate-100 border-slate-200 text-slate-600`}
          >
            {status}
          </span>
        );
    }
  };

  // Handlers
  const handleVerify = async () => {
    setIsActionProcessing(true);
    try {
      const res = await fetch(
        `/api/quotations/${quotationId}/documents/verify`,
        {
          method: "POST",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      toast.success(data.message || "Document verified and locked.");
      fetchDocuments();
      if (onDocumentActionSuccess) onDocumentActionSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to verify document.");
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleRelease = async () => {
    setIsActionProcessing(true);
    try {
      const res = await fetch(
        `/api/quotations/${quotationId}/documents/release`,
        {
          method: "POST",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Release failed");
      toast.success(
        data.message || "Document released successfully for team download.",
      );
      fetchDocuments();
      if (onDocumentActionSuccess) onDocumentActionSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to release document.");
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleArchive = async () => {
    if (
      !confirm(
        "Are you sure you want to archive this document version? File will be retained in history.",
      )
    )
      return;
    setIsActionProcessing(true);
    try {
      const res = await fetch(
        `/api/quotations/${quotationId}/documents/archive`,
        {
          method: "POST",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Archive failed");
      toast.success(data.message || "Document archived successfully.");
      fetchDocuments();
      if (onDocumentActionSuccess) onDocumentActionSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to archive document.");
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleDownloadDocx = async (versionId?: string) => {
    try {
      const url = versionId
        ? `/api/quotations/${quotationId}/documents/download?versionId=${versionId}`
        : `/api/quotations/${quotationId}/documents/download`;

      const res = await fetch(url);
      if (!res.ok) {
        const errText = await res.text();
        let message = errText;
        try {
          const json = JSON.parse(errText);
          message = json.error || errText;
        } catch {}
        throw new Error(message);
      }

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;

      const disposition = res.headers.get("content-disposition");
      let fileName = currentDoc
        ? currentDoc.fileName
        : `Quotation-${quotationNumber}.docx`;
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match) fileName = match[1];
      }

      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      toast.success(`Downloaded ${fileName}`);
    } catch (err: any) {
      toast.error(err.message || "Download failed.");
    }
  };

  const handleRegenerateClick = () => {
    if (currentDoc) {
      setShowRegenConfirm(true);
    } else {
      setIsTemplateDialogOpen(true);
    }
  };

  const handleConfirmRegen = () => {
    setShowRegenConfirm(false);
    setIsTemplateDialogOpen(true);
  };

  const handleTemplateSuccess = () => {
    fetchDocuments();
    if (onDocumentActionSuccess) onDocumentActionSuccess();
  };

  const canDownload = isSuperAdmin || docStatus === "RELEASED";

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col gap-5 forced-light">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-slate-150">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100/60 shadow-inner">
            <FileText size={22} className="stroke-[1.75]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-950 m-0 flex items-center gap-2">
              Quotation Document Center
            </h3>
            <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
              Document Lifecycle & Version Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {getDocumentStatusBadge(docStatus)}
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setIsHistoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              <History size={13} />
              Version History ({history.length})
            </button>
          )}
        </div>
      </div>

      {/* Metadata Panel */}
      {currentDoc ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-150 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Active Version
            </span>
            <span className="font-bold text-slate-800 text-sm">
              {currentDoc.version}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Template Used
            </span>
            <span className="font-bold text-slate-800 truncate block">
              {currentDoc.templateName}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Generated By
            </span>
            <span className="font-semibold text-slate-700">
              {currentDoc.generatedBy}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Generated Date
            </span>
            <span className="font-semibold text-slate-700">
              {currentDoc.generatedAt}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 text-center">
          <p className="text-xs text-amber-900 font-semibold m-0">
            No proposal document has been generated for this quotation yet.
          </p>
          {isSuperAdmin && (
            <p className="text-[11px] text-amber-700 mt-1 m-0">
              Click &quot;Generate Document&quot; below to select a template and
              build version V1.
            </p>
          )}
        </div>
      )}

      {/* Action Buttons Matrix */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Download DOCX */}
          <button
            type="button"
            onClick={() => handleDownloadDocx()}
            disabled={!currentDoc || !canDownload}
            title={
              !canDownload
                ? "Document must be released by Super Admin before downloading."
                : ""
            }
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer shadow-xs ${
              currentDoc && canDownload
                ? "bg-[#1d6fa4] text-white hover:bg-[#15537c]"
                : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
            }`}
          >
            <Download size={14} />
            Download DOCX
          </button>

          {/* Super Admin: Regenerate / Generate */}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleRegenerateClick}
              disabled={isActionProcessing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1d6fa4] bg-sky-50/50 hover:bg-sky-100 text-[#1d6fa4] text-xs font-bold transition active:scale-95 cursor-pointer shadow-xs"
            >
              <RefreshCw size={14} />
              {currentDoc ? "Regenerate Document" : "Generate Document"}
            </button>
          )}

          {/* Super Admin: Verify */}
          {isSuperAdmin &&
            currentDoc &&
            (docStatus === "UNDER_REVIEW" ||
              docStatus === "DOCX_GENERATED") && (
              <button
                type="button"
                onClick={handleVerify}
                disabled={isActionProcessing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition active:scale-95 cursor-pointer shadow-xs"
              >
                <ShieldCheck size={14} />
                Verify Document
              </button>
            )}

          {/* Super Admin: Release */}
          {isSuperAdmin && currentDoc && docStatus === "VERIFIED" && (
            <button
              type="button"
              onClick={handleRelease}
              disabled={isActionProcessing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition active:scale-95 cursor-pointer shadow-xs"
            >
              <Send size={14} />
              Release Document
            </button>
          )}

          {/* Super Admin: Archive */}
          {isSuperAdmin && currentDoc && docStatus !== "ARCHIVED" && (
            <button
              type="button"
              onClick={handleArchive}
              disabled={isActionProcessing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-250 bg-white hover:bg-slate-50 text-slate-650 text-xs font-bold transition cursor-pointer"
            >
              <Archive size={13} />
              Archive
            </button>
          )}
        </div>

        {/* Disabled Stubs Row */}
        <div className="flex items-center gap-2 flex-wrap text-slate-400">
          <button
            disabled
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-xs font-semibold cursor-not-allowed opacity-60"
            title="PDF conversion engine coming soon"
          >
            <Lock size={12} />
            Generate PDF
          </button>

          <button
            disabled
            type="button"
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60"
            title="Printing disabled"
          >
            <Printer size={13} />
          </button>

          <button
            disabled
            type="button"
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60"
            title="Sharing disabled"
          >
            <Share2 size={13} />
          </button>
        </div>
      </div>

      {/* Regeneration Confirmation Prompt Modal */}
      {showRegenConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <AlertTriangle size={24} />
              <h3 className="text-base font-bold text-slate-900 m-0">
                Regenerate Document?
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              This document was already generated (
              <span className="font-bold text-slate-800">
                {currentDoc?.version}
              </span>
              ). Generating again will create the next version (
              <span className="font-bold text-slate-800">
                V{(currentDoc?.versionNumber || 1) + 1}
              </span>
              ). Previous versions will be preserved in the audit history.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRegenConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRegen}
                className="px-4.5 py-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white font-bold text-xs transition cursor-pointer shadow-xs"
              >
                Proceed to Select Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History size={18} className="text-[#1d6fa4]" />
                <h3 className="text-base font-bold text-slate-900 m-0">
                  Document Version History
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition ${
                    item.isCurrent
                      ? "bg-sky-50/60 border-[#1d6fa4]/40"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {item.version}
                      </span>
                      {item.isCurrent && (
                        <span className="px-2 py-0.5 rounded-md bg-[#1d6fa4] text-white text-[10px] font-bold">
                          Active
                        </span>
                      )}
                      <span className="text-xs text-slate-500 font-semibold">
                        {item.fileName}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 m-0 mt-1">
                      Template: {item.templateName} • Generated by{" "}
                      {item.generatedBy} on {item.generatedAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {canDownload ? (
                      <button
                        type="button"
                        onClick={() => handleDownloadDocx(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer shadow-xs"
                      >
                        <Download size={12} />
                        Download
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold italic">
                        Not Released
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 text-right">
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Template Selection Dialog Portal */}
      <TemplateSelectionDialog
        isOpen={isTemplateDialogOpen}
        onClose={() => setIsTemplateDialogOpen(false)}
        quotationId={quotationId}
        quotationNumber={quotationNumber}
        customerName={customerName}
        onSuccess={handleTemplateSuccess}
      />
    </div>
  );
}
