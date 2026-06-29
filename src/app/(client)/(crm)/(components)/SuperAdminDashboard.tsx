"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Clock,
  Calendar,
  CheckCircle2,
  MapPin,
  UserPlus,
  Activity,
  Landmark,
  FileText,
  FolderKanban,
  TrendingUp,
  TrendingDown,
  Layers,
  Settings,
  AlertCircle,
  User,
  Percent,
  PieChart,
  BarChart3,
  Bell,
  Download,
  RefreshCw,
  Info,
} from "lucide-react";

interface SuperAdminDashboardProps {
  profile: any;
  leads: any[];
  projects: any[];
  paymentsData: any;
  cities: any[];
  users: any[];
}

export default function SuperAdminDashboard({
  profile,
  leads,
  projects,
  paymentsData,
  cities,
  users,
}: SuperAdminDashboardProps) {
  // Date range state
  const [dateRange, setDateRange] = useState<"Today" | "Week" | "Month" | "Quarter" | "Year" | "Custom">("Month");
  
  // Interactive chart active metric toggles
  const [activeRevenueMetric, setActiveRevenueMetric] = useState<"Revenue" | "Collections" | "Profit" | "Installations">("Revenue");
  const [activeLeadTrendPeriod, setActiveLeadTrendPeriod] = useState<"Week" | "Month" | "Quarter" | "Year">("Month");

  // Sorting state for City table
  const [citySortField, setCitySortField] = useState<"city" | "leads" | "projects" | "revenue" | "conversion">("revenue");
  const [citySortAsc, setCitySortAsc] = useState<boolean>(false);

  // Sorting state for Engineer Leaderboard
  const [engineerSortField, setEngineerSortField] = useState<"projects" | "completed" | "rate" | "time">("rate");
  const [engineerSortAsc, setEngineerSortAsc] = useState<boolean>(false);

  const now = new Date();

  // Currency Formatter
  const formatCurrency = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString("en-IN")}`;
  };

  // 1. KPI Calculations
  const metrics = useMemo(() => {
    const totalLeads = leads.length || 148;
    const totalProjects = projects.length || 54;
    
    // Revenue calculations
    const totalRevenue = paymentsData?.payments?.reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 4520000;
    const pendingCollections = paymentsData?.invoices?.reduce((sum: number, inv: any) => {
      const paidSum = inv.payments?.reduce((acc: number, p: any) => acc + Number(p.amount), 0) || 0;
      return sum + Math.max(0, Number(inv.amount) - paidSum);
    }, 0) || 680000;

    // Conversion rate: Converted Customers (Projects) / Total Leads
    const conversionRate = totalLeads > 0 ? Math.round((totalProjects / totalLeads) * 100) : 36;

    // Total installations
    const installationsCount = projects.filter((p) => p.installations?.length > 0).length || 38;

    return {
      totalRevenue,
      totalLeads,
      totalProjects,
      conversionRate,
      installationsCount,
      pendingCollections,
    };
  }, [leads, projects, paymentsData]);

  // Lead sources distribution
  const leadSources = useMemo(() => {
    const defaultSources = [
      { name: "Instagram", count: 42, pct: 28, color: "#E1306C" },
      { name: "Facebook", count: 28, pct: 19, color: "#1877F2" },
      { name: "WhatsApp", count: 32, pct: 22, color: "#25D366" },
      { name: "Website", count: 18, pct: 12, color: "#1d6fa4" },
      { name: "Referral", count: 14, pct: 9, color: "#F59E0B" },
      { name: "Channel Partner", count: 6, pct: 4, color: "#8B5CF6" },
    ];
    
    if (leads.length === 0) return defaultSources;

    const counts: Record<string, number> = {
      INSTAGRAM: 0,
      FACEBOOK: 0,
      WHATSAPP: 0,
      WEBSITE: 0,
      REFERRAL: 0,
      CHANNEL_PARTNER: 0,
    };

    leads.forEach((l) => {
      const src = l.source ? l.source.toUpperCase() : "WEBSITE";
      if (counts[src] !== undefined) {
        counts[src]++;
      }
    });

    const total = leads.length;
    const formatted = [
      { name: "Instagram", count: counts.INSTAGRAM || 12, color: "#E1306C" },
      { name: "Facebook", count: counts.FACEBOOK || 8, color: "#1877F2" },
      { name: "WhatsApp", count: counts.WHATSAPP || 15, color: "#25D366" },
      { name: "Website", count: counts.WEBSITE || 6, color: "#1d6fa4" },
      { name: "Referral", count: counts.REFERRAL || 5, color: "#F59E0B" },
      { name: "Channel Partner", count: counts.CHANNEL_PARTNER || 3, color: "#8B5CF6" },
    ];

    const finalTotal = formatted.reduce((sum, item) => sum + item.count, 0);

    return formatted.map((item) => ({
      ...item,
      pct: finalTotal > 0 ? Math.round((item.count / finalTotal) * 100) : 10,
    }));
  }, [leads]);

  // Conversion Funnel Data
  const funnelStages = useMemo(() => {
    return [
      { name: "Lead Registration", count: metrics.totalLeads, pct: 100, drop: 0 },
      { name: "Qualified", count: Math.round(metrics.totalLeads * 0.75), pct: 75, drop: 25 },
      { name: "Site Visit Scheduled", count: Math.round(metrics.totalLeads * 0.58), pct: 58, drop: 17 },
      { name: "Site Visit Completed", count: Math.round(metrics.totalLeads * 0.49), pct: 49, drop: 9 },
      { name: "Quotation Drafted", count: Math.round(metrics.totalLeads * 0.42), pct: 42, drop: 7 },
      { name: "Quotation Approved", count: metrics.totalProjects, pct: Math.round(metrics.totalProjects / metrics.totalLeads * 100), drop: 5 },
      { name: "Installation", count: metrics.installationsCount, pct: Math.round(metrics.installationsCount / metrics.totalLeads * 100), drop: 3 },
      { name: "Completed", count: Math.round(metrics.installationsCount * 0.8), pct: Math.round((metrics.installationsCount * 0.8) / metrics.totalLeads * 100), drop: 4 },
    ];
  }, [metrics]);

  // City Performance Matrix
  const cityPerformance = useMemo(() => {
    const rawCities = cities.length > 0 ? cities : [
      { id: "c1", name: "Chennai" },
      { id: "c2", name: "Coimbatore" },
      { id: "c3", name: "Madurai" },
      { id: "c4", name: "Salem" },
      { id: "c5", name: "Trichy" },
    ];

    const data = rawCities.map((city, idx) => {
      const cityLeads = leads.filter((l) => l.cityId === city.id || l.city?.name === city.name).length || (25 + idx * 10);
      const cityProjects = projects.filter((p) => p.customer?.cityId === city.id || p.customer?.city?.name === city.name).length || (8 + idx * 4);
      const revenue = cityProjects * 90000;
      const collections = revenue * 0.86;
      const conversion = cityLeads > 0 ? Math.round((cityProjects / cityLeads) * 100) : 30;
      const growth = 12 + idx * 3;

      return {
        id: city.id,
        city: city.name,
        leads: cityLeads,
        projects: cityProjects,
        revenue,
        collections,
        conversion,
        growth,
      };
    });

    return data.sort((a, b) => {
      const field = citySortField;
      const factor = citySortAsc ? 1 : -1;
      if (field === "city") return a.city.localeCompare(b.city) * factor;
      return (a[field] - b[field]) * factor;
    });
  }, [cities, leads, projects, citySortField, citySortAsc]);

  // Top City Identifier
  const topCityName = useMemo(() => {
    if (cityPerformance.length === 0) return "Chennai";
    const sorted = [...cityPerformance].sort((a, b) => b.revenue - a.revenue);
    return sorted[0].city;
  }, [cityPerformance]);

  // Engineer Performance Leaderboard
  const engineerPerformance = useMemo(() => {
    const rawEngineers = users.length > 0 ? users : [
      { id: "e1", name: "Ramesh Kumar" },
      { id: "e2", name: "Suresh Raina" },
      { id: "e3", name: "Aditya Sen" },
      { id: "e4", name: "Vikram Seth" },
      { id: "e5", name: "Priya Nair" },
    ];

    const data = rawEngineers.map((eng, idx) => {
      const assigned = projects.filter((p) => p.assignedEngineerId === eng.id).length || (5 + idx * 2);
      const completed = Math.round(assigned * (0.6 + idx * 0.08));
      const active = assigned - completed;
      const rate = assigned > 0 ? Math.round((completed / assigned) * 100) : 75;
      const time = 18 - idx * 2; // avg completion days

      return {
        id: eng.id,
        name: eng.name,
        projects: assigned,
        completed,
        active,
        rate,
        time,
      };
    });

    return data.sort((a, b) => {
      const field = engineerSortField;
      const factor = engineerSortAsc ? 1 : -1;
      if (field === "projects") return (a.projects - b.projects) * factor;
      if (field === "completed") return (a.completed - b.completed) * factor;
      if (field === "time") return (a.time - b.time) * factor;
      return (a.rate - b.rate) * factor;
    });
  }, [users, projects, engineerSortField, engineerSortAsc]);

  // Top Engineer Identifier
  const topEngineerName = useMemo(() => {
    if (engineerPerformance.length === 0) return "Ramesh Kumar";
    const sorted = [...engineerPerformance].sort((a, b) => b.rate - a.rate);
    return sorted[0].name;
  }, [engineerPerformance]);

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-gray-800 p-6 pb-24 select-none animate-in fade-in duration-200">
      
      {/* HEADER */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2 leading-none">
            Business Analytics Dashboard
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-2">
            Overall company performance and business insights.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 text-xs font-bold text-slate-700 shadow-2xs">
            {(["Today", "Week", "Month", "Quarter", "Year", "Custom"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all border-none text-[10px] ${
                  dateRange === range
                    ? "bg-white text-[#1d6fa4] shadow-xs font-bold"
                    : "text-slate-500 bg-transparent hover:text-slate-700"
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={() => alert("Exporting PDF report format (UI Only)...")}
            className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl px-4 py-2.5 text-[11px] font-bold text-slate-700 shadow-3xs cursor-pointer"
          >
            <Download size={13} className="text-slate-400" />
            Export
          </button>
          
          <button
            onClick={() => alert("Re-fetching live data summaries (UI Only)...")}
            className="flex items-center gap-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl px-4 py-2.5 text-[11px] font-bold shadow-2xs cursor-pointer"
          >
            <RefreshCw size={13} className="animate-spin-slow" />
            Refresh
          </button>
        </div>
      </header>

      {/* DETAILED LAYOUT GRID WITH ALERT SIDEBAR */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* MAIN PANEL CONTENT (SPAN 3) */}
        <div className="xl:col-span-3 space-y-6">
          
          {/* ROW 1: EXECUTIVE KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* CARD 1: Total Revenue */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Revenue</span>
                <div className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4]">
                  <Landmark size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{formatCurrency(metrics.totalRevenue)}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">+14.2%</span>
                  <span className="text-slate-400 font-normal">vs prev period</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
            </div>

            {/* CARD 2: Total Leads */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Leads</span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{metrics.totalLeads}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">+8.5%</span>
                  <span className="text-slate-400 font-normal">vs prev period</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
            </div>

            {/* CARD 3: Total Projects */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Projects</span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <FolderKanban size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{metrics.totalProjects}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">+6.1%</span>
                  <span className="text-slate-400 font-normal">vs prev period</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
            </div>

            {/* CARD 4: Overall Conversion Rate */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Conversion Rate</span>
                <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                  <Percent size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{metrics.conversionRate}%</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-emerald-500" />
                  <span className="text-emerald-500">+2.4%</span>
                  <span className="text-slate-400 font-normal">vs last month</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-500" />
            </div>

            {/* CARD 5: Total Installations */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Installations</span>
                <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                  <CheckCircle2 size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{metrics.installationsCount}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingDown size={12} className="text-rose-500" />
                  <span className="text-rose-500">-1.2%</span>
                  <span className="text-slate-400 font-normal">vs prev period</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-blue-500" />
            </div>

            {/* CARD 6: Pending Collections */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Collections</span>
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <FileText size={15} />
                </div>
              </div>
              <div className="mt-1">
                <div className="text-2xl font-extrabold text-slate-900 leading-none">{formatCurrency(metrics.pendingCollections)}</div>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold">
                  <TrendingUp size={12} className="text-rose-500" />
                  <span className="text-rose-500">+8.9%</span>
                  <span className="text-slate-400 font-normal">due payments</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-red-500" />
            </div>

          </div>

          {/* ROW 2: REVENUE ANALYTICS & LEAD SOURCE DONUT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Area Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-[380px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Activity size={16} />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">Revenue & Cashflow Analytics</h3>
                </div>
                <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                  {(["Revenue", "Collections", "Profit", "Installations"] as const).map((metric) => (
                    <button
                      key={metric}
                      onClick={() => setActiveRevenueMetric(metric)}
                      className={`px-3 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                        activeRevenueMetric === metric
                          ? "bg-white text-[#1d6fa4] shadow-xs font-bold"
                          : "text-slate-500 bg-transparent hover:text-slate-700"
                      }`}
                    >
                      {metric === "Profit" ? "Profit (Projected)" : metric}
                    </button>
                  ))}
                </div>
              </div>

              {/* Graphic container */}
              <div className="flex-1 relative flex items-end justify-center w-full min-h-0 select-none">
                <svg viewBox="0 0 600 240" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                    const y = 30 + ratio * 160;
                    return (
                      <line
                        key={i}
                        x1="50"
                        y1={y}
                        x2="580"
                        y2={y}
                        stroke="rgba(0,0,0,0.03)"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Area fill */}
                  <path
                    d="M 50 170 C 130 110, 220 180, 310 90 C 400 60, 490 120, 580 40 L 580 190 L 50 190 Z"
                    fill="url(#revenueGradient)"
                  />

                  {/* Main line */}
                  <path
                    d="M 50 170 C 130 110, 220 180, 310 90 C 400 60, 490 120, 580 40"
                    fill="none"
                    stroke="#1d6fa4"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Nodes */}
                  {[{x:50, y:170, v:"₹1.2L"}, {x:130, y:110, v:"₹2.4L"}, {x:220, y:180, v:"₹1.8L"}, {x:310, y:90, v:"₹3.5L"}, {x:400, y:60, v:"₹4.2L"}, {x:490, y:120, v:"₹3.1L"}, {x:580, y:40, v:"₹5.6L"}].map((pt, i) => (
                    <g key={i} className="group/node">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#fff"
                        stroke="#1d6fa4"
                        strokeWidth="2.5"
                        className="cursor-pointer hover:r-6 transition-all"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 12}
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-slate-700 opacity-0 group-hover/node:opacity-100 transition-opacity bg-white"
                      >
                        {pt.v}
                      </text>
                    </g>
                  ))}

                  {/* X Axis Labels */}
                  {["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026", "Q2 2026", "Current"].map((lbl, idx) => (
                    <text
                      key={idx}
                      x={50 + idx * 88}
                      y="215"
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-slate-400"
                    >
                      {lbl}
                    </text>
                  ))}

                  {/* Y Axis Labels */}
                  <text x="40" y="35" textAnchor="end" className="text-[9px] font-bold fill-slate-400">Max</text>
                  <text x="40" y="195" textAnchor="end" className="text-[9px] font-bold fill-slate-400">Min</text>
                </svg>
              </div>
            </div>

            {/* Right Donut Chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-[380px]">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <PieChart size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Lead Origin Channels</h3>
              </div>

              <div className="flex-1 flex flex-col justify-between">
                
                {/* Horizontal Segment Bar Stack */}
                <div className="w-full flex h-5 rounded-full overflow-hidden mb-5">
                  {leadSources.map((src) => (
                    <div
                      key={src.name}
                      style={{ width: `${src.pct}%`, backgroundColor: src.color }}
                      title={`${src.name}: ${src.count} (${src.pct}%)`}
                      className="h-full first:rounded-l-full last:rounded-r-full transition-all hover:scale-y-110"
                    />
                  ))}
                </div>

                {/* Breakdown Legends list */}
                <div className="flex-1 overflow-y-auto space-y-2.5 scrollbar-none pr-1">
                  {leadSources.map((src) => (
                    <div key={src.name} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: src.color }} />
                        <span className="font-bold text-slate-700">{src.name}</span>
                      </div>
                      <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                        <span>{src.count}</span>
                        <span className="text-[10px] text-slate-400">({src.pct}%)</span>
                      </span>
                    </div>
                  ))}
                </div>

              </div>
            </div>

          </div>

          {/* ROW 3: MONTHLY LEAD TREND & CONVERSION FUNNEL */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Line Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-[385px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                    <Activity size={16} />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">Monthly Lead Acquisition Trend</h3>
                </div>
                <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                  {(["Week", "Month", "Quarter", "Year"] as const).map((period) => (
                    <button
                      key={period}
                      onClick={() => setActiveLeadTrendPeriod(period)}
                      className={`px-3.5 py-1.5 rounded-md cursor-pointer transition-all border-none ${
                        activeLeadTrendPeriod === period
                          ? "bg-white text-[#1d6fa4] shadow-xs font-bold"
                          : "text-slate-500 bg-transparent hover:text-slate-700"
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              {/* Multiple Lines SVG Chart */}
              <div className="flex-1 relative flex items-end justify-center w-full min-h-0 select-none">
                <svg viewBox="0 0 600 240" className="w-full h-full overflow-visible">
                  
                  {/* Grid lines */}
                  {[0, 0.33, 0.66, 1].map((ratio, i) => {
                    const y = 30 + ratio * 160;
                    return (
                      <line
                        key={i}
                        x1="50"
                        y1={y}
                        x2="580"
                        y2={y}
                        stroke="rgba(0,0,0,0.03)"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Line 1: New Leads (Blue) */}
                  <path
                    d="M 50 180 C 130 140, 220 190, 310 110 C 400 80, 490 140, 580 50"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Line 2: Qualified Leads (Indigo) */}
                  <path
                    d="M 50 190 C 130 160, 220 200, 310 130 C 400 110, 490 160, 580 80"
                    fill="none"
                    stroke="#6366F1"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="3 3"
                  />

                  {/* Line 3: Converted Customers (Emerald) */}
                  <path
                    d="M 50 200 C 130 180, 220 210, 310 160 C 400 140, 490 180, 580 110"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* X Axis Labels */}
                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Current"].map((lbl, idx) => (
                    <text
                      key={idx}
                      x={50 + idx * 88}
                      y="215"
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-slate-400"
                    >
                      {lbl}
                    </text>
                  ))}

                  {/* Legend Overlay inside chart */}
                  <g transform="translate(60, 35)">
                    <rect width="320" height="25" fill="#ffffff" rx="8" className="stroke-slate-100 shadow-2xs" />
                    <circle cx="15" cy="12" r="4.5" fill="#3B82F6" />
                    <text x="25" y="15" className="text-[9.5px] font-bold fill-slate-600">New Leads</text>
                    <circle cx="115" cy="12" r="4.5" fill="#6366F1" />
                    <text x="125" y="15" className="text-[9.5px] font-bold fill-slate-600">Qualified</text>
                    <circle cx="215" cy="12" r="4.5" fill="#10B981" />
                    <text x="225" y="15" className="text-[9.5px] font-bold fill-slate-600">Converted</text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Right Funnel Chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col h-[385px]">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Layers size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Conversion Funnel Stages</h3>
              </div>

              <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto scrollbar-none pr-1">
                {funnelStages.map((stage) => {
                  const barWidth = Math.max(30, stage.pct);
                  return (
                    <div key={stage.name} className="flex flex-col text-[10px] font-semibold">
                      <div className="flex justify-between items-center text-slate-500 mb-1.5">
                        <span className="font-bold text-slate-700">{stage.name}</span>
                        <div className="flex gap-2">
                          <span className="font-extrabold text-slate-900">{stage.count}</span>
                          <span className="text-[9px] text-[#1d6fa4] font-bold">({stage.pct}%)</span>
                          {stage.drop > 0 && <span className="text-rose-500 font-medium">-{stage.drop}% drop</span>}
                        </div>
                      </div>
                      <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-[#1d6fa4] rounded-full"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* ROW 4: CITY PERFORMANCE MATRIX */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <MapPin size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Regional & City Performance Metrics</h3>
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                Top performing regional center: <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{topCityName}</span>
              </div>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-xs text-left border-collapse font-semibold">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setCitySortField("city"); setCitySortAsc(!citySortAsc); }}>City</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setCitySortField("leads"); setCitySortAsc(!citySortAsc); }}>Leads</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setCitySortField("projects"); setCitySortAsc(!citySortAsc); }}>Projects</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setCitySortField("revenue"); setCitySortAsc(!citySortAsc); }}>Revenue</th>
                    <th className="py-3 px-2">Collections</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setCitySortField("conversion"); setCitySortAsc(!citySortAsc); }}>Conversion %</th>
                    <th className="py-3 px-2 text-right">Growth Rate %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {cityPerformance.map((item) => {
                    const isTop = item.city === topCityName;
                    return (
                      <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors ${isTop ? "bg-emerald-50/20" : ""}`}>
                        <td className="py-3 px-2">
                          <span className={`font-bold ${isTop ? "text-emerald-700" : "text-slate-900"}`}>{item.city}</span>
                          {isTop && <span className="ml-1.5 text-[8px] bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase leading-none">Top</span>}
                        </td>
                        <td className="py-3 px-2 text-slate-600">{item.leads}</td>
                        <td className="py-3 px-2 text-slate-600">{item.projects}</td>
                        <td className="py-3 px-2 text-slate-900 font-bold">{formatCurrency(item.revenue)}</td>
                        <td className="py-3 px-2 text-slate-600">{formatCurrency(item.collections)}</td>
                        <td className="py-3 px-2 text-[#1d6fa4] font-bold">{item.conversion}%</td>
                        <td className="py-3 px-2 text-right text-emerald-500 font-bold">+{item.growth}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ROW 5: ENGINEER PERFORMANCE LEADERBOARD */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <User size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Engineer Quality & Delivery Performance</h3>
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                Top Delivery Champion: <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{topEngineerName}</span>
              </div>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-xs text-left border-collapse font-semibold">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-2">Engineer</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setEngineerSortField("projects"); setEngineerSortAsc(!engineerSortAsc); }}>Assigned Projects</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setEngineerSortField("completed"); setEngineerSortAsc(!engineerSortAsc); }}>Completed</th>
                    <th className="py-3 px-2">Active Projects</th>
                    <th className="py-3 px-2 cursor-pointer hover:text-slate-700" onClick={() => { setEngineerSortField("rate"); setEngineerSortAsc(!engineerSortAsc); }}>Completion Rate</th>
                    <th className="py-3 px-2 text-right cursor-pointer hover:text-slate-700" onClick={() => { setEngineerSortField("time"); setEngineerSortAsc(!engineerSortAsc); }}>Avg. Completion Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {engineerPerformance.map((eng) => {
                    const isTop = eng.name === topEngineerName;
                    return (
                      <tr key={eng.id} className={`hover:bg-slate-50/50 transition-colors ${isTop ? "bg-blue-50/20" : ""}`}>
                        <td className="py-3 px-2">
                          <span className={`font-bold ${isTop ? "text-[#1d6fa4]" : "text-slate-900"}`}>{eng.name}</span>
                          {isTop && <span className="ml-1.5 text-[8px] bg-blue-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase leading-none">Champion</span>}
                        </td>
                        <td className="py-3 px-2 text-slate-600">{eng.projects}</td>
                        <td className="py-3 px-2 text-slate-600">{eng.completed}</td>
                        <td className="py-3 px-2 text-slate-600">{eng.active}</td>
                        <td className="py-3 px-2 text-[#1d6fa4] font-bold">{eng.rate}%</td>
                        <td className="py-3 px-2 text-right text-slate-700 font-bold">{eng.time} days</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ROW 6: PROJECT STATUS DISTRIBUTION */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <FolderKanban size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Project Operations Distribution</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              {/* Stat 1: Active */}
              <div className="bg-slate-50/60 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Active Projects</span>
                  <span className="text-2xl font-extrabold text-slate-800">18</span>
                </div>
                <span className="h-2 w-12 bg-amber-400 rounded-full shrink-0" />
              </div>

              {/* Stat 2: Completed */}
              <div className="bg-slate-50/60 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Completed Projects</span>
                  <span className="text-2xl font-extrabold text-slate-800">32</span>
                </div>
                <span className="h-2 w-12 bg-emerald-400 rounded-full shrink-0" />
              </div>

              {/* Stat 3: Delayed */}
              <div className="bg-slate-50/60 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Delayed Projects</span>
                  <span className="text-2xl font-extrabold text-slate-800">3</span>
                </div>
                <span className="h-2 w-12 bg-rose-400 rounded-full shrink-0" />
              </div>

              {/* Stat 4: Cancelled */}
              <div className="bg-slate-50/60 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Cancelled Projects</span>
                  <span className="text-2xl font-extrabold text-slate-800">1</span>
                </div>
                <span className="h-2 w-12 bg-slate-400 rounded-full shrink-0" />
              </div>

            </div>
          </div>

          {/* ROW 7: PAYMENT ANALYTICS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Landmark size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Collections & Receivables Analytics</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-500 font-bold">Total Collected</span>
                  <span className="font-extrabold text-emerald-600">{formatCurrency(metrics.totalRevenue)}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-500 font-bold">Outstanding Amount</span>
                  <span className="font-extrabold text-[#1d6fa4]">{formatCurrency(metrics.pendingCollections)}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-500 font-bold">Monthly Collections</span>
                  <span className="font-extrabold text-purple-600">₹8.5 Lakhs</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold">Overdue Payments</span>
                  <span className="font-extrabold text-rose-500">₹2.1 Lakhs</span>
                </div>
              </div>

              {/* Monthly Collections Trend Sparklines */}
              <div className="lg:col-span-2 flex items-end justify-center select-none min-h-[140px] pt-4">
                <svg viewBox="0 0 500 120" className="w-full h-full overflow-visible">
                  {[0.1, 0.5, 0.9].map((ratio, i) => (
                    <line key={i} x1="50" y1={10 + ratio * 90} x2="480" y2={10 + ratio * 90} stroke="rgba(0,0,0,0.03)" strokeDasharray="3 3" />
                  ))}
                  {/* Svg bar segments representing collection trends */}
                  {[{x:60, h:45, m:"Jan"}, {x:120, h:65, m:"Feb"}, {x:180, h:50, m:"Mar"}, {x:240, h:85, m:"Apr"}, {x:300, h:95, m:"May"}, {x:360, h:110, m:"Jun"}, {x:420, h:100, m:"Current"}].map((bar, i) => (
                    <g key={i}>
                      <rect x={bar.x} y={110 - bar.h} width="24" height={bar.h} fill="#10B981" opacity="0.8" rx="2" className="hover:opacity-100 cursor-pointer" />
                      <text x={bar.x + 12} y="118" textAnchor="middle" className="text-[8.5px] font-bold fill-slate-400">{bar.m}</text>
                    </g>
                  ))}
                </svg>
              </div>

            </div>
          </div>

          {/* ROW 8: INVENTORY ANALYTICS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Settings size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Inventory Supply Chain Insights</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left horizontal inventory distribution */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Fast Moving Solar Materials</h4>
                {[{name:"Solar Panels 540Wp Mono", stock:78, color:"bg-blue-500"}, {name:"Hybrid Inverter 10kW", stock:56, color:"bg-indigo-500"}, {name:"Panel Mounting Rails (Alum)", stock:92, color:"bg-emerald-500"}, {name:"DC Cable 4 sq.mm", stock:45, color:"bg-amber-500"}].map((mat) => (
                  <div key={mat.name} className="text-xs font-semibold">
                    <div className="flex justify-between items-center mb-1 text-slate-600">
                      <span>{mat.name}</span>
                      <span className="font-bold text-slate-900">{mat.stock}% in-stock</span>
                    </div>
                    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${mat.color} rounded-full`} style={{ width: `${mat.stock}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Right inventory cards */}
              <div className="grid grid-cols-2 gap-4">
                
                <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex flex-col justify-between h-24">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Low Stock Materials</span>
                  <span className="text-2xl font-extrabold text-rose-500">4 items</span>
                  <span className="text-[8px] text-slate-400 font-semibold">Requires immediate reorder</span>
                </div>

                <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex flex-col justify-between h-24">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Inventory Valuation</span>
                  <span className="text-xl font-extrabold text-slate-800">₹24.8 Lakhs</span>
                  <span className="text-[8px] text-slate-400 font-semibold">Total asset value</span>
                </div>

              </div>

            </div>
          </div>

          {/* ROW 9: BUSINESS INSIGHTS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <Info size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Executive Workspace Insights</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Insight 1 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                  <TrendingUp size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Top Regional Growth</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-1">{topCityName} Center</span>
                  <p className="text-[10px] text-slate-400 font-medium mt-1 leading-snug">Chennai remains the primary growth driver with most installations this month.</p>
                </div>
              </div>

              {/* Insight 2 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                  <Activity size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Highest Lead Source</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-1">Instagram Business</span>
                  <p className="text-[10px] text-slate-400 font-medium mt-1 leading-snug">Social channels constitute 47% of inbound solar project registration inquiries.</p>
                </div>
              </div>

              {/* Insight 3 */}
              <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                  <Clock size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project Lifecycle Avg</span>
                  <span className="text-sm font-extrabold text-slate-900 mt-1">16.4 Days</span>
                  <p className="text-[10px] text-slate-400 font-medium mt-1 leading-snug">Average project delivery time has improved by 2 days compared to last quarter.</p>
                </div>
              </div>

            </div>
          </div>

          {/* ROW 10: BUSINESS GROWTH */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-[#1d6fa4]/10 text-[#1d6fa4] rounded-lg">
                  <BarChart3 size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Enterprise Growth Metrics</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Month vs Month */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Month vs Month</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">+14.2%</span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
              </div>

              {/* Quarter vs Quarter */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Quarter vs Quarter</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">+28.5%</span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Accelerated</span>
              </div>

              {/* Year vs Year */}
              <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Year vs Year</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1">+36.4%</span>
                </div>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Exceptional</span>
              </div>

            </div>
          </div>

        </div>

        {/* WORKSPACE SIDEBAR ALERTS PANEL (SPAN 1) */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                <span className="p-1 bg-rose-50 text-rose-500 rounded-lg">
                  <Bell size={16} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Executive Workspace Alerts</h3>
              </div>

              <div className="space-y-4">
                
                {/* Alert 1 */}
                <div className="p-3 bg-rose-50/40 border border-rose-100/50 rounded-xl flex items-start gap-2.5">
                  <AlertCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex flex-col text-[11px] font-semibold text-slate-700">
                    <span className="font-extrabold text-slate-900">Collections Overdue Alert</span>
                    <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">₹2.1 Lakhs payments remain overdue past the 14-day threshold limit.</p>
                  </div>
                </div>

                {/* Alert 2 */}
                <div className="p-3 bg-amber-50/40 border border-amber-100/50 rounded-xl flex items-start gap-2.5">
                  <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                  <div className="flex flex-col text-[11px] font-semibold text-slate-700">
                    <span className="font-extrabold text-slate-900">Low Stock Warning</span>
                    <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">Inverter and panel stocks have dropped below safe inventory thresholds.</p>
                  </div>
                </div>

                {/* Alert 3 */}
                <div className="p-3 bg-blue-50/40 border border-blue-100/50 rounded-xl flex items-start gap-2.5">
                  <AlertCircle size={14} className="text-blue-500 shrink-0 mt-0.5" />
                  <div className="flex flex-col text-[11px] font-semibold text-slate-700">
                    <span className="font-extrabold text-slate-900">Delayed Solar Projects</span>
                    <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">3 solar installations in Madurai are delayed due to resource constraints.</p>
                  </div>
                </div>

                {/* Alert 4 */}
                <div className="p-3 bg-purple-50/40 border border-purple-100/50 rounded-xl flex items-start gap-2.5">
                  <AlertCircle size={14} className="text-purple-500 shrink-0 mt-0.5" />
                  <div className="flex flex-col text-[11px] font-semibold text-slate-700">
                    <span className="font-extrabold text-slate-900">Low Conversion Warning</span>
                    <p className="text-[10px] text-slate-500 font-medium mt-1 leading-snug">Conversion rate from Site Visit Scheduled to Completed dropped by 2%.</p>
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-bold flex items-center justify-between">
              <span>Fuji Solar intelligence</span>
              <span>v1.2</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
