"use client";

import { useState } from "react";
import {
  X,
  FileText,
  Info,
  Calendar,
  User,
  History,
  TrendingUp,
  Activity,
  Layers,
  ArrowRight,
  TrendingDown
} from "lucide-react";
import { toast } from "sonner";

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
  description: string;
}

interface TemplateDrawerProps {
  template: TemplateItem | null;
  onClose: () => void;
  onDownload?: (temp: TemplateItem) => void;
  onReplace?: (temp: TemplateItem) => void;
}

export default function TemplateDrawer({
  template,
  onClose,
  onDownload,
  onReplace
}: TemplateDrawerProps) {
  
  const [activeTab, setActiveTab] = useState("info");

  if (!template) return null;

  const versionsList = [
    { version: template.version, date: template.lastUpdated || template.uploadedDate, user: template.uploadedBy, notes: `Current ${template.status.toLowerCase()} template release.`, active: true }
  ];

  const activitiesList = [
    { action: "Status Active", user: template.uploadedBy, time: template.lastUpdated || template.uploadedDate, icon: "⚡" },
    { action: "Template Uploaded", user: template.uploadedBy, time: template.uploadedDate, icon: "📁" }
  ];

  return (
    <div className="fixed inset-0 z-9990 flex justify-end bg-slate-950/20 backdrop-blur-xs select-none animate-in fade-in duration-200">
      
      {/* Drawer Panel Container */}
      <div className="bg-white border-l border-slate-200 w-full max-w-md flex flex-col h-full shadow-2xl relative animate-in slide-in-from-right duration-250 text-xs">
        
        {/* Drawer Header */}
        <div className="border-b border-slate-150 px-5 py-4 flex items-center justify-between bg-slate-50/50 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1d6fa4] shrink-0">
              <FileText size={16} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-slate-900 text-sm leading-tight truncate max-w-[220px]" title={template.name}>
                {template.name}
              </span>
              <span className="text-[10px] text-slate-400 font-bold leading-none uppercase tracking-wider mt-0.5">Template Workspace</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-450 hover:text-slate-700 transition cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Workspace Sticky Tab Navigation */}
        <div className="flex border-b border-slate-150 bg-slate-50/20 px-3">
          {[
            { id: "info", label: "Properties", icon: <Info size={12} /> },
            { id: "versions", label: "History Logs", icon: <Layers size={12} /> },
            { id: "analytics", label: "Analytics", icon: <TrendingUp size={12} /> }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 font-bold tracking-tight border-b-2 transition duration-150 cursor-pointer ${
                activeTab === t.id
                  ? "border-[#1d6fa4] text-[#1d6fa4]"
                  : "border-transparent text-slate-450 hover:text-slate-750"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 bg-white select-text">
          
          {/* TAB A: Properties */}
          {activeTab === "info" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              {/* Properties Card */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Template Properties</h4>
                
                <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Customer Type</span>
                    <span className="font-bold text-[#1d6fa4] mt-1">{template.customerType || "Residential"}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Category</span>
                    <span className="font-semibold text-slate-800 mt-1">{template.category}</span>
                  </div>
                  {template.category === "Solar System" && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Grid Variant</span>
                      <span className="font-semibold text-slate-800 mt-1">{template.variant}</span>
                    </div>
                  )}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Active Version</span>
                    <span className="font-bold text-[#1d6fa4] mt-1">{template.version}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Status</span>
                    <span className="font-bold text-slate-800 mt-1 uppercase tracking-wider">{template.status}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Uploaded By</span>
                    <span className="font-semibold text-slate-800 mt-1">{template.uploadedBy}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Created Date</span>
                    <span className="font-semibold text-slate-800 mt-1">{template.uploadedDate}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase select-none">Layout Description</span>
                <p className="m-0 bg-slate-50/30 border border-slate-150 p-3 rounded-lg leading-relaxed text-slate-650 font-semibold italic">
                  &quot;{template.description || "Holds corporate blueprints, dynamic invoice calculators, GST parameters and terms conditions."}&quot;
                </p>
              </div>

              {/* Recent Activity Timeline */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase select-none">Recent Activity Log</span>
                <div className="border border-slate-150 rounded-xl divide-y divide-slate-100 overflow-hidden">
                  {activitiesList.map((act, idx) => (
                    <div key={idx} className="flex gap-2.5 items-center p-2.5 hover:bg-slate-50 transition-colors">
                      <span className="text-base select-none">{act.icon}</span>
                      <div className="flex-1 flex flex-col min-w-0">
                        <span className="font-bold text-slate-750">{act.action}</span>
                        <span className="text-[9.5px] text-slate-400 font-semibold mt-0.5">By: {act.user}</span>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold tracking-tight select-none">{act.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB B: History Logs (Version History Timeline) */}
          {activeTab === "versions" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Version Timeline</h4>
              
              <div className="relative pl-6 border-l border-slate-200 flex flex-col gap-5 ml-2 mt-2">
                {versionsList.map((v, idx) => (
                  <div key={idx} className="relative flex flex-col gap-1 align-baseline group">
                    {/* Stepper Dot node */}
                    <div className={`absolute -left-8.5 top-0.5 rounded-full h-5 w-5 flex items-center justify-center border-4 border-white shadow-sm transition-all duration-300 ${
                      v.active ? "bg-[#1d6fa4]" : "bg-slate-200"
                    }`}>
                      {v.active && <div className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />}
                    </div>

                    {/* Version header */}
                    <div className="flex items-center gap-1.5">
                      <span className={`font-black text-xs ${v.active ? "text-[#1d6fa4]" : "text-slate-800"}`}>
                        Version {v.version}
                      </span>
                      {v.active && (
                        <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-[8px] font-black tracking-wider uppercase select-none">
                          Active
                        </span>
                      )}
                      <span className="text-[9.5px] text-slate-400 font-bold tracking-tight select-none ml-auto">{v.date}</span>
                    </div>

                    <p className="m-0 text-slate-500 leading-relaxed font-semibold text-[10.5px]">
                      {v.notes}
                    </p>
                    <span className="text-[9px] text-slate-400 font-bold select-none leading-none mt-0.5">Uploaded by: {v.user}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB C: Analytics */}
          {activeTab === "analytics" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Usage & Compilation</h4>
              
              {/* Analytics metrics grid */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-3 flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-450 uppercase font-bold tracking-wider select-none">Generated count</span>
                  <span className="text-lg font-black text-slate-850 block mt-1">{template.usageCount} Documents</span>
                </div>

                <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-3 flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-450 uppercase font-bold tracking-wider select-none">Success Rate</span>
                  <span className="text-lg font-black text-emerald-700 block mt-1">100.0%</span>
                </div>

                <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-3 flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-450 uppercase font-bold tracking-wider select-none">Avg Gen Time</span>
                  <span className="text-lg font-black text-slate-850 block mt-1">1.8 seconds</span>
                </div>

                <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-3 flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-450 uppercase font-bold tracking-wider select-none">Active Period</span>
                  <span className="text-lg font-black text-slate-850 block mt-1">42 Days</span>
                </div>
              </div>

              {/* Chart Placeholder */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase select-none">Usage Volume Chart (Monthly)</span>
                <div className="bg-slate-900 rounded-xl p-4.5 min-h-[140px] flex flex-col justify-between text-slate-100 font-mono text-[9px] select-none shadow-md">
                  <div className="flex items-end justify-between gap-1 flex-1 pb-1 border-b border-slate-800">
                    <div className="bg-sky-500/80 w-6 h-8 rounded-t-sm" title="May: 8" />
                    <div className="bg-sky-500/80 w-6 h-14 rounded-t-sm" title="Jun: 14" />
                    <div className="bg-sky-500/80 w-6 h-28 rounded-t-sm" title="Jul: 28" />
                    <div className="bg-[#1d6fa4] w-6 h-36 rounded-t-sm flex items-center justify-center font-bold" title="Current: 36" />
                  </div>
                  <div className="flex justify-between items-center text-slate-500 mt-2.5 font-bold">
                    <span>MAY</span>
                    <span>JUN</span>
                    <span>JUL</span>
                    <span className="text-slate-300">CURR</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Drawer actions footer */}
        <div className="bg-slate-50 border-t border-slate-150 px-5 py-3.5 flex items-center justify-between select-none">
          <button
            onClick={() => onDownload ? onDownload(template) : toast.info("Download requested")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-250 bg-white hover:bg-slate-100 hover:text-slate-900 rounded-xl font-bold text-xs cursor-pointer shadow-sm text-slate-650"
          >
            Download DOCX
          </button>
          
          <button
            onClick={() => onReplace ? onReplace(template) : toast.info("Replace requested")}
            className="inline-flex items-center gap-1.5 px-4.5 py-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-md"
          >
            Replace File
          </button>
        </div>

      </div>
    </div>
  );
}
