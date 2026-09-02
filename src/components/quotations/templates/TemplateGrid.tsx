"use client";

import { FileText, MoreVertical, Eye, FileUp, Copy, Download, ToggleLeft, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  variant: string;
  customerType?: string;
  productModel?: string;
  version: string;
  status: "Active" | "Inactive";
  uploadedBy: string;
  uploadedDate: string;
  lastUpdated: string;
  usageCount: number;
  description: string;
}

interface TemplateGridProps {
  templates: TemplateItem[];
  onSelect: (temp: TemplateItem) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (temp: TemplateItem) => void;
  onDownload: (temp: TemplateItem) => void;
  onReplace: (temp: TemplateItem) => void;
}

export default function TemplateGrid({
  templates,
  onSelect,
  onToggleStatus,
  onDelete,
  onDuplicate,
  onDownload,
  onReplace
}: TemplateGridProps) {
  
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdownId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getStatusBadge = (status: string) => {
    const base = "inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border select-none uppercase tracking-wider";
    if (status === "Active") return `${base} bg-emerald-50 border-emerald-250 text-emerald-800`;
    return `${base} bg-slate-50 border-slate-200 text-slate-500`;
  };

  const getCategoryBadge = (category: string) => {
    const base = "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border leading-none";
    switch (category) {
      case "Solar System": return `${base} bg-amber-50 border-amber-200 text-amber-800`;
      case "Solar Water Heater": return `${base} bg-sky-50 border-sky-200 text-sky-800`;
      case "Solar Water Pump": return `${base} bg-teal-50 border-teal-200 text-teal-800`;
      default: return `${base} bg-indigo-50 border-indigo-200 text-indigo-850`;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {templates.map((temp) => (
        <div
          key={temp.id}
          className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-[#1d6fa4]/40 hover:-translate-y-0.5 transition-all duration-200 flex flex-col gap-4 relative group"
        >
          
          {/* Card Top: Icon, Name, Active badge, Version badge */}
          <div className="flex items-start gap-3 select-none">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 border border-blue-100/50 text-[#1d6fa4] shrink-0">
              <FileText size={20} className="stroke-[1.5]" />
            </div>

            <div className="flex flex-col min-w-0 flex-1">
              <h4
                onClick={() => onSelect(temp)}
                className="text-[13.5px] font-bold tracking-tight text-slate-900 m-0 hover:text-[#1d6fa4] cursor-pointer transition leading-tight truncate"
                title={temp.name}
              >
                {temp.name}
              </h4>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className={getStatusBadge(temp.status)}>{temp.status}</span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200/60 text-[9px] font-extrabold text-slate-700 leading-none">
                  {temp.version}
                </span>
              </div>
            </div>
          </div>

          {/* Card Middle: Short Description & Badges */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] text-slate-500 m-0 leading-relaxed font-semibold line-clamp-2">
              {temp.description || "Quotation document configuration layout schema."}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 select-none">
              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold leading-none border ${
                temp.customerType === "Commercial"
                  ? "bg-purple-50 border-purple-200 text-purple-800"
                  : "bg-sky-50 border-sky-200 text-sky-800"
              }`}>
                {temp.customerType || "Residential"}
              </span>
              <span className={getCategoryBadge(temp.category)}>{temp.category}</span>
              {temp.category === "Solar System" && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-violet-50 border border-violet-100 text-violet-750 text-[10px] font-extrabold leading-none">
                  {temp.variant}
                </span>
              )}
              {temp.productModel && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-50 border border-sky-100 text-sky-750 text-[10px] font-extrabold leading-none">
                  {temp.productModel}
                </span>
              )}
            </div>
          </div>

          {/* Card Bottom: Uploaded By, Last Updated, Usage Count, Actions Menu */}
          <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-semibold border-t border-slate-100 pt-3.5 select-none mt-auto">
            <div className="flex flex-col gap-0.5">
              <span>Uploaded by: <span className="text-slate-655 font-bold">{temp.uploadedBy}</span></span>
              <span>Updated: <span className="text-slate-655 font-medium">{temp.lastUpdated}</span></span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200/50 px-2 py-0.5 rounded-full font-bold">
                Used: {temp.usageCount} times
              </span>

              {/* Actions dropdown wrapper */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveDropdownId(activeDropdownId === temp.id ? null : temp.id)}
                  className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer flex items-center justify-center"
                >
                  <MoreVertical size={14} />
                </button>

                {activeDropdownId === temp.id && (
                  <div
                    ref={dropdownRef}
                    className="absolute right-0 bottom-full mb-2 z-40 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 min-w-[140px] text-left animate-in zoom-in-95 duration-100"
                  >
                    <button
                      onClick={() => { onSelect(temp); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <Eye size={12} /> View Details
                    </button>

                    <button
                      onClick={() => { onReplace(temp); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <FileUp size={12} /> Replace Layout
                    </button>

                    <button
                      onClick={() => { onDuplicate(temp); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <Copy size={12} /> Duplicate
                    </button>

                    <button
                      onClick={() => { onDownload(temp); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <Download size={12} /> Download
                    </button>

                    <button
                      onClick={() => { onToggleStatus(temp.id); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <ToggleLeft size={12} /> Toggle State
                    </button>

                    <div className="border-t border-slate-100 my-1 select-none" />

                    <button
                      onClick={() => { onDelete(temp.id); setActiveDropdownId(null); }}
                      className="w-full px-3 py-1.5 hover:bg-red-50 text-[11px] font-bold text-red-600 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                    >
                      <Trash2 size={12} /> Delete Template
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      ))}
    </div>
  );
}
