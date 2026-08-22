"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ChevronDown,
  CircleX,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  IndianRupee,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
  Truck,
  Warehouse,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

type InventoryStatusFilter = "all" | "active" | "inactive";

type StockStatusFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";

type StockStatus = "IN STOCK" | "LOW STOCK" | "OUT OF STOCK" | "INACTIVE";

type TransactionType = "STOCK_IN" | "ISSUE" | "RETURN" | "ADJUSTMENT";

type ManageOperation = TransactionType | "EDIT_DETAILS";

interface MaterialCategory {
  id: string;
  name: string;
}

interface MaterialBrand {
  id: string;
  name: string;
}

interface Material {
  id: string;
  name: string;
  unit: string;
  isActive: boolean;
  category: MaterialCategory;
  brand: MaterialBrand;
}

interface InventoryItem {
  id: string;
  materialId: string;
  quantity: number;
  minimumStock: number;
  purchaseCost: number | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;

  deletedAt?: string | null;
  deleteReason?: string | null;

  deletedBy?: {
    id?: string;
    name: string;
  } | null;

  material: Material;
}

interface InventoryListResponse {
  inventory: unknown[];
}

interface ProjectOption {
  id: string;
  projectCode: string;
  projectName: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    cityName: string;
  };
}

interface MaterialIssueReference {
  id: string;
  issueNumber: string;
  deliveryPersonName: string | null;
  deliveryPersonPhone: string | null;
  deliveryVehicleNo: string | null;
  deliveryAddress: string | null;
  receivedByName: string | null;
  receivedByPhone: string | null;

  project: {
    id: string;
    projectCode: string;
    projectName: string;
  };
}

interface InventoryTransaction {
  id: string;
  inventoryId: string;
  materialIssueId?: string | null;
  materialIssue?: MaterialIssueReference | null;
  type: TransactionType;
  quantity: number;
  remarks: string | null;
  createdAt: string;

  createdBy: {
    id?: string;
    name: string;
  } | null;

  inventory: {
    id: string;
    material: Material;
  };
}

const API = {
  inventory: "/api/inventory",
  deletedInventory: "/api/inventory/deleted",
  materials: "/api/materials",
  projects: "/api/projects",
  materialIssues: "/api/material-issues",
  inventoryPdfExport: "/api/inventory/export/pdf",

  inventoryById: (id: string) => `/api/inventory/${id}`,

  transaction: (id: string) => `/api/inventory/${id}/transaction`,

  itemTransactions: (id: string) => `/api/inventory/${id}/transactions`,

  allTransactions: "/api/inventory/transaction",
};

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

const OPERATION_OPTIONS: Array<{
  value: ManageOperation;
  label: string;
}> = [
  {
    value: "STOCK_IN",
    label: "Add Stock",
  },
  {
    value: "ISSUE",
    label: "Issue Stock",
  },
  {
    value: "RETURN",
    label: "Return Stock",
  },
  {
    value: "ADJUSTMENT",
    label: "Adjust Stock",
  },
  {
    value: "EDIT_DETAILS",
    label: "Edit Inventory Details",
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

function getText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function extractArray<T>(payload: unknown, possibleKeys: string[]): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (!isRecord(payload)) {
    return [];
  }

  for (const key of possibleKeys) {
    const value = payload[key];

    if (Array.isArray(value)) {
      return value as T[];
    }
  }

  return [];
}

function normalizeCategory(raw: unknown): MaterialCategory {
  const category = isRecord(raw) ? raw : {};

  return {
    id: getText(category.id),
    name: getText(category.name),
  };
}

function normalizeBrand(raw: unknown): MaterialBrand {
  const brand = isRecord(raw) ? raw : {};

  return {
    id: getText(brand.id),
    name: getText(brand.name),
  };
}

function normalizeMaterial(raw: unknown): Material {
  const material = isRecord(raw) ? raw : {};

  return {
    id: getText(material.id),
    name: getText(material.name),
    unit: getText(material.unit),
    isActive: material.isActive !== false,
    category: normalizeCategory(material.category),
    brand: normalizeBrand(material.brand),
  };
}

function normalizeInventoryItem(raw: unknown): InventoryItem {
  const item = isRecord(raw) ? raw : {};
  const material = normalizeMaterial(item.material);

  return {
    id: getText(item.id),

    materialId: getText(item.materialId, material.id),

    quantity: toNumber(item.quantity),

    minimumStock: toNumber(item.minimumStock),

    purchaseCost:
      item.purchaseCost === null || item.purchaseCost === undefined
        ? null
        : toNumber(item.purchaseCost),

    isActive: item.isActive !== false,

    createdAt: getText(item.createdAt) || undefined,

    updatedAt: getText(item.updatedAt) || undefined,

    deletedAt: getText(item.deletedAt) || null,

    deleteReason: typeof item.deleteReason === "string" ? item.deleteReason : null,

    deletedBy: isRecord(item.deletedBy)
      ? {
          id: getText(item.deletedBy.id) || undefined,

          name: getText(item.deletedBy.name, "Unknown user"),
        }
      : null,

    material,
  };
}

function normalizeProject(raw: unknown): ProjectOption {
  const project = isRecord(raw) ? raw : {};
  const customer = isRecord(project.customer) ? project.customer : {};
  const city = isRecord(customer.city) ? customer.city : {};

  return {
    id: getText(project.id),
    projectCode: getText(project.projectCode),
    projectName: getText(project.projectName),
    customer: {
      name: getText(customer.name),
      phone: getText(customer.phone),
      address: getText(customer.address),
      cityName: getText(city.name),
    },
  };
}

function normalizeMaterialIssueReference(raw: unknown): MaterialIssueReference | null {
  if (!isRecord(raw)) {
    return null;
  }

  const project = isRecord(raw.project) ? raw.project : {};

  return {
    id: getText(raw.id),
    issueNumber: getText(raw.issueNumber),
    deliveryPersonName:
      typeof raw.deliveryPersonName === "string" ? raw.deliveryPersonName : null,
    deliveryPersonPhone:
      typeof raw.deliveryPersonPhone === "string" ? raw.deliveryPersonPhone : null,
    deliveryVehicleNo:
      typeof raw.deliveryVehicleNo === "string" ? raw.deliveryVehicleNo : null,
    deliveryAddress: typeof raw.deliveryAddress === "string" ? raw.deliveryAddress : null,
    receivedByName: typeof raw.receivedByName === "string" ? raw.receivedByName : null,
    receivedByPhone: typeof raw.receivedByPhone === "string" ? raw.receivedByPhone : null,

    project: {
      id: getText(project.id),

      projectCode: getText(project.projectCode),

      projectName: getText(project.projectName),
    },
  };
}

function normalizeTransaction(
  raw: unknown,
  fallbackItem: InventoryItem | null = null,
): InventoryTransaction {
  const transaction = isRecord(raw) ? raw : {};

  const rawInventory = isRecord(transaction.inventory) ? transaction.inventory : {};

  const rawCreatedBy = isRecord(transaction.createdBy) ? transaction.createdBy : null;

  const inventory = fallbackItem
    ? {
        id: fallbackItem.id,
        material: fallbackItem.material,
      }
    : {
        id: getText(rawInventory.id, getText(transaction.inventoryId)),

        material: normalizeMaterial(rawInventory.material),
      };

  return {
    id: getText(transaction.id),

    inventoryId: getText(transaction.inventoryId, inventory.id),

    materialIssueId:
      typeof transaction.materialIssueId === "string"
        ? transaction.materialIssueId
        : null,

    materialIssue: normalizeMaterialIssueReference(transaction.materialIssue),

    type: getText(transaction.type) as TransactionType,

    quantity: toNumber(transaction.quantity),

    remarks: typeof transaction.remarks === "string" ? transaction.remarks : null,

    createdAt: getText(transaction.createdAt),

    createdBy: rawCreatedBy
      ? {
          id: getText(rawCreatedBy.id) || undefined,

          name: getText(rawCreatedBy.name, "Unknown user"),
        }
      : null,

    inventory,
  };
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",

    headers: {
      ...(init?.body
        ? {
            "Content-Type": "application/json",
          }
        : {}),

      ...init?.headers,
    },
  });

  const text = await response.text();

  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : isRecord(payload) && typeof payload.message === "string"
          ? payload.message
          : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return payload as T;
}

