/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { downloadQuotationPdf } from "@/lib/quotation-download";
import { formatRupees } from "@/lib/quotation-utils";
import ClearGeneratedFilesModal from "@/components/quotations/ClearGeneratedFilesModal";
import QuotationDownloadOverlay from "@/components/quotations/QuotationDownloadOverlay";
// import { getCurrentUser } from "@/lib/current-user";
import {
  FileText,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Edit,
  Download,
  Trash2,
  AlertCircle,
  FileCheck,
  MoreVertical,
  ChevronDown,
  X,
  Layers,
  SlidersHorizontal,
  UserCheck,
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
  quotationNumber: string;
  customerName: string;
  companyName: string;
  customerType?: string;
  customerCompany: string;
  customerMobile: string;
  city: string;
  category:
    | "Solar System"
    | "Solar Water Heater"
    | "Solar Water Pump"
    | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A";
  version: string;
  totalAmount: number;
  mobileNumber: number;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  createdAt?: string;
  lastUpdated?: string;
  updatedAt?: string;
  status:
    | "Draft"
    | "Pending Approval"
    | "Approved"
    | "Rejected"
    | "Changes Requested"
    | "Sent"
    | "Cancelled";
  comments: QuotationComment[];
  history: QuotationHistory[];
}

function formatLastUpdated(timestamp?: string | null) {
  if (!timestamp) return null;
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return null;

  const dateStr = d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const timeStr = `${hours}:${minutes}`;

  return { dateStr, timeStr };
}

