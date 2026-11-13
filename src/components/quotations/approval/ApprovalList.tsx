// src\components\quotations\approval\ApprovalList.tsx
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import {
  FileText,
  MoreVertical,
  Eye,
  Check,
  X,
  Edit,
  Loader2,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { formatRupees } from "@/lib/quotation-utils";

interface Quotation {
  id: string;
  quotationNumber: string;
  customerName: string;
  category: string;
  variant: string;
  totalAmount: number;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  priority: "High" | "Medium" | "Low";
  status: string;
  version: string;
}

interface ApprovalListProps {
  items: Quotation[];
  onSelect: (item: Quotation) => void;
  selectedId: string | null;
  onApproveClick: (item: Quotation) => void;
  onRejectClick: (item: Quotation) => void;
  onChangesClick?: (item: Quotation) => void;
}

export default function ApprovalList({
  items,
  onSelect,
  selectedId,
  onApproveClick,
  onRejectClick,
}: ApprovalListProps) {
  const router = useRouter();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const [navigating, setNavigating] = useState<{
    id: string;
    action: "view" | "edit";
  } | null>(null);

  useEffect(() => setNavigating(null), [pathname]);

  const goTo = (item: Quotation, action: "view" | "edit", url: string) => {
    if (navigating) return; // ignore double clicks and other buttons
    setNavigating({ id: item.id, action });
    router.push(url);
  };

  const handleRowClick = (item: Quotation) => {
    if (navigating) return;
    onSelect(item);
    goTo(item, "view", `/quotations/${item.id}`);
  };

  const editAndApprove = (item: Quotation) =>
    goTo(item, "edit", `/quotations/new?editAndApprove=${item.id}`);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPriorityBadge = (p: string) => {
    const base =
      "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border leading-none uppercase tracking-wider";
    switch (p) {
      case "High":
        return `${base} bg-red-50 border-red-200 text-red-700`;
      case "Medium":
        return `${base} bg-amber-50 border-amber-250 text-amber-800`;
      default:
        return `${base} bg-slate-50 border-slate-200 text-slate-500`;
    }
  };

  const getStatusBadge = (s: string) => {
    const base =
      "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border leading-none uppercase tracking-wider";
    switch (s) {
      case "Approved":
        return `${base} bg-emerald-50 border-emerald-250 text-emerald-800`;
      case "Rejected":
        return `${base} bg-red-50 border-red-200 text-red-700`;
      case "Changes Requested":
        return `${base} bg-red-50 border-red-200 text-red-700`;
      case "Under Review":
        return `${base} bg-violet-50 border-violet-200 text-violet-750`;
      default:
        return `${base} bg-amber-50 border-amber-200 text-amber-700 animate-pulse`;
    }
  };

  const getCategoryBadge = (category: string) => {
    const base =
      "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border leading-none";
    switch (category) {
      case "Solar System":
        return `${base} bg-amber-50 border-amber-200 text-amber-800`;
      case "Solar Water Heater":
        return `${base} bg-sky-50 border-sky-200 text-sky-800`;
      case "Solar Water Pump":
        return `${base} bg-teal-50 border-teal-200 text-teal-800`;
      default:
        return `${base} bg-indigo-50 border-indigo-200 text-indigo-850`;
    }
  };

  // const handleRowClick = (item: Quotation) => {
  //   onSelect(item);
  //   router.push(`/quotations/${item.id}`);
  // };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-450 uppercase select-none tracking-wider">
              <th className="py-3 px-5">Quotation No / Client</th>
              <th className="py-3 px-5">Category & Specs</th>
              <th className="py-3 px-5">Priority</th>
              <th className="py-3 px-5">Submitted By</th>
              <th className="py-3 px-5">Quotation Amount</th>
              <th className="py-3 px-5 text-center">Status</th>
              <th className="py-3 px-5 text-right">Decision Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-semibold">
            {items.map((item) => {
              const isSelected = selectedId === item.id;
              const isBusy = navigating !== null;
              const isRowNavigating = navigating?.id === item.id;
              const isEditing =
                isRowNavigating && navigating?.action === "edit";

              return (
                <tr
                  key={item.id}
                  onClick={() => handleRowClick(item)}
                  className={`transition-colors duration-150 ${
                    isBusy ? "cursor-wait" : "cursor-pointer"
                  } ${isBusy && !isRowNavigating ? "opacity-50 pointer-events-none" : ""} ${
                    isSelected
                      ? "bg-[#1d6fa4]/5 hover:bg-[#1d6fa4]/8"
                      : "hover:bg-slate-50/50"
                  }`}
                >
                  {/* Quotation / Customer */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl shrink-0 select-none border transition-colors ${
                          isSelected
                            ? "bg-[#1d6fa4]/10 text-[#1d6fa4] border-[#1d6fa4]/20"
                            : "bg-blue-50/55 text-[#1d6fa4] border-blue-100/50"
                        }`}
                      >
                        <FileText size={16} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-extrabold text-slate-900 text-[13px] tracking-tight">
                          {item.quotationNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Client: {item.customerName}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Category Badges */}
                  <td className="py-3.5 px-5 select-none">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={getCategoryBadge(item.category)}>
                        {item.category}
                      </span>
                      {item.category === "Solar System" && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-violet-50 border border-violet-100 text-violet-750 text-[10px] font-extrabold leading-none">
                          {item.variant}
                        </span>
                      )}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold leading-none">
                        {item.version
                          ? String(item.version).toUpperCase().startsWith("V")
                            ? String(item.version).toUpperCase()
                            : `V${item.version}`
                          : "V1"}
                      </span>
                    </div>
                  </td>

                  {/* Priority Badge */}
                  <td className="py-3.5 px-5 select-none">
                    <span className={getPriorityBadge(item.priority)}>
                      {item.priority}
                    </span>
                  </td>

                  {/* Submitted By */}
                  <td className="py-3.5 px-5">
                    <div className="flex flex-col gap-0.5">
                      <span>{item.createdBy}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {item.createdDate}
                      </span>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-5 text-slate-950 font-black text-sm">
                    {formatRupees(item.totalAmount)}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-5 text-center select-none">
                    <span className={getStatusBadge(item.status)}>
                      {item.status}
                    </span>
                  </td>

                  {/* Decision quick actions */}
                  <td
                    className="py-3.5 px-5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      {item.status === "Pending Approval" && (
                        <>
                          {/* <button
                            onClick={() =>
                              router.push(
                                `/quotations/new?editAndApprove=${item.id}`,
                              )
                            }
                            title="Edit & Approve"
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex"
                          >
                            <Edit size={14} className="stroke-[2.5]" />
                          </button> */}
                          <button
                            onClick={() => editAndApprove(item)}
                            disabled={isBusy}
                            title="Edit & Approve"
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isEditing ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Edit size={14} className="stroke-[2.5]" />
                            )}
                            {/* {isRowNavigating ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Edit size={16} />
                            )} */}
                          </button>

                          <button
                            onClick={() => onApproveClick(item)}
                            title="Approve Quotation"
                            disabled={isBusy}
                            className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Check size={14} className="stroke-[2.5]" />
                          </button>

                          <button
                            onClick={() => onRejectClick(item)}
                            title="Reject Quotation"
                            disabled={isBusy}
                            className="p-1.5 text-red-550 hover:text-red-750 hover:bg-red-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <X size={14} className="stroke-[2.5]" />
                          </button>
                        </>
                      )}

                      {/* Dropdown Options */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(
                              activeMenuId === item.id ? null : item.id,
                            )
                          }
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer flex items-center"
                        >
                          <MoreVertical size={14} />
                        </button>

                        {activeMenuId === item.id && (
                          <div
                            ref={menuRef}
                            className="absolute right-0 top-full mt-1 z-40 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 min-w-35 text-left animate-in zoom-in-95 duration-100"
                          >
                            <button
                              disabled={isBusy}
                              onClick={() => {
                                handleRowClick(item);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                            >
                              <Eye size={12} /> View Full Details
                            </button>

                            {item.status === "Pending Approval" && (
                              <>
                                <div className="border-t z-1000 border-slate-100 my-1 select-none" />
                                <button
                                  disabled={isBusy}
                                  onClick={() => {
                                    router.push(
                                      `/quotations/new?editAndApprove=${item.id}`,
                                    );
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-blue-50 text-[11px] font-bold text-blue-700 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                                >
                                  <Edit size={12} /> Edit & Approve
                                </button>
                                <button
                                  onClick={() => {
                                    onApproveClick(item);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-emerald-50 text-[11px] font-bold text-emerald-700 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                                >
                                  <Check size={12} /> Quick Approve
                                </button>
                                <button
                                  onClick={() => {
                                    onRejectClick(item);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-red-50 text-[11px] font-bold text-red-600 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                                >
                                  <X size={12} /> Quick Reject
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
