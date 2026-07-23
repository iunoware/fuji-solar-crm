"use client";

import { FileText, Lock } from "lucide-react";

interface PdfPreviewStubProps {
  quotationNumber?: string;
  documentStatus?: string;
}

export default function PdfPreviewStub({ quotationNumber, documentStatus }: PdfPreviewStubProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-[#1d6fa4] mb-4">
        <FileText size={28} />
      </div>
      <h3 className="text-sm font-bold text-slate-800 m-0">
        PDF Generation Engine Disabled
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">
        Quotation proposal <span className="font-semibold text-slate-700">{quotationNumber}</span> is managed under the DOCX Lifecycle engine (Status: <span className="font-semibold text-[#1d6fa4]">{documentStatus || "UNDER_REVIEW"}</span>).
      </p>
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
        <Lock size={12} />
        PDF Conversion engine pending release
      </div>
    </div>
  );
}
