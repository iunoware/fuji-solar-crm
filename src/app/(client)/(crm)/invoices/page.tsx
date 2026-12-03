// src\app\(client)\(crm)\invoices\page.tsx

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import axios from "axios";
import {
  CheckCircle2,
  Clock3,
  Download,
  IndianRupee,
  Loader2,
  Pencil,
  ReceiptText,
  RotateCcw,
  Search,
  ShieldAlert,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

type InvoiceDisplayStatus =
  | "NOT_ENTERED"
  | "PENDING"
  | "PARTIALLY_PAID"
  | "PAID"
  | "CANCELLED";

interface InvoiceRow {
  projectId: string;
  projectCode: string;
  projectName: string;
  systemKw: number;
  projectStatus: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    currentStage: string;
    city: {
      id: string;
      name: string;
    };
  };
  quotation: {
    id: string;
    quotationNumber: string;
    finalAmount: number;
    status: string;
  } | null;
  invoice: {
    id: string;
    invoiceNumber: string;
    amount: number;
    discountAmount: number;
    invoiceDate: string | null;
    status: string;
    displayStatus: InvoiceDisplayStatus;
    createdAt: string;
    updatedAt: string;
  } | null;
  paidAmount: number;
  balanceAmount: number;
  invoiceStatus: InvoiceDisplayStatus;
}

interface CityOption {
  id: string;
  name: string;
}

interface Summary {
  totalProjects: number;
  invoiceEntered: number;
  invoicePendingEntry: number;
  paymentPending: number;
  partiallyPaid: number;
  fullyPaid: number;
  cancelled: number;
  totalInvoiceAmount: number;
  totalPaidAmount: number;
  totalBalanceAmount: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

interface InvoiceApiResponse {
  invoices: InvoiceRow[];
  summary: Summary;
  cities: CityOption[];
  stages: string[];
  statuses: InvoiceDisplayStatus[];
  pagination: Pagination;
}

const API = {
  invoices: "/api/invoices",
  invoiceById: (id: string) => `/api/invoices/${id}`,
};

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

const statusLabel: Record<InvoiceDisplayStatus, string> = {
  NOT_ENTERED: "NOT ENTERED",
  PENDING: "PENDING",
  PARTIALLY_PAID: "PARTIALLY PAID",
  PAID: "PAID",
  CANCELLED: "CANCELLED",
};

const stageLabel: Record<string, string> = {
  INVOICE_GENERATED: "Invoice Generated",
  PAYMENT_RECEIVED: "Payment Received",
  INSTALLATION_IN_PROGRESS: "Installation In Progress",
  INSTALLATION_COMPLETED: "Installation Completed",
  RECONCILIATION_PENDING: "Reconciliation Pending",
  SERVICE_MAINTENANCE: "Service / Maintenance",
};

function formatCurrency(value: number | null | undefined) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateInput(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error;

    if (typeof message === "string") return message;
  }

  return error instanceof Error ? error.message : "Something went wrong";
}

