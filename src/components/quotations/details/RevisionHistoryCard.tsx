"use client";

import Link from "next/link";
import { GitCommit, ExternalLink, AlertCircle, CheckCircle2, Clock, FileEdit } from "lucide-react";

export interface RevisionChainItem {
  id: string;
  quotationNumber: string;
  version: string;
  status: string;
  createdAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  isCurrent?: boolean;
}

interface RevisionHistoryCardProps {
  chain: RevisionChainItem[];
}

export default function RevisionHistoryCard({ chain }: RevisionHistoryCardProps) {
  if (!chain || chain.length <= 1) return null;

  const getStatusBadge = (status: string, isCurrent?: boolean) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pending Approval":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Rejected":
      case "Changes Requested":
        return "bg-red-50 text-red-700 border-red-200";
      case "Sent":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved":
        return <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />;
      case "Pending Approval":
        return <Clock size={13} className="text-amber-600 shrink-0 animate-pulse" />;
      case "Rejected":
      case "Changes Requested":
        return <AlertCircle size={13} className="text-red-600 shrink-0" />;
      default:
        return <FileEdit size={13} className="text-slate-500 shrink-0" />;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5 transition-all duration-200 hover:shadow-md">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-50 text-[#1d6fa4] rounded-lg border border-sky-100">
            <GitCommit size={15} />
          </div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">
            Revision History
          </h3>
        </div>
        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-full">
          {chain.length} Versions
        </span>
      </div>

      <div className="flex flex-col gap-2.5 relative">
        {chain.map((item, idx) => {
          const isCurrent = item.isCurrent;
          return (
            <div
              key={item.id}
              className={`p-3 rounded-xl border transition-all duration-150 flex flex-col gap-1.5 ${
                isCurrent
                  ? "bg-sky-50/40 border-[#1d6fa4]/40 ring-1 ring-[#1d6fa4]/20 shadow-sm"
                  : "bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                    {item.version}
                  </span>
                  <span className="text-[11px] font-bold text-slate-650">
                    {item.quotationNumber}
                  </span>
                  {isCurrent && (
                    <span className="bg-[#1d6fa4] text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded leading-none">
                      Viewing
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border leading-none ${getStatusBadge(
                      item.status,
                      isCurrent
                    )}`}
                  >
                    {getStatusIcon(item.status)}
                    {item.status}
                  </span>

                  {!isCurrent && (
                    <Link
                      href={`/quotations/${item.id}`}
                      className="p-1 text-slate-400 hover:text-[#1d6fa4] transition-colors rounded-md hover:bg-white border border-transparent hover:border-slate-200"
                      title="View Quotation"
                    >
                      <ExternalLink size={13} />
                    </Link>
                  )}
                </div>
              </div>

              {item.rejectionReason && item.status === "Rejected" && (
                <p className="text-[11px] text-red-800 font-medium italic m-0 bg-red-50/80 p-2 rounded border border-red-150 line-clamp-2">
                  "{item.rejectionReason}"
                </p>
              )}

              {item.createdAt && (
                <span className="text-[9.5px] text-slate-400 font-semibold text-right">
                  {item.createdAt}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
