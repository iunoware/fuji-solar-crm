"use client";

import React from "react";
import { Clock, Calendar, ChevronRight } from "lucide-react";

interface AnalyticsPeriodFilterProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  customRange: { from: string; to: string };
  onCustomRangeChange: (range: { from: string; to: string }) => void;
}

export default function AnalyticsPeriodFilter({
  selectedPeriod,
  onPeriodChange,
  customRange,
  onCustomRangeChange,
}: AnalyticsPeriodFilterProps) {
  const handleDateChange = (key: "from" | "to", value: string) => {
    onCustomRangeChange({
      ...customRange,
      [key]: value,
    });
  };

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300">
      {/* Selector dropdown container */}
      <div className="flex items-center gap-3">
        <label htmlFor="analytics-period-select" className="text-xs font-bold text-gray-700 flex items-center gap-2 whitespace-nowrap">
          <span className="p-1 rounded-md bg-[#1d6fa4]/10 text-[#1d6fa4]">
            <Clock size={13} />
          </span>
          Analytics Period:
        </label>
        <div className="relative w-44">
          <select
            id="analytics-period-select"
            value={selectedPeriod}
            onChange={(e) => onPeriodChange(e.target.value)}
            className="h-8.5 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 pr-8 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white cursor-pointer appearance-none font-semibold"
          >
            <option value="Today">Today</option>
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="This Year">This Year</option>
            <option value="Custom Range">Custom Range</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">▼</div>
        </div>
      </div>

      {/* Inline Custom Date inputs (expand horizontally when Custom Range is selected) */}
      {selectedPeriod === "Custom Range" && (
        <div className="flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-left-2 duration-200">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-450 uppercase text-[9px] font-extrabold">From</span>
            <input
              type="date"
              value={customRange.from}
              onChange={(e) => handleDateChange("from", e.target.value)}
              className="h-8.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-750 font-semibold outline-none focus:border-[#1d6fa4] focus:bg-white transition-colors cursor-pointer"
            />
          </div>
          <span className="text-gray-300 font-bold">to</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-450 uppercase text-[9px] font-extrabold">To</span>
            <input
              type="date"
              value={customRange.to}
              onChange={(e) => handleDateChange("to", e.target.value)}
              className="h-8.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-750 font-semibold outline-none focus:border-[#1d6fa4] focus:bg-white transition-colors cursor-pointer"
            />
          </div>
        </div>
      )}
    </section>
  );
}
