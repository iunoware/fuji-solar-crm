"use client";

import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Edit,
  MessageSquare,
  History,
  Download,
  Trash2,
  AlertCircle,
  FileCheck,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { downloadQuotationPdf } from "@/lib/quotation-download";

interface User {
  id: string;
  name: string;
}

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
  quotationNumber?: string;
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
  status:
    | "Draft"
    | "Pending Approval"
    | "Approved"
    | "Changes Requested"
    | "Sent";
  comments: QuotationComment[];
  history: QuotationHistory[];
}

// const INITIAL_QUOTATIONS: Quotation[] = [
//   {
//     id: "Q-2026-001",
//     customerName: "Aditi Sharma",
//     mobileNumber: "9876543210",
//     address: "12, Gandhi Street, T. Nagar",
//     city: "Chennai",
//     ebNumber: "EB-CH-9988",
//     gstNumber: "",
//     quotationDate: "2026-07-10",
//     projectType: "Residential",
//     subsidyScheme: "PM Surya Ghar Yojana",
//     systemSizeKw: 5.0,
//     panelBrand: "Waaree",
//     panelWattage: 540,
//     panelQuantity: 10,
//     inverterBrand: "Growatt",
//     inverterModel: "MIN 5000TL-X",
//     structureType: "Roof Mount (Standard Aluminium)",
//     batteryIncluded: false,
//     ratePerKw: 55000,
//     discount: 10000,
//     gst: 13.8,
//     totalAmount: 301570,
//     paymentTerms: "40% Advance, 50% Delivery, 10% Installation",
//     validity: "15 Days",
//     annualGeneration: 7200,
//     monthlySavings: 4500,
//     paybackPeriod: 5.5,
//     plantLife: 25,
//     notes: "Requires net metering coordination with TANGEDCO.",
//     internalRemarks:
//       "Customer requested quick execution before subsidy revisions.",
//     template: "Residential Template",
//     createdBy: "Chennai Rep",
//     createdRole: "City Admin",
//     createdDate: "2026-07-10",
//     status: "Pending Approval",
//     comments: [
//       {
//         id: "c-1",
//         userName: "Chennai Rep",
//         role: "City Admin",
//         time: "Jul 10, 2026 02:30 PM",
//         comment: "Please review the commercial discount layout.",
//       },
//     ],
//     history: [
//       { id: "h-1", action: "Quotation Created", time: "Jul 10, 2026 02:15 PM" },
//       {
//         id: "h-2",
//         action: "Submitted for Approval",
//         time: "Jul 10, 2026 02:30 PM",
//       },
//     ],
//   },
//   {
//     id: "Q-2026-002",
//     customerName: "Sun Clean Industries",
//     mobileNumber: "9988776655",
//     address: "Plot 42, Madurai SIPCOT Industrial Estate",
//     city: "Madurai",
//     ebNumber: "EB-MDU-7744",
//     gstNumber: "33AABCS1234F1Z0",
//     quotationDate: "2026-07-08",
//     projectType: "Industrial",
//     subsidyScheme: "None",
//     systemSizeKw: 50.0,
//     panelBrand: "Adani Solar",
//     panelWattage: 550,
//     panelQuantity: 91,
//     inverterBrand: "Solis",
//     inverterModel: "S5-GC50K",
//     structureType: "Elevated Structure (HDG Steel)",
//     batteryIncluded: false,
//     ratePerKw: 42000,
//     discount: 50000,
//     gst: 13.8,
//     totalAmount: 2332900,
//     paymentTerms: "50% Advance, 40% Delivery, 10% Commissioning",
//     validity: "30 Days",
//     annualGeneration: 75000,
//     monthlySavings: 48000,
//     paybackPeriod: 4.2,
//     plantLife: 25,
//     notes: "Requires standard structural load stability certificate.",
//     internalRemarks: "High priority commercial client. Negotiated heavily.",
//     template: "Industrial Template",
//     createdBy: "Madurai Rep",
//     createdRole: "City Admin",
//     createdDate: "2026-07-08",
//     status: "Approved",
//     comments: [
//       {
//         id: "c-1",
//         userName: "Madurai Rep",
//         role: "City Admin",
//         time: "Jul 08, 2026 11:00 AM",
//         comment: "Structure design load is certified by engineer.",
//       },
//       {
//         id: "c-2",
//         userName: "Super Admin",
//         role: "Super Admin",
//         time: "Jul 08, 2026 04:00 PM",
//         comment: "Discount approved. Good project value.",
//       },
//     ],
//     history: [
//       { id: "h-1", action: "Quotation Created", time: "Jul 08, 2026 10:45 AM" },
//       {
//         id: "h-2",
//         action: "Submitted for Approval",
//         time: "Jul 08, 2026 11:00 AM",
//       },
//       { id: "h-3", action: "Approved", time: "Jul 08, 2026 04:00 PM" },
//     ],
//   },
//   {
//     id: "Q-2026-003",
//     customerName: "Vijay Kumar",
//     mobileNumber: "9123456789",
//     address: "45, Luz Church Road, Mylapore",
//     city: "Chennai",
//     ebNumber: "EB-CH-1122",
//     gstNumber: "",
//     quotationDate: "2026-07-12",
//     projectType: "Residential",
//     subsidyScheme: "PM Surya Ghar Yojana",
//     systemSizeKw: 3.0,
//     panelBrand: "Waaree",
//     panelWattage: 540,
//     panelQuantity: 6,
//     inverterBrand: "Growatt",
//     inverterModel: "MIN 3000TL-X",
//     structureType: "Roof Mount (Standard Aluminium)",
//     batteryIncluded: false,
//     ratePerKw: 58000,
//     discount: 5000,
//     gst: 13.8,
//     totalAmount: 192322,
//     paymentTerms: "40% Advance, 60% Delivery",
//     validity: "7 Days",
//     annualGeneration: 4320,
//     monthlySavings: 2700,
//     paybackPeriod: 5.9,
//     plantLife: 25,
//     notes: "Basic system configuration.",
//     internalRemarks: "Draft created for initial talk.",
//     template: "Residential Template",
//     createdBy: "Chennai Rep",
//     createdRole: "City Admin",
//     createdDate: "2026-07-12",
//     status: "Draft",
//     comments: [],
//     history: [
//       { id: "h-1", action: "Quotation Created", time: "Jul 12, 2026 05:00 PM" },
//     ],
//   },
//   {
//     id: "Q-2026-004",
//     customerName: "Hotel Grand Residency",
//     mobileNumber: "9444332211",
//     address: "100 Feet Road, Vadapalani",
//     city: "Chennai",
//     ebNumber: "EB-CH-5544",
//     gstNumber: "33AABCH5544R1ZA",
//     quotationDate: "2026-07-05",
//     projectType: "Commercial",
//     subsidyScheme: "None",
//     systemSizeKw: 25.0,
//     panelBrand: "Adani Solar",
//     panelWattage: 550,
//     panelQuantity: 46,
//     inverterBrand: "Solis",
//     inverterModel: "S5-GR3P25K",
//     structureType: "Roof Mount (Standard Aluminium)",
//     batteryIncluded: false,
//     ratePerKw: 45000,
//     discount: 30000,
//     gst: 13.8,
//     totalAmount: 1246110,
//     paymentTerms: "30% Advance, 60% Delivery, 10% Installation",
//     validity: "20 Days",
//     annualGeneration: 36000,
//     monthlySavings: 24000,
//     paybackPeriod: 4.8,
//     plantLife: 25,
//     notes: "Requires net-metering support and structural load checks.",
//     internalRemarks: "Corporate account with reference.",
//     template: "Commercial Template",
//     createdBy: "Chennai Rep",
//     createdRole: "City Admin",
//     createdDate: "2026-07-05",
//     status: "Sent",
//     comments: [],
//     history: [
//       { id: "h-1", action: "Quotation Created", time: "Jul 05, 2026 10:00 AM" },
//       {
//         id: "h-2",
//         action: "Submitted for Approval",
//         time: "Jul 05, 2026 10:15 AM",
//       },
//       { id: "h-3", action: "Approved", time: "Jul 05, 2026 03:00 PM" },
//       {
//         id: "h-4",
//         action: "Quotation Sent to Client",
//         time: "Jul 05, 2026 04:30 PM",
//       },
//     ],
//   },
//   {
//     id: "Q-2026-005",
//     customerName: "Rajesh Patel",
//     mobileNumber: "9555667788",
//     address: "24, Kalavasal Main Road",
//     city: "Madurai",
//     ebNumber: "EB-MDU-1188",
//     gstNumber: "",
//     quotationDate: "2026-07-06",
//     projectType: "Residential",
//     subsidyScheme: "PM Surya Ghar Yojana",
//     systemSizeKw: 10.0,
//     panelBrand: "Waaree",
//     panelWattage: 540,
//     panelQuantity: 19,
//     inverterBrand: "Growatt",
//     inverterModel: "MIN 10000TL-X",
//     structureType: "Roof Mount (Standard Aluminium)",
//     batteryIncluded: true,
//     ratePerKw: 62000,
//     discount: 20000,
//     gst: 13.8,
//     totalAmount: 682800,
//     paymentTerms: "40% Advance, 50% Delivery, 10% Installation",
//     validity: "15 Days",
//     annualGeneration: 14400,
//     monthlySavings: 9000,
//     paybackPeriod: 6.2,
//     plantLife: 25,
//     notes: "Requires additional battery backup storage setup.",
//     internalRemarks: "Customer requested changes on batteries.",
//     template: "Subsidy Template",
//     createdBy: "Madurai Rep",
//     createdRole: "City Admin",
//     createdDate: "2026-07-06",
//     status: "Changes Requested",
//     comments: [
//       {
//         id: "c-1",
//         userName: "Super Admin",
//         role: "Super Admin",
//         time: "Jul 07, 2026 11:30 AM",
//         comment:
//           "Please revise discount to max ₹15k, battery storage costs are high.",
//       },
//     ],
//     history: [
//       { id: "h-1", action: "Quotation Created", time: "Jul 06, 2026 09:30 AM" },
//       {
//         id: "h-2",
//         action: "Submitted for Approval",
//         time: "Jul 06, 2026 10:00 AM",
//       },
//       { id: "h-3", action: "Changes Requested", time: "Jul 07, 2026 11:30 AM" },
//     ],
//   },
// ];

