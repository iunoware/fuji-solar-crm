"use client";

import { useState } from "react";
import { AlertTriangle, Trash2, X, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface ClearGeneratedFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ClearGeneratedFilesModal({
  isOpen,
  onClose,
  onSuccess,
}: ClearGeneratedFilesModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleClearFiles = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/admin/quotations/clear-generated-files", {
        method: "POST",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Unable to clear generated quotation files. Please try again.");
      }

      if (data.count === 0) {
        toast.info(data.message || "No generated quotation files found.");
      } else {
        toast.success(data.message || "Generated quotation files cleared successfully.");
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Clear files error:", err);
      toast.error(err?.message || "Unable to clear generated quotation files. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden forced-light">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-red-50 text-red-600 rounded-xl border border-red-100">
              <Trash2 size={18} />
            </div>
            <h2 className="text-base font-bold text-slate-900 m-0">
              Clear Generated Quotation Files?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-4">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/70 rounded-xl text-amber-850 flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs font-medium leading-relaxed">
              This will permanently delete previously generated quotation PDF/DOCX files from server storage. Your quotation data, customer data, versions, approval history and templates will not be deleted. Documents can be generated again when needed.
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleClearFiles}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow active:scale-95 transition disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Clearing...
              </>
            ) : (
              <>
                <Trash2 size={13} />
                Clear Generated Files
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
