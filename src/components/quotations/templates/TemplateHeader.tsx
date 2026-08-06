"use client";

import Link from "next/link";
import {
  LayoutTemplate,
  Upload,
  Download,
  RefreshCw,
  Layers,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";

interface TemplateHeaderProps {
  onUploadClick: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function TemplateHeader({
  onUploadClick,
  onRefresh,
  isRefreshing,
}: TemplateHeaderProps) {
  const handleImport = () => {
    toast.info("Import Wizard Opened", {
      description:
        "Select file metadata spreadsheets to bulk-register template configurations.",
    });
  };

  const handleExport = () => {
    toast.success("Templates Configuration Exported", {
      description: "Downloaded settings config metadata JSON copy.",
    });
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100/50 shadow-inner">
          <LayoutTemplate size={22} className="stroke-[1.75]" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950 m-0">
            Template Management
          </h1>
          <p className="mt-1 text-xs text-slate-500 m-0 leading-relaxed font-medium">
            Configure DOCX templates, layouts, mapping indicators, and automated
            rendering blueprints.
          </p>
        </div>
      </div>

      {/* Button controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Placeholder Library Page Link */}
        <Link
          href="/quotations/placeholders"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-[#1d6fa4] rounded-xl font-extrabold text-xs transition active:scale-95 shadow-2xs cursor-pointer text-decoration-none"
        >
          <BookOpen size={14} className="stroke-[2.2]" />
          Placeholder Library
        </Link>

        {/* Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <RefreshCw
            size={13}
            className={isRefreshing ? "animate-spin text-[#1d6fa4]" : ""}
          />
          Refresh
        </button>

        {/* Import */}
        {/* <button
          type="button"
          onClick={handleImport}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <Layers size={13} />
          Import
        </button> */}

        {/* Export */}
        {/* <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs text-slate-650 transition active:scale-95 shadow-sm cursor-pointer"
        >
          <Download size={13} />
          Export
        </button> */}

        {/* Upload Template */}
        <button
          type="button"
          onClick={onUploadClick}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-sm transition border-none cursor-pointer active:scale-95"
        >
          <Upload size={14} className="stroke-[2.5]" />
          Upload Template
        </button>
      </div>
    </div>
  );
}
