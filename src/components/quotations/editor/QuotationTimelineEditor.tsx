"use client";

import { useEffect } from "react";
import { Clock } from "lucide-react";

export interface QuotationTimelineItem {
  id?: string;
  stageName?: string;
  durationDays: number;
  displayOrder: number;
}

interface QuotationTimelineEditorProps {
  category: "Solar System" | "Solar Water Heater" | "Solar Water Pump" | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A" | "";
  timelines: QuotationTimelineItem[];
  onChange: (updatedTimelines: QuotationTimelineItem[]) => void;
}

export const TIMELINE_DAY_COLUMNS = 6;

export function getDefaultTimelines(
  category: string,
  _variant?: string
): QuotationTimelineItem[] {
  if (category !== "Solar System") {
    return [];
  }

  return [
    { durationDays: 1, displayOrder: 1, stageName: "Column 1" },
    { durationDays: 1, displayOrder: 2, stageName: "Column 2" },
    { durationDays: 1, displayOrder: 3, stageName: "Column 3" },
    { durationDays: 2, displayOrder: 4, stageName: "Column 4" },
    { durationDays: 2, displayOrder: 5, stageName: "Column 5" },
    { durationDays: 2, displayOrder: 6, stageName: "Column 6" },
  ];
}

export default function QuotationTimelineEditor({
  category,
  variant,
  timelines,
  onChange,
}: QuotationTimelineEditorProps) {
  const isSupported = category === "Solar System";

  // Auto-initialize 6 timeline column inputs if empty or invalid count for Solar System
  useEffect(() => {
    if (isSupported && (!timelines || timelines.length !== 6)) {
      const defaults = getDefaultTimelines(category, variant);
      const normalized = defaults.map((def, idx) => ({
        ...def,
        durationDays: timelines[idx]?.durationDays || def.durationDays,
      }));
      onChange(normalized);
    }
  }, [category, variant, isSupported]);

  if (!isSupported) {
    return null;
  }

  const handleDurationChange = (index: number, daysStr: string) => {
    const parsed = Math.max(1, parseInt(daysStr, 10) || 1);
    const updated = Array.from({ length: 6 }).map((_, idx) => {
      const existing = timelines[idx] || { displayOrder: idx + 1, stageName: `Column ${idx + 1}`, durationDays: 1 };
      return idx === index ? { ...existing, durationDays: parsed } : existing;
    });
    onChange(updated);
  };

  const activeTimelines = timelines.length === 6 ? timelines : getDefaultTimelines(category, variant);

  return (
    <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 select-none">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#1d6fa4]" />
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
            10.0 Timeline
          </h4>
        </div>
        <span className="text-[10.5px] font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-lg">
          6 Timeline Columns
        </span>
      </div>

      {/* 6 Timeline Day Column Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {activeTimelines.slice(0, 6).map((item, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col gap-2 shadow-xs hover:border-slate-300 transition"
          >
            <label className="text-[11px] font-black text-[#1d6fa4] uppercase tracking-wide block">
              Column {idx + 1}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={item.durationDays}
                onChange={(e) => handleDurationChange(idx, e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 bg-slate-50/50 focus:bg-white rounded-lg text-xs font-black text-slate-900 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
              />
              <span className="text-xs font-bold text-slate-600 shrink-0">
                {item.durationDays === 1 ? "Day" : "Days"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
