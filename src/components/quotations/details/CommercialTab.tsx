"use client";

import {
  FileSpreadsheet,
  Calendar,
  ShieldCheck,
  CreditCard,
  Notebook
} from "lucide-react";
import { formatRupees } from "@/lib/commercial-engine";

interface CommercialTabProps {
  quotation: {
    ratePerKw?: number;
    systemSizeKw?: number;
    subtotal?: number;
    amount?: number;
    discount: number;
    gst: number;
    gstAmount?: number;
    additionalCharges?: number;
    subsidyAmount?: number;
    totalProjectCost?: number;
    finalAmount?: number;
    grandTotal?: number;
    totalAmount: number;
    paymentTerms: string;
    validity: string;
    notes?: string;
    internalRemarks?: string;
    category: string;
    warrantySummary?: string;
  };
}

export default function CommercialTab({ quotation }: CommercialTabProps) {
  // Single Source of Truth Commercial Data
  const grandTotalAmt = Number(quotation.finalAmount ?? quotation.grandTotal ?? quotation.totalAmount ?? 0);
  const taxPercent = Number(quotation.gst || 0);
  const gstDecimal = taxPercent / 100;
  const calcSubtotal = (grandTotalAmt > 0 && gstDecimal > 0) ? Math.round(grandTotalAmt / (1 + gstDecimal)) : grandTotalAmt;
  const calcGst = grandTotalAmt - calcSubtotal;

  const subtotalAmt = Number(quotation.subtotal || quotation.amount || calcSubtotal);
  const discountAmt = Number(quotation.discount || 0);
  const gstAmt = Number(quotation.gstAmount !== undefined && quotation.gstAmount !== null && Number(quotation.gstAmount) > 0 ? quotation.gstAmount : calcGst);
  const extraAmt = Number(quotation.additionalCharges || 0);
  const subsidyAmt = Number(quotation.subsidyAmount || 0);

  return (
    <div className="flex flex-col gap-5">
      
      {/* Pricing Breakdown - Invoice style */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
          <FileSpreadsheet size={13} className="text-[#1d6fa4]" />
          Itemized Financial Breakdown
        </h3>

        <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold select-none">
                <th className="py-2.5 px-4">Billing Item Details</th>
                <th className="py-2.5 px-4 text-right">Amount Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-800">Base Product / Capacity Cost</span>
                    <span className="text-[9.5px] text-slate-400 font-medium">
                      {quotation.category === "Solar Street Light"
                        ? `${(quotation as any).quantity ? `${(quotation as any).quantity} Nos.` : "1 Nos."} ${(quotation as any).unitPrice ? `@ ${formatRupees(Number((quotation as any).unitPrice))}/unit` : ""}`.trim()
                        : quotation.category === "Solar Water Pump"
                          ? `Solar Water Pump ${(quotation as any).pumpCapacity ? `(${(quotation as any).pumpCapacity})` : ""}`.trim()
                          : quotation.category === "Solar Water Heater"
                            ? `Solar Water Heater ${(quotation as any).capacityLpd ? `(${(quotation as any).capacityLpd} LPD)` : (quotation as any).heaterCapacity ? `(${(quotation as any).heaterCapacity})` : ""}`.trim()
                            : `${quotation.category} ${quotation.systemSizeKw ? `(${quotation.systemSizeKw} kW Capacity)` : ""} ${(quotation as any).ratePerKw ? `@ ${formatRupees(Number((quotation as any).ratePerKw))}/kW` : ""}`.trim()}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right font-bold">{formatRupees(subtotalAmt)}</td>
              </tr>
              {discountAmt > 0 && (
                <tr className="text-red-650 bg-red-50/10">
                  <td className="py-2.5 px-4 font-semibold">Special Commercial Discount Applied</td>
                  <td className="py-2.5 px-4 text-right font-bold">- {formatRupees(discountAmt)}</td>
                </tr>
              )}
              <tr>
                <td className="py-2.5 px-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-800">Estimated Goods & Service Tax (GST)</span>
                    <span className="text-[9.5px] text-slate-400 font-medium">Standard solar taxes at {taxPercent}% calculated base</span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold">{formatRupees(gstAmt)}</td>
              </tr>
              {extraAmt > 0 && (
                <tr>
                  <td className="py-2.5 px-4 font-semibold">Transportation, Structuring & Commissioning</td>
                  <td className="py-2.5 px-4 text-right font-semibold">{formatRupees(extraAmt)}</td>
                </tr>
              )}
              {subsidyAmt > 0 && (
                <tr className="text-emerald-700 bg-emerald-50/20">
                  <td className="py-2.5 px-4 font-semibold">Government Subsidy Benefit (Deduction)</td>
                  <td className="py-2.5 px-4 text-right font-bold">- {formatRupees(subsidyAmt)}</td>
                </tr>
              )}
              
              {/* Grand Total */}
              <tr className="bg-slate-50/50 text-slate-850 font-black text-sm border-t border-slate-200">
                <td className="py-3 px-4 font-extrabold text-slate-900">Total Net Amount Payable</td>
                <td className="py-3 px-4 text-right text-lg text-[#1d6fa4] font-black">{formatRupees(grandTotalAmt)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Tilted bottom specs: Terms, Timeline, Warranty */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        
        {/* Payment & Terms */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5 select-none">
            <CreditCard size={13.5} className="text-[#1d6fa4]" />
            Payment Milestones & Validity
          </h4>
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 font-bold">Offer Validity</span>
              <span className="text-slate-850 font-semibold">{quotation.validity || "—"}</span>
            </div>
            <div className="flex flex-col gap-1 mt-1.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Payment Schedule:</span>
              <p className="m-0 text-slate-700 leading-relaxed font-semibold bg-slate-50 border border-slate-100 rounded-lg p-2.5 mt-1">
                {quotation.paymentTerms || "As per standard milestone terms upon confirmation."}
              </p>
            </div>
          </div>
        </div>

        {/* Warranties & Schedule */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5 select-none">
            <ShieldCheck size={13.5} className="text-[#1d6fa4]" />
            Warranties & Milestones
          </h4>
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 font-bold">Estimated Assembly Schedule</span>
              <span className="text-slate-850 font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/50 px-1.5 py-0.5 rounded">
                {(quotation as any).timeRequired || "As per project signoff schedule"}
              </span>
            </div>
            <div className="flex flex-col gap-1 mt-1.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Warranty Guidelines:</span>
              <p className="m-0 text-slate-700 leading-relaxed font-semibold bg-slate-50 border border-slate-100 rounded-lg p-2.5 mt-1">
                {quotation.warrantySummary || (quotation as any).warranty || "Standard product warranty as per quotation technical specifications."}
              </p>
            </div>
          </div>
        </div>

        {/* Notes banner */}
        {/* {(quotation.notes || quotation.internalRemarks) && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5 md:col-span-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5 select-none">
              <Notebook size={13.5} className="text-[#1d6fa4]" />
              Agreements & Client Annotations
            </h4>
            
            <div className="flex flex-col gap-3">
              {quotation.notes && (
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Customer Proposal notes (Printed)</span>
                  <p className="m-0 bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 leading-relaxed font-medium italic">
                    &quot;{quotation.notes}&quot;
                  </p>
                </div>
              )}

              {quotation.internalRemarks && (
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Internal Remarks (Sales/Admin only)</span>
                  <p className="m-0 bg-slate-55 p-2.5 rounded-lg border border-slate-150 leading-relaxed font-medium text-slate-550 italic">
                    &quot;{quotation.internalRemarks}&quot;
                  </p>
                </div>
              )}
            </div>
          </div>
        )} */}

      </div>

    </div>
  );
}
