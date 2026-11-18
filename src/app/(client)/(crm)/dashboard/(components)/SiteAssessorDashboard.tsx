/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ClipboardList,
  Phone,
} from "lucide-react";
import Link from "next/link";

interface SiteAssessorDashboardProps {
  data: any;
  dateRange: string;
  setDateRange: (range: any) => void;
  tempStartDate: string;
  tempEndDate: string;
  setTempStartDate: (date: string) => void;
  setTempEndDate: (date: string) => void;
  onApplyFilter: () => void;
  onResetFilter: () => void;
  onRefresh: () => void;
  isFetching?: boolean;
}

export default function SiteAssessorDashboard({
  data,
  onRefresh,
  isFetching = false,
}: SiteAssessorDashboardProps) {
  const {
    profile = {},
    kpis = {
      pendingSiteVisits: 0,
      completedThisMonth: 0,
      projectsAssignedToday: 0,
    },
    assignedVisits = [],
  } = data;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-gray-800 p-6 pb-24 select-none animate-in fade-in duration-200">
      {/* HEADER */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1d6fa4] bg-[#e0f2fe] px-2.5 py-1 rounded-full">
            Site Assessor Portal
          </span>
          <h1 className="text-xl font-black text-slate-900 tracking-tight mt-2.5">
            Welcome back, {profile.name || "Assessor"}
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Track and log your technical site assessment visits and parameters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer bg-white"
          >
            Refresh Data
          </button>
        </div>
      </header>

      {/* KPI GRID */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* PENDING SITE VISITS */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Pending Site Visits
            </span>
            <span className="text-3xl font-black text-slate-900 mt-2">
              {kpis.pendingSiteVisits}
            </span>
            <span className="text-[10px] text-amber-600 font-semibold mt-1 bg-amber-50 px-2 py-0.5 rounded-full w-max">
              Scheduled & Awaiting Visit
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>

        {/* COMPLETED THIS MONTH */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Completed This Month
            </span>
            <span className="text-3xl font-black text-slate-900 mt-2">
              {kpis.completedThisMonth}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold mt-1 bg-emerald-50 px-2 py-0.5 rounded-full w-max">
              Checklists Submitted
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
        </div>

        {/* ASSIGNED TODAY */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Assigned Today
            </span>
            <span className="text-3xl font-black text-slate-900 mt-2">
              {kpis.projectsAssignedToday}
            </span>
            <span className="text-[10px] text-[#1d6fa4] font-semibold mt-1 bg-sky-50 px-2 py-0.5 rounded-full w-max">
              New Leads Assigned
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#1d6fa4] flex items-center justify-center">
            <Calendar size={24} />
          </div>
        </div>
      </section>

      {/* DETAILED WORKLIST */}
      <section className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
        <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
          <ClipboardList size={18} className="text-[#1d6fa4]" />
          Your Scheduled Assessments ({assignedVisits.length})
        </h2>

        {assignedVisits.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <ClipboardList size={36} className="text-slate-300 mb-3" />
            <p className="text-xs font-bold text-slate-400">
              No pending site visits currently assigned.
            </p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
              Any scheduled site visits assigned by admins or sales reps will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-150 border-collapse text-left text-xs font-medium text-slate-600">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="px-4 py-3">Customer Details</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">System Size</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3">Salesperson</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignedVisits.map((visit: any) => (
                  <tr key={visit.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-900 text-sm">{visit.customerName}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Phone size={12} /> {visit.phone}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">{visit.city}</p>
                      {visit.address && (
                        <p className="text-[11px] text-slate-400 mt-0.5 max-w-50 truncate">{visit.address}</p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="bg-[#e0f2fe] text-[#0369a1] px-2 py-0.5 rounded text-[10px] font-bold">
                        {visit.systemCapacity ? `${visit.systemCapacity} kW` : "Not defined"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-500 font-bold">
                      {formatDate(visit.assignedDate)}
                    </td>
                    <td className="px-4 py-4 text-slate-500 font-bold">
                      {visit.salesRep}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        href={`/my-projects?customerId=${visit.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        Start Assessment
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
