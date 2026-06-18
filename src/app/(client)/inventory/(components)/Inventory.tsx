// "use client";

// import { useMemo, useState } from "react";
// import {
//   // Badge,
//   CircleX,
//   Edit,
//   History,
//   IndianRupee,
//   Loader2,
//   MapPin,
//   // Package,
//   PackageMinus,
//   PackagePlus,
//   Plus,
//   RotateCcw,
//   Search,
//   SlidersHorizontal,
//   // Tags,
//   Trash2,
//   TriangleAlert,
//   Undo2,
//   Warehouse,
//   X,
//   // Boxes,
// } from "lucide-react";
// import { toast } from "sonner";

// // type TabKey = "categories" | "brands" | "materials" | "inventory";
// type InventoryStatusFilter = "all" | "active" | "inactive";
// type StockStatusFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";
// type StockOperation = "ADD" | "REDUCE" | "RETURN" | "ADJUST";
// type StockStatus = "IN STOCK" | "LOW STOCK" | "OUT OF STOCK" | "INACTIVE";
// type TransactionType = "STOCK IN" | "ISSUE" | "RETURN" | "ADJUSTMENT";

// interface InventoryItem {
//   id: string;
//   materialName: string;
//   category: string;
//   brand: string;
//   unit: string;
//   city: string;
//   quantity: number;
//   minimumStock: number;
//   purchaseCost: number;
//   isActive: boolean;
// }

// interface InventoryTransaction {
//   id: string;
//   inventoryId: string;
//   createdAt: string;
//   materialName: string;
//   category: string;
//   brand: string;
//   city: string;
//   type: TransactionType;
//   quantity: number;
//   performedBy: string;
//   remarks: string;
// }

// // const TABS: Array<{
// //   key: TabKey;
// //   label: string;
// //   icon: typeof Tags;
// // }> = [
// //   { key: "categories", label: "Categories", icon: Tags },
// //   { key: "brands", label: "Brands", icon: Badge },
// //   { key: "materials", label: "Materials", icon: Package },
// //   { key: "inventory", label: "Inventory", icon: Boxes },
// // ];

// const CITY_OPTIONS = ["MADURAI", "CHENNAI"];
// const INPUT_CLASS =
//   "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white";

// // UI-only sample records. Replace these with API data later.
// const INITIAL_INVENTORY: InventoryItem[] = [
//   {
//     id: "inv-1",
//     materialName: "SPV 550W MONO",
//     category: "SOLAR PANEL",
//     brand: "VIKRAM",
//     unit: "NOS",
//     city: "MADURAI",
//     quantity: 48,
//     minimumStock: 10,
//     purchaseCost: 12600,
//     isActive: true,
//   },
//   {
//     id: "inv-2",
//     materialName: "5KW ON-GRID INVERTER",
//     category: "INVERTER",
//     brand: "SUNGROW",
//     unit: "NOS",
//     city: "MADURAI",
//     quantity: 4,
//     minimumStock: 5,
//     purchaseCost: 68000,
//     isActive: true,
//   },
//   {
//     id: "inv-3",
//     materialName: "4 SQ.MM DC CABLE RED",
//     category: "WIRE",
//     brand: "POLYCAB",
//     unit: "METER",
//     city: "CHENNAI",
//     quantity: 0,
//     minimumStock: 100,
//     purchaseCost: 74,
//     isActive: true,
//   },
//   {
//     id: "inv-4",
//     materialName: "ALUMINIUM MOUNTING STRUCTURE",
//     category: "MOUNTING STRUCTURE",
//     brand: "FUJI",
//     unit: "SET",
//     city: "CHENNAI",
//     quantity: 16,
//     minimumStock: 5,
//     purchaseCost: 14500,
//     isActive: false,
//   },
// ];

// const INITIAL_TRANSACTIONS: InventoryTransaction[] = [
//   {
//     id: "txn-1",
//     inventoryId: "inv-1",
//     createdAt: "2026-06-16T10:15:00",
//     materialName: "SPV 550W MONO",
//     category: "SOLAR PANEL",
//     brand: "VIKRAM",
//     city: "MADURAI",
//     type: "STOCK IN",
//     quantity: 20,
//     performedBy: "SUPER ADMIN",
//     remarks: "New stock received",
//   },
//   {
//     id: "txn-2",
//     inventoryId: "inv-2",
//     createdAt: "2026-06-16T11:30:00",
//     materialName: "5KW ON-GRID INVERTER",
//     category: "INVERTER",
//     brand: "SUNGROW",
//     city: "MADURAI",
//     type: "ISSUE",
//     quantity: -1,
//     performedBy: "CITY ADMIN",
//     remarks: "Issued for installation",
//   },
//   {
//     id: "txn-3",
//     inventoryId: "inv-3",
//     createdAt: "2026-06-15T15:45:00",
//     materialName: "4 SQ.MM DC CABLE RED",
//     category: "WIRE",
//     brand: "POLYCAB",
//     city: "CHENNAI",
//     type: "ADJUSTMENT",
//     quantity: -8,
//     performedBy: "SUPER ADMIN",
//     remarks: "Physical stock correction",
//   },
// ];

// function formatCurrency(value: number) {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(value);
// }

// function getStockStatus(item: InventoryItem): StockStatus {
//   if (!item.isActive) return "INACTIVE";
//   if (item.quantity <= 0) return "OUT OF STOCK";
//   if (item.quantity <= item.minimumStock) return "LOW STOCK";
//   return "IN STOCK";
// }

// function getStockBadgeClasses(status: StockStatus) {
//   switch (status) {
//     case "IN STOCK":
//       return "bg-emerald-50 text-emerald-700 border-emerald-200";
//     case "LOW STOCK":
//       return "bg-amber-50 text-amber-700 border-amber-200";
//     case "OUT OF STOCK":
//       return "bg-red-50 text-red-700 border-red-200";
//     default:
//       return "bg-gray-100 text-gray-600 border-gray-200";
//   }
// }

// function getTransactionBadgeClasses(type: TransactionType) {
//   switch (type) {
//     case "STOCK IN":
//       return "bg-blue-50 text-blue-700 border-blue-200";
//     case "ISSUE":
//       return "bg-red-50 text-red-700 border-red-200";
//     case "RETURN":
//       return "bg-emerald-50 text-emerald-700 border-emerald-200";
//     default:
//       return "bg-amber-50 text-amber-700 border-amber-200";
//   }
// }

// function SummaryCard({
//   title,
//   value,
//   icon: Icon,
//   iconClassName,
// }: {
//   title: string;
//   value: string;
//   icon: typeof Warehouse;
//   iconClassName: string;
// }) {
//   return (
//     <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
//       <div>
//         <p className="text-xs font-medium text-gray-400">{title}</p>
//         <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
//       </div>
//       <div
//         className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
//       >
//         <Icon size={20} />
//       </div>
//     </div>
//   );
// }

// function ActionButton({
//   title,
//   icon: Icon,
//   className,
//   onClick,
// }: {
//   title: string;
//   icon: typeof PackagePlus;
//   className: string;
//   onClick: () => void;
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       title={title}
//       className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${className}`}
//     >
//       <Icon size={16} />
//     </button>
//   );
// }

// function FilterSelect({
//   value,
//   onChange,
//   options,
//   className = "",
// }: {
//   value: string;
//   onChange: (value: string) => void;
//   options: Array<{ value: string; label: string }>;
//   className?: string;
// }) {
//   return (
//     <select
//       value={value}
//       onChange={(event) => onChange(event.target.value)}
//       className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white ${className}`}
//     >
//       {options.map((option) => (
//         <option key={option.value} value={option.value}>
//           {option.label}
//         </option>
//       ))}
//     </select>
//   );
// }

