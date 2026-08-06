"use client";

import { CheckSquare, RefreshCw, Download, Settings } from "lucide-react";
import { toast } from "sonner";

interface ApprovalHeaderProps {
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function ApprovalHeader({
  onRefresh,
  isRefreshing,
}: ApprovalHeaderProps) {
  const handleExport = () => {
    toast.success("Approvals Data Exported", {
      description: "Downloaded approval audit log sheet.",
    });
  };

  const handleSettings = () => {
    toast.info("Approval Settings Panel Launched", {
      description:
        "Modify routing logic, SLA thresholds, and notification rules.",
    });
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-100 shadow-inner">
          <CheckSquare size={22} className="stroke-[1.75]" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950 m-0">
            Approval Queue
          </h1>
          <p className="mt-1 text-xs text-slate-500 m-0 leading-relaxed font-medium">
            Review and approve pending quotations submitted by your sales and
            engineering teams.
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <RefreshCw
            size={13}
            className={isRefreshing ? "animate-spin text-amber-600" : ""}
          />
          Refresh
        </button>

        {/* Export */}
        {/* <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <Download size={13} />
          Export Queue
        </button> */}

        {/* Settings */}
        {/* <button
          type="button"
          onClick={handleSettings}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <Settings size={13} />
          SLA Settings
        </button> */}
      </div>
    </div>
  );
}
