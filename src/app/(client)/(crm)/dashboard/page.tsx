"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import SuperAdminDashboard from "../(components)/SuperAdminDashboard";
import CityAdminDashboard from "../(components)/CityAdminDashboard";
import SiteEngineerDashboard from "../(components)/SiteEngineerDashboard";

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [paymentsData, setPaymentsData] = useState<{
    invoices: any[];
    channelPartners: any[];
    payments: any[];
  }>({ invoices: [], channelPartners: [], payments: [] });
  const [cities, setCities] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const profileRes = await axios.get<ProfileUser>("/api/profile");
      const userProfile = profileRes.data;
      setProfile(userProfile);

      if (userProfile.role === "SITE_ENGINEER") {
        setIsLoading(false);
        return;
      }

      const [leadsRes, projectsRes, paymentsRes, citiesRes] = await Promise.all([
        axios.get("/api/leads").catch(() => ({ data: [] })),
        axios.get("/api/projects").catch(() => ({ data: { projects: [], engineers: [] } })),
        axios.get("/api/payments").catch(() => ({ data: { invoices: [], channelPartners: [], payments: [] } })),
        axios.get("/api/cities").catch(() => ({ data: [] })),
      ]);

      setLeads(leadsRes.data || []);
      setProjects(projectsRes.data.projects || []);
      setUsers(projectsRes.data.engineers || []);
      setPaymentsData(paymentsRes.data || { invoices: [], channelPartners: [], payments: [] });
      setCities(citiesRes.data || []);
    } catch (err) {
      console.error("Error fetching dashboard data", err);
      toast.error("Failed to load dashboard metrics");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#f8fafc]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1d6fa4]" />
      </div>
    );
  }

  if (profile?.role === "SUPER_ADMIN") {
    return (
      <SuperAdminDashboard
        profile={profile}
        leads={leads}
        projects={projects}
        paymentsData={paymentsData}
        cities={cities}
        users={users}
      />
    );
  }

  if (profile?.role === "CITY_ADMIN") {
    return (
      <CityAdminDashboard />
    );
  }

  if (profile?.role === "SITE_ENGINEER") {
    return (
      <SiteEngineerDashboard profile={profile} />
    );
  }

  return null;
}