// function Modal({
//   title,
//   children,
//   onClose,
//   maxWidthClass = "max-w-md",
// }: {
//   title: string;
//   children: React.ReactNode;
//   onClose: () => void;
//   maxWidthClass?: string;
// }) {
//   return (
//     <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
//       <div
//         className={`max-h-[92vh] w-full overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6 ${maxWidthClass}`}
//       >
//         <div className="mb-5 flex items-center justify-between gap-4">
//           <h2 className="text-base font-semibold text-gray-900">{title}</h2>
//           <button
//             type="button"
//             onClick={onClose}
//             className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
//             title="Close"
//           >
//             <X size={18} />
//           </button>
//         </div>
//         {children}
//       </div>
//     </div>
//   );
// }

// function Label({ children }: { children: React.ReactNode }) {
//   return (
//     <label className="mb-1.5 block text-xs font-semibold text-gray-700">{children}</label>
//   );
// }

// function ReadOnlyValue({ label, value }: { label: string; value: string }) {
//   return (
//     <div>
//       <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
//         {label}
//       </p>
//       <p className="mt-1 text-xs font-semibold text-gray-900">{value}</p>
//     </div>
//   );
// }

// function ReadOnlyInput({
//   label,
//   value,
//   danger = false,
// }: {
//   label: string;
//   value: string;
//   danger?: boolean;
// }) {
//   return (
//     <div>
//       <Label>{label}</Label>
//       <input
//         type="text"
//         value={value}
//         readOnly
//         className={`${INPUT_CLASS} cursor-not-allowed bg-gray-100 font-semibold ${
//           danger ? "border-red-300 text-red-600" : "text-gray-700"
//         }`}
//       />
//     </div>
//   );
// }

// function PrimaryButton({
//   children,
//   onClick,
//   disabled = false,
// }: {
//   children: React.ReactNode;
//   onClick: () => void;
//   disabled?: boolean;
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       disabled={disabled}
//       className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
//     >
//       {children}
//     </button>
//   );
// }

// function SecondaryButton({
//   children,
//   onClick,
// }: {
//   children: React.ReactNode;
//   onClick: () => void;
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
//     >
//       {children}
//     </button>
//   );
// }

// export default function InventoryPage() {
//   // const [activeTab, setActiveTab] = useState<TabKey>("inventory");
//   const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
//   const [transactions, setTransactions] =
//     useState<InventoryTransaction[]>(INITIAL_TRANSACTIONS);

//   const [isLoading] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>("all");
//   const [stockStatusFilter, setStockStatusFilter] = useState<StockStatusFilter>("all");
//   const [categoryFilter, setCategoryFilter] = useState("all");
//   const [brandFilter, setBrandFilter] = useState("all");
//   const [cityFilter, setCityFilter] = useState("all");

//   const [stockModalOpen, setStockModalOpen] = useState(false);
//   const [stockOperation, setStockOperation] = useState<StockOperation>("ADD");
//   const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
//   const [materialSearch, setMaterialSearch] = useState("");
//   const [selectedMaterialId, setSelectedMaterialId] = useState("");
//   const [selectedCity, setSelectedCity] = useState("");
//   const [quantityInput, setQuantityInput] = useState("");
//   const [actualQuantityInput, setActualQuantityInput] = useState("");
//   const [purchaseCostInput, setPurchaseCostInput] = useState("");
//   const [minimumStockInput, setMinimumStockInput] = useState("");
//   const [remarks, setRemarks] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [detailsModalOpen, setDetailsModalOpen] = useState(false);
//   const [detailsPurchaseCost, setDetailsPurchaseCost] = useState("");
//   const [detailsMinimumStock, setDetailsMinimumStock] = useState("");
//   const [detailsIsActive, setDetailsIsActive] = useState(true);

//   const [historyModalOpen, setHistoryModalOpen] = useState(false);
//   const [historyInventoryId, setHistoryInventoryId] = useState<string | null>(null);
//   const [historySearch, setHistorySearch] = useState("");
//   const [historyTypeFilter, setHistoryTypeFilter] = useState("all");
//   const [historyCityFilter, setHistoryCityFilter] = useState("all");
//   const [historyCategoryFilter, setHistoryCategoryFilter] = useState("all");
//   const [historyBrandFilter, setHistoryBrandFilter] = useState("all");
//   const [historyDateFrom, setHistoryDateFrom] = useState("");
//   const [historyDateTo, setHistoryDateTo] = useState("");

//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);

//   const categories = useMemo(
//     () => Array.from(new Set(inventory.map((item) => item.category))).sort(),
//     [inventory],
//   );

//   const brands = useMemo(
//     () => Array.from(new Set(inventory.map((item) => item.brand))).sort(),
//     [inventory],
//   );

//   const cities = useMemo(
//     () => Array.from(new Set(inventory.map((item) => item.city))).sort(),
//     [inventory],
//   );

//   const filteredInventory = useMemo(() => {
//     const normalizedSearch = searchQuery.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const stockStatus = getStockStatus(item);
//       const matchesSearch =
//         !normalizedSearch ||
//         item.materialName.toLowerCase().includes(normalizedSearch) ||
//         item.brand.toLowerCase().includes(normalizedSearch) ||
//         item.category.toLowerCase().includes(normalizedSearch);

//       const matchesStatus =
//         statusFilter === "all" ||
//         (statusFilter === "active" && item.isActive) ||
//         (statusFilter === "inactive" && !item.isActive);

//       const matchesStockStatus =
//         stockStatusFilter === "all" ||
//         (stockStatusFilter === "in-stock" && stockStatus === "IN STOCK") ||
//         (stockStatusFilter === "low-stock" && stockStatus === "LOW STOCK") ||
//         (stockStatusFilter === "out-of-stock" && stockStatus === "OUT OF STOCK");

//       return (
//         matchesSearch &&
//         matchesStatus &&
//         matchesStockStatus &&
//         (categoryFilter === "all" || item.category === categoryFilter) &&
//         (brandFilter === "all" || item.brand === brandFilter) &&
//         (cityFilter === "all" || item.city === cityFilter)
//       );
//     });
//   }, [
//     inventory,
//     searchQuery,
//     statusFilter,
//     stockStatusFilter,
//     categoryFilter,
//     brandFilter,
//     cityFilter,
//   ]);

//   const summary = useMemo(() => {
//     return inventory.reduce(
//       (result, item) => {
//         const status = getStockStatus(item);
//         result.totalItems += 1;
//         result.totalStockValue += item.quantity * item.purchaseCost;
//         if (status === "LOW STOCK") result.lowStockItems += 1;
//         if (status === "OUT OF STOCK") result.outOfStockItems += 1;
//         return result;
//       },
//       {
//         totalItems: 0,
//         lowStockItems: 0,
//         outOfStockItems: 0,
//         totalStockValue: 0,
//       },
//     );
//   }, [inventory]);

//   const modalItem = useMemo(() => {
//     if (selectedItem) return selectedItem;
//     return inventory.find((item) => item.id === selectedMaterialId) ?? null;
//   }, [selectedItem, selectedMaterialId, inventory]);

//   const searchableMaterials = useMemo(() => {
//     const query = materialSearch.trim().toLowerCase();
//     if (!query) return inventory;

//     return inventory.filter((item) =>
//       `${item.materialName} ${item.brand} ${item.category}`.toLowerCase().includes(query),
//     );
//   }, [inventory, materialSearch]);

//   const filteredTransactions = useMemo(() => {
//     const normalizedSearch = historySearch.trim().toLowerCase();

//     return transactions.filter((transaction) => {
//       if (historyInventoryId && transaction.inventoryId !== historyInventoryId) {
//         return false;
//       }

//       const transactionDate = transaction.createdAt.slice(0, 10);

//       return (
//         (!normalizedSearch ||
//           transaction.materialName.toLowerCase().includes(normalizedSearch) ||
//           transaction.remarks.toLowerCase().includes(normalizedSearch)) &&
//         (historyTypeFilter === "all" || transaction.type === historyTypeFilter) &&
//         (historyCityFilter === "all" || transaction.city === historyCityFilter) &&
//         (historyCategoryFilter === "all" ||
//           transaction.category === historyCategoryFilter) &&
//         (historyBrandFilter === "all" || transaction.brand === historyBrandFilter) &&
//         (!historyDateFrom || transactionDate >= historyDateFrom) &&
//         (!historyDateTo || transactionDate <= historyDateTo)
//       );
//     });
//   }, [
//     transactions,
//     historyInventoryId,
//     historySearch,
//     historyTypeFilter,
//     historyCityFilter,
//     historyCategoryFilter,
//     historyBrandFilter,
//     historyDateFrom,
//     historyDateTo,
//   ]);