export default function QuotationsPage() {
  // const router = useRouter();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [createdByFilter, setCreatedByFilter] = useState("");
  const [sortByFilter, setSortByFilter] = useState("newest");
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<User[] | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [kpiTotals, setKpiTotals] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    sent: 0,
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const u = await res.json();
          setCurrentUser(u);
        }
      } catch (e) {
        console.error("Error loading user profile", e);
      }
    };
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (res.ok) {
          const data = await res.json();
          setUsers(data || []);
        }
      } catch (e) {
        console.error("Error loading users list", e);
      }
    };
    fetchUser();
    fetchUsers();
  }, []);

  const fetchQuotations = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (startDateFilter) params.set("startDate", startDateFilter);
      if (endDateFilter) params.set("endDate", endDateFilter);
      if (createdByFilter) params.set("createdBy", createdByFilter);
      if (sortByFilter) params.set("sortBy", sortByFilter);
      params.set("page", String(currentPage));
      params.set("limit", "10");

      const res = await fetch(`/api/quotations?${params.toString()}`);
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = await res.json();
      setQuotations(data.items || []);
      setTotalCount(data.total || 0);
      setTotalPages(Math.ceil((data.total || 0) / 10) || 1);
      setKpiTotals({
        total: data.total || 0,
        pending: data.pendingCount || 0,
        approved: data.approvedCount || 0,
        sent: data.sentCount || 0,
      });
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to load quotations.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    statusFilter,
    startDateFilter,
    endDateFilter,
    createdByFilter,
    sortByFilter,
  ]);

  useEffect(() => {
    fetchQuotations();
  }, [
    currentPage,
    searchQuery,
    statusFilter,
    startDateFilter,
    endDateFilter,
    createdByFilter,
    sortByFilter,
  ]);

  const handleRefresh = () => {
    fetchQuotations();
    toast.success("Quotations reloaded.");
  };

  const handleDelete = async (id: string) => {
    if (confirm(`Are you sure you want to delete this quotation?`)) {
      try {
        const res = await fetch(`/api/quotations/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          throw new Error(await res.text());
        }
        toast.error("Quotation deleted successfully.");
        fetchQuotations();
      } catch (error: any) {
        console.error(error);
        toast.error("Failed to delete quotation.");
      }
    }
  };

  const handleDownload = async (q: Quotation) => {
    if (downloadingId) return;
    setDownloadingId(q.id);
    const success = await downloadQuotationPdf(
      q.id,
      q.quotationNumber || q.id,
      q.customerName,
    );
    if (success) {
      toast.success("Quotation downloaded successfully.");
      fetchQuotations();
    }
    setDownloadingId(null);
  };

  const filteredQuotations = quotations;

  const getStatusBadgeStyle = (status: Quotation["status"]) => {
    const base =
      "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold select-none uppercase tracking-wider border border-transparent";
    switch (status) {
      case "Draft":
        return `${base} bg-gray-100 text-gray-600`;
      case "Pending Approval":
        return `${base} bg-amber-50 text-amber-700`;
      case "Approved":
        return `${base} bg-emerald-50 text-emerald-800`;
      case "Changes Requested":
        return `${base} bg-red-50 text-red-700`;
      case "Sent":
        return `${base} bg-blue-50 text-blue-700`;
      default:
        return `${base} bg-gray-50 text-gray-600`;
    }
  };

  // Colors for Avatars
  const getAvatarColors = (name: string) => {
    const list = [
      { bg: "bg-blue-50/70 text-blue-700 border-blue-100" },
      { bg: "bg-emerald-50/70 text-emerald-800 border-emerald-100" },
      { bg: "bg-indigo-50/70 text-indigo-700 border-indigo-100" },
      { bg: "bg-purple-50/70 text-purple-700 border-purple-100" },
      { bg: "bg-amber-50/70 text-amber-800 border-amber-100" },
    ];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return list[sum % list.length];
  };

  const getInitials = (name: string) => {
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0]?.substring(0, 2).toUpperCase() || "U";
  };

  return (
    <div className="forced-light bg-[#f9fafb] text-gray-900 min-h-screen w-full flex flex-col font-sans select-none pb-16">
      {/* Premium Header Panel */}
      <header className="border-b border-gray-250/20 bg-white px-6 py-6 shadow-[0_1px_2px_rgba(0,0,0,0.01)] shrink-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-100 bg-[#1d6fa4]/5 text-[#1d6fa4]">
              <FileText size={20} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 m-0">
                Quotations
              </h1>
              <p className="mt-1 text-xs text-gray-450 m-0 leading-relaxed font-medium">
                Design custom solar project proposals, request approvals, and
                manage templates.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-650 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-gray-50 transition cursor-pointer"
            >
              <RefreshCw
                size={13}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/quotations/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition border-none cursor-pointer text-center decoration-transparent"
            >
              <Plus size={14} />
              New Quotation
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container Area with Spacious Whitespace */}
      <div className="mx-auto max-w-7xl w-full px-6 mt-8 flex flex-col gap-8">
        {/* KPI Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1 */}
          <div className="bg-white border border-gray-200/50 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Total Quotations
              </span>
              <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                <FileText size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-gray-900 tracking-tight">
                {kpiTotals.total}
              </span>
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Active
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">
              All database quotations
            </span>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-gray-200/50 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Pending Approval
              </span>
              <div className="p-2 bg-amber-50/50 rounded-lg text-amber-600">
                <AlertCircle size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-amber-800 tracking-tight">
                {kpiTotals.pending}
              </span>
              <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                Review Required
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">
              Awaiting admin review
            </span>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-gray-200/50 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Approved
              </span>
              <div className="p-2 bg-emerald-50/50 rounded-lg text-emerald-600">
                <FileCheck size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-800 tracking-tight">
                {kpiTotals.approved}
              </span>
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Ready to Send
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">
              Ready to dispatch
            </span>
          </div>

          {/* Card 4 */}
          <div className="bg-white border border-gray-200/50 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Sent
              </span>
              <div className="p-2 bg-blue-50/60 rounded-lg text-blue-700">
                <Send size={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-blue-800 tracking-tight">
                {kpiTotals.sent}
              </span>
              <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                Dispatched
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">
              Shared with customers
            </span>
          </div>
        </div>

        {/* Compact Single Floating Filter Bar */}
        <div className="bg-white border border-gray-200/50 rounded-xl px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-[40%] shrink-0">
              <Search
                className="absolute left-3 top-2.5 text-gray-400 shrink-0"
                size={14}
              />
              <input
                type="text"
                placeholder="Search by quotation no, customer, phone, creator, project..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/50 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] placeholder-gray-400 text-gray-800 transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider select-none">
                  Status
                </span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2 py-1.5 border border-gray-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-gray-700 cursor-pointer font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Changes Requested">Changes Requested</option>
                  <option value="Sent">Sent</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider select-none">
                  Created By
                </span>
                <select
                  value={createdByFilter}
                  onChange={(e) => setCreatedByFilter(e.target.value)}
                  className="px-2 py-1.5 border border-gray-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-gray-700 cursor-pointer font-medium max-w-[130px]"
                >
                  <option value="">All Users</option>
                  {users?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider select-none">
                  Sort
                </span>
                <select
                  value={sortByFilter}
                  onChange={(e) => setSortByFilter(e.target.value)}
                  className="px-2 py-1.5 border border-gray-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-gray-700 cursor-pointer font-medium"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-t border-gray-100 pt-3 gap-3">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider select-none">
                  From
                </span>
                <input
                  type="date"
                  value={startDateFilter}
                  onChange={(e) => setStartDateFilter(e.target.value)}
                  className="px-2 py-1 border border-gray-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-gray-700 cursor-pointer font-medium"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider select-none">
                  To
                </span>
                <input
                  type="date"
                  value={endDateFilter}
                  onChange={(e) => setEndDateFilter(e.target.value)}
                  className="px-2 py-1 border border-gray-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-gray-700 cursor-pointer font-medium"
                />
              </div>
            </div>

            {(searchQuery ||
              statusFilter !== "all" ||
              startDateFilter ||
              endDateFilter ||
              createdByFilter ||
              sortByFilter !== "newest") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setStartDateFilter("");
                  setEndDateFilter("");
                  setCreatedByFilter("");
                  setSortByFilter("newest");
                }}
                className="text-[10px] font-bold text-red-500 hover:text-red-700 border-none bg-transparent cursor-pointer p-1"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Clean Modern Data Table Card */}
        <div className="bg-white border border-gray-200/50 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/70 border-b border-gray-100">
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Quotation No
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Customer
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none text-center">
                    System Size
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Template
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Created By
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Created Date
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Status
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 text-center text-xs text-gray-400 select-none"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw
                          size={14}
                          className="animate-spin text-[#1d6fa4]"
                        />
                        <span>Loading quotations...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredQuotations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-16 text-center text-xs text-gray-400 select-none"
                    >
                      <div className="max-w-md mx-auto flex flex-col items-center gap-2 py-4">
                        <FileText size={32} className="text-gray-300" />
                        <span className="font-bold text-gray-800 text-sm mt-2">
                          No Quotations Found
                        </span>
                        <p className="text-xs text-gray-400 m-0 leading-relaxed px-4 text-center">
                          There are no quotations matching your current filters
                          or search query.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredQuotations.map((q) => {
                    const avatarColor = getAvatarColors(q.createdBy);
                    return (
                      <tr
                        key={q.id}
                        className="hover:bg-slate-50/50 transition-colors duration-150"
                      >
                        <td className="py-4 px-5 font-bold text-xs text-gray-900">
                          <Link
                            href={`/quotations/${q.id}`}
                            className="text-[#1d6fa4] hover:text-[#15537c] hover:underline decoration-transparent"
                          >
                            {q.quotationNumber || q.id}
                          </Link>
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex flex-col gap-0.5 min-w-[150px]">
                            <span className="font-semibold text-gray-900 text-[13px] tracking-tight">
                              {q.customerName}
                            </span>
                            <span className="text-[11px] text-gray-400 font-medium">
                              {q.city} • {q.mobileNumber}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-center text-xs font-bold text-gray-700">
                          {q.systemSizeKw} KW
                        </td>
                        <td className="py-4 px-5 text-xs text-gray-500 font-medium">
                          {q.template}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2.5 min-w-[125px]">
                            <div
                              className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-[9px] border ${avatarColor.bg} shrink-0`}
                            >
                              {getInitials(q.createdBy)}
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-semibold text-gray-950 text-[12.5px] leading-tight">
                                {q.createdBy}
                              </span>
                              <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wide leading-none">
                                {q.createdRole}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-xs text-gray-500 font-medium">
                          {new Date(q.quotationDate).toLocaleDateString(
                            "en-US",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </td>
                        <td className="py-4 px-5">
                          <span className={getStatusBadgeStyle(q.status)}>
                            {q.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* View Button */}
                            <Link
                              href={`/quotations/${q.id}`}
                              title="View details"
                              className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer inline-flex"
                            >
                              <Eye size={13.5} />
                            </Link>

                            {/* Edit Button */}
                            {q.status !== "Approved" &&
                            (q.status !== "Pending Approval" ||
                              currentUser?.role === "SUPER_ADMIN") ? (
                              <Link
                                href={`/quotations/new?edit=${q.id}`}
                                title="Edit proposal"
                                className="p-1.5 text-gray-400 hover:text-blue-700 hover:bg-blue-50/50 rounded-lg transition-colors cursor-pointer inline-flex"
                              >
                                <Edit size={13.5} />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                disabled
                                title="Locked for editing"
                                className="p-1.5 text-gray-250 border-none bg-transparent cursor-not-allowed inline-flex"
                              >
                                <Edit size={13.5} />
                              </button>
                            )}

                            {/* Comments Shortcut */}
                            <Link
                              href={`/quotations/${q.id}#comments`}
                              title={`Comments (${q.comments.length})`}
                              className="p-1.5 text-gray-400 hover:text-indigo-750 hover:bg-indigo-50/50 rounded-lg transition-colors cursor-pointer inline-flex relative"
                            >
                              <MessageSquare size={13.5} />
                              {q.comments.length > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white font-extrabold text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center border-2 border-white select-none">
                                  {q.comments.length}
                                </span>
                              )}
                            </Link>

                            {/* Approval Timeline Shortcut */}
                            <Link
                              href={`/quotations/${q.id}#history`}
                              title="Approval timeline"
                              className="p-1.5 text-gray-400 hover:text-amber-700 hover:bg-amber-50/50 rounded-lg transition-colors cursor-pointer inline-flex"
                            >
                              <History size={13.5} />
                            </Link>

                            {/* PDF Download Button */}
                            {currentUser?.role === "SUPER_ADMIN" ||
                            q.status === "Approved" ||
                            q.createdRole === "Super Admin" ? (
                              <button
                                type="button"
                                disabled={!!downloadingId}
                                onClick={() => handleDownload(q)}
                                title="Download PDF"
                                className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-emerald-50/50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {downloadingId === q.id ? (
                                  <RefreshCw
                                    size={13.5}
                                    className="animate-spin text-[#1d6fa4]"
                                  />
                                ) : (
                                  <Download size={13.5} />
                                )}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                title="PDF download is only available for approved quotations"
                                className="p-1.5 text-gray-250 border-none bg-transparent cursor-not-allowed inline-flex"
                              >
                                <Download size={13.5} />
                              </button>
                            )}

                            {/* Delete Button */}
                            {q.status !== "Approved" ? (
                              <button
                                type="button"
                                onClick={() => handleDelete(q.id)}
                                title="Delete proposal"
                                className="p-1.5 text-gray-400 hover:text-red-750 hover:bg-red-50/50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex"
                              >
                                <Trash2 size={13.5} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                title="Approved quotations cannot be deleted"
                                className="p-1.5 text-gray-250 border-none bg-transparent cursor-not-allowed inline-flex"
                              >
                                <Trash2 size={13.5} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination bar */}
        {totalCount > 0 && (
          <div className="bg-white border border-gray-200/50 rounded-xl px-4 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-gray-500 font-medium">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {Math.min(totalCount, (currentPage - 1) * 10 + 1)}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-gray-800">
                {Math.min(totalCount, currentPage * 10)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800">{totalCount}</span>{" "}
              entries
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-semibold text-gray-650 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white bg-white transition"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                    currentPage === p
                      ? "bg-[#1d6fa4] border-[#1d6fa4] text-white"
                      : "border-gray-200 hover:bg-gray-50 text-gray-650 bg-white"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-3 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-semibold text-gray-650 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white bg-white transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