function getInvoiceBadgeClasses(status: InvoiceDisplayStatus) {
  switch (status) {
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "PARTIALLY_PAID":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "CANCELLED":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
      <div>
        <p className="text-xs font-medium text-gray-400">{title}</p>
        <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
      </div>

      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
      >
        <Icon size={20} />
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white ${className}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Modal({
  title,
  children,
  onClose,
  maxWidthClass = "max-w-md",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
}) {
  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
      <div
        className={`max-h-[92vh] scrollbar-none w-full overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6 ${maxWidthClass}`}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-gray-700">{children}</label>
  );
}

function ReadOnlyValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-xs font-semibold text-gray-900">{value || "—"}</p>
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalProjects: 0,
    invoiceEntered: 0,
    invoicePendingEntry: 0,
    paymentPending: 0,
    partiallyPaid: 0,
    fullyPaid: 0,
    cancelled: 0,
    totalInvoiceAmount: 0,
    totalPaidAmount: 0,
    totalBalanceAmount: 0,
  });

  const [cities, setCities] = useState<CityOption[]>([]);
  const [stages, setStages] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<InvoiceDisplayStatus[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 1,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedInvoiceRow, setSelectedInvoiceRow] = useState<InvoiceRow | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceAmount, setInvoiceAmount] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [discountType, setDiscountType] = useState<"AMOUNT" | "PERCENT">("AMOUNT");
  const [discountValue, setDiscountValue] = useState("");

  const fetchInvoices = useCallback(async () => {
    const response = await axios.get<InvoiceApiResponse>(API.invoices, {
      params: {
        search: searchQuery,
        city: cityFilter,
        stage: stageFilter,
        status: statusFilter,
        page: pagination.page,
        limit: pagination.limit,
      },
    });

    setInvoices(response.data.invoices || []);
    setSummary(response.data.summary);
    setCities(response.data.cities || []);
    setStages(response.data.stages || []);
    setStatuses(response.data.statuses || []);
    setPagination(response.data.pagination);
  }, [
    searchQuery,
    cityFilter,
    stageFilter,
    statusFilter,
    pagination.page,
    pagination.limit,
  ]);

  // const loadInitialData = useCallback(async () => {
  //   setIsLoading(true);

  //   try {
  //     await fetchInvoices();
  //   } catch (error) {
  //     toast.error(getErrorMessage(error));
  //   } finally {
  //     setIsLoading(false);
  //   }
  // }, [fetchInvoices]);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);

    try {
      await fetchInvoices();
      setAccessDenied(false);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (error.response?.status === 403) {
          setAccessDenied(true);
          return;
        }
      }

      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [fetchInvoices]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [searchQuery, cityFilter, stageFilter, statusFilter]);

  const invoiceRowsCountText = useMemo(() => {
    if (pagination.totalCount === 1) return "1 invoice record";
    return `${pagination.totalCount} invoice records`;
  }, [pagination.totalCount]);

  // Discount calculation (shown live in the modal)
  const grossAmount = Number(invoiceAmount) || 0;
  const discountNumber = Number(discountValue) || 0;
  const discountInRupees =
    Math.round(
      (discountType === "PERCENT"
        ? (grossAmount * discountNumber) / 100
        : discountNumber) * 100,
    ) / 100;
  const finalAmount = Math.max(grossAmount - discountInRupees, 0);

  function clearFilters() {
    setSearchQuery("");
    setCityFilter("All");
    setStageFilter("All");
    setStatusFilter("All");
  }

  // async function handleRefresh() {
  //   setIsRefreshing(true);

  //   try {
  //     await fetchInvoices();
  //     toast.success("Invoices refreshed");
  //   } catch (error) {
  //     toast.error(getErrorMessage(error));
  //   } finally {
  //     setIsRefreshing(false);
  //   }
  // }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await fetchInvoices();
      setAccessDenied(false);
      toast.success("Invoices refreshed");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (error.response?.status === 403) {
          setAccessDenied(true);
          return;
        }
      }

      toast.error(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  function openInvoiceModal(row: InvoiceRow) {
    setSelectedInvoiceRow(row);
    setInvoiceNumber(row.invoice?.invoiceNumber || "");
    // setInvoiceAmount(row.invoice ? String(row.invoice.amount) : "");
    // Show the amount before discount, so the user can change the discount again
    setInvoiceAmount(
      row.invoice
        ? String(
            Math.round((row.invoice.amount + row.invoice.discountAmount) * 100) / 100,
          )
        : "",
    );
    setDiscountType("AMOUNT");
    setDiscountValue(
      row.invoice && row.invoice.discountAmount > 0
        ? String(row.invoice.discountAmount)
        : "",
    );
    setInvoiceDate(
      row.invoice?.invoiceDate
        ? formatDateInput(row.invoice.invoiceDate)
        : formatDateInput(new Date().toISOString()),
    );
    setInvoiceModalOpen(true);
  }

  async function handleExportInvoices() {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        city: cityFilter,
        stage: stageFilter,
        status: statusFilter,
      });

      const response = await fetch(`/api/invoices/export?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to download invoice data");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      const todayStr = new Date().toISOString().slice(0, 10);
      const fileName = fileNameMatch?.[1] ?? `FUJI-SOLAR-Invoices-${todayStr}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("Invoice data downloaded successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to download invoice data");
    } finally {
      setIsExporting(false);
    }
  }

  function closeInvoiceModal() {
    if (isSubmitting) return;

    setInvoiceModalOpen(false);
    setSelectedInvoiceRow(null);
    setInvoiceNumber("");
    setInvoiceAmount("");
    setInvoiceDate("");
    setDiscountType("AMOUNT");
    setDiscountValue("");
  }

  async function handleSaveInvoice() {
    if (!selectedInvoiceRow) return;

    const trimmedInvoiceNumber = invoiceNumber.trim();
    const amount = Number(invoiceAmount);

    if (!trimmedInvoiceNumber) {
      toast.error("Enter invoice number");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid invoice amount");
      return;
    }

    if (discountType === "PERCENT" && discountNumber > 100) {
      toast.error("Percentage cannot be more than 100");
      return;
    }

    if (discountInRupees < 0 || discountInRupees >= amount) {
      toast.error("Discount must be less than the invoice amount");
      return;
    }

    if (!invoiceDate) {
      toast.error("Select invoice date");
      return;
    }

    if (!selectedInvoiceRow.projectId) {
      toast.error("Project is required to save an invoice");
      return;
    }

    if (!selectedInvoiceRow.quotation?.id) {
      toast.error("Approved quotation is required to save an invoice");
      return;
    }

    setIsSubmitting(true);

    try {
      if (selectedInvoiceRow.invoice?.id) {
        await axios.patch(API.invoiceById(selectedInvoiceRow.invoice.id), {
          invoiceNumber: trimmedInvoiceNumber,
          amount,
          discountAmount: discountInRupees,
          invoiceDate,
        });

        toast.success("Invoice updated successfully");
      } else {
        await axios.post(API.invoices, {
          projectId: selectedInvoiceRow.projectId,
          invoiceNumber: trimmedInvoiceNumber,
          amount,
          discountAmount: discountInRupees,
          invoiceDate,
        });

        toast.success("Invoice saved successfully");
      }

      await fetchInvoices();
      closeInvoiceModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (accessDenied) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-10 text-slate-900 scheme:light">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={24} />
          </div>

          <h1 className="text-lg font-bold text-slate-950">Access denied</h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            You don&apos;t have permission to access the Invoices page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 md:pt-4">
      <section className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Invoice Entered"
            value={String(summary.invoiceEntered)}
            icon={ReceiptText}
            iconClassName="bg-blue-50 text-blue-700"
          />

          <SummaryCard
            title="Pending Entry"
            value={String(summary.invoicePendingEntry)}
            icon={TriangleAlert}
            iconClassName="bg-amber-50 text-amber-700"
          />

          <SummaryCard
            title="Total Invoice Value"
            value={formatCurrency(summary.totalInvoiceAmount)}
            icon={IndianRupee}
            iconClassName="bg-emerald-50 text-emerald-700"
          />

          <SummaryCard
            title="Balance Amount"
            value={formatCurrency(summary.totalBalanceAmount)}
            icon={Clock3}
            iconClassName="bg-red-50 text-red-700"
          />
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex flex-col">
                <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
                  Invoices
                </h2>
                <span className="mt-1 text-xs text-gray-400">
                  Manage invoice number, invoice amount and payment status
                </span>
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                <button
                  type="button"
                  onClick={() => void handleExportInvoices()}
                  disabled={isExporting}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <Loader2 size={14} className="animate-spin text-[#1d6fa4]" />
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} className="text-gray-600" />
                      <span>Download / Export</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
                  Refresh
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search customer, phone, project or invoice..."
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <FilterSelect
                value={cityFilter}
                onChange={setCityFilter}
                options={[
                  { value: "All", label: "All Cities" },
                  ...cities.map((city) => ({
                    value: city.id,
                    label: city.name,
                  })),
                ]}
              />

              <FilterSelect
                value={stageFilter}
                onChange={setStageFilter}
                options={[
                  { value: "All", label: "All Stages" },
                  ...stages.map((stage) => ({
                    value: stage,
                    label: stageLabel[stage] || stage,
                  })),
                ]}
              />

              <div className="flex gap-2">
                <FilterSelect
                  value={statusFilter}
                  onChange={setStatusFilter}
                  className="flex-1"
                  options={[
                    { value: "All", label: "All Status" },
                    ...statuses.map((status) => ({
                      value: status,
                      label: statusLabel[status],
                    })),
                  ]}
                />

                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800"
                  title="Clear filters"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-gray-500">
                {invoiceRowsCountText}
              </span>

              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <CheckCircle2 size={13} />
                Finance overview
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
            {isLoading ? (
              <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
                <Loader2 className="mr-2 animate-spin" size={18} />
                Loading invoices...
              </div>
            ) : invoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
                <ReceiptText size={30} className="mb-3 text-gray-300" />
                <span className="mb-1 text-xs font-medium text-gray-400">
                  No invoice records found
                </span>
                <span className="text-[11px] text-gray-400">
                  Invoice-stage projects will appear here
                </span>
              </div>
            ) : (
              <table className="w-full min-w-350 border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                  <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                    {[
                      "Customer",
                      "Phone",
                      "City",
                      "Project",
                      "System KW",
                      "Stage",
                      "Invoice No",
                      "Invoice Amount",
                      "Discount",
                      "Paid",
                      "Balance",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className={`min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 ${
                          heading === "Actions" ? "text-center" : ""
                        }`}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {invoices.map((row) => (
                    <tr
                      key={row.projectId}
                      onClick={() => openInvoiceModal(row)}
                      className="transition-colors cursor-pointer duration-150 hover:bg-gray-50/80"
                    >
                      <td className="px-4 py-3 text-nowrap text-sm font-semibold text-gray-900">
                        {row.customer.name}
                      </td>

                      <td className="px-4 py-3 text-xs font-semibold text-gray-600">
                        {row.customer.phone}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block text-nowrap rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          {row.customer.city.name}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-xs font-bold text-gray-900">
                          {row.projectCode}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-gray-400">
                          {row.projectName}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-gray-900">
                        {/* {row.systemKw.toLocaleString("en-IN")} */}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block text-nowrap rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                          {stageLabel[row.customer.currentStage] ||
                            row.customer.currentStage}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-xs font-bold text-gray-900">
                          {row.invoice?.invoiceNumber || "—"}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-gray-400">
                          {formatDate(row.invoice?.invoiceDate)}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-gray-900">
                        {row.invoice ? formatCurrency(row.invoice.amount) : "—"}
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-gray-900">
                        {row.invoice && row.invoice.discountAmount > 0
                          ? formatCurrency(row.invoice.discountAmount)
                          : "—"}
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-emerald-600">
                        {formatCurrency(row.paidAmount)}
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-red-600">
                        {row.invoice ? formatCurrency(row.balanceAmount) : "—"}
                      </td>

                      <td className="px-4 py-3 text-nowrap">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getInvoiceBadgeClasses(
                            row.invoiceStatus,
                          )}`}
                        >
                          {statusLabel[row.invoiceStatus]}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            title={row.invoice ? "Update Invoice" : "Enter Invoice"}
                            onClick={() => openInvoiceModal(row)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-blue-600 transition-colors hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-medium text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    page: Math.max(prev.page - 1, 1),
                  }))
                }
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    page: Math.min(prev.page + 1, prev.totalPages),
                  }))
                }
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </section>

      {invoiceModalOpen && selectedInvoiceRow && (
        <Modal
          title={selectedInvoiceRow.invoice ? "Update Invoice" : "Enter Invoice"}
          maxWidthClass="max-w-2xl"
          onClose={closeInvoiceModal}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-2">
              <ReadOnlyValue label="Customer" value={selectedInvoiceRow.customer.name} />
              <ReadOnlyValue label="Phone" value={selectedInvoiceRow.customer.phone} />
              <ReadOnlyValue label="City" value={selectedInvoiceRow.customer.city.name} />
              <ReadOnlyValue
                label="Project Code"
                value={selectedInvoiceRow.projectCode}
              />
              <ReadOnlyValue
                label="Project Name"
                value={selectedInvoiceRow.projectName}
              />
              <ReadOnlyValue
                label="Current Stage"
                value={
                  stageLabel[selectedInvoiceRow.customer.currentStage] ||
                  selectedInvoiceRow.customer.currentStage
                }
              />
            </div>

            <div>
              <Label>Invoice Number</Label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(event) => setInvoiceNumber(event.target.value)}
                placeholder="Enter invoice number"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              {/* <Label>Invoice Amount (after tax)</Label> */}
              <Label>Invoice Amount (before discount)</Label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={invoiceAmount}
                onChange={(event) => setInvoiceAmount(event.target.value)}
                placeholder="Enter invoice amount"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Discount (optional)</Label>
              <div className="flex gap-2">
                <select
                  value={discountType}
                  onChange={(event) =>
                    setDiscountType(event.target.value as "AMOUNT" | "PERCENT")
                  }
                  className="w-32 shrink-0 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4]"
                >
                  <option value="AMOUNT">Amount (₹)</option>
                  <option value="PERCENT">Percent (%)</option>
                </select>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountValue}
                  onChange={(event) => setDiscountValue(event.target.value)}
                  placeholder={discountType === "PERCENT" ? "e.g. 2" : "e.g. 2000"}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <Label>Final Amount (after discount)</Label>
              <input
                type="text"
                value={formatCurrency(finalAmount)}
                disabled
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Invoice Date</Label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(event) => setInvoiceDate(event.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            {selectedInvoiceRow.invoice && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-3">
                <ReadOnlyValue
                  label="Paid Amount"
                  value={formatCurrency(selectedInvoiceRow.paidAmount)}
                />
                <ReadOnlyValue
                  label="Balance Amount"
                  value={formatCurrency(selectedInvoiceRow.balanceAmount)}
                />
                <ReadOnlyValue
                  label="Invoice Date"
                  value={formatDate(selectedInvoiceRow.invoice.invoiceDate)}
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <SecondaryButton onClick={closeInvoiceModal} disabled={isSubmitting}>
              Cancel
            </SecondaryButton>

            <PrimaryButton
              onClick={() => void handleSaveInvoice()}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Save Invoice
            </PrimaryButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