//   const currentQuantity = modalItem?.quantity ?? 0;
//   const enteredQuantity = Number(quantityInput) || 0;
//   const actualQuantity = Number(actualQuantityInput) || 0;

//   const calculatedQuantity = useMemo(() => {
//     switch (stockOperation) {
//       case "ADD":
//       case "RETURN":
//         return currentQuantity + enteredQuantity;
//       case "REDUCE":
//         return currentQuantity - enteredQuantity;
//       case "ADJUST":
//         return actualQuantity;
//       default:
//         return currentQuantity;
//     }
//   }, [stockOperation, currentQuantity, enteredQuantity, actualQuantity]);

//   const adjustmentDifference = actualQuantity - currentQuantity;

//   function clearFilters() {
//     setSearchQuery("");
//     setStatusFilter("all");
//     setStockStatusFilter("all");
//     setCategoryFilter("all");
//     setBrandFilter("all");
//     setCityFilter("all");
//   }

//   function resetStockForm() {
//     setSelectedItem(null);
//     setSelectedMaterialId("");
//     setSelectedCity("");
//     setMaterialSearch("");
//     setQuantityInput("");
//     setActualQuantityInput("");
//     setPurchaseCostInput("");
//     setMinimumStockInput("");
//     setRemarks("");
//   }

//   function openStockModal(operation: StockOperation, item: InventoryItem | null = null) {
//     resetStockForm();
//     setStockOperation(operation);
//     setSelectedItem(item);

//     if (item) {
//       setSelectedMaterialId(item.id);
//       setSelectedCity(item.city);
//       setPurchaseCostInput(String(item.purchaseCost));
//       setMinimumStockInput(String(item.minimumStock));
//     }

//     setStockModalOpen(true);
//   }

//   function closeStockModal() {
//     setStockModalOpen(false);
//     resetStockForm();
//   }

//   async function handleStockOperation() {
//     if (!modalItem) {
//       toast.error("Select a material");
//       return;
//     }

//     if (!selectedCity) {
//       toast.error("Select a city");
//       return;
//     }

//     if (stockOperation === "ADJUST") {
//       if (actualQuantity < 0 || actualQuantityInput === "") {
//         toast.error("Enter a valid actual quantity");
//         return;
//       }

//       if (!remarks.trim()) {
//         toast.error("Enter a reason for the adjustment");
//         return;
//       }
//     } else if (enteredQuantity <= 0) {
//       toast.error("Quantity must be greater than zero");
//       return;
//     }

//     if (stockOperation === "REDUCE") {
//       if (enteredQuantity > currentQuantity) {
//         toast.error("Quantity cannot exceed current stock");
//         return;
//       }

//       if (!remarks.trim()) {
//         toast.error("Enter a reason for reducing stock");
//         return;
//       }
//     }

//     setIsSubmitting(true);

//     try {
//       const newQuantity = Math.max(calculatedQuantity, 0);
//       const nextPurchaseCost =
//         purchaseCostInput === ""
//           ? modalItem.purchaseCost
//           : Math.max(Number(purchaseCostInput) || 0, 0);
//       const nextMinimumStock =
//         minimumStockInput === ""
//           ? modalItem.minimumStock
//           : Math.max(Number(minimumStockInput) || 0, 0);

//       setInventory((previous) =>
//         previous.map((item) =>
//           item.id === modalItem.id
//             ? {
//                 ...item,
//                 city: selectedCity,
//                 quantity: newQuantity,
//                 purchaseCost: nextPurchaseCost,
//                 minimumStock: nextMinimumStock,
//               }
//             : item,
//         ),
//       );

//       let transactionType: TransactionType = "STOCK IN";
//       let transactionQuantity = enteredQuantity;

//       if (stockOperation === "REDUCE") {
//         transactionType = "ISSUE";
//         transactionQuantity = -enteredQuantity;
//       } else if (stockOperation === "RETURN") {
//         transactionType = "RETURN";
//       } else if (stockOperation === "ADJUST") {
//         transactionType = "ADJUSTMENT";
//         transactionQuantity = adjustmentDifference;
//       }

//       if (!(stockOperation === "ADJUST" && transactionQuantity === 0)) {
//         setTransactions((previous) => [
//           {
//             id: `txn-${Date.now()}`,
//             inventoryId: modalItem.id,
//             createdAt: new Date().toISOString(),
//             materialName: modalItem.materialName,
//             category: modalItem.category,
//             brand: modalItem.brand,
//             city: selectedCity,
//             type: transactionType,
//             quantity: transactionQuantity,
//             performedBy: "CURRENT USER",
//             remarks: remarks.trim() || "—",
//           },
//           ...previous,
//         ]);
//       }

//       toast.success(
//         stockOperation === "ADD"
//           ? "Stock added successfully"
//           : stockOperation === "REDUCE"
//             ? "Stock reduced successfully"
//             : stockOperation === "RETURN"
//               ? "Stock returned successfully"
//               : "Stock adjusted successfully",
//       );

//       closeStockModal();
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   function openDetailsModal(item: InventoryItem) {
//     setSelectedItem(item);
//     setDetailsPurchaseCost(String(item.purchaseCost));
//     setDetailsMinimumStock(String(item.minimumStock));
//     setDetailsIsActive(item.isActive);
//     setDetailsModalOpen(true);
//   }

//   function handleUpdateDetails() {
//     if (!selectedItem) return;

//     setInventory((previous) =>
//       previous.map((item) =>
//         item.id === selectedItem.id
//           ? {
//               ...item,
//               purchaseCost: Math.max(Number(detailsPurchaseCost) || 0, 0),
//               minimumStock: Math.max(Number(detailsMinimumStock) || 0, 0),
//               isActive: detailsIsActive,
//             }
//           : item,
//       ),
//     );

//     toast.success("Inventory details updated successfully");
//     setDetailsModalOpen(false);
//     setSelectedItem(null);
//   }

//   function handleToggleStatus(item: InventoryItem) {
//     setInventory((previous) =>
//       previous.map((inventoryItem) =>
//         inventoryItem.id === item.id
//           ? { ...inventoryItem, isActive: !inventoryItem.isActive }
//           : inventoryItem,
//       ),
//     );

//     toast.success(
//       `${item.materialName} ${item.isActive ? "deactivated" : "activated"} successfully`,
//     );
//   }

//   function openHistory(item: InventoryItem | null = null) {
//     setHistoryInventoryId(item?.id ?? null);
//     setHistorySearch("");
//     setHistoryTypeFilter("all");
//     setHistoryCityFilter("all");
//     setHistoryCategoryFilter("all");
//     setHistoryBrandFilter("all");
//     setHistoryDateFrom("");
//     setHistoryDateTo("");
//     setHistoryModalOpen(true);
//   }

//   function handleDeleteInventory() {
//     if (!itemToDelete) return;

//     setInventory((previous) => previous.filter((item) => item.id !== itemToDelete.id));
//     toast.warning(`${itemToDelete.materialName} deleted successfully`);
//     setDeleteModalOpen(false);
//     setItemToDelete(null);
//   }

//   return (
//     <>
//       <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4">
//         <section>
//           <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
//             <SummaryCard
//               title="Total Inventory Items"
//               value={String(summary.totalItems)}
//               icon={Warehouse}
//               iconClassName="bg-blue-50 text-blue-700"
//             />
//             <SummaryCard
//               title="Low Stock Items"
//               value={String(summary.lowStockItems)}
//               icon={TriangleAlert}
//               iconClassName="bg-amber-50 text-amber-700"
//             />
//             <SummaryCard
//               title="Out of Stock Items"
//               value={String(summary.outOfStockItems)}
//               icon={CircleX}
//               iconClassName="bg-red-50 text-red-700"
//             />
//             <SummaryCard
//               title="Total Stock Value"
//               value={formatCurrency(summary.totalStockValue)}
//               icon={IndianRupee}
//               iconClassName="bg-emerald-50 text-emerald-700"
//             />
//           </div>

//           {/* INVENTORY CARD */}
//           <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
//             {/* HEADER */}
//             <div className="flex flex-col gap-4 p-4">
//               <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
//                 <div className="flex flex-col">
//                   <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
//                     Inventory
//                   </h2>
//                   <span className="mt-1 text-xs text-gray-400">
//                     Manage city-based material stock and transactions
//                   </span>
//                 </div>

//                 <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
//                   <button
//                     type="button"
//                     onClick={() => openHistory()}
//                     className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
//                   >
//                     <History size={14} />
//                     Transaction History
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => openStockModal("ADD")}
//                     className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
//                   >
//                     <Plus size={14} />
//                     Add Stock
//                   </button>
//                 </div>
//               </div>

