/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  FileText,
  CheckCircle2,
  Clock,
  Search,
  X,
  Plus,
  Edit3,
  Check,
  MapPin,
  ChevronRight,
  User,
  Trash2,
  FolderOpen,
  AlertCircle,
  Bookmark,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

interface DocumentRequirement {
  id: string;
  documentId: string;
  documentName: string;
  customDocumentName: string | null;
  documentValue: string;
  isCompleted: boolean;
  isRequired: boolean;
  remarks: string | null;
}

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  city: {
    id: string;
    name: string;
  };
  project: {
    id: string;
    projectCode: string;
  } | null;
  requiredDocuments: number;
  completedDocuments: number;
  completionPercentage: number;
  status: "Complete" | "Pending" | "Not Started";
  lastUpdated: string;
}

interface CityItem {
  id: string;
  name: string;
}

interface DocumentMasterItem {
  id: string;
  name: string;
  isRequired: boolean;
}

export default function CustomerDocumentsPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [kpiMetrics, setKpiMetrics] = useState({
    totalInDocs: 0,
    completeCount: 0,
    pendingCount: 0,
    totalAssignedDocs: 0,
  });

  const [cities, setCities] = useState<CityItem[]>([]);
  const [masterDocs, setMasterDocs] = useState<DocumentMasterItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<
    "All" | "Complete" | "Pending" | "Not Started"
  >("All");
  const [selectedCity, setSelectedCity] = useState("All");

  // Drawer (Manage Documents) State
  const [selectedCustomer, setSelectedCustomer] = useState<{
    customer: {
      id: string;
      name: string;
      phone: string;
      city: { id: string; name: string };
    };
    project: { id: string; projectCode: string } | null;
    assignedDocuments: DocumentRequirement[];
  } | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Document Editing State (Inside Drawer)
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const editInputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Assignment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSelectedDocs, setModalSelectedDocs] = useState<Record<string, boolean>>({});
  const [modalCustomDocs, setModalCustomDocs] = useState<string[]>([]);
  const [newCustomDocName, setNewCustomDocName] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);

  // Fetch Cities and Document Master options on mount
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [citiesRes, masterRes] = await Promise.all([
          fetch("/api/cities").then((res) => (res.ok ? res.json() : [])),
          fetch("/api/documents/master").then((res) => (res.ok ? res.json() : [])),
        ]);
        setCities(citiesRes);
        setMasterDocs(masterRes);
      } catch (error) {
        console.error(
          "Failed to load initial cities and master document criteria:",
          error,
        );
        toast.error("Failed to load helper metadata");
      }
    }
    void fetchInitialData();
  }, []);

  // Fetch Customer list & KPI metrics (server-side query driven)
  const fetchCustomersList = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.set("search", searchQuery.trim());
      if (selectedStatus !== "All") queryParams.set("status", selectedStatus);
      if (selectedCity !== "All") queryParams.set("city", selectedCity);

      const res = await fetch(`/api/documents/customers?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCustomers(data.customers || []);
        setKpiMetrics(
          data.kpis || {
            totalInDocs: 0,
            completeCount: 0,
            pendingCount: 0,
            totalAssignedDocs: 0,
          },
        );
      } else {
        toast.error("Failed to fetch customer documentation checklists");
      }
    } catch (error) {
      console.error("fetchCustomersList error:", error);
      toast.error("Network error while connecting to server");
    } finally {
      setIsLoading(false);
    }
  };

  // Snappy search debounce to limit API calls on typing
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      void fetchCustomersList();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, selectedStatus, selectedCity]);

  // Autofocus input when inline edit triggers
  useEffect(() => {
    if (editingDocId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingDocId]);

  // Open Drawer and fetch requirements from the DB
  const handleOpenDrawer = async (customer: CustomerItem) => {
    setIsDrawerOpen(true);
    setDrawerLoading(true);
    setSelectedCustomer(null);
    setEditingDocId(null);

    try {
      const res = await fetch(`/api/documents/customer/${customer.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer(data);
      } else {
        toast.error("Failed to load checklist details for customer");
        setIsDrawerOpen(false);
      }
    } catch (error) {
      console.error("handleOpenDrawer error:", error);
      toast.error("Failed to connect to server");
      setIsDrawerOpen(false);
    } finally {
      setDrawerLoading(false);
    }
  };

  // Open Assignment Modal and initialize based on current assigned list
  const handleOpenAssignmentModal = () => {
    if (!selectedCustomer) return;

    const initialChecked: Record<string, boolean> = {};
    // Check standard predefined items
    const predefinedNames = masterDocs
      .filter((d) => d.name !== "Others")
      .map((d) => d.name);

    masterDocs.forEach((d) => {
      if (d.name !== "Others") {
        initialChecked[d.id] = selectedCustomer.assignedDocuments.some(
          (ad) => ad.documentId === d.id,
        );
      }
    });

    // Check if customer has any custom documents
    const othersDocMaster = masterDocs.find((d) => d.name === "Others");
    const existingCustomNames = selectedCustomer.assignedDocuments
      .filter((ad) => ad.documentId === othersDocMaster?.id)
      .map((ad) => ad.remarks || ad.documentName)
      .filter((name): name is string => !!name);

    setModalSelectedDocs({
      ...initialChecked,
      Others: existingCustomNames.length > 0,
    });
    setModalCustomDocs(existingCustomNames);
    setNewCustomDocName("");
    setIsModalOpen(true);
  };

  // Add custom doc requirement in Modal
  const handleAddCustomDoc = () => {
    const trimmed = newCustomDocName.trim();
    if (!trimmed) {
      toast.error("Please enter a custom document name");
      return;
    }

    const isPredefined = masterDocs.some(
      (d) => d.name.toLowerCase() === trimmed.toLowerCase() && d.name !== "Others",
    );
    if (isPredefined) {
      toast.error("This is already a predefined document requirement");
      return;
    }

    if (modalCustomDocs.some((name) => name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("This custom document requirement has already been added");
      return;
    }

    setModalCustomDocs((prev) => [...prev, trimmed]);
    setNewCustomDocName("");
  };

  // Remove custom doc requirement in Modal
  const handleRemoveCustomDoc = (nameToRemove: string) => {
    setModalCustomDocs((prev) => prev.filter((name) => name !== nameToRemove));
  };

  // Save document assignments to postgres
  const handleSaveAssignments = async () => {
    if (!selectedCustomer) return;

    setSaveLoading(true);
    try {
      // Collect checked predefined document IDs
      const assignedDocIds: string[] = [];
      masterDocs.forEach((d) => {
        if (d.name !== "Others" && modalSelectedDocs[d.id]) {
          assignedDocIds.push(d.id);
        }
      });

      const payload = {
        customerId: selectedCustomer.customer.id,
        documents: assignedDocIds,
        customDocuments: modalSelectedDocs["Others"] ? modalCustomDocs : [],
      };

      const res = await fetch("/api/documents/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const updatedChecklist = await res.json();
        setSelectedCustomer(updatedChecklist);
        setIsModalOpen(false);
        toast.success("Document requirements updated successfully!");
        void fetchCustomersList(); // Refresh parent table and KPI metrics
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update assignments");
      }
    } catch (error) {
      console.error("handleSaveAssignments error:", error);
      toast.error("Connection error saving requirements");
    } finally {
      setSaveLoading(false);
    }
  };

  // Inline edit state
  const handleStartEdit = (docId: string, val: string) => {
    setEditingDocId(docId);
    setEditingValue(val);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingDocId(null);
    setEditingValue("");
  };

  // Save inline value to DB
  const handleSaveDocValue = async (docId: string) => {
    if (!selectedCustomer) return;

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentValue: editingValue }),
      });

      if (res.ok) {
        const updatedChecklist = await res.json();
        setSelectedCustomer(updatedChecklist);
        setEditingDocId(null);
        setEditingValue("");
        toast.success("Document value saved!");
        void fetchCustomersList(); // Refresh parent table and KPI metrics
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to save document value");
      }
    } catch (error) {
      console.error("handleSaveDocValue error:", error);
      toast.error("Network error while saving");
    }
  };

  // Active drawer stats
  const activeProgress = useMemo(() => {
    if (!selectedCustomer || selectedCustomer.assignedDocuments.length === 0) {
      return { total: 0, completed: 0, pending: 0, percent: 0, status: "Not Started" };
    }
    const docs = selectedCustomer.assignedDocuments;
    const total = docs.length;
    const completed = docs.filter((d) => d.isCompleted).length;
    const percent = Math.round((completed / total) * 100);
    const status = completed === total ? "Complete" : "Pending";

    return {
      total,
      completed,
      pending: total - completed,
      percent,
      status,
    };
  }, [selectedCustomer]);

  // Loading skeleton rendering
  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen select-none animate-pulse">
        {/* Header Skeleton */}
        <header className="bg-white border-b border-gray-200/80 px-8 py-6 shrink-0 flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-6 w-48 bg-gray-200 rounded-md" />
            <div className="h-3 w-72 bg-gray-150 rounded-md" />
          </div>
          <div className="h-9 w-32 bg-gray-200 rounded-xl" />
        </header>

        {/* Cards Skeleton */}
        <main className="flex-1 p-6 lg:p-8 space-y-7 max-w-400 w-full mx-auto pb-20">
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 h-28 shadow-xs border-none"
              />
            ))}
          </section>

          {/* Filters Skeleton */}
          <div className="bg-white rounded-2xl p-5 h-16 shadow-xs border-none" />

          {/* Table Skeleton */}
          <div className="bg-white rounded-2xl p-6 h-96 shadow-xs border-none space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded w-full" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen select-none animate-in fade-in duration-300">
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-gray-200/80 px-8 py-5.5 shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-linear-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10 shadow-xs">
            <FileText size={20} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Documents Tracker
            </h1>
            <p className="text-xs text-gray-500 mt-1 max-w-2xl">
              Track customer documentation checklist values for installers, approvals, and
              connection registrations.
            </p>
          </div>
        </div>

        {/* Small aesthetic badge */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#1d6fa4]/5 text-[#1d6fa4] px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#1d6fa4]/10">
          <Bookmark size={12} />
          <span>Stage: Invoice Generated Only</span>
        </div>
      </header>

      {/* MAIN BODY CONTAINER */}
      <main className="flex-1 p-6 lg:p-8 space-y-7 overflow-y-auto max-w-400 w-full mx-auto pb-20">
        {/* KPI CARDS SECTION */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Customers in Documents */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border-none transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Customers In Documents
              </span>
              <span className="p-2 rounded-xl bg-gray-50 text-gray-500">
                <User size={16} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-gray-900 block leading-none">
                {kpiMetrics.totalInDocs}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Active Solar connection pipelines
              </span>
            </div>
          </div>

          {/* Documentation Complete */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border-none transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Documentation Complete
              </span>
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={16} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-emerald-600 block leading-none">
                {kpiMetrics.completeCount}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                All fields verified & approved
              </span>
            </div>
          </div>

          {/* Documentation Pending */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border-none transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Documentation Pending
              </span>
              <span className="p-2 rounded-xl bg-blue-50 text-[#1d6fa4]">
                <Clock size={16} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-[#1d6fa4] block leading-none">
                {kpiMetrics.pendingCount}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Awaiting checklist inputs
              </span>
            </div>
          </div>

          {/* Total Required Documents */}
          <div className="group flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs border-none transition-all duration-350 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Total Required Docs
              </span>
              <span className="p-2 rounded-xl bg-violet-50 text-violet-600">
                <FileText size={16} />
              </span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-violet-600 block leading-none">
                {kpiMetrics.totalAssignedDocs}
              </span>
              <span className="text-[10px] text-gray-500 font-medium block mt-2">
                Active text requirements tracked
              </span>
            </div>
          </div>
        </section>

        {/* SEARCH & FILTERS PANEL */}
        <section className="bg-white rounded-2xl p-5 shadow-xs border-none flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
            {/* Search customer input */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by customer name, mobile number, project code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f8fafc] border border-gray-200/80 rounded-xl px-4 py-2.5 pl-10 text-xs font-semibold text-gray-750 transition-all focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4] focus:bg-white"
              />
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-450"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 border-none bg-transparent cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Quick Status Filters Tabs */}
            <div className="flex items-center gap-1 bg-gray-100/70 rounded-xl p-1 text-[11px] font-bold self-start lg:self-auto">
              {(["All", "Complete", "Pending", "Not Started"] as const).map((tab) => {
                const isActive = selectedStatus === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setSelectedStatus(tab)}
                    className={`px-4 py-2 rounded-lg transition-all border-none cursor-pointer ${
                      isActive
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-200/40"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary select filters row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 border-t border-gray-100 pt-4">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Documentation Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="bg-white border border-gray-200/60 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Complete">Complete</option>
                <option value="Pending">Pending</option>
                <option value="Not Started">Not Started</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-white border border-gray-200/60 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-750 focus:outline-none focus:border-[#1d6fa4] cursor-pointer shadow-xs"
              >
                <option value="All">All Cities</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col sm:col-span-2 md:col-span-1 justify-end">
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedStatus("All");
                  setSelectedCity("All");
                  toast.success("Filters reset!");
                }}
                className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-gray-600 text-xs font-bold py-2 px-4 rounded-xl transition-all shadow-xs cursor-pointer border-solid"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </section>

        {/* CUSTOMERS TABLE SECTION */}
        <section className="bg-white rounded-2xl shadow-xs border-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold">
              <thead className="bg-gray-50 text-[10px] text-gray-455 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Project ID</th>
                  <th className="px-6 py-4">City</th>
                  <th className="px-6 py-4 text-center">Required Docs</th>
                  <th className="px-6 py-4 text-center">Completed Docs</th>
                  <th className="px-6 py-4">Documentation Status</th>
                  <th className="px-6 py-4">Last Updated</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
                {customers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-16 text-center text-gray-450 font-medium"
                    >
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <FolderOpen size={32} className="text-gray-300 animate-pulse" />
                        <span>No customer documentation records match the filters.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  customers.map((cust) => {
                    const lastUpdatedDate = new Date(cust.lastUpdated);
                    const formattedDate = lastUpdatedDate.toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });

                    return (
                      <tr
                        key={cust.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4.5 align-middle font-bold text-gray-905">
                          {cust.name}
                        </td>
                        <td className="px-6 py-4.5 align-middle font-bold text-[#1d6fa4]">
                          {cust.project?.projectCode || "—"}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-gray-500">
                          {cust.city.name}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-center font-semibold text-gray-800">
                          {cust.requiredDocuments}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-center font-bold text-gray-900">
                          {cust.completedDocuments}
                        </td>
                        <td className="px-6 py-4.5 align-middle">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold border border-solid ${
                              cust.status === "Complete"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/50"
                                : cust.status === "Pending"
                                  ? "bg-blue-50/70 text-blue-700 border-blue-200/30"
                                  : "bg-slate-50 text-slate-500 border-slate-200/50"
                            }`}
                          >
                            {cust.status}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 align-middle text-gray-400 text-[11px] font-medium">
                          {formattedDate}
                        </td>
                        <td className="px-6 py-4.5 align-middle text-right">
                          <button
                            onClick={() => void handleOpenDrawer(cust)}
                            className="bg-[#1d6fa4] hover:bg-[#15537c] active:scale-95 text-white font-bold px-4 py-2 rounded-xl text-[10.5px] border-none transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>Manage Documents</span>
                            <ChevronRight size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* RIGHT SIDE DETAILS DRAWER */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end select-none">
          {/* Backdrop overlay */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Panel Container */}
          <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col p-7 overflow-y-auto animate-in slide-in-from-right duration-300 z-10 border-l border-gray-100">
            {drawerLoading ? (
              /* Drawer Loading skeleton */
              <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4 animate-pulse">
                <FileText size={48} className="text-[#1d6fa4]/10 animate-bounce" />
                <span className="text-xs font-bold text-gray-400">
                  Syncing database documents...
                </span>
              </div>
            ) : selectedCustomer ? (
              <>
                {/* Drawer Header */}
                <div className="flex justify-between items-start pb-5 border-b border-gray-100">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-[#1d6fa4] tracking-widest uppercase">
                      Documents Management
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                      {selectedCustomer.customer.name}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] font-semibold text-gray-500">
                      <span className="flex items-center gap-1 text-[#1d6fa4]">
                        Project:{" "}
                        <span className="font-extrabold">
                          {selectedCustomer.project?.projectCode || "No Project ID"}
                        </span>
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} className="text-gray-400" />
                        <span>{selectedCustomer.customer.city.name}</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOpenAssignmentModal}
                      className="p-2 bg-gray-50 hover:bg-gray-100 text-[#1d6fa4] hover:text-[#15537c] rounded-xl border border-gray-200 border-solid cursor-pointer font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
                      title="Modify Assigned Requirements"
                    >
                      <Settings size={14} />
                      <span className="hidden sm:inline">Modify Checklist</span>
                    </button>
                    <button
                      onClick={() => setIsDrawerOpen(false)}
                      className="p-2 hover:bg-gray-100 text-gray-400 hover:text-gray-700 rounded-xl transition-all border-none bg-transparent cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Drawer Body content */}
                <div className="flex-1 space-y-6 pt-5">
                  {/* Progress & Stat Header */}
                  <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 border-solid space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-450 font-bold uppercase tracking-wider block">
                          Documentation Progress
                        </span>
                        <span className="text-sm font-bold text-gray-800 block">
                          {activeProgress.completed} of {activeProgress.total} Documents
                          Completed
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold border border-solid uppercase ${
                          activeProgress.status === "Complete"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200/50"
                            : activeProgress.status === "Pending"
                              ? "bg-blue-50/70 text-blue-700 border-blue-200/30"
                              : "bg-slate-50 text-slate-500 border-slate-200/50"
                        }`}
                      >
                        {activeProgress.status}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1.5">
                      <div className="w-full bg-gray-200/60 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#1d6fa4] h-full transition-all duration-500 rounded-full"
                          style={{ width: `${activeProgress.percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-bold text-gray-400">
                        <span>{activeProgress.percent}% Done</span>
                        <span className="flex gap-3">
                          <span>
                            Completed:{" "}
                            <span className="text-gray-750 font-extrabold">
                              {activeProgress.completed}
                            </span>
                          </span>
                          <span>
                            Pending:{" "}
                            <span className="text-gray-750 font-extrabold">
                              {activeProgress.pending}
                            </span>
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Document List Checklist Panel */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-extrabold text-gray-450 uppercase tracking-widest">
                        Customer Documents List
                      </span>

                      {activeProgress.total > 0 && (
                        <span className="text-[10px] text-gray-400 font-bold italic">
                          * Text values only. No uploads.
                        </span>
                      )}
                    </div>

                    {/* If Customer has not been assigned documents, show professional empty state */}
                    {selectedCustomer.assignedDocuments.length === 0 ? (
                      <div className="bg-slate-50/30 rounded-2xl p-8 border border-dashed border-gray-250 flex flex-col items-center justify-center text-center gap-4.5 animate-in fade-in duration-300">
                        <div className="p-3.5 rounded-full bg-blue-50/50 text-[#1d6fa4]">
                          <AlertCircle size={24} />
                        </div>
                        <div className="space-y-1 max-w-sm">
                          <p className="text-xs font-bold text-gray-800">
                            No document requirements assigned
                          </p>
                          <p className="text-[11px] text-gray-400 font-medium">
                            No document requirements have been assigned for this customer.
                            Get started by selecting the document checklists required.
                          </p>
                        </div>
                        <button
                          onClick={handleOpenAssignmentModal}
                          className="bg-[#1d6fa4] hover:bg-[#15537c] active:scale-95 text-white font-bold px-5 py-2.5 rounded-xl text-xs border-none transition-all shadow-md shadow-[#1d6fa4]/10 cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus size={14} />
                          <span> Add Required Documents</span>
                        </button>
                      </div>
                    ) : (
                      /* Documents Table List */
                      <div className="bg-white border border-gray-150 rounded-xl overflow-hidden shadow-xs">
                        <table className="min-w-full divide-y divide-gray-150 text-left text-xs font-medium">
                          <thead className="bg-slate-50 text-[10px] font-extrabold text-gray-455 uppercase">
                            <tr>
                              <th className="px-4 py-3 w-1/3">Document</th>
                              <th className="px-4 py-3 w-5/12">Value (Text)</th>
                              <th className="px-4 py-3 w-1/12 text-center">Status</th>
                              <th className="px-4 py-3 w-1/6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 bg-white text-gray-700 text-[11px]">
                            {selectedCustomer.assignedDocuments.map((doc) => {
                              const isEditing = editingDocId === doc.id;

                              // Determine input field type based on name
                              const isMultiline =
                                doc.documentName === "Bank Account Details";

                              return (
                                <tr
                                  key={doc.id}
                                  className="hover:bg-slate-50/20 transition-all"
                                >
                                  {/* Doc Name */}
                                  <td className="px-4 py-3 align-top font-bold text-gray-800">
                                    <div className="flex flex-col gap-0.5">
                                      <span>{doc.documentName}</span>
                                      {doc.customDocumentName && (
                                        <span className="text-[8px] bg-purple-50 text-purple-650 px-1.5 py-0.5 rounded w-max font-bold uppercase tracking-wider scale-95 origin-left">
                                          Custom
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  {/* Doc Value */}
                                  <td className="px-4 py-2.5 align-middle">
                                    {isEditing ? (
                                      isMultiline ? (
                                        <textarea
                                          ref={
                                            editInputRef as React.RefObject<HTMLTextAreaElement>
                                          }
                                          value={editingValue}
                                          onChange={(e) =>
                                            setEditingValue(e.target.value)
                                          }
                                          rows={3}
                                          className="w-full bg-white border border-gray-250 rounded-lg p-2 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4] shadow-xs resize-none"
                                          placeholder="Enter bank AC, bank branch, and IFSC details..."
                                        />
                                      ) : (
                                        <input
                                          ref={
                                            editInputRef as React.RefObject<HTMLInputElement>
                                          }
                                          type="text"
                                          value={editingValue}
                                          onChange={(e) =>
                                            setEditingValue(e.target.value)
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter")
                                              void handleSaveDocValue(doc.id);
                                            if (e.key === "Escape") handleCancelEdit();
                                          }}
                                          className="w-full bg-white border border-gray-250 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4] shadow-xs"
                                          placeholder={`Enter value`}
                                        />
                                      )
                                    ) : (
                                      <div className="whitespace-pre-line text-gray-850 font-semibold break-all leading-normal">
                                        {doc.isCompleted ? (
                                          doc.documentValue
                                        ) : (
                                          <span className="text-gray-350 font-normal italic">
                                            empty (—)
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </td>

                                  {/* Status dot */}
                                  <td className="px-4 py-3 align-middle text-center">
                                    <span
                                      className={`inline-block w-2.5 h-2.5 rounded-full ${
                                        doc.isCompleted
                                          ? "bg-emerald-500"
                                          : "bg-amber-400"
                                      }`}
                                      title={
                                        doc.isCompleted ? "Complete" : "Pending value"
                                      }
                                    />
                                  </td>

                                  {/* Actions buttons */}
                                  <td className="px-4 py-3 align-middle text-right">
                                    {isEditing ? (
                                      <div className="inline-flex gap-1.5 justify-end">
                                        <button
                                          onClick={() => void handleSaveDocValue(doc.id)}
                                          className="p-1 hover:bg-emerald-50 text-emerald-600 rounded transition-all border-none bg-transparent cursor-pointer"
                                          title="Save Change"
                                        >
                                          <Check size={16} />
                                        </button>
                                        <button
                                          onClick={handleCancelEdit}
                                          className="p-1 hover:bg-rose-50 text-rose-500 rounded transition-all border-none bg-transparent cursor-pointer"
                                          title="Cancel Edit"
                                        >
                                          <X size={16} />
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() =>
                                          handleStartEdit(doc.id, doc.documentValue)
                                        }
                                        className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-[#1d6fa4] rounded-lg border border-gray-200 border-solid cursor-pointer font-bold text-[10px] transition-all flex items-center justify-center"
                                      >
                                        <Edit3 size={11} />
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                {/* Drawer Footer */}
                <div className="pt-5 mt-6 border-t border-gray-100 flex justify-end gap-3 shrink-0">
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="px-5 py-2.5 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 font-bold transition-all cursor-pointer border-solid text-xs"
                  >
                    Close Drawer
                  </button>
                  {selectedCustomer.assignedDocuments.length > 0 && (
                    <button
                      onClick={handleOpenAssignmentModal}
                      className="px-5 py-2.5 bg-[#1d6fa4]/10 hover:bg-[#1d6fa4]/15 text-[#1d6fa4] rounded-xl font-bold transition-all cursor-pointer border-none text-xs flex items-center gap-1.5"
                    >
                      <Plus size={13} />
                      <span>Update Requirements List</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs font-bold text-gray-400">
                Failed to load customer documents
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADD / EDIT REQUIRED DOCUMENTS MODAL */}
      {isModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center select-none">
          {/* Modal Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal Box */}
          <div className="relative bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 z-10 border border-gray-100">
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Manage Document Requirements
                </h4>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                  For customer:{" "}
                  <span className="text-[#1d6fa4] font-extrabold">
                    {selectedCustomer.customer.name}
                  </span>{" "}
                  ({selectedCustomer.project?.projectCode || "No Project ID"})
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-gray-200/60 text-gray-400 hover:text-gray-700 rounded-xl transition-all border-none bg-transparent cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Predefined document checklist */}
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">
                  Select Predefined Requirements
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {masterDocs
                    .filter((d) => d.name !== "Others")
                    .map((d) => {
                      const isChecked = !!modalSelectedDocs[d.id];
                      return (
                        <label
                          key={d.id}
                          className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border border-solid cursor-pointer select-none transition-all ${
                            isChecked
                              ? "bg-[#1d6fa4]/5 border-[#1d6fa4]/30 text-gray-900"
                              : "bg-white border-gray-200 text-gray-500 hover:bg-slate-50/70"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              setModalSelectedDocs((prev) => ({
                                ...prev,
                                [d.id]: e.target.checked,
                              }));
                            }}
                            className="w-4.5 h-4.5 text-[#1d6fa4] rounded-md border-gray-300 focus:ring-[#1d6fa4] cursor-pointer"
                          />
                          <span className="font-bold text-[11px] leading-tight">
                            {d.name}
                          </span>
                        </label>
                      );
                    })}
                </div>
              </div>

              {/* Predefined Others Toggle */}
              <div className="border-t border-gray-100 pt-4.5">
                <label
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border border-solid cursor-pointer select-none transition-all ${
                    modalSelectedDocs["Others"]
                      ? "bg-purple-50/30 border-purple-200/50 text-gray-900"
                      : "bg-white border-gray-200 text-gray-500 hover:bg-slate-50/70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!!modalSelectedDocs["Others"]}
                    onChange={(e) => {
                      setModalSelectedDocs((prev) => ({
                        ...prev,
                        Others: e.target.checked,
                      }));
                    }}
                    className="w-4.5 h-4.5 text-purple-650 rounded-md border-gray-300 focus:ring-purple-500 cursor-pointer"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-[11px]">
                      ☐ Others (Custom Requirements)
                    </span>
                    <span className="text-[9px] text-gray-400 font-semibold leading-none">
                      Assign custom documents that are specific to this solar installation
                      project
                    </span>
                  </div>
                </label>
              </div>

              {/* Custom list box (displayed only when "Others" is selected) */}
              {modalSelectedDocs["Others"] && (
                <div className="bg-purple-50/10 rounded-xl p-4.5 border border-solid border-purple-100 space-y-4 animate-in slide-in-from-top-3 duration-250">
                  <span className="text-[10px] font-extrabold text-purple-750 uppercase tracking-widest block">
                    Custom Document Fields
                  </span>

                  {/* Add Input element */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Bank NOC, Transformer Approval..."
                      value={newCustomDocName}
                      onChange={(e) => setNewCustomDocName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomDoc();
                        }
                      }}
                      className="flex-1 bg-white border border-gray-250 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 shadow-xs text-gray-705"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomDoc}
                      className="bg-purple-650 hover:bg-purple-750 text-white font-bold px-4 py-2 rounded-lg text-xs border-none cursor-pointer flex items-center gap-1 transition-all"
                    >
                      <Plus size={14} />
                      <span>Add</span>
                    </button>
                  </div>

                  {/* Custom List assigned */}
                  {modalCustomDocs.length > 0 ? (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {modalCustomDocs.map((name) => (
                        <div
                          key={name}
                          className="flex items-center justify-between bg-white border border-purple-100 px-3 py-2 rounded-lg"
                        >
                          <span className="font-bold text-gray-700 text-[11px]">
                            {name}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomDoc(name)}
                            className="text-gray-400 hover:text-rose-500 p-1 hover:bg-rose-50 rounded border-none bg-transparent cursor-pointer transition-all"
                            title="Remove Document Requirement"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-gray-400 italic font-semibold text-center py-2">
                      No custom documents added yet. Type a name and click Add.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-slate-50/50">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4.5 py-2.5 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 font-bold transition-all cursor-pointer border-solid text-xs"
                disabled={saveLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveAssignments()}
                className="px-5 py-2.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold transition-all cursor-pointer border-none text-xs flex items-center gap-1.5 shadow-md shadow-[#1d6fa4]/10 disabled:opacity-75"
                disabled={saveLoading}
              >
                {saveLoading ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Save Requirements</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
