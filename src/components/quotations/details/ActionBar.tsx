// src\components\quotations\details\ActionBar.tsx

"use client";

import Link from "next/link";
import { ArrowLeft, Edit, Save, Send, Download, Check, XCircle } from "lucide-react";

interface ActionBarProps {
  quotation: {
    id: string;
    status: string;
    projectId?: string;
  };
  currentUserRole: string;
  onApprove: () => void;
  onReject: () => void;
  onSubmit: () => void;
  onPdfClick: () => void;
  onSendToCustomer?: () => void;
  onCreateRevision?: () => void;
  onApproveProject?: () => void;
  onCustomerReject?: () => void;
}

export default function ActionBar({
  quotation,
  currentUserRole,
  onApprove,
  onReject,
  onSubmit,
  onPdfClick,
  onSendToCustomer,
  onCreateRevision,
  onApproveProject,
  onCustomerReject,
}: ActionBarProps) {
  const isSuperAdmin = currentUserRole === "SUPER_ADMIN" || currentUserRole === "MANAGER";
  const status = quotation.status;

  const canManage =
    currentUserRole === "SUPER_ADMIN" ||
    currentUserRole === "MANAGER" ||
    currentUserRole === "CITY_ADMIN";

  return (
    <footer className="sticky bottom-0 border-t border-slate-200 bg-white/95 backdrop-blur-xs py-3 px-4 sm:px-6 shadow-md z-30 mt-auto pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Back Link */}
        <Link
          href="/quotations"
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4.5 py-2 border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm decoration-transparent shrink-0"
        >
          <ArrowLeft size={13.5} className="stroke-[2.5]" />
          Back to List
        </Link>

        {/* Dynamic Context Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Always Available Action: Generate / View PDF for verification (Super Admin / Manager, or Approved for City Admin) */}
          {(isSuperAdmin || status === "Approved" || status === "Sent") && (
            <button
              type="button"
              onClick={onPdfClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-sky-200 bg-sky-50 text-[#1d6fa4] hover:bg-sky-100 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-xs"
            >
              <Download size={13.5} />
              {status === "Draft" ? "Generate PDF" : "View/Generate PDF"}
            </button>
          )}

          {/* Case 1: Pending Approval state */}
          {status === "Pending Approval" &&
            (isSuperAdmin ? (
              <>
                <button
                  type="button"
                  onClick={onReject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-250 bg-white text-red-700 hover:bg-red-50 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm"
                >
                  <XCircle size={13.5} />
                  Reject
                </button>
                <Link
                  href={`/quotations/new?editAndApprove=${quotation.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-xs decoration-transparent"
                >
                  <Edit size={13.5} />
                  Edit & Approve
                </Link>
                <button
                  type="button"
                  onClick={onApprove}
                  className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
                >
                  <Check size={13.5} className="stroke-[2.5]" />
                  Approve Quotation
                </button>
              </>
            ) : (
              <span className="text-xs font-bold text-slate-500 italic px-2 bg-slate-50 border border-slate-100 rounded-lg py-1.5">
                Waiting for administrator approval review...
              </span>
            ))}

          {/* Case 2: Draft state */}
          {status === "Draft" && (
            <>
              <Link
                href={`/quotations/new?edit=${quotation.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm decoration-transparent"
              >
                <Edit size={13.5} />
                Edit Details
              </Link>

              <button
                type="button"
                onClick={onSubmit}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
              >
                <Send size={13.5} />
                Submit for Approval
              </button>
            </>
          )}

          {/* Case 3: Rejected / Changes Requested state */}
          {/* {(status === "Rejected" || status === "Changes Requested") && ( */}
          {(status === "Rejected" ||
            status === "Changes Requested" ||
            status === "Customer Rejected") && (
            <button
              type="button"
              onClick={onCreateRevision || onSubmit}
              className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
            >
              <Save size={13.5} />
              Create Revision
            </button>
          )}

          {/* Case 4: Approved state -> record that it was sent to the customer */}
          {canManage && status === "Approved" && (
            <button
              type="button"
              onClick={onSendToCustomer}
              className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
            >
              <Send size={13.5} />
              Mark as Sent
            </button>
          )}

          {/* Case 5: Sent state -> customer approved, create the project */}
          {canManage &&
            status === "Sent" &&
            (quotation.projectId ? (
              <span className="text-xs font-bold text-emerald-700 px-3 bg-emerald-50 border border-emerald-200 rounded-lg py-2">
                Project already created
              </span>
            ) : (
              <button
                type="button"
                onClick={onApproveProject}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-md hover:shadow-lg"
              >
                <Check size={13.5} className="stroke-[2.5]" />
                Approve Project
              </button>
            ))}

          {/* Case 6: Sent state -> customer rejected the quotation */}
          {canManage && status === "Sent" && !quotation.projectId && (
            <button
              type="button"
              onClick={onCustomerReject}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-250 bg-white text-red-700 hover:bg-red-50 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm"
            >
              <XCircle size={13.5} />
              Reject Quotation
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
