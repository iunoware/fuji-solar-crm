"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown, X } from "lucide-react";

interface TemplateFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  customerTypeFilter: string;
  setCustomerTypeFilter: (ct: string) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  variantFilter: string;
  setVariantFilter: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  versionFilter: string;
  setVersionFilter: (v: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  
  // Advanced filters
  uploadedByFilter: string;
  setUploadedByFilter: (u: string) => void;
}

export default function TemplateFilters({
  searchQuery,
  setSearchQuery,
  customerTypeFilter,
  setCustomerTypeFilter,
  categoryFilter,
  setCategoryFilter,
  variantFilter,
  setVariantFilter,
  statusFilter,
  setStatusFilter,
  versionFilter,
  setVersionFilter,
  sortBy,
  setSortBy,
  uploadedByFilter,
  setUploadedByFilter
}: TemplateFiltersProps) {
  
  const [showAdvanced, setShowAdvanced] = useState(false);

  const clearAllFilters = () => {
    setSearchQuery("");
    setCustomerTypeFilter("");
    setCategoryFilter("");
    setVariantFilter("");
    setStatusFilter("");
    setVersionFilter("");
    setSortBy("name");
    setUploadedByFilter("");
  };

  const hasActiveFilters = 
    searchQuery ||
    customerTypeFilter ||
    categoryFilter ||
    variantFilter ||
    statusFilter ||
    versionFilter ||
    uploadedByFilter ||
    sortBy !== "name";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
      
      {/* Top Main Filter Row */}
      <div className="flex flex-col lg:flex-row items-center gap-3">
        
        {/* Search */}
        <div className="relative w-full lg:flex-1">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates by name or uploaded by..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-2 focus:ring-[#1d6fa4]/10 focus:border-[#1d6fa4] text-slate-700 font-medium placeholder-slate-400 transition"
          />
        </div>

        {/* Filters Group */}
        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
          
          {/* Customer Type */}
          <select
            value={customerTypeFilter}
            onChange={(e) => setCustomerTypeFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="">All Customer Types</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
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

          {/* Variant */}
          {(!categoryFilter || categoryFilter === "Solar System") && (
            <select
              value={variantFilter}
              onChange={(e) => setVariantFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              <option value="">All Variants</option>
              <option value="On Grid">On Grid</option>
              <option value="Off Grid">Off Grid</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          )}

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs outline-none text-slate-700 font-bold shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <option value="name">Sort by Name</option>
            <option value="usage">Sort by Usage</option>
            <option value="date">Sort by Date</option>
          </select>

          {/* Advanced toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer ${
              showAdvanced
                ? "bg-[#1d6fa4] border-[#1d6fa4] text-white"
                : "bg-white border-slate-200 text-slate-650 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal size={13} />
            Filters
            <ChevronDown size={12} className={`transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`} />
          </button>

        </div>
      </div>

      {/* Advanced Filters Expandable Container */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-3 animate-in slide-in-from-top-3 duration-200">
          {/* Uploaded By */}
          <div className="flex flex-col gap-1 text-xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Uploaded By</span>
            <input
              type="text"
              placeholder="e.g. Super Admin"
              value={uploadedByFilter}
              onChange={(e) => setUploadedByFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg outline-none bg-slate-50/20 focus:bg-white text-slate-700 font-medium w-full"
            />
          </div>

          {/* Version */}
          {/* <div className="flex flex-col gap-1 text-xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Version Indicator</span>
            <select
              value={versionFilter}
              onChange={(e) => setVersionFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg outline-none text-slate-700 font-semibold cursor-pointer w-full"
            >
              <option value="">All Versions</option>
              <option value="V1">V1</option>
              <option value="V2">V2</option>
              <option value="V3">V3</option>
            </select>
          </div> */}

          {/* Extra placeholder info */}
          <div className="flex items-end justify-end">
            <div className="text-[10.5px] text-slate-400 italic text-right font-medium leading-none pb-2 select-none">
              Additional options filter active mock records only.
            </div>
          </div>
        </div>
      )}

      {/* Clear active filter chips row */}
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
            {categoryFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Category: {categoryFilter}
                <button onClick={() => setCategoryFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {variantFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Variant: {variantFilter}
                <button onClick={() => setVariantFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {statusFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {versionFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Version: {versionFilter}
                <button onClick={() => setVersionFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
            {uploadedByFilter && (
              <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 rounded-lg pl-2 pr-1 py-0.5 text-[10px] font-bold text-slate-650">
                Uploader: {uploadedByFilter}
                <button onClick={() => setUploadedByFilter("")} className="hover:text-slate-900 cursor-pointer p-0.5 border-none bg-transparent inline-flex"><X size={10} /></button>
              </span>
            )}
          </div>

          <button
            onClick={clearAllFilters}
            className="text-[10px] font-bold text-red-550 hover:underline cursor-pointer border-none bg-transparent"
          >
            Clear All Filters
          </button>
        </div>
      )}

    </div>
  );
}
