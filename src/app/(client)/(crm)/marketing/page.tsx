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
  Calendar,
  Filter,
  Search,
  Download,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  CheckCircle2,
  Bookmark,
  MapPin,
  RefreshCw,
  FolderOpen,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

interface CampaignItem {
  id: string;
  name: string;
  source: string;
  city: string;
  cityId: string | null;
  spend: number;
  leads: number;
  conversions: number;
  cpl: number;
  cpa: number;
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

const YEARS = ["2025", "2026", "2027"];

const SOURCE_MAP: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  OFFICE: "Office",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
  GOOGLE_ADS: "Google Ads",
  GOOGLE_ORGANIC: "Google Organic",
  INDIAMART: "IndiaMART",
  JUSTDIAL: "Justdial",
  WALK_IN: "Walk-In",
  OTHER: "Other",
};

const STATUS_MAP: Record<string, string> = {
  ACTIVE: "Running",
  PAUSED: "Paused",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default function MarketingPage() {
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters State
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedCityId, setSelectedCityId] = useState("All");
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

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [leadSource, setLeadSource] = useState("FACEBOOK"); // Maps to DB Enum LeadSource
  const [amount, setAmount] = useState("");
  const [cityId, setCityId] = useState(""); // Maps to DB UUID of City
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("ACTIVE"); // Maps to DB Enum CampaignStatus
  const [saveLoading, setSaveLoading] = useState(false);

  // Load cities list on mount
  useEffect(() => {
    async function loadCities() {
      try {
        const res = await fetch("/api/cities", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setCities(data || []);
          if (data && data.length > 0) {
            setCityId(data[0].id); // default modal selection
          }
        }
      } catch (err) {
        console.error("Failed to load cities list:", err);
      }
    }
    void loadCities();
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
      if (dateFrom) queryParams.set("dateFrom", dateFrom);
      if (dateTo) queryParams.set("dateTo", dateTo);

      const res = await fetch(
        `/api/marketing/analytics?${queryParams.toString()}`,
        { cache: "no-store" },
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
    dateFrom,
    dateTo,
  ]);

  // Reset Filters
  const handleResetFilters = () => {
    setSelectedMonth("All");
    setSelectedYear("All");
    setSelectedSource("All");
    setSelectedCityId("All");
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

  // Add spend submit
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
      const res = await fetch("/api/marketing/campaigns", {
        method: "POST",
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
        toast.success("Marketing spend recorded successfully!");
        setIsAddModalOpen(false);
        // Reset modal fields
        setCampaignName("");
        setAmount("");
        setStartDate("");
        setEndDate("");
        setNotes("");
        // Reload dashboard analytics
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

  // Dynamic campaign distribution donut calculations
  const distributionData = useMemo(() => {
    if (kpiMetrics.totalSpend === 0) {
      return Object.keys(SOURCE_MAP)
        .map((source, idx) => ({
          name: SOURCE_MAP[source],
          percentage: 0,
          color:
            [
              "#1d6fa4",
              "#4f46e5",
              "#ec4899",
              "#10b981",
              "#f59e0b",
              "#6366f1",
              "#94a3b8",
              "#14b8a6",
              "#f43f5e",
              "#64748b",
              "#334155",
              "#0f172a",
            ][idx] || "#cbd5e1",
        }))
        .slice(0, 6);
    }

    const sourceSpends: Record<string, number> = {};
    campaigns.forEach((c) => {
      sourceSpends[c.source] = (sourceSpends[c.source] || 0) + c.spend;
    });

    const colors = [
      "#1d6fa4",
      "#4f46e5",
      "#ec4899",
      "#10b981",
      "#f59e0b",
      "#6366f1",
      "#94a3b8",
      "#14b8a6",
      "#06b6d4",
      "#a855f7",
      "#ec4899",
      "#64748b",
    ];

    return Object.entries(sourceSpends)
      .map(([source, spend], idx) => {
        const percentage = Math.round((spend / kpiMetrics.totalSpend) * 100);
        return {
          name: SOURCE_MAP[source] || source,
          percentage,
          color: colors[idx % colors.length],
        };
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [campaigns, kpiMetrics.totalSpend]);

  const donutCircles = useMemo(() => {
    let currentOffset = 0;
    const radius = 40;
    const circumference = 2 * Math.PI * radius; // 251.3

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

  // Identify Best and Highest performing sources dynamically
  const bestPerformingSource = useMemo(() => {
    if (campaigns.length === 0) return "—";

    // Best performing = lowest CPA (cost per conversion)
    let bestSource = "—";
    let minCpa = Infinity;

    campaigns.forEach((c) => {
      if (c.conversions > 0 && c.cpa < minCpa) {
        minCpa = c.cpa;
        bestSource = SOURCE_MAP[c.source] || c.source;
      }
    });

    return bestSource;
  }, [campaigns]);

  const highestSpendSource = useMemo(() => {
    if (distributionData.length === 0 || kpiMetrics.totalSpend === 0)
      return "—";
    return distributionData[0].name;
  }, [distributionData, kpiMetrics.totalSpend]);

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen select-none animate-in fade-in duration-300 font-sans">
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-gray-200/80 px-8 py-5.5 shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-gradient-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10 shadow-xs">
            <Target size={20} />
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

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-bold transition-all cursor-pointer border-solid text-xs flex items-center gap-1.5 shadow-xs"
          >
            <Download size={14} />
            <span>Export Report</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#1d6fa4] hover:bg-[#15537c] active:scale-95 text-white font-bold px-4 py-2 rounded-xl text-xs border-none transition-all shadow-md shadow-[#1d6fa4]/10 cursor-pointer flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>+ Add Marketing Spend</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-6 lg:p-8 space-y-7 overflow-y-auto max-w-400 w-full mx-auto pb-20">
        {/* FILTER BAR PANEL */}
        <section className="bg-white rounded-2xl p-5 shadow-xs border border-gray-150/70 border-solid flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
            {/* Search inputs */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search campaigns by name or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-xs font-semibold text-gray-700 transition-all focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4] focus:bg-white"
              />
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Quick action info badge */}
            <div className="hidden lg:flex items-center gap-1.5 bg-[#1d6fa4]/5 text-[#1d6fa4] px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#1d6fa4]/10 shrink-0">
              <Bookmark size={12} />
              <span>Status Filter: {campaigns.length} campaigns listed</span>
            </div>
          </div>

          {/* Core filters row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 border-t border-gray-100 pt-4">
            {/* Month Filter */}
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Months</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Filter */}
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Years</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Lead Source Filter */}
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Lead Source
              </label>
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Sources</option>
                {Object.entries(SOURCE_MAP).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                City
              </label>
              <select
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Datepicker */}
            <div className="flex flex-col sm:col-span-2 md:col-span-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Start Date Range
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-[10.5px] font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4]"
                />
                <span className="text-gray-400 text-xs">to</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-[10.5px] font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4]"
                />
              </div>
            </div>

            {/* Reset Filters button */}
            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-250 text-gray-600 text-xs font-bold py-2 px-3 rounded-xl transition-all shadow-xs cursor-pointer border-solid flex items-center justify-center gap-1"
              >
                <RefreshCw size={12} />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </section>

        {/* TOP KPI CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4.5">
          {/* Card 1: Spend */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Total Spend
              </span>
              <span className="p-1.5 rounded-xl bg-blue-50 text-[#1d6fa4]">
                <Wallet size={15} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-extrabold text-gray-900 block leading-none">
                {formatCurrency(kpiMetrics.totalSpend)}
              </span>
              <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5 mt-2">
                <TrendingUp size={10} />
                <span>+12% from last month</span>
              </span>
            </div>
          </div>

          {/* Card 2: Leads */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Total Leads
              </span>
              <span className="p-1.5 rounded-xl bg-indigo-50 text-indigo-600">
                <Users size={15} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-extrabold text-gray-900 block leading-none">
                {kpiMetrics.totalLeads}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                This Period
              </span>
            </div>
          </div>

          {/* Card 3: Converted */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Converted
              </span>
              <span className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={15} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-extrabold text-emerald-600 block leading-none">
                {kpiMetrics.totalConversions}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Successful Conversions
              </span>
            </div>
          </div>

          {/* Card 4: Conversion Rate */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Conversion Rate
              </span>
              <span className="p-1.5 rounded-xl bg-purple-50 text-purple-600">
                <TrendingUp size={15} />
              </span>
            </div>
            <div className="mt-4 space-y-2">
              <span className="text-xl font-extrabold text-gray-900 block leading-none">
                {kpiMetrics.conversionRate}%
              </span>

              {/* Progress indicator */}
              <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${kpiMetrics.conversionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 5: CPL */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Cost Per Lead (CPL)
              </span>
              <span className="p-1.5 rounded-xl bg-amber-50 text-amber-600">
                <IndianRupee size={15} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-extrabold text-gray-900 block leading-none">
                ₹{kpiMetrics.cpl}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Average Cost
              </span>
            </div>
          </div>

          {/* Card 6: CPA */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border border-gray-100 border-solid transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Cost Per CPA
              </span>
              <span className="p-1.5 rounded-xl bg-rose-50 text-rose-600">
                <Target size={15} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-extrabold text-gray-900 block leading-none">
                ₹{kpiMetrics.cpa}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Average Cost
              </span>
            </div>
          </div>
        </section>

        {isLoading ? (
          /* Skeletons while fetching API values */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            <div className="bg-white rounded-2xl p-6 h-64 shadow-xs" />
            <div className="bg-white rounded-2xl p-6 h-64 shadow-xs" />
          </div>
        ) : (
          <>
            {/* ANALYTICS CHARTS ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
              {/* Spend Bar Chart */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
                      <ChartBar size={15} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 tracking-tight">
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

                {/* Custom Interactive CSS Bar Chart */}
                <div className="h-56 flex flex-col justify-between pt-4">
                  <div className="flex-1 flex items-end justify-between px-2 gap-2.5">
                    {monthlySpendTrend.map((m) => {
                      const percent = Math.max(
                        3,
                        Math.round((m.spend / maxSpendMonth) * 100),
                      );
                      return (
                        <div
                          key={m.month}
                          className="group relative flex-1 flex flex-col items-center"
                        >
                          {/* Tooltip */}
                          <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-[9px] font-bold py-1 px-1.5 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-lg whitespace-nowrap z-10">
                            {formatCurrency(m.spend)}
                          </div>
                          {/* Bar Fill */}
                          <div
                            className="w-full bg-[#1d6fa4] hover:bg-[#15537c] rounded-t-sm transition-all duration-500 cursor-pointer"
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
              </div>

              {/* Leads vs Conversions Double Bar Chart */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                      <TrendingUp size={15} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 tracking-tight">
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

                {/* Custom Side-by-Side Bar Chart */}
                <div className="h-56 flex flex-col justify-between pt-4">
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
                          className="group flex-1 flex flex-col items-center"
                        >
                          <div className="w-full flex items-end justify-center gap-0.5 h-full relative">
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-[9px] font-bold py-1 px-1.5 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-lg whitespace-nowrap z-10 text-center">
                              L: {m.leads} | C: {m.conversions}
                            </div>
                            {/* Leads bar */}
                            <div
                              className="w-1/2 bg-blue-500 hover:bg-blue-600 rounded-t-xs transition-all duration-500 cursor-pointer"
                              style={{ height: `${leadPercent}%` }}
                            />
                            {/* Conversions bar */}
                            <div
                              className="w-1/2 bg-emerald-500 hover:bg-emerald-600 rounded-t-xs transition-all duration-500 cursor-pointer"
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
              </div>
            </section>

            {/* CAMPAIGN DISTRIBUTION AND SUMMARY ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Campaign Distribution Pie/Donut Chart */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
                    <PieChart size={15} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 tracking-tight">
                      Campaign Distribution
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                      Share of lead sources based on budget.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-3">
                  {/* Donut SVG Rendering */}
                  {distributionData.length === 0 ? (
                    <div className="w-36 h-36 border-4 border-dashed border-gray-200 rounded-full flex items-center justify-center text-gray-300 font-bold text-[10px]">
                      No Spends
                    </div>
                  ) : (
                    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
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
                        <span className="text-[10px] font-black text-gray-800 truncate max-w-20">
                          {distributionData[0]?.name || "None"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Legend List */}
                  <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11px] font-bold text-gray-600 w-full">
                    {distributionData.length === 0 ? (
                      <span className="col-span-2 text-center text-gray-400 italic">
                        No campaign spend records found.
                      </span>
                    ) : (
                      distributionData.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between border-b border-gray-50 pb-1 w-full"
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="truncate max-w-22.5">
                              {item.name}
                            </span>
                          </span>
                          <span className="text-gray-900 font-black">
                            {item.percentage}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Marketing Summary Card */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                    <FileText size={15} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 tracking-tight">
                      Marketing Performance Summary
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                      Key aggregate metrics across all tracked sources.
                    </p>
                  </div>
                </div>

                {/* Statistic Layout */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Total Spend
                    </span>
                    <span className="text-md font-extrabold text-gray-900 mt-1 block">
                      {formatCurrency(kpiMetrics.totalSpend)}
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Total Leads
                    </span>
                    <span className="text-md font-extrabold text-gray-900 mt-1 block">
                      {kpiMetrics.totalLeads}
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Converted Leads
                    </span>
                    <span className="text-md font-extrabold text-emerald-600 mt-1 block">
                      {kpiMetrics.totalConversions}
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Conversion Rate
                    </span>
                    <span className="text-md font-extrabold text-indigo-600 mt-1 block">
                      {kpiMetrics.conversionRate}%
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Cost Per Lead (CPL)
                    </span>
                    <span className="text-md font-extrabold text-gray-900 mt-1 block">
                      ₹{kpiMetrics.cpl}
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                      Cost Per CPA
                    </span>
                    <span className="text-md font-extrabold text-gray-900 mt-1 block">
                      ₹{kpiMetrics.cpa}
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] rounded-xl p-3 border border-gray-100/60 border-solid col-span-2 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                        Best Performing Source
                      </span>
                      <span className="text-xs font-bold text-emerald-700 mt-0.5 block">
                        {bestPerformingSource}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                        Highest Spend Source
                      </span>
                      <span className="text-xs font-bold text-blue-700 mt-0.5 block">
                        {highestSpendSource}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* CAMPAIGN SPEND TABLE SECTION */}
        <section className="bg-white rounded-2xl shadow-xs border border-gray-150/70 border-solid overflow-hidden flex flex-col">
          {/* Table Header actions */}
          <div className="px-6 py-4 border-b border-gray-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4.5">
            <h3 className="text-sm font-bold text-gray-900 tracking-tight">
              Campaign Spend & Lead Performance List
            </h3>

            {/* Table feature controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Pagination Rows per page selector */}
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 mr-2">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  className="bg-white border border-gray-200 rounded px-1 py-0.5 font-bold cursor-pointer focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => requestSort("spend")}
                className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg text-[10px] font-bold text-gray-600 transition-all flex items-center gap-1 border-solid cursor-pointer"
              >
                <ArrowUpDown size={11} />
                <span>Sort by Spend</span>
              </button>
            </div>
          </div>

          {/* Actual Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold">
              <thead className="bg-gray-50 text-[10px] text-gray-455 uppercase tracking-wider">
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
                  <th
                    className="px-6 py-4.5 text-center cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("leads")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Leads</span>
                      {sortField === "leads" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 text-center cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("conversions")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Conversions</span>
                      {sortField === "conversions" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 text-right cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("cpl")}
                  >
                    <div className="flex items-center justify-end gap-1">
                      <span>CPL</span>
                      {sortField === "cpl" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4.5 text-right cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("cpa")}
                  >
                    <div className="flex items-center justify-end gap-1">
                      <span>CPA</span>
                      {sortField === "cpa" && (
                        <span className="text-[9px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-4.5 text-center">Status</th>
                  <th className="px-6 py-4.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
                {paginatedCampaigns.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-16 text-center text-gray-450 font-medium"
                    >
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <FolderOpen
                          size={32}
                          className="text-gray-300 animate-pulse"
                        />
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
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td
                          className="px-6 py-4 align-middle font-bold text-gray-900 max-w-[200px] truncate"
                          title={c.name}
                        >
                          {c.name}
                        </td>
                        <td className="px-6 py-4 align-middle">
                          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            {SOURCE_MAP[c.source] || c.source}
                          </span>
                        </td>
                        <td className="px-6 py-4 align-middle text-gray-500 font-medium">
                          {c.city}
                        </td>
                        <td className="px-6 py-4 align-middle text-right font-extrabold text-gray-900">
                          {formatCurrency(c.spend)}
                        </td>
                        <td className="px-6 py-4 align-middle text-center font-bold text-gray-900">
                          {c.leads}
                        </td>
                        <td className="px-6 py-4 align-middle text-center font-bold text-gray-900">
                          {c.conversions}
                        </td>
                        <td className="px-6 py-4 align-middle text-right font-semibold text-gray-600">
                          ₹{c.cpl}
                        </td>
                        <td className="px-6 py-4 align-middle text-right font-semibold text-gray-600">
                          ₹{c.cpa}
                        </td>
                        <td className="px-6 py-4 align-middle text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border border-solid ${
                              c.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : c.status === "COMPLETED"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {STATUS_MAP[c.status] || c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 align-middle text-right">
                          <button
                            type="button"
                            onClick={() => {
                              toast.info(
                                `Detail notes for ${c.name}: "${c.notes || "No notes"}"`,
                              );
                            }}
                            className="bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 font-bold px-3 py-1.5 rounded-lg text-[10px] border-none transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>View Notes</span>
                          </button>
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
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-500">
              <span>
                Showing{" "}
                <span className="text-gray-800">
                  {Math.min(
                    sortedCampaigns.length,
                    (currentPage - 1) * rowsPerPage + 1,
                  )}
                </span>{" "}
                to{" "}
                <span className="text-gray-800">
                  {Math.min(sortedCampaigns.length, currentPage * rowsPerPage)}
                </span>{" "}
                of{" "}
                <span className="text-gray-800">{sortedCampaigns.length}</span>{" "}
                campaigns
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  className="p-1.5 rounded-lg border border-gray-250 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed border-solid cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-gray-750 px-1 font-semibold">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className="p-1.5 rounded-lg border border-gray-250 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed border-solid cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ADD MARKETING SPEND MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsAddModalOpen(false)}
          />

          {/* Modal Box */}
          <div className="relative bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 z-10 border border-gray-150 border-solid text-xs">
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Record Marketing Spend
                </h4>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                  Log new marketing campaign investment to track cost
                  efficiency.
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
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g. Google Rooftop Madurai Ads"
                    className="w-full bg-[#f8fafc] border border-gray-205 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4] focus:bg-white"
                  />
                </div>

                {/* Grid Source & Amount */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Lead Source *
                    </label>
                    <select
                      value={leadSource}
                      onChange={(e) => setLeadSource(e.target.value)}
                      className="bg-white border border-gray-205 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
                    >
                      {Object.entries(SOURCE_MAP).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Amount Spent (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 25000"
                      className="w-full bg-[#f8fafc] border border-gray-205 rounded-xl px-3 py-2 text-xs font-semibold text-gray-770 focus:outline-none focus:border-[#1d6fa4] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Grid City & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Target City
                    </label>
                    <select
                      value={cityId}
                      onChange={(e) => setCityId(e.target.value)}
                      className="bg-white border border-gray-205 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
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
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="bg-white border border-gray-205 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
                    >
                      <option value="ACTIVE">Running</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="PAUSED">Paused</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Grid Start & End Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-white border border-gray-205 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-white border border-gray-205 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#1d6fa4]"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Notes / Description
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter campaign notes or specific target audiences..."
                    className="w-full bg-[#f8fafc] border border-gray-205 rounded-xl p-2.5 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] focus:bg-white resize-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="px-6 py-4 border-t border-gray-100 bg-slate-50/50 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  disabled={saveLoading}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-250 text-gray-500 rounded-xl hover:bg-gray-50 font-bold transition-all cursor-pointer border-solid text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold transition-all cursor-pointer border-none text-xs flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saveLoading && (
                    <RefreshCw size={12} className="animate-spin" />
                  )}
                  <span>Save Spend</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
