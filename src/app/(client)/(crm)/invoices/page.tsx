"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  User,
  X,
  Plus,
  Download,
  FileCode,
  Activity,
  ChevronDown
} from "lucide-react";

interface CustomerData {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city?: {
    id: string;
    name: string;
  } | null;
}

interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  status: string;
  customer: CustomerData;
  installations?: Array<{
    id: string;
    status: string;
  }>;
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    amount: number;
    status: string;
    pdfUrl?: string | null;
    createdAt: string;
  }>;
}

interface InvoiceRecord {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  customerCity: string;
  systemKw: number;
  invoiceNumber: string;
  invoiceDate: string;
  amount: number;
  status: "Not Generated" | "Generated" | "Uploaded" | "Sent" | "Delivered" | "Acknowledged";
  paymentStatus: "Unpaid" | "Partially Paid" | "Paid";
  pdfUrl: string | null; // URL blob or static url
  pdfName: string | null;
  notes: string;
  updatedAt: string;
}

export default function InvoiceTrackingPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Invoices Local Tracker State (synced with localStorage)
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);

  // Page level filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceStatus, setSelectedInvoiceStatus] = useState<string>("ALL");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>("ALL");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("This Month");
  
  // Custom Date Range State
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  // Drawer / Modal overlay states
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);

  // Active Dropdown Action Row ID
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Upload Form Fields State
  const [formProjectId, setFormProjectId] = useState("");
  const [formInvoiceNumber, setFormInvoiceNumber] = useState("");
  const [formInvoiceDate, setFormInvoiceDate] = useState("");
  const [formInvoiceAmount, setFormInvoiceAmount] = useState("");
  const [formPdfFile, setFormPdfFile] = useState<File | null>(null);
  const [formPdfName, setFormPdfName] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [isSendOnSave, setIsSendOnSave] = useState(false);

  // Fetch projects data on mount
  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get("/api/projects");
      const fetchedProjects = res.data?.projects || [];
      setProjects(fetchedProjects);

      // Initialize local invoices state
      const localInvoicesKey = "fuji_crm_tracked_invoices";
      const storedInvoices = localStorage.getItem(localInvoicesKey);
      let parsedInvoices: InvoiceRecord[] = [];

      if (storedInvoices) {
        parsedInvoices = JSON.parse(storedInvoices);
      }

      // Merge backend seeded invoices or flag Installation Completed projects
      const mergedInvoicesMap = new Map<string, InvoiceRecord>();
      
      // Load current local invoices first to preserve user overrides
      parsedInvoices.forEach(inv => {
        mergedInvoicesMap.set(`${inv.projectId}-${inv.invoiceNumber}`, inv);
      });

      // Add database seeded invoices
      fetchedProjects.forEach((proj: ProjectItem) => {
        // Automatically identify completed installations requiring invoices
        const hasCompletedInstallation = proj.installations?.some(inst => inst.status === "COMPLETED") || proj.status === "COMPLETED" || proj.customer.currentStage === "INSTALLATION_COMPLETED";
        
        // If project has invoices seeded in db, populate them
        if (proj.invoices && proj.invoices.length > 0) {
          proj.invoices.forEach(dbInv => {
            const compositeKey = `${proj.id}-${dbInv.invoiceNumber}`;
            if (!mergedInvoicesMap.has(compositeKey)) {
              // Convert backend status to matching badges
              let calculatedPaymentStatus: "Unpaid" | "Partially Paid" | "Paid" = "Unpaid";
              if (dbInv.status === "PAID") calculatedPaymentStatus = "Paid";
              else if (dbInv.status === "PARTIALLY_PAID") calculatedPaymentStatus = "Partially Paid";

              let calculatedInvStatus: InvoiceRecord["status"] = "Generated";
              if (calculatedPaymentStatus === "Paid") calculatedInvStatus = "Acknowledged";

              const record: InvoiceRecord = {
                id: dbInv.id,
                projectId: proj.id,
                projectCode: proj.projectCode,
                projectName: proj.projectName,
                customerName: proj.customer.name,
                customerPhone: proj.customer.phone,
                customerEmail: proj.customer.email,
                customerCity: proj.customer.city?.name || "Chennai",
                systemKw: Number(proj.systemKw),
                invoiceNumber: dbInv.invoiceNumber,
                invoiceDate: new Date(dbInv.createdAt).toISOString().split("T")[0],
                amount: Number(dbInv.amount),
                status: calculatedInvStatus,
                paymentStatus: calculatedPaymentStatus,
                pdfUrl: dbInv.pdfUrl || null,
                pdfName: dbInv.pdfUrl ? "Invoice_Document.pdf" : null,
                notes: "Imported automatically from payments database module.",
                updatedAt: dbInv.createdAt
              };
              mergedInvoicesMap.set(compositeKey, record);
            }
          });
        } else if (hasCompletedInstallation) {
          // If no invoice generated but installation completed, flag as "Invoice Required" (Not Generated placeholder)
          const placeholderKey = `${proj.id}-PENDING`;
          // Make sure we don't overwrite if a generated invoice already exists for this project
          const hasAlreadyGeneratedInvoice = Array.from(mergedInvoicesMap.values()).some(inv => inv.projectId === proj.id);
          
          if (!hasAlreadyGeneratedInvoice && !mergedInvoicesMap.has(placeholderKey)) {
            const placeholderRecord: InvoiceRecord = {
              id: `PENDING-${proj.id}`,
              projectId: proj.id,
              projectCode: proj.projectCode,
              projectName: proj.projectName,
              customerName: proj.customer.name,
              customerPhone: proj.customer.phone,
              customerEmail: proj.customer.email,
              customerCity: proj.customer.city?.name || "Chennai",
              systemKw: Number(proj.systemKw),
              invoiceNumber: "Not Assigned",
              invoiceDate: "N/A",
              amount: 0,
              status: "Not Generated", // Automatically flagged as Invoice Required
              paymentStatus: "Unpaid",
              pdfUrl: null,
              pdfName: null,
              notes: "Automatic system flag: Installation has been completed. Invoice generation required.",
              updatedAt: new Date().toISOString()
            };
            mergedInvoicesMap.set(placeholderKey, placeholderRecord);
          }
        }
      });

      const updatedList = Array.from(mergedInvoicesMap.values());
      setInvoices(updatedList);
      localStorage.setItem(localInvoicesKey, JSON.stringify(updatedList));

    } catch (err) {
      console.error("Error loading project information:", err);
      toast.error("Failed to load invoice project connections");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Sync state helpers to update localStorage
  const updateInvoiceState = (updatedList: InvoiceRecord[]) => {
    setInvoices(updatedList);
    localStorage.setItem("fuji_crm_tracked_invoices", JSON.stringify(updatedList));
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActiveActionsId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filter Helper
  const isDateInPeriod = (dateStr: string, period: string) => {
    if (dateStr === "N/A") return period === "This Year" || period === "This Month" || period === "Today" ? false : true;
    
    const date = new Date(dateStr);
    const now = new Date();
    
    if (period === "Today") {
      return date.toDateString() === now.toDateString();
    }
    if (period === "This Month") {
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }
    if (period === "Last Month") {
      const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return date.getMonth() === prevMonth.getMonth() && date.getFullYear() === prevMonth.getFullYear();
    }
    if (period === "This Year") {
      return date.getFullYear() === now.getFullYear();
    }
    if (period === "Custom Range" && customFrom && customTo) {
      const fromDate = new Date(customFrom);
      fromDate.setHours(0,0,0,0);
      const toDate = new Date(customTo);
      toDate.setHours(23,59,59,999);
      return date >= fromDate && date <= toDate;
    }
    return true; // All
  };

  // KPI Calculations (Filtered by Date Period)
  const metrics = useMemo(() => {
    let totalRequired = 0;
    let generated = 0;
    let sent = 0;
    let pending = 0;
    let paid = 0;
    let unpaid = 0;

    invoices.forEach(inv => {
      // KPI cards respond to global period filters
      const matchPeriod = isDateInPeriod(inv.invoiceDate !== "N/A" ? inv.invoiceDate : inv.updatedAt, selectedPeriod);
      if (!matchPeriod) return;

      totalRequired++;
      
      if (inv.status === "Not Generated") {
        pending++;
      } else {
        generated++;
        if (["Sent", "Delivered", "Acknowledged"].includes(inv.status)) {
          sent++;
        }
      }

      if (inv.paymentStatus === "Paid") {
        paid++;
      } else {
        unpaid++;
      }
    });

    return { totalRequired, generated, sent, pending, paid, unpaid };
  }, [invoices, selectedPeriod, customFrom, customTo]);

  // Table Row Filters
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      // 1. Period Range Filter
      const matchPeriod = isDateInPeriod(inv.invoiceDate !== "N/A" ? inv.invoiceDate : inv.updatedAt, selectedPeriod);
      if (!matchPeriod) return false;

      // 2. Invoice Status Selector
      if (selectedInvoiceStatus !== "ALL" && inv.status !== selectedInvoiceStatus) return false;

      // 3. Payment Status Selector
      if (selectedPaymentStatus !== "ALL" && inv.paymentStatus !== selectedPaymentStatus) return false;

      // 4. Search Filter
      const matchSearch =
        inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.projectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());

      return matchSearch;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [invoices, searchQuery, selectedInvoiceStatus, selectedPaymentStatus, selectedPeriod, customFrom, customTo]);

  // Handle PDF file selections
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormPdfFile(file);
      setFormPdfName(file.name);
    }
  };

  // Upload Invoice Form Submission
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProjectId) {
      toast.error("Please select a customer project");
      return;
    }
    if (!formInvoiceNumber.trim()) {
      toast.error("Please enter the invoice number");
      return;
    }
    if (!formInvoiceDate) {
      toast.error("Please select the invoice date");
      return;
    }
    if (!formInvoiceAmount || Number(formInvoiceAmount) <= 0) {
      toast.error("Please enter a valid invoice amount");
      return;
    }

    const selectedProj = projects.find(p => p.id === formProjectId);
    if (!selectedProj) return;

    // Create a local blob url if file exists, else placeholder
    let fileUrl: string | null = null;
    if (formPdfFile) {
      fileUrl = URL.createObjectURL(formPdfFile);
    }

    const newStatus: InvoiceRecord["status"] = isSendOnSave 
      ? "Sent" 
      : (fileUrl ? "Uploaded" : "Generated");

    // Remove placeholder or replace existing
    const filteredList = invoices.filter(
      inv => !(inv.projectId === formProjectId && (inv.status === "Not Generated" || inv.invoiceNumber === formInvoiceNumber))
    );

    const newRecord: InvoiceRecord = {
      id: `INV-${Date.now()}`,
      projectId: selectedProj.id,
      projectCode: selectedProj.projectCode,
      projectName: selectedProj.projectName,
      customerName: selectedProj.customer.name,
      customerPhone: selectedProj.customer.phone,
      customerEmail: selectedProj.customer.email,
      customerCity: selectedProj.customer.city?.name || "Chennai",
      systemKw: Number(selectedProj.systemKw),
      invoiceNumber: formInvoiceNumber,
      invoiceDate: formInvoiceDate,
      amount: Number(formInvoiceAmount),
      status: newStatus,
      paymentStatus: "Unpaid",
      pdfUrl: fileUrl,
      pdfName: formPdfName || (fileUrl ? "invoice.pdf" : null),
      notes: formNotes,
      updatedAt: new Date().toISOString()
    };

    updateInvoiceState([newRecord, ...filteredList]);
    toast.success(isSendOnSave ? "Invoice saved and marked as sent!" : "Invoice details saved successfully!");
    
    // Reset Form & Close
    setFormProjectId("");
    setFormInvoiceNumber("");
    setFormInvoiceDate("");
    setFormInvoiceAmount("");
    setFormPdfFile(null);
    setFormPdfName("");
    setFormNotes("");
    setIsUploadOpen(false);
  };

  // Status updates helpers
  const handleMarkAsSent = (record: InvoiceRecord) => {
    const updated = invoices.map(inv => {
      if (inv.id === record.id) {
        return {
          ...inv,
          status: "Sent" as const,
          updatedAt: new Date().toISOString()
        };
      }
      return inv;
    });
    updateInvoiceState(updated);
    toast.success(`Invoice ${record.invoiceNumber} marked as Sent!`);
    setActiveActionsId(null);
  };

  const handleMarkAsPaid = (record: InvoiceRecord) => {
    const updated = invoices.map(inv => {
      if (inv.id === record.id) {
        return {
          ...inv,
          status: "Acknowledged" as const,
          paymentStatus: "Paid" as const,
          updatedAt: new Date().toISOString()
        };
      }
      return inv;
    });
    updateInvoiceState(updated);
    toast.success(`Invoice ${record.invoiceNumber} marked as Paid!`);
    setActiveActionsId(null);
  };

  const handleStatusUpdate = (record: InvoiceRecord, newStatus: InvoiceRecord["status"]) => {
    const updated = invoices.map(inv => {
      if (inv.id === record.id) {
        return {
          ...inv,
          status: newStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return inv;
    });
    updateInvoiceState(updated);
    toast.success(`Invoice status updated to ${newStatus}`);
    setActiveActionsId(null);
    if (selectedInvoice && selectedInvoice.id === record.id) {
      setSelectedInvoice({ ...selectedInvoice, status: newStatus });
    }
  };

  // Details drawer open helper
  const openDetails = (record: InvoiceRecord) => {
    setSelectedInvoice(record);
    setIsDetailsOpen(true);
    setActiveActionsId(null);
  };

  // Inline styling options for project select list
  const eligibleProjects = useMemo(() => {
    return projects.filter(proj => {
      // Find all projects that can receive an invoice
      return proj.status === "ACTIVE" || proj.status === "COMPLETED";
    });
  }, [projects]);

  if (isLoading) {
    return (
      <div className="flex min-h-full flex-col gap-6 bg-gray-55/30 p-6 pb-12 select-none animate-pulse">
        {/* HEADER SECTION SKELETON */}
        <div className="space-y-2">
          <div className="h-6 w-48 bg-gray-200 rounded-md" />
          <div className="h-4 w-72 bg-gray-200/80 rounded-md" />
        </div>

        {/* TOP KPI CARDS SKELETON */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-[20px] p-5 h-[104px] shadow-xs" />
          ))}
        </section>

        {/* FILTER SECTION SKELETON */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="h-9 w-full md:w-80 bg-white rounded-xl shadow-xs" />
            <div className="h-9 w-64 bg-white rounded-xl shadow-xs" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="h-9 bg-white rounded-xl shadow-xs" />
            <div className="h-9 bg-white rounded-xl shadow-xs" />
            <div className="h-9 bg-white rounded-xl shadow-xs" />
          </div>
        </section>

        {/* CUSTOMER DOCUMENTATION TABLE SKELETON */}
        <section className="bg-white rounded-[20px] p-6 shadow-xs flex flex-col gap-4">
          <div className="h-8 bg-gray-100/70 rounded-lg w-full" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-50/50 rounded-lg w-full" />
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-950 tracking-tight">Invoice Tracking</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Track client billing updates, manage invoices documentation, and monitor audit timelines
          </p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all border-none cursor-pointer"
        >
          <Plus size={16} />
          Upload Invoice
        </button>
      </header>

      {/* TOP KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {/* Total Customers */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Requiring</span>
            <span className="p-1.5 rounded-lg bg-gray-50 text-gray-500">
              <User size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-950 block leading-none">{metrics.totalRequired}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Projects in billing pipeline</span>
          </div>
        </div>

        {/* Invoice Generated */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Generated</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <FileText size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-blue-600 block leading-none">{metrics.generated}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Billed connections</span>
          </div>
        </div>

        {/* Invoice Sent */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Invoices Sent</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <CheckCircle2 size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-indigo-600 block leading-none">{metrics.sent}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Dispatched to clients</span>
          </div>
        </div>

        {/* Pending Invoice */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pending</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Clock size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-amber-600 block leading-none">{metrics.pending}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Requires invoice draft</span>
          </div>
        </div>

        {/* Paid Invoices */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Paid Invoices</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-emerald-600 block leading-none">{metrics.paid}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Settled accounts</span>
          </div>
        </div>

        {/* Unpaid Invoices */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-rose-50/20 p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-rose-650 uppercase tracking-wider">Unpaid</span>
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-rose-600 block leading-none">{metrics.unpaid}</span>
            <span className="text-[9px] text-rose-455 font-bold block mt-2">Balance outstanding</span>
          </div>
        </div>
      </section>

      {/* FILTER SECTION */}
      <section className="flex flex-col gap-4 py-2">
        {/* Row 1: Search & Date preset segments */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by customer, code, invoice number..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200/60 rounded-xl px-4 py-2.5 pl-9 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-gray-200/40 rounded-xl p-1 text-[11px] font-semibold">
            {["Today", "This Month", "Last Month", "This Year", "Custom Range"].map(period => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                  selectedPeriod === period ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Custom Date selector */}
        {selectedPeriod === "Custom Range" && (
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-xs w-fit">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase">From</span>
              <input
                type="date"
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
                className="bg-gray-55 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold text-gray-700 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase">To</span>
              <input
                type="date"
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
                className="bg-gray-55 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold text-gray-700 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Row 2: Select Filters */}
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Invoice Status</label>
            <select
              value={selectedInvoiceStatus}
              onChange={e => setSelectedInvoiceStatus(e.target.value)}
              className="bg-white border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="ALL">All Invoice Statuses</option>
              <option value="Not Generated">Not Generated</option>
              <option value="Generated">Generated</option>
              <option value="Uploaded">Uploaded</option>
              <option value="Sent">Sent</option>
              <option value="Delivered">Delivered</option>
              <option value="Acknowledged">Acknowledged</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Payment Status</label>
            <select
              value={selectedPaymentStatus}
              onChange={e => setSelectedPaymentStatus(e.target.value)}
              className="bg-white border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>
      </section>

      {/* INVOICE TRACKING TABLE */}
      <section className="bg-white rounded-[20px] p-6 shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold">
            <thead className="bg-gray-50/30 text-[10px] text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Project ID</th>
                <th className="px-5 py-3.5">Capacity</th>
                <th className="px-5 py-3.5">Invoice Number</th>
                <th className="px-5 py-3.5">Invoice Date</th>
                <th className="px-5 py-3.5">Invoice Amount</th>
                <th className="px-5 py-3.5">Invoice Status</th>
                <th className="px-5 py-3.5">Payment Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-gray-400 font-semibold">
                    No matching customer invoice records found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  return (
                    <tr key={inv.id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="px-5 py-4 align-middle font-bold text-gray-900">{inv.customerName}</td>
                      <td className="px-5 py-4 align-middle font-bold text-gray-900">{inv.projectCode}</td>
                      <td className="px-5 py-4 align-middle text-gray-500">{inv.systemKw} kW</td>
                      <td className="px-5 py-4 align-middle text-gray-550 font-bold">
                        {inv.status === "Not Generated" ? (
                          <span className="text-amber-600 italic">Invoice Required</span>
                        ) : (
                          inv.invoiceNumber
                        )}
                      </td>
                      <td className="px-5 py-4 align-middle text-gray-500">
                        {inv.invoiceDate === "N/A" ? "Pending" : new Date(inv.invoiceDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-5 py-4 align-middle font-extrabold text-gray-900">
                        {inv.status === "Not Generated" ? "—" : `₹${inv.amount.toLocaleString("en-IN")}`}
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${
                          inv.status === "Not Generated"
                            ? "bg-rose-50 text-rose-600 animate-pulse"
                            : inv.status === "Generated"
                              ? "bg-gray-100 text-gray-700"
                              : inv.status === "Uploaded"
                                ? "bg-amber-50 text-amber-700"
                                : inv.status === "Sent"
                                  ? "bg-indigo-50 text-indigo-700"
                                  : inv.status === "Delivered"
                                    ? "bg-blue-50 text-blue-700"
                                    : "bg-emerald-50 text-emerald-700"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${
                          inv.paymentStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : inv.paymentStatus === "Partially Paid"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-500"
                        }`}>
                          {inv.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-middle text-right relative">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            onClick={() => openDetails(inv)}
                            className="bg-gray-100 hover:bg-gray-200/80 text-gray-700 px-3.5 py-1.5 rounded-lg text-[10px] font-extrabold transition-all border-none cursor-pointer"
                          >
                            Details
                          </button>
                          
                          {/* Dropdown Action Menu */}
                          <div className="relative">
                            <button
                              onClick={() => setActiveActionsId(activeActionsId === inv.id ? null : inv.id)}
                              className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 px-2 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer flex items-center"
                            >
                              Actions
                              <ChevronDown size={12} className="ml-1" />
                            </button>

                            {activeActionsId === inv.id && (
                              <div ref={actionsRef} className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-30 text-left animate-in fade-in slide-in-from-top-1 duration-150">
                                <button
                                  onClick={() => openDetails(inv)}
                                  className="w-full text-left px-3 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer border-none bg-transparent"
                                >
                                  View Details
                                </button>
                                {inv.pdfUrl ? (
                                  <>
                                    <a
                                      href={inv.pdfUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block px-3 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer no-underline"
                                    >
                                      View PDF Document
                                    </a>
                                    <a
                                      href={inv.pdfUrl}
                                      download={inv.pdfName || "Invoice.pdf"}
                                      className="block px-3 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer no-underline"
                                    >
                                      Download PDF File
                                    </a>
                                  </>
                                ) : (
                                  <span className="block px-3 py-1.5 text-[11px] font-medium text-gray-400 italic">
                                    No PDF uploaded
                                  </span>
                                )}
                                <div className="border-t border-gray-100 my-1"></div>
                                {inv.status !== "Not Generated" && (
                                  <>
                                    <button
                                      onClick={() => handleMarkAsSent(inv)}
                                      disabled={["Sent", "Delivered", "Acknowledged"].includes(inv.status)}
                                      className="w-full text-left px-3 py-1.5 text-[11px] font-semibold text-indigo-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      Mark as Sent
                                    </button>
                                    <button
                                      onClick={() => handleMarkAsPaid(inv)}
                                      disabled={inv.paymentStatus === "Paid"}
                                      className="w-full text-left px-3 py-1.5 text-[11px] font-semibold text-emerald-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      Mark as Paid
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
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* UPLOAD INVOICE MODAL / DRAWER */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs transition-opacity" onClick={() => setIsUploadOpen(false)} />

          {/* Panel */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-200 z-10">
            <div className="flex justify-between items-center pb-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-gray-400 uppercase">Billing pipeline tracking</span>
                <h3 className="text-sm font-extrabold text-gray-900 mt-0.5">Upload Invoice Parameters</h3>
              </div>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-6 mt-4 text-xs flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                {/* Field 1: Customer Selection */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Customer Project *</label>
                  <select
                    value={formProjectId}
                    onChange={e => {
                      setFormProjectId(e.target.value);
                      // Auto-suggest invoice details if project is selected
                      const proj = projects.find(p => p.id === e.target.value);
                      if (proj) {
                        setFormInvoiceNumber(`INV-${proj.projectCode.split("-").pop() || "2026"}-${Math.floor(100 + Math.random() * 900)}`);
                        setFormInvoiceDate(new Date().toISOString().split("T")[0]);
                        setFormInvoiceAmount((Number(proj.systemKw) * 45000).toString()); // Base standard rate seed
                      }
                    }}
                    className="w-full bg-gray-55 border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
                  >
                    <option value="">Select Completed or Active Customer Project</option>
                    {eligibleProjects.map(proj => (
                      <option key={proj.id} value={proj.id}>
                        {proj.customer.name} ({proj.projectCode} - {proj.systemKw}kW)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Field 2: Invoice Number */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Invoice Number *</label>
                  <input
                    type="text"
                    placeholder="e.g. INV-2026-092"
                    value={formInvoiceNumber}
                    onChange={e => setFormInvoiceNumber(e.target.value)}
                    className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>

                {/* Field 3: Invoice Date */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Invoice Date *</label>
                  <input
                    type="date"
                    value={formInvoiceDate}
                    onChange={e => setFormInvoiceDate(e.target.value)}
                    className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
                  />
                </div>

                {/* Field 4: Invoice Amount */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Invoice Amount (₹) *</label>
                  <input
                    type="number"
                    placeholder="Total amount including GST"
                    value={formInvoiceAmount}
                    onChange={e => setFormInvoiceAmount(e.target.value)}
                    className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>

                {/* Field 5: PDF upload */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Upload Invoice PDF</label>
                  <div className="relative border border-dashed border-gray-200 hover:border-gray-400 transition-all rounded-xl p-4 bg-gray-50/50 flex flex-col items-center justify-center text-center cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <FileText size={24} className="text-gray-400 mb-2" />
                    <span className="text-[11px] font-bold text-gray-600 block">
                      {formPdfName ? formPdfName : "Click to select PDF document"}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-1">Accepts PDF files up to 10MB</span>
                  </div>
                </div>

                {/* Field 6: Notes */}
                <div>
                  <label className="block font-bold text-gray-500 mb-1">Notes (Optional)</label>
                  <textarea
                    rows={2.5}
                    placeholder="Enter audit notes or client acknowledgements instructions..."
                    value={formNotes}
                    onChange={e => setFormNotes(e.target.value)}
                    className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Drawer footer actions */}
              <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2 border border-gray-200/60 text-gray-500 rounded-xl hover:bg-gray-50 font-semibold border-solid transition-all cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  onClick={() => setIsSendOnSave(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200/80 text-gray-700 rounded-xl font-bold transition-all border-none cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="submit"
                  onClick={() => setIsSendOnSave(true)}
                  className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none transition-all cursor-pointer"
                >
                  Save & Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVOICE DETAILS DRAWER */}
      {isDetailsOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs transition-opacity" onClick={() => setIsDetailsOpen(false)} />

          {/* Panel */}
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-200 z-10">
            <div className="flex justify-between items-center pb-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-gray-400 uppercase">Billing Audit Sheet</span>
                <h3 className="text-sm font-extrabold text-gray-900 mt-0.5">
                  {selectedInvoice.invoiceNumber === "Not Assigned" ? "Billing Required" : `Invoice ${selectedInvoice.invoiceNumber}`}
                </h3>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 mt-4 text-xs flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                
                {/* 1. Customer Card */}
                <div className="bg-gray-55/40 rounded-xl p-4 space-y-3">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider flex items-center gap-1">
                    <User size={10} />
                    Customer Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Client Name</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.customerName}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Phone Number</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.customerPhone}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Email Address</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.customerEmail || "Not Provided"}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Location</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.customerCity}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Project Card */}
                <div className="bg-gray-55/40 rounded-xl p-4 space-y-3">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider flex items-center gap-1">
                    <Activity size={10} />
                    Project Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Project ID</span>
                      <span className="font-bold text-[#1d6fa4]">{selectedInvoice.projectCode}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">System Capacity</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.systemKw} kW</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[9px] text-gray-400 font-semibold block uppercase">Project Name</span>
                      <span className="font-bold text-gray-800">{selectedInvoice.projectName}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Invoice details card */}
                <div className="bg-gray-55/40 rounded-xl p-4 space-y-3">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider flex items-center gap-1">
                    <FileText size={10} />
                    Invoice Parameters
                  </h4>
                  
                  {selectedInvoice.status === "Not Generated" ? (
                    <div className="p-3 bg-rose-50 text-rose-700 font-bold text-center">
                      ⚠️ No Invoice generated yet. Generate an invoice to begin.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <span className="text-[9px] text-gray-400 font-semibold block uppercase">Invoice Number</span>
                        <span className="font-bold text-gray-800">{selectedInvoice.invoiceNumber}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-semibold block uppercase">Invoice Date</span>
                        <span className="font-bold text-gray-800">
                          {new Date(selectedInvoice.invoiceDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-semibold block uppercase">Total Billed Amount</span>
                        <span className="font-extrabold text-[#1d6fa4]">₹{selectedInvoice.amount.toLocaleString("en-IN")}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-semibold block uppercase">Payment Status</span>
                        <span className="font-extrabold text-gray-850 uppercase text-[10px]">{selectedInvoice.paymentStatus}</span>
                      </div>
                      {selectedInvoice.notes && (
                        <div className="col-span-2">
                          <span className="text-[9px] text-gray-400 font-semibold block uppercase">Remarks Notes</span>
                          <span className="text-gray-600 font-medium block whitespace-pre-line">{selectedInvoice.notes}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 4. Live PDF Preview Frame */}
                {selectedInvoice.status !== "Not Generated" && (
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider">PDF Attachment Preview</h4>
                    {selectedInvoice.pdfUrl ? (
                      <div className="overflow-hidden">
                        <iframe
                          src={selectedInvoice.pdfUrl}
                          className="w-full h-60 border-none bg-gray-50"
                          title="Invoice PDF document preview"
                        />
                        <div className="p-2 bg-gray-55/40 flex justify-between items-center px-4 mt-2 rounded-xl">
                          <span className="text-[9px] font-bold text-gray-500 truncate max-w-xs">{selectedInvoice.pdfName}</span>
                          <a
                            href={selectedInvoice.pdfUrl}
                            download={selectedInvoice.pdfName || "Invoice.pdf"}
                            className="flex items-center gap-1 text-[#1d6fa4] hover:text-[#15537c] font-bold text-[10px] no-underline"
                          >
                            <Download size={12} />
                            Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-dashed border-gray-200 rounded-xl p-6 bg-gray-50/50 flex flex-col items-center justify-center text-center">
                        <FileText size={20} className="text-gray-400 mb-2" />
                        <span className="text-[10px] font-bold text-gray-500">No PDF attached</span>
                        <span className="text-[9px] text-gray-400 mt-0.5">Use Actions menu to upload an invoice PDF</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Chronological Progress Activity Timeline */}
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider mb-4">Billing Activity Timeline</h4>
                  <div className="relative border-l border-gray-200 ml-2 pl-4 space-y-4 text-[11px]">
                    {/* Step 1: Generated */}
                    <div className="relative">
                      <span className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-extrabold text-white ${
                        selectedInvoice.status !== "Not Generated" ? "bg-emerald-500" : "bg-gray-200"
                      }`}>
                        ✓
                      </span>
                      <div className="flex flex-col">
                        <span className={`font-bold ${selectedInvoice.status !== "Not Generated" ? "text-gray-800 animate-in" : "text-gray-400"}`}>
                          Invoice Generated
                        </span>
                        <span className="text-[8px] text-gray-400">Created record number inside tracking sheets</span>
                      </div>
                    </div>

                    {/* Step 2: Uploaded */}
                    <div className="relative">
                      <span className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-extrabold text-white ${
                        selectedInvoice.pdfUrl ? "bg-emerald-500" : "bg-gray-200"
                      }`}>
                        ✓
                      </span>
                      <div className="flex flex-col">
                        <span className={`font-bold ${selectedInvoice.pdfUrl ? "text-gray-800 animate-in" : "text-gray-400"}`}>
                          Invoice Uploaded
                        </span>
                        <span className="text-[8px] text-gray-400">PDF document file attached in CRM file registry</span>
                      </div>
                    </div>

                    {/* Step 3: Sent */}
                    <div className="relative">
                      <span className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-extrabold text-white ${
                        ["Sent", "Delivered", "Acknowledged"].includes(selectedInvoice.status) ? "bg-emerald-500" : "bg-gray-200"
                      }`}>
                        ✓
                      </span>
                      <div className="flex flex-col">
                        <span className={`font-bold ${["Sent", "Delivered", "Acknowledged"].includes(selectedInvoice.status) ? "text-gray-800 animate-in" : "text-gray-400"}`}>
                          Invoice Sent
                        </span>
                        <span className="text-[8px] text-gray-400">Dispatched billing records to customer contacts</span>
                      </div>
                    </div>

                    {/* Step 4: Acknowledged */}
                    <div className="relative">
                      <span className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-extrabold text-white ${
                        selectedInvoice.status === "Acknowledged" ? "bg-emerald-500" : "bg-gray-200"
                      }`}>
                        ✓
                      </span>
                      <div className="flex flex-col">
                        <span className={`font-bold ${selectedInvoice.status === "Acknowledged" ? "text-gray-800 animate-in" : "text-gray-400"}`}>
                          Customer Acknowledged
                        </span>
                        <span className="text-[8px] text-gray-400">Client verified receipt details of invoice</span>
                      </div>
                    </div>

                    {/* Step 5: Paid */}
                    <div className="relative">
                      <span className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-extrabold text-white ${
                        selectedInvoice.paymentStatus === "Paid" ? "bg-emerald-500" : "bg-gray-200"
                      }`}>
                        ✓
                      </span>
                      <div className="flex flex-col">
                        <span className={`font-bold ${selectedInvoice.paymentStatus === "Paid" ? "text-gray-800 animate-in" : "text-gray-400"}`}>
                          Payment Received
                        </span>
                        <span className="text-[8px] text-gray-400">Full billing amount paid and transactions verified</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Drawer footer actions */}
              <div className="flex justify-between items-center pt-4 mt-8">
                <div className="flex items-center gap-1">
                  {selectedInvoice.status !== "Not Generated" && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(selectedInvoice, "Acknowledged")}
                        className="bg-gray-50 hover:bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl border border-gray-200/60 font-semibold transition-all cursor-pointer"
                      >
                        Acknowledge
                      </button>
                      <button
                        onClick={() => handleMarkAsPaid(selectedInvoice)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-100/50 font-semibold transition-all cursor-pointer"
                      >
                        Mark as Paid
                      </button>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-bold transition-all cursor-pointer border-none"
                >
                  Close Panel
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
