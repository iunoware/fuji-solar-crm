// src\components\quotations\details\StatusBanner.tsx

"use client";

import {
  Calendar,
  User,
  Info,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import DateFormatter from "@/components/ui/DateFormatter";

interface StatusBannerProps {
  quotation: {
    status: string;
    createdDate: string;
    createdBy: string;
    createdRole: string;
    lastUpdated: string;
    version: string;
    rejectedBy?: string;
    rejectedDate?: string;
    rejectionReason?: string;
    approvedBy?: string;
    parentQuotationId?: string;
    parentQuotationNumber?: string;
  };
}

export default function StatusBanner({ quotation }: StatusBannerProps) {
  const getBannerConfig = (status: string) => {
    const baseClass =
      "rounded-xl p-4 border flex items-center justify-between gap-4 shadow-sm text-xs font-semibold";
    switch (status) {
      case "Draft":
        return {
          classes: `${baseClass} bg-slate-50 border-slate-200 text-slate-700`,
          icon: <FileEdit size={16} className="text-slate-500" />,
          message:
            "This quotation is in Draft. Click Edit to complete details and submit for approval review.",
        };
      case "Pending Approval":
        return {
          classes: `${baseClass} bg-amber-50/70 border-amber-200 text-amber-800`,
          icon: <Clock size={16} className="text-amber-600 animate-pulse" />,
          message:
            "Awaiting administrator review. This proposal is locked for standard edits.",
        };
      case "Approved":
        return {
          classes: `${baseClass} bg-emerald-50/70 border-emerald-200 text-emerald-800`,
          icon: <CheckCircle2 size={16} className="text-emerald-600" />,
          message:
            "Quotation has been approved! You can generate the final PDF and dispatch it to the customer.",
        };
      case "Rejected":
      case "Changes Requested":
        return {
          classes: `${baseClass} bg-red-50/90 border-red-200 text-red-900`,
          icon: <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />,
          message: `This quotation was REJECTED by ${quotation.rejectedBy || "Super Admin"}${quotation.rejectedDate ? ` on ${quotation.rejectedDate}` : ""}. Direct edits are disabled. Click "Create Revision" below to generate a new draft.`,
        };
      case "Customer Rejected":
        return {
          classes: `${baseClass} bg-orange-50/80 border-orange-200 text-orange-900`,
          icon: <AlertCircle size={18} className="text-orange-600 shrink-0 mt-0.5" />,
          message: `The customer rejected this quotation${quotation.rejectedDate ? ` on ${quotation.rejectedDate}` : ""}. Direct edits are disabled. Click "Create Revision" below to make a new version.`,
        };
      case "Sent":
        return {
          classes: `${baseClass} bg-blue-50/70 border-blue-200 text-blue-800`,
          icon: <CheckCircle2 size={16} className="text-blue-650" />,
          message:
            "Quotation has been dispatched to client. Awaiting response or contract signature.",
        };
      case "Cancelled":
        return {
          classes: `${baseClass} bg-red-50/70 border-red-200 text-red-800`,
          icon: <AlertCircle size={16} className="text-red-550" />,
          message:
            "This quotation is cancelled and no longer active. You can duplicate it to start a new draft.",
        };
      default:
        return {
          classes: `${baseClass} bg-slate-50 border-slate-200 text-slate-700`,
          icon: <Info size={16} className="text-slate-500" />,
          message: "Quotation details loaded.",
        };
    }
  };

  const config = getBannerConfig(quotation.status);
  // const isRejected =
  //   quotation.status === "Rejected" || quotation.status === "Changes Requested";

  const isRejected =
    quotation.status === "Rejected" ||
    quotation.status === "Changes Requested" ||
    quotation.status === "Customer Rejected";

  return (
    <div className="flex flex-col gap-2">
      <div className={config.classes}>
        <div className="flex items-center gap-3">
          <div className="shrink-0">{config.icon}</div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-slate-900 font-bold leading-tight">
              {config.message}
            </span>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <User size={11} />
                Created by: {quotation.createdBy} ({quotation.createdRole})
              </span>
              <span className="text-slate-300 select-none font-light">|</span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={11} />
                Date: {quotation.createdDate}
              </span>
              <span className="text-slate-300 select-none font-light">|</span>
              <span className="inline-flex items-center gap-1">
                <RotateCcw size={11} />
                {/* Updated: {quotation.lastUpdated} */}
                Updated: <DateFormatter date={quotation.lastUpdated} />
              </span>
              {quotation.parentQuotationNumber && (
                <>
                  <span className="text-slate-300 select-none font-light">|</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1d6fa4]">
                    Revision of {quotation.parentQuotationNumber}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* <div className="hidden sm:flex shrink-0 items-center gap-1.5 bg-white/70 px-2 py-1 rounded-md border border-inherit">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase select-none leading-none tracking-wider">
            Version
          </span>
          <span className="text-xs font-black text-slate-700 leading-none">
            {quotation.version}
          </span>
        </div> */}

        <div className="flex shrink-0 items-center gap-2">
          {quotation.approvedBy && <Badge variant="success">Manager Approved</Badge>}
          <div className="hidden sm:flex items-center gap-1.5 bg-white/70 px-2 py-1 rounded-md border border-inherit">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase select-none leading-none tracking-wider">
              Version
            </span>
            <span className="text-xs font-black text-slate-700 leading-none">
              {quotation.version}
            </span>
          </div>
        </div>
      </div>

      {/* Rejection Detail Card */}
      {isRejected && quotation.rejectionReason && (
        <div className="bg-red-50/60 border border-red-200 rounded-xl p-3.5 flex flex-col gap-1 text-xs">
          <span className="font-extrabold text-red-900 uppercase tracking-wider text-[10px]">
            Rejection Reason
          </span>
          <p className="text-red-850 font-semibold m-0 bg-white/80 p-2.5 rounded-lg border border-red-150 whitespace-pre-wrap">
            &quot;{quotation.rejectionReason}&quot;
          </p>
        </div>
      )}
    </div>
  );
}
