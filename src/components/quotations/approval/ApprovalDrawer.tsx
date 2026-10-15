"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  User,
  Info,
  Calendar,
  Layers,
  Zap,
  DollarSign,
  History,
  MessageSquare,
  Check,
  CornerDownRight,
  Reply,
  AlertTriangle,
  FileText
} from "lucide-react";
import { formatRupees } from "@/lib/quotation-utils";

interface Quotation {
  id: string;
  quotationNumber: string;
  customerName: string;
  mobileNumber?: string;
  email?: string;
  address?: string;
  city: string;
  category: string;
  variant: string;
  version: string;
  totalAmount: number;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  priority: "High" | "Medium" | "Low";
  status: string;
  history?: any[];
  comments?: any[];
  
  // Specs info
  systemSizeKw?: number;
  panelBrand?: string;
  panelQuantity?: number;
  inverterBrand?: string;
  discount?: number;
  gst?: number;
  paymentTerms?: string;
}

interface ApprovalDrawerProps {
  item: Quotation | null;
  onClose: () => void;
  onApprove: (item: Quotation) => void;
  onReject: (item: Quotation) => void;
  onChanges: (item: Quotation) => void;
}

export default function ApprovalDrawer({
  item,
  onClose,
  onApprove,
  onReject,
  onChanges
}: ApprovalDrawerProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("info");

  if (!item) return null;

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case "High": return "bg-red-50 text-red-800 border-red-200";
      case "Medium": return "bg-amber-50 text-amber-800 border-amber-250";
      default: return "bg-slate-50 text-slate-500 border-slate-200";
    }
  };

  const timelineItems = item.history && item.history.length > 0 ? item.history : [
    { action: "Quotation Created", user: item.createdBy, time: item.createdDate, icon: "📁" }
  ];

  const commentItems = item.comments || [];

  return (
    <div className="fixed inset-0 z-9990 flex justify-end bg-slate-950/20 backdrop-blur-xs animate-in fade-in duration-200">
      
      {/* Side panel sheet */}
      <div className="bg-white border-l border-slate-200 w-full max-w-md flex flex-col h-full shadow-2xl relative animate-in slide-in-from-right duration-250 text-xs">
        
        {/* Header */}
        <div className="border-b border-slate-150 px-5 py-4 flex items-center justify-between bg-slate-50/50 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 shrink-0">
              <FileText size={16} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-slate-900 text-sm leading-tight truncate max-w-[200px]" title={item.quotationNumber}>
                {item.quotationNumber}
              </span>
              <span className="text-[10px] text-slate-400 font-bold leading-none uppercase tracking-wider mt-0.5">
                {item.version
                  ? String(item.version).toUpperCase().startsWith("V")
                    ? String(item.version).toUpperCase()
                    : `V${item.version}`
                  : "V1"}{" "}
                • {item.category}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-1.5 py-0.5 border rounded text-[9.5px] font-black uppercase tracking-wider ${getPriorityColor(item.priority)}`}>
              {item.priority}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-450 hover:text-slate-700 transition cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-150 bg-slate-50/20 px-3 select-none">
          {[
            { id: "info", label: "Overview", icon: <Info size={12} /> },
            { id: "timeline", label: "Activities", icon: <History size={12} /> },
            { id: "comments", label: "Comments", icon: <MessageSquare size={12} /> }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 font-bold tracking-tight border-b-2 transition duration-150 cursor-pointer ${
                activeTab === t.id
                  ? "border-amber-500 text-amber-700"
                  : "border-transparent text-slate-450 hover:text-slate-750"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable workspace */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-white select-text">
          
          {/* TAB 1: Overview */}
          {activeTab === "info" && (
            <div className="flex flex-col gap-4.5 animate-in fade-in duration-200">
              
              {/* Customer Info Card */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none flex items-center gap-1">
                  <User size={11} className="text-[#1d6fa4]" /> Customer Information
                </h4>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Customer Name</span>
                    <span className="font-bold text-slate-800 mt-1">{item.customerName}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Phone</span>
                    <span className="font-semibold text-slate-800 mt-1">{item.mobileNumber || "Not provided"}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">City</span>
                    <span className="font-semibold text-slate-800 mt-1">{item.city || "Not provided"}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Email</span>
                    <span className="font-semibold text-slate-800 mt-1 truncate">{item.email || "Not provided"}</span>
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none flex items-center gap-1">
                  <Zap size={11} className="text-[#1d6fa4]" /> Technical Summary
                </h4>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Product Category</span>
                    <span className="font-semibold text-slate-800 mt-1">{item.category}</span>
                  </div>
                  {item.category === "Solar System" && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Grid Variant</span>
                      <span className="font-semibold text-slate-800 mt-1">{item.variant}</span>
                    </div>
                  )}
                  {item.systemSizeKw && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">System Size kW</span>
                      <span className="font-bold text-[#1d6fa4] mt-1">{item.systemSizeKw} kW</span>
                    </div>
                  )}
                  {item.panelBrand && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Array Hardware</span>
                      <span className="font-semibold text-slate-800 mt-1">{item.panelQuantity}x {item.panelBrand}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Commercial Summary */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none flex items-center gap-1">
                  <DollarSign size={11} className="text-[#1d6fa4]" /> Commercial & Value
                </h4>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">GST tax rate</span>
                    <span className="font-semibold text-slate-800 mt-1">{item.gst || 13.8}%</span>
                  </div>
                  {item.discount && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9.5px] uppercase font-bold text-slate-400 leading-none">Applied Discount</span>
                      <span className="font-semibold text-red-650 mt-1">{formatRupees(item.discount)}</span>
                    </div>
                  )}
                  <div className="flex flex-col gap-0.5 col-span-2 border-t border-slate-200/60 pt-2.5 mt-0.5 flex-row items-center justify-between">
                    <span className="text-[10.5px] uppercase font-extrabold text-slate-800 leading-none">Net Total Value</span>
                    <span className="font-black text-slate-900 text-sm leading-none">{formatRupees(item.totalAmount)}</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Timeline Activity Log */}
          {activeTab === "timeline" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Quotation Activities</h4>
              
              <div className="relative pl-6 border-l border-slate-250 flex flex-col gap-5 ml-2 mt-2">
                {timelineItems.map((act: any, idx: number) => (
                  <div key={idx} className="relative flex flex-col gap-1 group">
                    {/* Circle Node */}
                    <div className="absolute -left-8.5 top-0.5 rounded-full h-5 w-5 bg-slate-50 border border-slate-200 flex items-center justify-center shadow-inner text-[10px] select-none">
                      {act.icon}
                    </div>
                    {/* Activity content */}
                    <div className="flex justify-between items-baseline gap-1">
                      <span className="font-bold text-slate-800">{act.action}</span>
                      <span className="text-[9px] text-slate-400 font-bold select-none">{act.time}</span>
                    </div>
                    <span className="text-[9.5px] text-slate-400 font-semibold leading-none mt-0.5">By: {act.user}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Comments Discussion */}
          {activeTab === "comments" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Comments Thread</h4>

              <div className="flex flex-col gap-3.5 mt-1">
                {commentItems.map((com: any, idx: number) => (
                  <div key={idx} className="flex gap-2.5 items-start">
                    <div className="h-7 w-7 rounded-full bg-[#1d6fa4] text-white flex items-center justify-center font-bold text-[9px] select-none shrink-0 shadow-inner">
                      {getInitials(com.userName)}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 bg-slate-50 border border-slate-150/40 rounded-xl p-2.5 flex-1">
                      <div className="flex justify-between items-center text-[10px] leading-none select-none">
                        <span className="font-extrabold text-slate-800">{com.userName}</span>
                        <span className="text-[9px] text-slate-400 font-bold">{com.time}</span>
                      </div>
                      <p className="m-0 text-slate-655 mt-1 font-semibold leading-relaxed text-[11px]">{com.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Drawer footer actions */}
        {item.status === "Pending Approval" && (
          <div className="bg-slate-50 border-t border-slate-150 px-5 py-3.5 flex items-center gap-2 select-none">
            {/* Reject */}
            <button
              onClick={() => onReject(item)}
              className="px-3 py-2 border border-red-250 bg-white hover:bg-red-50 text-red-700 rounded-xl font-bold transition cursor-pointer text-center text-xs"
            >
              Reject
            </button>
            {/* Edit & Approve */}
            <button
              onClick={() => {
                onClose();
                router.push(`/quotations/new?editAndApprove=${item.id}`);
              }}
              className="flex-1 px-3 py-2 border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold transition cursor-pointer text-center text-xs"
            >
              Edit & Approve
            </button>
            {/* Approve */}
            <button
              onClick={() => onApprove(item)}
              className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition cursor-pointer shadow-md text-center border-none text-xs"
            >
              Approve
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
