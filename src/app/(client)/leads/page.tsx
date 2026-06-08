"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Plus,
  Table,
  Grid,
  Phone,
  MessageCircle,
  MoreHorizontal,
  X,
  Calendar,
  MapPin,
  User,
  Clock,
  Trash2,
} from "lucide-react";

interface Lead {
  id: number;
  name: string;
  phone: string;
  location: string;
  systemSize: string;
  source: "Facebook" | "Google" | "Referral" | "Website" | "Walk-in";
  status: "new" | "contacted" | "sitevisit" | "quoted" | "negotiation" | "won" | "lost";
  assignedTo: {
    name: string;
    avatarBg: string;
    avatarColor: string;
  };
  followUpDate: string | "Done" | null;
  lastActivity: string;
  avatarBg: string;
  avatarColor: string;
}

const INITIAL_LEADS: Lead[] = [
  {
    id: 1,
    name: "Umar Farooq",
    phone: "+91 98765 43210",
    location: "Chennai",
    systemSize: "5 kW",
    source: "Facebook",
    status: "new",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    followUpDate: "2026-06-08", // Today
    lastActivity: "2h ago",
    avatarBg: "#FEE2E2",
    avatarColor: "#991B1B",
  },
  {
    id: 2,
    name: "Ananya Sharma",
    phone: "+91 91234 56789",
    location: "Mumbai",
    systemSize: "10 kW",
    source: "Google",
    status: "sitevisit",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    followUpDate: "2026-06-09",
    lastActivity: "4h ago",
    avatarBg: "#E0F2FE",
    avatarColor: "#0369A1",
  },
  {
    id: 3,
    name: "Amit Patel",
    phone: "+91 99887 76655",
    location: "Ahmedabad",
    systemSize: "3 kW",
    source: "Referral",
    status: "quoted",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    followUpDate: "2026-06-07", // Overdue
    lastActivity: "1d ago",
    avatarBg: "#FEF3C7",
    avatarColor: "#92400E",
  },
  {
    id: 4,
    name: "Deepa Krishnan",
    phone: "+91 94440 12345",
    location: "Bangalore",
    systemSize: "8 kW",
    source: "Website",
    status: "won",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    followUpDate: "Done",
    lastActivity: "2d ago",
    avatarBg: "#D1FAE5",
    avatarColor: "#065F46",
  },
  {
    id: 5,
    name: "Vikram Singh",
    phone: "+91 90000 88888",
    location: "Delhi",
    systemSize: "12 kW",
    source: "Walk-in",
    status: "negotiation",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    followUpDate: "2026-06-12",
    lastActivity: "5h ago",
    avatarBg: "#F3E8FF",
    avatarColor: "#6B21A8",
  },
  {
    id: 6,
    name: "Sunita Rao",
    phone: "+91 92222 33333",
    location: "Hyderabad",
    systemSize: "6 kW",
    source: "Google",
    status: "contacted",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    followUpDate: "2026-06-08", // Today
    lastActivity: "10m ago",
    avatarBg: "#E0F2FE",
    avatarColor: "#0369A1",
  },
  {
    id: 7,
    name: "Rajesh Verma",
    phone: "+91 93333 44444",
    location: "Pune",
    systemSize: "4 kW",
    source: "Facebook",
    status: "lost",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    followUpDate: null,
    lastActivity: "3d ago",
    avatarBg: "#F3F4F6",
    avatarColor: "#374151",
  },
  {
    id: 8,
    name: "Kavitha Reddy",
    phone: "+91 95555 66666",
    location: "Chennai",
    systemSize: "5 kW",
    source: "Referral",
    status: "new",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    followUpDate: "2026-06-15",
    lastActivity: "1d ago",
    avatarBg: "#FDF2F8",
    avatarColor: "#9D174D",
  },
  {
    id: 9,
    name: "Suresh Kumar",
    phone: "+91 96666 77777",
    location: "Madurai",
    systemSize: "15 kW",
    source: "Website",
    status: "quoted",
    assignedTo: { name: "Agent Raj", avatarBg: "#E0F2FE", avatarColor: "#0369A1" },
    followUpDate: "2026-06-06", // Overdue
    lastActivity: "6h ago",
    avatarBg: "#E0F2FE",
    avatarColor: "#0369A1",
  },
  {
    id: 10,
    name: "Divya Jain",
    phone: "+91 97777 88888",
    location: "Jaipur",
    systemSize: "7 kW",
    source: "Walk-in",
    status: "won",
    assignedTo: { name: "Agent Priya", avatarBg: "#F0FDF4", avatarColor: "#15803D" },
    followUpDate: "Done",
    lastActivity: "1w ago",
    avatarBg: "#FEF3C7",
    avatarColor: "#92400E",
  },
];

