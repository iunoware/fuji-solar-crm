"use client";

import { FileText, MoreVertical, Eye, FileUp, Copy, Download, ToggleLeft, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  variant: string;
  customerType?: string;
  version: string;
  status: "Active" | "Inactive";
  uploadedBy: string;
  uploadedDate: string;
  lastUpdated: string;
  usageCount: number;
}

interface TemplateTableProps {
  templates: TemplateItem[];
  onSelect: (temp: TemplateItem) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (temp: TemplateItem) => void;
  onDownload: (temp: TemplateItem) => void;
  onReplace: (temp: TemplateItem) => void;
}

export default function TemplateTable({
  templates,
  onSelect,
  onToggleStatus,
  onDelete,
  onDuplicate,
  onDownload,
  onReplace
}: TemplateTableProps) {
  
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
    const base = "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border select-none uppercase tracking-wider leading-none";
    if (status === "Active") return `${base} bg-emerald-50 border-emerald-250 text-emerald-800`;
    return `${base} bg-slate-50 border-slate-200 text-slate-500`;
  };

  const getCategoryBadge = (category: string) => {
    const base = "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border leading-none";
    switch (category) {
      case "Solar System": return `${base} bg-amber-50 border-amber-200 text-amber-800`;
      case "Solar Water Heater": return `${base} bg-sky-50 border-sky-200 text-sky-800`;
      case "Solar Water Pump": return `${base} bg-teal-50 border-teal-200 text-teal-800`;
      default: return `${base} bg-indigo-50 border-indigo-200 text-indigo-855`;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-450 uppercase select-none tracking-wider">
              <th className="py-3 px-5">Template Layout Name</th>
              <th className="py-3 px-5">Category & Specs</th>
              {/* <th className="py-3 px-5 text-center">Version</th> */}
              <th className="py-3 px-5">Uploaded By</th>
              <th className="py-3 px-5">Upload Date</th>
              {/* <th className="py-3 px-5">Usage Count</th> */}
              <th className="py-3 px-5 text-center">Status</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-semibold">
            {templates.map((temp) => (
              <tr
                key={temp.id}
                className="hover:bg-slate-50/50 transition-colors duration-150"
              >
                {/* Template Name */}
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50/50 text-[#1d6fa4] border border-blue-100/50 rounded-xl shrink-0 select-none">
                      <FileText size={16} />
                    </div>
                    <span
                      onClick={() => onSelect(temp)}
                      className="font-bold text-slate-900 text-[13px] tracking-tight hover:text-[#1d6fa4] cursor-pointer transition"
                    >
                      {temp.name}
                    </span>
                  </div>
                </td>

                {/* Category Badges */}
                <td className="py-3.5 px-5 select-none">
                  <div className="flex items-center gap-1.5 flex-wrap">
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
                  </div>
                </td>

                {/* Version */}
                {/* <td className="py-3.5 px-5 text-center select-none">
                  <span className="px-2 py-0.5 bg-slate-100 border border-slate-200/50 rounded font-bold text-slate-600 text-[10.5px]">
                    {temp.version}
                  </span>
                </td> */}

                {/* Uploaded By */}
                <td className="py-3.5 px-5 text-slate-700 font-medium">{temp.uploadedBy}</td>

                {/* Upload Date */}
                <td className="py-3.5 px-5 text-slate-500 font-medium">{temp.uploadedDate}</td>

                {/* Usage Count */}
                {/* <td className="py-3.5 px-5 text-slate-500 font-medium">{temp.usageCount} times</td> */}

                {/* Status */}
                <td className="py-3.5 px-5 text-center select-none">
                  <span className={getStatusBadge(temp.status)}>{temp.status}</span>
                </td>

                {/* Actions Dropdown */}
                <td className="py-3.5 px-5 text-right">
                  <div className="relative inline-block">
                    <button
                      type="button"
                      onClick={() => setActiveDropdownId(activeDropdownId === temp.id ? null : temp.id)}
                      className="p-1 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    >
                      <MoreVertical size={14} />
                    </button>

                    {activeDropdownId === temp.id && (
                      <div
                        ref={dropdownRef}
                        className="absolute right-0 top-full mt-1.5 z-40 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 min-w-35 text-left animate-in zoom-in-95 duration-100"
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

                        {/* <button
                          onClick={() => { onDuplicate(temp); setActiveDropdownId(null); }}
                          className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                        >
                          <Copy size={12} /> Duplicate
                        </button> */}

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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
