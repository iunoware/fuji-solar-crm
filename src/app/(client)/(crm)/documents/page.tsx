"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  ArrowUpDown,
  X,
  ClipboardList,
  Mail,
  Phone,
  User,
  Info,
  Calendar,
  Settings,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city?: {
    id: string;
    name: string;
  } | null;
  projects?: Array<{
    id: string;
    projectCode: string;
    status: string;
  }>;
}

interface DocRecord {
  customerId: string;
  ebServiceConnectionNumber: string;
  propertyOwnerName: string;
  clientName: string;
  bankAccountDetails: string;
  aadhaarNumber: string;
  propertyTaxDetails: string;
  notes: string;
  updatedAt: string;
}

export default function CustomerDocumentsPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Local Prototype Documents Map (customerId -> DocRecord)
  const [docsMap, setDocsMap] = useState<Record<string, DocRecord>>({});

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | "COMPLETE" | "PENDING" | "MISSING_DETAILS">("ALL");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedProjectStatus, setSelectedProjectStatus] = useState("all");

  // Drawer overlay state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);

  // Form Fields State
  const [formEb, setFormEb] = useState("");
  const [formOwner, setFormOwner] = useState("");
  const [formClient, setFormClient] = useState("");
  const [formBank, setFormBank] = useState("");
  const [formAadhaar, setFormAadhaar] = useState("");
  const [formTax, setFormTax] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [leadsRes, citiesRes] = await Promise.all([
        axios.get("/api/leads").catch(() => ({ data: [] })),
        axios.get("/api/cities").catch(() => ({ data: [] })),
      ]);

      const fetchedCustomers = leadsRes.data || [];
      setCustomers(fetchedCustomers);
      setCities(citiesRes.data || []);

      // Initialize doc records for prototype evaluation
      const initialMap: Record<string, DocRecord> = {};
      fetchedCustomers.forEach((c: CustomerItem, idx: number) => {
        // Distribute completion states to make evaluation realistic
        let eb = "";
        let owner = "";
        let client = "";
        let bank = "";
        let aadhaar = "";
        let tax = "";
        let notes = "";

        if (idx % 3 === 0) {
          // COMPLETE (100% required)
          eb = `EB-${c.phone.substring(5)}-992`;
          owner = c.name;
          client = c.name;
          bank = `HDFC Bank - A/C 9908123${idx}`;
          aadhaar = `9081-2234-889${idx % 9}`;
          tax = `PT-2026-CH-${idx}09`;
          notes = "Solar feasibility check approved by local EB engineer.";
        } else if (idx % 3 === 1) {
          // PENDING (Missing bank details)
          eb = `EB-${c.phone.substring(5)}-004`;
          owner = c.name;
          client = c.name;
          aadhaar = `1122-8874-902${idx % 9}`;
          notes = "Awaiting customer to share active bank passbook statement.";
        } else {
          // MISSING DETAILS (Completely empty)
          notes = "Initial registration. Customer yet to share document details.";
        }

        initialMap[c.id] = {
          customerId: c.id,
          ebServiceConnectionNumber: eb,
          propertyOwnerName: owner,
          clientName: client,
          bankAccountDetails: bank,
          aadhaarNumber: aadhaar,
          propertyTaxDetails: tax,
          notes,
          updatedAt: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString(),
        };
      });

      setDocsMap(initialMap);
    } catch (err) {
      console.error("Error loading documentation tracking metrics:", err);
      toast.error("Failed to load customer list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Weighted Calculation formula:
  // - Required fields (EB, Owner, Client, Bank): 20% each (max 80%)
  // - Optional fields (Aadhaar, Property Tax): 10% each (max 20%)
  const calculateDocStats = (doc: DocRecord | undefined) => {
    if (!doc) return { percent: 0, requiredCount: 0, status: "MISSING_DETAILS" };

    const reqFilled = [
      doc.ebServiceConnectionNumber,
      doc.propertyOwnerName,
      doc.clientName,
      doc.bankAccountDetails,
    ].filter(v => v && v.trim() !== "").length;

    const optFilled = [
      doc.aadhaarNumber,
      doc.propertyTaxDetails,
    ].filter(v => v && v.trim() !== "").length;

    const percent = reqFilled * 20 + optFilled * 10;

    let status: "COMPLETE" | "PENDING" | "MISSING_DETAILS" = "PENDING";
    if (reqFilled === 4) {
      status = "COMPLETE";
    } else if (reqFilled === 0) {
      status = "MISSING_DETAILS";
    }

    return { percent, requiredCount: reqFilled, status };
  };

  // Compile active checklist items for drawer progress indicator
  const getDrawerProgressInfo = (eb: string, owner: string, client: string, bank: string, aadhaar: string, tax: string) => {
    const fields = [
      { label: "EB Service Connection Number", filled: !!eb.trim(), required: true },
      { label: "Property Owner Name", filled: !!owner.trim(), required: true },
      { label: "Client Name", filled: !!client.trim(), required: true },
      { label: "Bank Account Details", filled: !!bank.trim(), required: true },
      { label: "Aadhaar Number", filled: !!aadhaar.trim(), required: false },
      { label: "Property Tax Details", filled: !!tax.trim(), required: false },
    ];

    const reqFilled = fields.filter(f => f.required && f.filled).length;
    const optFilled = fields.filter(f => !f.required && f.filled).length;
    const percent = reqFilled * 20 + optFilled * 10;

    return { fields, percent };
  };

  // Form submit to local state
  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    const updatedRecord: DocRecord = {
      customerId: selectedCustomer.id,
      ebServiceConnectionNumber: formEb,
      propertyOwnerName: formOwner,
      clientName: formClient,
      bankAccountDetails: formBank,
      aadhaarNumber: formAadhaar,
      propertyTaxDetails: formTax,
      notes: formNotes,
      updatedAt: new Date().toISOString(),
    };

    setDocsMap(prev => ({
      ...prev,
      [selectedCustomer.id]: updatedRecord,
    }));

    toast.success("Customer documentation parameters saved!");
    setIsDrawerOpen(false);
  };

  // KPI Calculations
  const metrics = useMemo(() => {
    const total = customers.length;
    let complete = 0;
    let pending = 0;
    let missing = 0;

    customers.forEach(c => {
      const doc = docsMap[c.id];
      const { status } = calculateDocStats(doc);
      if (status === "COMPLETE") complete++;
      else if (status === "PENDING") pending++;
      else missing++;
    });

    return { total, complete, pending, missing };
  }, [customers, docsMap]);

  // Handle Search & Filter outputs
  const filteredCustomers = useMemo(() => {
    return customers
      .filter(c => {
        const doc = docsMap[c.id];
        const { status } = calculateDocStats(doc);

        // Status Tabs/dropdown
        if (selectedStatus !== "ALL" && status !== selectedStatus) return false;

        // City
        if (selectedCity !== "all" && c.city?.id !== selectedCity) return false;

        // Project Status filter
        if (selectedProjectStatus !== "all") {
          const mainProj = c.projects?.[0];
          if (!mainProj || mainProj.status !== selectedProjectStatus) return false;
        }

        // Search match
        const mainProj = c.projects?.[0];
        const matchSearch =
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone.includes(searchQuery) ||
          (mainProj?.projectCode || "").toLowerCase().includes(searchQuery.toLowerCase());

        return matchSearch;
      })
      .sort((a, b) => {
        const docA = docsMap[a.id];
        const docB = docsMap[b.id];
        return new Date(docB?.updatedAt || 0).getTime() - new Date(docA?.updatedAt || 0).getTime();
      });
  }, [customers, docsMap, searchQuery, selectedStatus, selectedCity, selectedProjectStatus]);

  // Open Details Drawer
  const openDrawer = (c: CustomerItem, edit: boolean) => {
    setSelectedCustomer(c);
    const doc = docsMap[c.id] || {
      customerId: c.id,
      ebServiceConnectionNumber: "",
      propertyOwnerName: "",
      clientName: "",
      bankAccountDetails: "",
      aadhaarNumber: "",
      propertyTaxDetails: "",
      notes: "",
      updatedAt: "",
    };

    setFormEb(doc.ebServiceConnectionNumber);
    setFormOwner(doc.propertyOwnerName);
    setFormClient(doc.clientName);
    setFormBank(doc.bankAccountDetails);
    setFormAadhaar(doc.aadhaarNumber);
    setFormTax(doc.propertyTaxDetails);
    setFormNotes(doc.notes);

    setIsEditMode(edit);
    setIsDrawerOpen(true);
  };

  const activeProgress = getDrawerProgressInfo(formEb, formOwner, formClient, formBank, formAadhaar, formTax);

  if (isLoading) {
    return (
      <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-pulse">
        {/* HEADER SECTION SKELETON */}
        <div className="space-y-2">
          <div className="h-6 w-48 bg-gray-200 rounded-md" />
          <div className="h-4 w-72 bg-gray-200/80 rounded-md" />
        </div>

        {/* TOP KPI CARDS SKELETON */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-[20px] p-5 h-[104px] shadow-xs" />
          ))}
        </section>

        {/* FILTER SECTION SKELETON */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="h-9 w-full md:w-80 bg-white rounded-xl shadow-xs" />
            <div className="h-9 w-64 bg-white rounded-xl shadow-xs" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="h-9 bg-white rounded-xl shadow-xs" />
            <div className="h-9 bg-white rounded-xl shadow-xs" />
            <div className="h-9 bg-white rounded-xl shadow-xs" />
          </div>
        </section>

        {/* CUSTOMER DOCUMENTATION TABLE SKELETON */}
        <section className="bg-white rounded-[20px] p-6 shadow-xs flex flex-col gap-4">
          <div className="h-8 bg-gray-100/70 rounded-lg w-full" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-50/50 rounded-lg w-full" />
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-6 pb-12 select-none animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-955 tracking-tight">Customer Documentation</h1>
          <p className="text-xs text-gray-400 font-semibold mt-1">
            Track and verify solar project paperwork requirements
          </p>
        </div>
      </header>

      {/* TOP KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Customers */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Customers</span>
            <span className="p-1.5 rounded-lg bg-gray-50/50 text-gray-500">
              <User size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-gray-950 block leading-none">{metrics.total}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Active solar connections</span>
          </div>
        </div>

        {/* Documentation Complete */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Doc Complete</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-emerald-600 block leading-none">{metrics.complete}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">All required details verified</span>
          </div>
        </div>

        {/* Documentation Pending */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Doc Pending</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-[#1d6fa4]">
              <Clock size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#1d6fa4] block leading-none">{metrics.pending}</span>
            <span className="text-[9px] text-gray-400 font-bold block mt-2">Required details missing</span>
          </div>
        </div>

        {/* Missing Critical Details */}
        <div className="group flex flex-col justify-between rounded-[20px] bg-rose-50/20 p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-rose-650 uppercase tracking-wider">Missing Details</span>
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle size={14} />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-rose-600 block leading-none">{metrics.missing}</span>
            <span className="text-[9px] text-rose-455 font-bold block mt-2">No required parameters provided</span>
          </div>
        </div>
      </section>

      {/* FILTER SECTION */}
      <section className="flex flex-col gap-4 py-2">
        {/* Row 1: Search & presets */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by customer, phone, code..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200/60 rounded-xl px-4 py-2.5 pl-9 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          <div className="flex items-center gap-1 bg-gray-200/40 rounded-xl p-1 text-[11px] font-semibold">
            <button
              onClick={() => setSelectedStatus("ALL")}
              className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                selectedStatus === "ALL" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              All Customers
            </button>
            <button
              onClick={() => setSelectedStatus("COMPLETE")}
              className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                selectedStatus === "COMPLETE" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Complete
            </button>
            <button
              onClick={() => setSelectedStatus("PENDING")}
              className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                selectedStatus === "PENDING" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setSelectedStatus("MISSING_DETAILS")}
              className={`px-3 py-1.5 rounded-lg transition-all border-none cursor-pointer ${
                selectedStatus === "MISSING_DETAILS" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Missing Details
            </button>
          </div>
        </div>

        {/* Row 2: Select Filters */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Documentation Status</label>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as any)}
              className="bg-white border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="ALL">All Documents Statuses</option>
              <option value="COMPLETE">Complete</option>
              <option value="PENDING">Pending</option>
              <option value="MISSING_DETAILS">Missing Details</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">City</label>
            <select
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
              className="bg-white border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Cities</option>
              {cities.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Project Status</label>
            <select
              value={selectedProjectStatus}
              onChange={e => setSelectedProjectStatus(e.target.value)}
              className="bg-white border border-gray-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition-all focus:outline-none focus:border-[#1d6fa4] cursor-pointer"
            >
              <option value="all">All Project Statuses</option>
              <option value="ACTIVE">Active (In progress)</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>
        </div>
      </section>

      {/* CUSTOMER DOCUMENTATION TABLE */}
      <section className="bg-white rounded-[20px] p-6 shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold">
            <thead className="bg-gray-50/30 text-[10px] text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Mobile Number</th>
                <th className="px-5 py-3.5">City</th>
                <th className="px-5 py-3.5">Project ID</th>
                <th className="px-5 py-3.5">Documentation Status</th>
                <th className="px-5 py-3.5">Completion %</th>
                <th className="px-5 py-3.5">Last Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-400 font-semibold">
                    No matching customer documentation records found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c, i) => {
                  const doc = docsMap[c.id];
                  const { percent, status } = calculateDocStats(doc);
                  const mainProj = c.projects?.[0];

                  return (
                    <tr key={c.id || i} className="hover:bg-gray-50/40 transition-colors">
                      <td className="px-5 py-4 align-middle font-bold text-gray-900">{c.name}</td>
                      <td className="px-5 py-4 align-middle text-gray-500 font-bold">{c.phone}</td>
                      <td className="px-5 py-4 align-middle text-gray-500">{c.city?.name || "Chennai"}</td>
                      <td className="px-5 py-4 align-middle font-bold text-[#1d6fa4]">
                        {mainProj?.projectCode || "N/A"}
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${
                          status === "COMPLETE"
                            ? "bg-emerald-50 text-emerald-700"
                            : status === "PENDING"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-rose-50 text-rose-600 animate-pulse"
                        }`}>
                          {status === "COMPLETE" ? "Complete" : status === "PENDING" ? "Pending" : "Missing Details"}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-[#1d6fa4] h-full" style={{ width: `${percent}%` }} />
                          </div>
                          <span className="font-extrabold text-gray-950 text-[10px]">{percent}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle text-gray-400 font-bold">
                        {doc?.updatedAt ? new Date(doc.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "N/A"}
                      </td>
                      <td className="px-5 py-4 align-middle text-right">
                        <div className="inline-flex items-center gap-2 justify-end w-full">
                          <button
                            onClick={() => openDrawer(c, false)}
                            className="bg-gray-100 hover:bg-gray-200/80 text-gray-700 px-3.5 py-1.5 rounded-lg text-[10px] font-extrabold transition-all border-none cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            onClick={() => openDrawer(c, true)}
                            className="bg-[#1d6fa4] hover:bg-[#15537c] text-white px-3.5 py-1.5 rounded-lg text-[10px] font-extrabold border-none transition-all cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CUSTOMER DOCUMENTATION DRAWER */}
      {isDrawerOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs transition-opacity" onClick={() => setIsDrawerOpen(false)} />

          {/* Panel */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-200 z-10">
            <div className="flex justify-between items-center pb-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-gray-400 uppercase">Customer Documentation</span>
                <h3 className="text-sm font-extrabold text-gray-900 mt-0.5">{selectedCustomer.name}</h3>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="space-y-6 mt-4 text-xs flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                {/* Section A: Info Display */}
                <div className="bg-gray-50/50 rounded-xl p-4 space-y-2">
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Phone Number</span>
                      <span className="font-bold text-gray-800">{selectedCustomer.phone}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Location</span>
                      <span className="font-bold text-gray-800">{selectedCustomer.city?.name || "Chennai"}</span>
                    </div>
                    <div className="col-span-2 pt-3 mt-1">
                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Project Identifier</span>
                      <span className="font-bold text-[#1d6fa4]">
                        {selectedCustomer.projects?.[0]?.projectCode || "No Project ID assigned"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section B: Progress Checklist */}
                <div className="bg-gray-50/30 rounded-xl p-4">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider mb-3">Checklist Timeline</h4>
                  <div className="space-y-2.5">
                    {activeProgress.fields.map((f, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[11px] font-bold">
                        <div className="flex items-center gap-2">
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                            f.filled
                              ? "bg-emerald-500 text-white"
                              : f.required
                                ? "bg-rose-50 text-rose-600 animate-in fade-in"
                                : "bg-gray-100 text-gray-400"
                          }`}>
                            {f.filled ? "✓" : f.required ? "✗" : "○"}
                          </span>
                          <span className={f.filled ? "text-gray-700 font-semibold" : "text-gray-400 font-medium"}>{f.label}</span>
                        </div>
                        <span className="text-[8px] text-gray-400 uppercase tracking-wider">{f.required ? "Required" : "Optional"}</span>
                      </div>
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 pt-2 space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-gray-400">Total Completion Score</span>
                      <span className="text-[#1d6fa4]">{activeProgress.percent}%</span>
                    </div>
                    <div className="w-full bg-gray-200/50 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#1d6fa4] h-full transition-all duration-300" style={{ width: `${activeProgress.percent}%` }} />
                    </div>
                  </div>
                </div>

                {/* Section C: Fields */}
                <div className="space-y-4">
                  <h4 className="font-extrabold text-gray-950 uppercase text-[9px] tracking-wider mb-2">
                    {isEditMode ? "Edit Details" : "Verification Parameters"}
                  </h4>

                  {/* Required parameters */}
                  <div className="space-y-3.5">
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">
                        EB Service Connection Number {isEditMode && "*"}
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="e.g. EB-CH-9921"
                        value={formEb}
                        onChange={e => setFormEb(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">
                        Property Owner Name {isEditMode && "*"}
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="e.g. Anand Raman"
                        value={formOwner}
                        onChange={e => setFormOwner(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">
                        Client Name {isEditMode && "*"}
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="e.g. Anand Raman"
                        value={formClient}
                        onChange={e => setFormClient(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">
                        Bank Account Details {isEditMode && "*"}
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="e.g. ICICI Bank, A/C: 1029482910"
                        value={formBank}
                        onChange={e => setFormBank(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Optional parameters */}
                  <div className="grid grid-cols-2 gap-3.5 pt-1">
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Aadhaar Number (Optional)</label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="12-digit UID"
                        value={formAadhaar}
                        onChange={e => setFormAadhaar(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Property Tax Receipt (Optional)</label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        placeholder="Receipt reference"
                        value={formTax}
                        onChange={e => setFormTax(e.target.value)}
                        className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="pt-1">
                    <label className="block font-bold text-gray-500 mb-1">Verification Notes</label>
                    <textarea
                      rows={2.5}
                      disabled={!isEditMode}
                      placeholder="Enter verification status updates, structural checklist results, or missing information logs..."
                      value={formNotes}
                      onChange={e => setFormNotes(e.target.value)}
                      className="w-full bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200/50 focus:border-[#1d6fa4] transition-all rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Drawer footer actions */}
              <div className="flex justify-end gap-3 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-4 py-2 border border-gray-200/60 text-gray-500 rounded-xl hover:bg-gray-50 font-semibold border-solid transition-all cursor-pointer"
                >
                  Close
                </button>
                {isEditMode && (
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold shadow-xs border-none transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
