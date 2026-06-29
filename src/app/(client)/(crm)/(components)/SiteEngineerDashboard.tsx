"use client";

import React from "react";
import Link from "next/link";
import { Activity } from "lucide-react";

interface SiteEngineerDashboardProps {
  profile: any;
}

export default function SiteEngineerDashboard({ profile }: SiteEngineerDashboardProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center select-none bg-gray-50">
      <div className="w-16 h-16 bg-[#1d6fa4]/10 rounded-full flex items-center justify-center text-[#1d6fa4] mb-4">
        <Activity size={32} />
      </div>
      <h2 className="text-xl font-bold text-gray-900">Admin Command Center</h2>
      <p className="text-gray-500 max-w-md mt-2 text-sm leading-relaxed">
        The Management Dashboard is restricted to Admin roles. Please navigate to the Projects tab to view your assigned projects and site tasks.
      </p>
      <Link
        href="/projects"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-5 py-2.5 text-sm font-semibold transition-all shadow-xs border-none cursor-pointer"
      >
        View Assigned Projects
      </Link>
    </div>
  );
}