function formatCurrency(value: number | null) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

function getStockStatus(item: InventoryItem): StockStatus {
  if (!item.isActive) {
    return "INACTIVE";
  }

  if (item.quantity <= 0) {
    return "OUT OF STOCK";
  }

  if (item.quantity <= item.minimumStock) {
    return "LOW STOCK";
  }

  return "IN STOCK";
}

function getStockBadgeClasses(status: StockStatus) {
  switch (status) {
    case "IN STOCK":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "LOW STOCK":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "OUT OF STOCK":
      return "border-red-200 bg-red-50 text-red-700";

    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function getTransactionBadgeClasses(type: TransactionType) {
  switch (type) {
    case "STOCK_IN":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "ISSUE":
      return "border-red-200 bg-red-50 text-red-700";

    case "RETURN":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}

function getTransactionLabel(type: TransactionType) {
  switch (type) {
    case "STOCK_IN":
      return "STOCK IN";

    case "ISSUE":
      return "ISSUE";

    case "RETURN":
      return "RETURN";

    case "ADJUSTMENT":
      return "ADJUSTMENT";
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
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
  options: Array<{
    value: string;
    label: string;
  }>;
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
        className={`scrollbar-none max-h-[92vh] w-full overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6 ${maxWidthClass}`}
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

function ReadOnlyInput({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>

      <input
        type="text"
        value={value}
        readOnly
        className={`${INPUT_CLASS} cursor-not-allowed bg-gray-100 font-semibold ${
          danger ? "border-red-300 text-red-600" : "text-gray-700"
        }`}
      />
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

function escapeCsvValue(value: unknown) {
  const text = String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
}

function getDownloadDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  const [deletedInventory, setDeletedInventory] = useState<InventoryItem[]>([]);

  const [materials, setMaterials] = useState<Material[]>([]);

  const [projects, setProjects] = useState<ProjectOption[]>([]);

  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

  const [isDownloading, setIsDownloading] = useState<"csv" | "pdf" | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>("all");

  const [stockStatusFilter, setStockStatusFilter] = useState<StockStatusFilter>("all");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [brandFilter, setBrandFilter] = useState("all");

  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [createMaterialSearch, setCreateMaterialSearch] = useState("");

  const [createMaterialId, setCreateMaterialId] = useState("");

  const [openingQuantity, setOpeningQuantity] = useState("");

  const [createMinimumStock, setCreateMinimumStock] = useState("");

  const [createPurchaseCost, setCreatePurchaseCost] = useState("");

  const [createRemarks, setCreateRemarks] = useState("");

  const [manageModalOpen, setManageModalOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const [manageOperation, setManageOperation] = useState<ManageOperation>("STOCK_IN");

  const [manageQuantity, setManageQuantity] = useState("");

  const [actualQuantity, setActualQuantity] = useState("");

  const [managePurchaseCost, setManagePurchaseCost] = useState("");

  const [manageMinimumStock, setManageMinimumStock] = useState("");

  const [manageIsActive, setManageIsActive] = useState(true);

  const [manageRemarks, setManageRemarks] = useState("");

  const [issueProjectId, setIssueProjectId] = useState("");
  const [deliveryPersonName, setDeliveryPersonName] = useState("");
  const [deliveryPersonPhone, setDeliveryPersonPhone] = useState("");
  const [deliveryVehicleNo, setDeliveryVehicleNo] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [receivedByName, setReceivedByName] = useState("");
  const [receivedByPhone, setReceivedByPhone] = useState("");

  // Dedicated Multi-Item Stock Out Modal States
  const [stockOutModalOpen, setStockOutModalOpen] = useState(false);
  const [stockOutProjectId, setStockOutProjectId] = useState("");
  const [stockOutDriverName, setStockOutDriverName] = useState("");
  const [stockOutDriverPhone, setStockOutDriverPhone] = useState("");
  const [stockOutVehicleNo, setStockOutVehicleNo] = useState("");
  const [stockOutDeliveryAddress, setStockOutDeliveryAddress] = useState("");
  const [stockOutReceiverName, setStockOutReceiverName] = useState("");
  const [stockOutReceiverPhone, setStockOutReceiverPhone] = useState("");
  const [stockOutRemarks, setStockOutRemarks] = useState("");
  const [stockOutItems, setStockOutItems] = useState<Array<{ inventoryId: string; quantity: string }>>([
    { inventoryId: "", quantity: "1" },
  ]);

  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  const [historyItem, setHistoryItem] = useState<InventoryItem | null>(null);

  const [historySearch, setHistorySearch] = useState("");

  const [historyTypeFilter, setHistoryTypeFilter] = useState("all");

  const [historyCategoryFilter, setHistoryCategoryFilter] = useState("all");

  const [historyBrandFilter, setHistoryBrandFilter] = useState("all");

  const [historyDateFrom, setHistoryDateFrom] = useState("");

  const [historyDateTo, setHistoryDateTo] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);

  const [deleteReason, setDeleteReason] = useState("");

  const [deletedModalOpen, setDeletedModalOpen] = useState(false);

  const [isDeletedLoading, setIsDeletedLoading] = useState(false);

  const fetchInventory = useCallback(async () => {
    const response = await apiRequest<InventoryListResponse>(API.inventory);

    const records = response.inventory
      .map(normalizeInventoryItem)
      .filter((item) => item.id && item.material.id);

    setInventory(records);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      const [inventoryResult, materialsResult, projectsResult] = await Promise.allSettled(
        [
          apiRequest<InventoryListResponse>(API.inventory),
          apiRequest<unknown>(API.materials),
          apiRequest<unknown>(API.projects),
        ],
      );

      if (!isMounted) {
        return;
      }

      if (inventoryResult.status === "fulfilled") {
        const inventoryRecords = inventoryResult.value.inventory
          .map(normalizeInventoryItem)
          .filter((item) => item.id && item.material.id);

        setInventory(inventoryRecords);
      } else {
        toast.error(getErrorMessage(inventoryResult.reason));
      }

      if (materialsResult.status === "fulfilled") {
        const materialRecords = extractArray<unknown>(materialsResult.value, [
          "materials",
          "items",
          "data",
        ])
          .map(normalizeMaterial)
          .filter((material) => material.id && material.isActive);

        setMaterials(materialRecords);
      } else {
        toast.error(getErrorMessage(materialsResult.reason));
      }

      if (projectsResult.status === "fulfilled") {
        const projectRecords = extractArray<unknown>(projectsResult.value, [
          "projects",
          "items",
          "data",
        ])
          .map(normalizeProject)
          .filter((project) => project.id)
          .sort((a, b) => a.projectCode.localeCompare(b.projectCode));

        setProjects(projectRecords);
      } else {
        toast.error(getErrorMessage(projectsResult.reason));
      }

      setIsLoading(false);
    }

    void loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const values = inventory.map((item) => item.material.category.name).filter(Boolean);

    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [inventory]);

  const brands = useMemo(() => {
    const values = inventory.map((item) => item.material.brand.name).filter(Boolean);

    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return inventory.filter((item) => {
      const stockStatus = getStockStatus(item);

      const matchesSearch =
        !normalizedSearch ||
        item.material.name.toLowerCase().includes(normalizedSearch) ||
        item.material.brand.name.toLowerCase().includes(normalizedSearch) ||
        item.material.category.name.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      const matchesStockStatus =
        stockStatusFilter === "all" ||
        (stockStatusFilter === "in-stock" && stockStatus === "IN STOCK") ||
        (stockStatusFilter === "low-stock" && stockStatus === "LOW STOCK") ||
        (stockStatusFilter === "out-of-stock" && stockStatus === "OUT OF STOCK");

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStockStatus &&
        (categoryFilter === "all" || item.material.category.name === categoryFilter) &&
        (brandFilter === "all" || item.material.brand.name === brandFilter)
      );
    });
  }, [
    inventory,
    searchQuery,
    statusFilter,
    stockStatusFilter,
    categoryFilter,
    brandFilter,
  ]);

  const summary = useMemo(() => {
    return inventory.reduce(
      (result, item) => {
        const status = getStockStatus(item);

        result.totalItems += 1;

        result.totalStockValue += item.quantity * (item.purchaseCost ?? 0);

        if (status === "LOW STOCK") {
          result.lowStockItems += 1;
        }

        if (status === "OUT OF STOCK") {
          result.outOfStockItems += 1;
        }

        return result;
      },
      {
        totalItems: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        totalStockValue: 0,
      },
    );
  }, [inventory]);

  const availableMaterials = useMemo(() => {
    const query = createMaterialSearch.trim().toLowerCase();

    return materials
      .filter((material) => {
        const alreadyExists = inventory.some((item) => item.materialId === material.id);

        if (alreadyExists) {
          return false;
        }

        if (!query) {
          return true;
        }

        return `${material.name} ${material.brand.name} ${material.category.name}`
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [materials, inventory, createMaterialSearch]);

  const selectedCreateMaterial = useMemo(
    () => materials.find((material) => material.id === createMaterialId) ?? null,
    [materials, createMaterialId],
  );

  const selectedIssueProject = useMemo(
    () => projects.find((project) => project.id === issueProjectId) ?? null,
    [projects, issueProjectId],
  );

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = historySearch.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const transactionDate = transaction.createdAt.slice(0, 10);

      const material = transaction.inventory.material;

      return (
        (!normalizedSearch ||
          material.name.toLowerCase().includes(normalizedSearch) ||
          material.brand.name.toLowerCase().includes(normalizedSearch) ||
          material.category.name.toLowerCase().includes(normalizedSearch) ||
          (transaction.remarks ?? "").toLowerCase().includes(normalizedSearch) ||
          (transaction.materialIssue?.issueNumber ?? "")
            .toLowerCase()
            .includes(normalizedSearch)) &&
        (historyTypeFilter === "all" || transaction.type === historyTypeFilter) &&
        (historyCategoryFilter === "all" ||
          material.category.name === historyCategoryFilter) &&
        (historyBrandFilter === "all" || material.brand.name === historyBrandFilter) &&
        (!historyDateFrom || transactionDate >= historyDateFrom) &&
        (!historyDateTo || transactionDate <= historyDateTo)
      );
    });
  }, [
    transactions,
    historySearch,
    historyTypeFilter,
    historyCategoryFilter,
    historyBrandFilter,
    historyDateFrom,
    historyDateTo,
  ]);

  const enteredManageQuantity = toNumber(manageQuantity);

  const enteredActualQuantity = toNumber(actualQuantity);

  const calculatedQuantity = useMemo(() => {
    if (!selectedItem) {
      return 0;
    }

    switch (manageOperation) {
      case "STOCK_IN":
      case "RETURN":
        return selectedItem.quantity + enteredManageQuantity;

      case "ISSUE":
        return selectedItem.quantity - enteredManageQuantity;

      case "ADJUSTMENT":
        return enteredActualQuantity;

      case "EDIT_DETAILS":
        return selectedItem.quantity;
    }
  }, [selectedItem, manageOperation, enteredManageQuantity, enteredActualQuantity]);

  const adjustmentDifference = selectedItem
    ? enteredActualQuantity - selectedItem.quantity
    : 0;

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setStockStatusFilter("all");
    setCategoryFilter("all");
    setBrandFilter("all");
  }

  function resetCreateForm() {
    setCreateMaterialSearch("");
    setCreateMaterialId("");
    setOpeningQuantity("");
    setCreateMinimumStock("");
    setCreatePurchaseCost("");
    setCreateRemarks("");
  }

  function closeCreateModal() {
    setCreateModalOpen(false);
    resetCreateForm();
  }

  async function handleCreateInventory() {
    const openingQty = toNumber(openingQuantity);

    const minimumStock = toNumber(createMinimumStock);

    const purchaseCost =
      createPurchaseCost.trim() === "" ? null : toNumber(createPurchaseCost);

    if (!createMaterialId) {
      toast.error("Select a material");
      return;
    }

    if (openingQty < 0) {
      toast.error("Opening quantity cannot be negative");
      return;
    }

    if (minimumStock < 0) {
      toast.error("Minimum stock cannot be negative");
      return;
    }

    if (purchaseCost !== null && purchaseCost < 0) {
      toast.error("Cost per piece cannot be negative");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest(API.inventory, {
        method: "POST",

        body: JSON.stringify({
          materialId: createMaterialId,
          openingQuantity: openingQty,
          minimumStock,
          purchaseCost,
          isActive: true,

          remarks: createRemarks.trim() || undefined,
        }),
      });

      await fetchInventory();

      toast.success("Inventory record created successfully");

      closeCreateModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetIssueFields() {
    setIssueProjectId("");
    setDeliveryPersonName("");
    setDeliveryPersonPhone("");
    setDeliveryVehicleNo("");
    setDeliveryAddress("");
    setReceivedByName("");
    setReceivedByPhone("");
  }

  function handleIssueProjectChange(projectId: string) {
    setIssueProjectId(projectId);

    const project = projects.find((item) => item.id === projectId);

    if (!project) {
      setDeliveryAddress("");
      setReceivedByName("");
      setReceivedByPhone("");
      return;
    }

    setDeliveryAddress(project.customer.address);
    setReceivedByName(project.customer.name);
    setReceivedByPhone(project.customer.phone);
  }

  function openManageModal(item: InventoryItem) {
    setSelectedItem(item);
    setManageOperation("STOCK_IN");
    setManageQuantity("");
    setActualQuantity("");

    setManagePurchaseCost(item.purchaseCost === null ? "" : String(item.purchaseCost));

    setManageMinimumStock(String(item.minimumStock));

    setManageIsActive(item.isActive);
    setManageRemarks("");
    resetIssueFields();
    setManageModalOpen(true);
  }

  function closeManageModal() {
    setManageModalOpen(false);
    setSelectedItem(null);
    setManageOperation("STOCK_IN");
    setManageQuantity("");
    setActualQuantity("");
    setManagePurchaseCost("");
    setManageMinimumStock("");
    setManageIsActive(true);
    setManageRemarks("");
    resetIssueFields();
  }

  function changeManageOperation(operation: ManageOperation) {
    if (!selectedItem) {
      return;
    }

    setManageOperation(operation);
    setManageQuantity("");
    setActualQuantity("");
    setManageRemarks("");
    resetIssueFields();

    setManagePurchaseCost(
      selectedItem.purchaseCost === null ? "" : String(selectedItem.purchaseCost),
    );

    setManageMinimumStock(String(selectedItem.minimumStock));

    setManageIsActive(selectedItem.isActive);
  }

  async function handleManageSubmit() {
    if (!selectedItem) {
      return;
    }

    if (manageOperation === "EDIT_DETAILS") {
      const minimumStock = toNumber(manageMinimumStock);

      const purchaseCost =
        managePurchaseCost.trim() === "" ? null : toNumber(managePurchaseCost);

      if (minimumStock < 0) {
        toast.error("Minimum stock cannot be negative");
        return;
      }

      if (purchaseCost !== null && purchaseCost < 0) {
        toast.error("Cost per piece cannot be negative");
        return;
      }

      setIsSubmitting(true);

      try {
        await apiRequest(API.inventoryById(selectedItem.id), {
          method: "PATCH",

          body: JSON.stringify({
            minimumStock,
            purchaseCost,
            isActive: manageIsActive,
          }),
        });

        await fetchInventory();

        toast.success("Inventory details updated successfully");

        closeManageModal();
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    if (manageOperation === "ISSUE") {
      const quantity = enteredManageQuantity;

      if (manageQuantity.trim() === "" || quantity <= 0) {
        toast.error("Quantity must be greater than zero");
        return;
      }

      if (quantity > selectedItem.quantity) {
        toast.error("Issue quantity cannot exceed the current stock");
        return;
      }

      if (!issueProjectId) {
        toast.error("Select a project");
        return;
      }

      if (!deliveryPersonName.trim()) {
        toast.error("Enter the delivery person's name");
        return;
      }

      if (!/^[6-9]\d{9}$/.test(deliveryPersonPhone.replace(/\D/g, ""))) {
        toast.error("Enter a valid delivery person phone number");
        return;
      }

      if (!deliveryVehicleNo.trim()) {
        toast.error("Enter the delivery vehicle number");
        return;
      }

      if (!deliveryAddress.trim()) {
        toast.error("Enter the delivery address");
        return;
      }

      if (!receivedByName.trim()) {
        toast.error("Enter the receiver's name");
        return;
      }

      if (!/^[6-9]\d{9}$/.test(receivedByPhone.replace(/\D/g, ""))) {
        toast.error("Enter a valid receiver phone number");
        return;
      }

      setIsSubmitting(true);

      try {
        await apiRequest(API.materialIssues, {
          method: "POST",
          body: JSON.stringify({
            projectId: issueProjectId,
            deliveryPersonName: deliveryPersonName.trim(),
            deliveryPersonPhone: deliveryPersonPhone.replace(/\D/g, ""),
            deliveryVehicleNo: deliveryVehicleNo.trim().toUpperCase(),
            deliveryAddress: deliveryAddress.trim(),
            receivedByName: receivedByName.trim(),
            receivedByPhone: receivedByPhone.replace(/\D/g, ""),
            remarks: manageRemarks.trim() || undefined,
            items: [
              {
                inventoryId: selectedItem.id,
                quantity,
              },
            ],
          }),
        });

        await fetchInventory();

        toast.success("Stock issued successfully");
        closeManageModal();
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    const isAdjustment = manageOperation === "ADJUSTMENT";

    const quantity = isAdjustment ? enteredActualQuantity : enteredManageQuantity;

    if (isAdjustment) {
      if (actualQuantity.trim() === "" || quantity < 0) {
        toast.error("Enter a valid actual quantity");
        return;
      }

      if (!manageRemarks.trim()) {
        toast.error("Enter the reason for the stock adjustment");
        return;
      }

      if (quantity === selectedItem.quantity) {
        toast.error("Actual quantity is the same as the current quantity");
        return;
      }
    } else {
      if (manageQuantity.trim() === "" || quantity <= 0) {
        toast.error("Quantity must be greater than zero");
        return;
      }

      if (manageOperation === "ISSUE" && quantity > selectedItem.quantity) {
        toast.error("Issue quantity cannot exceed the current stock");
        return;
      }

      if (manageOperation === "RETURN" && !manageRemarks.trim()) {
        toast.error("Remarks are required for this operation");
        return;
      }
    }

    const purchaseCost =
      managePurchaseCost.trim() === "" ? null : toNumber(managePurchaseCost);

    if (manageOperation === "STOCK_IN" && purchaseCost !== null && purchaseCost < 0) {
      toast.error("Cost per piece cannot be negative");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest(API.transaction(selectedItem.id), {
        method: "POST",

        body: JSON.stringify({
          type: manageOperation,
          quantity,

          remarks: manageRemarks.trim() || undefined,

          purchaseCost: manageOperation === "STOCK_IN" ? purchaseCost : undefined,
        }),
      });

      await fetchInventory();

      toast.success(
        manageOperation === "STOCK_IN"
          ? "Stock added successfully"
          : manageOperation === "ISSUE"
            ? "Stock issued successfully"
            : manageOperation === "RETURN"
              ? "Stock returned successfully"
              : "Stock adjusted successfully",
      );

      closeManageModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleMultiStockOutProjectChange(projectId: string) {
    setStockOutProjectId(projectId);
    const selected = projects.find((p) => p.id === projectId);
    if (selected) {
      setStockOutDeliveryAddress(selected.customer.address || "");
      setStockOutReceiverName(selected.customer.name || "");
      setStockOutReceiverPhone(selected.customer.phone || "");
    }
  }

  async function handleStockOutSubmit() {
    if (!stockOutProjectId) {
      toast.error("Please select a project for Stock Out");
      return;
    }
    if (!stockOutDriverName.trim()) {
      toast.error("Please enter the driver's name");
      return;
    }
    if (!stockOutDriverPhone.trim() || stockOutDriverPhone.length < 10) {
      toast.error("Please enter a valid 10-digit driver phone number");
      return;
    }
    if (!stockOutVehicleNo.trim()) {
      toast.error("Please enter the vehicle number");
      return;
    }
    if (!stockOutDeliveryAddress.trim()) {
      toast.error("Please enter the delivery address");
      return;
    }
    if (!stockOutReceiverName.trim()) {
      toast.error("Please enter the receiver's name");
      return;
    }
    if (!stockOutReceiverPhone.trim() || stockOutReceiverPhone.length < 10) {
      toast.error("Please enter a valid 10-digit receiver phone number");
      return;
    }

    const validItems = stockOutItems.filter(
      (item) => item.inventoryId && Number(item.quantity) > 0
    );

    if (validItems.length === 0) {
      toast.error("Please select at least one material with quantity > 0");
      return;
    }

    // Atomic stock check before sending request
    for (const item of validItems) {
      const inv = inventory.find((i) => i.id === item.inventoryId);
      if (!inv) {
        toast.error("Selected material not found in inventory");
        return;
      }
      const reqQty = Number(item.quantity);
      if (reqQty > inv.quantity) {
        toast.error(`Insufficient stock for ${inv.material.name}. Available: ${inv.quantity} ${inv.material.unit}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await apiRequest(API.materialIssues, {
        method: "POST",
        body: JSON.stringify({
          projectId: stockOutProjectId,
          deliveryPersonName: stockOutDriverName.trim(),
          deliveryPersonPhone: stockOutDriverPhone.replace(/\D/g, ""),
          deliveryVehicleNo: stockOutVehicleNo.trim().toUpperCase(),
          deliveryAddress: stockOutDeliveryAddress.trim(),
          receivedByName: stockOutReceiverName.trim(),
          receivedByPhone: stockOutReceiverPhone.replace(/\D/g, ""),
          remarks: stockOutRemarks.trim() || undefined,
          items: validItems.map((item) => ({
            inventoryId: item.inventoryId,
            quantity: Number(item.quantity),
          })),
        }),
      });

      await fetchInventory();
      toast.success("Stock Out recorded and materials dispatched!");
      setStockOutModalOpen(false);
      setStockOutItems([{ inventoryId: "", quantity: "1" }]);
      setStockOutProjectId("");
      setStockOutDriverName("");
      setStockOutDriverPhone("");
      setStockOutVehicleNo("");
      setStockOutDeliveryAddress("");
      setStockOutReceiverName("");
      setStockOutReceiverPhone("");
      setStockOutRemarks("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetHistoryFilters() {
    setHistorySearch("");
    setHistoryTypeFilter("all");
    setHistoryCategoryFilter("all");
    setHistoryBrandFilter("all");
    setHistoryDateFrom("");
    setHistoryDateTo("");
  }

  async function openHistory(item: InventoryItem | null = null) {
    setHistoryItem(item);
    resetHistoryFilters();
    setTransactions([]);
    setHistoryModalOpen(true);
    setIsHistoryLoading(true);

    try {
      const payload = await apiRequest<unknown>(
        item ? API.itemTransactions(item.id) : API.allTransactions,
      );

      const records = extractArray<unknown>(payload, ["transactions", "items", "data"])
        .map((transaction) => normalizeTransaction(transaction, item))
        .filter(
          (transaction) =>
            transaction.id &&
            transaction.inventory.id &&
            transaction.inventory.material.id,
        );

      setTransactions(records);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsHistoryLoading(false);
    }
  }

  function closeHistoryModal() {
    setHistoryModalOpen(false);
    setHistoryItem(null);
    setTransactions([]);
  }

  function openDeleteModal(item: InventoryItem) {
    setItemToDelete(item);
    setDeleteReason("");
    setDeleteModalOpen(true);
  }

  function closeDeleteModal() {
    setDeleteModalOpen(false);
    setItemToDelete(null);
    setDeleteReason("");
  }

  async function openDeletedInventoryModal() {
    setDeletedModalOpen(true);
    setDeletedInventory([]);
    setIsDeletedLoading(true);

    try {
      const response = await apiRequest<InventoryListResponse>(API.deletedInventory);

      const records = response.inventory
        .map(normalizeInventoryItem)
        .filter((item) => item.id && item.material.id);

      setDeletedInventory(records);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeletedLoading(false);
    }
  }

  function closeDeletedInventoryModal() {
    setDeletedModalOpen(false);
    setDeletedInventory([]);
  }

  async function handleDeleteInventory() {
    if (!itemToDelete) {
      return;
    }

    if (itemToDelete.quantity > 0) {
      toast.error("Set the stock quantity to zero before deleting this inventory item");
      return;
    }

    if (!deleteReason.trim()) {
      toast.error("Enter a reason for deleting this inventory item");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest(API.inventoryById(itemToDelete.id), {
        method: "DELETE",

        body: JSON.stringify({
          reason: deleteReason.trim(),
        }),
      });

      await fetchInventory();

      toast.success("Inventory item deleted successfully");

      closeDeleteModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCsvDownload() {
    if (filteredInventory.length === 0) {
      toast.error("No inventory records available to download");
      return;
    }

    setIsDownloading("csv");
    setDownloadMenuOpen(false);

    try {
      const headers = [
        "Material",
        "Category",
        "Brand",
        "Unit",
        "Current Quantity",
        "Minimum Stock",
        "Cost per Piece Before Tax",
        "Stock Value",
        "Stock Status",
      ];

      const rows = filteredInventory.map((item) => [
        item.material.name,
        item.material.category.name,
        item.material.brand.name,
        item.material.unit,
        item.quantity,
        item.minimumStock,
        item.purchaseCost ?? 0,
        item.quantity * (item.purchaseCost ?? 0),
        getStockStatus(item),
      ]);

      const csvContent = [
        headers.map(escapeCsvValue).join(","),
        ...rows.map((row) => row.map(escapeCsvValue).join(",")),
      ].join("\r\n");

      /*
       * The UTF-8 BOM helps Excel display text correctly,
       * including symbols and non-English characters.
       */
      const csvBlob = new Blob([`\uFEFF${csvContent}`], {
        type: "text/csv;charset=utf-8;",
      });

      const downloadUrl = URL.createObjectURL(csvBlob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `fuji_inventory_${getDownloadDate()}.csv`;

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);

      toast.success(`${filteredInventory.length} inventory records downloaded as CSV`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDownloading(null);
    }
  }

  async function handlePdfDownload() {
    if (filteredInventory.length === 0) {
      toast.error("No inventory records available to download");
      return;
    }

    setIsDownloading("pdf");
    setDownloadMenuOpen(false);

    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        status: statusFilter,
        stockStatus: stockStatusFilter,
        category: categoryFilter,
        brand: brandFilter,
      });

      const response = await fetch(`${API.inventoryPdfExport}?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;

        throw new Error(payload?.error || "Failed to download inventory PDF");
      }

      const pdfBlob = await response.blob();

      const disposition = response.headers.get("Content-Disposition");

      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);

      const fileName = fileNameMatch?.[1] ?? `fuji_inventory_${getDownloadDate()}.pdf`;

      const downloadUrl = URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = fileName;

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);

      toast.success(`${filteredInventory.length} inventory records downloaded as PDF`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDownloading(null);
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await fetchInventory();

      toast.success("Inventory refreshed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 md:pt-4">
      <section className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Inventory Items"
            value={String(summary.totalItems)}
            icon={Warehouse}
            iconClassName="bg-blue-50 text-blue-700"
          />

          <SummaryCard
            title="Low Stock Items"
            value={String(summary.lowStockItems)}
            icon={TriangleAlert}
            iconClassName="bg-amber-50 text-amber-700"
          />

          <SummaryCard
            title="Out of Stock Items"
            value={String(summary.outOfStockItems)}
            icon={CircleX}
            iconClassName="bg-red-50 text-red-700"
          />

          <SummaryCard
            title="Estimated Stock Value"
            value={formatCurrency(summary.totalStockValue)}
            icon={IndianRupee}
            iconClassName="bg-emerald-50 text-emerald-700"
          />
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex flex-col">
                <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
                  Inventory
                </h2>

                <span className="mt-1 text-xs text-gray-400">
                  Manage Madurai HQ material stock and transaction history
                </span>
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
                  Refresh
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDownloadMenuOpen((current) => !current)}
                    disabled={isDownloading !== null || filteredInventory.length === 0}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isDownloading ? (
                      <Loader2 size={14} className="animate-spin text-[#1d6fa4]" />
                    ) : (
                      <Download size={14} />
                    )}

                    {isDownloading === "csv"
                      ? "Downloading CSV..."
                      : isDownloading === "pdf"
                        ? "Downloading PDF..."
                        : "Download Inventory"}

                    {!isDownloading && <ChevronDown size={13} />}
                  </button>

                  {downloadMenuOpen && (
                    <>
                      <button
                        type="button"
                        aria-label="Close download menu"
                        onClick={() => setDownloadMenuOpen(false)}
                        className="fixed inset-0 z-20 cursor-default"
                      />

                      <div className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
                        <button
                          type="button"
                          onClick={handleCsvDownload}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-emerald-50"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                            <FileSpreadsheet size={16} />
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              Download CSV
                            </p>

                            <p className="mt-0.5 text-[10px] text-gray-400">
                              Open and edit in Excel
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handlePdfDownload()}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-red-50"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                            <FileText size={16} />
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              Download PDF
                            </p>

                            <p className="mt-0.5 text-[10px] text-gray-400">
                              Print or share report
                            </p>
                          </div>
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void openHistory()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <History size={14} />
                  Transaction History
                </button>

                <button
                  type="button"
                  onClick={() => void openDeletedInventoryModal()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
                >
                  <Trash2 size={14} />
                  Deleted Inventory
                </button>

                <button
                  type="button"
                  onClick={() => setStockOutModalOpen(true)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 shadow-sm"
                >
                  <Truck size={14} />
                  Stock Out
                </button>

                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
                >
                  <Plus size={14} />
                  Add Inventory
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-6">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search material, brand or category..."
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
                value={statusFilter}
                onChange={(value) => setStatusFilter(value as InventoryStatusFilter)}
                options={[
                  {
                    value: "all",
                    label: "All Status",
                  },
                  {
                    value: "active",
                    label: "Active",
                  },
                  {
                    value: "inactive",
                    label: "Inactive",
                  },
                ]}
              />

              <FilterSelect
                value={stockStatusFilter}
                onChange={(value) => setStockStatusFilter(value as StockStatusFilter)}
                options={[
                  {
                    value: "all",
                    label: "All Stock",
                  },
                  {
                    value: "in-stock",
                    label: "In Stock",
                  },
                  {
                    value: "low-stock",
                    label: "Low Stock",
                  },
                  {
                    value: "out-of-stock",
                    label: "Out of Stock",
                  },
                ]}
              />

              <FilterSelect
                value={categoryFilter}
                onChange={setCategoryFilter}
                options={[
                  {
                    value: "all",
                    label: "All Categories",
                  },

                  ...categories.map((category) => ({
                    value: category,
                    label: category,
                  })),
                ]}
              />

              <div className="flex gap-2">
                <FilterSelect
                  value={brandFilter}
                  onChange={setBrandFilter}
                  className="flex-1"
                  options={[
                    {
                      value: "all",
                      label: "All Brands",
                    },

                    ...brands.map((brand) => ({
                      value: brand,
                      label: brand,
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
                {filteredInventory.length} inventory records
              </span>

              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <Warehouse size={13} />
                Madurai HQ stock
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
            {isLoading ? (
              <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
                <Loader2 className="mr-2 animate-spin" size={18} />
                Loading inventory...
              </div>
            ) : filteredInventory.length === 0 ? (
              <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
                <Warehouse size={30} className="mb-3 text-gray-300" />

                <span className="mb-1 text-xs font-medium text-gray-400">
                  No inventory records found
                </span>

                <span className="text-[11px] text-gray-400">
                  Create an inventory record for an active material
                </span>
              </div>
            ) : (
              <table className="w-full min-w-330 border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                  <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                    {[
                      "Material",
                      "Category",
                      "Brand",
                      "Unit",
                      "Current Quantity",
                      "Minimum Stock",
                      "Cost per Piece Before Tax",
                      "Stock Value",
                      "Stock Status",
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
                  {filteredInventory.map((item) => {
                    const stockStatus = getStockStatus(item);

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors duration-150 hover:bg-gray-50/80"
                      >
                        <td className="px-4 py-3 text-nowrap text-sm font-semibold text-gray-900">
                          {item.material.name}
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-block text-nowrap rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            {item.material.category.name}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-block text-nowrap rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                            {item.material.brand.name}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-block text-nowrap rounded-md border border-pink-100 bg-pink-50 px-2.5 py-1 text-[11px] font-semibold text-pink-700">
                            {item.material.unit}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-sm font-bold text-gray-900">
                          {item.quantity.toLocaleString("en-IN")}
                        </td>

                        <td className="px-4 py-3 text-xs font-semibold text-gray-500">
                          {item.minimumStock.toLocaleString("en-IN")}
                        </td>

                        <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                          {formatCurrency(item.purchaseCost)}
                        </td>

                        <td className="px-4 py-3 text-xs font-bold text-gray-900">
                          {formatCurrency(item.quantity * (item.purchaseCost ?? 0))}
                        </td>

                        <td className="px-4 py-3 text-nowrap">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getStockBadgeClasses(
                              stockStatus,
                            )}`}
                          >
                            {stockStatus}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              title="Manage Stock"
                              onClick={() => openManageModal(item)}
                              className="flex cursor-pointer items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold"
                            >
                              <SlidersHorizontal size={15} color="blue" />
                            </button>

                            <button
                              type="button"
                              onClick={() => void openHistory(item)}
                              title="View History"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-violet-600 transition-colors hover:bg-violet-50"
                            >
                              <History size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openDeleteModal(item)}
                              title="Delete Inventory"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {createModalOpen && (
        <Modal title="Add Inventory" maxWidthClass="max-w-2xl" onClose={closeCreateModal}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label>Search Material</Label>

              <div className="relative mb-4">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={createMaterialSearch}
                  onChange={(event) => setCreateMaterialSearch(event.target.value)}
                  placeholder="Search material, brand or category..."
                  className={`${INPUT_CLASS} pl-9`}
                />
              </div>

              <Label>Select Material</Label>

              <select
                value={createMaterialId}
                onChange={(event) => setCreateMaterialId(event.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Select material</option>

                {availableMaterials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.name} — {material.brand.name} — {material.category.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedCreateMaterial && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-2">
                <ReadOnlyValue label="Material" value={selectedCreateMaterial.name} />

                <ReadOnlyValue
                  label="Category"
                  value={selectedCreateMaterial.category.name}
                />

                <ReadOnlyValue label="Brand" value={selectedCreateMaterial.brand.name} />

                <ReadOnlyValue label="Unit" value={selectedCreateMaterial.unit} />
              </div>
            )}

            <div>
              <Label>Opening Quantity</Label>

              <input
                type="number"
                min="0"
                value={openingQuantity}
                onChange={(event) => setOpeningQuantity(event.target.value)}
                placeholder="Enter opening quantity"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Minimum Stock</Label>

              <input
                type="number"
                min="0"
                value={createMinimumStock}
                onChange={(event) => setCreateMinimumStock(event.target.value)}
                placeholder="Enter minimum stock"
                className={INPUT_CLASS}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Cost per Piece Before Tax</Label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={createPurchaseCost}
                onChange={(event) => setCreatePurchaseCost(event.target.value)}
                placeholder="Enter cost per piece"
                className={INPUT_CLASS}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Opening Stock Remarks</Label>

              <textarea
                value={createRemarks}
                onChange={(event) => setCreateRemarks(event.target.value)}
                placeholder="Enter opening stock remarks..."
                rows={3}
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <SecondaryButton onClick={closeCreateModal} disabled={isSubmitting}>
              Cancel
            </SecondaryButton>

            <PrimaryButton
              onClick={() => void handleCreateInventory()}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Add Inventory
            </PrimaryButton>
          </div>
        </Modal>
      )}

      {manageModalOpen && selectedItem && (
        <Modal title="Manage Stock" maxWidthClass="max-w-2xl" onClose={closeManageModal}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-2">
              <ReadOnlyValue label="Material" value={selectedItem.material.name} />

              <ReadOnlyValue
                label="Category"
                value={selectedItem.material.category.name}
              />

              <ReadOnlyValue label="Brand" value={selectedItem.material.brand.name} />

              <ReadOnlyValue label="Unit" value={selectedItem.material.unit} />

              <ReadOnlyValue label="Warehouse" value="Madurai HQ" />

              <ReadOnlyValue
                label="Current Stock"
                value={`${selectedItem.quantity.toLocaleString("en-IN")} ${
                  selectedItem.material.unit
                }`}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Operation</Label>

              <select
                value={manageOperation}
                onChange={(event) =>
                  changeManageOperation(event.target.value as ManageOperation)
                }
                className={INPUT_CLASS}
              >
                {OPERATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {manageOperation === "EDIT_DETAILS" ? (
              <>
                <div>
                  <Label>Cost per Piece Before Tax</Label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={managePurchaseCost}
                    onChange={(event) => setManagePurchaseCost(event.target.value)}
                    placeholder="Enter cost per piece"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <Label>Minimum Stock</Label>

                  <input
                    type="number"
                    min="0"
                    value={manageMinimumStock}
                    onChange={(event) => setManageMinimumStock(event.target.value)}
                    placeholder="Enter minimum stock"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={manageIsActive}
                      onChange={(event) => setManageIsActive(event.target.checked)}
                      className="h-4 w-4"
                    />
                    Inventory item is active
                  </label>
                </div>
              </>
            ) : (
              <>
                {manageOperation === "ADJUSTMENT" ? (
                  <div>
                    <Label>Actual Counted Quantity</Label>

                    <input
                      type="number"
                      min="0"
                      value={actualQuantity}
                      onChange={(event) => setActualQuantity(event.target.value)}
                      placeholder="Enter actual quantity"
                      className={INPUT_CLASS}
                    />
                  </div>
                ) : (
                  <div>
                    <Label>
                      {manageOperation === "STOCK_IN"
                        ? "Quantity to Add"
                        : manageOperation === "ISSUE"
                          ? "Quantity to Issue"
                          : "Quantity Returned"}
                    </Label>

                    <input
                      type="number"
                      min="0"
                      value={manageQuantity}
                      onChange={(event) => setManageQuantity(event.target.value)}
                      placeholder="Enter quantity"
                      className={INPUT_CLASS}
                    />
                  </div>
                )}

                <ReadOnlyInput
                  label={
                    manageOperation === "ADJUSTMENT"
                      ? "Difference"
                      : manageOperation === "ISSUE"
                        ? "Remaining Quantity"
                        : "New Quantity"
                  }
                  value={
                    manageOperation === "ADJUSTMENT"
                      ? `${adjustmentDifference > 0 ? "+" : ""}${adjustmentDifference}`
                      : String(calculatedQuantity)
                  }
                  danger={calculatedQuantity < 0}
                />

                {manageOperation === "ISSUE" && (
                  <>
                    <div className="md:col-span-2">
                      <Label>Project</Label>

                      <select
                        value={issueProjectId}
                        onChange={(event) => handleIssueProjectChange(event.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="">Select project</option>

                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.projectCode} — {project.projectName}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedIssueProject && (
                      <div className="grid grid-cols-1 gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4 md:col-span-2 sm:grid-cols-2">
                        <ReadOnlyValue
                          label="Customer"
                          value={selectedIssueProject.customer.name}
                        />
                        <ReadOnlyValue
                          label="Customer Phone"
                          value={selectedIssueProject.customer.phone}
                        />
                        <ReadOnlyValue
                          label="Project"
                          value={`${selectedIssueProject.projectCode} — ${selectedIssueProject.projectName}`}
                        />
                        <ReadOnlyValue
                          label="City"
                          value={selectedIssueProject.customer.cityName}
                        />
                      </div>
                    )}

                    <div>
                      <Label>Delivery Person Name</Label>
                      <input
                        type="text"
                        value={deliveryPersonName}
                        onChange={(event) => setDeliveryPersonName(event.target.value)}
                        placeholder="Enter delivery person's name"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <Label>Delivery Person Phone</Label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={deliveryPersonPhone}
                        onChange={(event) =>
                          setDeliveryPersonPhone(event.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Enter 10-digit phone number"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <Label>Delivery Vehicle Number</Label>
                      <input
                        type="text"
                        value={deliveryVehicleNo}
                        onChange={(event) =>
                          setDeliveryVehicleNo(event.target.value.toUpperCase())
                        }
                        placeholder="Example: TN 58 AB 1234"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <Label>Receiver Name</Label>
                      <input
                        type="text"
                        value={receivedByName}
                        onChange={(event) => setReceivedByName(event.target.value)}
                        placeholder="Enter receiver's name"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <Label>Receiver Phone</Label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={receivedByPhone}
                        onChange={(event) =>
                          setReceivedByPhone(event.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Enter 10-digit phone number"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label>Delivery Address</Label>
                      <textarea
                        value={deliveryAddress}
                        onChange={(event) => setDeliveryAddress(event.target.value)}
                        placeholder="Enter the complete delivery address"
                        rows={3}
                        className={`${INPUT_CLASS} resize-none`}
                      />
                    </div>
                  </>
                )}

                {manageOperation === "STOCK_IN" && (
                  <div className="md:col-span-2">
                    <Label>Latest Cost per Piece Before Tax</Label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={managePurchaseCost}
                      onChange={(event) => setManagePurchaseCost(event.target.value)}
                      placeholder="Leave unchanged when empty"
                      className={INPUT_CLASS}
                    />
                  </div>
                )}

                <div className="md:col-span-2">
                  <Label>{manageOperation === "ADJUSTMENT" ? "Reason" : "Remarks"}</Label>

                  <textarea
                    value={manageRemarks}
                    onChange={(event) => setManageRemarks(event.target.value)}
                    placeholder={
                      manageOperation === "ADJUSTMENT"
                        ? "Enter the stock adjustment reason..."
                        : "Enter transaction remarks..."
                    }
                    rows={3}
                    className={`${INPUT_CLASS} resize-none`}
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <SecondaryButton onClick={closeManageModal} disabled={isSubmitting}>
              Cancel
            </SecondaryButton>

            <PrimaryButton
              onClick={() => void handleManageSubmit()}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}

              {manageOperation === "STOCK_IN"
                ? "Add Stock"
                : manageOperation === "ISSUE"
                  ? "Issue Stock"
                  : manageOperation === "RETURN"
                    ? "Return Stock"
                    : manageOperation === "ADJUSTMENT"
                      ? "Adjust Stock"
                      : "Update Details"}
            </PrimaryButton>
          </div>
        </Modal>
      )}

      {historyModalOpen && (
        <Modal
          title={
            historyItem
              ? `${historyItem.material.name} - Transaction History`
              : "Inventory Transaction History"
          }
          maxWidthClass="max-w-7xl"
          onClose={closeHistoryModal}
        >
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-6">
            {!historyItem && (
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={historySearch}
                  onChange={(event) => setHistorySearch(event.target.value)}
                  placeholder="Search material, brand, issue number or remarks..."
                  className={`${INPUT_CLASS} pl-9`}
                />
              </div>
            )}

            <FilterSelect
              value={historyTypeFilter}
              onChange={setHistoryTypeFilter}
              options={[
                {
                  value: "all",
                  label: "All Types",
                },
                {
                  value: "STOCK_IN",
                  label: "Stock In",
                },
                {
                  value: "ISSUE",
                  label: "Issue",
                },
                {
                  value: "RETURN",
                  label: "Return",
                },
                {
                  value: "ADJUSTMENT",
                  label: "Adjustment",
                },
              ]}
            />

            {!historyItem && (
              <>
                <FilterSelect
                  value={historyCategoryFilter}
                  onChange={setHistoryCategoryFilter}
                  options={[
                    {
                      value: "all",
                      label: "All Categories",
                    },

                    ...categories.map((category) => ({
                      value: category,
                      label: category,
                    })),
                  ]}
                />

                <FilterSelect
                  value={historyBrandFilter}
                  onChange={setHistoryBrandFilter}
                  options={[
                    {
                      value: "all",
                      label: "All Brands",
                    },

                    ...brands.map((brand) => ({
                      value: brand,
                      label: brand,
                    })),
                  ]}
                />
              </>
            )}

            <button
              type="button"
              onClick={resetHistoryFilters}
              className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
            >
              <RotateCcw size={14} />
              Clear
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <Label>Date From</Label>

              <input
                type="date"
                value={historyDateFrom}
                max={getTodayDate()}
                onChange={(event) => {
                  const fromDate = event.target.value;

                  setHistoryDateFrom(fromDate);

                  if (historyDateTo && fromDate && historyDateTo < fromDate) {
                    setHistoryDateTo("");
                  }
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Date To</Label>

              <input
                type="date"
                value={historyDateTo}
                min={historyDateFrom || undefined}
                max={getTodayDate()}
                onChange={(event) => setHistoryDateTo(event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4 max-h-[55vh] overflow-auto rounded-xl border border-gray-200">
            {isHistoryLoading ? (
              <div className="flex min-h-56 items-center justify-center bg-white text-xs font-semibold text-gray-400">
                <Loader2 size={18} className="mr-2 animate-spin" />
                Loading transaction history...
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center bg-white text-center">
                <History size={30} className="mb-3 text-gray-300" />

                <p className="text-xs font-medium text-gray-400">No transactions found</p>

                <p className="mt-1 text-[11px] text-gray-400">
                  Inventory transactions will appear here
                </p>
              </div>
            ) : (
              <table className="w-full min-w-300 border-collapse text-left">
                <thead className="sticky top-0 text-nowrap z-10 border-b border-gray-200 bg-gray-50">
                  <tr>
                    {[
                      "Date and Time",
                      "Material",
                      "Category",
                      "Brand",
                      "Transaction Type",
                      "Quantity Change",
                      "Issue Number",
                      "Project",
                      "Delivery Details",
                      "Receiver",
                      "Performed By",
                      "Remarks",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y text-nowrap divide-gray-100 bg-white">
                  {filteredTransactions.map((transaction) => {
                    const material = transaction.inventory.material;

                    return (
                      <tr key={transaction.id} className="hover:bg-gray-50/80">
                        <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-gray-500">
                          {new Date(transaction.createdAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>

                        <td className="px-4 py-3 text-xs font-semibold text-gray-900">
                          {material.name}
                        </td>

                        <td className="px-4 py-3 text-xs text-gray-600">
                          {material.category.name}
                        </td>

                        <td className="px-4 py-3 text-xs text-gray-600">
                          {material.brand.name}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none ${getTransactionBadgeClasses(
                              transaction.type,
                            )}`}
                          >
                            {getTransactionLabel(transaction.type)}
                          </span>
                        </td>

                        <td
                          className={`px-4 py-3 text-sm font-bold ${
                            transaction.quantity >= 0
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {transaction.quantity >= 0 ? "+" : ""}

                          {transaction.quantity.toLocaleString("en-IN")}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-600">
                          {transaction.materialIssue?.issueNumber ?? "—"}
                        </td>

                        <td className="min-w-44 px-4 py-3 text-xs text-gray-600">
                          {transaction.materialIssue?.project
                            ? `${transaction.materialIssue.project.projectCode} — ${transaction.materialIssue.project.projectName}`
                            : "—"}
                        </td>

                        <td className="min-w-56 px-4 py-3 text-xs text-gray-600">
                          {transaction.materialIssue ? (
                            <div className="space-y-1">
                              <p className="font-semibold text-gray-800">
                                {transaction.materialIssue.deliveryPersonName || "—"}
                              </p>
                              <p>
                                {transaction.materialIssue.deliveryPersonPhone || "—"}
                              </p>
                              <p>{transaction.materialIssue.deliveryVehicleNo || "—"}</p>
                              <p className="max-w-56 whitespace-normal">
                                {transaction.materialIssue.deliveryAddress || "—"}
                              </p>
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="min-w-40 px-4 py-3 text-xs text-gray-600">
                          {transaction.materialIssue ? (
                            <div className="space-y-1">
                              <p className="font-semibold text-gray-800">
                                {transaction.materialIssue.receivedByName || "—"}
                              </p>
                              <p>{transaction.materialIssue.receivedByPhone || "—"}</p>
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="px-4 py-3 text-xs font-medium text-gray-600">
                          {transaction.createdBy?.name ?? "—"}
                        </td>

                        <td className="max-w-64 px-4 py-3 text-xs text-gray-500">
                          {transaction.remarks || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-gray-500">
              {filteredTransactions.length} transactions
            </span>

            <SecondaryButton onClick={closeHistoryModal}>Close</SecondaryButton>
          </div>
        </Modal>
      )}

      {deleteModalOpen && itemToDelete && (
        <Modal title="Delete Inventory" onClose={closeDeleteModal}>
          <div className="rounded-lg border border-red-100 bg-red-50 p-3">
            <p className="text-sm font-semibold text-gray-900">
              {itemToDelete.material.name}
            </p>

            <p className="mt-1 text-xs text-gray-600">
              {itemToDelete.material.brand.name} · {itemToDelete.material.category.name}
            </p>
          </div>

          {itemToDelete.quantity > 0 ? (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              This item currently has {itemToDelete.quantity.toLocaleString("en-IN")}{" "}
              {itemToDelete.material.unit} in stock. Adjust the quantity to zero before
              deleting it.
            </div>
          ) : (
            <div className="mt-4">
              <Label>Deletion Reason</Label>

              <textarea
                value={deleteReason}
                onChange={(event) => setDeleteReason(event.target.value)}
                placeholder="Enter why this inventory item is being removed..."
                rows={3}
                className={`${INPUT_CLASS} resize-none`}
              />

              <p className="mt-2 text-[11px] leading-5 text-gray-500">
                The item will be soft deleted. Its stock transaction history will remain
                available in the database.
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <SecondaryButton onClick={closeDeleteModal} disabled={isSubmitting}>
              Cancel
            </SecondaryButton>

            <button
              type="button"
              onClick={() => void handleDeleteInventory()}
              disabled={isSubmitting || itemToDelete.quantity > 0}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Delete Inventory
            </button>
          </div>
        </Modal>
      )}

      {deletedModalOpen && (
        <Modal
          title="Deleted Inventory"
          maxWidthClass="max-w-7xl"
          onClose={closeDeletedInventoryModal}
        >
          <div className="mb-4 rounded-lg border border-red-100 bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-700">
              Soft-deleted inventory items are hidden from the main inventory list.
            </p>

            <p className="mt-1 text-[11px] text-red-600">
              These records are still stored in the database for audit and history.
            </p>
          </div>

          <div className="max-h-[60vh] overflow-auto rounded-xl border border-gray-200">
            {isDeletedLoading ? (
              <div className="flex min-h-56 items-center justify-center bg-white text-xs font-semibold text-gray-400">
                <Loader2 size={18} className="mr-2 animate-spin" />
                Loading deleted inventory...
              </div>
            ) : deletedInventory.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center bg-white text-center">
                <Trash2 size={30} className="mb-3 text-gray-300" />

                <p className="text-xs font-medium text-gray-400">
                  No deleted inventory found
                </p>

                <p className="mt-1 text-[11px] text-gray-400">
                  Deleted inventory records will appear here
                </p>
              </div>
            ) : (
              <table className="w-full min-w-300 border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                  <tr>
                    {[
                      "Material",
                      "Category",
                      "Brand",
                      "Unit",
                      "Last Quantity",
                      "Deleted At",
                      "Deleted By",
                      "Reason",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {deletedInventory.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/80">
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-900">
                        {item.material.name}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block whitespace-nowrap rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          {item.material.category.name}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block whitespace-nowrap rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                          {item.material.brand.name}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block whitespace-nowrap rounded-md border border-pink-100 bg-pink-50 px-2.5 py-1 text-[11px] font-semibold text-pink-700">
                          {item.material.unit}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs font-bold text-gray-900">
                        {item.quantity.toLocaleString("en-IN")}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-gray-500">
                        {item.deletedAt
                          ? new Date(item.deletedAt).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>

                      <td className="px-4 py-3 text-xs font-medium text-gray-600">
                        {item.deletedBy?.name ?? "—"}
                      </td>

                      <td className="max-w-72 px-4 py-3 text-xs text-gray-500">
                        <p className="line-clamp-3 wrap-break-words">
                          {item.deleteReason || "—"}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-gray-500">
              {deletedInventory.length} deleted records
            </span>

            <SecondaryButton onClick={closeDeletedInventoryModal}>Close</SecondaryButton>
          </div>
        </Modal>
      )}

      {/* MULTI-ITEM STOCK OUT MODAL */}
      {stockOutModalOpen && (
        <Modal
          title="Stock Out — Material Dispatch"
          maxWidthClass="max-w-3xl"
          onClose={() => setStockOutModalOpen(false)}
        >
          <div className="flex flex-col gap-4">
            {/* PROJECT SELECTION */}
            <div>
              <Label>Select Project *</Label>
              <select
                value={stockOutProjectId}
                onChange={(e) => handleMultiStockOutProjectChange(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">-- Choose Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectCode} — {p.projectName} ({p.customer.name})
                  </option>
                ))}
              </select>
            </div>

            {/* LOGISTICS / DRIVER DETAILS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <Label>Vehicle Number *</Label>
                <input
                  type="text"
                  value={stockOutVehicleNo}
                  onChange={(e) => setStockOutVehicleNo(e.target.value.toUpperCase())}
                  placeholder="e.g. TN 58 AB 1234"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <Label>Driver Name *</Label>
                <input
                  type="text"
                  value={stockOutDriverName}
                  onChange={(e) => setStockOutDriverName(e.target.value)}
                  placeholder="Driver Full Name"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <Label>Driver Phone *</Label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={stockOutDriverPhone}
                  onChange={(e) => setStockOutDriverPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10-digit Phone"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Receiver Name *</Label>
                <input
                  type="text"
                  value={stockOutReceiverName}
                  onChange={(e) => setStockOutReceiverName(e.target.value)}
                  placeholder="Receiver Name on Site"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <Label>Receiver Phone *</Label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={stockOutReceiverPhone}
                  onChange={(e) => setStockOutReceiverPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10-digit Phone"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <Label>Delivery Address *</Label>
              <textarea
                value={stockOutDeliveryAddress}
                onChange={(e) => setStockOutDeliveryAddress(e.target.value)}
                placeholder="Full delivery location address"
                rows={2}
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            {/* MATERIAL SELECTION LIST */}
            <div className="mt-2 rounded-xl border border-gray-200 bg-gray-50/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">Dispatch Materials List</span>
                <button
                  type="button"
                  onClick={() =>
                    setStockOutItems((prev) => [...prev, { inventoryId: "", quantity: "1" }])
                  }
                  className="flex cursor-pointer items-center gap-1 rounded-md bg-white border border-gray-200 px-2.5 py-1 text-xs font-semibold text-[#1d6fa4] shadow-sm hover:bg-gray-50"
                >
                  <Plus size={13} /> Add Item
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {stockOutItems.map((itemRow, idx) => {
                  const selectedInv = inventory.find((i) => i.id === itemRow.inventoryId);
                  const availStock = selectedInv ? selectedInv.quantity : 0;
                  const unitLabel = selectedInv ? selectedInv.material.unit : "";

                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-lg border border-gray-200 bg-white p-2.5"
                    >
                      <div className="col-span-6">
                        <select
                          value={itemRow.inventoryId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStockOutItems((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, inventoryId: val } : r))
                            );
                          }}
                          className={INPUT_CLASS}
                        >
                          <option value="">-- Select Material --</option>
                          {inventory
                            .filter((i) => i.isActive && i.quantity > 0)
                            .map((i) => (
                              <option key={i.id} value={i.id}>
                                {i.material.name} ({i.material.brand.name}) — Avail: {i.quantity} {i.material.unit}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="col-span-4 flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max={availStock || undefined}
                          value={itemRow.quantity}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStockOutItems((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, quantity: val } : r))
                            );
                          }}
                          placeholder="Qty"
                          className={INPUT_CLASS}
                        />
                        <span className="text-xs font-medium text-gray-500 whitespace-nowrap">
                          / {availStock} {unitLabel}
                        </span>
                      </div>

                      <div className="col-span-2 flex justify-end">
                        {stockOutItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setStockOutItems((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="cursor-pointer text-red-500 hover:text-red-700 p-1"
                            title="Remove Item"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>Remarks / Dispatch Notes (Optional)</Label>
              <input
                type="text"
                value={stockOutRemarks}
                onChange={(e) => setStockOutRemarks(e.target.value)}
                placeholder="e.g. Dispatched via lorry. Driver Kumar."
                className={INPUT_CLASS}
              />
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-4 flex items-center justify-end gap-3 border-t border-gray-100 pt-3">
              <SecondaryButton onClick={() => setStockOutModalOpen(false)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton onClick={() => void handleStockOutSubmit()} disabled={isSubmitting}>
                {isSubmitting ? "Confirming Stock Out..." : "Confirm Stock Out"}
              </PrimaryButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
