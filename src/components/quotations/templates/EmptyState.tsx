"use client";

import { FileWarning, Upload, Layers } from "lucide-react";

interface EmptyStateProps {
  onUploadClick: () => void;
  onClearFilters?: () => void;
  isFilterEmpty: boolean;
}

export default function EmptyState({
  onUploadClick,
  onClearFilters,
  isFilterEmpty
}: EmptyStateProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 shadow-sm text-center flex flex-col items-center justify-center min-h-[300px]">
      
      {/* Icon */}
      <div className="h-14 w-14 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-4 shadow-inner">
        <FileWarning size={28} className="stroke-[1.5]" />
      </div>

      {/* Message */}
      <h3 className="text-sm font-bold text-slate-800 tracking-tight m-0 select-none">
        {isFilterEmpty ? "No Match Found" : "No Templates Available"}
      </h3>
      <p className="text-xs text-slate-400 font-semibold max-w-sm mt-1.5 leading-relaxed m-0">
        {isFilterEmpty 
          ? "There are no templates matching your selected filter parameters. Clear your filters or try a different search query."
          : "Get started by uploading your first MS Word DOCX template configuration sheet."
        }
      </p>

      {/* CTAs */}
      <div className="flex items-center gap-2.5 mt-5">
        {isFilterEmpty ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 border border-slate-250 bg-white text-slate-700 hover:bg-slate-50 rounded-xl font-bold text-xs cursor-pointer transition shadow-2xs"
          >
            Reset Filters
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-sm transition border-none cursor-pointer active:scale-95"
            >
              <Upload size={13} />
              Upload Template
            </button>
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs transition cursor-pointer"
            >
              <Layers size={13} />
              Import Pack
            </button>
          </>
        )}
      </div>

    </div>
  );
}
