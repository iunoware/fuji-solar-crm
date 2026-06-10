/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  Filter,
  // ArrowUpDown,
  // Download,
  Plus,
  X,
  // Calendar,
  MapPin,
  // User,
  Clock,
  Boxes,
  Loader2,
  Edit2,
  TrendingUp,
  AlertTriangle,
  Map,
  CheckCircle,
} from "lucide-react";
import { getCurrentUser } from "@/src/lib/current-user";

interface City {
  id: string;
  name: string;
  isActive: boolean;
}

interface Material {
  id: string;
  name: string;
  unit: string;
  isActive: boolean;
}

interface InventoryTransaction {
  id: string;
  inventoryId: string;
  type: "STOCK_IN" | "ISSUE" | "RETURN" | "ADJUSTMENT";
  quantity: number;
  remarks: string | null;
  createdById: string;
  createdAt: string;
  createdBy: {
    name: string;
  };
}

interface InventoryItem {
  id: string;
  cityId: string;
  materialId: string;
  brand: string;
  specification: string | null;
  minimumStock: number | null;
  purchaseCost: number | null;
  quantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  material: Material;
  city: City;
  transactions?: InventoryTransaction[];
}

export default function InventoryPage() {
  const router = useRouter();
  const currentUser = getCurrentUser();
  const isSiteEngineer = currentUser.role === "SITE_ENGINEER";
  const isCityAdmin = currentUser.role === "CITY_ADMIN";

  // Data states
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  // const [selectedCityTab, setSelectedCityTab] = useState<string>("all");
  const [selectedCityTab, setSelectedCityTab] = useState<string>(
    isCityAdmin && currentUser.cityId ? currentUser.cityId : "all",
  );
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [filterCityId, setFilterCityId] = useState("all");
  const [filterMaterialName, setFilterMaterialName] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterSpec, setFilterSpec] = useState("");
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [filterIsActive, setFilterIsActive] = useState("all");

  // Selection states
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Interactive UI states
  const [activeDetailItem, setActiveDetailItem] = useState<InventoryItem | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const [isStockInOpen, setIsStockInOpen] = useState(false);
  const [stockInItem, setStockInItem] = useState<InventoryItem | null>(null);
  const [stockInQty, setStockInQty] = useState<number>(1);
  const [stockInCost, setStockInCost] = useState<string>("");
  const [stockInRemarks, setStockInRemarks] = useState<string>("");

  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustRemarks, setAdjustRemarks] = useState<string>("");

  // Toast notifications
  // const [toast, setToast] = useState<{
  //   message: string;
  //   type: "success" | "error";
  // } | null>(null);

  // const showToast = useCallback((message: string, type: "success" | "error") => {
  //   setToast({ message, type });
  //   setTimeout(() => {
  //     setToast(null);
  //   }, 4000);
  // }, []);

  // Fetch Cities
  const fetchCities = useCallback(async () => {
    try {
      const res = await fetch("/api/cities");
      if (res.ok) {
        const data = await res.json();
        setCities(data);
      }
    } catch (err) {
      console.error(err);
      // showToast("Error loading cities", "error");
      toast.error("Error loading cities");
    }
  }, []);

  // Fetch Inventory List
  const fetchInventory = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();

      // Enforce CITY_ADMIN filter
      if (isCityAdmin && currentUser.cityId) {
        params.append("cityId", currentUser.cityId);
      } else if (selectedCityTab !== "all") {
        params.append("cityId", selectedCityTab);
      } else if (filterCityId !== "all") {
        params.append("cityId", filterCityId);
      }

      if (searchQuery) {
        params.append("materialName", searchQuery);
      }
      if (filterMaterialName) {
        params.append("materialName", filterMaterialName);
      }
      if (filterBrand) {
        params.append("brand", filterBrand);
      }
      if (filterSpec) {
        params.append("specification", filterSpec);
      }
      if (filterLowStockOnly) {
        params.append("lowStockOnly", "true");
      }
      if (filterIsActive !== "all") {
        params.append("isActive", filterIsActive);
      }

      const res = await fetch(`/api/inventory?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setInventory(data);
      } else {
        const data = await res.json();
        // showToast(data.error || "Failed to load inventory", "error");
        toast.error(data.error || "Failed to lead inventory");
      }
    } catch (err) {
      console.error(err);
      // showToast("Network error fetching inventory", "error");
      toast.error("Network error fetching inventory");
    } finally {
      setIsLoading(false);
    }
  }, [
    selectedCityTab,
    filterCityId,
    searchQuery,
    filterMaterialName,
    filterBrand,
    filterSpec,
    filterLowStockOnly,
    filterIsActive,
    isCityAdmin,
    currentUser.cityId,
    // showToast,
  ]);

  // useEffect(() => {
  //   fetchCities();
  //   if (isCityAdmin && currentUser.cityId) {
  //     setSelectedCityTab(currentUser.cityId);
  //   }
  // }, [fetchCities, isCityAdmin, currentUser.cityId]);

  // useEffect(() => {
  //   fetchInventory();
  // }, [fetchInventory]);

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Open side drawer and load fresh transaction details
  const handleOpenDrawer = async (item: InventoryItem) => {
    setActiveDetailItem(item);
    setDrawerLoading(true);
    try {
      const res = await fetch(`/api/inventory/${item.id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveDetailItem(data);
      }
    } catch (err) {
      console.error("Failed to load item transactions", err);
    } finally {
      setDrawerLoading(false);
    }
  };

  // Checkbox interactions
  const toggleRowSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAllRows = () => {
    const allVisibleSelected =
      inventory.length > 0 && inventory.every((item) => selectedIds.has(item.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        inventory.forEach((item) => next.delete(item.id));
      } else {
        inventory.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  // Bulk operations
  const handleBulkToggleActive = async () => {
    if (isSiteEngineer) return;
    try {
      setIsMutating(true);
      let successCount = 0;
      for (const id of Array.from(selectedIds)) {
        const item = inventory.find((i) => i.id === id);
        if (!item) continue;
        const res = await fetch(`/api/inventory/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !item.isActive }),
        });
        if (res.ok) successCount++;
      }
      // showToast(`Toggled status for ${successCount} items`, "success");
      toast.success(`Toggled status for ${successCount} items`);
      setSelectedIds(new Set());
      fetchInventory();
    } catch (err) {
      console.error(err);
      // showToast("Error updating items", "error");
      toast.error("Error updating items");
    } finally {
      setIsMutating(false);
    }
  };

  const handleBulkExport = () => {
    const selectedItems = inventory.filter((item) => selectedIds.has(item.id));
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Material,Brand,Specification,Unit,Stock,MinStock,Cost,City,Active\n" +
      selectedItems
        .map(
          (item) =>
            `"${item.material.name}","${item.brand}","${item.specification || ""}","${item.material.unit}",${item.quantity},${item.minimumStock || 0},${item.purchaseCost || 0},"${item.city.name}",${item.isActive}`,
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Fuji_Inventory_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // showToast(`Exported ${selectedItems.length} items to CSV`, "success");
    toast.success(`Exported ${selectedItems.length} items to CSV`);
    setSelectedIds(new Set());
  };

  // Actions submits
  const handleStockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSiteEngineer || !stockInItem || stockInQty < 1) return;
    try {
      setIsMutating(true);
      const res = await fetch(`/api/inventory/${stockInItem.id}/stock-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: stockInQty,
          remarks: stockInRemarks,
          purchaseCost: stockInCost ? Number(stockInCost) : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        // showToast("", "success");
        toast.success("Stock added successfully");
        setIsStockInOpen(false);
        setStockInQty(1);
        setStockInRemarks("");
        setStockInCost("");
        fetchInventory();
        if (activeDetailItem && activeDetailItem.id === stockInItem.id) {
          handleOpenDrawer(data);
        }
      } else {
        // showToast(, "error");
        toast.error(data.error || "Failed to add stock");
      }
    } catch (err) {
      console.error(err);
      // showToast("", "error");
      toast.error("Error processing transaction");
    } finally {
      setIsMutating(false);
    }
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSiteEngineer || !adjustItem || adjustQty < 0 || !adjustRemarks.trim()) return;
    try {
      setIsMutating(true);
      const res = await fetch(`/api/inventory/${adjustItem.id}/adjustment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newQuantity: adjustQty,
          remarks: adjustRemarks,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        // showToast("", "success");
        toast.success("Stock adjusted successfully");
        setIsAdjustOpen(false);
        setAdjustQty(0);
        setAdjustRemarks("");
        fetchInventory();
        if (activeDetailItem && activeDetailItem.id === adjustItem.id) {
          handleOpenDrawer(data);
        }
      } else {
        // showToast(, "error");
        toast.error(data.error || "Failed to adjust stock");
      }
    } catch (err) {
      // showToast("", "error");
      toast.error("Error processing adjustment");
      console.error(err);
    } finally {
      setIsMutating(false);
    }
  };

  // Helper formatting values
  const formatCost = (val: number | null) => {
    if (val === null || val === undefined) return "—";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val);
  };

  const getRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  };

  // Dynamic statistics row calculations
  const stats = useMemo(() => {
    const totalItems = inventory.length;
    const lowStockCount = inventory.filter(
      (item) => item.quantity <= (item.minimumStock ?? 0),
    ).length;
    const uniqueCitiesCount = new Set(inventory.map((item) => item.cityId)).size;
    const inStockCount = inventory.filter((item) => item.quantity > 0).length;

    return {
      totalItems,
      lowStockCount,
      uniqueCitiesCount,
      inStockCount,
    };
  }, [inventory]);

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden text-xs">
      {/* 1. BULK ACTION BAR */}
      {selectedIds.size > 0 && !isSiteEngineer && (
        <div className="bg-[#1d6fa4] text-white px-6 py-3 flex items-center justify-between z-40 transition-all shadow-md animate-in slide-in-from-top duration-200 shrink-0">
          <div className="flex items-center gap-6">
            <span className="text-[13px] font-bold tracking-wide">
              {selectedIds.size} Selected
            </span>
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleBulkToggleActive}
                disabled={isMutating}
                className="bg-white/15 hover:bg-white/25 disabled:opacity-50 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Toggle Active/Inactive
              </button>
              <button
                onClick={handleBulkExport}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Export Selected
              </button>
            </div>
          </div>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-white hover:text-white/80 font-semibold text-xs tracking-wide bg-transparent border-none cursor-pointer py-1 px-3"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* 2. TOP BAR */}
      <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0 bg-white">
        {/* ROW 1: Title, Search, Filters, Add Button */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[17px] font-medium text-gray-900 m-0">Inventory</h2>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-70 relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by material name…"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3.5 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              className={`p-2 border rounded-lg transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
                isFilterDropdownOpen
                  ? "bg-gray-150 border-gray-300 text-gray-900"
                  : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
            >
              <Filter size={15} />
            </button>

            {!isSiteEngineer && (
              <button
                onClick={() => router.push("/inventory/add")}
                className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer"
              >
                <Plus size={14} />
                Add Item
              </button>
            )}
          </div>
        </div>

        {/* Filter Dropdown Panel */}
        {isFilterDropdownOpen && (
          <div className="bg-gray-50/75 p-4 rounded-xl border border-gray-150 flex flex-col gap-4 animate-[zoomIn_0.15s_ease-out]">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
              {/* City (Super admin only) */}
              {currentUser.role === "SUPER_ADMIN" && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                    City
                  </label>
                  <select
                    value={filterCityId}
                    onChange={(e) => setFilterCityId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-[#1d6fa4]"
                  >
                    <option value="all">All Cities</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Material Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                  Material Name
                </label>
                <input
                  type="text"
                  value={filterMaterialName}
                  onChange={(e) => setFilterMaterialName(e.target.value)}
                  placeholder="Material name..."
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-[#1d6fa4]"
                />
              </div>

              {/* Brand */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                  Brand
                </label>
                <input
                  type="text"
                  value={filterBrand}
                  onChange={(e) => setFilterBrand(e.target.value)}
                  placeholder="Brand..."
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-[#1d6fa4]"
                />
              </div>

              {/* Specification */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                  Specification
                </label>
                <input
                  type="text"
                  value={filterSpec}
                  onChange={(e) => setFilterSpec(e.target.value)}
                  placeholder="Spec/Variant..."
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-[#1d6fa4]"
                />
              </div>

              {/* Active / Inactive filter */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                  Status
                </label>
                <select
                  value={filterIsActive}
                  onChange={(e) => setFilterIsActive(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-[#1d6fa4]"
                >
                  <option value="all">All</option>
                  <option value="true">Active Only</option>
                  <option value="false">Inactive Only</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="lowStockCheck"
                  checked={filterLowStockOnly}
                  onChange={(e) => setFilterLowStockOnly(e.target.checked)}
                  className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                />
                <label
                  htmlFor="lowStockCheck"
                  className="text-xs text-gray-700 font-semibold cursor-pointer"
                >
                  Show Low Stock Items Only
                </label>
              </div>

              <button
                onClick={() => {
                  setFilterCityId("all");
                  setFilterMaterialName("");
                  setFilterBrand("");
                  setFilterSpec("");
                  setFilterLowStockOnly(false);
                  setFilterIsActive("all");
                  setSearchQuery("");
                }}
                className="text-xs text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer font-semibold"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}

        {/* ROW 2: City Tabs Filter (Only visible/active tab if CITY_ADMIN) */}
        <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {isCityAdmin ? (
              // City Admins only see their city tab
              cities
                .filter((c) => c.id === currentUser.cityId)
                .map((city) => (
                  <button
                    key={city.id}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-900 border-none whitespace-nowrap"
                  >
                    {city.name}
                  </button>
                ))
            ) : (
              // Super Admin / Site Engineers see all active cities + "All" tab
              <>
                <button
                  onClick={() => setSelectedCityTab("all")}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
                    selectedCityTab === "all"
                      ? "bg-gray-100 text-gray-900 font-semibold"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-800 bg-transparent"
                  }`}
                >
                  All Cities
                </button>
                {cities.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCityTab(city.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
                      selectedCityTab === city.id
                        ? "bg-gray-100 text-gray-900 font-semibold"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-800 bg-transparent"
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </>
            )}
          </div>

          <span className="text-xs text-gray-500 font-medium shrink-0">
            {inventory.length} items
          </span>
        </div>
      </div>

      {/* 3. STATS ROW (4 Cards) */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 border-b border-gray-100 shrink-0 bg-white select-none">
        {/* Card 1: Total Items */}
        <div className="p-3.5 px-5 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5 flex items-center gap-1.5">
            <Boxes size={12} className="text-gray-400" />
            Total Items
          </span>
          <span className="text-[20px] font-bold text-gray-900 leading-tight">
            {stats.totalItems}
          </span>
        </div>

        {/* Card 2: Low Stock */}
        <div className="p-3.5 px-5 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5 flex items-center gap-1.5">
            <AlertTriangle size={12} className="text-amber-500" />
            Low Stock
          </span>
          <span
            className={`text-[20px] font-bold leading-tight ${stats.lowStockCount > 0 ? "text-red-500" : "text-gray-900"}`}
          >
            {stats.lowStockCount}
          </span>
        </div>

        {/* Card 3: Active Cities */}
        <div className="p-3.5 px-5 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5 flex items-center gap-1.5">
            <Map size={12} className="text-gray-400" />
            Cities
          </span>
          <span className="text-[20px] font-bold text-gray-900 leading-tight">
            {stats.uniqueCitiesCount}
          </span>
        </div>

        {/* Card 4: In Stock */}
        <div className="p-3.5 px-5 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5 flex items-center gap-1.5">
            <CheckCircle size={12} className="text-emerald-500" />
            In Stock
          </span>
          <span className="text-[20px] font-bold text-emerald-600 leading-tight">
            {stats.inStockCount}
          </span>
        </div>
      </div>

      {/* 4. MAIN INVENTORY TABLE */}
      <div className="flex-1 min-h-0 overflow-auto bg-gray-50/50">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-400 font-semibold">
            <Loader2 className="animate-spin mr-2" size={18} /> Loading inventory...
          </div>
        ) : inventory.length === 0 ? (
          <div className="py-20 text-center text-xs text-gray-400 font-medium bg-white">
            No matching inventory items found.
          </div>
        ) : (
          <table className="w-full text-left border-collapse table-fixed select-none">
            <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
              <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                {/* Checkbox */}
                {!isSiteEngineer && (
                  <th className="w-10 py-3 pl-4">
                    <input
                      type="checkbox"
                      checked={
                        inventory.length > 0 &&
                        inventory.every((item) => selectedIds.has(item.id))
                      }
                      onChange={toggleAllRows}
                      className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                    />
                  </th>
                )}
                <th className="w-45 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Material Name
                </th>
                <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Brand
                </th>
                <th className="w-30 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Specification
                </th>
                <th className="w-15 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Unit
                </th>
                <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Current Stock
                </th>
                <th className="w-20 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Min Stock
                </th>
                <th className="w-27.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Purchase Cost
                </th>
                <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  City
                </th>
                <th className="w-20 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Status
                </th>
                <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Last Updated
                </th>
                <th className="w-50 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white">
              {inventory.map((item) => {
                const isSelected = selectedIds.has(item.id);
                const isLowStock = item.quantity <= (item.minimumStock ?? 0);

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-gray-50/80 transition-colors duration-150 cursor-pointer ${
                      isSelected ? "bg-[#E6F1FB] hover:bg-[#D5E8FA]" : ""
                    } ${isLowStock ? "border-l-2 border-l-red-400 bg-red-50/20" : ""}`}
                    onClick={() => handleOpenDrawer(item)}
                  >
                    {/* Checkbox */}
                    {!isSiteEngineer && (
                      <td
                        className="py-2.5 pl-4"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRowSelect(item.id);
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                        />
                      </td>
                    )}

                    {/* Material Name */}
                    <td className="py-2.5 px-3 font-semibold text-gray-900 truncate">
                      {item.material.name}
                    </td>

                    {/* Brand */}
                    <td className="py-2.5 px-3 text-gray-700 truncate">{item.brand}</td>

                    {/* Specification */}
                    <td className="py-2.5 px-3 text-gray-700 truncate">
                      {item.specification || "—"}
                    </td>

                    {/* Unit */}
                    <td className="py-2.5 px-3 text-gray-500 font-medium">
                      {item.material.unit}
                    </td>

                    {/* Current Stock */}
                    <td
                      className={`py-2.5 px-3 font-bold ${isLowStock ? "text-red-600" : "text-gray-900"}`}
                    >
                      {item.quantity}
                    </td>

                    {/* Min Stock */}
                    <td className="py-2.5 px-3 text-gray-500 font-semibold">
                      {item.minimumStock ?? 0}
                    </td>

                    {/* Cost */}
                    <td className="py-2.5 px-3 text-gray-700 font-semibold">
                      {formatCost(item.purchaseCost)}
                    </td>

                    {/* City */}
                    <td className="py-2.5 px-3 text-gray-700 truncate">
                      {item.city.name}
                    </td>

                    {/* Active Badge */}
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none ${
                          item.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-gray-100 text-gray-500 border border-gray-200"
                        }`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Last Updated */}
                    <td className="py-2.5 px-3 text-[11px] text-gray-400 font-semibold">
                      {getRelativeTime(item.updatedAt)}
                    </td>

                    {/* Actions cell */}
                    <td
                      className="py-2.5 px-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenDrawer(item)}
                          className="px-2 py-1 text-[10px] font-semibold text-gray-650 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors cursor-pointer bg-white"
                        >
                          View
                        </button>

                        {!isSiteEngineer && (
                          <>
                            <button
                              onClick={() => {
                                setStockInItem(item);
                                setStockInQty(1);
                                setStockInCost(
                                  item.purchaseCost ? String(item.purchaseCost) : "",
                                );
                                setStockInRemarks("");
                                setIsStockInOpen(true);
                              }}
                              className="px-2 py-1 text-[10px] font-semibold text-[#1d6fa4] hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors cursor-pointer bg-white"
                            >
                              Stock In
                            </button>
                            <button
                              onClick={() => {
                                setAdjustItem(item);
                                setAdjustQty(item.quantity);
                                setAdjustRemarks("");
                                setIsAdjustOpen(true);
                              }}
                              className="px-2 py-1 text-[10px] font-semibold text-amber-600 hover:bg-amber-50 border border-amber-200 rounded-lg transition-colors cursor-pointer bg-white"
                            >
                              Adjust
                            </button>
                            <button
                              onClick={() => router.push(`/inventory/${item.id}/edit`)}
                              className="p-1 text-gray-400 hover:text-gray-700 border border-gray-200 rounded-lg transition-colors cursor-pointer bg-white"
                              title="Edit Item"
                            >
                              <Edit2 size={12} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* 5. SIDE DRAWER - DETAIL PANEL */}
      {activeDetailItem && (
        <div className="fixed inset-0 z-9990 flex justify-end select-none">
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
            onClick={() => setActiveDetailItem(null)}
          ></div>

          <div className="relative w-full max-w-sm h-full bg-white border-l border-gray-200 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
              <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
                Inventory Detail
              </span>
              <button
                onClick={() => setActiveDetailItem(null)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-none">
              {/* Profile Card Summary */}
              <div className="flex items-center gap-3.5 pb-5 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1d6fa4] flex items-center justify-center font-bold text-lg shrink-0 shadow-sm">
                  <Boxes size={22} />
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 m-0 truncate">
                    {activeDetailItem.material.name}
                  </h3>
                  <span className="text-xs text-gray-400 mt-0.5 font-semibold">
                    {activeDetailItem.brand}{" "}
                    {activeDetailItem.specification
                      ? `| ${activeDetailItem.specification}`
                      : ""}
                  </span>
                </div>
              </div>

              {/* Prominent Current Stock */}
              <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center justify-center border border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Current Stock Level
                </span>
                <span
                  className={`text-3xl font-extrabold tracking-tight ${
                    activeDetailItem.quantity <= (activeDetailItem.minimumStock ?? 0)
                      ? "text-red-500"
                      : "text-[#1d6fa4]"
                  }`}
                >
                  {activeDetailItem.quantity}{" "}
                  <span className="text-sm font-medium text-gray-400">
                    {activeDetailItem.material.unit}
                  </span>
                </span>
              </div>

              {/* Quick Details Fields list */}
              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
                  Item Specifications
                </h4>

                {/* City */}
                <div className="flex items-start gap-3 text-xs">
                  <MapPin size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      City Location
                    </span>
                    <span className="text-gray-750 font-semibold">
                      {activeDetailItem.city.name}
                    </span>
                  </div>
                </div>

                {/* Min Stock */}
                <div className="flex items-start gap-3 text-xs">
                  <AlertTriangle size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Minimum Stock limit
                    </span>
                    <span className="text-gray-755 font-bold">
                      {activeDetailItem.minimumStock ?? 0}{" "}
                      {activeDetailItem.material.unit}
                    </span>
                  </div>
                </div>

                {/* Cost */}
                <div className="flex items-start gap-3 text-xs">
                  <TrendingUp size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Purchase Cost
                    </span>
                    <span className="text-gray-756 font-semibold">
                      {formatCost(activeDetailItem.purchaseCost)}
                    </span>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-start gap-3 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${activeDetailItem.isActive ? "bg-emerald-500" : "bg-gray-400"}`}
                  ></span>
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Status
                    </span>
                    <span className="text-gray-758 font-medium">
                      {activeDetailItem.isActive
                        ? "Active (Receivable & Issuable)"
                        : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transactions History Timeline */}
              <div className="flex flex-col gap-4 pt-4 border-t border-gray-100">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0 flex items-center gap-1.5">
                  <Clock size={12} />
                  Last 5 Transactions
                </h4>

                {drawerLoading ? (
                  <div className="flex items-center justify-center py-4 text-gray-400">
                    <Loader2 size={14} className="animate-spin mr-1.5" /> Loading
                    timeline...
                  </div>
                ) : !activeDetailItem.transactions ||
                  activeDetailItem.transactions.length === 0 ? (
                  <span className="text-gray-400 text-xs italic">
                    No transactions found for this item.
                  </span>
                ) : (
                  <div className="flex flex-col gap-3.5 text-xs relative pl-4 border-l border-gray-150 ml-1.5">
                    {activeDetailItem.transactions.slice(0, 5).map((tx) => {
                      const typeColors = {
                        STOCK_IN: {
                          label: "Stock In",
                          bg: "bg-emerald-50 border-emerald-200 text-emerald-700",
                          dot: "bg-emerald-500",
                        },
                        ISSUE: {
                          label: "Issue",
                          bg: "bg-red-50 border-red-200 text-red-700",
                          dot: "bg-red-500",
                        },
                        RETURN: {
                          label: "Return",
                          bg: "bg-blue-50 border-blue-200 text-blue-700",
                          dot: "bg-blue-500",
                        },
                        ADJUSTMENT: {
                          label: "Adjust",
                          bg: "bg-amber-50 border-amber-200 text-amber-700",
                          dot: "bg-amber-500",
                        },
                      };
                      const badg = typeColors[tx.type];

                      return (
                        <div key={tx.id} className="relative flex flex-col gap-1">
                          <span
                            className={`absolute left-[-20.5px] top-1 w-2.5 h-2.5 rounded-full ${badg.dot} border-2 border-white`}
                          ></span>

                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wide leading-none ${badg.bg}`}
                            >
                              {badg.label} (
                              {tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity})
                            </span>
                            <span className="text-[9.5px] text-gray-400 font-semibold">
                              {getRelativeTime(tx.createdAt)}
                            </span>
                          </div>

                          {tx.remarks && (
                            <span className="text-gray-650 italic text-[11px] leading-tight font-medium">
                              &quot;{tx.remarks}&quot;
                            </span>
                          )}

                          <span className="text-[9.5px] text-gray-400">
                            By: {tx.createdBy.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2.5 bg-gray-50 shrink-0">
              <button
                onClick={() => setActiveDetailItem(null)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
              >
                Close
              </button>

              {!isSiteEngineer && (
                <>
                  <button
                    onClick={() => {
                      setStockInItem(activeDetailItem);
                      setStockInQty(1);
                      setStockInCost(
                        activeDetailItem.purchaseCost
                          ? String(activeDetailItem.purchaseCost)
                          : "",
                      );
                      setStockInRemarks("");
                      setIsStockInOpen(true);
                    }}
                    className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg font-semibold text-xs border-none cursor-pointer"
                  >
                    Stock In
                  </button>
                  <button
                    onClick={() => router.push(`/inventory/${activeDetailItem.id}/edit`)}
                    className="px-4 py-2 bg-gray-150 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold text-xs border-none cursor-pointer flex items-center gap-1.5"
                  >
                    Edit Detail
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL — STOCK IN */}
      {isStockInOpen && stockInItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-900 m-0">Stock In Master</h3>
              <button
                onClick={() => setIsStockInOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleStockInSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Item Details
                </span>
                <span className="text-xs font-bold text-gray-900 mt-1">
                  {stockInItem.material.name}
                </span>
                <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
                  Brand: {stockInItem.brand} | City: {stockInItem.city.name}
                </span>
                <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
                  Current Quantity: {stockInItem.quantity} {stockInItem.material.unit}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Quantity to Add *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={stockInQty}
                  onChange={(e) => setStockInQty(Number(e.target.value))}
                  placeholder="e.g. 50"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Purchase Cost (₹) (Optional - updates item value)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={stockInCost}
                  onChange={(e) => setStockInCost(e.target.value)}
                  placeholder="e.g. 2500"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Remarks / Comments
                </label>
                <textarea
                  value={stockInRemarks}
                  onChange={(e) => setStockInRemarks(e.target.value)}
                  placeholder="Reason or invoice reference details..."
                  rows={2}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsStockInOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] disabled:opacity-50 text-white rounded-lg font-semibold text-xs border-none cursor-pointer flex items-center"
                >
                  {isMutating && <Loader2 size={12} className="animate-spin mr-1.5" />}
                  Submit Stock In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL — ADJUSTMENT */}
      {isAdjustOpen && adjustItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-900 m-0">
                Stock Adjustment
              </h3>
              <button
                onClick={() => setIsAdjustOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Item Details
                </span>
                <span className="text-xs font-bold text-gray-900 mt-1">
                  {adjustItem.material.name}
                </span>
                <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
                  Brand: {adjustItem.brand} | City: {adjustItem.city.name}
                </span>
                <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
                  Current Stock Level: {adjustItem.quantity} {adjustItem.material.unit}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  New Quantity Level *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step="any"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Number(e.target.value))}
                  placeholder="e.g. 15"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Reason for Adjustment * (Required)
                </label>
                <textarea
                  required
                  value={adjustRemarks}
                  onChange={(e) => setAdjustRemarks(e.target.value)}
                  placeholder="Explain why stock is adjusted (e.g., Audited physical discrepancy, damaged, etc.)"
                  rows={3}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAdjustOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] disabled:opacity-50 text-white rounded-lg font-semibold text-xs border-none cursor-pointer flex items-center"
                >
                  {isMutating && <Loader2 size={12} className="animate-spin mr-1.5" />}
                  Submit Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. toast notifications */}
      {/* {toast && (
        <div
          className={`fixed bottom-5 right-5 z-9999 px-4 py-3 rounded-lg shadow-xl text-white font-semibold flex items-center gap-2 animate-[zoomIn_0.2s_ease-out] ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle size={15} />
          ) : (
            <AlertTriangle size={15} />
          )}
          <span>{toast.message}</span>
        </div>
      )} */}
    </div>
  );
}
