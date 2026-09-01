/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import SuperAdminDashboard from "./(components)/SuperAdminDashboard";
import CityAdminDashboard from "./(components)/CityAdminDashboard";
import SiteEngineerDashboard from "./(components)/SiteEngineerDashboard";
import SiteAssessorDashboard from "./(components)/SiteAssessorDashboard";

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER" | "SITE_ASSESSOR";
}

type DateRange = "Today" | "Week" | "Month" | "Quarter" | "Year" | "Custom";

export default function DashboardPage() {
  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getThirtyDaysAgoString = () => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return getLocalDateString(d);
  };

  const getTodayString = () => {
    return getLocalDateString(new Date());
  };

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<DateRange>("Month");

  // Real filter dates (used in API call)
  const [startDate, setStartDate] = useState<string>(getThirtyDaysAgoString());
  const [endDate, setEndDate] = useState<string>(getTodayString());

  // Temporary input dates (user typed, not yet applied)
  const [tempStartDate, setTempStartDate] = useState<string>(getThirtyDaysAgoString());
  const [tempEndDate, setTempEndDate] = useState<string>(getTodayString());

  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async (range: DateRange, sDate?: string, eDate?: string) => {
    try {
      setIsLoading(true);
      const profileRes = await axios.get<ProfileUser>("/api/profile");
      const userProfile = profileRes.data;
      setProfile(userProfile);

      let url = `/api/dashboard?range=${range}`;
      if (range === "Custom" && sDate && eDate) {
        url += `&startDate=${sDate}&endDate=${eDate}`;
      }
      const res = await axios.get(url);
      setDashboardData(res.data);
    } catch (err) {
      console.error("Error fetching dashboard data", err);
      toast.error("Failed to load dashboard metrics");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (dateRange === "Custom") {
      if (startDate && endDate) {
        fetchDashboardData(dateRange, startDate, endDate);
      }
    } else {
      fetchDashboardData(dateRange);
    }
  }, [dateRange, startDate, endDate]);

  const handleApplyFilter = () => {
    setStartDate(tempStartDate);
    setEndDate(tempEndDate);
  };

  const handleResetFilter = () => {
    setDateRange("Month");
    setTempStartDate(getThirtyDaysAgoString());
    setTempEndDate(getTodayString());
    setStartDate(getThirtyDaysAgoString());
    setEndDate(getTodayString());
  };

  if (isLoading && !dashboardData) {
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

  if (profile?.role === "SUPER_ADMIN" || profile?.role === "MANAGER") {
    return (
      <SuperAdminDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        tempStartDate={tempStartDate}
        tempEndDate={tempEndDate}
        setTempStartDate={setTempStartDate}
        setTempEndDate={setTempEndDate}
        onApplyFilter={handleApplyFilter}
        onResetFilter={handleResetFilter}
        onRefresh={() => fetchDashboardData(dateRange, startDate, endDate)}
        isFetching={isLoading}
      />
    );
  }

  if (profile?.role === "CITY_ADMIN") {
    return (
      <CityAdminDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        tempStartDate={tempStartDate}
        tempEndDate={tempEndDate}
        setTempStartDate={setTempStartDate}
        setTempEndDate={setTempEndDate}
        onApplyFilter={handleApplyFilter}
        onResetFilter={handleResetFilter}
        onRefresh={() => fetchDashboardData(dateRange, startDate, endDate)}
        isFetching={isLoading}
      />
    );
  }

  if (profile?.role === "SITE_ENGINEER") {
    return (
      <SiteEngineerDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        tempStartDate={tempStartDate}
        tempEndDate={tempEndDate}
        setTempStartDate={setTempStartDate}
        setTempEndDate={setTempEndDate}
        onApplyFilter={handleApplyFilter}
        onResetFilter={handleResetFilter}
        onRefresh={() => fetchDashboardData(dateRange, startDate, endDate)}
        isFetching={isLoading}
      />
    );
  }

  if (profile?.role === "SITE_ASSESSOR") {
    return (
      <SiteAssessorDashboard
        data={dashboardData}
        dateRange={dateRange}
        setDateRange={setDateRange}
        tempStartDate={tempStartDate}
        tempEndDate={tempEndDate}
        setTempStartDate={setTempStartDate}
        setTempEndDate={setTempEndDate}
        onApplyFilter={handleApplyFilter}
        onResetFilter={handleResetFilter}
        onRefresh={() => fetchDashboardData(dateRange, startDate, endDate)}
        isFetching={isLoading}
      />
    );
  }

  return null;
}
