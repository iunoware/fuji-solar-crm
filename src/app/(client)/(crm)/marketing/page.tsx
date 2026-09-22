/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  Target,
  Users,
  IndianRupee,
  ChartBar,
  PieChart,
  Search,
  Download,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  CheckCircle2,
  MapPin,
  RefreshCw,
  FolderOpen,
  Trash2,
  Edit2,
  Eye,
  Inbox,
  AlertCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface CampaignItem {
  id: string;
  name: string;
  source: string;
  city: string;
  cityId: string | null;
  spend: number;
  status: string;
  startDate: string;
  endDate: string | null;
  notes: string;
  createdBy: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function MarketingPage() {
  // Metadata Loaded State
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [availableLeadSources, setAvailableLeadSources] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [availableStatuses, setAvailableStatuses] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);

  const [isLoading, setIsLoading] = useState(true);

  // Filters State
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedCityId, setSelectedCityId] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Analytics endpoint data
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [kpiMetrics, setKpiMetrics] = useState({
    totalSpend: 0,
    totalLeads: 0,
    totalConversions: 0,
    conversionRate: 0,
    cpl: 0,
    cpa: 0,
    averageSpend: 0,
  });

  const [monthlySpendTrend, setMonthlySpendTrend] = useState<
    Array<{ month: string; spend: number }>
  >([]);
  const [monthlyPerfTrend, setMonthlyPerfTrend] = useState<
    Array<{ month: string; leads: number; conversions: number }>
  >([]);
  const [leadsBySource, setLeadsBySource] = useState<
    Array<{ source: string; count: number }>
  >([]);
  const [conversionsBySource, setConversionsBySource] = useState<
    Array<{ source: string; count: number }>
  >([]);

  // Table State
  const [sortField, setSortField] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Add / Edit Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(
    null,
  );
  const [campaignName, setCampaignName] = useState("");
  const [leadSource, setLeadSource] = useState("");
  const [amount, setAmount] = useState("");
  const [cityId, setCityId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingCampaign, setDeletingCampaign] = useState<CampaignItem | null>(
    null,
  );

  // Load Metadata on mount
  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch("/api/marketing/metadata", {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setAvailableYears(data.years || []);
          setAvailableLeadSources(data.leadSources || []);
          setAvailableStatuses(data.statuses || []);
          setCities(data.cities || []);

          // Set default form values
          if (data.leadSources && data.leadSources.length > 0) {
            setLeadSource(data.leadSources[0].value);
          }
          if (data.cities && data.cities.length > 0) {
            setCityId(data.cities[0].id);
          }
          if (data.statuses && data.statuses.length > 0) {
            setStatus(data.statuses[0].value);
          }
        }
      } catch (err) {
        console.error("Failed to load marketing metadata:", err);
      }
    }
    void loadMetadata();
  }, []);

  // Fetch campaign dashboard analytics driven by active filters
  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.set("search", searchQuery.trim());
      if (selectedMonth !== "All") queryParams.set("month", selectedMonth);
      if (selectedYear !== "All") queryParams.set("year", selectedYear);
      if (selectedSource !== "All") queryParams.set("source", selectedSource);
      if (selectedCityId !== "All") queryParams.set("cityId", selectedCityId);
      if (selectedStatus !== "All") queryParams.set("status", selectedStatus);
      if (dateFrom) queryParams.set("dateFrom", dateFrom);
      if (dateTo) queryParams.set("dateTo", dateTo);

      const res = await fetch(
        `/api/marketing/analytics?${queryParams.toString()}`,
        {
          cache: "no-store",
        },
      );
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaignsList || []);
        setKpiMetrics({
          totalSpend: data.totalSpend || 0,
          totalLeads: data.totalLeads || 0,
          totalConversions: data.totalConversions || 0,
          conversionRate: data.conversionRate || 0,
          cpl: data.cpl || 0,
          cpa: data.cpa || 0,
          averageSpend: data.averageSpend || 0,
        });
        setMonthlySpendTrend(data.monthlySpend || []);
        setMonthlyPerfTrend(data.monthlyLeadsAndConversions || []);
        setLeadsBySource(data.leadsBySource || []);
        setConversionsBySource(data.conversionsBySource || []);
      } else {
        toast.error("Failed to load campaign analytics");
      }
    } catch (error) {
      console.error("fetchAnalytics error:", error);
      toast.error("Network error while connecting to server");
    } finally {
      setIsLoading(false);
    }
  };

  // Debounced filter triggers to avoid API rate spam
  useEffect(() => {
    // Only fetch if availableYears has been loaded (avoid initial double fetch or pre-fetch error)
    const delayDebounceFn = setTimeout(() => {
      void fetchAnalytics();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [
    searchQuery,
    selectedMonth,
    selectedYear,
    selectedSource,
    selectedCityId,
    selectedStatus,
    dateFrom,
    dateTo,
    availableLeadSources.length,
  ]);

  const adLeadSources = useMemo(
    () =>
      availableLeadSources.filter((item) =>
        ["FACEBOOK", "INSTAGRAM", "WHATSAPP"].includes(item.value),
      ),
    [availableLeadSources],
  );

  // Dynamic Lookup Maps
  const sourceMap = useMemo(() => {
    const map = new Map<string, string>();
    availableLeadSources.forEach((item) => map.set(item.value, item.label));
    return map;
  }, [availableLeadSources]);

  const statusMap = useMemo(() => {
    const map = new Map<string, string>();
    availableStatuses.forEach((item) => map.set(item.value, item.label));
    return map;
  }, [availableStatuses]);

  const formatSource = (val: string) => sourceMap.get(val) || val;
  const formatStatus = (val: string) => statusMap.get(val) || val;

  // Reset Filters
  const handleResetFilters = () => {
    setSelectedMonth("All");
    setSelectedYear("All");
    setSelectedSource("All");
    setSelectedCityId("All");
    setSelectedStatus("All");
    setDateFrom("");
    setDateTo("");
    setSearchQuery("");
    toast.success("Filters reset successfully!");
  };

  // Table sorting
  const sortedCampaigns = useMemo(() => {
    if (!sortField) return campaigns;

    return [...campaigns].sort((a, b) => {
      let aVal: any = a[sortField as keyof CampaignItem];
      let bVal: any = b[sortField as keyof CampaignItem];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [campaigns, sortField, sortOrder]);

  // Pagination logic
  const paginatedCampaigns = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedCampaigns.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedCampaigns, currentPage, rowsPerPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedCampaigns.length / rowsPerPage),
  );

  // Reset pagination when page size or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [campaigns.length, rowsPerPage]);

  // Request sort
  const requestSort = (field: string) => {
    let order: "asc" | "desc" = "desc";
    if (sortField === field && sortOrder === "desc") {
      order = "asc";
    }
    setSortField(field);
    setSortOrder(order);
  };

  // Open add modal
  const openAddModal = () => {
    setEditingCampaignId(null);
    setCampaignName("");
    if (availableLeadSources.length > 0) {
      setLeadSource(availableLeadSources[0].value);
    } else {
      setLeadSource("");
    }
    setAmount("");
    if (cities.length > 0) {
      setCityId(cities[0].id);
    } else {
      setCityId("");
    }
    setStartDate("");
    setEndDate("");
    setNotes("");
    if (availableStatuses.length > 0) {
      setStatus(availableStatuses[0].value);
    } else {
      setStatus("");
    }
    setIsAddModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (c: CampaignItem) => {
    setEditingCampaignId(c.id);
    setCampaignName(c.name);
    setLeadSource(c.source);
    setAmount(String(c.spend));
    setCityId(c.cityId || "");
    setStartDate(c.startDate ? c.startDate.split("T")[0] : "");
    setEndDate(c.endDate ? c.endDate.split("T")[0] : "");
    setNotes(c.notes || "");
    setStatus(c.status);
    setIsAddModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (c: CampaignItem) => {
    setDeletingCampaign(c);
    setIsDeleteModalOpen(true);
  };

  // Add / Edit spend submit
  const handleAddSpendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!campaignName.trim()) {
      toast.error("Please enter a campaign name");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error("Please enter a valid amount spent");
      return;
    }
    if (!startDate) {
      toast.error("Please select a start date");
      return;
    }

    setSaveLoading(true);
    try {
      const isEditing = editingCampaignId !== null;
      const url = isEditing
        ? `/api/marketing/campaigns/${editingCampaignId}`
        : "/api/marketing/campaigns";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campaignName.trim(),
          source: leadSource,
          amount: Number(amount),
          cityId: cityId || null,
          startDate,
          endDate: endDate || null,
          notes: notes.trim(),
          status,
        }),
      });

      if (res.ok) {
        toast.success(
          isEditing
            ? "Marketing spend updated successfully!"
            : "Marketing spend recorded successfully!",
        );
        setIsAddModalOpen(false);
        setEditingCampaignId(null);
        // Reset modal fields
        setCampaignName("");
        setAmount("");
        setStartDate("");
        setEndDate("");
        setNotes("");
        // Reload dashboard analytics and metadata
        void fetchAnalytics();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to record marketing campaign");
      }
    } catch (error) {
      console.error("Save campaign error:", error);
      toast.error("Connection error saving campaign");
    } finally {
      setSaveLoading(false);
    }
  };

  // Delete Campaign submit
  const handleDeleteCampaignSubmit = async () => {
    if (!deletingCampaign) return;

    setSaveLoading(true);
    try {
      const res = await fetch(
        `/api/marketing/campaigns/${deletingCampaign.id}`,
        {
          method: "DELETE",
        },
      );

      if (res.ok) {
        toast.success("Marketing campaign deleted successfully!");
        setIsDeleteModalOpen(false);
        setDeletingCampaign(null);
        void fetchAnalytics();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to delete campaign");
      }
    } catch (error) {
      console.error("Delete campaign error:", error);
      toast.error("Connection error deleting campaign");
    } finally {
      setSaveLoading(false);
    }
  };

  // Dynamic campaign distribution donut calculations
  const distributionData = useMemo(() => {
    if (kpiMetrics.totalSpend === 0) {
      return [];
    }

    const sourceSpends: Record<string, number> = {};
    campaigns.forEach((c) => {
      sourceSpends[c.source] = (sourceSpends[c.source] || 0) + c.spend;
    });

    const colors = [
      "#1d6fa4", // Primary blue
      "#10b981", // Emerald green
      "#8b5cf6", // Purple
      "#f97316", // Orange
      "#ec4899", // Pink
      "#06b6d4", // Cyan
      "#f59e0b", // Yellow/Amber
      "#14b8a6", // Teal
      "#a855f7", // Light purple
      "#64748b", // Slate
    ];

    return Object.entries(sourceSpends)
      .map(([source, spend], idx) => {
        const percentage = Math.round((spend / kpiMetrics.totalSpend) * 100);
        return {
          name: formatSource(source),
          spend,
          percentage,
          color: colors[idx % colors.length],
        };
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [campaigns, kpiMetrics.totalSpend, formatSource]);

  const donutCircles = useMemo(() => {
    let currentOffset = 0;
    const radius = 40;
    const circumference = 2 * Math.PI * radius; // ~251.3

    return distributionData.map((item) => {
      const strokeDash = `${((item.percentage / 100) * circumference).toFixed(1)} ${(circumference - (item.percentage / 100) * circumference).toFixed(1)}`;
      const strokeOffset = (
        circumference -
        currentOffset +
        circumference / 4
      ).toFixed(1); // offset aligned starting at 12 o'clock
      currentOffset += (item.percentage / 100) * circumference;
      return {
        ...item,
        strokeDash,
        strokeOffset,
      };
    });
  }, [distributionData]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleExport = () => {
    toast.success("Marketing spend report exported successfully!");
  };

  const maxSpendMonth = Math.max(...monthlySpendTrend.map((m) => m.spend), 1);
  const maxLeadsMonth = Math.max(...monthlyPerfTrend.map((m) => m.leads), 1);

  // Recent Campaigns Spend Activity (latest 3 campaigns)
  const recentCampaigns = useMemo(() => {
    return [...campaigns]
      .sort(
        (a, b) =>
          new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
      )
      .slice(0, 3);
  }, [campaigns]);

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen animate-in fade-in duration-300 font-sans">
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-gray-200 px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#1d6fa4]/10 text-[#1d6fa4] border border-[#1d6fa4]/20 shadow-sm">
            <Target size={22} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Marketing
            </h1>
            <p className="text-xs text-gray-500 mt-1 max-w-2xl">
              Track marketing spend, lead performance, campaign efficiency and
              conversion costs.
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="px-4 h-10 border text-nowrap border-gray-300 bg-white text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all cursor-pointer text-sm flex items-center gap-2 shadow-sm"
          >
            <Download size={15} />
            <span>Export Report</span>
          </button>

          <button
            onClick={openAddModal}
            className="bg-[#1d6fa4] text-nowrap hover:bg-[#15537c] active:scale-95 text-white font-semibold px-4 h-10 rounded-xl text-sm border-none transition-all shadow-md cursor-pointer flex items-center gap-2"
          >
            <Plus size={15} />
            <span>Record Campaign Spend</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto w-full mx-auto pb-20">
        {/* FILTER BAR PANEL */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
            {/* Search Input - spans full row */}
            <div className="sm:col-span-2 md:col-span-3 lg:col-span-4 xl:col-span-7 flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Search Campaign
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search campaigns by name or notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl px-4 pl-10 text-sm font-medium text-gray-800 transition-all focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4] focus:bg-white h-10"
                />
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Month Filter */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Months</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Filter - Dynamic */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Lead Source Filter - Dynamic */}
            {/* <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">Source</label>
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Sources</option>
                {availableLeadSources.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div> */}

            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Source
              </label>
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Sources</option>
                <option value="ADS">Meta Ads</option>
              </select>
            </div>

            {/* City Filter - Dynamic */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                City
              </label>
              <select
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter - Dynamic */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer h-10"
              >
                <option value="All">All Statuses</option>
                {availableStatuses.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Date From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] h-10"
              />
            </div>

            {/* Date To */}
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-gray-500 mb-1.5">
                Date To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 text-sm font-medium text-gray-700 focus:outline-none focus:border-[#1d6fa4] h-10"
              />
            </div>
          </div>

          {/* Reset / Apply Filters action footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 h-10 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={14} />
              <span>Reset Filters</span>
            </button>
            <button
              type="button"
              onClick={fetchAnalytics}
              className="px-4 h-10 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Apply Filters</span>
            </button>
          </div>
        </section>

        {/* TOP KPI CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
          {/* Spend Card */}
          <div className="flex flex-col justify-between rounded-xl bg-blue-50/30 border border-gray-200 border-t-4 border-t-blue-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">Spend</span>
              <span className="p-1.5 rounded-lg bg-blue-100 text-[#1d6fa4]">
                <Wallet size={16} />
              </span>
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                {formatCurrency(kpiMetrics.totalSpend)}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5">
                Total Spend Record
              </span>
            </div>
          </div>

          {/* Leads Card */}
          <div className="flex flex-col justify-between rounded-xl bg-green-50/30 border border-gray-200 border-t-4 border-t-green-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">Leads</span>
              <span className="p-1.5 rounded-lg bg-green-100 text-green-600">
                <Users size={16} />
              </span>
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                {kpiMetrics.totalLeads}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5">
                Total Marketing Leads
              </span>
            </div>
          </div>

          {/* Conversion Card */}
          <div className="flex flex-col justify-between rounded-xl bg-purple-50/30 border border-gray-200 border-t-4 border-t-purple-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">
                Conversion
              </span>
              <span className="p-1.5 rounded-lg bg-purple-100 text-purple-600">
                <CheckCircle2 size={16} />
              </span>
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                {kpiMetrics.totalConversions}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5">
                Converted Customers
              </span>
            </div>
          </div>

          {/* Conversion Rate Card */}
          <div className="flex flex-col justify-between rounded-xl bg-emerald-50/30 border border-gray-200 border-t-4 border-t-emerald-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">
                Conv. Rate
              </span>
              <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600">
                <TrendingUp size={16} />
              </span>
            </div>
            <div className="mt-2 space-y-1">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                {kpiMetrics.conversionRate}%
              </span>
              <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${kpiMetrics.conversionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* CPL Card */}
          <div className="flex flex-col justify-between rounded-xl bg-sky-50/30 border border-gray-200 border-t-4 border-t-sky-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">
                Avg. CPL
              </span>
              <span className="p-1.5 rounded-lg bg-sky-100 text-sky-650">
                <IndianRupee size={16} />
              </span>
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                ₹{kpiMetrics.cpl}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5">
                Cost Per Lead
              </span>
            </div>
          </div>

          {/* CPA Card */}
          <div className="flex flex-col justify-between rounded-xl bg-orange-50/30 border border-gray-200 border-t-4 border-t-orange-500 p-5 shadow-sm hover:shadow-md transition-all duration-300 h-36">
            <div className="flex justify-between items-start">
              <span className="text-sm font-semibold text-gray-500">
                Avg. CPA
              </span>
              <span className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
                <Target size={16} />
              </span>
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold text-gray-900 block leading-tight">
                ₹{kpiMetrics.cpa}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5">
                Cost Per Acquisition
              </span>
            </div>
          </div>
        </section>

        {isLoading ? (
          /* Skeletons while fetching API values */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            <div className="bg-white rounded-xl p-6 h-64 border border-gray-200 shadow-sm" />
            <div className="bg-white rounded-xl p-6 h-64 border border-gray-200 shadow-sm" />
          </div>
        ) : (
          <>
            {/* ANALYTICS CHARTS ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
              {/* Spend Bar Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
                      <ChartBar size={15} />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
                        Monthly Spend
                      </h3>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                        Marketing investment by month.
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-lg bg-blue-50 text-[#1d6fa4] font-extrabold uppercase tracking-wider shrink-0">
                    REAL-TIME DB
                  </span>
                </div>

                {campaigns.length === 0 ? (
                  <div className="h-62.5 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <Inbox size={36} className="text-gray-400 mb-2" />
                    <h4 className="text-sm font-semibold text-gray-900">
                      No Marketing Data Yet
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-70">
                      Create your first campaign to start viewing analytics.
                    </p>
                  </div>
                ) : (
                  /* Custom Interactive CSS Bar Chart */
                  <div className="h-62.5 flex flex-col justify-between pt-4">
                    <div className="flex-1 flex items-end justify-between px-2 gap-2.5">
                      {monthlySpendTrend.map((m) => {
                        const percent = Math.max(
                          3,
                          Math.round((m.spend / maxSpendMonth) * 100),
                        );
                        return (
                          <div
                            key={m.month}
                            className="group relative flex-1 flex flex-col items-center h-full justify-end"
                          >
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-[9px] font-bold py-1 px-1.5 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-lg whitespace-nowrap z-10">
                              {formatCurrency(m.spend)}
                            </div>
                            {/* Bar Fill */}
                            <div
                              className="w-full bg-[#1d6fa4] hover:bg-[#15537c] rounded-t-md transition-all duration-500 cursor-pointer"
                              style={{ height: `${percent}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between items-center px-2 pt-2.5 border-t border-gray-100 text-[10px] font-bold text-gray-400">
                      {monthlySpendTrend.map((m) => (
                        <span key={m.month} className="flex-1 text-center">
                          {m.month}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Leads vs Conversions Double Bar Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                      <TrendingUp size={15} />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
                        Lead Performance
                      </h3>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                        Leads vs Converted Customers trend.
                      </p>
                    </div>
                  </div>

                  {/* Legends */}
                  <div className="flex items-center gap-3 text-[10px] font-bold text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-2.5 h-2.5 bg-blue-500 rounded" />
                      <span>Leads</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded" />
                      <span>Conversions</span>
                    </span>
                  </div>
                </div>

                {campaigns.length === 0 ? (
                  <div className="h-62.5 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <Inbox size={36} className="text-gray-400 mb-2" />
                    <h4 className="text-sm font-semibold text-gray-900">
                      No Marketing Data Yet
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-70">
                      Create your first campaign to start viewing analytics.
                    </p>
                  </div>
                ) : (
                  /* Custom Side-by-Side Bar Chart */
                  <div className="h-62.5 flex flex-col justify-between pt-4">
                    <div className="flex-1 flex items-end justify-between px-2 gap-2 md:gap-3">
                      {monthlyPerfTrend.map((m) => {
                        const leadPercent = Math.max(
                          3,
                          Math.round((m.leads / maxLeadsMonth) * 100),
                        );
                        const convPercent = Math.max(
                          3,
                          Math.round((m.conversions / maxLeadsMonth) * 100),
                        );
                        return (
                          <div
                            key={m.month}
                            className="group flex-1 flex flex-col items-center h-full"
                          >
                            <div className="w-full flex items-end justify-center gap-0.5 h-full relative">
                              {/* Tooltip */}
                              <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-[9px] font-bold py-1 px-1.5 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-lg whitespace-nowrap z-10 text-center">
                                L: {m.leads} | C: {m.conversions}
                              </div>
                              {/* Leads bar */}
                              <div
                                className="w-1/2 bg-blue-500 hover:bg-blue-600 rounded-t-md transition-all duration-500 cursor-pointer"
                                style={{ height: `${leadPercent}%` }}
                              />
                              {/* Conversions bar */}
                              <div
                                className="w-1/2 bg-emerald-500 hover:bg-emerald-600 rounded-t-md transition-all duration-500 cursor-pointer"
                                style={{ height: `${convPercent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between items-center px-2 pt-2.5 border-t border-gray-100 text-[10px] font-bold text-gray-400">
                      {monthlyPerfTrend.map((m) => (
                        <span key={m.month} className="flex-1 text-center">
                          {m.month}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* CAMPAIGN DISTRIBUTION AND RECENT SPEND ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Campaign Distribution Pie/Donut Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
                    <PieChart size={15} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
                      Campaign Distribution
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                      Share of lead sources based on budget.
                    </p>
                  </div>
                </div>

                {distributionData.length === 0 ? (
                  <div className="h-56 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <Inbox size={36} className="text-gray-400 mb-2" />
                    <h4 className="text-sm font-semibold text-gray-900">
                      No Marketing Data Yet
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-70">
                      Create your first campaign to start viewing analytics.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-8 py-2">
                    {/* Donut SVG Rendering */}
                    <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                      <svg
                        className="w-full h-full transform -rotate-90"
                        viewBox="0 0 100 100"
                      >
                        {donutCircles.map((circle, idx) => (
                          <circle
                            key={idx}
                            cx="50"
                            cy="50"
                            r="40"
                            fill="transparent"
                            stroke={circle.color}
                            strokeWidth="11"
                            strokeDasharray={circle.strokeDash}
                            strokeDashoffset={circle.strokeOffset}
                            className="transition-all duration-500 hover:stroke-13 cursor-pointer"
                          />
                        ))}
                      </svg>
                      {/* Center text */}
                      <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-[9px] font-extrabold uppercase text-gray-400 tracking-wider">
                          Top Source
                        </span>
                        <span className="text-sm font-black text-gray-800 truncate max-w-28 mt-0.5">
                          {distributionData[0]?.name || "None"}
                        </span>
                      </div>
                    </div>

                    {/* Legend List */}
                    <div className="flex-1 w-full space-y-3.5 text-xs text-gray-600">
                      {distributionData.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between border-b border-gray-100 pb-1.5 w-full"
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="inline-block w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="font-semibold text-gray-700">
                              {item.name}
                            </span>
                          </span>
                          <div className="text-right">
                            <span className="text-gray-900 font-bold block">
                              {formatCurrency(item.spend)}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                              {item.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Spend Activity (Replaces Top Performing Campaign) */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                    <Clock size={15} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
                      Recent Spend Activity
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                      Latest recorded marketing expenses.
                    </p>
                  </div>
                </div>

                {recentCampaigns.length === 0 ? (
                  <div className="h-56 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <Inbox size={36} className="text-gray-400 mb-2" />
                    <h4 className="text-sm font-semibold text-gray-900">
                      No Expenses Recorded
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-70">
                      Add marketing expenses to view recent activity.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentCampaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className="flex items-center justify-between p-3.5 bg-[#f8fafc] border border-gray-100 rounded-xl transition-all hover:border-gray-200 shadow-sm"
                      >
                        <div className="space-y-1">
                          <span
                            className="text-sm font-bold text-gray-900 block truncate max-w-48"
                            title={camp.name}
                          >
                            {camp.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[9px] font-bold">
                              {formatSource(camp.source)}
                            </span>
                            <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-0.5">
                              <MapPin size={9} />
                              {camp.city}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black text-gray-900 block">
                            {formatCurrency(camp.spend)}
                          </span>
                          <span className="text-[10px] text-gray-400 font-semibold block">
                            Started: {camp.startDate}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* CAMPAIGN SPEND TABLE SECTION */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          {/* Table Header actions */}
          <div className="px-6 py-4.5 border-b border-gray-100 bg-[#f8fafc]/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
              Campaign Spend & Performance List
            </h3>

            {/* Table feature controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Pagination Rows per page selector */}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mr-2">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  className="bg-white border border-gray-200 rounded px-1.5 py-1 font-semibold cursor-pointer focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => requestSort("spend")}
                className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg text-xs font-semibold text-gray-600 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <ArrowUpDown size={12} />
                <span>Sort by Spend</span>
              </button>
            </div>
          </div>

          {/* Actual Table */}
          <div className="overflow-x-auto relative">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs font-semibold">
              <thead className="bg-[#f8fafc] text-[10px] text-gray-500 uppercase tracking-wider sticky top-0 z-10 border-b border-gray-250">
                <tr>
                  <th
                    className="px-6 py-4.5 cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("name")}
                  >
                    <div className="flex items-center gap-1">
                      <span>Campaign Name</span>
                      {sortField === "name" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("source")}
                  >
                    <div className="flex items-center gap-1">
                      <span>Source</span>
                      {sortField === "source" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("city")}
                  >
                    <div className="flex items-center gap-1">
                      <span>City</span>
                      {sortField === "city" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 text-right cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("spend")}
                  >
                    <div className="flex items-center justify-end gap-1">
                      <span>Spend</span>
                      {sortField === "spend" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-4.5 text-center">Start Date</th>
                  <th className="px-6 py-4.5 text-center">End Date</th>
                  <th className="px-6 py-4.5 text-center">Status</th>
                  <th className="px-6 py-4.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
                {paginatedCampaigns.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-16 text-center text-gray-400 font-medium"
                    >
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <FolderOpen size={32} className="text-gray-300" />
                        <span>
                          No marketing campaign records match the filters.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedCampaigns.map((c) => {
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-slate-50/50 transition-colors duration-150"
                      >
                        <td
                          className="px-6 py-4.5 align-middle font-bold text-gray-900 max-w-50 truncate"
                          title={c.name}
                        >
                          {c.name}
                        </td>
                        <td className="px-6 py-4.5 align-middle">
                          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            {formatSource(c.source)}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 align-middle text-gray-500 font-medium">
                          {c.city}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-right font-extrabold text-gray-900">
                          {formatCurrency(c.spend)}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-center text-gray-550">
                          {c.startDate}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-center text-gray-550">
                          {c.endDate || "—"}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border border-solid ${
                              c.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-250"
                                : c.status === "COMPLETED"
                                  ? "bg-blue-50 text-blue-700 border-blue-250"
                                  : "bg-amber-50 text-amber-700 border-amber-250"
                            }`}
                          >
                            {formatStatus(c.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 align-middle text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View notes icon button */}
                            <button
                              type="button"
                              title="View Notes"
                              onClick={() => {
                                toast.info(
                                  `Detail notes for ${c.name}: "${c.notes || "No notes available"}"`,
                                );
                              }}
                              className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all border-none cursor-pointer flex items-center justify-center"
                            >
                              <Eye size={14} />
                            </button>

                            {/* Edit campaign icon button */}
                            <button
                              type="button"
                              title="Edit Campaign"
                              onClick={() => openEditModal(c)}
                              className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1d6fa4] transition-all border-none cursor-pointer flex items-center justify-center"
                            >
                              <Edit2 size={14} />
                            </button>

                            {/* Delete campaign icon button */}
                            <button
                              type="button"
                              title="Delete Campaign"
                              onClick={() => openDeleteModal(c)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-all border-none cursor-pointer flex items-center justify-center"
                            >
                              <Trash2 size={14} />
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

          {/* Table Pagination Footer */}
          {sortedCampaigns.length > 0 && (
            <div className="px-6 py-4 bg-[#f8fafc]/50 border-t border-gray-150 flex items-center justify-between text-xs font-semibold text-gray-500">
              <span>
                Showing{" "}
                <span className="text-gray-800 font-bold">
                  {Math.min(
                    sortedCampaigns.length,
                    (currentPage - 1) * rowsPerPage + 1,
                  )}
                </span>{" "}
                to{" "}
                <span className="text-gray-800 font-bold">
                  {Math.min(sortedCampaigns.length, currentPage * rowsPerPage)}
                </span>{" "}
                of{" "}
                <span className="text-gray-800 font-bold">
                  {sortedCampaigns.length}
                </span>{" "}
                campaigns
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-650 transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shadow-sm"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-gray-750 px-1">
                  Page <span className="font-bold">{currentPage}</span> of{" "}
                  <span className="font-bold">{totalPages}</span>
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-650 transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shadow-sm"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ADD / EDIT MARKETING SPEND MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsAddModalOpen(false)}
          />

          {/* Modal Box */}
          <div className="relative bg-white rounded-xl w-full max-w-md mx-4 overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 z-10 border border-gray-200 text-xs">
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-[#f8fafc]/50">
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  {editingCampaignId
                    ? "Edit Campaign Spend"
                    : "Record Marketing Spend"}
                </h4>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                  {editingCampaignId
                    ? "Update campaign details to keep marketing stats accurate."
                    : "Log new marketing campaign investment to track cost efficiency."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 hover:bg-gray-200/60 text-gray-400 hover:text-gray-700 rounded-xl transition-all border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddSpendSubmit}>
              <div className="p-6 space-y-4">
                {/* Campaign Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g. Google Rooftop Madurai Ads"
                    className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] focus:bg-white h-10"
                  />
                </div>

                {/* Grid Source & Amount */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      Lead Source *
                    </label>
                    {/* <select
                      value={leadSource}
                      onChange={(e) => setLeadSource(e.target.value)}
                      className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-sm h-10"
                    >

                      <option value="Meta Ads">Meta Ads</option>
                      <option value="others">Others</option>
                    </select> */}
                    <input
                      type="text"
                      // required
                      // min={1}
                      value={"Meta ads"}
                      readOnly
                      // onChange={(e) => setAmount(e.target.value)}
                      // placeholder="e.g. 25000"
                      className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-0 h-10"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      Amount Spent (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 25000"
                      className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] focus:bg-white h-10"
                    />
                  </div>
                </div>

                {/* Grid City & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      Target City
                    </label>
                    <select
                      value={cityId}
                      onChange={(e) => setCityId(e.target.value)}
                      className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-sm h-10"
                    >
                      <option value="">All Cities (General)</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-sm h-10"
                    >
                      {availableStatuses.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Grid Start & End Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] h-10"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] h-10"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                    Notes / Description
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter campaign notes or specific target audiences..."
                    className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] focus:bg-white resize-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="px-6 py-4 border-t border-gray-100 bg-[#f8fafc]/50 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  disabled={saveLoading}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all cursor-pointer text-xs h-10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-semibold transition-all cursor-pointer border-none text-xs flex items-center gap-1.5 disabled:opacity-50 h-10"
                >
                  {saveLoading && (
                    <RefreshCw size={12} className="animate-spin" />
                  )}
                  <span>
                    {editingCampaignId ? "Save Changes" : "Save Spend"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsDeleteModalOpen(false)}
          />

          {/* Modal Box */}
          <div className="relative bg-white rounded-xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 z-10 border border-gray-200 text-xs">
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-[#f8fafc]/50">
              <div className="flex items-center gap-2 text-red-600 font-bold">
                <AlertCircle size={18} />
                <h4 className="text-sm font-bold text-gray-900">
                  Delete Campaign
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="p-1.5 hover:bg-gray-200/60 text-gray-400 hover:text-gray-700 rounded-xl transition-all border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-sm text-gray-650 space-y-2">
              <p>
                Are you sure you want to delete the campaign{" "}
                <span className="font-bold text-gray-900">
                  &ldquo;{deletingCampaign?.name}&rdquo;
                </span>
                ?
              </p>
              <p className="text-xs text-gray-400 font-semibold">
                This action cannot be undone and will permanently remove all
                performance logs for this campaign.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-[#f8fafc]/50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                disabled={saveLoading}
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all cursor-pointer text-xs h-10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saveLoading}
                onClick={handleDeleteCampaignSubmit}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition-all cursor-pointer border-none text-xs flex items-center gap-1.5 disabled:opacity-50 h-10"
              >
                {saveLoading && (
                  <RefreshCw size={12} className="animate-spin" />
                )}
                <span>Delete Campaign</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
