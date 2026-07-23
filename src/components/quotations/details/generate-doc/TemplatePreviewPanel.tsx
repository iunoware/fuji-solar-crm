"use client";

import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Tag,
  User,
  Calendar,
  Hash,
  Layers,
} from "lucide-react";
import type { TemplateItem } from "./TemplateCard";

interface TemplatePreviewPanelProps {
  template: TemplateItem;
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

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}
function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-2.5 py-2.5 border-b border-slate-100 last:border-0">
      <div className="flex-shrink-0 mt-0.5 text-slate-400">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide leading-none mb-0.5">{label}</p>
        <div className="text-xs font-semibold text-slate-800 leading-snug">{value}</div>
      </div>
    </div>
  );
}

export default function TemplatePreviewPanel({ template }: TemplatePreviewPanelProps) {
  const categoryColor = getCategoryColor(template.category);
  const isValidationOk = template.validationPassed !== false;

  return (
    <div className="flex flex-col h-full">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1d6fa4] text-white flex-shrink-0">
            <FileText size={18} className="stroke-[1.75]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 truncate leading-tight">{template.name}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Template Preview</p>
          </div>
        </div>
      </div>

      {/* Detail rows */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-0">
        <DetailRow
          icon={<Layers size={13} />}
          label="Version"
          value={
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 border border-slate-200 text-slate-700">
              {template.version}
            </span>
          }
        />
        <DetailRow
          icon={<Tag size={13} />}
          label="Category"
          value={
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${categoryColor}`}>
              {template.category}
            </span>
          }
        />
        {template.variant && template.variant !== "N/A" && template.variant !== "null" && (
          <DetailRow
            icon={<Tag size={13} />}
            label="Variant"
            value={
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200">
                {template.variant}
              </span>
            }
          />
        )}
        <DetailRow
          icon={<User size={13} />}
          label="Uploaded By"
          value={template.uploadedBy}
        />
        <DetailRow
          icon={<Calendar size={13} />}
          label="Upload Date"
          value={template.uploadedDate}
        />
        {template.placeholderCount !== undefined && (
          <DetailRow
            icon={<Hash size={13} />}
            label="Placeholders"
            value={`${template.placeholderCount} supported fields`}
          />
        )}
        <DetailRow
          icon={
            isValidationOk
              ? <CheckCircle2 size={13} className="text-emerald-600" />
              : <AlertTriangle size={13} className="text-amber-500" />
          }
          label="Validation Status"
          value={
            isValidationOk ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-xs">
                <CheckCircle2 size={11} className="stroke-[2.5]" />
                Passed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold text-xs">
                <AlertTriangle size={11} className="stroke-[2.5]" />
                Warnings found
              </span>
            )
          }
        />
      </div>

      {/* Validation warning note */}
      {!isValidationOk && (
        <div className="mx-4 mb-4 p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2">
          <AlertTriangle size={13} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-relaxed">
            This template has placeholder warnings. The document may render with some empty fields. You can still proceed.
          </p>
        </div>
      )}

      {/* Selection indicator */}
      <div className="p-4 pt-0">
        <div className="rounded-lg bg-[#1d6fa4]/5 border border-[#1d6fa4]/20 p-2.5 flex items-center gap-2">
          <CheckCircle2 size={13} className="text-[#1d6fa4] flex-shrink-0" />
          <p className="text-[10px] text-[#1d6fa4] font-semibold leading-snug">
            This template is selected for generation
          </p>
        </div>
      </div>
    </div>
  );
}
