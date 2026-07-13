"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  MessageSquare,
  History,
  Download,
  Calendar,
  User,
  MapPin,
  FileText,
  Send,
  CheckCircle2,
  Clock,
  Check,
  AlertTriangle,
  UserCheck,
  Building,
  Info,
} from "lucide-react";
import { toast } from "sonner";

interface QuotationComment {
  id: string;
  userName: string;
  role: string;
  time: string;
  comment: string;
}

interface QuotationHistory {
  id: string;
  action: string;
  time: string;
}

interface Quotation {
  id: string;
  customerName: string;
  mobileNumber: string;
  address: string;
  city: string;
  ebNumber: string;
  gstNumber: string;
  quotationDate: string;
  projectType: "Residential" | "Commercial" | "Industrial";
  subsidyScheme: string;
  systemSizeKw: number;
  panelBrand: string;
  panelWattage: number;
  panelQuantity: number;
  inverterBrand: string;
  inverterModel: string;
  structureType: string;
  batteryIncluded: boolean;
  ratePerKw: number;
  discount: number;
  gst: number;
  totalAmount: number;
  paymentTerms: string;
  validity: string;
  annualGeneration: number;
  monthlySavings: number;
  paybackPeriod: number;
  plantLife: number;
  notes: string;
  internalRemarks: string;
  template: string;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  status: "Draft" | "Pending Approval" | "Approved" | "Changes Requested" | "Sent";
  comments: QuotationComment[];
  history: QuotationHistory[];
}

const INITIAL_QUOTATIONS: Quotation[] = [
  {
    id: "Q-2026-001",
    customerName: "Aditi Sharma",
    mobileNumber: "9876543210",
    address: "12, Gandhi Street, T. Nagar",
    city: "Chennai",
    ebNumber: "EB-CH-9988",
    gstNumber: "",
    quotationDate: "2026-07-10",
    projectType: "Residential",
    subsidyScheme: "PM Surya Ghar Yojana",
    systemSizeKw: 5.0,
    panelBrand: "Waaree",
    panelWattage: 540,
    panelQuantity: 10,
    inverterBrand: "Growatt",
    inverterModel: "MIN 5000TL-X",
    structureType: "Roof Mount (Standard Aluminium)",
    batteryIncluded: false,
    ratePerKw: 55000,
    discount: 10000,
    gst: 13.8,
    totalAmount: 301570,
    paymentTerms: "40% Advance, 50% Delivery, 10% Installation",
    validity: "15 Days",
    annualGeneration: 7200,
    monthlySavings: 4500,
    paybackPeriod: 5.5,
    plantLife: 25,
    notes: "Requires net metering coordination with TANGEDCO.",
    internalRemarks: "Customer requested quick execution before subsidy revisions.",
    template: "Residential Template",
    createdBy: "Chennai Rep",
    createdRole: "City Admin",
    createdDate: "2026-07-10",
    status: "Pending Approval",
    comments: [
      {
        id: "c-1",
        userName: "Chennai Rep",
        role: "City Admin",
        time: "Jul 10, 2026 02:30 PM",
        comment: "Please review the commercial discount layout.",
      },
    ],
    history: [
      { id: "h-1", action: "Quotation Created", time: "Jul 10, 2026 02:15 PM" },
      { id: "h-2", action: "Submitted for Approval", time: "Jul 10, 2026 02:30 PM" },
    ],
  },
];

