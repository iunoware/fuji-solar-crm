"use client";

import { useEffect, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { useQuotationDownloadState } from "@/lib/quotation-download";

interface QuotationDownloadOverlayProps {
  // Optional overrides if component is driven manually, otherwise uses global hook
  isOpen?: boolean;
  quotationNumber?: string;
  customerName?: string;
}

export default function QuotationDownloadOverlay({
  isOpen: manualIsOpen,
  quotationNumber: manualNumber,
  customerName: manualCustomer,
}: QuotationDownloadOverlayProps = {}) {
  const globalState = useQuotationDownloadState();

  const activeIsOpen = manualIsOpen !== undefined ? manualIsOpen : globalState.isDownloading;
  const activeNumber = manualNumber || globalState.info?.quotationNumber;
  const activeCustomer = manualCustomer || globalState.info?.customerName;

  if (!activeIsOpen) return null;

  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs select-none p-4 animate-in fade-in duration-200 forced-light">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-200">
        <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-sky-50 text-[#1d6fa4] border border-sky-100/80 shadow-inner">
          <FileText size={26} className="stroke-[1.75]" />
          <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-xs border border-slate-100">
            <Loader2 size={16} className="animate-spin text-[#1d6fa4]" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h4 className="text-base font-black text-slate-900 m-0">
            Generating quotation...
          </h4>
          <p className="text-xs text-slate-500 font-medium m-0 leading-relaxed">
            Please wait while we prepare your PDF document.
          </p>
        </div>

        {(activeNumber || activeCustomer) && (
          <div className="mt-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5 max-w-full truncate">
            {activeNumber && <span className="text-[#1d6fa4]">{activeNumber}</span>}
            {activeNumber && activeCustomer && <span className="text-slate-300">•</span>}
            {activeCustomer && <span className="truncate text-slate-600">{activeCustomer}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
