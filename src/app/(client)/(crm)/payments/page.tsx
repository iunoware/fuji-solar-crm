"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Layers, Landmark, RefreshCw, FileText, DownloadCloud, Plus } from "lucide-react";
import { toast } from "sonner";

import PaymentKpiCards from "./(components)/payment-kpi-cards";
import PaymentFilters from "./(components)/payment-filters";
import PaymentTable from "./(components)/payment-table";
import PartnerSummaryTable from "./(components)/partner-summary-table";
import CollectionAnalytics from "./(components)/collection-analytics";
import PaymentDetailsSheet from "./(components)/payment-details-sheet";
import AddPaymentModal from "./(components)/add-payment-modal";
import AnalyticsPeriodFilter from "@/components/payments/analytics-period-filter";
import { isDateInPeriod } from "@/lib/payments-date-utils";

export interface PaymentItem {
  id: string;
  amount: number;
  paymentMode: string;
  transactionId?: string | null;
  paidAt: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  amount: number;
  status: string;
  createdAt: string;
  project: {
    id: string;
    projectName: string;
    projectCode: string;
    systemKw: number;
    customer: {
      id: string;
      name: string;
      phone: string;
      email?: string | null;
      address?: string | null;
      channelPartner?: {
        id: string;
        name: string;
      } | null;
    };
  };
  payments: PaymentItem[];
}

export interface PartnerItem {
  id: string;
  name: string;
  customers: Array<{
    projects: Array<{
      invoices: Array<{
        amount: number;
        createdAt: string;
        payments: Array<{
          amount: number;
          paidAt: string;
        }>;
      }>;
    }>;
  }>;
}