//               {/* SEARCH + FILTERS */}
//               <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-7">
//                 <div className="relative md:col-span-2 xl:col-span-2">
//                   <Search
//                     size={14}
//                     className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
//                   />
//                   <input
//                     type="text"
//                     value={searchQuery}
//                     onChange={(event) => setSearchQuery(event.target.value)}
//                     placeholder="Search material, brand or category..."
//                     className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
//                   />
//                   {searchQuery && (
//                     <button
//                       type="button"
//                       onClick={() => setSearchQuery("")}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                       title="Clear search"
//                     >
//                       <X size={14} />
//                     </button>
//                   )}
//                 </div>

//                 <FilterSelect
//                   value={statusFilter}
//                   onChange={(value) => setStatusFilter(value as InventoryStatusFilter)}
//                   options={[
//                     { value: "all", label: "All Status" },
//                     { value: "active", label: "Active" },
//                     { value: "inactive", label: "Inactive" },
//                   ]}
//                 />

//                 <FilterSelect
//                   value={stockStatusFilter}
//                   onChange={(value) => setStockStatusFilter(value as StockStatusFilter)}
//                   options={[
//                     { value: "all", label: "All Stock" },
//                     { value: "in-stock", label: "In Stock" },
//                     { value: "low-stock", label: "Low Stock" },
//                     { value: "out-of-stock", label: "Out of Stock" },
//                   ]}
//                 />

//                 <FilterSelect
//                   value={categoryFilter}
//                   onChange={setCategoryFilter}
//                   options={[
//                     { value: "all", label: "All Categories" },
//                     ...categories.map((category) => ({
//                       value: category,
//                       label: category,
//                     })),
//                   ]}
//                 />

//                 <FilterSelect
//                   value={brandFilter}
//                   onChange={setBrandFilter}
//                   options={[
//                     { value: "all", label: "All Brands" },
//                     ...brands.map((brand) => ({
//                       value: brand,
//                       label: brand,
//                     })),
//                   ]}
//                 />

//                 <div className="flex gap-2">
//                   <FilterSelect
//                     value={cityFilter}
//                     onChange={setCityFilter}
//                     className="flex-1"
//                     options={[
//                       { value: "all", label: "All Cities" },
//                       ...cities.map((city) => ({ value: city, label: city })),
//                     ]}
//                   />

//                   <button
//                     type="button"
//                     onClick={clearFilters}
//                     className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800"
//                     title="Clear filters"
//                   >
//                     <RotateCcw size={14} />
//                   </button>
//                 </div>
//               </div>

//               <div className="flex items-center justify-between gap-3">
//                 <span className="text-xs font-medium text-gray-500">
//                   {filteredInventory.length} inventory records
//                 </span>
//                 <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
//                   <MapPin size={13} />
//                   City-based stock
//                 </div>
//               </div>
//             </div>

//             {/* TABLE */}
//             <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
//               {isLoading ? (
//                 <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
//                   <Loader2 className="mr-2 animate-spin" size={18} />
//                   Loading inventory...
//                 </div>
//               ) : filteredInventory.length === 0 ? (
//                 <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
//                   <Warehouse size={30} className="mb-3 text-gray-300" />
//                   <span className="mb-1 text-xs font-medium text-gray-400">
//                     No inventory records found
//                   </span>
//                   <span className="text-[11px] text-gray-400">
//                     Add stock to a material to create an inventory record
//                   </span>
//                 </div>
//               ) : (
//                 <table className="w-full min-w-362.5 border-collapse text-left">
//                   <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
//                     <tr className="bg-gray-50/75 backdrop-blur-[2px]">
//                       {[
//                         "Material",
//                         "Category",
//                         "Brand",
//                         "Unit",
//                         "City",
//                         "Current Quantity",
//                         "Minimum Stock",
//                         "Purchase Price",
//                         "Stock Value",
//                         "Stock Status",
//                         "Actions",
//                       ].map((heading) => (
//                         <th
//                           key={heading}
//                           className={`min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 ${
//                             heading === "Actions" ? "text-center" : ""
//                           }`}
//                         >
//                           {heading}
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>

//                   <tbody className="divide-y divide-gray-100 bg-white">
//                     {filteredInventory.map((item) => {
//                       const stockStatus = getStockStatus(item);

//                       return (
//                         <tr
//                           key={item.id}
//                           className="transition-colors duration-150 hover:bg-gray-50/80"
//                         >
//                           <td className="px-4 py-3 text-nowrap text-sm font-semibold text-gray-900">
//                             {item.materialName}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                             {item.category}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                             {item.brand}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-semibold text-gray-500">
//                             {item.unit}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                             {item.city}
//                           </td>
//                           <td className="px-4 py-3 text-sm font-bold text-gray-900">
//                             {item.quantity.toLocaleString("en-IN")}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-semibold text-gray-500">
//                             {item.minimumStock.toLocaleString("en-IN")}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                             {formatCurrency(item.purchaseCost)}
//                           </td>
//                           <td className="px-4 py-3 text-xs font-bold text-gray-900">
//                             {formatCurrency(item.quantity * item.purchaseCost)}
//                           </td>
//                           <td className="px-4 py-3 text-nowrap">
//                             <span
//                               className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getStockBadgeClasses(
//                                 stockStatus,
//                               )}`}
//                             >
//                               {stockStatus}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <ActionButton
//                                 title="Add Stock"
//                                 icon={PackagePlus}
//                                 className="text-blue-600 cursor-pointer hover:bg-blue-50"
//                                 onClick={() => openStockModal("ADD", item)}
//                               />
//                               <ActionButton
//                                 title="Reduce Stock"
//                                 icon={PackageMinus}
//                                 className="text-red-500 cursor-pointer hover:bg-red-50"
//                                 onClick={() => openStockModal("REDUCE", item)}
//                               />
//                               <ActionButton
//                                 title="Return Stock"
//                                 icon={Undo2}
//                                 className="text-emerald-600 cursor-pointer hover:bg-emerald-50"
//                                 onClick={() => openStockModal("RETURN", item)}
//                               />
//                               <ActionButton
//                                 title="Adjust Stock"
//                                 icon={SlidersHorizontal}
//                                 className="text-amber-600 cursor-pointer hover:bg-amber-50"
//                                 onClick={() => openStockModal("ADJUST", item)}
//                               />
//                               <ActionButton
//                                 title="Edit Inventory Details"
//                                 icon={Edit}
//                                 className="text-gray-500 cursor-pointer hover:bg-gray-100 hover:text-gray-800"
//                                 onClick={() => openDetailsModal(item)}
//                               />
//                               <ActionButton
//                                 title="View History"
//                                 icon={History}
//                                 className="text-violet-600 cursor-pointer hover:bg-violet-50"
//                                 onClick={() => openHistory(item)}
//                               />

