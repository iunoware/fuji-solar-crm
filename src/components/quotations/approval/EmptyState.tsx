"use client";

import { CheckCircle2, ChevronRight } from "lucide-react";

interface EmptyStateProps {
  onClearFilters: () => void;
  isFilterEmpty: boolean;
  onViewApproved: () => void;
}

export default function EmptyState({
  onClearFilters,
  isFilterEmpty,
  onViewApproved
}: EmptyStateProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 shadow-sm text-center flex flex-col items-center justify-center min-h-[300px]">
      
      {/* Icon */}
      <div className="h-14 w-14 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-4 shadow-inner">
        <CheckCircle2 size={28} className="stroke-[1.5]" />
      </div>

      {/* Message */}
      <h3 className="text-sm font-bold text-slate-800 tracking-tight m-0 select-none">
        {isFilterEmpty ? "No Match Found" : "No Quotations Awaiting Approval"}
      </h3>
      <p className="text-xs text-slate-400 font-semibold max-w-sm mt-1.5 leading-relaxed m-0">
        {isFilterEmpty 
          ? "There are no pending approvals matching your selected filter query. Clear your filters to view all entries."
          : "Great job! Everything submitted to the approval inbox has been reviewed and cleared."
        }
      </p>

      {/* CTA Button */}
      <div className="flex items-center gap-2.5 mt-5">
        {isFilterEmpty ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 border border-slate-250 bg-white text-slate-700 hover:bg-slate-50 rounded-xl font-bold text-xs cursor-pointer transition shadow-2xs"
          >
            Reset Search Filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onViewApproved}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4.5 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95 group"
          >
            View Approved Quotations
            <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

    </div>
  );
}
