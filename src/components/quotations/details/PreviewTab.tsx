"use client";

import { useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  ChevronLeft,
  ChevronRight,
  Printer,
  FileText,
  Sun
} from "lucide-react";
import { toast } from "sonner";
import { formatQuotationDate, formatRupees } from "@/lib/quotation-utils";

interface PreviewTabProps {
  quotation: {
    id: string;
    quotationNumber?: string;
    customerName: string;
    category: string;
    variant: string;
    totalAmount: number;
    quotationDate: string;
    validity: string;
    systemSizeKw?: number;
    panelBrand?: string;
    panelQuantity?: number;
    inverterBrand?: string;
  };
  onDownload: () => void;
}

export default function PreviewTab({ quotation, onDownload }: PreviewTabProps) {
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 2;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 10, 75));
  const handlePrint = () => {
    toast.success("Sending to printer queue...", {
      description: `Drafting Quotation ${quotation.quotationNumber || quotation.id} layout.`
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-800/5 rounded-xl border border-slate-200 shadow-inner overflow-hidden p-4">
      
      {/* PDF View Header Bar Toolbar */}
      <div className="bg-slate-900 text-slate-100 px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-md">
        
        {/* Document meta */}
        <div className="flex items-center gap-2">
          <FileText size={15} className="text-[#1d6fa4]" />
          <span className="text-xs font-bold truncate max-w-[180px]">
            {quotation.quotationNumber || quotation.id}_Proposal.pdf
          </span>
        </div>

        {/* Page controls */}
        <div className="flex items-center gap-2.5 text-xs">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent rounded transition cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="font-semibold">
            Page {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent rounded transition cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Zoom & Utilities */}
        <div className="flex items-center gap-2">
          {/* Zoom Out */}
          <button
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-slate-800 rounded transition text-slate-300 hover:text-white cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut size={13.5} />
          </button>
          
          <span className="text-xs font-semibold select-none w-10 text-center text-slate-350">{zoom}%</span>

          {/* Zoom In */}
          <button
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-slate-800 rounded transition text-slate-300 hover:text-white cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn size={13.5} />
          </button>

          <span className="h-4 w-px bg-slate-800 select-none" />

          {/* Print */}
          <button
            onClick={handlePrint}
            className="p-1.5 hover:bg-slate-800 rounded transition text-slate-300 hover:text-white cursor-pointer"
            title="Print Proposal"
          >
            <Printer size={13.5} />
          </button>

          {/* Fullscreen */}
          <button
            onClick={() => toast.info("Fullscreen Preview Mode Toggled")}
            className="p-1.5 hover:bg-slate-800 rounded transition text-slate-300 hover:text-white cursor-pointer"
            title="Fullscreen"
          >
            <Maximize2 size={13.5} />
          </button>

          {/* Download */}
          <button
            onClick={onDownload}
            className="p-1.5 bg-[#1d6fa4] hover:bg-[#15537c] rounded text-white transition cursor-pointer shadow-sm shadow-black/10"
            title="Download PDF Copy"
          >
            <Download size={13.5} />
          </button>
        </div>

      </div>

      {/* Canvas Paper viewport container */}
      <div className="bg-slate-700/80 border border-slate-800 rounded-xl py-8 px-4 flex items-center justify-center min-h-[460px] overflow-auto select-text">
        
        {/* Document sheet card */}
        <div
          className="bg-white text-slate-900 p-8 shadow-2xl rounded-sm font-sans flex flex-col gap-6 text-xs text-left transition-all duration-200"
          style={{
            width: "100%",
            maxWidth: "600px",
            transform: `scale(${zoom / 100})`,
            transformOrigin: "center top",
            aspectRatio: "1/1.4"
          }}
        >
          {currentPage === 1 ? (
            /* Page 1: Pricing & Intro */
            <>
              {/* Proposal Header Brand */}
              <div className="flex justify-between border-b-2 border-slate-100 pb-4">
                <div className="flex flex-col">
                  <h2 className="text-lg font-black text-slate-800 m-0 flex items-center gap-1 leading-none uppercase">
                    <Sun className="text-amber-500 fill-amber-500" size={20} />
                    Fuji Solar
                  </h2>
                  <span className="text-[8.5px] text-slate-400 font-bold uppercase mt-1 leading-none tracking-wider">Premium Green Systems</span>
                </div>
                <div className="text-right">
                  <h3 className="text-sm font-black text-[#1d6fa4] m-0 uppercase">PROPOSAL SHEET</h3>
                  <span className="text-[9px] text-slate-450 mt-1 block">Quote: {quotation.quotationNumber || quotation.id}</span>
                </div>
              </div>

              {/* Client specifications */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-150 text-[11px] leading-relaxed">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Customer Details</span>
                  <span className="font-extrabold text-slate-850 block mt-0.5">{quotation.customerName}</span>
                  <span className="text-slate-500 font-semibold">{quotation.category} ({quotation.variant})</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Proposal Metadata</span>
                  <span className="text-slate-500 font-medium block mt-0.5">Date: {formatQuotationDate(quotation.quotationDate)}</span>
                  <span className="text-slate-550 font-semibold block">Validity: {quotation.validity}</span>
                </div>
              </div>

              {/* Hardware specifications */}
              <div className="flex flex-col gap-2">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">System Specifications</span>
                <div className="border border-slate-200 rounded-lg overflow-hidden text-[10.5px]">
                  <div className="grid grid-cols-2 p-2 bg-slate-50 font-bold border-b border-slate-200 text-slate-500">
                    <span>Component Specifications</span>
                    <span className="text-right">Config Details</span>
                  </div>
                  <div className="p-2.5 flex flex-col gap-1.5 divide-y divide-slate-100 text-slate-700">
                    <div className="flex justify-between py-1 font-semibold">
                      <span>Product System Category</span>
                      <span className="font-bold text-slate-900">{quotation.category}</span>
                    </div>
                    {quotation.systemSizeKw && (
                      <div className="flex justify-between py-1">
                        <span>Solar Array Capacity</span>
                        <span className="font-semibold text-slate-850">{quotation.systemSizeKw} kW</span>
                      </div>
                    )}
                    {quotation.panelBrand && (
                      <div className="flex justify-between py-1">
                        <span>Solar Panels brand</span>
                        <span className="font-semibold text-slate-850">{quotation.panelQuantity}x {quotation.panelBrand}</span>
                      </div>
                    )}
                    {quotation.inverterBrand && (
                      <div className="flex justify-between py-1">
                        <span>Inverter brand</span>
                        <span className="font-semibold text-slate-850">{quotation.inverterBrand}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Total amount banner block */}
              <div className="mt-auto bg-[#1d6fa4] text-white p-4.5 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-[8.5px] uppercase font-bold text-white/70 block leading-none">Net Total Value</span>
                  <span className="text-[10px] text-white/80 font-medium leading-none block mt-1">Includes taxes, warranties, & services</span>
                </div>
                <span className="text-xl font-black">
                  {formatRupees(quotation.totalAmount)}
                </span>
              </div>
            </>
          ) : (
            /* Page 2: Terms & Timeline info */
            <>
              {/* Proposal Header Brand */}
              <div className="flex justify-between border-b-2 border-slate-100 pb-4">
                <div className="flex flex-col">
                  <h2 className="text-lg font-black text-slate-800 m-0 flex items-center gap-1 leading-none uppercase">
                    <Sun className="text-amber-500 fill-amber-500" size={20} />
                    Fuji Solar
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-450 font-bold uppercase select-none">Terms Sheet</span>
                </div>
              </div>

              {/* Warranties & Payments details */}
              <div className="flex flex-col gap-4 text-[11px] text-slate-700 leading-relaxed">
                <div className="flex flex-col gap-1 border-b border-slate-100 pb-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Payment Milestones</span>
                  <p className="m-0 font-semibold text-slate-800">
                    40% Advance on order confirm, 50% on material delivery, 10% on successful installation & DISCOM net-meter signoff.
                  </p>
                </div>

                <div className="flex flex-col gap-1 border-b border-slate-100 pb-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Warranty Guideline coverages</span>
                  <p className="m-0 font-medium">
                    - 5 Years overall system breakdown warranty.<br />
                    - 10 Years warranty on the growatt/solis solar grid inverters.<br />
                    - 25 Years linear performance output warranty on solar cells/panels.
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Terms & Conditions</span>
                  <p className="m-0 text-[10px] text-slate-500 leading-relaxed">
                    1. Site structural stability and clearance for installation are the responsibility of the client.<br />
                    2. Net metering approvals depend on state grid DISCOM processing cycles.<br />
                    3. Quotation is valid for 15 days from the date of release.
                  </p>
                </div>
              </div>

              {/* Signatures block */}
              <div className="mt-auto grid grid-cols-2 gap-8 border-t border-slate-150 pt-8 text-[10px] text-slate-500 text-center select-none">
                <div className="flex flex-col items-center">
                  <div className="h-6 w-32 border-b border-slate-350" />
                  <span className="font-bold mt-1 text-slate-750">Fuji Solar Authorized Rep</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="h-6 w-32 border-b border-slate-350" />
                  <span className="font-bold mt-1 text-slate-750">Accepted by Customer</span>
                </div>
              </div>
            </>
          )}
        </div>

      </div>

    </div>
  );
}
