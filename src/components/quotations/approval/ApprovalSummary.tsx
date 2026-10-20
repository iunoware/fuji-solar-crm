"use client";

import { User, CheckSquare, Layers, DollarSign, Send, Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { formatRupees } from "@/lib/quotation-utils";

interface Quotation {
  id: string;
  quotationNumber: string;
  customerName: string;
  category: string;
  variant: string;
  version: string;
  totalAmount: number;
  status: string;
  priority: string;
}

interface ApprovalSummaryProps {
  pendingCount: number;
  selectedItem: Quotation | null;
  onApprove: (item: Quotation) => void;
  onReject: (item: Quotation) => void;
  onChanges: (item: Quotation) => void;
}

export default function ApprovalSummary({
  pendingCount,
  selectedItem,
  onApprove,
  onReject,
  onChanges
}: ApprovalSummaryProps) {
  
  const handleSettings = () => {
    toast.info("Auto-Escalation SLA triggers configured.");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 sticky top-24 shrink-0 transition-all duration-200 hover:shadow-md select-none">
      
      {/* Header Info */}
      <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Approval Summary</h3>
        <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded font-black tracking-wider uppercase select-none leading-none animate-pulse">
          {pendingCount} Awaiting
        </span>
      </div>

      {selectedItem ? (
        /* Quotation selected summary details */
        <div className="flex flex-col gap-4 animate-in fade-in duration-200">
          
          <div className="flex flex-col gap-2.5 text-xs border-b border-slate-100 pb-3">
            <div className="flex justify-between items-start">
              <span className="text-slate-400 font-bold flex items-center gap-1"><User size={12} /> Customer</span>
              <span className="text-slate-850 font-bold max-w-[130px] truncate" title={selectedItem.customerName}>
                {selectedItem.customerName}
              </span>
            </div>
            
            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 font-bold flex items-center gap-1"><CheckSquare size={12} /> Category</span>
              <span className="text-slate-800 font-bold truncate max-w-[135px]">{selectedItem.category}</span>
            </div>

            {selectedItem.category === "Solar System" && (
              <div className="flex justify-between items-baseline">
                <span className="text-slate-400 font-bold flex items-center gap-1"><CheckSquare size={12} /> Variant</span>
                <span className="text-slate-800 font-bold truncate max-w-[135px]">{selectedItem.variant}</span>
              </div>
            )}

            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 font-bold flex items-center gap-1"><Layers size={12} /> Active Version</span>
              <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/50 text-[10px] leading-none">
                {selectedItem.version}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-bold">Priority Status</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                {selectedItem.priority}
              </span>
            </div>
          </div>

          {/* Amount Callout */}
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3.5 mt-1 text-xs">
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Estimated Proposal Amount</span>
            <span className="text-2xl font-black text-amber-700 block tracking-tight mt-1 leading-none">
              {formatRupees(selectedItem.totalAmount)}
            </span>
          </div>

          {/* Context CTA decision controls */}
          {selectedItem.status === "Pending Approval" && (
            <div className="flex flex-col gap-2 mt-2">
              <span className="text-[9px] uppercase font-extrabold text-slate-450 tracking-wider">Action decisions</span>
              
              <button
                onClick={() => onApprove(selectedItem)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition cursor-pointer text-center active:scale-[0.98] border-none shadow-sm shadow-emerald-600/10"
              >
                <Check size={13.5} className="stroke-[2.5]" /> Approve Quotation
              </button>

              <button
                onClick={() => onReject(selectedItem)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition cursor-pointer text-center active:scale-[0.98] border-none shadow-sm shadow-red-600/10"
              >
                <X size={13.5} className="stroke-[2.5]" /> Reject & Return
              </button>

              <button
                onClick={() => onChanges(selectedItem)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-250 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition cursor-pointer text-center active:scale-[0.98]"
              >
                Request Revisions
              </button>
            </div>
          )}

        </div>
      ) : (
        /* Empty selection help message */
        <div className="text-center py-8 text-slate-400 select-none flex flex-col items-center gap-2 animate-in fade-in duration-200">
          <ShieldAlert size={28} className="stroke-[1.5] text-slate-350" />
          <span className="font-bold text-slate-700 mt-2">No Quotation Selected</span>
          <p className="text-[11px] text-slate-400 m-0 px-4 leading-relaxed mt-0.5">
            Click any row in the pending approval queue list to examine invoice parameters and technical specs.
          </p>
        </div>
      )}

    </div>
  );
}
