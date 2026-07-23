"use client";

import { CheckCircle2, FileText, Check } from "lucide-react";

export interface TemplateItem {
  id: string;
  name: string;
  category: string;
  variant: string | null;
  version: string;
  uploadedBy: string;
  uploadedDate: string;
  status: "Active" | "Inactive";
  filePath: string;
  description?: string;
  placeholderCount?: number;
  validationPassed?: boolean;
}

interface TemplateCardProps {
  template: TemplateItem;
  isSelected: boolean;
  onSelect: (template: TemplateItem) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Solar System": "bg-sky-50 text-sky-700 border-sky-200",
  "Solar Water Heater": "bg-orange-50 text-orange-700 border-orange-200",
  "Solar Water Pump": "bg-teal-50 text-teal-700 border-teal-200",
  "Solar Street Light": "bg-violet-50 text-violet-700 border-violet-200",
};

function getCategoryColor(category: string) {
  return CATEGORY_COLORS[category] ?? "bg-slate-50 text-slate-700 border-slate-200";
}

function getCategoryShort(category: string) {
  return category.replace("Solar ", "").trim();
}

export default function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  const categoryColor = getCategoryColor(template.category);
  const categoryShort = getCategoryShort(template.category);

  return (
    <button
      type="button"
      onClick={() => onSelect(template)}
      className={`w-full text-left rounded-xl border transition-all duration-150 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6fa4] ${
        isSelected
          ? "border-[#1d6fa4] bg-sky-50/60 shadow-md shadow-sky-100"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="p-4 flex items-start gap-3.5">
        {/* DOCX Icon */}
        <div
          className={`flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            isSelected
              ? "bg-[#1d6fa4] border-[#1d6fa4] text-white"
              : "bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-sky-50 group-hover:text-[#1d6fa4] group-hover:border-sky-200"
          }`}
        >
          <FileText size={18} className="stroke-[1.75]" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <p className={`text-sm font-bold truncate max-w-[200px] ${isSelected ? "text-[#1d6fa4]" : "text-slate-900"}`}>
                {template.name}
              </p>
              {/* Version badge */}
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 border border-slate-200 text-slate-600 flex-shrink-0">
                {template.version}
              </span>
              {/* Active badge */}
              {template.status === "Active" && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 flex-shrink-0">
                  <CheckCircle2 size={9} />
                  Active
                </span>
              )}
            </div>

            {/* Radio check indicator */}
            <div
              className={`flex-shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                isSelected
                  ? "bg-[#1d6fa4] border-[#1d6fa4]"
                  : "bg-white border-slate-300 group-hover:border-slate-400"
              }`}
            >
              {isSelected && <Check size={11} className="text-white stroke-[3]" />}
            </div>
          </div>

          {/* Category + Variant badges row */}
          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${categoryColor}`}>
              {categoryShort}
            </span>
            {template.variant && template.variant !== "N/A" && template.variant !== "null" && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200">
                {template.variant}
              </span>
            )}
          </div>

          {/* Meta row */}
          <p className="mt-2 text-[10px] text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span>By {template.uploadedBy}</span>
            <span className="text-slate-300">•</span>
            <span>Updated {template.uploadedDate}</span>
          </p>
        </div>
      </div>
    </button>
  );
}
