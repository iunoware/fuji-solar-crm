"use client";

import { useEffect } from "react";
import { Clock, Info, CheckCircle2 } from "lucide-react";

export interface QuotationTimelineItem {
  id?: string;
  stageName: string;
  durationDays: number;
  displayOrder: number;
}

interface QuotationTimelineEditorProps {
  category: "Solar System" | "Solar Water Heater" | "Solar Water Pump" | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A" | "";
  timelines: QuotationTimelineItem[];
  onChange: (updatedTimelines: QuotationTimelineItem[]) => void;
}

/**
 * Predefined default timeline stages according to Phase 3 spec
 */
export function getDefaultTimelines(
  category: string,
  variant: string
): QuotationTimelineItem[] {
  if (category !== "Solar System") {
    return [];
  }

  const handoverDays = (variant === "Hybrid" || variant === "Off Grid") ? 10 : 7;

  return [
    {
      stageName: "Registration With Advance",
      durationDays: 1,
      displayOrder: 1,
    },
    {
      stageName: "Submission of Detailed Project Report",
      durationDays: 2,
      displayOrder: 2,
    },
    {
      stageName: "Approval from TNEB",
      durationDays: 3,
      displayOrder: 3,
    },
    {
      stageName: "Materials Delivery at Site",
      durationDays: 4,
      displayOrder: 4,
    },
    {
      stageName: "Mechanical & Civil Installation",
      durationDays: 5,
      displayOrder: 5,
    },
    {
      stageName: "Electrical Installation",
      durationDays: 5,
      displayOrder: 6,
    },
    {
      stageName: "Commissioning, Testing, Certification & Handover",
      durationDays: handoverDays,
      displayOrder: 7,
    },
  ];
}

export default function QuotationTimelineEditor({
  category,
  variant,
  timelines,
  onChange,
}: QuotationTimelineEditorProps) {
  const isSupported = category === "Solar System";

  // Auto-initialize default timelines if empty for Solar System
  useEffect(() => {
    if (isSupported && (!timelines || timelines.length === 0)) {
      const defaults = getDefaultTimelines(category, variant);
      onChange(defaults);
    }
  }, [category, variant, isSupported]);

  if (!isSupported) {
    return null; // Do NOT display Timeline for Water Pump, Water Heater, or Street Light
  }

  const handleDurationChange = (index: number, daysStr: string) => {
    const parsed = Math.max(1, parseInt(daysStr, 10) || 1);
    const updated = [...timelines];
    updated[index] = {
      ...updated[index],
      durationDays: parsed,
    };
    onChange(updated);
  };

  const handleResetDefaults = () => {
    const defaults = getDefaultTimelines(category, variant);
    onChange(defaults);
  };

  const totalDurationDays = timelines.reduce((acc, t) => acc + (t.durationDays || 0), 0);

  return (
    <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 select-none">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#1d6fa4]" />
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
            Project Execution Schedule (QuotationTimeline Model)
          </h4>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10.5px] font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-lg">
            Total Duration: {totalDurationDays} Days
          </span>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-[11px] font-bold text-[#1d6fa4] hover:text-[#165680] underline cursor-pointer"
          >
            Reset Default Stages
          </button>
        </div>
      </div>

      {/* Editable Timelines Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-700 font-extrabold border-b border-slate-200 text-[11px] uppercase tracking-wider select-none">
              <th className="py-2.5 px-3 w-[10%]">Stage #</th>
              <th className="py-2.5 px-3 w-[65%]">Stage Name</th>
              <th className="py-2.5 px-3 w-[25%]">Duration (Days)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 font-medium">
            {timelines.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2.5 px-3 font-extrabold text-[#1d6fa4] select-none align-middle">
                  Stage {idx + 1}
                </td>

                {/* Read-Only Stage Name */}
                <td className="py-2.5 px-3 font-bold text-slate-900 select-none align-middle">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-bold">
                    {row.stageName}
                  </span>
                </td>

                {/* Editable Duration (Days) */}
                <td className="py-2.5 px-3 align-middle">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={row.durationDays}
                      onChange={(e) => handleDurationChange(idx, e.target.value)}
                      className="w-24 px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-black text-slate-900 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                    />
                    <span className="text-slate-500 text-[11px] font-bold">Days</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-semibold select-none pt-1">
        <span className="flex items-center gap-1">
          <CheckCircle2 size={13} className="text-emerald-600" />
          Stage names are read-only. Duration days persist to DB.
        </span>
        <span>{timelines.length} Stages Configured</span>
      </div>
    </div>
  );
}
