/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CalendarDays,
  CreditCard,
  DownloadCloud,
  Eye,
  FileText,
  IndianRupee,
  Landmark,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

type UserRole = "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER";
type PaymentMode = "CASH" | "BANK_TRANSFER" | "UPI" | "CHEQUE";
// type InvoiceStatus = "PENDING" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";

type MoneyValue = number | string;

// interface PaymentItem {
//   id: string;
//   invoiceId: string;
//   amount: MoneyValue;
//   paymentMode: PaymentMode;
//   transactionId?: string | null;
//   receiptNumber?: string | null;
//   paidAt: string;
//   createdAt: string;
// }

// interface InvoiceItem {
//   id: string;
//   invoiceNumber: string;
//   version: number;
//   amount: MoneyValue;
//   status: InvoiceStatus;
//   pdfUrl?: string | null;
//   createdAt: string;
//   updatedAt: string;
//   project: {
//     id: string;
//     projectName: string;
//     projectCode: string;
//     systemKw: MoneyValue;
//     customer: {
//       id: string;
//       name: string;
//       phone: string;
//       email?: string | null;
//       address?: string | null;
//       currentStage: string;
//       city: {
//         id: string;
//         name: string;
//       };
//       channelPartner?: {
//         id: string;
//         name: string;
//       } | null;
//     };
//   };
//   payments: PaymentItem[];
// }

interface ChannelPartnerItem {
  id: string;
  name: string;
}

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  cityId?: string | null;
  city?: {
    id: string;
    name: string;
  } | null;
}

// interface PaymentsResponse {
//   user: AuthUser;
//   invoices: InvoiceItem[];
//   channelPartners: ChannelPartnerItem[];
// }

const PAYMENT_MODES: Array<{ value: PaymentMode; label: string }> = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CHEQUE", label: "Cheque" },
];

const STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "PARTIAL",
  "PAID",
  "OVERDUE",
] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const SORT_OPTIONS = [
  "Latest",
  "Oldest",
  "Highest Amount",
  "Lowest Amount",
  "Highest Balance",
] as const;

type SortOption = (typeof SORT_OPTIONS)[number];

