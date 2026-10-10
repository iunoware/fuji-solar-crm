"use client";

import { FileText, Download, CheckCircle2, ShieldCheck, Clock, AlertCircle } from "lucide-react";
import { downloadQuotationPdf } from "@/lib/quotation-download";

interface DocumentDownloadCenterProps {
  quotationId: string;
  quotationNumber?: string;
  customerName: string;
  currentUserRole: string;
  status?: string;
  onDownload?: () => void;
}

export default function DocumentDownloadCenter({
  quotationId,
  quotationNumber = "N/A",
  customerName,
  currentUserRole = "",
  status = "Draft",
  onDownload,
}: DocumentDownloadCenterProps) {
  const isSuper =
    currentUserRole === "SUPER_ADMIN" ||
    currentUserRole === "MANAGER" ||
    currentUserRole === "Super Admin" ||
    currentUserRole === "Manager";
  const isApprovedOrSent = status === "Approved" || status === "Sent";
  const canDownload = isSuper || isApprovedOrSent;

  const handlePdfClick = async () => {
    if (!canDownload) return;
    if (onDownload) {
      onDownload();
    } else {
      await downloadQuotationPdf(quotationId, quotationNumber, customerName, status);
    }
  };

  const getStatusBadge = () => {
    const base = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border select-none";
    switch (status) {
      case "Approved":
      case "Sent":
        return (
          <span className={`${base} bg-emerald-50 border-emerald-200 text-emerald-800`}>
            <CheckCircle2 size={12} /> Ready for Download
          </span>
        );
      case "Pending Approval":
        return (
          <span className={`${base} bg-amber-50 border-amber-250 text-amber-800`}>
            <Clock size={12} className="animate-pulse" /> Awaiting Approval
          </span>
        );
      case "Rejected":
      case "Changes Requested":
        return (
          <span className={`${base} bg-red-50 border-red-200 text-red-700`}>
            <AlertCircle size={12} /> Rejected
          </span>
        );
      default:
        return (
          <span className={`${base} bg-slate-100 border-slate-200 text-slate-600`}>
            <FileText size={12} /> Draft Proposal
          </span>
        );
    }
  };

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
              Official Proposal PDF Generation & Distribution
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {getStatusBadge()}
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4.5 rounded-xl bg-slate-50 border border-slate-150 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
            Official Document Standard
          </span>
          <span className="font-bold text-slate-800 text-sm">
            PDF Proposal Document ({quotationNumber})
          </span>
          <span className="text-slate-500 text-[11px] font-semibold">
            Customer: {customerName}
          </span>
        </div>

        <div>
          <button
            type="button"
            onClick={handlePdfClick}
            disabled={!canDownload}
            title={
              canDownload
                ? "Generate / Download Proposal PDF"
                : "PDF download is available once quotation is approved"
            }
            className={`inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold transition shadow-xs ${
              canDownload
                ? "bg-[#1d6fa4] text-white hover:bg-[#15537c] cursor-pointer active:scale-95"
                : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-60"
            }`}
          >
            <Download size={14} />
            {canDownload
              ? "Generate / Download Proposal PDF"
              : "Download Available After Approval"}
          </button>
        </div>
      </div>
    </div>
  );
}
