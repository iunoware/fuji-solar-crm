// src\app\(client)\(crm)\projects\(components)\projects-period-filter.tsx

/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import { Clock, Calendar, Check, X, Edit2 } from "lucide-react";

interface ProjectsPeriodFilterProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  customRange: { from: string; to: string };
  onCustomRangeChange: (range: { from: string; to: string }) => void;
}

export default function ProjectsPeriodFilter({
  selectedPeriod,
  onPeriodChange,
  customRange,
  onCustomRangeChange,
}: ProjectsPeriodFilterProps) {
  const [localPeriod, setLocalPeriod] = useState(selectedPeriod);
  const [tempFrom, setTempFrom] = useState(customRange.from);
  const [tempTo, setTempTo] = useState(customRange.to);
  const [isEditing, setIsEditing] = useState(false);

  // Sync local states when parent changes
  useEffect(() => {
    setLocalPeriod(selectedPeriod);
    setTempFrom(customRange.from);
    setTempTo(customRange.to);
    if (selectedPeriod === "Custom Range" && (!customRange.from || !customRange.to)) {
      setIsEditing(true);
    } else {
      setIsEditing(false);
    }
  }, [selectedPeriod, customRange]);

  const handlePeriodChange = (val: string) => {
    setLocalPeriod(val);
    if (val === "Custom Range") {
      setIsEditing(true);
    } else {
      setIsEditing(false);
      onPeriodChange(val);
    }
  };

  const handleApply = () => {
    if (!tempFrom || !tempTo) return;
    onCustomRangeChange({ from: tempFrom, to: tempTo });
    onPeriodChange("Custom Range");
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (selectedPeriod !== "Custom Range") {
      setLocalPeriod(selectedPeriod);
    } else {
      setTempFrom(customRange.from);
      setTempTo(customRange.to);
    }
  };

  const formatCustomDateString = (dateStr: string): string => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const formattedRangeText =
    customRange.from && customRange.to
      ? `${formatCustomDateString(customRange.from)} - ${formatCustomDateString(customRange.to)}`
      : "";

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ">
      {/* Selector dropdown container */}
      <div className="flex items-center gap-3">
        <label
          htmlFor="projects-period-select"
          className="text-xs font-bold text-gray-700 flex items-center gap-2 whitespace-nowrap"
        >
          <span className="p-1 rounded-md bg-[#1d6fa4]/10 text-[#1d6fa4]">
            <Clock size={13} />
          </span>
          Projects Period:
        </label>
        <div className="relative w-44">
          <select
            id="projects-period-select"
            value={localPeriod}
            onChange={(e) => handlePeriodChange(e.target.value)}
            className="h-8.5 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 pr-8 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white cursor-pointer appearance-none font-semibold"
          >
            <option value="All Time">All Time</option>
            <option value="Today">Today</option>
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="This Year">This Year</option>
            <option value="Custom Range">Custom Range</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">
            ▼
          </div>
        </div>

        {/* Display selected range beside the filter if custom range is applied and not currently editing */}
        {selectedPeriod === "Custom Range" && !isEditing && formattedRangeText && (
          <div className="hidden sm:flex items-center gap-2 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 rounded-lg px-3 py-1.5 text-xs text-[#1d6fa4] font-semibold animate-in fade-in duration-200">
            <Calendar size={13} />
            <span>{formattedRangeText}</span>
            <button
              onClick={() => setIsEditing(true)}
              className="ml-1 p-0.5 text-[#1d6fa4] hover:text-[#15537c] rounded transition-colors cursor-pointer bg-transparent border-none"
              title="Edit Range"
            >
              <Edit2 size={11} />
            </button>
          </div>
        )}
      </div>

      {/* Inline Custom Date inputs with Apply/Cancel */}
      {isEditing && (
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-left-2 duration-200">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600 uppercase text-[9px] font-extrabold">
              Start Date
            </span>
            <input
              type="date"
              value={tempFrom}
              onChange={(e) => setTempFrom(e.target.value)}
              className="h-8.5 rounded-lg border text-gray-600 border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-750 font-semibold outline-none focus:border-[#1d6fa4] focus:bg-white transition-colors cursor-pointer"
            />
          </div>
          <span className="text-gray-600 font-bold">to</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600 uppercase text-[9px] font-extrabold">
              End Date
            </span>
            <input
              type="date"
              value={tempTo}
              onChange={(e) => setTempTo(e.target.value)}
              className="h-8.5 rounded-lg border text-gray-600 border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-755 font-semibold outline-none focus:border-[#1d6fa4] focus:bg-white transition-colors cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <button
              type="button"
              onClick={handleApply}
              className="flex items-center gap-1 cursor-pointer rounded-lg bg-[#1d6fa4] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] border-none"
            >
              <Check size={12} />
              Apply
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center gap-1 cursor-pointer rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <X size={12} />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* For mobile view: display selected range beneath if not editing */}
      {selectedPeriod === "Custom Range" && !isEditing && formattedRangeText && (
        <div className="flex sm:hidden items-center gap-2 bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 rounded-lg px-3 py-1.5 text-xs text-[#1d6fa4] font-semibold animate-in fade-in duration-200">
          <Calendar size={13} />
          <span>{formattedRangeText}</span>
          <button
            onClick={() => setIsEditing(true)}
            className="ml-auto p-0.5 text-[#1d6fa4] hover:text-[#15537c] rounded transition-colors cursor-pointer bg-transparent border-none"
            title="Edit Range"
          >
            <Edit2 size={11} />
          </button>
        </div>
      )}
    </section>
  );
}