//                               <button
//                                 type="button"
//                                 onClick={() => handleToggleStatus(item)}
//                                 className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
//                                   item.isActive ? "bg-green-500" : "bg-red-500"
//                                 }`}
//                                 title={
//                                   item.isActive
//                                     ? "Deactivate Inventory"
//                                     : "Activate Inventory"
//                                 }
//                               >
//                                 <span
//                                   className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
//                                     item.isActive ? "translate-x-4" : "translate-x-0"
//                                   }`}
//                                 />
//                               </button>

//                               <ActionButton
//                                 title="Delete Inventory"
//                                 icon={Trash2}
//                                 className="text-red-500 hover:bg-red-50 hover:text-red-700"
//                                 onClick={() => {
//                                   setItemToDelete(item);
//                                   setDeleteModalOpen(true);
//                                 }}
//                               />
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               )}
//             </div>
//           </div>
//         </section>

//         {/* STOCK OPERATION MODAL */}
//         {stockModalOpen && (
//           <Modal
//             title={
//               stockOperation === "ADD"
//                 ? "Add Stock"
//                 : stockOperation === "REDUCE"
//                   ? "Reduce Stock"
//                   : stockOperation === "RETURN"
//                     ? "Return Stock"
//                     : "Adjust Stock"
//             }
//             maxWidthClass="max-w-2xl"
//             onClose={closeStockModal}
//           >
//             <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//               {!selectedItem && (
//                 <div className="md:col-span-2">
//                   <Label>Search Material</Label>
//                   <div className="relative mb-2">
//                     <Search
//                       size={14}
//                       className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                     />
//                     <input
//                       type="text"
//                       value={materialSearch}
//                       onChange={(event) => setMaterialSearch(event.target.value)}
//                       placeholder="Search by material, brand or category..."
//                       className={`${INPUT_CLASS} pl-9`}
//                     />
//                   </div>
//                   <select
//                     value={selectedMaterialId}
//                     onChange={(event) => {
//                       const id = event.target.value;
//                       const item = inventory.find(
//                         (inventoryItem) => inventoryItem.id === id,
//                       );
//                       setSelectedMaterialId(id);
//                       setSelectedCity(item?.city ?? "");
//                       setPurchaseCostInput(item ? String(item.purchaseCost) : "");
//                       setMinimumStockInput(item ? String(item.minimumStock) : "");
//                     }}
//                     className={INPUT_CLASS}
//                   >
//                     <option value="">Select material</option>
//                     {searchableMaterials.map((item) => (
//                       <option key={item.id} value={item.id}>
//                         {item.materialName} — {item.brand} — {item.category}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               {modalItem && (
//                 <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-2">
//                   <ReadOnlyValue label="Material Name" value={modalItem.materialName} />
//                   <ReadOnlyValue label="Category" value={modalItem.category} />
//                   <ReadOnlyValue label="Brand" value={modalItem.brand} />
//                   <ReadOnlyValue label="Unit" value={modalItem.unit} />
//                 </div>
//               )}

//               <div>
//                 <Label>City</Label>
//                 <select
//                   value={selectedCity}
//                   onChange={(event) => setSelectedCity(event.target.value)}
//                   className={INPUT_CLASS}
//                 >
//                   <option value="">Select city</option>
//                   {CITY_OPTIONS.map((city) => (
//                     <option key={city} value={city}>
//                       {city}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <ReadOnlyInput
//                 label={
//                   stockOperation === "ADJUST"
//                     ? "Current System Quantity"
//                     : "Current Quantity"
//                 }
//                 value={String(currentQuantity)}
//               />

//               {stockOperation === "ADJUST" ? (
//                 <div>
//                   <Label>Actual Counted Quantity</Label>
//                   <input
//                     type="number"
//                     min="0"
//                     value={actualQuantityInput}
//                     onChange={(event) => setActualQuantityInput(event.target.value)}
//                     placeholder="Enter actual quantity"
//                     className={INPUT_CLASS}
//                   />
//                 </div>
//               ) : (
//                 <div>
//                   <Label>
//                     {stockOperation === "ADD"
//                       ? "Quantity to Add"
//                       : stockOperation === "REDUCE"
//                         ? "Quantity to Reduce"
//                         : "Quantity Returned"}
//                   </Label>
//                   <input
//                     type="number"
//                     min="0"
//                     value={quantityInput}
//                     onChange={(event) => setQuantityInput(event.target.value)}
//                     placeholder="Enter quantity"
//                     className={INPUT_CLASS}
//                   />
//                 </div>
//               )}

//               <ReadOnlyInput
//                 label={
//                   stockOperation === "ADJUST"
//                     ? "Difference"
//                     : stockOperation === "REDUCE"
//                       ? "Remaining Quantity"
//                       : "New Quantity"
//                 }
//                 value={
//                   stockOperation === "ADJUST"
//                     ? `${adjustmentDifference > 0 ? "+" : ""}${adjustmentDifference}`
//                     : String(calculatedQuantity)
//                 }
//                 danger={calculatedQuantity < 0}
//               />

//               {stockOperation === "ADD" && (
//                 <>
//                   <div>
//                     <Label>Purchase Price</Label>
//                     <input
//                       type="number"
//                       min="0"
//                       value={purchaseCostInput}
//                       onChange={(event) => setPurchaseCostInput(event.target.value)}
//                       placeholder="Enter purchase price"
//                       className={INPUT_CLASS}
//                     />
//                   </div>

//                   <div>
//                     <Label>Minimum Stock</Label>
//                     <input
//                       type="number"
//                       min="0"
//                       value={minimumStockInput}
//                       onChange={(event) => setMinimumStockInput(event.target.value)}
//                       placeholder="Enter minimum stock"
//                       className={INPUT_CLASS}
//                     />
//                   </div>
//                 </>
//               )}

//               <div className="md:col-span-2">
//                 <Label>{stockOperation === "ADJUST" ? "Reason" : "Remarks"}</Label>
//                 <textarea
//                   value={remarks}
//                   onChange={(event) => setRemarks(event.target.value)}
//                   placeholder={
//                     stockOperation === "ADJUST"
//                       ? "Enter adjustment reason..."
//                       : "Enter remarks..."
//                   }
//                   rows={3}
//                   className={`${INPUT_CLASS} resize-none`}
//                 />
//               </div>
//             </div>

//             <div className="mt-6 flex justify-end gap-2">
//               <SecondaryButton onClick={closeStockModal}>Cancel</SecondaryButton>
//               <PrimaryButton onClick={handleStockOperation} disabled={isSubmitting}>
//                 {isSubmitting && <Loader2 size={14} className="animate-spin" />}
//                 {stockOperation === "ADD"
//                   ? "Add Stock"
//                   : stockOperation === "REDUCE"
//                     ? "Reduce Stock"
//                     : stockOperation === "RETURN"
//                       ? "Return Stock"
//                       : "Adjust Stock"}
//               </PrimaryButton>
//             </div>
//           </Modal>
//         )}

//         {/* INVENTORY DETAILS MODAL */}
//         {detailsModalOpen && selectedItem && (
//           <Modal
//             title="Edit Inventory Details"
//             onClose={() => {
//               setDetailsModalOpen(false);
//               setSelectedItem(null);
//             }}
//           >
//             <div className="flex flex-col gap-4">
//               <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                 <p className="text-xs font-semibold text-gray-900">
//                   {selectedItem.materialName}
//                 </p>
//                 <p className="mt-1 text-[11px] text-gray-400">
//                   {selectedItem.brand} · {selectedItem.category} · {selectedItem.city}
//                 </p>
//               </div>

//               <div>
//                 <Label>Purchase Cost</Label>
//                 <input
//                   type="number"
//                   min="0"
//                   value={detailsPurchaseCost}
//                   onChange={(event) => setDetailsPurchaseCost(event.target.value)}
//                   className={INPUT_CLASS}
//                 />
//               </div>

