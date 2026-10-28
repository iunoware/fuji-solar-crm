"use client";

import {
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  CheckSquare,
  Building,
  DollarSign
} from "lucide-react";

import { formatQuotationDate, formatRupees } from "@/lib/quotation-utils";

interface OverviewTabProps {
  quotation: {
    customerName: string;
    mobileNumber: string;
    email?: string;
    address: string;
    city: string;
    leadSource?: string;
    channelPartner?: string;
    quotationNumber?: string;
    id: string;
    category: string;
    variant: string;
    version: string;
    quotationDate: string;
    validity: string;
    createdBy: string;
    createdRole: string;
    subtotal?: number;
    amount?: number;
    ratePerKw?: number;
    systemSizeKw?: number;
    discount: number;
    gst: number;
    gstAmount?: number;
    additionalCharges?: number;
    subsidyAmount?: number;
    totalProjectCost?: number;
    finalAmount?: number;
    grandTotal?: number;
    totalAmount: number;
  };
}

export default function OverviewTab({ quotation }: OverviewTabProps) {
  // Single Source of Truth Commercial Data
  const grandTotalAmt = Number(quotation.finalAmount ?? quotation.grandTotal ?? quotation.totalAmount ?? 0);
  const taxPercent = Number(quotation.gst || 0);
  const gstDecimal = taxPercent / 100;
  const calcSubtotal = (grandTotalAmt > 0 && gstDecimal > 0) ? grandTotalAmt / (1 + gstDecimal) : grandTotalAmt;
  const calcGst = grandTotalAmt - calcSubtotal;

  const subtotalAmt = Number(quotation.subtotal || quotation.amount || calcSubtotal);
  const discountAmt = Number(quotation.discount || 0);
  const gstAmt = Number(quotation.gstAmount !== undefined && quotation.gstAmount !== null && Number(quotation.gstAmount) > 0 ? quotation.gstAmount : calcGst);
  const extraAmt = Number(quotation.additionalCharges || 0);
  const subsidyAmt = Number(quotation.subsidyAmount || 0);

  return (
    <div className="flex flex-col gap-5">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Customer Information Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <User size={13} className="text-[#1d6fa4]" />
            Customer Information
          </h3>

          <div className="flex flex-col gap-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 text-[11px] font-bold">
                  {(((quotation as any).companyName || quotation.customerName || "Customer").trim().split(/\s+/).filter(Boolean).map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)) || "CU"}
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-slate-800 text-sm leading-tight">
                    {(quotation as any).companyName ? (quotation as any).companyName : quotation.customerName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold leading-none mt-1">
                    {(quotation as any).companyName ? `Client: ${quotation.customerName}` : "Registered Lead client"}
                  </span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${
                (quotation as any).customerType === "Commercial" || (quotation as any).companyName
                  ? "bg-purple-50 text-purple-700 border-purple-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}>
                {(quotation as any).customerType || ((quotation as any).companyName ? "Commercial" : "Residential")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5 border-t border-slate-50 pt-3">
              {(quotation as any).companyName && (
                <div className="flex flex-col gap-0.5 col-span-2 bg-slate-50 p-2 rounded-lg border border-slate-200/60">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Company / Business Name</span>
                  <span className="font-extrabold text-slate-900 text-xs mt-1">{(quotation as any).companyName}</span>
                </div>
              )}
              {(quotation as any).gstNumber && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">GSTIN</span>
                  <span className="font-bold text-slate-850 mt-1 font-mono">{(quotation as any).gstNumber}</span>
                </div>
              )}
              {(quotation as any).contactPersonName && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Contact Person</span>
                  <span className="font-semibold text-slate-850 mt-1">
                    {(quotation as any).contactPersonName} 
                  </span>
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Phone</span>
                <span className="font-semibold text-slate-850 mt-1 flex items-center gap-1">
                  <Phone size={10} /> {quotation.mobileNumber}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Email</span>
                <span className="font-semibold text-slate-850 mt-1 flex items-center gap-1 truncate" title={quotation.email || "Not provided"}>
                  <Mail size={10} /> {quotation.email || "Not provided"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">City</span>
                <span className="font-semibold text-slate-850 mt-1 flex items-center gap-1">
                  <MapPin size={10} /> {quotation.city}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Installation Site</span>
                <span className="font-semibold text-slate-850 mt-1 truncate" title={quotation.address || "Address details"}>
                  {quotation.address || "No site address listed"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Lead Source</span>
                <span className="font-semibold text-slate-850 mt-1">
                  {quotation.leadSource || "Website Referral"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Channel Partner</span>
                <span className="font-semibold text-slate-850 mt-1">
                  {quotation.channelPartner || "Direct Direct Sales"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quotation Information Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <FileText size={13} className="text-[#1d6fa4]" />
            Quotation Specifications
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Quotation ID</span>
              <span className="font-bold text-[#1d6fa4] mt-1">{quotation.quotationNumber || quotation.id}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Quotation Date</span>
              <span className="font-semibold text-slate-850 mt-1 flex items-center gap-1">
                <Calendar size={10} /> {formatQuotationDate(quotation.quotationDate)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Product Category</span>
              <span className="font-semibold text-slate-850 mt-1">{quotation.category}</span>
            </div>
            {quotation.category === "Solar System" && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Grid Variant</span>
                <span className="font-semibold text-slate-850 mt-1">{quotation.variant}</span>
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">System Size Capacity</span>
              <span className="font-semibold text-slate-850 mt-1">
                {/* {quotation.createdBy} <span className="text-[9px] uppercase font-bold text-gray-400 ml-1">({quotation.createdRole})</span> */}
                {quotation.systemSizeKw ? `${quotation.systemSizeKw} kW` : "—"}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Active Version</span>
              <span className="font-bold text-slate-700 mt-1">{quotation.version}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Offer Validity</span>
              <span className="font-semibold text-slate-850 mt-1">{quotation.validity}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Created By</span>
              <span className="font-semibold text-slate-850 mt-1">
                {quotation.createdBy} <span className="text-[9px] uppercase font-bold text-gray-400 ml-1">({quotation.createdRole})</span>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Commercial Summary Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
          <DollarSign size={13} className="text-[#1d6fa4]" />
          Pricing Breakdown & Value
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Subtotal</span>
            <span className="text-xs font-bold text-slate-750 block mt-1">{formatRupees(subtotalAmt)}</span>
          </div>

          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Discount Granted</span>
            <span className="text-xs font-bold text-red-650 block mt-1">
              {discountAmt > 0 ? `- ${formatRupees(discountAmt)}` : formatRupees(0)}
            </span>
          </div>

          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Estimated Taxes (GST)</span>
            <span className="text-xs font-bold text-slate-750 block mt-1">
              {formatRupees(gstAmt)} <span className="text-[9px] text-slate-400">({taxPercent}%)</span>
            </span>
          </div>

          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Extra / Delivery</span>
            <span className="text-xs font-bold text-slate-750 block mt-1">{formatRupees(extraAmt)}</span>
          </div>
        </div>

        {/* Grand Total Banner */}
        <div className="bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 rounded-xl p-4 flex items-center justify-between mt-1">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#1d6fa4]/10 text-[#1d6fa4] flex items-center justify-center shadow-inner">
              <DollarSign size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider leading-none">Net Payable Amount</span>
              <span className="text-[10px] text-slate-450 mt-1 leading-none font-medium">All item costs, taxes, and service charges combined</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-lg font-black text-slate-900 tracking-tight">
              {formatRupees(grandTotalAmt)}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