export default function QuotationsPage() {
  const router = useRouter();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null);
  // const [user, setUser] =useState(null);

  // User Role State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const isSuperAdmin =
    currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER";

  // Clear Generated Files Modal State
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  // Basic Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [createdByFilter, setCreatedByFilter] = useState("all");
  const [sortByFilter, setSortByFilter] = useState("newest");

  // Advanced Filters
  const [customerFilter, setCustomerFilter] = useState("");
  const [quotationNumberFilter, setQuotationNumberFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [versionFilter, setVersionFilter] = useState("all");
  const [minAmountFilter, setMinAmountFilter] = useState("");
  const [maxAmountFilter, setMaxAmountFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Custom Dropdown State
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Server-side State
  const [totalCount, setTotalCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [sentCount, setSentCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchQuotations = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(itemsPerPage),
        search: searchQuery,
        status: statusFilter,
        category: categoryFilter,
        createdBy: createdByFilter !== "all" ? createdByFilter : "",
        sortBy: sortByFilter,
        customer: customerFilter,
        quotationNumber: quotationNumberFilter,
        startDate: startDateFilter,
        endDate: endDateFilter,
        version: versionFilter,
        minAmount: minAmountFilter,
        maxAmount: maxAmountFilter,
      });

      const res = await fetch(`/api/quotations?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setQuotations(data.items || data.quotations || []);
        setTotalCount(data.total || 0);
        setDraftCount(data.draftCount || 0);
        setPendingCount(data.pendingCount || 0);
        setApprovedCount(data.approvedCount || 0);
        setSentCount(data.sentCount || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to load quotations from database:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const u = await res.json();
          setCurrentUser(u);
        }
      } catch (e) {}
    }
    loadUser();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchQuotations();
  }, [
    currentPage,
    searchQuery,
    statusFilter,
    categoryFilter,
    createdByFilter,
    sortByFilter,
    customerFilter,
    quotationNumberFilter,
    startDateFilter,
    endDateFilter,
    versionFilter,
    minAmountFilter,
    maxAmountFilter,
  ]);

  // Handle Refresh from database
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchQuotations();
    toast.success("Dashboard data reloaded successfully");
  };

  // Handle Delete quotation action in database
  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/quotations/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete quotation");
      }
      toast.success(data.message || "Quotation deleted successfully");
      fetchQuotations();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete quotation");
    } finally {
      setActiveDropdownId(null);
    }
  };

  // Handle Generate & Download PDF document
  const handleGeneratePdf = async (q: Quotation) => {
    if (generatingPdfId) return;

    const isApprovedOrSent = q.status === "Approved" || q.status === "Sent";
    if (!isSuperAdmin && !isApprovedOrSent) {
      toast.error("Download is only available after quotation approval.");
      return;
    }

    setGeneratingPdfId(q.id);
    setActiveDropdownId(null);

    try {
      await downloadQuotationPdf(
        q.id,
        q.quotationNumber,
        q.customerName,
        q.status,
        q.category,
        q.variant,
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to download PDF document.");
    } finally {
      setGeneratingPdfId(null);
    }
  };

  // Filter application
  const filteredQuotations = quotations.filter((q) => {
    // 1. Search Query
    const query = searchQuery.toLowerCase();

const matchSearch =
  String(q.quotationNumber || "").toLowerCase().includes(query) ||
  String(q.customerName || "").toLowerCase().includes(query) ||
  String(q.companyName || "").toLowerCase().includes(query) ||
  String(q.city || "").toLowerCase().includes(query) ||
  String(q.mobileNumber || "").includes(query) ||
  String(q.createdBy || "").toLowerCase().includes(query);

if (!matchSearch) return false;

    // 2. Status
    if (statusFilter !== "all" && q.status !== statusFilter) {
      return false;
    }

    // 3. Category
    if (categoryFilter !== "all" && q.category !== categoryFilter) {
      return false;
    }

    // 4. Created By
    if (createdByFilter !== "all" && q.createdBy !== createdByFilter) {
      return false;
    }

    // 5. Customer Input
    if (customerFilter.trim()) {
      const cust = customerFilter.toLowerCase();
      const matchCust =
        q.customerName.toLowerCase().includes(cust) ||
        (q.customerCompany && q.customerCompany.toLowerCase().includes(cust));
      if (!matchCust) return false;
    }

    // 6. Quotation Number Input
    if (
      quotationNumberFilter.trim() &&
      !q.quotationNumber
        .toLowerCase()
        .includes(quotationNumberFilter.toLowerCase())
    ) {
      return false;
    }

    // 7. Date Range
    const rawDate = q.lastUpdated || q.updatedAt || q.createdAt;
    const itemDate = rawDate
      ? new Date(rawDate).toISOString().split("T")[0]
      : "";
    if (startDateFilter && itemDate && itemDate < startDateFilter) {
      return false;
    }
    if (endDateFilter && itemDate && itemDate > endDateFilter) {
      return false;
    }

    // 8. Version
    if (versionFilter !== "all" && q.version !== versionFilter) {
      return false;
    }

    // 9. Amount Range
    if (minAmountFilter && q.totalAmount < parseFloat(minAmountFilter)) {
      return false;
    }
    if (maxAmountFilter && q.totalAmount > parseFloat(maxAmountFilter)) {
      return false;
    }

    return true;
  });

  // Sort application
  const sortedQuotations = [...filteredQuotations].sort((a, b) => {
    switch (sortByFilter) {
      case "newest": {
        const timeB =
          new Date(
            b.lastUpdated || b.updatedAt || b.createdAt || 0,
          ).getTime() || 0;
        const timeA =
          new Date(
            a.lastUpdated || a.updatedAt || a.createdAt || 0,
          ).getTime() || 0;
        return timeB - timeA;
      }
      case "oldest": {
        const timeA =
          new Date(
            a.lastUpdated || a.updatedAt || a.createdAt || 0,
          ).getTime() || 0;
        const timeB =
          new Date(
            b.lastUpdated || b.updatedAt || b.createdAt || 0,
          ).getTime() || 0;
        return timeA - timeB;
      }
      case "amount-desc":
        return b.totalAmount - a.totalAmount;
      case "amount-asc":
        return a.totalAmount - b.totalAmount;
      default:
        return 0;
    }
  });

  // Pagination calculation
  const totalFilteredCount = totalCount;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + quotations.length, totalCount);
  const currentItems = quotations;

  // Users list for dropdown
  const uniqueUsers = Array.from(new Set(quotations.map((q) => q.createdBy)));

  // Clear all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setCreatedByFilter("all");
    setSortByFilter("newest");
    setCustomerFilter("");
    setQuotationNumberFilter("");
    setStartDateFilter("");
    setEndDateFilter("");
    setVersionFilter("all");
    setMinAmountFilter("");
    setMaxAmountFilter("");
    toast.success("Filters cleared", {
      description: "Showing all available quotations.",
    });
  };

  // Helper styles for Category Badges
  const getCategoryBadge = (category: Quotation["category"]) => {
    const base =
      "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border";
    switch (category) {
      case "Solar System":
        return `${base} bg-amber-50/75 text-amber-700 border-amber-100/50`;
      case "Solar Water Heater":
        return `${base} bg-sky-50/70 text-sky-700 border-sky-100/50`;
      case "Solar Water Pump":
        return `${base} bg-teal-50/70 text-teal-700 border-teal-100/50`;
      case "Solar Street Light":
        return `${base} bg-indigo-50/70 text-indigo-700 border-indigo-100/50`;
      default:
        return `${base} bg-slate-50 text-slate-700 border-slate-200`;
    }
  };

  // Helper styles for Variant Badges
  const getVariantBadge = (variant: Quotation["variant"]) => {
    const base =
      "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border";
    switch (variant) {
      case "On Grid":
        return `${base} bg-violet-50 text-violet-700 border-violet-100/50`;
      case "Off Grid":
        return `${base} bg-rose-50 text-rose-700 border-rose-100/50`;
      case "Hybrid":
        return `${base} bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100/50`;
      default:
        return `${base} bg-slate-550 border-slate-100 text-slate-500`;
    }
  };

  // Helper styles for Version Badges
  const getVersionBadge = (version: string) => {
    const base =
      "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border";
    const v = (version || "V1").toUpperCase();
    switch (v) {
      case "V1":
        return `${base} bg-slate-100 text-slate-700 border-slate-200/50`;
      case "V2":
        return `${base} bg-blue-50 text-blue-700 border-blue-100/50`;
      case "V3":
        return `${base} bg-emerald-50 text-emerald-700 border-emerald-100/50`;
      case "V4":
        return `${base} bg-purple-50 text-purple-700 border-purple-100/50`;
      default:
        return `${base} bg-indigo-50 text-indigo-700 border-indigo-100/50`;
    }
  };

  // Helper styles for Status Badges
  const getStatusBadge = (status: Quotation["status"]) => {
    const base =
      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ";
    switch (status) {
      case "Draft":
        return `${base} bg-slate-50 text-slate-650 border-slate-250/50`;
      case "Pending Approval":
        return `${base} bg-amber-50 text-amber-700 border-amber-200/50`;
      case "Approved":
        return `${base} bg-emerald-50 text-emerald-700 border-emerald-200/50`;
      case "Sent":
        return `${base} bg-blue-50 text-blue-700 border-blue-200/50`;
      case "Cancelled":
        return `${base} bg-red-50/70 text-red-700 border-red-200/50`;
      default:
        return `${base} bg-slate-50 text-slate-600 border-slate-150`;
    }
  };

  // Helper avatar generator
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name: string) => {
    const list = [
      "bg-blue-50 text-blue-700 border-blue-100",
      "bg-teal-50 text-teal-850 border-teal-100",
      "bg-indigo-50 text-indigo-750 border-indigo-100",
      "bg-violet-50 text-violet-750 border-violet-100",
      "bg-amber-50 text-amber-800 border-amber-100",
    ];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return list[sum % list.length];
  };

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-12">
      {/* 1. Page Header */}
      <header className=" top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md px-6 py-4 shadow-sm shrink-0 transition-all duration-200">
        <div className="mx-auto flex max-w-screen flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 xl:flex-row xl:flex-nowrap xl:items-center xl:justify-between"> */}
          <div className="flex w-100 items-start gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100/50 shadow-inner">
              <FileText size={22} className="stroke-[1.75]" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 m-0">
                Quotations
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 m-0 leading-relaxed font-medium">
                Create, manage, and track professional solar energy project
                quotations and proposals for customers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <Link
              href="/quotations/templates"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-650 shadow-sm hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all duration-150 cursor-pointer decoration-transparent text-center"
            >
              <Layers size={13} />
              Templates
            </Link>

            {isSuperAdmin && (
              <>
                <Link
                  href="/quotations/approval"
                  className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-650 shadow-sm hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all duration-150 cursor-pointer decoration-transparent text-center"
                >
                  <UserCheck size={13} />
                  Approval Queue
                  {pendingCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white font-extrabold text-[9px] h-4 w-4 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                      {pendingCount}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => setIsClearModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/50 hover:bg-red-100/80 px-3.5 py-2 text-xs font-semibold text-red-700 shadow-xs active:scale-95 transition-all duration-150 cursor-pointer"
                  title="Clear generated quotation PDF and DOCX files from server storage"
                >
                  <Trash2 size={13} className="text-red-600" />
                  Clear Generated Files
                </button>
              </>
            )}

            <Link
              href="/quotations/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-150 border-none cursor-pointer text-center decoration-transparent"
            >
              <Plus size={14} className="stroke-[2.5]" />
              New Quotation
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-650 shadow-sm hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={isRefreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main content body */}
      <div className="mx-auto max-w-7xl w-full px-6 mt-6 flex flex-col gap-6">
        {/* 2. KPI Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Card 1: Total */}
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-3 group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Total Quotations
              </span>
              <div className="p-2 bg-slate-50 group-hover:bg-sky-50 group-hover:text-[#1d6fa4] rounded-lg text-slate-500 transition-colors duration-200">
                <FileText size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {totalCount}
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100/50">
                Active
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm" />
              <span className="text-[10px] text-slate-450 font-medium">
                All active proposals
              </span>
            </div>
          </div>

          {/* Card 2: Draft */}
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-3 group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Draft
              </span>
              <div className="p-2 bg-slate-50 group-hover:bg-slate-100 group-hover:text-slate-600 rounded-lg text-slate-500 transition-colors duration-200">
                <Edit size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {draftCount}
              </span>
              <span className="text-[9px] font-bold text-slate-650 bg-slate-100 px-1.5 py-0.5 rounded-full border border-slate-200/50">
                Editing
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-slate-400 shadow-sm" />
              <span className="text-[10px] text-slate-450 font-medium">
                Work in progress
              </span>
            </div>
          </div>

          {/* Card 3: Pending */}
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-3 group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Pending Approval
              </span>
              <div className="p-2 bg-amber-50/50 group-hover:bg-amber-100/50 group-hover:text-amber-700 rounded-lg text-amber-600 transition-colors duration-200">
                <AlertCircle size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-amber-700 tracking-tight">
                {pendingCount}
              </span>
              <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200/40">
                In Review
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-sm animate-pulse" />
              <span className="text-[10px] text-slate-450 font-medium">
                Awaiting verification
              </span>
            </div>
          </div>

          {/* Card 4: Approved */}
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-3 group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Approved
              </span>
              <div className="p-2 bg-emerald-50/55 group-hover:bg-emerald-100/60 group-hover:text-emerald-700 rounded-lg text-emerald-600 transition-colors duration-200">
                <FileCheck size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-800 tracking-tight">
                {approvedCount}
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200/40">
                Verified
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-600 shadow-sm" />
              <span className="text-[10px] text-slate-450 font-medium">
                Ready for dispatch
              </span>
            </div>
          </div>

          {/* Card 5: Rejected */}
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-3 group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Rejected
              </span>
              <div className="p-2 bg-red-50 group-hover:bg-red-100 group-hover:text-red-700 rounded-lg text-red-600 transition-colors duration-200">
                <AlertCircle size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-red-800 tracking-tight">
                {
                  quotations.filter(
                    (q) =>
                      q.status === "Rejected" ||
                      (q.status as string) === "Changes Requested",
                  ).length
                }
              </span>
              <span className="text-[9px] font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded-full border border-red-200/40">
                Revision Needed
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-sm" />
              <span className="text-[10px] text-slate-450 font-medium">
                Requires revision
              </span>
            </div>
          </div>
        </section>

        {/* 3. Search & Filters Section */}
        <section className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm flex flex-col gap-4">
          {/* Row 1: Primary Search & Quick Filters */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3.5">
            {/* Search Input */}
            <div className="relative flex-1 min-w-70">
              <Search
                className="absolute left-3.5 top-3 text-slate-400 shrink-0"
                size={15}
              />
              <input
                type="text"
                placeholder="Search by quote no, customer, company, location, creator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#1d6fa4]/15 focus:border-[#1d6fa4] placeholder-slate-400 text-slate-800 transition-all duration-200"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-0.5 rounded-md transition-colors"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Status */}
              <div className="flex items-center gap-1.5 border border-slate-200 px-2.5 py-1.5 rounded-xl bg-slate-50/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ">
                  Status
                </span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer hover:text-slate-900 border-none py-0 pl-1 pr-5"
                >
                  <option value="all">All</option>
                  <option value="Draft">Draft</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Category */}
              <div className="flex items-center gap-1.5 border border-slate-200 px-2.5 py-1.5 rounded-xl bg-slate-50/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ">
                  Category
                </span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer hover:text-slate-900 border-none py-0 pl-1 pr-5 max-w-32.5"
                >
                  <option value="all">All</option>
                  <option value="Solar System">Solar System</option>
                  <option value="Solar Water Heater">Solar Water Heater</option>
                  <option value="Solar Water Pump">Solar Water Pump</option>
                  <option value="Solar Street Light">Solar Street Light</option>
                </select>
              </div>

              {/* Created By */}
              <div className="flex items-center gap-1.5 border border-slate-200 px-2.5 py-1.5 rounded-xl bg-slate-50/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ">
                  Created By
                </span>
                <select
                  value={createdByFilter}
                  onChange={(e) => setCreatedByFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer hover:text-slate-900 border-none py-0 pl-1 pr-5 max-w-30"
                >
                  <option value="all">All</option>
                  {uniqueUsers.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-1.5 border border-slate-200 px-2.5 py-1.5 rounded-xl bg-slate-50/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ">
                  Sort
                </span>
                <select
                  value={sortByFilter}
                  onChange={(e) => setSortByFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer hover:text-slate-900 border-none py-0 pl-1 pr-5"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="amount-desc">Amount: High-Low</option>
                  <option value="amount-asc">Amount: Low-High</option>
                </select>
              </div>

              {/* Advanced Filter Toggle */}
              <button
                type="button"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer shadow-sm hover:bg-slate-50 active:scale-95 ${
                  showAdvancedFilters
                    ? "bg-[#1d6fa4]/5 text-[#1d6fa4] border-[#1d6fa4]/30"
                    : "bg-white text-slate-650 border-slate-200"
                }`}
              >
                <SlidersHorizontal size={13} />
                Advanced
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-250 ${showAdvancedFilters ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Row 2: Advanced Filters (Collapsible with smooth animation) */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-3.5 border-t border-slate-100 transition-all duration-300">
              {/* Customer */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search customer/company"
                    value={customerFilter}
                    onChange={(e) => setCustomerFilter(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] placeholder-slate-400 text-slate-700"
                  />
                  {customerFilter && (
                    <button
                      onClick={() => setCustomerFilter("")}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Quotation Number */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Quotation No
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. QT-2026-001"
                    value={quotationNumberFilter}
                    onChange={(e) => setQuotationNumberFilter(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] placeholder-slate-400 text-slate-700"
                  />
                  {quotationNumberFilter && (
                    <button
                      onClick={() => setQuotationNumberFilter("")}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Version */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Version
                </label>
                <select
                  value={versionFilter}
                  onChange={(e) => setVersionFilter(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] text-slate-700 cursor-pointer font-medium"
                >
                  <option value="all">All Versions</option>
                  <option value="V1">V1</option>
                  <option value="V2">V2</option>
                  <option value="V3">V3</option>
                </select>
              </div>

              {/* Amount Range */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Amount Range (₹)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minAmountFilter}
                    onChange={(e) => setMinAmountFilter(e.target.value)}
                    className="w-1/2 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] text-slate-700"
                  />
                  <span className="text-slate-400 text-[10px] font-bold">
                    to
                  </span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxAmountFilter}
                    onChange={(e) => setMaxAmountFilter(e.target.value)}
                    className="w-1/2 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] text-slate-700"
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Created Date Range
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={startDateFilter}
                    onChange={(e) => setStartDateFilter(e.target.value)}
                    className="w-1/2 px-2 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] text-slate-700 text-[11px]"
                  />
                  <span className="text-slate-400 text-[10px] font-bold">
                    to
                  </span>
                  <input
                    type="date"
                    value={endDateFilter}
                    onChange={(e) => setEndDateFilter(e.target.value)}
                    className="w-1/2 px-2 py-1.5 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/30 focus:bg-white focus:border-[#1d6fa4] text-slate-700 text-[11px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Active Filter Indicators & Reset Option */}
          {(searchQuery ||
            statusFilter !== "all" ||
            categoryFilter !== "all" ||
            createdByFilter !== "all" ||
            sortByFilter !== "newest" ||
            customerFilter ||
            quotationNumberFilter ||
            startDateFilter ||
            endDateFilter ||
            versionFilter !== "all" ||
            minAmountFilter ||
            maxAmountFilter) && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  Active Filters:
                </span>

                {searchQuery && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Search: &quot;{searchQuery}&quot;
                    <button onClick={() => setSearchQuery("")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {statusFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Status: {statusFilter}
                    <button onClick={() => setStatusFilter("all")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {categoryFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Category: {categoryFilter}
                    <button onClick={() => setCategoryFilter("all")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {createdByFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Creator: {createdByFilter}
                    <button onClick={() => setCreatedByFilter("all")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {versionFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Version: {versionFilter}
                    <button onClick={() => setVersionFilter("all")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {customerFilter && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Customer: &quot;{customerFilter}&quot;
                    <button onClick={() => setCustomerFilter("")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {quotationNumberFilter && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Quote #: {quotationNumberFilter}
                    <button onClick={() => setQuotationNumberFilter("")}>
                      <X size={10} />
                    </button>
                  </span>
                )}
                {(startDateFilter || endDateFilter) && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Date Range
                    <button
                      onClick={() => {
                        setStartDateFilter("");
                        setEndDateFilter("");
                      }}
                    >
                      <X size={10} />
                    </button>
                  </span>
                )}
                {(minAmountFilter || maxAmountFilter) && (
                  <span className="inline-flex items-center gap-1 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 text-[#1d6fa4] px-2 py-0.5 rounded-md text-[10px] font-semibold">
                    Amount Range
                    <button
                      onClick={() => {
                        setMinAmountFilter("");
                        setMaxAmountFilter("");
                      }}
                    >
                      <X size={10} />
                    </button>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-bold text-red-500 hover:text-red-700 border-none bg-transparent cursor-pointer py-1 px-2.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </section>

        {/* 4. Quotation Table Section */}
        {currentItems.length === 0 ? (
          /* 5. Premium Empty State */
          <section className="bg-white border border-slate-200 rounded-xl py-16 px-6 shadow-sm flex flex-col items-center justify-center text-center">
            <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 border border-slate-150">
              <div className="absolute inset-0 bg-[#1d6fa4]/5 rounded-full scale-110 animate-pulse" />
              <FileText
                size={38}
                className="text-[#1d6fa4] stroke-[1.25] relative z-10"
              />
            </div>

            <h3 className="text-lg font-bold text-slate-800 tracking-tight m-0">
              No quotations created yet
            </h3>

            <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto m-0 leading-relaxed font-medium">
              {searchQuery ||
              statusFilter !== "all" ||
              categoryFilter !== "all" ||
              showAdvancedFilters
                ? "We couldn't find any quotations matching your active filter criteria. Try broadening your filters or click clear below."
                : "Create customer proposals for your solar projects, submit them for administrative review, generate PDF copies, and dispatch them."}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
              {searchQuery ||
              statusFilter !== "all" ||
              categoryFilter !== "all" ||
              showAdvancedFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold border border-slate-200 text-[#555] bg-white hover:bg-slate-50 rounded-xl transition duration-150 cursor-pointer shadow-sm shadow-black/5"
                >
                  Reset Active Filters
                </button>
              ) : (
                <>
                  <Link
                    href="/quotations/new"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-[#1d6fa4] hover:bg-[#15537c] rounded-xl transition-all duration-150 shadow-md hover:shadow-lg active:scale-95 text-center decoration-transparent"
                  >
                    <Plus size={14} className="stroke-[2.5]" />
                    Create First Quotation
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      toast.info("Quote Templates", {
                        description: "Opening system templates list...",
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold border border-slate-200 text-[#555] bg-white hover:bg-slate-50 hover:text-slate-900 rounded-xl transition duration-150 cursor-pointer shadow-sm active:scale-95"
                  >
                    <Layers size={13} />
                    View Templates
                  </button>
                </>
              )}
            </div>
          </section>
        ) : (
          /* Data Listing Container with Table wrapper */
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse table-auto">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-400 ">
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Quotation No
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Customer
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Category & Specs
                    </th>
                    {/* <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Variant
                    </th> */}
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold  text-center">
                      Version
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold  text-right">
                      Amount (₹)
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Created By
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Last Updated
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold ">
                      Status
                    </th>
                    <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-extrabold  text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {currentItems.map((q) => {
                    const avatarStyle = getAvatarColor(q.createdBy);
                    const isDropdownOpen = activeDropdownId === q.id;

                    return (
                      <tr
                        key={q.id}
                        className={`hover:bg-slate-50/40 transition-colors duration-150 align-middle ${
                          isDropdownOpen ? "relative z-30 bg-slate-50/80" : ""
                        }`}
                      >
                        {/* Quotation No */}
                        <td className="py-3.5 px-5 font-bold text-xs text-slate-900 whitespace-nowrap">
                          <Link
                            href={`/quotations/${q.id}`}
                            className="text-[#1d6fa4] hover:text-[#15537c] hover:underline decoration-transparent"
                            onClick={(e) => {
                              e.stopPropagation();
                              toast.info(
                                "Viewing details for: " + q.quotationNumber,
                              );
                            }}
                          >
                            {q.quotationNumber}
                          </Link>
                        </td>

                        {/* Customer */}
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-slate-900 text-[13px] tracking-tight leading-tight">
                              {q.customerName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold tracking-wide">
                              {q.customerCompany || "Individual Client"} •{" "}
                              {q.city}
                            </span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold leading-none border ${
                              q.customerType === "Commercial"
                                ? "bg-purple-50 border-purple-200 text-purple-800"
                                : "bg-sky-50 border-sky-200 text-sky-800"
                            }`}
                          >
                            {q.customerType || "Residential"}
                          </span>
                          <span className={getCategoryBadge(q.category)}>
                            {q.category}
                          </span>
                          {q.category === "Solar System" && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-violet-50 border border-violet-100 text-violet-750 text-[10px] font-extrabold leading-none">
                              {q.variant}
                            </span>
                          )}
                        </td>

                        {/* Variant */}
                        {/* <td className="py-3.5 px-5 whitespace-nowrap">
                          {q.category === "Solar System" &&
                          q.variant &&
                          (q.variant as string) !== "—" &&
                          q.variant !== "N/A" ? (
                            <span className={getVariantBadge(q.variant)}>
                              {q.variant}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-semibold text-xs">
                              -
                            </span>
                          )}
                        </td> */}

                        {/* Version */}
                        <td className="py-3.5 px-5 text-center whitespace-nowrap">
                          <span className={getVersionBadge(q.version || "V1")}>
                            {q.version
                              ? q.version.startsWith("V") ||
                                q.version.startsWith("v")
                                ? q.version.toUpperCase()
                                : `V${q.version}`
                              : "V1"}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-5 text-right font-bold text-slate-800 text-[13px] whitespace-nowrap">
                          {formatRupees(q.totalAmount)}
                        </td>

                        {/* Created By */}
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-[9px] border shadow-inner ${avatarStyle} shrink-0`}
                            >
                              {getInitials(q.createdBy)}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-800 text-[12px] leading-tight">
                                {q.createdBy}
                              </span>
                              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wide leading-none">
                                {q.createdRole}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Last Updated */}
                        <td className="py-3.5 px-5 text-slate-500 font-medium whitespace-nowrap">
                          {(() => {
                            const formatted = formatLastUpdated(
                              q.lastUpdated || q.updatedAt || q.createdAt,
                            );
                            if (!formatted) {
                              return (
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-[11px] font-semibold text-slate-650">
                                    —
                                  </span>
                                </div>
                              );
                            }
                            return (
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[11px] font-semibold text-slate-650">
                                  {formatted.dateStr}
                                </span>
                                <span className="text-[9px] text-slate-400 font-medium uppercase">
                                  Updated {formatted.timeStr}
                                </span>
                              </div>
                            );
                          })()}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span className={getStatusBadge(q.status)}>
                            {q.status}
                          </span>
                        </td>

                        {/* Actions Custom Dropdown */}
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <QuotationActionMenu
                            quotation={q}
                            isOpen={isDropdownOpen}
                            onToggle={() =>
                              setActiveDropdownId(isDropdownOpen ? null : q.id)
                            }
                            onClose={() => setActiveDropdownId(null)}
                            onViewDetails={() =>
                              router.push(`/quotations/${q.id}`)
                            }
                            onEditAndApprove={() =>
                              router.push(
                                `/quotations/new?editAndApprove=${q.id}`,
                              )
                            }
                            onDownloadPdf={() => handleGeneratePdf(q)}
                            onDelete={() => setDeleteTarget(q)}
                            isGeneratingPdf={generatingPdfId === q.id}
                            isSuperAdmin={isSuperAdmin}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="bg-slate-50 border-t border-slate-200 rounded-b-xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 ">
              <span className="text-xs text-slate-500 font-semibold">
                Showing{" "}
                <span className="font-extrabold text-slate-800">
                  {totalFilteredCount === 0 ? 0 : startIndex + 1}
                </span>{" "}
                to{" "}
                <span className="font-extrabold text-slate-800">
                  {endIndex}
                </span>{" "}
                of{" "}
                <span className="font-extrabold text-slate-800">
                  {totalFilteredCount}
                </span>{" "}
                matching entries
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-1.5 border border-slate-200 hover:bg-white text-slate-650 font-bold hover:text-slate-900 rounded-xl text-xs bg-[#f8fafc] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent shadow-sm transition active:scale-95"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCurrentPage(p)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer active:scale-95 ${
                        currentPage === p
                          ? "bg-[#1d6fa4] border-[#1d6fa4] text-white shadow-sm"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-slate-650"
                      }`}
                    >
                      {p}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="px-3.5 py-1.5 border border-slate-200 hover:bg-white text-slate-650 font-bold hover:text-slate-900 rounded-xl text-xs bg-[#f8fafc] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent shadow-sm transition active:scale-95"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150 text-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 m-0">
                  Delete Quotation?
                </h3>
                <p className="text-[11px] text-slate-500 font-medium m-0 mt-0.5">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-1.5 text-slate-700 font-medium">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold text-[11px]">
                  Quotation:
                </span>
                <span className="font-bold text-slate-900">
                  {deleteTarget.quotationNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold text-[11px]">
                  Customer:
                </span>
                <span className="font-semibold text-slate-800">
                  {deleteTarget.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold text-[11px]">
                  Status:
                </span>
                <span className="font-bold text-slate-800">
                  {deleteTarget.status}
                </span>
              </div>
            </div>

            {deleteTarget.status === "Approved" && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5">
                <AlertCircle size={14} className="text-amber-600 shrink-0" />
                <span>
                  Approved quotations are only able to delete by super admins &
                  managers for compliance.
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!isSuperAdmin}
                onClick={() => {
                  handleDelete(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-xs transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Clear Generated Files Confirmation Modal */}
      <ClearGeneratedFilesModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
      />
      {/* Quotation PDF Full-Screen Download Loader */}
      <QuotationDownloadOverlay />
    </div>
  );
}

// ─── Portal-based Action Menu Component ───────────────────────────────────────

interface QuotationActionMenuProps {
  quotation: Quotation;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onViewDetails: () => void;
  onEditAndApprove?: () => void;
  onDownloadPdf: () => void;
  onDelete: () => void;
  isGeneratingPdf: boolean;
  isSuperAdmin?: boolean;
}

function QuotationActionMenu({
  quotation,
  isOpen,
  onToggle,
  onClose,
  onViewDetails,
  onEditAndApprove,
  onDownloadPdf,
  onDelete,
  isGeneratingPdf,
  isSuperAdmin = false,
}: QuotationActionMenuProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  const canDownload = isSuperAdmin || quotation.status === "Approved";
  const canEditAndApprove =
    isSuperAdmin && quotation.status === "Pending Approval";

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 176; // w-44 = 176px
    const menuHeight = canEditAndApprove ? 180 : 140; // approx height of items
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < menuHeight && rect.top > menuHeight;

    const top = placeAbove ? rect.top - menuHeight - 4 : rect.bottom + 4;
    const left = rect.right - menuWidth;

    setCoords({
      top: Math.max(8, top),
      left: Math.max(8, left),
    });
  }, [canEditAndApprove]);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node) &&
        menuRef.current &&
        !menuRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, updatePosition, onClose]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer border-none bg-transparent ${
          isOpen ? "bg-slate-100 text-slate-700" : ""
        }`}
        title="More actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen &&
        coords &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              zIndex: 9999,
            }}
            className="w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 text-left divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-100"
          >
            {/* 1. View Details */}
            <div className="py-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewDetails();
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <Eye size={13.5} className="text-[#1d6fa4]" />
                View Details
              </button>
            </div>

            {/* Edit & Approve (Super Admin / Manager on Pending) */}
            {canEditAndApprove && onEditAndApprove && (
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditAndApprove();
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50/70 transition-colors border-none bg-transparent cursor-pointer"
                >
                  <UserCheck size={13.5} className="text-amber-600" />
                  Edit &amp; Approve
                </button>
              </div>
            )}

            {/* 2. Generate PDF */}
            <div className="py-1">
              <button
                type="button"
                disabled={isGeneratingPdf || !canDownload}
                onClick={() => {
                  if (!canDownload) return;
                  onClose();
                  onDownloadPdf();
                }}
                title={
                  !canDownload
                    ? "Quotation must be approved before PDF can be downloaded."
                    : undefined
                }
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isGeneratingPdf ? (
                  <RefreshCw
                    size={13.5}
                    className="animate-spin text-[#1d6fa4]"
                  />
                ) : (
                  <Download size={13.5} className="text-slate-500" />
                )}
                {isGeneratingPdf
                  ? "Downloading..."
                  : !canDownload
                    ? "Download (Approval Req)"
                    : "Download PDF"}
              </button>
            </div>

            {/* 3. Delete */}
            <div className="py-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete();
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50/50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <Trash2 size={13.5} className="text-red-500" />
                Delete
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