//               <div>
//                 <Label>Minimum Stock</Label>
//                 <input
//                   type="number"
//                   min="0"
//                   value={detailsMinimumStock}
//                   onChange={(event) => setDetailsMinimumStock(event.target.value)}
//                   className={INPUT_CLASS}
//                 />
//               </div>

//               <label className="flex items-center gap-2 text-sm text-gray-900">
//                 <input
//                   type="checkbox"
//                   checked={detailsIsActive}
//                   onChange={(event) => setDetailsIsActive(event.target.checked)}
//                 />
//                 Active
//               </label>
//             </div>

//             <div className="mt-6 flex justify-end gap-2">
//               <SecondaryButton
//                 onClick={() => {
//                   setDetailsModalOpen(false);
//                   setSelectedItem(null);
//                 }}
//               >
//                 Cancel
//               </SecondaryButton>
//               <PrimaryButton onClick={handleUpdateDetails}>Update Details</PrimaryButton>
//             </div>
//           </Modal>
//         )}

//         {/* TRANSACTION HISTORY MODAL */}
//         {historyModalOpen && (
//           <Modal
//             title="Inventory Transaction History"
//             maxWidthClass="max-w-7xl"
//             onClose={() => setHistoryModalOpen(false)}
//           >
//             <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-7">
//               <div className="relative md:col-span-2 xl:col-span-2">
//                 <Search
//                   size={14}
//                   className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
//                 />
//                 <input
//                   type="text"
//                   value={historySearch}
//                   onChange={(event) => setHistorySearch(event.target.value)}
//                   placeholder="Search material or remarks..."
//                   className={`${INPUT_CLASS} pl-9`}
//                 />
//               </div>

//               <FilterSelect
//                 value={historyTypeFilter}
//                 onChange={setHistoryTypeFilter}
//                 options={[
//                   { value: "all", label: "All Types" },
//                   { value: "STOCK IN", label: "Stock In" },
//                   { value: "ISSUE", label: "Issue" },
//                   { value: "RETURN", label: "Return" },
//                   { value: "ADJUSTMENT", label: "Adjustment" },
//                 ]}
//               />

//               <FilterSelect
//                 value={historyCityFilter}
//                 onChange={setHistoryCityFilter}
//                 options={[
//                   { value: "all", label: "All Cities" },
//                   ...cities.map((city) => ({ value: city, label: city })),
//                 ]}
//               />

//               <FilterSelect
//                 value={historyCategoryFilter}
//                 onChange={setHistoryCategoryFilter}
//                 options={[
//                   { value: "all", label: "All Categories" },
//                   ...categories.map((category) => ({
//                     value: category,
//                     label: category,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={historyBrandFilter}
//                 onChange={setHistoryBrandFilter}
//                 options={[
//                   { value: "all", label: "All Brands" },
//                   ...brands.map((brand) => ({ value: brand, label: brand })),
//                 ]}
//               />

//               <button
//                 type="button"
//                 onClick={() => {
//                   setHistorySearch("");
//                   setHistoryTypeFilter("all");
//                   setHistoryCityFilter("all");
//                   setHistoryCategoryFilter("all");
//                   setHistoryBrandFilter("all");
//                   setHistoryDateFrom("");
//                   setHistoryDateTo("");
//                 }}
//                 className="flex h-8.5 items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
//               >
//                 <RotateCcw size={14} />
//                 Clear
//               </button>
//             </div>

//             <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
//               <div>
//                 <Label>Date From</Label>
//                 <input
//                   type="date"
//                   value={historyDateFrom}
//                   onChange={(event) => setHistoryDateFrom(event.target.value)}
//                   className={INPUT_CLASS}
//                 />
//               </div>
//               <div>
//                 <Label>Date To</Label>
//                 <input
//                   type="date"
//                   value={historyDateTo}
//                   onChange={(event) => setHistoryDateTo(event.target.value)}
//                   className={INPUT_CLASS}
//                 />
//               </div>
//             </div>

//             <div className="mt-4 max-h-[52vh] overflow-auto rounded-xl border border-gray-200">
//               {filteredTransactions.length === 0 ? (
//                 <div className="flex min-h-56 flex-col items-center justify-center bg-white text-center">
//                   <History size={30} className="mb-3 text-gray-300" />
//                   <p className="text-xs font-medium text-gray-400">
//                     No transactions found
//                   </p>
//                   <p className="mt-1 text-[11px] text-gray-400">
//                     Inventory transactions will appear here
//                   </p>
//                 </div>
//               ) : (
//                 <table className="w-full min-w-300 border-collapse text-left">
//                   <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
//                     <tr>
//                       {[
//                         "Date and Time",
//                         "Material",
//                         "Category",
//                         "Brand",
//                         "City",
//                         "Transaction Type",
//                         "Quantity Change",
//                         "Performed By",
//                         "Remarks",
//                       ].map((heading) => (
//                         <th
//                           key={heading}
//                           className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
//                         >
//                           {heading}
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-100 bg-white">
//                     {filteredTransactions.map((transaction) => (
//                       <tr key={transaction.id} className="hover:bg-gray-50/80">
//                         <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-gray-500">
//                           {new Date(transaction.createdAt).toLocaleString("en-IN", {
//                             day: "2-digit",
//                             month: "short",
//                             year: "numeric",
//                             hour: "2-digit",
//                             minute: "2-digit",
//                           })}
//                         </td>
//                         <td className="px-4 py-3 text-xs font-semibold text-gray-900">
//                           {transaction.materialName}
//                         </td>
//                         <td className="px-4 py-3 text-xs text-gray-600">
//                           {transaction.category}
//                         </td>
//                         <td className="px-4 py-3 text-xs text-gray-600">
//                           {transaction.brand}
//                         </td>
//                         <td className="px-4 py-3 text-xs font-semibold text-gray-600">
//                           {transaction.city}
//                         </td>
//                         <td className="px-4 py-3">
//                           <span
//                             className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none ${getTransactionBadgeClasses(
//                               transaction.type,
//                             )}`}
//                           >
//                             {transaction.type}
//                           </span>
//                         </td>
//                         <td
//                           className={`px-4 py-3 text-sm font-bold ${
//                             transaction.quantity >= 0
//                               ? "text-emerald-600"
//                               : "text-red-600"
//                           }`}
//                         >
//                           {transaction.quantity >= 0 ? "+" : ""}
//                           {transaction.quantity}
//                         </td>
//                         <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                           {transaction.performedBy}
//                         </td>
//                         <td className="max-w-64 px-4 py-3 text-xs text-gray-500">
//                           {transaction.remarks}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               )}
//             </div>

//             <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
//               <select className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none">
//                 <option>10 rows</option>
//                 <option>20 rows</option>
//                 <option>50 rows</option>
//               </select>

//               <div className="flex items-center gap-2">
//                 <SecondaryButton onClick={() => undefined}>Previous</SecondaryButton>
//                 <span className="text-xs font-semibold text-gray-500">Page 1</span>
//                 <SecondaryButton onClick={() => undefined}>Next</SecondaryButton>
//               </div>
//             </div>
//           </Modal>
//         )}

//         {/* DELETE MODAL */}
//         {deleteModalOpen && itemToDelete && (
//           <Modal
//             title="Delete Inventory"
//             onClose={() => {
//               setDeleteModalOpen(false);
//               setItemToDelete(null);
//             }}
//           >
//             <p className="mb-2 text-sm text-gray-600">
//               Are you sure you want to delete{" "}
//               <span className="font-semibold text-gray-900">
//                 {itemToDelete.materialName}
//               </span>
//               ?
//             </p>
//             <p className="text-sm text-gray-600">
//               This action <span className="font-semibold">cannot be undone</span>.
//             </p>

//             <div className="mt-6 flex justify-end gap-2">
//               <SecondaryButton
//                 onClick={() => {
//                   setDeleteModalOpen(false);
//                   setItemToDelete(null);
//                 }}
//               >
//                 Cancel
//               </SecondaryButton>
//               <button
//                 type="button"
//                 onClick={handleDeleteInventory}
//                 className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700"
//               >
//                 Delete
//               </button>
//             </div>
//           </Modal>
//         )}
//       </div>
//     </>
//   );
// }

