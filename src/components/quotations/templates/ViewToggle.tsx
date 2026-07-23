"use client";

import { Grid, List } from "lucide-react";

interface ViewToggleProps {
  viewMode: "grid" | "table";
  setViewMode: (m: "grid" | "table") => void;
  resultCount: number;
}

export default function ViewToggle({
  viewMode,
  setViewMode,
  resultCount
}: ViewToggleProps) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 pb-3 mt-1 select-none">
      
      {/* Counters */}
      <span className="text-xs text-slate-500 font-semibold leading-none">
        Showing <span className="font-bold text-slate-800">{resultCount}</span> template configurations
      </span>

      {/* Toggles group */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => setViewMode("grid")}
          className={`p-1.5 rounded-lg transition duration-150 cursor-pointer ${
            viewMode === "grid"
              ? "bg-white text-[#1d6fa4] shadow-xs"
              : "text-slate-400 hover:text-slate-700"
          }`}
          title="Grid View"
        >
          <Grid size={13.5} className="stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={() => setViewMode("table")}
          className={`p-1.5 rounded-lg transition duration-150 cursor-pointer ${
            viewMode === "table"
              ? "bg-white text-[#1d6fa4] shadow-xs"
              : "text-slate-400 hover:text-slate-700"
          }`}
          title="Table View"
        >
          <List size={13.5} className="stroke-[2.5]" />
        </button>
      </div>

    </div>
  );
}
