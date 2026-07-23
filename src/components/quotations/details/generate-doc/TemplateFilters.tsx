"use client";

import { Search, X } from "lucide-react";

export interface FilterState {
  search: string;
  category: string;
  variant: string;
  sortBy: "newest" | "oldest" | "name";
}

interface TemplateFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  totalCount: number;
  filteredCount: number;
}

const CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "Solar System", label: "Solar System" },
  { value: "Solar Water Heater", label: "Water Heater" },
  { value: "Solar Water Pump", label: "Water Pump" },
  { value: "Solar Street Light", label: "Street Light" },
];

const VARIANTS = [
  { value: "", label: "All Variants" },
  { value: "On Grid", label: "On Grid" },
  { value: "Off Grid", label: "Off Grid" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "N/A", label: "N/A" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "name", label: "Name A–Z" },
];

const selectClass =
  "h-8 px-2.5 pr-7 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-[#1d6fa4] cursor-pointer transition-colors hover:border-slate-300 appearance-none";

export default function TemplateFilters({
  filters,
  onChange,
  totalCount,
  filteredCount,
}: TemplateFiltersProps) {
  const hasActiveFilters = filters.search || filters.category || filters.variant || filters.sortBy !== "newest";

  const clearAll = () =>
    onChange({ search: "", category: "", variant: "", sortBy: "newest" });

  return (
    <div className="flex flex-col gap-2.5">
      {/* Search row */}
      <div className="relative">
        <Search
          size={13}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search templates by name…"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="w-full h-9 pl-8 pr-3 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/20 transition-all"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, search: "" })}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Filter chips row */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Category */}
        <div className="relative">
          <select
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className={selectClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Variant */}
        <div className="relative">
          <select
            value={filters.variant}
            onChange={(e) => onChange({ ...filters, variant: e.target.value })}
            className={selectClass}
          >
            {VARIANTS.map((v) => (
              <option key={v.value} value={v.value}>{v.label}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ ...filters, sortBy: e.target.value as FilterState["sortBy"] })}
            className={selectClass}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Clear button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-red-200 bg-red-50 text-red-600 text-[10px] font-bold hover:bg-red-100 transition-colors cursor-pointer"
          >
            <X size={10} />
            Clear
          </button>
        )}

        {/* Results count */}
        <p className="ml-auto text-[10px] text-slate-500 font-semibold">
          {filteredCount} of {totalCount} template{totalCount !== 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}
