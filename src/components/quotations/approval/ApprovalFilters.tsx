"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown, X } from "lucide-react";

interface ApprovalFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  priorityFilter: string;
  setPriorityFilter: (p: string) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  cityFilter: string;
  setCityFilter: (c: string) => void;
  requestedByFilter: string;
  setRequestedByFilter: (r: string) => void;
  
  // Second row
  versionFilter: string;
  setVersionFilter: (v: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  minAmount: string;
  setMinAmount: (a: string) => void;
  maxAmount: string;
  setMaxAmount: (a: string) => void;
}

export default function ApprovalFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  cityFilter,
  setCityFilter,
  requestedByFilter,
  setRequestedByFilter,
  versionFilter,
  setVersionFilter,
  sortBy,
  setSortBy,
  minAmount,
  setMinAmount,
  maxAmount,
  setMaxAmount
}: ApprovalFiltersProps) {
  
  const [showAdvanced, setShowAdvanced] = useState(false);

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setCityFilter("");
    setRequestedByFilter("");
    setVersionFilter("");
    setSortBy("newest");
    setMinAmount("");
    setMaxAmount("");
  };

  const hasActiveFilters =
    searchQuery ||
    statusFilter ||
    priorityFilter ||
    categoryFilter ||
    cityFilter ||
    requestedByFilter ||
    versionFilter ||
    minAmount ||
    maxAmount ||
    sortBy !== "newest";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
      
      {/* Top Row Filters */}
      <div className="flex flex-col lg:flex-row items-center gap-3">
        
        {/* Search Input */}
        <div className="relative w-full lg:flex-1">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search approvals by quotation no or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-2 focus:ring-[#1d6fa4]/10 focus:border-[#1d6fa4] text-slate-700 font-medium placeholder-slate-400 transition"
          />
        </div>

        {/* Filter selectors group */}
        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
          
          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Under Review">Under Review</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Priority */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Category */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="Solar System">Solar System</option>
            <option value="Solar Water Heater">Solar Water Heater</option>
            <option value="Solar Water Pump">Solar Water Pump</option>
            <option value="Solar Street Light">Solar Street Light</option>
          </select>

          {/* Advanced Sliders Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer ${
              showAdvanced
                ? "bg-amber-500 border-amber-500 text-white hover:bg-amber-600"
                : "bg-white border-slate-200 text-slate-655 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal size={13} />
            Filters
            <ChevronDown size={12} className={`transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`} />
          </button>

        </div>
      </div>

      {/* Second Row Advanced Filters Collapsible */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-100 pt-3.5 animate-in slide-in-from-top-3 duration-250">
          
          {/* City */}
          <div className="flex flex-col gap-1 text-xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Installation City</span>
            <input
              type="text"
              placeholder="e.g. Chennai"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg outline-none bg-slate-50/20 focus:bg-white text-slate-700 font-medium"
            />
          </div>

          {/* Requested By */}
          <div className="flex flex-col gap-1 text-xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Submitted By</span>
            <input
              type="text"
              placeholder="e.g. Chennai Rep"
              value={requestedByFilter}
              onChange={(e) => setRequestedByFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg outline-none bg-slate-50/20 focus:bg-white text-slate-700 font-medium"
            />
          </div>

          {/* Amount range */}
          <div className="flex flex-col gap-1 text-xs sm:col-span-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Amount Range (₹)</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                placeholder="Min"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none text-slate-750 bg-slate-50/25 focus:bg-white text-center w-full"
              />
              <span className="text-slate-350 select-none">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none text-slate-750 bg-slate-50/25 focus:bg-white text-center w-full"
              />
            </div>
          </div>

          {/* Version & Sort */}
          <div className="flex gap-3 text-xs">
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Version</span>
              <select
                value={versionFilter}
                onChange={(e) => setVersionFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg outline-none text-slate-750 font-semibold cursor-pointer w-full"
              >
                <option value="">All</option>
                <option value="V1">V1</option>
                <option value="V2">V2</option>
                <option value="V3">V3</option>
              </select>
            </div>

            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Sort By</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg outline-none text-slate-750 font-semibold cursor-pointer w-full"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="amount-high">Amount: High</option>
                <option value="amount-low">Amount: Low</option>
              </select>
            </div>
          </div>

        </div>
      )}

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] uppercase font-extrabold text-slate-450 tracking-wider select-none leading-none mr-1">Active Filters:</span>
            {searchQuery && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Search: {searchQuery}
                <button onClick={() => setSearchQuery("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {statusFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {priorityFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Priority: {priorityFilter}
                <button onClick={() => setPriorityFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {categoryFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Category: {categoryFilter}
                <button onClick={() => setCategoryFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {cityFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                City: {cityFilter}
                <button onClick={() => setCityFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {requestedByFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Submitted by: {requestedByFilter}
                <button onClick={() => setRequestedByFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {versionFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Version: {versionFilter}
                <button onClick={() => setVersionFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {(minAmount || maxAmount) && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Amount: ₹ {minAmount || "0"} - ₹ {maxAmount || "Max"}
                <button onClick={() => { setMinAmount(""); setMaxAmount(""); }} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
          </div>

          <button
            onClick={clearAllFilters}
            className="text-[10px] font-bold text-red-550 hover:underline cursor-pointer border-none bg-transparent"
          >
            Reset Filters
          </button>
        </div>
      )}

    </div>
  );
}
