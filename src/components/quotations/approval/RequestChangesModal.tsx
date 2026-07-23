"use client";

import { useState } from "react";
import { X, Edit } from "lucide-react";

interface RequestChangesModalProps {
  onClose: () => void;
  onConfirm: (data: { comment: string; priority: string; dueDate: string }) => void;
  quotationNumber: string;
}

export default function RequestChangesModal({
  onClose,
  onConfirm,
  quotationNumber
}: RequestChangesModalProps) {
  const [comment, setComment] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0] // default 2 days from now
  );

  const handleSubmit = () => {
    if (!comment.trim()) return;
    onConfirm({
      comment: comment.trim(),
      priority,
      dueDate
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-9999 animate-in fade-in duration-200">
      
      {/* Card sheet */}
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full flex flex-col shadow-2xl overflow-hidden text-xs relative animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="border-b border-slate-150 px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Edit size={18} className="text-sky-600" />
            <h3 className="text-sm font-black text-slate-950 m-0">Request Revisions</h3>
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
            Specify the structural or commercial changes needed for quotation <span className="font-extrabold text-slate-900">{quotationNumber}</span>.
          </div>

          <div className="flex flex-col gap-3.5">
            {/* Comment */}
            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-755">Alteration Instructions (Required)</label>
              <textarea
                placeholder="Describe panel or rate adjustments..."
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-750 font-medium resize-none text-xs"
              />
            </div>

            {/* Priority and Due Date */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-750">Task Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="px-3 py-2 border border-slate-200 bg-white rounded-xl outline-none text-slate-700 font-semibold cursor-pointer"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-750">Alteration Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-semibold"
                />
              </div>
            </div>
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
            disabled={!comment.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send Request
          </button>
        </div>

      </div>
    </div>
  );
}
