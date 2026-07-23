"use client";

import { useState } from "react";
import { X, Check, FileCheck } from "lucide-react";

interface ApproveModalProps {
  onClose: () => void;
  onConfirm: (notes: string) => void;
  quotationNumber: string;
}

export default function ApproveModal({
  onClose,
  onConfirm,
  quotationNumber
}: ApproveModalProps) {
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    onConfirm(notes.trim() || "Approved without notes.");
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-9999 animate-in fade-in duration-200">
      
      {/* Card sheet */}
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full flex flex-col shadow-2xl overflow-hidden text-xs relative animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="border-b border-slate-150 px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <FileCheck size={18} className="text-emerald-600" />
            <h3 className="text-sm font-black text-slate-950 m-0">Confirm Approval</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-50 rounded-lg text-slate-450 hover:text-slate-700 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Input area */}
        <div className="p-5 flex flex-col gap-4">
          <div className="text-slate-500 font-semibold leading-relaxed m-0">
            You are about to approve quotation <span className="font-extrabold text-slate-900">{quotationNumber}</span>. This will set its status to Approved and lock the commercial totals for contract release.
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-slate-750">Approval Notes & Remarks (Optional)</label>
            <textarea
              placeholder="e.g. Verified structural designs and payment milestones. System size is accurate."
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium resize-none text-xs"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-150 px-5 py-3.5 flex items-center justify-end gap-2.5 select-none">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-250 bg-white text-slate-650 hover:bg-slate-100 hover:text-slate-900 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95"
          >
            <Check size={13} className="stroke-[2.5]" />
            Confirm Approval
          </button>
        </div>

      </div>
    </div>
  );
}