export default function PaymentsPage() {
  // DB query lists
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPartnerId, setSelectedPartnerId] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("Latest");

  // Drawer / Modals toggles
  const [activeDetailInvoice, setActiveDetailInvoice] = useState<InvoiceItem | null>(null);
  const [preselectedPaymentInvoice, setPreselectedPaymentInvoice] = useState<InvoiceItem | null>(null);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);

  // Analytics global filter state
  const [analyticsPeriod, setAnalyticsPeriod] = useState("This Month");
  const [analyticsCustomRange, setAnalyticsCustomRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    to: new Date().toISOString().split("T")[0]
  });

  // Restore analytics period filters on mount to prevent SSR hydration mismatch and fallback deprecated keys
  useEffect(() => {
    if (typeof window !== "undefined") {
      const persistedPeriod = sessionStorage.getItem("fuji_payments_analytics_period");
      if (persistedPeriod) {
        const allowedPeriods = ["Today", "This Month", "Last Month", "This Year", "Custom Range"];
        if (allowedPeriods.includes(persistedPeriod)) {
          setAnalyticsPeriod(persistedPeriod);
        } else {
          setAnalyticsPeriod("This Month");
        }
      }

      const persistedRange = sessionStorage.getItem("fuji_payments_analytics_custom_range");
      if (persistedRange) {
        try {
          setAnalyticsCustomRange(JSON.parse(persistedRange));
        } catch (e) {
          console.error("Failed to parse persisted range:", e);
        }
      }
    }
  }, []);

  const handlePeriodChange = (period: string) => {
    setAnalyticsPeriod(period);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_payments_analytics_period", period);
    }
  };

  const handleCustomRangeChange = (range: { from: string; to: string }) => {
    setAnalyticsCustomRange(range);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("fuji_payments_analytics_custom_range", JSON.stringify(range));
    }
  };

  const getPeriodLabel = () => {
    return `Showing: ${analyticsPeriod}`;
  };

  // Fetch mount data
  const loadPaymentsData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/payments", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
        setPayments(data.payments || []);
        setPartners(data.channelPartners || []);
      } else {
        toast.error("Failed to load payments database records.");
      }
    } catch (error) {
      console.error("Error loading payments list:", error);
      toast.error("Network error while connecting to payments database.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPaymentsData();
  }, [loadPaymentsData]);

  // Invoice helper calculator
  const getCalculatedStatus = (invoice: InvoiceItem) => {
    const collected = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const balance = Number(invoice.amount) - collected;
    
    if (balance <= 0.01) return "Paid";
    
    const createdDate = new Date(invoice.createdAt);
    const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const isOverdue = new Date() > dueDate;

    if (isOverdue) return "Overdue";
    if (collected > 0) return "Partial";
    return "Pending";
  };

  // Compile overall statistics for KPI cards, filtered by the global analytics date range
  const analyticsKpis = useMemo(() => {
    let totalRevenue = 0;
    let pendingAmount = 0;
    let overdueAmount = 0;

    // Filter invoices by selected period
    const filteredInvoicesForKpi = invoices.filter((inv) =>
      isDateInPeriod(new Date(inv.createdAt), analyticsPeriod, analyticsCustomRange)
    );

    filteredInvoicesForKpi.forEach((inv) => {
      const amt = Number(inv.amount);
      totalRevenue += amt;

      const paid = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const unpaid = amt - paid;
      if (unpaid > 0.01) {
        const createdDate = new Date(inv.createdAt);
        const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
        const isOverdue = new Date() > dueDate;
        
        if (isOverdue) {
          overdueAmount += unpaid;
        } else {
          pendingAmount += unpaid;
        }
      }
    });

    // Filter payments by selected period
    const filteredPaymentsForKpi = payments.filter((pmt) =>
      isDateInPeriod(new Date(pmt.paidAt), analyticsPeriod, analyticsCustomRange)
    );
    const totalCollected = filteredPaymentsForKpi.reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      totalRevenue,
      totalCollected,
      pendingAmount,
      overdueAmount,
    };
  }, [invoices, payments, analyticsPeriod, analyticsCustomRange]);

  // Handle filter changes
  const filteredInvoices = useMemo(() => {
    return invoices
      .filter((inv) => {
        const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const pending = Number(inv.amount) - collected;
        const status = getCalculatedStatus(inv);

        // A. Search customer name, project name, or invoice number
        const matchesSearch =
          inv.project.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inv.project.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());

        // B. Channel Partner ID Match
        const matchesPartner =
          selectedPartnerId === "All" ||
          inv.project.customer.channelPartner?.id === selectedPartnerId;

        // C. Status Match
        const matchesStatus = selectedStatus === "All" || status === selectedStatus;

        // D. Date Range Match
        let matchesDates = true;
        const invDate = new Date(inv.createdAt).toISOString().split("T")[0];
        if (dateFrom && invDate < dateFrom) matchesDates = false;
        if (dateTo && invDate > dateTo) matchesDates = false;

        return matchesSearch && matchesPartner && matchesStatus && matchesDates;
      })
      .sort((a, b) => {
        // E. Sorting properties
        if (sortBy === "Latest") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === "Oldest") {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === "Highest Amount") {
          return Number(b.amount) - Number(a.amount);
        }
        if (sortBy === "Lowest Amount") {
          return Number(a.amount) - Number(b.amount);
        }
        return 0;
      });
  }, [invoices, searchQuery, selectedPartnerId, selectedStatus, dateFrom, dateTo, sortBy]);

  // Reset filter selections
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedPartnerId("All");
    setSelectedStatus("All");
    setDateFrom("");
    setDateTo("");
    setSortBy("Latest");
    toast.success("Payments dashboard filters reset!");
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      "Invoice Number",
      "Customer Name",
      "Project Name",
      "Channel Partner",
      "Invoice Amount",
      "Collected Amount",
      "Pending Amount",
      "Due Date",
      "Status",
      "Date Issued",
    ];

    const rows = filteredInvoices.map((inv) => {
      const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const pending = Number(inv.amount) - collected;
      const createdDate = new Date(inv.createdAt);
      const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);

      return [
        inv.invoiceNumber,
        `"${inv.project.customer.name.replace(/"/g, '""')}"`,
        `"${inv.project.projectName.replace(/"/g, '""')}"`,
        `"${(inv.project.customer.channelPartner?.name || "Direct").replace(/"/g, '""')}"`,
        inv.amount,
        collected,
        pending > 0 ? pending : 0,
        dueDate.toISOString().split("T")[0],
        getCalculatedStatus(inv),
        inv.createdAt.split("T")[0],
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "fuji_solar_collections_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Collections report exported successfully as CSV!");
  };

  // Open Details Sheet (Drawer)
  const handleViewInvoiceDetails = (invoice: InvoiceItem) => {
    // Sync full details from main list
    const found = invoices.find((i) => i.id === invoice.id);
    setActiveDetailInvoice(found || invoice);
  };

  // Open Add Payment Modal
  const handleAddPaymentOpen = (invoice: InvoiceItem | null) => {
    setPreselectedPaymentInvoice(invoice);
    setIsAddPaymentOpen(true);
  };

  // Handle Add Payment success callback
  const handlePaymentSuccess = () => {
    void loadPaymentsData();
    // Refresh active details drawer if open
    if (activeDetailInvoice) {
      const updated = invoices.find((i) => i.id === activeDetailInvoice.id);
      if (updated) {
        setActiveDetailInvoice(updated);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen">
      
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-gray-200/80 px-8 py-5.5 shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-gradient-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10">
            <Landmark size={20} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Payments</h1>
            <p className="text-xs text-gray-500 mt-1 max-w-2xl">
              Track collections, pending payments, partner performance, and payment history.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={loadPaymentsData}
            className="p-2.5 border border-gray-200 bg-white hover:bg-gray-50 active:scale-95 rounded-xl text-gray-500 hover:text-gray-700 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
            title="Refresh Data"
          >
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={handleExportCSV}
            className="border border-gray-250 bg-white hover:bg-gray-50 active:scale-95 text-gray-700 text-xs font-semibold px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
          >
            <DownloadCloud size={14} className="text-gray-500" />
            Export Payments
          </button>

          <button
            onClick={() => handleAddPaymentOpen(null)}
            className="bg-[#1d6fa4] hover:bg-[#15537c] active:scale-95 text-white text-xs font-semibold px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-[#1d6fa4]/10 cursor-pointer shrink-0 border-none animate-in fade-in"
          >
            <Plus size={14} />
            Add Payment
          </button>
        </div>
      </header>

      {/* BODY CONTENT CONTAINER */}
      <main className="flex-1 p-6 lg:p-8 space-y-7 overflow-y-auto max-w-[1600px] w-full mx-auto pb-20">
        
        {/* GLOBAL ANALYTICS PERIOD FILTER */}
        <AnalyticsPeriodFilter
          selectedPeriod={analyticsPeriod}
          onPeriodChange={handlePeriodChange}
          customRange={analyticsCustomRange}
          onCustomRangeChange={handleCustomRangeChange}
        />

        {/* 1. KPI SUMMARY SECTION */}
        <PaymentKpiCards
          totalRevenue={analyticsKpis.totalRevenue}
          totalCollected={analyticsKpis.totalCollected}
          pendingAmount={analyticsKpis.pendingAmount}
          overdueAmount={analyticsKpis.overdueAmount}
        />

        {/* 2. COLLECTION ANALYTICS SECTION */}
        <CollectionAnalytics
          invoices={invoices}
          payments={payments}
          period={analyticsPeriod}
          customRange={analyticsCustomRange}
        />

        {/* 3. CHANNEL PARTNER SUMMARY SECTION */}
        <PartnerSummaryTable
          partners={partners}
          selectedPartnerId={selectedPartnerId}
          onSelectPartner={setSelectedPartnerId}
          period={analyticsPeriod}
          customRange={analyticsCustomRange}
        />

        {/* 4. FILTERS SECTION */}
        <PaymentFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedPartnerId={selectedPartnerId}
          setSelectedPartnerId={setSelectedPartnerId}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          sortBy={sortBy}
          setSortBy={setSortBy}
          partners={partners}
          onReset={handleResetFilters}
        />

        {/* 5. MAIN PAYMENTS TABLE SECTION */}
        <PaymentTable
          invoices={filteredInvoices}
          isLoading={isLoading}
          onViewDetails={handleViewInvoiceDetails}
          onAddPayment={(inv) => handleAddPaymentOpen(inv)}
        />

      </main>

      {/* 6. PAYMENT DETAILS DRAWER */}
      {activeDetailInvoice && (
        <PaymentDetailsSheet
          invoice={activeDetailInvoice}
          onClose={() => setActiveDetailInvoice(null)}
        />
      )}

      {/* 7. ADD PAYMENT MODAL */}
      {isAddPaymentOpen && (
        <AddPaymentModal
          invoices={invoices}
          preselectedInvoice={preselectedPaymentInvoice}
          onClose={() => {
            setIsAddPaymentOpen(false);
            setPreselectedPaymentInvoice(null);
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}

    </div>
  );
}
