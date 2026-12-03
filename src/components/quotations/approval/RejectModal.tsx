"use client";

import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";

interface RejectModalProps {
  onClose: () => void;
  onConfirm: (reason: string) => void;
  quotationNumber: string;
}

export default function RejectModal({
  onClose,
  onConfirm,
  quotationNumber,
}: RejectModalProps) {
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-9999 animate-in fade-in duration-200">
      {/* Card sheet */}
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full flex flex-col shadow-2xl overflow-hidden text-xs relative animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="border-b border-slate-150 px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-650" />
            <h3 className="text-sm font-black text-slate-950 m-0">Reject Quotation</h3>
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
          <div className="text-slate-600 font-semibold leading-relaxed m-0 text-xs">
            You are rejecting quotation{" "}
            <span className="font-extrabold text-slate-900">{quotationNumber}</span>.
            Rejected quotations become read-only and require a new revision.
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-slate-755 text-xs">Reason (Required)</label>
            <textarea
              // placeholder={`Please update the panel pricing.\n\nCustomer requested a different inverter.\n\nCorrect the GST calculation.`}
              placeholder="Please enter a valid reason to reject this quotation"
              rows={4}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-800 font-medium resize-none text-xs focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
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
            disabled={!reason.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4.5 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