const SOURCE_COLORS = {
  Facebook: "#185FA5",
  Google: "#A32D2D",
  Referral: "#3B6D11",
  Website: "#854F0B",
  "Walk-in": "#633806",
};

const STATUS_BADGES = {
  new: { label: "New", bg: "#E6F1FB", text: "#0C447C" },
  contacted: { label: "Contacted", bg: "#FAEEDA", text: "#633806" },
  sitevisit: { label: "Site Visit", bg: "#EAF3DE", text: "#27500A" },
  quoted: { label: "Quoted", bg: "#EEEDFE", text: "#3C3489" },
  negotiation: { label: "Negotiation", bg: "#FBEAF0", text: "#72243E" },
  won: { label: "Won", bg: "#EAF3DE", text: "#173404" },
  lost: { label: "Lost", bg: "#FCEBEB", text: "#501313" },
};

const AVATAR_COLORS = [
  { bg: "#FEE2E2", text: "#991B1B" },
  { bg: "#E0F2FE", text: "#0369A1" },
  { bg: "#FEF3C7", text: "#92400E" },
  { bg: "#D1FAE5", text: "#065F46" },
  { bg: "#F3E8FF", text: "#6B21A8" },
  { bg: "#FDF2F8", text: "#9D174D" },
];

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("all");
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<number>>(new Set());
  const [activeDetailLead, setActiveDetailLead] = useState<Lead | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states for adding a lead
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newSystemSize, setNewSystemSize] = useState("5 kW");
  const [newSource, setNewSource] = useState<Lead["source"]>("Website");
  const [newStatus, setNewStatus] = useState<Lead["status"]>("new");
  const [newAgent, setNewAgent] = useState("Agent Priya");

  // Get dynamic KPI values
  const stats = useMemo(() => {
    const total = leads.length;
    const visits = leads.filter((l) => l.status === "sitevisit").length;
    const quotes = leads.filter((l) => l.status === "quoted").length;
    const wonLeads = leads.filter((l) => l.status === "won");
    const wonCount = wonLeads.length;

    const totalWonKw = wonLeads.reduce((sum, lead) => {
      const sizeNum = parseFloat(lead.systemSize) || 0;
      return sum + sizeNum;
    }, 0);
    const wonValueLakhs = (totalWonKw * 0.6).toFixed(1); // Assuming ₹0.6L per kW

    const conversionRate = total > 0 ? Math.round((wonCount / total) * 100) : 0;

    return {
      total,
      visits,
      quotes,
      wonValueLakhs,
      conversionRate,
    };
  }, [leads]);

  // Filters leads list based on search query and active status tab
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatusTab === "all" || lead.status === selectedStatusTab;

      return matchesSearch && matchesStatus;
    });
  }, [leads, searchQuery, selectedStatusTab]);

  // Initials generator
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  // Follow-up Date styles resolver
  const getFollowUpStyle = (dateStr: string | null) => {
    if (!dateStr || dateStr === "—") return { text: "—", className: "text-gray-400" };
    if (dateStr === "Done") return { text: "Done", className: "text-emerald-600 font-medium" };

    const todayStr = "2026-06-08"; // Mock current local time
    if (dateStr === todayStr) {
      return { text: "Today", className: "text-[#854F0B] font-semibold" };
    }
    if (dateStr < todayStr) {
      return { text: `Overdue`, className: "text-[#A32D2D] font-semibold" };
    }
    return { text: dateStr, className: "text-gray-500" };
  };

  // Checkbox row toggle
  const toggleRowSelect = (id: number) => {
    setSelectedLeadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Checkbox select all visible rows toggle
  const toggleAllRows = () => {
    const allVisibleSelected = filteredLeads.every((l) => selectedLeadIds.has(l.id));
    setSelectedLeadIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filteredLeads.forEach((l) => next.delete(l.id));
      } else {
        filteredLeads.forEach((l) => next.add(l.id));
      }
      return next;
    });
  };

  // Bulk bar clear selection
  const clearSelection = () => {
    setSelectedLeadIds(new Set());
  };

  // Add Lead Modal submit handler
  const handleAddLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    const randomStyle = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const newLead: Lead = {
      id: Date.now(),
      name: newName,
      phone: newPhone,
      location: newLocation || "Unknown",
      systemSize: newSystemSize,
      source: newSource,
      status: newStatus,
      assignedTo: {
        name: newAgent,
        avatarBg: newAgent === "Agent Priya" ? "#F0FDF4" : "#E0F2FE",
        avatarColor: newAgent === "Agent Priya" ? "#15803D" : "#0369A1",
      },
      followUpDate: newStatus === "won" ? "Done" : newStatus === "lost" ? null : "2026-06-10",
      lastActivity: "Just now",
      avatarBg: randomStyle.bg,
      avatarColor: randomStyle.text,
    };

    setLeads((prev) => [newLead, ...prev]);

    // Reset fields
    setNewName("");
    setNewPhone("");
    setNewLocation("");
    setNewSystemSize("5 kW");
    setNewSource("Website");
    setNewStatus("new");
    setIsAddModalOpen(false);
  };

  // Update a single lead attribute in state (used by Detail drawer)
  const updateLeadDetail = <K extends keyof Lead>(id: number, key: K, value: Lead[K]) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [key]: value } : l))
    );
    setActiveDetailLead((prev) => (prev && prev.id === id ? { ...prev, [key]: value } : prev));
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      
      {/* SECTION 1 — BULK ACTION BAR */}
      {selectedLeadIds.size > 0 && (
        <div className="bg-[#1d6fa4] text-white px-6 py-3 flex items-center justify-between z-40 transition-all shadow-md animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-6">
            <span className="text-[13px] font-bold tracking-wide">
              {selectedLeadIds.size} Selected
            </span>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => {
                  alert(`Assigning Agent for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Assign Agent
              </button>
              <button
                onClick={() => {
                  alert(`Changing Status for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Change Status
              </button>
              <button
                onClick={() => {
                  alert(`Scheduling Follow-up for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Schedule Follow-up
              </button>
              <button
                onClick={() => {
                  alert(`Exporting ${selectedLeadIds.size} selected leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Export
              </button>
            </div>
          </div>
          <button
            onClick={clearSelection}
            className="text-white hover:text-white/80 font-semibold text-xs tracking-wide bg-transparent border-none cursor-pointer py-1 px-3"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* SECTION 2 — TOP BAR */}
      <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0 bg-white">
        
        {/* ROW 1: Page Title, Search Input, and Utility Buttons */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[17px] font-medium text-gray-900 m-0">Leads</h2>
          </div>

          {/* Search bar inside input */}
          <div className="flex-1 max-w-[280px] relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, email…"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3.5 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer">
              <Filter size={15} />
            </button>
            <button className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer">
              <ArrowUpDown size={15} />
            </button>
            <button className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer">
              <Download size={15} />
            </button>
            
            {/* Primary Action Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer"
            >
              <Plus size={14} />
              Add Lead
            </button>
          </div>
        </div>

        {/* ROW 2: Status filter tabs, Lead counters, and view toggles */}
        <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
          
          {/* Status filter pill tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {["all", "new", "contacted", "sitevisit", "quoted", "won", "lost"].map((tab) => {
              const isActive = selectedStatusTab === tab;
              const count = tab === "all" ? leads.length : leads.filter((l) => l.status === tab).length;
              
              const labelMap: Record<string, string> = {
                all: "All Leads",
                new: "New",
                contacted: "Contacted",
                sitevisit: "Site Visit",
                quoted: "Quoted",
                won: "Won",
                lost: "Lost",
              };

              return (
                <button
                  key={tab}
                  onClick={() => setSelectedStatusTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-gray-100 text-gray-900 font-semibold"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-800 bg-transparent"
                  }`}
                >
                  {labelMap[tab]} <span className="text-gray-400 font-normal ml-0.5">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            <span className="text-xs text-gray-500 font-medium">
              {filteredLeads.length} leads
            </span>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button className="p-1.5 bg-gray-100 border-r border-gray-200 text-gray-700 flex items-center justify-center cursor-pointer">
                <Table size={14} />
              </button>
              <button className="p-1.5 bg-white text-gray-400 hover:text-gray-700 flex items-center justify-center cursor-pointer border-none">
                <Grid size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 3 — STATS ROW */}
      <div className="grid grid-cols-5 divide-x divide-gray-100 border-b border-gray-100 shrink-0 bg-white select-none">
        
        {/* Card 1: Total Leads */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Total Leads
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.total}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">this month</span>
          </div>
        </div>

        {/* Card 2: Site Visits */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Site Visits
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.visits}
            </span>
            <span className="text-[10px] text-amber-600 font-medium">scheduled</span>
          </div>
        </div>

        {/* Card 3: Quoted */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Quoted
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.quotes}
            </span>
            <span className="text-[10px] text-[#3c3489] font-medium">pending reply</span>
          </div>
        </div>

        {/* Card 4: Won */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Won
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {leads.filter((l) => l.status === "won").length}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">₹{stats.wonValueLakhs}L value</span>
          </div>
        </div>

        {/* Card 5: Conversion Rate */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Conversion
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.conversionRate}%
            </span>
            <span className="text-[10px] text-emerald-600 font-medium">rate</span>
          </div>
        </div>

      </div>

      {/* SECTION 4 — TABLE */}
      <div className="flex-1 min-h-0 overflow-auto bg-gray-50/50">
        <table className="w-full text-left border-collapse table-fixed select-none">
          <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
            <tr className="bg-gray-50/75 backdrop-blur-[2px]">
              {/* Checkbox Header */}
              <th className="w-[36px] py-3 pl-4">
                <input
                  type="checkbox"
                  checked={filteredLeads.length > 0 && filteredLeads.every((l) => selectedLeadIds.has(l.id))}
                  onChange={toggleAllRows}
                  className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                />
              </th>
              {/* Lead Header */}
              <th className="w-[200px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Lead
              </th>
              {/* Location Header */}
              <th className="w-[110px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Location
              </th>
              {/* System Size Header */}
              <th className="w-[90px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                System Size
              </th>
              {/* Source Header */}
              <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Source
              </th>
              {/* Status Header */}
              <th className="w-[110px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Status
              </th>
              {/* Assigned To Header */}
              <th className="w-[110px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Assigned To
              </th>
              {/* Follow-up Header */}
              <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Follow-up
              </th>
              {/* Last Activity Header */}
              <th className="w-[90px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Activity
              </th>
              {/* Actions Header */}
              <th className="w-[80px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                Actions
              </th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-gray-100 bg-white">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 text-center text-xs text-gray-400 font-medium bg-white">
                  No matching leads found.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = selectedLeadIds.has(lead.id);
                const followUp = getFollowUpStyle(lead.followUpDate);
                const statusBadge = STATUS_BADGES[lead.status] || { label: lead.status, bg: "#F3F4F6", text: "#374151" };
                const initials = getInitials(lead.name);
                const agentInitials = getInitials(lead.assignedTo.name);

                return (
                  <tr
                    key={lead.id}
                    className={`hover:bg-gray-50/80 transition-colors duration-150 cursor-pointer ${
                      isSelected ? "bg-[#E6F1FB] hover:bg-[#D5E8FA]" : ""
                    }`}
                    onClick={() => setActiveDetailLead(lead)}
                  >
                    {/* Checkbox Cell */}
                    <td
                      className="py-2.5 pl-4"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent opening detail side drawer
                        toggleRowSelect(lead.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}} // Controlled by cell click container
                        className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                      />
                    </td>

                    {/* Lead Info Cell */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: lead.avatarBg, color: lead.avatarColor }}
                          className="w-8.5 h-8.5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0"
                        >
                          {initials}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-semibold text-gray-900 truncate">
                            {lead.name}
                          </span>
                          <span className="text-[11px] text-gray-400 font-medium">
                            {lead.phone}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Location Cell */}
                    <td className="py-2.5 px-3 text-xs text-gray-700 font-medium">
                      {lead.location}
                    </td>

                    {/* System Size Cell */}
                    <td className="py-2.5 px-3 text-xs text-gray-700 font-semibold">
                      {lead.systemSize}
                    </td>

                    {/* Source Cell */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 text-xs text-gray-700 font-medium">
                        <span
                          style={{ backgroundColor: SOURCE_COLORS[lead.source] || "#000" }}
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                        ></span>
                        {lead.source}
                      </div>
                    </td>

                    {/* Status Badge Cell */}
                    <td className="py-2.5 px-3">
                      <span
                        style={{ backgroundColor: statusBadge.bg, color: statusBadge.text }}
                        className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none"
                      >
                        {statusBadge.label}
                      </span>
                    </td>

                    {/* Assigned Agent Cell */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div
                          style={{ backgroundColor: lead.assignedTo.avatarBg, color: lead.assignedTo.avatarColor }}
                          className="w-5.5 h-5.5 rounded-full flex items-center justify-center font-bold text-[9px] shrink-0"
                        >
                          {agentInitials}
                        </div>
                        <span className="text-[12px] text-gray-700 font-medium truncate">
                          {lead.assignedTo.name}
                        </span>
                      </div>
                    </td>

                    {/* Follow-up Cell */}
                    <td className={`py-2.5 px-3 text-xs font-medium ${followUp.className}`}>
                      {followUp.text}
                    </td>

                    {/* Last Activity Cell */}
                    <td className="py-2.5 px-3 text-[11px] text-gray-400 font-semibold">
                      {lead.lastActivity}
                    </td>

                    {/* Action Buttons Cell */}
                    <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={`tel:${lead.phone}`}
                          title="Call Lead"
                          className="w-6.5 h-6.5 border border-gray-200 hover:bg-gray-100 rounded-lg text-blue-500 transition-colors flex items-center justify-center shrink-0"
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Message on WhatsApp"
                          className="w-6.5 h-6.5 border border-gray-200 hover:bg-gray-100 rounded-lg text-[#25D366] transition-colors flex items-center justify-center shrink-0"
                        >
                          <MessageCircle size={13} />
                        </a>
                        <button
                          onClick={() => alert(`More actions for ${lead.name}`)}
                          className="w-6.5 h-6.5 border border-gray-200 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-transparent"
                        >
                          <MoreHorizontal size={13} />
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

      {/* MODAL — ADD LEAD */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-900 m-0">Add New Lead</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleAddLeadSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Lead Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. +91 99999 88888"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Chennai"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    System Size
                  </label>
                  <select
                    value={newSystemSize}
                    onChange={(e) => setNewSystemSize(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {["3 kW", "5 kW", "8 kW", "10 kW", "12 kW", "15 kW"].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Source
                  </label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as Lead["source"])}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {["Facebook", "Google", "Referral", "Website", "Walk-in"].map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as Lead["status"])}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {Object.entries(STATUS_BADGES).map(([key, details]) => (
                      <option key={key} value={key}>
                        {details.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Assign Agent
                </label>
                <select
                  value={newAgent}
                  onChange={(e) => setNewAgent(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                >
                  <option value="Agent Priya">Agent Priya (Won agent)</option>
                  <option value="Agent Raj">Agent Raj (Standard agent)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-lg font-semibold text-xs border-none cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER — LEAD DETAILS SIDE DRAWER */}
      {activeDetailLead && (
        <div className="fixed inset-0 z-9990 flex justify-end select-none">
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
                Lead Detail Panel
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
                  style={{ backgroundColor: activeDetailLead.avatarBg, color: activeDetailLead.avatarColor }}
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-black/10"
                >
                  {getInitials(activeDetailLead.name)}
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 m-0 truncate">
                    {activeDetailLead.name}
                  </h3>
                  <span className="text-xs text-gray-400 mt-0.5 font-medium">
                    {activeDetailLead.phone}
                  </span>
                </div>
              </div>

              {/* Status Update Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Update Lead Status
                </label>
                <select
                  value={activeDetailLead.status}
                  onChange={(e) => updateLeadDetail(activeDetailLead.id, "status", e.target.value as Lead["status"])}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 font-semibold cursor-pointer focus:border-[#1d6fa4] transition-colors"
                >
                  {Object.entries(STATUS_BADGES).map(([key, details]) => (
                    <option key={key} value={key}>
                      {details.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Details Fields list */}
              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
                  Lead Information
                </h4>
                
                {/* Field Location */}
                <div className="flex items-start gap-3 text-xs">
                  <MapPin size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Location</span>
                    <span className="text-gray-700 font-semibold">{activeDetailLead.location}</span>
                  </div>
                </div>

                {/* Field System Size */}
                <div className="flex items-start gap-3 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-0.5 select-none">kW</div>
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">System Size</span>
                    <span className="text-gray-700 font-bold">{activeDetailLead.systemSize}</span>
                  </div>
                </div>

                {/* Field Source */}
                <div className="flex items-start gap-3 text-xs">
                  <div
                    style={{ backgroundColor: SOURCE_COLORS[activeDetailLead.source] }}
                    className="w-2.5 h-2.5 rounded-full shrink-0 mt-1.5"
                  ></div>
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Lead Source</span>
                    <span className="text-gray-700 font-medium">{activeDetailLead.source}</span>
                  </div>
                </div>

                {/* Field Assigned Agent */}
                <div className="flex items-start gap-3 text-xs">
                  <User size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Assigned Agent</span>
                    <span className="text-gray-700 font-semibold">{activeDetailLead.assignedTo.name}</span>
                  </div>
                </div>

                {/* Field Follow-up Date */}
                <div className="flex items-start gap-3 text-xs">
                  <Calendar size={15} className="text-gray-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Follow-Up Date</span>
                    <input
                      type="date"
                      value={
                        activeDetailLead.followUpDate === "Done"
                          ? "2026-06-08"
                          : activeDetailLead.followUpDate || ""
                      }
                      onChange={(e) => updateLeadDetail(activeDetailLead.id, "followUpDate", e.target.value || null)}
                      className="px-2 py-1 rounded border border-gray-200 outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Timeline last activity log */}
              <div className="flex flex-col gap-4 pt-4 border-t border-gray-100">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0 flex items-center gap-1.5">
                  <Clock size={12} />
                  Activity Log
                </h4>
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex gap-2">
                    <span className="text-emerald-500 font-bold shrink-0">●</span>
                    <div className="flex flex-col">
                      <span className="text-gray-700 font-medium">Lead status updated to {activeDetailLead.status}</span>
                      <span className="text-[10px] text-gray-400 font-semibold mt-0.5">{activeDetailLead.lastActivity}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-300 font-bold shrink-0">●</span>
                    <div className="flex flex-col">
                      <span className="text-gray-600">Lead record created and assigned to {activeDetailLead.assignedTo.name}</span>
                      <span className="text-[10px] text-gray-400 font-semibold mt-0.5">1w ago</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Drawer Actions Footer */}
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2.5 bg-gray-50 shrink-0">
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${activeDetailLead.name}?`)) {
                    setLeads((prev) => prev.filter((l) => l.id !== activeDetailLead.id));
                    setActiveDetailLead(null);
                  }
                }}
                className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer bg-white"
              >
                <Trash2 size={13} />
                Delete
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
