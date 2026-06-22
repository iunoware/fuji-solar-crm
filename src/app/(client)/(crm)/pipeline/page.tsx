"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  MoreHorizontal,
  MessageCircle,
  Phone,
  ChevronDown,
  Clock,
  User,
  MapPin,
  Check,
  Wrench,
  PlusCircle,
  X,
  Calendar,
} from "lucide-react";

interface MaterialItem {
  name: string;
  category: "Panel" | "Inverter" | "Cable" | "Mounting" | "Earthing" | "Other";
  unit: string;
  qtyPlanned: number;
  qtyUsed: number;
  notes: string;
}

interface PipelineDeal {
  id: number;
  leadId: number;
  leadName: string;
  phone: string;
  location: string;
  systemSize: string; // "3 kW", "5 kW", "8 kW", "10 kW", "12 kW", "15 kW"
  dealValue: number; // in ₹
  stage: string;
  subStatus: string;
  priority: "high" | "medium" | "low";
  assignedTo: {
    name: string;
    avatarBg: string;
    avatarColor: string;
  };
  daysInStage: number;
  followUpDate: string;
  materialsRecorded: boolean;
  materials: MaterialItem[];
}

interface MaterialCatalogItem {
  name: string;
  category: MaterialItem["category"];
  unit: string;
}

const MATERIAL_CATALOG: MaterialCatalogItem[] = [
  { name: "Fuji Monocrystalline Solar Panel 550W", category: "Panel", unit: "Nos" },
  { name: "Fuji Mono PERC Panel 400W", category: "Panel", unit: "Nos" },
  { name: "Fuji Hybrid Solar Inverter 5kW", category: "Inverter", unit: "Nos" },
  { name: "Fuji On-Grid Inverter 10kW", category: "Inverter", unit: "Nos" },
  { name: "Solar DC Cable 4mm (Red)", category: "Cable", unit: "Metres" },
  { name: "Solar DC Cable 4mm (Black)", category: "Cable", unit: "Metres" },
  { name: "Solar AC Cable 3-Core 6mm", category: "Cable", unit: "Metres" },
  { name: "Aluminum Rail Structure Set", category: "Mounting", unit: "Sets" },
  { name: "Earthing Rod Copper 1.2m", category: "Earthing", unit: "Nos" },
  { name: "MC4 Connectors Male/Female", category: "Other", unit: "Nos" },
];

const STAGE_CONFIGS = [
  { id: "lead", name: "Lead", color: "#6B7280", subStatuses: ["Pending"] },
  { id: "followup", name: "Follow-up", color: "#854F0B", subStatuses: ["Pending", "Called", "No Answer", "Callback Scheduled"] },
  { id: "visit_scheduled", name: "Site Visit Scheduled", color: "#185FA5", subStatuses: ["Scheduled", "Confirmed", "Pending Confirmation"] },
  { id: "visit_status", name: "Site Visit Status", color: "#1d6fa4", subStatuses: ["Completed", "No Show", "Rescheduled", "Cancelled"] },
  { id: "quoted", name: "Quotation Issued", color: "#3C3489", subStatuses: ["Draft", "Sent", "Viewed"] },
  { id: "quote_status", name: "Quotation Status", color: "#72243E", subStatuses: ["Accepted", "Rejected", "Negotiating", "Revision Requested"] },
  { id: "invoice", name: "Invoice Generated", color: "#0C447C", subStatuses: ["Draft", "Sent", "Acknowledged"] },
  { id: "payment", name: "Payment Status", color: "#A32D2D", subStatuses: ["Pending", "Partial Paid", "Fully Paid", "Overdue"] },
  { id: "installation", name: "Installation", color: "#27500A", subStatuses: ["Scheduled", "In Progress", "On Hold", "Pending Materials"] },
  { id: "install_status", name: "Installation Status", color: "#173404", subStatuses: ["Completed", "Snag List Pending", "Handover Done"] },
];

const INITIAL_DEALS: PipelineDeal[] = [
  {
    id: 1,
    leadId: 101,
    leadName: "Umar Farooq",
    phone: "+91 98765 43210",
    location: "Chennai",
    systemSize: "5 kW",
    dealValue: 300000,
    stage: "lead",
    subStatus: "Pending",
    priority: "high",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 2,
    followUpDate: "2026-06-08",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 2,
    leadId: 102,
    leadName: "Ananya Sharma",
    phone: "+91 91234 56789",
    location: "Mumbai",
    systemSize: "10 kW",
    dealValue: 600000,
    stage: "visit_scheduled",
    subStatus: "Confirmed",
    priority: "medium",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    daysInStage: 4,
    followUpDate: "2026-06-09",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 3,
    leadId: 103,
    leadName: "Amit Patel",
    phone: "+91 99887 76655",
    location: "Ahmedabad",
    systemSize: "3 kW",
    dealValue: 180000,
    stage: "quoted",
    subStatus: "Sent",
    priority: "low",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 8, // Turns amber
    followUpDate: "2026-06-07",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 4,
    leadId: 104,
    leadName: "Deepa Krishnan",
    phone: "+91 94440 12345",
    location: "Bangalore",
    systemSize: "8 kW",
    dealValue: 480000,
    stage: "payment",
    subStatus: "Partial Paid",
    priority: "high",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    daysInStage: 15, // Turns red
    followUpDate: "2026-06-15",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 5,
    leadId: 105,
    leadName: "Vikram Singh",
    phone: "+91 90000 88888",
    location: "Delhi",
    systemSize: "12 kW",
    dealValue: 720000,
    stage: "installation",
    subStatus: "In Progress",
    priority: "medium",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 5,
    followUpDate: "2026-06-12",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 6,
    leadId: 106,
    leadName: "Sunita Rao",
    phone: "+91 92222 33333",
    location: "Hyderabad",
    systemSize: "6 kW",
    dealValue: 360000,
    stage: "followup",
    subStatus: "Callback Scheduled",
    priority: "high",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    daysInStage: 3,
    followUpDate: "2026-06-08",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 7,
    leadId: 107,
    leadName: "Rajesh Verma",
    phone: "+91 93333 44444",
    location: "Pune",
    systemSize: "4 kW",
    dealValue: 240000,
    stage: "visit_status",
    subStatus: "Completed",
    priority: "low",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 1,
    followUpDate: "2026-06-10",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 8,
    leadId: 108,
    leadName: "Kavitha Reddy",
    phone: "+91 95555 66666",
    location: "Chennai",
    systemSize: "5 kW",
    dealValue: 300000,
    stage: "quote_status",
    subStatus: "Accepted",
    priority: "medium",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    daysInStage: 6,
    followUpDate: "2026-06-11",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 9,
    leadId: 109,
    leadName: "Suresh Kumar",
    phone: "+91 96666 77777",
    location: "Madurai",
    systemSize: "15 kW",
    dealValue: 900000,
    stage: "invoice",
    subStatus: "Sent",
    priority: "high",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 10,
    followUpDate: "2026-06-06",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 10,
    leadId: 110,
    leadName: "Divya Jain",
    phone: "+91 97777 88888",
    location: "Jaipur",
    systemSize: "7 kW",
    dealValue: 420000,
    stage: "install_status",
    subStatus: "Completed",
    priority: "high",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    daysInStage: 3,
    followUpDate: "2026-06-14",
    materialsRecorded: false,
    materials: [],
  },
  {
    id: 11,
    leadId: 111,
    leadName: "Rohit Sen",
    phone: "+91 90011 22334",
    location: "Kolkata",
    systemSize: "5 kW",
    dealValue: 300000,
    stage: "install_status",
    subStatus: "Completed",
    priority: "low",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    daysInStage: 12,
    followUpDate: "2026-06-04",
    materialsRecorded: true,
    materials: [
      { name: "Fuji Monocrystalline Solar Panel 550W", category: "Panel", unit: "Nos", qtyPlanned: 10, qtyUsed: 10, notes: "All matched" },
      { name: "Fuji Hybrid Solar Inverter 5kW", category: "Inverter", unit: "Nos", qtyPlanned: 1, qtyUsed: 1, notes: "All matched" },
    ],
  },
];