function moneyToNumber(value: MoneyValue) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function formatCurrency(value: MoneyValue) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(moneyToNumber(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function toInputDate(value?: string) {
  const date = value ? new Date(value) : new Date();
  return date.toISOString().split("T")[0];
}

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

// function getInvoiceSummary(invoice: InvoiceItem) {
//   const invoiceAmount = moneyToNumber(invoice.amount);
//   const paidAmount = invoice.payments.reduce(
//     (sum, payment) => sum + moneyToNumber(payment.amount),
//     0,
//   );
//   const balanceAmount = Math.max(invoiceAmount - paidAmount, 0);

//   const invoiceDate = new Date(invoice.createdAt);
//   const dueDate = new Date(invoiceDate.getTime() + 14 * 24 * 60 * 60 * 1000);
//   const isOverdue = balanceAmount > 0.01 && new Date() > dueDate;

//   let displayStatus: "Pending" | "Partial" | "Paid" | "Overdue" = "Pending";

//   if (balanceAmount <= 0.01) {
//     displayStatus = "Paid";
//   } else if (isOverdue) {
//     displayStatus = "Overdue";
//   } else if (paidAmount > 0) {
//     displayStatus = "Partial";
//   }

//   return {
//     invoiceAmount,
//     paidAmount,
//     balanceAmount,
//     dueDate,
//     displayStatus,
//   };
// }
interface PaymentItem {
  id: string;
  projectId: string;
  amount: MoneyValue;
  paymentMode: PaymentMode;
  transactionId?: string | null;
  receiptNumber?: string | null;
  paidAt: string;
  createdAt: string;
}

interface InvoiceInfo {
  id: string;
  invoiceNumber: string;
  amount: MoneyValue;
  createdAt: string;
}

interface ProjectItem {
  id: string;
  projectName: string;
  projectCode: string;
  systemKw: MoneyValue;
  totalAmount: string;
  paidAmount: string;
  balanceAmount: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    currentStage: string;
    city: { id: string; name: string };
    channelPartner?: { id: string; name: string } | null;
  };
  quotation?: { quotationNumber: string; finalAmount: MoneyValue } | null;
  invoices: InvoiceInfo[];
  payments: PaymentItem[];
}

interface PaymentsResponse {
  user: AuthUser;
  projects: ProjectItem[];
  payableProjects: ProjectItem[];
  channelPartners: ChannelPartnerItem[];
}

function getProjectSummary(project: ProjectItem) {
  const totalAmount = moneyToNumber(project.totalAmount);
  const paidAmount = moneyToNumber(project.paidAmount);
  const balanceAmount = moneyToNumber(project.balanceAmount);
  const invoice = project.invoices[0] ?? null;

  // Due date only exists when an invoice has been issued
  const dueDate = invoice
    ? new Date(new Date(invoice.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000)
    : null;
  const isOverdue =
    dueDate !== null && balanceAmount > 0.01 && new Date() > dueDate;

  let displayStatus: "Pending" | "Partial" | "Paid" | "Overdue" = "Pending";

  if (balanceAmount <= 0.01) {
    displayStatus = "Paid";
  } else if (isOverdue) {
    displayStatus = "Overdue";
  } else if (paidAmount > 0) {
    displayStatus = "Partial";
  }

  // Latest activity date, used for sorting and date filters
  const activityDate = project.payments[0]?.paidAt ?? invoice?.createdAt ?? "";

  return {
    totalAmount,
    paidAmount,
    balanceAmount,
    invoice,
    dueDate,
    displayStatus,
    activityDate,
  };
}

function getStatusStyles(status: string) {
  if (status === "Paid") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (status === "Partial") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  if (status === "Overdue") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  return "bg-amber-50 text-amber-700 border-amber-200";
}

function getPaymentModeLabel(mode: PaymentMode) {
  return PAYMENT_MODES.find((item) => item.value === mode)?.label ?? mode;
}

export default function PaymentsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [payableProjects, setPayableProjects] = useState<ProjectItem[]>([]);
  const [channelPartners, setChannelPartners] = useState<ChannelPartnerItem[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("ALL");
  const [selectedPartnerId, setSelectedPartnerId] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("Latest");

  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalProject, setPaymentModalProject] =
    useState<ProjectItem | null>(null);
  const [editingPayment, setEditingPayment] = useState<PaymentItem | null>(
    null,
  );

  const loadPayments = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/payments", { cache: "no-store" });

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (response.status === 403) {
        setAccessDenied(true);
        return;
      }

      const data = (await response.json()) as
        | PaymentsResponse
        | { error?: string };

      if (!response.ok) {
        toast.error("Failed to load payments.");
        return;
      }

      const payload = data as PaymentsResponse;

      if (
        !["SUPER_ADMIN", "MANAGER", "CITY_ADMIN"].includes(payload.user.role)
      ) {
        setAccessDenied(true);
        return;
      }

      setUser(payload.user);
      setProjects(payload.projects || []);
      setPayableProjects(payload.payableProjects || []);
      setChannelPartners(payload.channelPartners || []);
      setAccessDenied(false);
    } catch (error) {
      console.error("Payments load error:", error);
      toast.error("Network error while loading payments.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  // Keep the open drawer fresh after a reload
  useEffect(() => {
    if (!activeProject) return;

    const fresh = projects.find((project) => project.id === activeProject.id);
    if (fresh) {
      setActiveProject(fresh);
    }
  }, [projects, activeProject]);

  const kpis = useMemo(() => {
    return projects.reduce(
      (acc, project) => {
        const summary = getProjectSummary(project);

        acc.totalValue += summary.totalAmount;
        acc.totalCollected += summary.paidAmount;
        acc.totalBalance += summary.balanceAmount;

        if (summary.displayStatus === "Overdue") {
          acc.overdueAmount += summary.balanceAmount;
        }

        return acc;
      },
      { totalValue: 0, totalCollected: 0, totalBalance: 0, overdueAmount: 0 },
    );
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projects
      .filter((project) => {
        const summary = getProjectSummary(project);

        const matchesSearch =
          !query ||
          project.projectName.toLowerCase().includes(query) ||
          project.projectCode.toLowerCase().includes(query) ||
          project.customer.name.toLowerCase().includes(query) ||
          project.customer.phone.toLowerCase().includes(query) ||
          (summary.invoice?.invoiceNumber || "")
            .toLowerCase()
            .includes(query) ||
          (project.quotation?.quotationNumber || "")
            .toLowerCase()
            .includes(query);

        const matchesPartner =
          selectedPartnerId === "ALL" ||
          project.customer.channelPartner?.id === selectedPartnerId;

        const matchesStatus =
          selectedStatus === "ALL"
            ? summary.displayStatus !== "Paid"
            : summary.displayStatus.toUpperCase() === selectedStatus;

        const activityDay = summary.activityDate
          ? new Date(summary.activityDate).toISOString().split("T")[0]
          : "";

        const matchesDateFrom = !dateFrom || activityDay >= dateFrom;
        const matchesDateTo = !dateTo || activityDay <= dateTo;

        return (
          matchesSearch &&
          matchesPartner &&
          matchesStatus &&
          matchesDateFrom &&
          matchesDateTo
        );
      })
      .sort((a, b) => {
        const summaryA = getProjectSummary(a);
        const summaryB = getProjectSummary(b);
        const timeA = new Date(summaryA.activityDate || 0).getTime();
        const timeB = new Date(summaryB.activityDate || 0).getTime();

        if (sortBy === "Oldest") return timeA - timeB;
        if (sortBy === "Highest Amount")
          return summaryB.totalAmount - summaryA.totalAmount;
        if (sortBy === "Lowest Amount")
          return summaryA.totalAmount - summaryB.totalAmount;
        if (sortBy === "Highest Balance") {
          return summaryB.balanceAmount - summaryA.balanceAmount;
        }

        return timeB - timeA;
      });
  }, [
    projects,
    searchQuery,
    selectedPartnerId,
    selectedStatus,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  const openAddPayment = (project: ProjectItem | null) => {
    if (project) {
      const summary = getProjectSummary(project);

      if (summary.balanceAmount <= 0.01) {
        toast.info("This project is already fully paid.");
        return;
      }
    }

    setPaymentModalProject(project);
    setEditingPayment(null);
    setPaymentModalOpen(true);
  };

  const openEditPayment = (project: ProjectItem, payment: PaymentItem) => {
    setPaymentModalProject(project);
    setEditingPayment(payment);
    setPaymentModalOpen(true);
  };

  const closePaymentModal = () => {
    setPaymentModalOpen(false);
    setPaymentModalProject(null);
    setEditingPayment(null);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("ALL");
    setSelectedPartnerId("ALL");
    setDateFrom("");
    setDateTo("");
    setSortBy("Latest");
  };

  const exportCsv = () => {
    const headers = [
      "Project Code",
      "Customer",
      "Phone",
      "City",
      "Project",
      "Channel Partner",
      "Quotation Number",
      "Invoice Number",
      "Total Amount",
      "Paid Amount",
      "Balance Amount",
      "Status",
    ];

    const rows = filteredProjects.map((project) => {
      const summary = getProjectSummary(project);

      return [
        project.projectCode,
        `"${project.customer.name.replace(/"/g, '""')}"`,
        project.customer.phone,
        `"${project.customer.city.name.replace(/"/g, '""')}"`,
        `"${project.projectName.replace(/"/g, '""')}"`,
        `"${(project.customer.channelPartner?.name || "Direct").replace(/"/g, '""')}"`,
        project.quotation?.quotationNumber || "",
        summary.invoice?.invoiceNumber || "",
        summary.totalAmount,
        summary.paidAmount,
        summary.balanceAmount,
        summary.displayStatus,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "fuji-payments.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (accessDenied) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-lg font-bold text-slate-950">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You don&apos;t have permission to access the Payments page
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 scheme:light">
      <header className="border-b border-slate-200 bg-white px-5 py-5 shadow-sm lg:px-8">
        <div className="mx-auto flex max-w-400 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-700">
              <Landmark size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-950">
                Payments
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track invoices, collect payments, and update payment records.
                {/* {user?.role === "CITY_ADMIN" && user.city?.name
                  ? ` Showing ${user.city.name} records only.`
                  : ""} */}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadPayments}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <DownloadCloud size={16} />
              Export
            </button>

            <button
              type="button"
              onClick={() => openAddPayment(null)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d6fa4] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d6fa4]/90"
            >
              <Plus size={16} />
              Add Payment
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-400 space-y-6 px-5 py-6 lg:px-8">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard
            title="Total Value"
            value={formatCurrency(kpis.totalValue)}
            icon={<FileText size={19} />}
            helper={`${projects.length} project${projects.length === 1 ? "" : "s"}`}
          />
          <KpiCard
            title="Collected"
            value={formatCurrency(kpis.totalCollected)}
            icon={<Banknote size={19} />}
            helper="Total received amount"
          />
          <KpiCard
            title="Balance"
            value={formatCurrency(kpis.totalBalance)}
            icon={<IndianRupee size={19} />}
            helper="Amount still pending"
          />
          {/* <KpiCard
            title="Overdue"
            value={formatCurrency(kpis.overdueAmount)}
            icon={<CalendarDays size={19} />}
            helper="Pending after 14 days"
          /> */}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 xl:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_auto]">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search customer, phone, invoice, project..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value as StatusFilter)
              }
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All Status" : status}
                </option>
              ))}
            </select>

            <select
              value={selectedPartnerId}
              onChange={(event) => setSelectedPartnerId(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              <option value="ALL">All Partners</option>
              {channelPartners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFrom}
              max={dateTo || getTodayDate()}
              onChange={(event) => setDateFrom(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />

            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              max={getTodayDate()}
              onChange={(event) => setDateTo(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Reset
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-bold text-slate-950">
              Project Payments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredProjects.length} invoice
              {filteredProjects.length === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-287.5 w-full text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-nowrap">
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Customer / Invoice
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Project
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    {/* Invoice */}
                    Total
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Collected
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Balance
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-nowrap bg-white">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      <td colSpan={7} className="px-5 py-4">
                        <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
                      </td>
                    </tr>
                  ))
                ) : filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-14 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <CreditCard size={22} />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        No payment records found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Projects appear here after a payment is added or an
                        invoice is issued.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((project) => {
                    const summary = getProjectSummary(project);
                    const canAddPayment = summary.balanceAmount > 0.01;

                    return (
                      <tr
                        key={project.id}
                        onClick={() => setActiveProject(project)}
                        className="transition text-sm hover:bg-slate-50 cursor-pointer"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                              <UserRound size={18} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-950">
                                {project.customer.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {project.customer.phone}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {project.customer.city.name} ·{" "}
                                {project.customer.channelPartner?.name ||
                                  "Direct"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {project.projectName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {project.projectCode} ·{" "}
                            {moneyToNumber(project.systemKw)} kW
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(summary.totalAmount)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {summary.invoice
                              ? `Invoice ${summary.invoice.invoiceNumber}`
                              : `Quotation ${project.quotation?.quotationNumber || "-"}`}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-emerald-700">
                            {formatCurrency(summary.paidAmount)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {project.payments.length} payment
                            {project.payments.length === 1 ? "" : "s"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(summary.balanceAmount)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {summary.dueDate
                              ? `Due ${formatDate(summary.dueDate.toISOString())}`
                              : "No invoice yet"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${getStatusStyles(
                              summary.displayStatus,
                            )}`}
                          >
                            {summary.displayStatus}
                          </span>
                        </td>

                        <td
                          className="px-5 py-4"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              <Eye size={14} />
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() => openAddPayment(project)}
                              disabled={!canAddPayment}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                              <Plus size={14} />
                              Payment
                            </button>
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
      </main>

      {activeProject && (
        <PaymentDetailsDrawer
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onAddPayment={() => openAddPayment(activeProject)}
          onEditPayment={(payment) => openEditPayment(activeProject, payment)}
        />
      )}

      {paymentModalOpen && (
        <PaymentModal
          payableProjects={payableProjects}
          selectedProject={paymentModalProject}
          editingPayment={editingPayment}
          onClose={closePaymentModal}
          onSuccess={async () => {
            closePaymentModal();
            await loadPayments();
            toast.success(
              editingPayment ? "Payment updated." : "Payment added.",
            );
          }}
        />
      )}
    </div>
  );
}

function KpiCard({
  title,
  value,
  helper,
  icon,
}: {
  title: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{helper}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

function PaymentDetailsDrawer({
  project,
  onClose,
  onAddPayment,
  onEditPayment,
}: {
  project: ProjectItem;
  onClose: () => void;
  onAddPayment: () => void;
  onEditPayment: (payment: PaymentItem) => void;
}) {
  const summary = getProjectSummary(project);
  const canAddPayment = summary.balanceAmount > 0.01;

  return (
    <div className="fixed inset-0 z-99999 bg-slate-950/30 backdrop-blur-xs">
      <div className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Payment Details
            </h2>
            <p className="text-sm text-slate-500">
              {project.projectCode}
              {summary.invoice
                ? ` · ${summary.invoice.invoiceNumber}`
                : " · No invoice yet"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-bold text-slate-950">
              {project.customer.name}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {project.customer.phone}
            </p>
            {project.customer.email && (
              <p className="mt-1 text-sm text-slate-600">
                {project.customer.email}
              </p>
            )}
            {project.customer.address && (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {project.customer.address}
              </p>
            )}
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <MiniAmount
              label={summary.invoice ? "Invoice" : "Quotation"}
              value={summary.totalAmount}
            />
            <MiniAmount label="Paid" value={summary.paidAmount} />
            <MiniAmount label="Balance" value={summary.balanceAmount} />
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-950">
                  Payment History
                </h3>
                <p className="text-xs text-slate-500">
                  {project.payments.length} transaction
                  {project.payments.length === 1 ? "" : "s"}
                </p>
              </div>

              <button
                type="button"
                onClick={onAddPayment}
                disabled={!canAddPayment}
                className="rounded-lg bg-[#1d6fa4] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Add Payment
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {project.payments.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No payments added yet
                  </p>
                </div>
              ) : (
                project.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-start justify-between gap-4 px-4 py-4"
                  >
                    <div>
                      <p className="font-bold text-slate-950">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {getPaymentModeLabel(payment.paymentMode)} ·{" "}
                        {formatDate(payment.paidAt)}
                      </p>
                      {payment.transactionId && (
                        <p className="mt-1 text-xs text-slate-500">
                          Ref: {payment.transactionId}
                        </p>
                      )}
                      {payment.receiptNumber && (
                        <p className="mt-1 text-xs text-slate-500">
                          Receipt No: {payment.receiptNumber}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditPayment(payment)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function MiniAmount({ label, value }: { label: string; value: MoneyValue }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-base font-bold text-slate-950">
        {formatCurrency(value)}
      </p>
    </div>
  );
}

function PaymentModal({
  payableProjects,
  selectedProject,
  editingPayment,
  onClose,
  onSuccess,
}: {
  payableProjects: ProjectItem[];
  selectedProject: ProjectItem | null;
  editingPayment: PaymentItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}) {
  const [projectId, setProjectId] = useState(selectedProject?.id || "");
  const [amount, setAmount] = useState(
    editingPayment ? String(editingPayment.amount) : "",
  );
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(
    editingPayment?.paymentMode || "UPI",
  );
  const [transactionId, setTransactionId] = useState(
    editingPayment?.transactionId || "",
  );
  const [receiptNumber, setReceiptNumber] = useState(
    editingPayment?.receiptNumber || "",
  );
  const [paidAt, setPaidAt] = useState(toInputDate(editingPayment?.paidAt));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const project =
    payableProjects.find((item) => item.id === projectId) || selectedProject;
  const summary = project ? getProjectSummary(project) : null;
  const editableOldAmount = editingPayment
    ? moneyToNumber(editingPayment.amount)
    : 0;
  const maxAllowedAmount = summary
    ? summary.balanceAmount + editableOldAmount
    : 0;

  const requiresTransactionId = paymentMode !== "CASH";

  const submitPayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!project) {
      toast.error("Please select a project.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.error("Enter a valid payment amount.");
      return;
    }

    if (numericAmount > maxAllowedAmount + 0.01) {
      toast.error("Payment amount cannot be greater than the pending balance.");
      return;
    }

    if (requiresTransactionId && !transactionId.trim()) {
      toast.error("Transaction ID is required for non-cash payments.");
      return;
    }

    if (!paidAt) {
      toast.error("Please select the paid date.");
      return;
    }

    if (paidAt > getTodayDate()) {
      toast.error("Paid date cannot be in the future.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/payments", {
        method: editingPayment ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentId: editingPayment?.id,
          projectId: project.id,
          amount: numericAmount,
          paymentMode,
          transactionId: transactionId.trim() || null,
          receiptNumber: receiptNumber.trim() || null,
          paidAt,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error || "Failed to save payment.");
        return;
      }

      await onSuccess();
    } catch (error) {
      console.error("Payment submit error:", error);
      toast.error("Network error while saving payment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-999999999 flex items-center justify-center overflow-y-auto bg-slate-950/30 px-4 py-6">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              {editingPayment ? "Edit Payment" : "Add Payment"}
            </h2>
            <p className="text-sm text-slate-500">
              {editingPayment
                ? "Update the saved payment information."
                : "Record a new payment against an invoice."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submitPayment} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Project
            </label>
            <select
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              disabled={Boolean(selectedProject || editingPayment)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              <option value="">
                {payableProjects.length === 0 && !selectedProject
                  ? "No approved projects available"
                  : "Select project"}
              </option>

              {selectedProject &&
                !payableProjects.some((p) => p.id === selectedProject.id) && (
                  <option value={selectedProject.id}>
                    {selectedProject.projectCode} -{" "}
                    {selectedProject.customer.name}
                  </option>
                )}

              {payableProjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.projectCode} - {item.customer.name} -{" "}
                  {formatCurrency(item.balanceAmount)} balance
                </option>
              ))}
            </select>
          </div>

          {summary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <MiniInfo
                label={summary.invoice ? "Invoice" : "Quotation"}
                value={formatCurrency(summary.totalAmount)}
              />
              <MiniInfo
                label="Paid"
                value={formatCurrency(summary.paidAmount)}
              />
              <MiniInfo
                label={editingPayment ? "Max Edit" : "Balance"}
                value={formatCurrency(maxAllowedAmount)}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Amount
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Payment Mode
            </label>
            <select
              value={paymentMode}
              onChange={(event) =>
                setPaymentMode(event.target.value as PaymentMode)
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {PAYMENT_MODES.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Transaction / Cheque ID{" "}
              {requiresTransactionId && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={transactionId}
              onChange={(event) => setTransactionId(event.target.value)}
              placeholder={
                paymentMode === "CASH" ? "Optional for cash" : "Required"
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Receipt Number <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              value={receiptNumber}
              required
              maxLength={100}
              onChange={(event) => setReceiptNumber(event.target.value)}
              placeholder="Enter receipt number"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Paid Date
            </label>
            <input
              type="date"
              value={paidAt}
              max={getTodayDate()}
              onChange={(event) => setPaidAt(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#1d6fa4] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d6fa4]/90 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSubmitting
                ? "Saving..."
                : editingPayment
                  ? "Update Payment"
                  : "Save Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold text-slate-950">{value}</p>
    </div>
  );
}