export default function ViewQuotationPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  
  // Right sidebar comment input
  const [commentInput, setCommentInput] = useState("");
  // Sticky panel admin comment input
  const [adminCommentInput, setAdminCommentInput] = useState("");
  const [isAdminCommentOpen, setIsAdminCommentOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("fuji_quotations");
    let currentList = INITIAL_QUOTATIONS;
    if (stored) {
      try {
        currentList = JSON.parse(stored);
      } catch (e) {}
    } else {
      localStorage.setItem("fuji_quotations", JSON.stringify(INITIAL_QUOTATIONS));
    }
    setQuotations(currentList);
    const found = currentList.find((q) => q.id === id);
    if (found) {
      setQuotation(found);
    }
  }, [id]);

  const updateQuotationState = (updated: Quotation) => {
    setQuotation(updated);
    const newList = quotations.map((q) => (q.id === updated.id ? updated : q));
    setQuotations(newList);
    localStorage.setItem("fuji_quotations", JSON.stringify(newList));
  };

  const handleAddComment = (commentText: string, isFromAdminPanel = false) => {
    if (!quotation || !commentText.trim()) return;

    const nowStr = new Date().toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    const newComment: QuotationComment = {
      id: `c-${Date.now()}`,
      userName: isFromAdminPanel ? "Super Admin" : "Chennai Rep",
      role: isFromAdminPanel ? "Super Admin" : "City Admin",
      time: nowStr,
      comment: commentText.trim(),
    };

    const updated = {
      ...quotation,
      comments: [...(quotation.comments || []), newComment],
    };

    updateQuotationState(updated);
    if (isFromAdminPanel) {
      setAdminCommentInput("");
      setIsAdminCommentOpen(false);
    } else {
      setCommentInput("");
    }
    toast.success("Comment added.");
  };

  const handleAdminAction = (actionType: "Approve" | "Request Changes") => {
    if (!quotation) return;

    const nowStr = new Date().toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    let newStatus: Quotation["status"] = "Approved";
    let actionLabel = "Approved";
    if (actionType === "Request Changes") {
      newStatus = "Changes Requested";
      actionLabel = "Changes Requested";
    }

    const updatedHistory: QuotationHistory[] = [
      ...(quotation.history || []),
      { id: `h-${Date.now()}`, action: actionLabel, time: nowStr },
    ];

    let updatedComments = quotation.comments || [];
    if (actionType === "Request Changes" && adminCommentInput.trim()) {
      updatedComments = [
        ...updatedComments,
        {
          id: `c-${Date.now()}`,
          userName: "Super Admin",
          role: "Super Admin",
          time: nowStr,
          comment: adminCommentInput.trim(),
        },
      ];
    }

    const updated: Quotation = {
      ...quotation,
      status: newStatus,
      history: updatedHistory,
      comments: updatedComments,
    };

    updateQuotationState(updated);
    setAdminCommentInput("");
    setIsAdminCommentOpen(false);
    toast.success(`Quotation ${newStatus.toLowerCase()} successfully.`);
  };

  const getStatusBadgeStyle = (status: Quotation["status"]) => {
    const base = "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border select-none uppercase tracking-wider shadow-3xs";
    switch (status) {
      case "Draft":
        return `${base} bg-slate-100 border-slate-200 text-slate-700`;
      case "Pending Approval":
        return `${base} bg-amber-50 border-amber-200 text-amber-700`;
      case "Approved":
        return `${base} bg-emerald-50 border-emerald-250 text-emerald-800`;
      case "Changes Requested":
        return `${base} bg-red-50 border-red-200 text-red-700`;
      case "Sent":
        return `${base} bg-blue-50 border-blue-200 text-blue-700`;
      default:
        return `${base} bg-gray-50 border-gray-200 text-gray-700`;
    }
  };

  // Helper check to tick timeline steps
  const getTimelineStatus = (action: string) => {
    if (!quotation) return "pending";
    const historyActions = quotation.history.map((h) => h.action.toLowerCase());

    if (action === "Quotation Created") return "completed";
    
    if (action === "Submitted") {
      return historyActions.includes("submitted for approval") ? "completed" : "pending";
    }
    if (action === "Approved") {
      return historyActions.includes("approved") ? "completed" : "pending";
    }
    if (action === "Changes Requested") {
      return historyActions.includes("changes requested") ? "warning" : "pending";
    }
    if (action === "Sent") {
      return historyActions.includes("quotation sent to client") ? "completed" : "pending";
    }
    return "pending";
  };

  if (!quotation) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-900 forced-light">
        <div className="text-center p-8 bg-white border border-slate-150 rounded-xl shadow-xs">
          <Info className="mx-auto mb-3 text-[#1d6fa4]" size={28} />
          <h2 className="text-sm font-bold text-slate-800 m-0">Quotation not found</h2>
          <p className="text-xs text-gray-400 mt-1 m-0">The quotation ID does not exist in local storage.</p>
          <Link href="/quotations" className="inline-block mt-4 text-xs font-bold text-[#1d6fa4] hover:underline">
            Back to Quotations List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="forced-light bg-slate-50 text-slate-900 min-h-screen w-full flex flex-col font-sans select-none pb-24">
      {/* Top Header Panel */}
      <header className="border-b border-slate-200 bg-white px-5 py-5 shadow-xs lg:px-8 shrink-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <Link
              href="/quotations"
              className="p-2 border border-slate-200 hover:bg-slate-55 rounded-xl transition text-slate-700 cursor-pointer inline-flex"
            >
              <ArrowLeft size={16} />
            </Link>

            <div>
              <div className="flex items-center gap-3.5 flex-wrap">
                <h1 className="text-xl font-bold tracking-tight text-slate-950 m-0">
                  {quotation.id}
                </h1>
                <span className={getStatusBadgeStyle(quotation.status)}>
                  {quotation.status}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 m-0 flex items-center gap-1.5 leading-none">
                <User size={13} className="text-gray-400" />
                <span>Client: <span className="font-bold text-slate-800">{quotation.customerName}</span></span>
                <span className="text-gray-300">•</span>
                <Calendar size={13} className="text-gray-400" />
                <span>Date: <span className="font-bold text-slate-850">{quotation.quotationDate}</span></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/quotations/new?edit=${quotation.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-3xs hover:bg-slate-50 transition cursor-pointer decoration-transparent"
            >
              <Edit size={14} />
              Edit
            </Link>

            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-gray-50 text-gray-400 px-3.5 py-2 text-xs font-semibold cursor-not-allowed select-none"
            >
              <Download size={14} />
              Download PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Grid layout */}
      <div className="mx-auto max-w-7xl w-full px-5 lg:px-8 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Columns - Details cards */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Card 1: Customer Details */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 mb-4">
              Customer Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Name</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.customerName}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Mobile</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.mobileNumber}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">City</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.city}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">EB connection number</span>
                <span className="font-semibold text-slate-850 mt-1">{quotation.ebNumber || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">GST number</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.gstNumber || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Site Address</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.address || "—"}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Project & Solar System Details */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 mb-4">
              Project & System Specifications
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Project Type</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.projectType}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Subsidy Scheme</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.subsidyScheme || "None"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">System Size</span>
                <span className="font-bold text-[#1d6fa4] mt-1">{quotation.systemSizeKw} KW</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Solar Panels</span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.panelQuantity}x {quotation.panelBrand} ({quotation.panelWattage}W)
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Inverter Brand</span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.inverterBrand} ({quotation.inverterModel || "—"})
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Structure Design</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.structureType || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Battery Backup</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.batteryIncluded ? "Yes (Included)" : "No"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Created By</span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.createdBy} <span className="text-[9.5px] uppercase font-bold text-gray-400">({quotation.createdRole})</span>
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Commercial & ROI details */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 mb-4">
              Commercial Details & ROI
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Rate per KW</span>
                <span className="font-semibold text-slate-800 mt-1">₹{quotation.ratePerKw.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Discount Applied</span>
                <span className="font-semibold text-red-650 mt-1">₹{quotation.discount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">GST</span>
                <span className="font-semibold text-slate-850 mt-1">{quotation.gst}%</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Total Commercial Amount</span>
                <span className="font-bold text-emerald-800 text-sm mt-1">₹{quotation.totalAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Offer Validity</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.validity}</span>
              </div>
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Payment Terms</span>
                <span className="font-semibold text-slate-850 mt-1">{quotation.paymentTerms}</span>
              </div>

              {/* Divider */}
              <div className="col-span-2 md:col-span-3 border-t border-slate-100 my-1 pt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Annual Generation</span>
                  <span className="font-semibold text-slate-800 mt-1">{quotation.annualGeneration} KWH</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Monthly Savings</span>
                  <span className="font-semibold text-slate-800 mt-1">₹{quotation.monthlySavings.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Payback Period</span>
                  <span className="font-bold text-emerald-700 mt-1">{quotation.paybackPeriod} Years</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Plant Life</span>
                  <span className="font-semibold text-slate-800 mt-1">{quotation.plantLife} Years</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Remarks */}
          {(quotation.notes || quotation.internalRemarks) && (
            <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs flex flex-col gap-4">
              {quotation.notes && (
                <div className="flex flex-col gap-1 text-xs">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Printed Notes</span>
                  <p className="font-medium text-slate-650 m-0 bg-slate-50 border border-slate-100 rounded-lg p-2.5 italic mt-1.5 leading-relaxed">
                    &quot;{quotation.notes}&quot;
                  </p>
                </div>
              )}
              {quotation.internalRemarks && (
                <div className="flex flex-col gap-1 text-xs">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Internal Remarks</span>
                  <p className="font-medium text-slate-650 m-0 bg-slate-50 border border-slate-100 rounded-lg p-2.5 italic mt-1.5 leading-relaxed">
                    &quot;{quotation.internalRemarks}&quot;
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Timeline + Comments */}
        <div className="flex flex-col gap-5">
          {/* Approval History panel */}
          <div id="history" className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs flex flex-col gap-4 scroll-mt-6">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5">
              <History size={14} className="text-slate-500" />
              Approval History
            </h3>

            {/* Vertical timeline */}
            <div className="relative pl-5 border-l-2 border-slate-150 flex flex-col gap-5 ml-2 mt-2.5 text-xs">
              {/* Step 1: Created */}
              <div className="relative flex flex-col gap-0.5">
                <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-emerald-500 text-white flex items-center justify-center border-4 border-white">
                  <Check size={10} className="stroke-[3px]" />
                </div>
                <span className="font-bold text-slate-800">Quotation Created</span>
                <span className="text-[9.5px] text-gray-400">
                  {quotation.history.find((h) => h.action === "Quotation Created")?.time || quotation.quotationDate}
                </span>
              </div>

              {/* Step 2: Submitted */}
              <div className="relative flex flex-col gap-0.5">
                {getTimelineStatus("Submitted") === "completed" ? (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-emerald-500 text-white flex items-center justify-center border-4 border-white">
                    <Check size={10} className="stroke-[3px]" />
                  </div>
                ) : (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-slate-200 text-slate-500 flex items-center justify-center border-4 border-white">
                    <Clock size={10} />
                  </div>
                )}
                <span className={`font-bold ${getTimelineStatus("Submitted") === "completed" ? "text-slate-800" : "text-gray-400"}`}>
                  Submitted for Approval
                </span>
                <span className="text-[9.5px] text-gray-400">
                  {quotation.history.find((h) => h.action === "Submitted for Approval")?.time || "Waiting submission"}
                </span>
              </div>

              {/* Step 3: Changes Requested */}
              {getTimelineStatus("Changes Requested") === "warning" && (
                <div className="relative flex flex-col gap-0.5">
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-red-500 text-white flex items-center justify-center border-4 border-white">
                    <AlertTriangle size={10} />
                  </div>
                  <span className="font-bold text-red-650">Changes Requested</span>
                  <span className="text-[9.5px] text-gray-400">
                    {quotation.history.find((h) => h.action === "Changes Requested")?.time}
                  </span>
                </div>
              )}

              {/* Step 4: Approved */}
              <div className="relative flex flex-col gap-0.5">
                {getTimelineStatus("Approved") === "completed" ? (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-emerald-500 text-white flex items-center justify-center border-4 border-white">
                    <Check size={10} className="stroke-[3px]" />
                  </div>
                ) : (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-slate-200 text-slate-500 flex items-center justify-center border-4 border-white">
                    <Clock size={10} />
                  </div>
                )}
                <span className={`font-bold ${getTimelineStatus("Approved") === "completed" ? "text-slate-800" : "text-gray-400"}`}>
                  Quotation Approved
                </span>
                <span className="text-[9.5px] text-gray-400">
                  {quotation.history.find((h) => h.action === "Approved")?.time || "Awaiting approval"}
                </span>
              </div>

              {/* Step 5: Sent */}
              <div className="relative flex flex-col gap-0.5">
                {getTimelineStatus("Sent") === "completed" ? (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-emerald-500 text-white flex items-center justify-center border-4 border-white">
                    <Check size={10} className="stroke-[3px]" />
                  </div>
                ) : (
                  <div className="absolute -left-7.5 top-0.5 rounded-full h-5 w-5 bg-slate-200 text-slate-500 flex items-center justify-center border-4 border-white">
                    <Clock size={10} />
                  </div>
                )}
                <span className={`font-bold ${getTimelineStatus("Sent") === "completed" ? "text-slate-800" : "text-gray-400"}`}>
                  Sent to Client
                </span>
                <span className="text-[9.5px] text-gray-400">
                  {quotation.history.find((h) => h.action === "Quotation Sent to Client")?.time || "Pending dispatch"}
                </span>
              </div>
            </div>
          </div>

          {/* Comments panel */}
          <div id="comments" className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs flex flex-col gap-4 scroll-mt-6">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageSquare size={14} className="text-slate-500" />
                Comments
              </span>
              <span className="text-slate-400 font-normal">({(quotation.comments || []).length})</span>
            </h3>

            {/* Conversation list */}
            <div className="flex flex-col gap-4 mt-1 text-xs max-h-72 overflow-y-auto scrollbar-none pr-1">
              {!(quotation.comments && quotation.comments.length > 0) ? (
                <span className="text-xs text-gray-400 italic py-2">No comments added yet.</span>
              ) : (
                quotation.comments.map((c) => {
                  const isSuperAdmin = c.role === "Super Admin";
                  return (
                    <div key={c.id} className="flex gap-2.5 items-start">
                      {/* Avatar */}
                      <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isSuperAdmin ? "bg-amber-500 text-white" : "bg-[#1d6fa4] text-white"
                      }`}>
                        {isSuperAdmin ? "SA" : "CA"}
                      </div>
                      <div className="flex flex-col gap-1 min-w-0 bg-slate-50 rounded-lg p-2 flex-1">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="font-bold text-slate-800">{c.userName}</span>
                          <span className="text-[8px] font-bold text-gray-400 uppercase leading-none">({c.role})</span>
                          <span className="text-[8px] text-gray-400 font-medium ml-auto">{c.time}</span>
                        </div>
                        <p className="m-0 text-[11px] text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                          {c.comment}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Comment input form */}
            <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddComment(commentInput, false);
                }}
                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4]"
              />
              <button
                type="button"
                onClick={() => handleAddComment(commentInput, false)}
                className="p-1.5 bg-[#1d6fa4] text-white rounded-lg hover:bg-[#15537c] transition cursor-pointer border-none"
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Panel (Super Admin approval tools) */}
      {quotation.status === "Pending Approval" && (
        <footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur-xs py-3.5 px-6 shadow-md z-9990 flex flex-col items-center">
          <div className="max-w-7xl w-full flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                !
              </div>
              <span className="text-xs font-bold text-slate-800">
                Super Admin: This quotation requires approval review.
              </span>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
              {isAdminCommentOpen ? (
                <div className="flex items-center gap-2 w-full md:max-w-md animate-[zoomIn_0.1s_ease-out]">
                  <input
                    type="text"
                    placeholder="Enter reason for requesting changes..."
                    value={adminCommentInput}
                    onChange={(e) => setAdminCommentInput(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-red-500 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => handleAdminAction("Request Changes")}
                    className="px-3 py-1.5 bg-red-650 hover:bg-red-800 text-white rounded-lg font-bold text-xs border-none cursor-pointer shrink-0"
                  >
                    Confirm Change Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAdminCommentOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-slate-600 rounded-lg bg-transparent border-none cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsAdminCommentOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-red-250 bg-white hover:bg-red-50 text-red-700 rounded-xl font-bold text-xs cursor-pointer transition"
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdminAction("Approve")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-800 text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-3xs transition"
                  >
                    <UserCheck size={14} />
                    Approve Quotation
                  </button>
                </>
              )}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