"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CircleX,
  History,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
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

interface City {
  id: string;
  name: string;
  isActive: boolean;
}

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
  cityId: string;
  materialId: string;
  quantity: number;
  minimumStock: number;
  purchaseCost: number | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  city: City;
  material: Material;
}

interface InventoryTransaction {
  id: string;
  inventoryId: string;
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
    city: City;
    material: Material;
  };
}

const API = {
  inventory: "/api/inventory",
  materials: "/api/materials",
  cities: "/api/cities",
  inventoryById: (id: string) => `/api/inventory/${id}`,
  transaction: (id: string) => `/api/inventory/${id}/transaction`,
  itemTransactions: (id: string) => `/api/inventory/${id}/transactions`,
  allTransactions: "/api/inventory/transactions",
};

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

const OPERATION_OPTIONS: Array<{ value: ManageOperation; label: string }> = [
  { value: "STOCK_IN", label: "Add Stock" },
  { value: "ISSUE", label: "Issue Stock" },
  { value: "RETURN", label: "Return Stock" },
  { value: "ADJUSTMENT", label: "Adjust Stock" },
  { value: "EDIT_DETAILS", label: "Edit Inventory Details" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function extractArray<T>(payload: unknown, possibleKeys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (!isRecord(payload)) return [];

  for (const key of possibleKeys) {
    const value = payload[key];
    if (Array.isArray(value)) return value as T[];
  }

  return [];
}

function normalizeCity(raw: unknown): City {
  const city = isRecord(raw) ? raw : {};

  return {
    id: getText(city.id),
    name: getText(city.name),
    isActive: city.isActive !== false,
  };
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
  const city = normalizeCity(item.city);
  const material = normalizeMaterial(item.material);

  return {
    id: getText(item.id),
    cityId: getText(item.cityId, city.id),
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
    city,
    material,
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
        city: fallbackItem.city,
        material: fallbackItem.material,
      }
    : {
        id: getText(rawInventory.id, getText(transaction.inventoryId)),
        city: normalizeCity(rawInventory.city),
        material: normalizeMaterial(rawInventory.material),
      };

  return {
    id: getText(transaction.id),
    inventoryId: getText(transaction.inventoryId, inventory.id),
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
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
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
  if (!item.isActive) return "INACTIVE";
  if (item.quantity <= 0) return "OUT OF STOCK";
  if (item.quantity <= item.minimumStock) return "LOW STOCK";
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
        className={`max-h-[92vh] w-full overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6 ${maxWidthClass}`}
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

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>("all");
  const [stockStatusFilter, setStockStatusFilter] = useState<StockStatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createMaterialSearch, setCreateMaterialSearch] = useState("");
  const [createMaterialId, setCreateMaterialId] = useState("");
  const [createCityId, setCreateCityId] = useState("");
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

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyItem, setHistoryItem] = useState<InventoryItem | null>(null);
  const [historySearch, setHistorySearch] = useState("");
  const [historyTypeFilter, setHistoryTypeFilter] = useState("all");
  const [historyCityFilter, setHistoryCityFilter] = useState("all");
  const [historyCategoryFilter, setHistoryCategoryFilter] = useState("all");
  const [historyBrandFilter, setHistoryBrandFilter] = useState("all");
  const [historyDateFrom, setHistoryDateFrom] = useState("");
  const [historyDateTo, setHistoryDateTo] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

  const fetchInventory = useCallback(async () => {
    const payload = await apiRequest<unknown>(API.inventory);
    const records = extractArray<unknown>(payload, ["inventory", "items", "data"])
      .map(normalizeInventoryItem)
      .filter((item) => item.id && item.city.id && item.material.id);

    setInventory(records);
  }, []);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);

    try {
      const [inventoryPayload, materialsPayload, citiesPayload] = await Promise.all([
        apiRequest<unknown>(API.inventory),
        apiRequest<unknown>(API.materials),
        apiRequest<unknown>(API.cities),
      ]);

      const inventoryRecords = extractArray<unknown>(inventoryPayload, [
        "inventory",
        "items",
        "data",
      ])
        .map(normalizeInventoryItem)
        .filter((item) => item.id && item.city.id && item.material.id);

      const materialRecords = extractArray<unknown>(materialsPayload, [
        "materials",
        "items",
        "data",
      ])
        .map(normalizeMaterial)
        .filter((material) => material.id && material.isActive);

      const cityRecords = extractArray<unknown>(citiesPayload, [
        "cities",
        "items",
        "data",
      ])
        .map(normalizeCity)
        .filter((city) => city.id && city.isActive);

      setInventory(inventoryRecords);
      setMaterials(materialRecords);
      setCities(cityRecords);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const categories = useMemo(() => {
    const values = inventory.map((item) => item.material.category.name).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [inventory]);

  const brands = useMemo(() => {
    const values = inventory.map((item) => item.material.brand.name).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [inventory]);

  const inventoryCities = useMemo(() => {
    const cityMap = new Map<string, City>();
    inventory.forEach((item) => cityMap.set(item.city.id, item.city));
    return Array.from(cityMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return inventory.filter((item) => {
      const stockStatus = getStockStatus(item);
      const matchesSearch =
        !normalizedSearch ||
        item.material.name.toLowerCase().includes(normalizedSearch) ||
        item.material.brand.name.toLowerCase().includes(normalizedSearch) ||
        item.material.category.name.toLowerCase().includes(normalizedSearch) ||
        item.city.name.toLowerCase().includes(normalizedSearch);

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
        (brandFilter === "all" || item.material.brand.name === brandFilter) &&
        (cityFilter === "all" || item.city.id === cityFilter)
      );
    });
  }, [
    inventory,
    searchQuery,
    statusFilter,
    stockStatusFilter,
    categoryFilter,
    brandFilter,
    cityFilter,
  ]);

  const summary = useMemo(() => {
    return inventory.reduce(
      (result, item) => {
        const status = getStockStatus(item);
        result.totalItems += 1;
        result.totalStockValue += item.quantity * (item.purchaseCost ?? 0);
        if (status === "LOW STOCK") result.lowStockItems += 1;
        if (status === "OUT OF STOCK") result.outOfStockItems += 1;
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
        const alreadyExists = inventory.some(
          (item) => item.cityId === createCityId && item.materialId === material.id,
        );

        if (alreadyExists) return false;
        if (!query) return true;

        return `${material.name} ${material.brand.name} ${material.category.name}`
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [materials, inventory, createCityId, createMaterialSearch]);

  const selectedCreateMaterial = useMemo(
    () => materials.find((material) => material.id === createMaterialId) ?? null,
    [materials, createMaterialId],
  );

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = historySearch.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const transactionDate = transaction.createdAt.slice(0, 10);
      const material = transaction.inventory.material;
      const city = transaction.inventory.city;

      return (
        (!normalizedSearch ||
          material.name.toLowerCase().includes(normalizedSearch) ||
          material.brand.name.toLowerCase().includes(normalizedSearch) ||
          material.category.name.toLowerCase().includes(normalizedSearch) ||
          (transaction.remarks ?? "").toLowerCase().includes(normalizedSearch)) &&
        (historyTypeFilter === "all" || transaction.type === historyTypeFilter) &&
        (historyCityFilter === "all" || city.id === historyCityFilter) &&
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
    historyCityFilter,
    historyCategoryFilter,
    historyBrandFilter,
    historyDateFrom,
    historyDateTo,
  ]);

  const enteredManageQuantity = toNumber(manageQuantity);
  const enteredActualQuantity = toNumber(actualQuantity);

  const calculatedQuantity = useMemo(() => {
    if (!selectedItem) return 0;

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
    setCityFilter("all");
  }

  function resetCreateForm() {
    setCreateMaterialSearch("");
    setCreateMaterialId("");
    setCreateCityId("");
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

    if (!createCityId) {
      toast.error("Select a city");
      return;
    }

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
      toast.error("Purchase cost cannot be negative");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest(API.inventory, {
        method: "POST",
        body: JSON.stringify({
          cityId: createCityId,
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

  function openManageModal(item: InventoryItem) {
    setSelectedItem(item);
    setManageOperation("STOCK_IN");
    setManageQuantity("");
    setActualQuantity("");
    setManagePurchaseCost(item.purchaseCost === null ? "" : String(item.purchaseCost));
    setManageMinimumStock(String(item.minimumStock));
    setManageIsActive(item.isActive);
    setManageRemarks("");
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
  }

  function changeManageOperation(operation: ManageOperation) {
    if (!selectedItem) return;

    setManageOperation(operation);
    setManageQuantity("");
    setActualQuantity("");
    setManageRemarks("");
    setManagePurchaseCost(
      selectedItem.purchaseCost === null ? "" : String(selectedItem.purchaseCost),
    );
    setManageMinimumStock(String(selectedItem.minimumStock));
    setManageIsActive(selectedItem.isActive);
  }

  async function handleManageSubmit() {
    if (!selectedItem) return;

    if (manageOperation === "EDIT_DETAILS") {
      const minimumStock = toNumber(manageMinimumStock);
      const purchaseCost =
        managePurchaseCost.trim() === "" ? null : toNumber(managePurchaseCost);

      if (minimumStock < 0) {
        toast.error("Minimum stock cannot be negative");
        return;
      }

      if (purchaseCost !== null && purchaseCost < 0) {
        toast.error("Purchase cost cannot be negative");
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

      if (
        (manageOperation === "ISSUE" || manageOperation === "RETURN") &&
        !manageRemarks.trim()
      ) {
        toast.error("Remarks are required for this operation");
        return;
      }
    }

    const purchaseCost =
      managePurchaseCost.trim() === "" ? null : toNumber(managePurchaseCost);

    if (manageOperation === "STOCK_IN" && purchaseCost !== null && purchaseCost < 0) {
      toast.error("Purchase cost cannot be negative");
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

  function resetHistoryFilters() {
    setHistorySearch("");
    setHistoryTypeFilter("all");
    setHistoryCityFilter("all");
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

  async function handleDeleteInventory() {
    if (!itemToDelete) return;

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
        body: JSON.stringify({ reason: deleteReason.trim() }),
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

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4">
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
            title="Total Stock Value"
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
                  Manage city-based material stock and transaction history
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
                  onClick={() => setCreateModalOpen(true)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
                >
                  <Plus size={14} />
                  Add Inventory
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-7">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search material, brand, category or city..."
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
                  { value: "all", label: "All Status" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />

              <FilterSelect
                value={stockStatusFilter}
                onChange={(value) => setStockStatusFilter(value as StockStatusFilter)}
                options={[
                  { value: "all", label: "All Stock" },
                  { value: "in-stock", label: "In Stock" },
                  { value: "low-stock", label: "Low Stock" },
                  { value: "out-of-stock", label: "Out of Stock" },
                ]}
              />

              <FilterSelect
                value={categoryFilter}
                onChange={setCategoryFilter}
                options={[
                  { value: "all", label: "All Categories" },
                  ...categories.map((category) => ({
                    value: category,
                    label: category,
                  })),
                ]}
              />

              <FilterSelect
                value={brandFilter}
                onChange={setBrandFilter}
                options={[
                  { value: "all", label: "All Brands" },
                  ...brands.map((brand) => ({ value: brand, label: brand })),
                ]}
              />

              <div className="flex gap-2">
                <FilterSelect
                  value={cityFilter}
                  onChange={setCityFilter}
                  className="flex-1"
                  options={[
                    { value: "all", label: "All Cities" },
                    ...inventoryCities.map((city) => ({
                      value: city.id,
                      label: city.name,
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
                <MapPin size={13} />
                City-based stock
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
                  Create an inventory record for an active material and city
                </span>
              </div>
            ) : (
              <table className="w-full min-w-362.5 border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                  <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                    {[
                      "Material",
                      "Category",
                      "Brand",
                      "Unit",
                      "City",
                      "Current Quantity",
                      "Minimum Stock",
                      "Purchase Cost",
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
                        <td className="px-4 py-3 text-xs font-medium text-gray-600">
                          {item.material.category.name}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-gray-600">
                          {item.material.brand.name}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-gray-500">
                          {item.material.unit}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                          {item.city.name}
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
                              onClick={() => openManageModal(item)}
                              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#15537c]"
                            >
                              <SlidersHorizontal size={13} />
                              Manage Stock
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
            <div>
              <Label>City</Label>
              <select
                value={createCityId}
                onChange={(event) => {
                  setCreateCityId(event.target.value);
                  setCreateMaterialId("");
                }}
                className={INPUT_CLASS}
              >
                <option value="">Select city</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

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

            <div className="md:col-span-2">
              <Label>Search Material</Label>
              <div className="relative mb-2">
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

              <select
                value={createMaterialId}
                onChange={(event) => setCreateMaterialId(event.target.value)}
                disabled={!createCityId}
                className={INPUT_CLASS}
              >
                <option value="">
                  {createCityId
                    ? "Select material"
                    : "Select a city before choosing a material"}
                </option>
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

            <div>
              <Label>Purchase Cost</Label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={createPurchaseCost}
                onChange={(event) => setCreatePurchaseCost(event.target.value)}
                placeholder="Enter purchase cost"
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
              <ReadOnlyValue label="City" value={selectedItem.city.name} />
              <ReadOnlyValue
                label="Current Stock"
                value={`${selectedItem.quantity.toLocaleString("en-IN")} ${selectedItem.material.unit}`}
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
                  <Label>Purchase Cost</Label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={managePurchaseCost}
                    onChange={(event) => setManagePurchaseCost(event.target.value)}
                    placeholder="Enter purchase cost"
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

                {manageOperation === "STOCK_IN" && (
                  <div className="md:col-span-2">
                    <Label>Latest Purchase Cost</Label>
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
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-7">
            <div className="relative md:col-span-2 xl:col-span-2">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={historySearch}
                onChange={(event) => setHistorySearch(event.target.value)}
                placeholder="Search material, brand or remarks..."
                className={`${INPUT_CLASS} pl-9`}
              />
            </div>

            <FilterSelect
              value={historyTypeFilter}
              onChange={setHistoryTypeFilter}
              options={[
                { value: "all", label: "All Types" },
                { value: "STOCK_IN", label: "Stock In" },
                { value: "ISSUE", label: "Issue" },
                { value: "RETURN", label: "Return" },
                { value: "ADJUSTMENT", label: "Adjustment" },
              ]}
            />

            <FilterSelect
              value={historyCityFilter}
              onChange={setHistoryCityFilter}
              options={[
                { value: "all", label: "All Cities" },
                ...inventoryCities.map((city) => ({
                  value: city.id,
                  label: city.name,
                })),
              ]}
            />

            <FilterSelect
              value={historyCategoryFilter}
              onChange={setHistoryCategoryFilter}
              options={[
                { value: "all", label: "All Categories" },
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
                { value: "all", label: "All Brands" },
                ...brands.map((brand) => ({ value: brand, label: brand })),
              ]}
            />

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
                onChange={(event) => setHistoryDateFrom(event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <Label>Date To</Label>
              <input
                type="date"
                value={historyDateTo}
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
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                  <tr>
                    {[
                      "Date and Time",
                      "Material",
                      "Category",
                      "Brand",
                      "City",
                      "Transaction Type",
                      "Quantity Change",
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

                <tbody className="divide-y divide-gray-100 bg-white">
                  {filteredTransactions.map((transaction) => {
                    const material = transaction.inventory.material;
                    const city = transaction.inventory.city;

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
                        <td className="px-4 py-3 text-xs font-semibold text-gray-600">
                          {city.name}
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
              {itemToDelete.material.brand.name} · {itemToDelete.city.name}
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
    </div>
  );
}
