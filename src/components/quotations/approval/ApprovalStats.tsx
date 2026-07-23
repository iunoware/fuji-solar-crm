"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  Zap,
  TrendingUp,
  AlertTriangle
} from "lucide-react";

interface ApprovalStatsProps {
  pendingCount: number;
  approvedToday: number;
  rejectedToday: number;
  avgTime: string;
  highPriorityCount: number;
}

export default function ApprovalStats({
  pendingCount,
  approvedToday,
  rejectedToday,
  avgTime,
  highPriorityCount
}: ApprovalStatsProps) {
  
  const stats = [
    {
      label: "Pending Review",
      value: pendingCount,
      desc: "Quotations in inbox queue",
      icon: <Clock size={16} />,
      colors: "bg-amber-50 text-amber-700 border-amber-100/70",
      trend: "Action Required",
      trendColors: "text-amber-700 bg-amber-50 border-amber-100"
    },
    {
      label: "Approved Today",
      value: approvedToday,
      desc: "Quotes approved by admins",
      icon: <CheckCircle2 size={16} />,
      colors: "bg-emerald-50 text-emerald-700 border-emerald-100/60",
      trend: "+12% vs yest.",
      trendColors: "text-emerald-700 bg-emerald-50 border-emerald-100"
    },
    {
      label: "Rejected Today",
      value: rejectedToday,
      desc: "Returned drafts or cancelled",
      icon: <XCircle size={16} />,
      colors: "bg-slate-50 text-slate-500 border-slate-200/50",
      trend: "Returned",
      trendColors: "text-slate-500 bg-slate-50 border-slate-100"
    },
    {
      label: "Avg SLA Time",
      value: avgTime,
      desc: "SLA dispatch completion rate",
      icon: <Zap size={16} />,
      colors: "bg-sky-50 text-[#1d6fa4] border-sky-100/50",
      trend: "-1.5h SLA",
      trendColors: "text-sky-700 bg-sky-50 border-sky-100"
    },
    {
      label: "High Priority",
      value: highPriorityCount,
      desc: "Quotes demanding attention",
      icon: <AlertTriangle size={16} />,
      colors: "bg-red-50 text-red-700 border-red-100/60",
      trend: "Escalated",
      trendColors: "text-red-700 bg-red-50 border-red-100"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className={`bg-white border border-slate-200 rounded-xl p-4.5 flex flex-col gap-3 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 group ${
            idx === 4 ? "col-span-2 md:col-span-1" : ""
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider select-none">
              {stat.label}
            </span>
            <div className={`p-2 rounded-lg border flex items-center justify-center shrink-0 transition-colors duration-200 ${stat.colors}`}>
              {stat.icon}
            </div>
          </div>

          {/* Metric Details */}
          <div className="flex items-baseline gap-2 mt-auto">
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none block truncate" title={String(stat.value)}>
              {stat.value}
            </span>
            <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border select-none ${stat.trendColors}`}>
              {stat.trend}
            </span>
          </div>

          {/* Subtitle description */}
          <div className="flex items-center gap-1.5 select-none mt-0.5">
            <div className={`h-1.5 w-1.5 rounded-full shadow-xs ${idx === 4 ? "bg-red-500 animate-ping" : idx === 1 ? "bg-emerald-500" : "bg-slate-400"}`} />
            <span className="text-[10px] text-slate-450 font-medium truncate" title={stat.desc}>{stat.desc}</span>
          </div>

        </div>
      ))}
    </div>
  );
}
