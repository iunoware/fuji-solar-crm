"use client";

import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck,
  Send,
  PlusCircle,
  FileText,
  FileX,
  History,
} from "lucide-react";

interface HistoryItem {
  id: string;
  action: string;
  user?: string;
  role?: string;
  date?: string;
  time: string; 
  remarks?: string;
}

interface TimelineItem {
  id?: string;
  stageName: string;
  durationDays: number;
  displayOrder?: number;
}

interface TimelineTabProps {
  history: HistoryItem[];
  timelines?: TimelineItem[];
  quotationDate: string;
}

export default function TimelineTab({
  history,
  timelines = [],
  quotationDate,
}: TimelineTabProps) {
  const getActionConfig = (action: string) => {
    const base =
      "h-6 w-6 rounded-full border flex items-center justify-center shadow-inner text-white select-none shrink-0";
    const actLower = action.toLowerCase();

    if (actLower.includes("created")) {
      return {
        classes: `${base} bg-emerald-500 border-emerald-400`,
        icon: <PlusCircle size={11} className="stroke-[2.5]" />,
      };
    }
    if (actLower.includes("pricing") || actLower.includes("updated")) {
      return {
        classes: `${base} bg-amber-50 border-amber-200 text-amber-700`,
        icon: <FileText size={11} />,
      };
    }
    if (actLower.includes("submitted")) {
      return {
        classes: `${base} bg-blue-500 border-blue-400`,
        icon: <Send size={11} />,
      };
    }
    if (actLower.includes("approved")) {
      return {
        classes: `${base} bg-emerald-600 border-emerald-500`,
        icon: <CheckCircle2 size={11} />,
      };
    }
    if (actLower.includes("changes requested") || actLower.includes("reject")) {
      return {
        classes: `${base} bg-red-500 border-red-400`,
        icon: <AlertTriangle size={11} />,
      };
    }
    if (actLower.includes("template selected")) {
      return {
        classes: `${base} bg-sky-500 border-sky-400`,
        icon: <FileText size={11} />,
      };
    }
    if (actLower.includes("verification") || actLower.includes("verified")) {
      return {
        classes: `${base} bg-amber-500 border-amber-400`,
        icon: <CheckCircle2 size={11} />,
      };
    }
    if (actLower.includes("release")) {
      return {
        classes: `${base} bg-emerald-600 border-emerald-500`,
        icon: <Send size={11} />,
      };
    }
    if (actLower.includes("regen")) {
      return {
        classes: `${base} bg-[#1d6fa4] border-sky-600`,
        icon: <History size={11} />,
      };
    }
    if (actLower.includes("archive")) {
      return {
        classes: `${base} bg-slate-600 border-slate-500`,
        icon: <FileX size={11} />,
      };
    }
    if (
      actLower.includes("docx") ||
      actLower.includes("pdf") ||
      actLower.includes("generated") ||
      actLower.includes("download")
    ) {
      return {
        classes: `${base} bg-violet-500 border-violet-400`,
        icon: <FileCheck size={11} />,
      };
    }
    return {
      classes: `${base} bg-slate-500 border-slate-400`,
      icon: <Clock size={11} />,
    };
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Project Execution Schedule (QuotationTimeline Table Data) */}
      {timelines.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 select-none">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">
              Project Execution Schedule Timeline
            </h3>
            <span className="text-[10px] text-slate-400 font-bold bg-sky-50 text-sky-800 px-2 py-0.5 rounded border border-sky-200">
              {timelines.reduce((acc, t) => acc + (t.durationDays || 0), 0)}{" "}
              Total Days
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {timelines.map((stage, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col gap-1"
              >
                <span className="text-[10px] font-extrabold text-[#1d6fa4] uppercase tracking-wider">
                  Stage {idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {stage.stageName}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 mt-1">
                  Duration:{" "}
                  <strong className="text-slate-800">
                    {stage.durationDays} Days
                  </strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5 select-none">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">
            Quotation Lifecycle Activity Log
          </h3>
          <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
            {history.length} events logged
          </span>
        </div>

        {history.length > 0 ? (
          <div className="relative pl-6 border-l border-slate-200 ml-3 flex flex-col gap-6 text-xs">
            {history.map((log) => {
              const config = getActionConfig(log.action);
              const userDisplay = log.user || "System";
              const roleDisplay = log.role || "Automated Process";
              const timeDisplay = log.date
                ? `${log.date} ${log.time}`
                : log.time;

              return (
                <div
                  key={log.id}
                  className="relative flex flex-col gap-1.5 group select-text"
                >
                  {/* Visual Icon Node on Timeline line */}
                  <div className="absolute -left-9 top-0.5 border-4 border-white rounded-full bg-white z-10">
                    <div className={config.classes}>{config.icon}</div>
                  </div>

                  {/* Event header row */}
                  <div className="flex flex-wrap items-baseline justify-between gap-1 select-none">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-xs">
                        {log.action}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold bg-slate-50 px-1.5 py-0.2 rounded border border-slate-150">
                        By: {userDisplay} ({roleDisplay})
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-400 font-bold select-none">
                      {timeDisplay}
                    </span>
                  </div>

                  {/* Event descriptions / remarks */}
                  <div className="flex flex-col gap-1.5 pl-0.5">
                    <p className="m-0 text-slate-500 font-semibold leading-relaxed">
                      Transaction action logged for this quotation layout
                      revision.
                    </p>
                    {log.remarks && (
                      <p className="m-0 text-slate-655 italic bg-slate-50/50 border border-slate-200/50 p-2.5 rounded-lg font-medium leading-relaxed">
                        "{log.remarks}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 select-none flex flex-col items-center gap-1.5">
            <History size={24} className="text-slate-300 stroke-[1.5]" />
            <span className="font-bold text-slate-600 mt-1">
              No activities logged
            </span>
            <p className="text-[10px] text-slate-400 m-0 leading-none">
              Creation and approval logs will display once updates start.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
