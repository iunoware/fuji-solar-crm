/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import SuperAdminDashboard from "./(components)/SuperAdminDashboard";
import CityAdminDashboard from "./(components)/CityAdminDashboard";
import SiteEngineerDashboard from "./(components)/SiteEngineerDashboard";

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
}

type DateRange = "Today" | "Week" | "Month" | "Quarter" | "Year" | "Custom";

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<DateRange>("Month");
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async (range: DateRange) => {
    try {
      setIsLoading(true);
      const profileRes = await axios.get<ProfileUser>("/api/profile");
      const userProfile = profileRes.data;
      setProfile(userProfile);

      const res = await axios.get(`/api/dashboard?range=${range}`);
      setDashboardData(res.data);
    } catch (err) {
      console.error("Error fetching dashboard data", err);
      toast.error("Failed to load dashboard metrics");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(dateRange);
  }, [dateRange]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1d6fa4]" />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#f8fafc]">
        <p className="text-slate-500 font-medium">Failed to load dashboard payload.</p>
      </div>
    );
  }

  if (profile?.role === "SUPER_ADMIN") {
    return (
      <SuperAdminDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onRefresh={() => fetchDashboardData(dateRange)}
      />
    );
  }

  if (profile?.role === "CITY_ADMIN") {
    return (
      <CityAdminDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onRefresh={() => fetchDashboardData(dateRange)}
      />
    );
  }

  if (profile?.role === "SITE_ENGINEER") {
    return (
      <SiteEngineerDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onRefresh={() => fetchDashboardData(dateRange)}
      />
    );
  }

  return null;
}
