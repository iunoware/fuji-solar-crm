"use client";

import Link from "next/link";
import { ArrowLeft, Edit, Download, FileText } from "lucide-react";

interface HeaderProps {
  quotation: {
    id: string;
    quotationNumber?: string;
    customerName: string;
    category: string;
    variant: string;
    version: string;
    status: string;
  };
  currentUserRole?: string;
  onPdfClick: () => void;
}

export default function Header({
  quotation,
  currentUserRole = "",
  onPdfClick,
}: HeaderProps) {
  const isSuper =
    currentUserRole === "SUPER_ADMIN" ||
    currentUserRole === "MANAGER" ||
    currentUserRole === "Super Admin" ||
    currentUserRole === "Manager";
  const qNo = quotation.quotationNumber || quotation.id;

  const getStatusBadgeClass = (status: string) => {
    const base =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none uppercase tracking-wider";
    switch (status) {
      case "Draft":
        return `${base} bg-slate-50 border-slate-200 text-slate-600`;
      case "Pending Approval":
        return `${base} bg-amber-50 border-amber-200 text-amber-700`;
      case "Approved":
        return `${base} bg-emerald-50 border-emerald-250 text-emerald-800`;
      case "Sent":
        return `${base} bg-blue-50 border-blue-200 text-blue-700`;
      case "Rejected":
      case "Changes Requested":
        return `${base} bg-red-50 border-red-200 text-red-700`;
      default:
        return `${base} bg-slate-50 border-slate-200 text-slate-650`;
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Breadcrumb back link */}
      <div>
        <Link
          href="/quotations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={13} className="stroke-[2.5]" />
          Back to Quotations List
        </Link>
      </div>

      {/* Main Header Container */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100/50 shadow-inner">
            <FileText size={22} className="stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-slate-950 m-0">
                {qNo}
              </h1>
              <span className={getStatusBadgeClass(quotation.status)}>
                {quotation.status}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 border border-slate-200 text-slate-700">
                {quotation.version}
              </span>
            </div>

            {/* Metadata subtags */}
            <p className="mt-1.5 text-xs text-slate-500 m-0 flex flex-wrap items-center gap-1.5 leading-none font-medium">
              <span>Client:</span>
              <span className="font-bold text-slate-800">{quotation.customerName}</span>
              <span className="text-slate-350">•</span>
              <span>Category:</span>
              <span className="font-bold text-slate-800">{quotation.category}</span>
              {quotation.category === "Solar System" && (
                <>
                  <span className="text-slate-350">•</span>
                  <span>Grid Variant:</span>
                  <span className="font-bold text-slate-800">{quotation.variant}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Action utility row */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Edit — Draft status only */}
          {quotation.status === "Draft" && (
            <Link
              href={`/quotations/new?edit=${quotation.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
            >
              <Edit size={13} />
              Edit Draft
            </Link>
          )}

          {/* Generate / Download PDF — Available for Super Admin/Manager, or when Approved for City Admin */}
          {(isSuper ||
            quotation.status === "Approved" ||
            quotation.status === "Sent") && (
            <button
              type="button"
              onClick={onPdfClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
            >
              <Download size={13} />
              Generate / View PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
