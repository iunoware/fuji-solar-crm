"use client";

import {
  User,
  Zap,
  Info,
  DollarSign,
  Send,
  FileCheck,
  Download,
  Share2,
  Edit,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface SummaryPanelProps {
  quotation: {
    id: string;
    quotationNumber?: string;
    customerName: string;
    category: string;
    variant: string;
    version: string;
    status: string;
    subtotal?: number;
    discount?: number;
    gst?: number;
    gstAmount?: number;
    additionalCharges?: number;
    subsidyAmount?: number;
    totalProjectCost?: number;
    finalAmount?: number;
    grandTotal?: number;
    totalAmount: number;
  };
  onSubmit: () => void;
  onPdfClick: () => void;
  stepProgress: number;
}

export default function SummaryPanel({
  quotation,
  onSubmit,
  onPdfClick,
  stepProgress
}: SummaryPanelProps) {
  
  const qNo = quotation.quotationNumber || quotation.id;
  const displayAmount = quotation.finalAmount ?? quotation.grandTotal ?? quotation.totalAmount ?? 0;

  const handleShare = () => {
    toast.success("Sharing options opened for " + qNo);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "text-emerald-700 bg-emerald-50 border-emerald-100";
      case "Pending Approval": return "text-amber-700 bg-amber-50 border-amber-100";
      case "Sent": return "text-blue-700 bg-blue-50 border-blue-100";
      case "Cancelled": return "text-red-700 bg-red-50 border-red-100";
      default: return "text-slate-700 bg-slate-50 border-slate-100";
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 sticky top-24 shrink-0 transition-all duration-200 hover:shadow-md">
      
      {/* Header */}
      <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Quotation Summary</h3>
        <span className="text-[10px] text-slate-400 font-bold uppercase italic select-none">Live Info</span>
      </div>

      {/* Info Rows */}
      <div className="flex flex-col gap-3 text-xs border-b border-slate-100 pb-3">
        {/* Customer */}
        <div className="flex justify-between items-start">
          <span className="text-slate-400 font-bold flex items-center gap-1">
            <User size={12} /> Customer
          </span>
          <span className="text-slate-850 font-bold text-right leading-tight max-w-[140px] truncate" title={quotation.customerName}>
            {quotation.customerName}
          </span>
        </div>

        {/* Category */}
        <div className="flex justify-between items-baseline">
          <span className="text-slate-400 font-bold flex items-center gap-1">
            <Zap size={12} /> Category
          </span>
          <span className="text-slate-800 font-bold truncate max-w-[140px]">{quotation.category}</span>
        </div>

        {/* Variant */}
        {quotation.category === "Solar System" && (
          <div className="flex justify-between items-baseline">
            <span className="text-slate-400 font-bold flex items-center gap-1">
              <Zap size={12} /> Grid Variant
            </span>
            <span className="text-slate-800 font-bold truncate max-w-[140px]">{quotation.variant}</span>
          </div>
        )}

        {/* Version */}
        <div className="flex justify-between items-baseline">
          <span className="text-slate-400 font-bold flex items-center gap-1">
            <Info size={12} /> Version
          </span>
          <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/50 text-[10px] leading-none">
            {quotation.version}
          </span>
        </div>

        {/* Status */}
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-bold">Current Status</span>
          <span className={`font-bold border px-2 py-0.5 rounded-full text-[10.5px] uppercase tracking-wide leading-none ${getStatusColor(quotation.status)}`}>
            {quotation.status}
          </span>
        </div>
      </div>

      {/* grand value */}
      <div className="bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 rounded-xl p-3.5 mt-1 text-xs">
        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Estimated Total</span>
        <span className="text-2xl font-black text-[#1d6fa4] block tracking-tight mt-1 leading-none">
          ₹{displayAmount.toLocaleString("en-IN")}
        </span>
        {Number(quotation.subsidyAmount) > 0 && (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md inline-block mt-2">
            Incl. ₹{Number(quotation.subsidyAmount).toLocaleString("en-IN")} Govt Subsidy
          </span>
        )}
        
        {/* Progress Tracker */}
        <div className="flex flex-col gap-1.5 mt-3 pt-3 border-t border-slate-150/40">
          <div className="flex justify-between items-center text-[9px] font-bold text-slate-450">
            <span>COMPLETION STATUS</span>
            <span>{stepProgress}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-350"
              style={{ width: `${stepProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Action Lists */}
      <div className="flex flex-col gap-2.5 mt-2">
        <span className="text-[9.5px] uppercase font-bold text-slate-450 tracking-wider">Quick Actions</span>
        
        {/* Submit */}
        {(quotation.status === "Draft" || quotation.status === "Changes Requested") && (
          <button
            type="button"
            onClick={onSubmit}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-[#1d6fa4] bg-sky-50 border border-sky-100 hover:bg-[#1d6fa4] hover:text-white rounded-xl transition duration-150 cursor-pointer active:scale-[0.98] group"
          >
            <span className="flex items-center gap-1.5"><Send size={13} /> Submit for Approval</span>
            <ChevronRight size={12} className="opacity-60 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}

        {/* PDF Download */}
        <button
          type="button"
          onClick={onPdfClick}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-650 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition duration-150 cursor-pointer active:scale-[0.98] group"
        >
          <span className="flex items-center gap-1.5"><Download size={13} /> Download PDF copy</span>
          <ChevronRight size={12} className="opacity-60 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={handleShare}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-650 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition duration-150 cursor-pointer active:scale-[0.98] group"
        >
          <span className="flex items-center gap-1.5"><Share2 size={13} /> Share with client</span>
          <ChevronRight size={12} className="opacity-60 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Edit */}
        <Link
          href={`/quotations/new?edit=${quotation.id}`}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-650 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition duration-150 active:scale-[0.98] group decoration-transparent"
        >
          <span className="flex items-center gap-1.5"><Edit size={13} /> Edit Proposal</span>
          <ChevronRight size={12} className="opacity-60 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

    </div>
  );
}
