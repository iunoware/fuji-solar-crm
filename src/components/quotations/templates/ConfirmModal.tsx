"use client";

import { AlertTriangle, RefreshCw, X } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "primary" | "danger";
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  isLoading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const isDanger = variant === "danger";

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full flex flex-col shadow-2xl overflow-hidden text-xs relative animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="border-b border-slate-150/80 px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5">
            <div
              className={`h-8 w-8 rounded-xl flex items-center justify-center ${
                isDanger
                  ? "bg-rose-50 text-rose-600 border border-rose-150"
                  : "bg-blue-50 text-[#1d6fa4] border border-blue-150"
              }`}
            >
              <AlertTriangle size={16} />
            </div>
            <h3 className="text-sm font-black text-slate-950 m-0">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-1 hover:bg-slate-50 rounded-lg text-slate-450 hover:text-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-2 bg-white">
          <p className="m-0 text-slate-650 text-xs font-semibold leading-relaxed">
            {message}
          </p>
        </div>

        {/* Actions Footer */}
        <div className="bg-slate-50 border-t border-slate-150/80 px-5 py-3.5 flex items-center justify-end gap-2.5 select-none">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 border border-slate-250 bg-white text-slate-650 hover:bg-slate-100 hover:text-slate-900 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95 disabled:opacity-50 text-white ${
              isDanger
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-[#1d6fa4] hover:bg-[#15537c]"
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Processing...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
