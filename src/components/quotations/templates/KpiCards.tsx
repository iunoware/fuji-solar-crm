"use client";

import {
  FolderOpen,
  CheckCircle2,
  XCircle,
  History,
  TrendingUp
} from "lucide-react";

interface KpiCardsProps {
  total: number;
  active: number;
  inactive: number;
  latestVersion?: string;
  mostUsedName: string;
}

export default function KpiCards({
  total,
  active,
  inactive,
  // latestVersion,
  mostUsedName
}: KpiCardsProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Card 1: Total */}
      <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 flex flex-col gap-3 group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
            Total Templates
          </span>
          <div className="p-2 bg-slate-50 group-hover:bg-sky-50 group-hover:text-[#1d6fa4] rounded-lg text-slate-500 transition-colors duration-200">
            <FolderOpen size={16} />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {total}
          </span>
          <span className="text-[9px] font-bold text-sky-750 bg-sky-50 px-1.5 py-0.5 rounded-full border border-sky-100/50">
            All Files
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-sky-500 shadow-sm" />
          <span className="text-[10px] text-slate-450 font-medium">Uploaded config layouts</span>
        </div>
      </div>

      {/* Card 2: Active */}
      <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 flex flex-col gap-3 group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
            Active Templates
          </span>
          <div className="p-2 bg-emerald-50/50 group-hover:bg-emerald-100/50 group-hover:text-emerald-700 rounded-lg text-emerald-600 transition-colors duration-200">
            <CheckCircle2 size={16} />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-emerald-700 tracking-tight">
            {active}
          </span>
          <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100/50">
            Enabled
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm" />
          <span className="text-[10px] text-slate-450 font-medium">Ready for rendering</span>
        </div>
      </div>

      {/* Card 3: Inactive */}
      <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 flex flex-col gap-3 group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
            Inactive Templates
          </span>
          <div className="p-2 bg-slate-50 group-hover:bg-slate-100 group-hover:text-slate-655 rounded-lg text-slate-500 transition-colors duration-200">
            <XCircle size={16} />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-500 tracking-tight">
            {inactive}
          </span>
          <span className="text-[9px] font-bold text-slate-505 bg-slate-100 px-1.5 py-0.5 rounded-full border border-slate-200/50">
            Disabled
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-slate-400 shadow-sm" />
          <span className="text-[10px] text-slate-450 font-medium">Deprecated drafts</span>
        </div>
      </div>

      {/* Card 4: Latest Version */}
      {/* <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 flex flex-col gap-3 group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
            Latest Version
          </span>
          <div className="p-2 bg-violet-50/50 group-hover:bg-violet-100/50 group-hover:text-violet-700 rounded-lg text-violet-650 transition-colors duration-200">
            <History size={16} />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-violet-750 tracking-tight">
            {latestVersion}
          </span>
          <span className="text-[9px] font-bold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-full border border-violet-100/50">
            Current
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-violet-500 shadow-sm" />
          <span className="text-[10px] text-slate-450 font-medium">Active layout release</span>
        </div>
      </div> */}

      {/* Card 5: Most Used */}
      <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 flex flex-col gap-3 group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
            Most Used
          </span>
          <div className="p-2 bg-amber-50/50 group-hover:bg-amber-100/50 group-hover:text-amber-700 rounded-lg text-amber-600 transition-colors duration-200">
            <TrendingUp size={16} />
          </div>
        </div>
        <div className="flex items-baseline gap-2 min-w-0 w-full">
          <span className="text-sm font-extrabold text-slate-900 tracking-tight truncate flex-1 block" title={mostUsedName}>
            {mostUsedName}
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-auto">
          <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-sm" />
          <span className="text-[10px] text-slate-450 font-medium">Highest citation count</span>
        </div>
      </div>

    </section>
  );
}