interface Toast {
  id: number;
  message: string;
  type: "success" | "warning" | "error";
}

export default function Pipeline() {
  const [deals, setDeals] = useState<PipelineDeal[]>(INITIAL_DEALS);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState("all");
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "value" | "days">("newest");
  const [selectedDealIds, setSelectedDealIds] = useState<Set<number>>(new Set());

  // Overlays / drawers
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [activeDetailLead, setActiveDetailLead] = useState<PipelineDeal | null>(null);
  const [activeMaterialsDeal, setActiveMaterialsDeal] = useState<PipelineDeal | null>(null);

  const toastIdRef = useRef(0);
  const dealIdRef = useRef(1000);

  // Add Deal form states
  const [addName, setAddName] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addLocation, setAddLocation] = useState("");
  const [addSystemSize, setAddSystemSize] = useState("5 kW");
  const [addDealValue, setAddDealValue] = useState("300000");
  const [addStage, setAddStage] = useState("lead");
  const [addAgent, setAddAgent] = useState("Agent Priya");

  // Materials form state
  const [materialsList, setMaterialsList] = useState<MaterialItem[]>([]);
  const [installerNotes, setInstallerNotes] = useState("");

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Active Dropdowns state
  const [activeSubStatusDrop, setActiveSubStatusDrop] = useState<number | null>(null);
  const [activeMoveDrop, setActiveMoveDrop] = useState<number | null>(null);
  const [activeCardActionsDrop, setActiveCardActionsDrop] = useState<number | null>(null);
  const [activeFilterDropOpen, setActiveFilterDropOpen] = useState(false);
  const [activeSortDropOpen, setActiveSortDropOpen] = useState(false);

  // Close menus on body clicks
  useEffect(() => {
    const handleGlobalClick = () => {
      setActiveSubStatusDrop(null);
      setActiveMoveDrop(null);
      setActiveCardActionsDrop(null);
    };
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  // Display Toast helper
  const triggerToast = (message: string, type: Toast["type"] = "success") => {
    const newToastId = ++toastIdRef.current;
    const newToast: Toast = { id: newToastId, message, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToastId));
    }, 3000);
  };

  // Pipeline summary stats
  const stats = useMemo(() => {
    const activeDeals = deals;
    const totalCount = activeDeals.length;
    const totalVal = activeDeals.reduce((sum, d) => sum + d.dealValue, 0) / 100000; // in Lakhs
    
    // Won deals (status won or install status done)
    const wonCount = activeDeals.filter(
      (d) => d.stage === "install_status" && d.subStatus === "Completed"
    ).length;
    const wonVal = activeDeals
      .filter((d) => d.stage === "install_status" && d.subStatus === "Completed")
      .reduce((sum, d) => sum + d.dealValue, 0) / 100000;

    const avgDealSize = totalCount > 0 ? Math.round(activeDeals.reduce((sum, d) => sum + d.dealValue, 0) / totalCount) : 0;
    const convRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0;

    return {
      totalCount,
      totalVal: totalVal.toFixed(1),
      wonCount,
      wonVal: wonVal.toFixed(1),
      avgDealSize: avgDealSize.toLocaleString("en-IN"),
      convRate,
    };
  }, [deals]);

  // Apply search filtering, agent filters, priority filters, and sorting
  const filteredDeals = useMemo(() => {
    return deals
      .filter((d) => {
        const matchesSearch =
          d.leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.assignedTo.name.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesAgent =
          selectedAgentFilter === "all" || d.assignedTo.name === selectedAgentFilter;

        const matchesPriority =
          selectedPriorityFilter === "all" || d.priority === selectedPriorityFilter;

        return matchesSearch && matchesAgent && matchesPriority;
      })
      .sort((a, b) => {
        if (sortBy === "newest") return b.id - a.id;
        if (sortBy === "oldest") return a.id - b.id;
        if (sortBy === "value") return b.dealValue - a.dealValue;
        if (sortBy === "days") return b.daysInStage - a.daysInStage;
        return 0;
      });
  }, [deals, searchQuery, selectedAgentFilter, selectedPriorityFilter, sortBy]);



  // Sub status color classes resolver
  const getSubStatusColorClass = (sub: string) => {
    const positives = ["Completed", "Accepted", "Fully Paid", "Handover Done", "Confirmed", "Called"];
    const negatives = ["No Show", "Cancelled", "Rejected", "Overdue", "On Hold", "Missed"];
    
    if (positives.includes(sub)) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100";
    }
    if (negatives.includes(sub)) {
      return "bg-red-50 text-red-700 border-red-200 hover:bg-red-100";
    }
    return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100";
  };

  // Add Deal Submit handler
  const handleAddDealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addPhone.trim()) return;

    const valNum = parseInt(addDealValue) || 100000;
    const initialSub = STAGE_CONFIGS.find((s) => s.id === addStage)?.subStatuses[0] || "Pending";

    const newDealId = ++dealIdRef.current;
    const newDeal: PipelineDeal = {
      id: newDealId,
      leadId: newDealId + 500,
      leadName: addName,
      phone: addPhone,
      location: addLocation || "Unknown",
      systemSize: addSystemSize,
      dealValue: valNum,
      stage: addStage,
      subStatus: initialSub,
      priority: "medium",
      assignedTo: {
        name: addAgent,
        avatarBg: addAgent === "Agent Priya" ? "#F0FDF4" : "#E0F2FE",
        avatarColor: addAgent === "Agent Priya" ? "#15803D" : "#0369A1",
      },
      daysInStage: 0,
      followUpDate: "2026-06-10",
      materialsRecorded: false,
      materials: [],
    };

    setDeals((prev) => [newDeal, ...prev]);
    triggerToast(`New deal for ${addName} added to ${STAGE_CONFIGS.find((s) => s.id === addStage)?.name} column!`);

    // Reset fields
    setAddName("");
    setAddPhone("");
    setAddLocation("");
    setAddSystemSize("5 kW");
    setAddDealValue("300000");
    setAddStage("lead");
    setIsAddDealOpen(false);
  };

  // Handle stage move transition
  const handleMoveStage = (dealId: number, targetStage: string) => {
    const targetConfig = STAGE_CONFIGS.find((s) => s.id === targetStage);
    const targetSub = targetConfig?.subStatuses[0] || "Pending";

    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stage: targetStage, subStatus: targetSub, daysInStage: 0 } : d))
    );
    
    // Sync active leads details drawer if opened
    if (activeDetailLead && activeDetailLead.id === dealId) {
      setActiveDetailLead((prev) => (prev ? { ...prev, stage: targetStage, subStatus: targetSub, daysInStage: 0 } : null));
    }

    triggerToast(`Deal moved to ${targetConfig?.name}`);
  };

  // Log materials submit
  const handleMaterialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMaterialsDeal) return;

    setDeals((prev) =>
      prev.map((d) =>
        d.id === activeMaterialsDeal.id ? { ...d, materialsRecorded: true, materials: materialsList } : d
      )
    );

    // Compute variance warning check
    const hasNegativeVariance = materialsList.some((m) => m.qtyPlanned - m.qtyUsed < 0);
    if (hasNegativeVariance) {
      triggerToast("Materials submitted with variance warnings!", "warning");
    } else {
      triggerToast("Materials logged and reconciled successfully!");
    }

    setActiveMaterialsDeal(null);
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  // Materials reconciliation computed counters
  const reconciliationSummary = useMemo(() => {
    const totalItems = materialsList.length;
    const matched = materialsList.filter((m) => m.qtyPlanned - m.qtyUsed === 0).length;
    const overUsed = materialsList.filter((m) => m.qtyPlanned - m.qtyUsed < 0).length;
    const underUsed = materialsList.filter((m) => m.qtyPlanned - m.qtyUsed > 0).length;

    return {
      totalItems,
      matched,
      overUsed,
      underUsed,
    };
  }, [materialsList]);

  // Checkbox row toggling
  const toggleRowSelect = (id: number) => {
    setSelectedDealIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAllRows = () => {
    const allSelected = filteredDeals.every((d) => selectedDealIds.has(d.id));
    setSelectedDealIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        filteredDeals.forEach((d) => next.delete(d.id));
      } else {
        filteredDeals.forEach((d) => next.add(d.id));
      }
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedDealIds(new Set());
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden select-none">
      
      {/* SECTION 1 — TOP BAR */}
      <div className="p-4 border-b border-gray-100 flex flex-col gap-4 bg-white shrink-0">
        
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[17px] font-semibold text-gray-800 m-0">Sales Pipeline</h2>

          {/* Search container */}
          <div className="flex-1 max-w-[260px] relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, location, agent…"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Actions group */}
          <div className="flex items-center gap-2">
            
            {/* Filter Toggle */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveFilterDropOpen(!activeFilterDropOpen);
                  setActiveSortDropOpen(false);
                }}
                className={`p-2 border rounded-lg text-gray-500 transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-white ${
                  activeFilterDropOpen || selectedAgentFilter !== "all" || selectedPriorityFilter !== "all"
                    ? "border-[#1d6fa4] text-[#1d6fa4] bg-blue-50/20"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <Filter size={15} />
              </button>

              {activeFilterDropOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1.5 w-56 bg-white rounded-lg shadow-lg border border-gray-150 p-3 z-50 animate-[zoomIn_0.15s_ease-out]"
                >
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Filters</span>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] text-gray-400 font-semibold">Assigned Agent</span>
                      <select
                        value={selectedAgentFilter}
                        onChange={(e) => setSelectedAgentFilter(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs bg-white"
                      >
                        <option value="all">All Agents</option>
                        <option value="Agent Priya">Agent Priya</option>
                        <option value="Agent Raj">Agent Raj</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] text-gray-400 font-semibold">Priority</span>
                      <select
                        value={selectedPriorityFilter}
                        onChange={(e) => setSelectedPriorityFilter(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs bg-white"
                      >
                        <option value="all">All Priorities</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 mt-3 pt-2.5 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedAgentFilter("all");
                        setSelectedPriorityFilter("all");
                        setActiveFilterDropOpen(false);
                      }}
                      className="text-[10.5px] font-bold text-red-500 hover:underline bg-transparent border-none cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sort Toggle */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSortDropOpen(!activeSortDropOpen);
                  setActiveFilterDropOpen(false);
                }}
                className={`p-2 border rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-white ${
                  activeSortDropOpen ? "border-[#1d6fa4] text-[#1d6fa4]" : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <ArrowUpDown size={15} />
              </button>

              {activeSortDropOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-150 py-1.5 z-50 animate-[zoomIn_0.15s_ease-out]"
                >
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block px-3.5 mb-1">Sort Options</span>
                  {[
                    { id: "newest", label: "Newest first" },
                    { id: "oldest", label: "Oldest first" },
                    { id: "value", label: "Highest Value" },
                    { id: "days", label: "Days in Stage" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSortBy(opt.id as typeof sortBy);
                        setActiveSortDropOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-1.5 hover:bg-gray-50 text-xs font-semibold border-none cursor-pointer ${
                        sortBy === opt.id ? "text-[#1d6fa4] bg-blue-50/20" : "text-gray-600 bg-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View Mode Toggle Group */}
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden shrink-0">
              <button
                onClick={() => setViewMode("kanban")}
                className={`p-1.5 flex items-center justify-center cursor-pointer border-none transition-all ${
                  viewMode === "kanban" ? "bg-gray-100 text-gray-800" : "bg-white text-gray-400 hover:text-gray-700"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 flex items-center justify-center cursor-pointer border-none transition-all ${
                  viewMode === "list" ? "bg-gray-100 text-gray-800" : "bg-white text-gray-400 hover:text-gray-700"
                }`}
              >
                <List size={15} />
              </button>
            </div>

            {/* Solid Action Button */}
            <button
              onClick={() => setIsAddDealOpen(true)}
              className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer"
            >
              <Plus size={14} />
              Add Deal
            </button>
          </div>
        </div>

      </div>

      {/* SECTION 2 — STATS ROW */}
      <div className="grid grid-cols-5 divide-x divide-gray-100 border-b border-gray-100 shrink-0 bg-white select-none">
        
        {/* Total Deals */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">Total Deals</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">{stats.totalCount}</span>
            <span className="text-[10px] text-gray-400 font-medium">active deals</span>
          </div>
        </div>

        {/* Total Value */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">Total Value</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">₹{stats.totalVal}L</span>
            <span className="text-[10px] text-[#1d6fa4] font-medium">pipeline value</span>
          </div>
        </div>

        {/* Won value */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">Won This Month</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-bold text-[#173404] leading-tight">{stats.wonCount}</span>
            <span className="text-[10px] text-emerald-600 font-semibold">(₹{stats.wonVal}L val)</span>
          </div>
        </div>

        {/* Average size */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">Avg Deal Size</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">₹{stats.avgDealSize}</span>
          </div>
        </div>

        {/* Conversion rate */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">Conversion Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-bold text-emerald-600 leading-tight">{stats.convRate}%</span>
            <span className="text-[10px] text-gray-400 font-medium">lead to won</span>
          </div>
        </div>

      </div>

      {/* SECTION 3 — VIEWS (Kanban vs List) */}
      <div className="flex-1 min-h-0 bg-gray-50/50 relative">
        
        {viewMode === "kanban" ? (
          
          /* KANBAN BOARD VIEW */
          <div className="absolute inset-0 flex gap-3.5 p-4 overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-h-1.5 select-none">
            {STAGE_CONFIGS.map((stage) => {
              const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
              const columnTotalValLakhs = stageDeals.reduce((sum, d) => sum + d.dealValue, 0) / 100000;
              
              return (
                <div
                  key={stage.id}
                  className="w-[240px] shrink-0 flex flex-col h-full bg-white rounded-xl border border-gray-150 overflow-hidden relative shadow-xs"
                >
                  {/* Column Header */}
                  <div
                    style={{ borderTopColor: stage.color }}
                    className="p-3 px-3.5 border-b border-gray-100 bg-white border-top-3 flex items-center justify-between shrink-0"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[12px] font-bold text-gray-800 truncate" title={stage.name}>
                        {stage.name}
                      </span>
                      <span
                        style={{
                          backgroundColor: `${stage.color}18`, // opacity 10%
                          color: stage.color,
                        }}
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                      >
                        {stageDeals.length}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-gray-400 font-semibold">
                        ₹{columnTotalValLakhs.toFixed(1)}L
                      </span>
                      <button
                        onClick={() => {
                          setAddStage(stage.id);
                          setIsAddDealOpen(true);
                        }}
                        className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer flex items-center justify-center p-0.5"
                      >
                        <PlusCircle size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Column Body scroll */}
                  <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2.5 scrollbar-thin scrollbar-w-1">
                    {stageDeals.length === 0 ? (
                      <div className="flex-1 border-2 border-dashed border-gray-150 rounded-lg p-5 flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] text-gray-300 font-bold mb-1 block">No deals</span>
                        <button
                          onClick={() => {
                            setAddStage(stage.id);
                            setIsAddDealOpen(true);
                          }}
                          className="text-[#1d6fa4] hover:underline font-bold text-[10px] border-none bg-transparent cursor-pointer"
                        >
                          Add Deal Link
                        </button>
                      </div>
                    ) : (
                      stageDeals.map((deal) => {
                        
                        // Days age color trigger
                        let ageColorClass = "text-gray-400";
                        if (deal.daysInStage > 14) ageColorClass = "text-red-500 font-semibold";
                        else if (deal.daysInStage > 7) ageColorClass = "text-amber-500 font-semibold";

                        // Check Priority Dot
                        let priorityDotColor = "#6B7280";
                        if (deal.priority === "high") priorityDotColor = "#A32D2D";
                        else if (deal.priority === "medium") priorityDotColor = "#D97706";

                        return (
                          <div
                            key={deal.id}
                            onClick={() => {
                              setActiveDetailLead(deal);
                            }}
                            className="bg-white border border-gray-150 rounded-lg p-3 cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-150 relative group"
                          >
                            {/* Row 1: Name + Priority dot */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-gray-900 truncate">
                                {deal.leadName}
                              </span>
                              <span
                                style={{ backgroundColor: priorityDotColor }}
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                title={`Priority: ${deal.priority}`}
                              ></span>
                            </div>

                            {/* Row 2: Location + Size */}
                            <div className="flex items-center justify-between gap-1.5 mt-1.5 text-[10px]">
                              <span className="text-gray-400 font-medium truncate flex items-center gap-0.5">
                                <MapPin size={9} />
                                {deal.location}
                              </span>
                              <span className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-bold">
                                {deal.systemSize}
                              </span>
                            </div>

                            {/* Row 3: Deal Value */}
                            <div className="text-xs font-bold text-[#173404] mt-2">
                              ₹{deal.dealValue.toLocaleString("en-IN")}
                            </div>

                            {/* Row 4: Sub status select button pill */}
                            <div className="mt-2.5 relative select-none">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSubStatusDrop(activeSubStatusDrop === deal.id ? null : deal.id);
                                  setActiveMoveDrop(null);
                                  setActiveCardActionsDrop(null);
                                }}
                                className={`w-full py-1 px-2.5 rounded-full border text-[10px] font-bold flex items-center justify-between gap-2.5 transition-colors cursor-pointer capitalize ${getSubStatusColorClass(
                                  deal.subStatus
                                )}`}
                              >
                                <span>{deal.subStatus}</span>
                                <ChevronDown size={10} className="shrink-0" />
                              </button>

                              {/* Dropdown Options */}
                              {activeSubStatusDrop === deal.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-1"
                                >
                                  {stage.subStatuses.map((sub) => (
                                    <button
                                      key={sub}
                                      onClick={() => {
                                        setDeals((prev) =>
                                          prev.map((d) => (d.id === deal.id ? { ...d, subStatus: sub } : d))
                                        );
                                        triggerToast(`Sub-status updated to ${sub}`);
                                        setActiveSubStatusDrop(null);
                                      }}
                                      className="w-full text-left px-3.5 py-1.5 hover:bg-gray-50 text-[10px] font-semibold text-gray-700 bg-white border-none cursor-pointer"
                                    >
                                      {sub}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Row 5: Agent Avatar + Days age */}
                            <div className="flex items-center justify-between border-t border-gray-50 pt-2 mt-2.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <div
                                  style={{
                                    backgroundColor: deal.assignedTo.avatarBg,
                                    color: deal.assignedTo.avatarColor,
                                  }}
                                  className="w-[18px] h-[18px] rounded-full flex items-center justify-center font-bold text-[8px] shrink-0"
                                >
                                  {getInitials(deal.assignedTo.name)}
                                </div>
                                <span className="text-[10px] text-gray-500 font-medium truncate">
                                  {deal.assignedTo.name}
                                </span>
                              </div>

                              <div className={`flex items-center gap-1 text-[10px] ${ageColorClass}`}>
                                <Clock size={10} className="shrink-0" />
                                <span>{deal.daysInStage} days</span>
                              </div>
                            </div>

                            {/* Row 6: Materials recorded badge or Record Button */}
                            {deal.stage === "install_status" && deal.subStatus === "Completed" && (
                              <div className="mt-2.5 pt-2 border-t border-gray-50 flex justify-center">
                                {deal.materialsRecorded ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5">
                                    <Check size={9} />
                                    Materials Recorded ✓
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      
                                      // Prepopulate materials table based on system size
                                      const sizeKw = parseFloat(deal.systemSize) || 5;
                                      const plannedPanels = Math.ceil(sizeKw * 1.8);
                                      const plannedInverter = 1;
                                      const plannedCable = Math.ceil(sizeKw * 12);
                                      const plannedMounting = Math.ceil(sizeKw / 5);
                                      const plannedEarthing = Math.ceil(sizeKw / 3);

                                      const items: MaterialItem[] = [
                                        {
                                          name: "Fuji Monocrystalline Solar Panel 550W",
                                          category: "Panel",
                                          unit: "Nos",
                                          qtyPlanned: plannedPanels,
                                          qtyUsed: plannedPanels,
                                          notes: "",
                                        },
                                        {
                                          name: "Fuji Hybrid Solar Inverter 5kW",
                                          category: "Inverter",
                                          unit: "Nos",
                                          qtyPlanned: plannedInverter,
                                          qtyUsed: plannedInverter,
                                          notes: "",
                                        },
                                        {
                                          name: "Solar DC Cable 4mm (Red)",
                                          category: "Cable",
                                          unit: "Metres",
                                          qtyPlanned: plannedCable,
                                          qtyUsed: plannedCable,
                                          notes: "",
                                        },
                                        {
                                          name: "Solar DC Cable 4mm (Black)",
                                          category: "Cable",
                                          unit: "Metres",
                                          qtyPlanned: plannedCable,
                                          qtyUsed: plannedCable,
                                          notes: "",
                                        },
                                        {
                                          name: "Aluminum Rail Structure Set",
                                          category: "Mounting",
                                          unit: "Sets",
                                          qtyPlanned: plannedMounting,
                                          qtyUsed: plannedMounting,
                                          notes: "",
                                        },
                                        {
                                          name: "Earthing Rod Copper 1.2m",
                                          category: "Earthing",
                                          unit: "Nos",
                                          qtyPlanned: plannedEarthing,
                                          qtyUsed: plannedEarthing,
                                          notes: "",
                                        },
                                      ];
                                      setMaterialsList(items);
                                      setInstallerNotes("");
                                      setActiveMaterialsDeal(deal);
                                    }}
                                    className="w-full py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                  >
                                    <Wrench size={10} />
                                    Record Materials Used
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Actions overlay strip on hover */}
                            <div className="absolute inset-x-0 bottom-0 bg-white/95 border-t border-gray-100 p-2 flex items-center justify-between rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none group-hover:pointer-events-auto shadow-xs">
                              
                              {/* Move dropdown button */}
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMoveDrop(activeMoveDrop === deal.id ? null : deal.id);
                                    setActiveSubStatusDrop(null);
                                    setActiveCardActionsDrop(null);
                                  }}
                                  className="px-2 py-1 bg-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10 hover:bg-[#1d6fa4]/15 text-[10px] font-bold rounded flex items-center gap-0.5 cursor-pointer"
                                >
                                  Move to →
                                </button>

                                {/* Stages Drop list */}
                                {activeMoveDrop === deal.id && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute bottom-full left-0 mb-1 w-44 bg-white rounded-lg shadow-lg border border-gray-150 py-1.5 z-9990 max-h-48 overflow-y-auto"
                                  >
                                    {STAGE_CONFIGS.map((stg) => {
                                      const isCurrent = stg.id === deal.stage;
                                      return (
                                        <button
                                          key={stg.id}
                                          disabled={isCurrent}
                                          onClick={() => {
                                            handleMoveStage(deal.id, stg.id);
                                            setActiveMoveDrop(null);
                                          }}
                                          className={`w-full text-left px-3 py-1.5 text-[10.5px] font-semibold border-none cursor-pointer flex items-center justify-between ${
                                            isCurrent
                                              ? "text-gray-300 bg-gray-50 cursor-not-allowed"
                                              : "text-gray-600 hover:bg-gray-50 bg-white"
                                          }`}
                                        >
                                          {stg.name}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* WhatsApp/Call action buttons */}
                              <div className="flex items-center gap-1">
                                <a
                                  href={`https://wa.me/${deal.phone.replace(/[^0-9]/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  title="WhatsApp Chat"
                                  className="w-5.5 h-5.5 border border-gray-200 hover:bg-gray-50 text-[#25D366] rounded flex items-center justify-center transition-colors"
                                >
                                  <MessageCircle size={10} />
                                </a>
                                <a
                                  href={`tel:${deal.phone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  title="Call Phone"
                                  className="w-5.5 h-5.5 border border-gray-200 hover:bg-gray-50 text-blue-500 rounded flex items-center justify-center transition-colors"
                                >
                                  <Phone size={10} />
                                </a>
                                
                                {/* More Actions */}
                                <div className="relative">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveCardActionsDrop(activeCardActionsDrop === deal.id ? null : deal.id);
                                      setActiveSubStatusDrop(null);
                                      setActiveMoveDrop(null);
                                    }}
                                    className="w-5.5 h-5.5 border border-gray-200 hover:bg-gray-50 text-gray-400 rounded flex items-center justify-center cursor-pointer bg-white"
                                  >
                                    <MoreHorizontal size={10} />
                                  </button>

                                  {activeCardActionsDrop === deal.id && (
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      className="absolute right-0 bottom-full mb-1 w-32 bg-white rounded-lg shadow-lg border border-gray-150 py-1.5 z-9990"
                                    >
                                      <button
                                        onClick={() => {
                                          setActiveDetailLead(deal);
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[10px] font-semibold text-gray-700 bg-white border-none cursor-pointer"
                                      >
                                        Edit Details
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (confirm(`Delete deal for ${deal.leadName}?`)) {
                                            setDeals((prev) => prev.filter((d) => d.id !== deal.id));
                                            triggerToast("Deal deleted", "error");
                                          }
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[10px] font-semibold text-red-500 bg-white border-none cursor-pointer"
                                      >
                                        Delete Deal
                                      </button>
                                    </div>
                                  )}
                                </div>

                              </div>

                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          
          /* LIST VIEW */
          <div className="absolute inset-0 overflow-auto">
            
            {/* Bulk actions bar on row checked selections */}
            {selectedDealIds.size > 0 && (
              <div className="bg-[#1d6fa4] text-white px-6 py-2.5 flex items-center justify-between z-20 shadow-md animate-in slide-in-from-top duration-200">
                <div className="flex items-center gap-6">
                  <span className="text-[13px] font-bold">{selectedDealIds.size} Selected</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        alert(`Assigning Agent for ${selectedDealIds.size} deals`);
                        clearSelection();
                      }}
                      className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg border-none cursor-pointer"
                    >
                      Assign Agent
                    </button>
                    <button
                      onClick={() => {
                        alert(`Exporting ${selectedDealIds.size} deals`);
                        clearSelection();
                      }}
                      className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg border-none cursor-pointer"
                    >
                      Export
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${selectedDealIds.size} deals?`)) {
                          setDeals((prev) => prev.filter((d) => !selectedDealIds.has(d.id)));
                          triggerToast(`${selectedDealIds.size} deals deleted`, "error");
                          clearSelection();
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg border-none cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <button
                  onClick={clearSelection}
                  className="text-white hover:text-white/80 font-bold text-xs bg-transparent border-none cursor-pointer py-1 px-3"
                >
                  Clear selection
                </button>
              </div>
            )}

            <table className="w-full text-left border-collapse table-fixed select-none">
              <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="w-[36px] py-3 pl-4">
                    <input
                      type="checkbox"
                      checked={filteredDeals.length > 0 && filteredDeals.every((d) => selectedDealIds.has(d.id))}
                      onChange={toggleAllRows}
                      className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                    />
                  </th>
                  <th className="w-[180px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Lead Name</th>
                  <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Location</th>
                  <th className="w-[90px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">System Size</th>
                  <th className="w-[140px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Stage</th>
                  <th className="w-[120px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Sub-status</th>
                  <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Deal Value</th>
                  <th className="w-[110px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Assigned To</th>
                  <th className="w-[90px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Age</th>
                  <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">Follow-up</th>
                  <th className="w-[120px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredDeals.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-10 text-center text-xs text-gray-400 font-medium bg-white">
                      No matching deals found in list view.
                    </td>
                  </tr>
                ) : (
                  filteredDeals.map((deal) => {
                    const isSelected = selectedDealIds.has(deal.id);
                    const initials = getInitials(deal.leadName);
                    const agentInitials = getInitials(deal.assignedTo.name);
                    const stageConf = STAGE_CONFIGS.find((s) => s.id === deal.stage) || { name: deal.stage, color: "#6B7280" };

                    // Age styling
                    let ageClass = "text-gray-600";
                    if (deal.daysInStage > 14) ageClass = "text-red-600 font-bold";
                    else if (deal.daysInStage > 7) ageClass = "text-amber-600 font-bold";

                    return (
                      <tr
                        key={deal.id}
                        onClick={() => setActiveDetailLead(deal)}
                        className={`hover:bg-gray-50/80 transition-colors duration-150 cursor-pointer ${
                          isSelected ? "bg-[#E6F1FB] hover:bg-[#D5E8FA]" : ""
                        }`}
                      >
                        {/* Checkbox */}
                        <td
                          className="py-2.5 pl-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRowSelect(deal.id);
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                          />
                        </td>

                        {/* Name Info */}
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-3">
                            <div
                              style={{ backgroundColor: deal.assignedTo.avatarBg, color: deal.assignedTo.avatarColor }}
                              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0"
                            >
                              {initials}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-semibold text-gray-900 truncate">{deal.leadName}</span>
                              <span className="text-[10px] text-gray-400 font-medium">{deal.phone}</span>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="py-2.5 px-3 text-xs font-medium text-gray-700">{deal.location}</td>

                        {/* Size */}
                        <td className="py-2.5 px-3 text-xs font-semibold text-gray-700">{deal.systemSize}</td>

                        {/* Stage badge pill */}
                        <td className="py-2.5 px-3">
                          <span
                            style={{ backgroundColor: `${stageConf.color}15`, color: stageConf.color }}
                            className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                          >
                            {stageConf.name}
                          </span>
                        </td>

                        {/* Sub-status pill */}
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getSubStatusColorClass(
                            deal.subStatus
                          )}`}>
                            {deal.subStatus}
                          </span>
                        </td>

                        {/* Value */}
                        <td className="py-2.5 px-3 text-xs font-semibold text-[#173404]">
                          ₹{deal.dealValue.toLocaleString("en-IN")}
                        </td>

                        {/* Assigned To */}
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div
                              style={{ backgroundColor: deal.assignedTo.avatarBg, color: deal.assignedTo.avatarColor }}
                              className="w-5.5 h-5.5 rounded-full flex items-center justify-center font-bold text-[9px] shrink-0"
                            >
                              {agentInitials}
                            </div>
                            <span className="text-[11px] text-gray-700 font-semibold truncate">{deal.assignedTo.name}</span>
                          </div>
                        </td>

                        {/* Age */}
                        <td className={`py-2.5 px-3 text-xs font-medium ${ageClass}`}>{deal.daysInStage} days</td>

                        {/* Follow-up */}
                        <td className="py-2.5 px-3 text-xs font-medium text-gray-500">{deal.followUpDate}</td>

                        {/* Actions */}
                        <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            <a
                              href={`https://wa.me/${deal.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Message on WhatsApp"
                              className="w-6.5 h-6.5 border border-gray-200 hover:bg-gray-100 rounded-lg text-[#25D366] flex items-center justify-center shrink-0"
                            >
                              <MessageCircle size={12} />
                            </a>
                            <a
                              href={`tel:${deal.phone}`}
                              title="Call Phone"
                              className="w-6.5 h-6.5 border border-gray-200 hover:bg-gray-100 rounded-lg text-blue-500 flex items-center justify-center shrink-0"
                            >
                              <Phone size={12} />
                            </a>
                            <button
                              onClick={() => {
                                const targetConfig = STAGE_CONFIGS.find((s) => s.id !== deal.stage);
                                if (targetConfig) {
                                  handleMoveStage(deal.id, targetConfig.id);
                                }
                              }}
                              className="px-1.5 py-0.5 border border-gray-200 hover:bg-gray-100 text-[10px] font-bold text-gray-500 hover:text-gray-700 rounded-lg cursor-pointer bg-white shrink-0"
                            >
                              Move Stage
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
        )}

      </div>

      {/* TOAST POPUP NOTIFICATIONS CONTAINER */}
      <div className="fixed bottom-4 right-4 z-9999 flex flex-col gap-2 pointer-events-none select-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              borderLeftColor:
                t.type === "success" ? "#16A34A" : t.type === "warning" ? "#D97706" : "#DC2626",
            }}
            className="pointer-events-auto bg-[#1a1a2e] text-white rounded-lg p-3.5 px-4.5 shadow-lg border-l-4 text-xs font-semibold min-w-[220px] flex items-center justify-between gap-4 animate-[slideLeft_0.2s_ease-out]"
          >
            <span>{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((toast) => toast.id !== t.id))}
              className="text-gray-400 hover:text-white bg-transparent border-none cursor-pointer p-0.5"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* DIALOG MODAL — ADD DEAL */}
      {isAddDealOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900 m-0">Add New Deal</h3>
              <button
                onClick={() => setIsAddDealOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddDealSubmit} className="p-5 flex flex-col gap-4">
              
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Lead Name *</label>
                <input
                  type="text"
                  required
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="e.g. +91 99999 88888"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Location</label>
                  <input
                    type="text"
                    value={addLocation}
                    onChange={(e) => setAddLocation(e.target.value)}
                    placeholder="e.g. Chennai"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">System Size</label>
                  <select
                    value={addSystemSize}
                    onChange={(e) => setAddSystemSize(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {["3 kW", "5 kW", "8 kW", "10 kW", "12 kW", "15 kW"].map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Deal Value (₹) *</label>
                  <input
                    type="number"
                    required
                    value={addDealValue}
                    onChange={(e) => setAddDealValue(e.target.value)}
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Pipeline Stage</label>
                  <select
                    value={addStage}
                    onChange={(e) => setAddStage(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {STAGE_CONFIGS.map((stg) => (
                      <option key={stg.id} value={stg.id}>{stg.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Assign Agent</label>
                <select
                  value={addAgent}
                  onChange={(e) => setAddAgent(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                >
                  <option value="Agent Priya">Agent Priya</option>
                  <option value="Agent Raj">Agent Raj</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddDealOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg font-semibold text-xs border-none cursor-pointer"
                >
                  Save Deal
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DIALOG MODAL — RECORD MATERIALS USED */}
      {isLogMaterialsOpen && activeMaterialsDeal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out] flex flex-col max-h-[85vh]">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
              <h3 className="text-sm font-bold text-gray-900 m-0">
                Record Materials — {activeMaterialsDeal.leadName}
              </h3>
              <button
                onClick={() => setActiveMaterialsDeal(null)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleMaterialsSubmit} className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 min-h-0">
              
              {/* 1. Project Summary Read-Only Strip */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 grid grid-cols-5 gap-3.5 text-xs text-gray-500 font-medium shrink-0">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">Lead Name</span>
                  <span className="text-gray-800 font-semibold">{activeMaterialsDeal.leadName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">Location</span>
                  <span className="text-gray-800 font-semibold">{activeMaterialsDeal.location}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">System Size</span>
                  <span className="text-gray-800 font-bold">{activeMaterialsDeal.systemSize}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">Agent Assigned</span>
                  <span className="text-gray-800 font-semibold">{activeMaterialsDeal.assignedTo.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">Follow-up Date</span>
                  <span className="text-gray-800 font-semibold">{activeMaterialsDeal.followUpDate}</span>
                </div>
              </div>

              {/* 2. Materials Table */}
              <div className="flex-1 border border-gray-200 rounded-lg overflow-auto min-h-[200px]">
                <table className="w-full text-left border-collapse table-fixed">
                  <thead className="sticky top-0 bg-gray-50 border-b border-gray-200 z-10 text-[10.5px] uppercase font-bold tracking-wider text-gray-400 select-none">
                    <tr>
                      <th className="w-[280px] p-2.5 pl-4">Material Name</th>
                      <th className="w-[110px] p-2.5">Category</th>
                      <th className="w-[80px] p-2.5 text-center">Unit</th>
                      <th className="w-[100px] p-2.5 text-center">Planned Qty</th>
                      <th className="w-[100px] p-2.5 text-center">Used Qty</th>
                      <th className="w-[90px] p-2.5 text-center">Variance</th>
                      <th className="w-[180px] p-2.5">Notes</th>
                      <th className="w-[45px] p-2.5 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 text-xs">
                    {materialsList.map((row, idx) => {
                      const variance = row.qtyPlanned - row.qtyUsed;
                      
                      return (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          {/* Material Catalog select */}
                          <td className="p-2 pl-4">
                            <select
                              value={row.name}
                              onChange={(e) => {
                                const catItem = MATERIAL_CATALOG.find((m) => m.name === e.target.value);
                                if (catItem) {
                                  setMaterialsList((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, name: catItem.name, category: catItem.category, unit: catItem.unit }
                                        : r
                                    )
                                  );
                                }
                              }}
                              className="w-full border border-gray-200 rounded px-2.5 py-1 bg-white"
                            >
                              {MATERIAL_CATALOG.map((c) => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                              ))}
                            </select>
                          </td>

                          {/* Category */}
                          <td className="p-2 font-semibold text-gray-500 capitalize">{row.category}</td>

                          {/* Unit */}
                          <td className="p-2 text-center text-gray-600 font-medium">{row.unit}</td>

                          {/* Qty Planned */}
                          <td className="p-2 text-center font-bold text-gray-700">{row.qtyPlanned}</td>

                          {/* Qty Used input */}
                          <td className="p-2">
                            <input
                              type="number"
                              min="0"
                              value={row.qtyUsed}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                setMaterialsList((prev) =>
                                  prev.map((r, i) => (i === idx ? { ...r, qtyUsed: val } : r))
                                );
                              }}
                              className="w-full border border-gray-200 rounded px-2 py-0.5 text-center font-semibold text-gray-800"
                            />
                          </td>

                          {/* Variance */}
                          <td className={`p-2 text-center font-bold ${variance < 0 ? "text-red-500" : variance > 0 ? "text-amber-500" : "text-emerald-500"}`}>
                            {variance}
                          </td>

                          {/* Notes */}
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.notes}
                              onChange={(e) => {
                                setMaterialsList((prev) =>
                                  prev.map((r, i) => (i === idx ? { ...r, notes: e.target.value } : r))
                                );
                              }}
                              placeholder="Remarks"
                              className="w-full border border-gray-200 rounded px-2 py-0.5 placeholder-gray-300"
                            />
                          </td>

                          {/* Action remove row */}
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setMaterialsList((prev) => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-gray-400 hover:text-red-500 bg-transparent border-none cursor-pointer"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Add Row table footer CTA */}
              <div className="flex justify-start shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const defaultItem = MATERIAL_CATALOG[0];
                    setMaterialsList((prev) => [
                      ...prev,
                      {
                        name: defaultItem.name,
                        category: defaultItem.category,
                        unit: defaultItem.unit,
                        qtyPlanned: 0,
                        qtyUsed: 0,
                        notes: "",
                      },
                    ]);
                  }}
                  className="px-3 py-1.5 border border-[#1d6fa4] hover:bg-blue-50/30 text-[#1d6fa4] text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer bg-white"
                >
                  <Plus size={12} />
                  Add Material Row
                </button>
              </div>

              {/* 3. Reconciliation Summary */}
              <div className="grid grid-cols-2 gap-5 pt-3 border-t border-gray-100 shrink-0">
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Reconciliation Indicators</span>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold">
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5">
                      <span className="block text-gray-400 text-[9px] uppercase font-bold mb-0.5">Total</span>
                      <span className="text-gray-800 font-bold">{reconciliationSummary.totalItems}</span>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg p-2.5">
                      <span className="block text-emerald-500 text-[9px] uppercase font-bold mb-0.5">Matched</span>
                      <span className="font-bold">{reconciliationSummary.matched}</span>
                    </div>
                    <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-2.5">
                      <span className="block text-red-500 text-[9px] uppercase font-bold mb-0.5">Overused</span>
                      <span className="font-bold">{reconciliationSummary.overUsed}</span>
                    </div>
                    <div className="bg-amber-50 border border-amber-100 text-amber-700 rounded-lg p-2.5">
                      <span className="block text-amber-500 text-[9px] uppercase font-bold mb-0.5">Underused</span>
                      <span className="font-bold">{reconciliationSummary.underUsed}</span>
                    </div>
                  </div>
                </div>

                {/* Sign-off installer notes */}
                <div className="flex flex-col gap-1 shrink-0">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Installer Sign-Off Remarks</label>
                  <textarea
                    rows={2}
                    value={installerNotes}
                    onChange={(e) => setInstallerNotes(e.target.value)}
                    placeholder="Enter installer remarks or reconciliation notes..."
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* 4. Footer */}
              <div className="flex items-center justify-end gap-3 pt-3.5 border-t border-gray-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveMaterialsDeal(null)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg font-semibold text-xs border-none cursor-pointer"
                >
                  Submit & Close
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DRAWER — LEAD PROFILE SIDE DRAWER */}
      {activeDetailLead && (
        <div className="fixed inset-0 z-9990 flex justify-end">
          {/* Drawer backdrop overlay */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
            onClick={() => setActiveDetailLead(null)}
          ></div>

          {/* Drawer Panel */}
          <div className="relative w-full max-w-sm h-full bg-white border-l border-gray-200 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
            
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
              <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
                Deal Details Panel
              </span>
              <button
                onClick={() => setActiveDetailLead(null)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1 flex items-center justify-center rounded-lg hover:bg-gray-150"
              >
                <X size={16} />
              </button>
            </div>

            {/* Drawer Content Area */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-none">
              
              {/* Profile Card Summary */}
              <div className="flex items-center gap-3.5 pb-5 border-b border-gray-100">
                <div
                  style={{ backgroundColor: activeDetailLead.assignedTo.avatarBg, color: activeDetailLead.assignedTo.avatarColor }}
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm"
                >
                  {getInitials(activeDetailLead.leadName)}
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 m-0 truncate">
                    {activeDetailLead.leadName}
                  </h3>
                  <span className="text-xs text-gray-400 mt-0.5 font-medium">
                    {activeDetailLead.phone}
                  </span>
                </div>
              </div>

              {/* Status Update Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Update Pipeline Stage
                </label>
                <select
                  value={activeDetailLead.stage}
                  onChange={(e) => handleMoveStage(activeDetailLead.id, e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 font-semibold cursor-pointer focus:border-[#1d6fa4] transition-colors"
                >
                  {STAGE_CONFIGS.map((stg) => (
                    <option key={stg.id} value={stg.id}>
                      {stg.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Details Fields list */}
              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
                  Deal Parameters
                </h4>
                
                {/* Field Location */}
                <div className="flex items-start gap-3 text-xs">
                  <MapPin size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Location</span>
                    <input
                      type="text"
                      value={activeDetailLead.location}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, location: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, location: val } : null));
                      }}
                      className="px-2 py-1 rounded border border-gray-200 outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                    />
                  </div>
                </div>

                {/* Field System Size */}
                <div className="flex items-start gap-3 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-0.5 select-none">kW</div>
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">System Size</span>
                    <select
                      value={activeDetailLead.systemSize}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, systemSize: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, systemSize: val } : null));
                      }}
                      className="px-2 py-1 rounded border border-gray-200 bg-white outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5 cursor-pointer"
                    >
                      {["3 kW", "5 kW", "8 kW", "10 kW", "12 kW", "15 kW"].map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Deal Value */}
                <div className="flex items-start gap-3 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-0.5 select-none">₹</div>
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Deal Value</span>
                    <input
                      type="number"
                      value={activeDetailLead.dealValue}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, dealValue: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, dealValue: val } : null));
                      }}
                      className="px-2 py-1 rounded border border-gray-200 outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                    />
                  </div>
                </div>

                {/* Field Assigned Agent */}
                <div className="flex items-start gap-3 text-xs">
                  <User size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Assigned Agent</span>
                    <select
                      value={activeDetailLead.assignedTo.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        const avatarBg = val === "Agent Priya" ? "#F0FDF4" : "#E0F2FE";
                        const avatarColor = val === "Agent Priya" ? "#15803D" : "#0369A1";
                        setDeals((prev) =>
                          prev.map((d) => (d.id === activeDetailLead.id ? { ...d, assignedTo: { name: val, avatarBg, avatarColor } } : d))
                        );
                        setActiveDetailLead((prev) =>
                          prev ? { ...prev, assignedTo: { name: val, avatarBg, avatarColor } } : null
                        );
                      }}
                      className="px-2 py-1 rounded border border-gray-200 bg-white outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5 cursor-pointer"
                    >
                      <option value="Agent Priya">Agent Priya</option>
                      <option value="Agent Raj">Agent Raj</option>
                    </select>
                  </div>
                </div>

                {/* Field Follow-up Date */}
                <div className="flex items-start gap-3 text-xs">
                  <Calendar size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Follow-Up Date</span>
                    <input
                      type="date"
                      value={activeDetailLead.followUpDate}
                      onChange={(e) => {
                        const val = e.target.value || "";
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, followUpDate: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, followUpDate: val } : null));
                      }}
                      className="px-2 py-1 rounded border border-gray-200 outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Drawer Actions Footer */}
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2.5 bg-gray-50 shrink-0">
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${activeDetailLead.leadName}?`)) {
                    setDeals((prev) => prev.filter((d) => d.id !== activeDetailLead.id));
                    triggerToast("Deal deleted", "error");
                    setActiveDetailLead(null);
                  }
                }}
                className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer bg-white"
              >
                <Trash2 size={13} />
                Delete Deal
              </button>
              <button
                onClick={() => setActiveDetailLead(null)}
                className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg font-semibold text-xs border-none cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Wrapper state helper to rename log materials flag
const isLogMaterialsOpen = true;