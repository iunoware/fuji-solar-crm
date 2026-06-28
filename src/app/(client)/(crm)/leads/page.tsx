"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  MessageSquare,
  Mail,
  Edit3,
  Send,
} from "lucide-react";

interface DBUser {
  id: string;
  name: string;
  email: string;
}

interface DBCity {
  id: string;
  name: string;
}

interface DBRemark {
  id: string;
  customerId: string;
  createdById: string;
  createdBy: {
    name: string;
  };
  remark: string;
  createdAt: string;
}

interface DBTimelineEvent {
  id: string;
  customerId: string;
  fromStage: string | null;
  toStage: string;
  changedById: string;
  changedBy: {
    name: string;
  };
  changedAt: string;
}

interface DBReminder {
  id: string;
  customerId: string;
  createdById: string;
  title: string;
  description?: string | null;
  reminderDate: string;
  isCompleted: boolean;
  createdAt: string;
}

interface DBConversation {
  id: string;
  platform: string;
  platformUserId: string;
  username?: string | null;
  displayName?: string | null;
  status: string;
  unreadCount: number;
  lastMessageAt?: string | null;
  createdAt: string;
  messages?: { text: string; direction: string }[];
}

interface DBCustomer {
  id: string;
  assignedUserId: string;
  assignedUser: DBUser;
  cityId: string;
  city: DBCity;
  source: string;
  name: string;
  phone: string;
  email?: string | null;
  currentStage: string;
  convertedToProjectAt?: string | null;
  lostAt?: string | null;
  createdAt: string;
  updatedAt: string;
  remarks?: DBRemark[];
  reminders?: DBReminder[];
  pipelineHistory?: DBTimelineEvent[];
  projects?: { systemKw: number }[];
  conversations?: DBConversation[];
}

const SOURCE_MAP: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  OFFICE: "Office",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
};

const SOURCE_BADGE_CLASSES: Record<string, string> = {
  FACEBOOK: "bg-blue-50 text-blue-700 border border-blue-100/80",
  INSTAGRAM: "bg-pink-50 text-pink-700 border border-pink-100/80",
  WHATSAPP: "bg-emerald-50 text-emerald-700 border border-emerald-100/80",
  OFFICE: "bg-stone-50 text-stone-700 border border-stone-100/80",
  REFERRAL: "bg-teal-50 text-teal-700 border border-teal-100/80",
  CHANNEL_PARTNER: "bg-sky-50 text-sky-700 border border-sky-100/80",
};

const STATUS_BADGES: Record<string, { label: string }> = {
  new: { label: "New" },
  contacted: { label: "Contacted" },
  sitevisit: { label: "Site Visit" },
  quoted: { label: "Quoted" },
  won: { label: "Won" },
  lost: { label: "Lost" },
};

const STATUS_BADGE_CLASSES: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border border-blue-100/80",
  contacted: "bg-amber-50 text-amber-700 border border-amber-100/80",
  sitevisit: "bg-purple-50 text-purple-700 border border-purple-100/80",
  quoted: "bg-indigo-50 text-indigo-700 border border-indigo-100/80",
  won: "bg-emerald-50 text-emerald-700 border border-emerald-100/80",
  lost: "bg-red-50 text-red-700 border border-red-100/80",
};

const getAvatarStyle = (name: string) => {
  const colors = [
    { bg: "#FEE2E2", text: "#991B1B" },
    { bg: "#E0F2FE", text: "#0369A1" },
    { bg: "#FEF3C7", text: "#92400E" },
    { bg: "#D1FAE5", text: "#065F46" },
    { bg: "#F3E8FF", text: "#6B21A8" },
    { bg: "#FDF2F8", text: "#9D174D" },
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const getLeadStatus = (customer: DBCustomer) => {
  if (customer.lostAt || customer.currentStage === "LOST") {
    return "lost";
  }
  switch (customer.currentStage) {
    case "LEAD_REGISTRATION":
      return "new";
    case "QUALIFIED":
      return "contacted";
    case "SITE_VISIT_SCHEDULED":
    case "SITE_VISIT_COMPLETED":
      return "sitevisit";
    case "QUOTATION_DRAFTED":
      return "quoted";
    case "QUOTATION_APPROVED":
      return "won";
    default:
      return "won"; // All post-sales stage enums are treated as Won in the Leads list context
  }
};

const getCustomerFollowUpDate = (customer: DBCustomer) => {
  if (!customer.reminders || customer.reminders.length === 0) return null;
  const active = customer.reminders.filter((r) => !r.isCompleted);
  if (active.length === 0) return "Done";
  const sorted = [...active].sort(
    (a, b) =>
      new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime(),
  );
  return sorted[0].reminderDate.split("T")[0];
};

const STAGES_ORDER = [
  "LEAD_REGISTRATION",
  "QUALIFIED",
  "SITE_VISIT_SCHEDULED",
  "SITE_VISIT_COMPLETED",
  "QUOTATION_DRAFTED",
  "QUOTATION_APPROVED",
  "INVOICE_GENERATED",
  "INSTALLATION_IN_PROGRESS",
  "INSTALLATION_COMPLETED",
  "RECONCILIATION_PENDING",
  "SERVICE_MAINTENANCE",
  "LOST",
];

function checkClientPermission(
  currentUser: any,
  customer: any,
  fromStage: string,
  toStage: string,
) {
  if (!currentUser) return { allowed: false, reason: "Loading profile..." };

  if (currentUser.role === "SUPER_ADMIN") {
    return { allowed: true };
  }

  if (currentUser.role === "CITY_ADMIN") {
    if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
      return {
        allowed: false,
        reason: "You can only manage customers in your assigned city.",
      };
    }

    const isSalesperson = customer.assignedUserId === currentUser.id;
    if (isSalesperson) {
      const allowedSalesStages = [
        "LEAD_REGISTRATION",
        "QUALIFIED",
        "SITE_VISIT_SCHEDULED",
        "SITE_VISIT_COMPLETED",
        "QUOTATION_DRAFTED",
        "LOST",
      ];

      if (!allowedSalesStages.includes(fromStage)) {
        return {
          allowed: false,
          reason: "Sales Team can only manage leads up to Quotation Drafted.",
        };
      }

      const allowedToStages = [
        "LEAD_REGISTRATION",
        "QUALIFIED",
        "SITE_VISIT_SCHEDULED",
        "SITE_VISIT_COMPLETED",
        "QUOTATION_DRAFTED",
        "QUOTATION_APPROVED",
        "LOST",
      ];

      if (!allowedToStages.includes(toStage)) {
        return {
          allowed: false,
          reason:
            "Sales Team can only transition up to Quotation Approved or Lost.",
        };
      }

      return { allowed: true };
    }

    return { allowed: true };
  }

  if (currentUser.role === "SITE_ENGINEER") {
    if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
      return {
        allowed: false,
        reason: "You can only manage customers in your assigned city.",
      };
    }

    const allowedOpsStages = [
      "QUOTATION_APPROVED",
      "INVOICE_GENERATED",
      "INSTALLATION_IN_PROGRESS",
      "INSTALLATION_COMPLETED",
      "RECONCILIATION_PENDING",
      "SERVICE_MAINTENANCE",
      "LOST",
    ];

    if (
      !allowedOpsStages.includes(fromStage) ||
      !allowedOpsStages.includes(toStage)
    ) {
      return {
        allowed: false,
        reason:
          "Operations Team can only manage projects from Quotation Approved onward.",
      };
    }

    return { allowed: true };
  }

  return { allowed: false, reason: "Insufficient permissions to move stages." };
}

export default function Leads() {
  const router = useRouter();

  // State for data
  const [leads, setLeads] = useState<DBCustomer[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [agents, setAgents] = useState<DBUser[]>([]);
  const [cities, setCities] = useState<DBCity[]>([]);

  // Stage change modal state
  const [pendingTransition, setPendingTransition] = useState<{
    customer: DBCustomer;
    fromStage: string;
    toStage: string;
  } | null>(null);
  const [transitionNote, setTransitionNote] = useState("");
  const [notifyAssignedUser, setNotifyAssignedUser] = useState(false);
  const [isSubmittingTransition, setIsSubmittingTransition] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [wonCount, setWonCount] = useState(0);
  const [wonValueLakhs, setWonValueLakhs] = useState("0.0");

  // Search and select tabs
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("new");
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(
    new Set(),
  );

  // Drawer active detail references
  const [activeDetailLead, setActiveDetailLead] = useState<DBCustomer | null>(
    null,
  );
  const [detailedLead, setDetailedLead] = useState<DBCustomer | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Collapsible filter panel states
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterSource, setFilterSource] = useState("all");

  // Drawer remarks states
  const [newNoteText, setNewNoteText] = useState("");

  // Drawer reminder states
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderDate, setNewReminderDate] = useState("");

  // Add Lead form states
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCityId, setNewCityId] = useState("");
  const [newAgentId, setNewAgentId] = useState("");
  const [newSource, setNewSource] = useState("OFFICE");
  const [newStatusStage, setNewStatusStage] = useState("LEAD_REGISTRATION");

  // Load URL parameters on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const search = params.get("search");
      if (search) {
        setSearchQuery(decodeURIComponent(search));
      }
    }
  }, []);

  // Fetch mount data
  const refreshLeadsList = async () => {
    try {
      const res = await fetch("/api/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data);

        // Read custom KPI headers
        const headerWonCount = res.headers.get("X-Won-Count");
        const headerWonValue = res.headers.get("X-Won-Value");
        if (headerWonCount) setWonCount(Number(headerWonCount));
        if (headerWonValue) setWonValueLakhs(headerWonValue);
      }
    } catch (err) {
      console.error("Error refreshing leads list:", err);
    }
  };

  useEffect(() => {
    setIsLoadingLeads(true);
    Promise.all([
      fetch("/api/leads"),
      fetch("/api/users").then((res) => res.json()),
      fetch("/api/cities").then((res) => res.json()),
      fetch("/api/profile").then((res) => res.json()),
    ])
      .then(async ([leadsRes, agentsData, citiesData, profileData]) => {
        if (leadsRes.ok) {
          const leadsData = await leadsRes.json();
          setLeads(leadsData);

          // Read custom KPI headers
          const headerWonCount = leadsRes.headers.get("X-Won-Count");
          const headerWonValue = leadsRes.headers.get("X-Won-Value");
          if (headerWonCount) setWonCount(Number(headerWonCount));
          if (headerWonValue) setWonValueLakhs(headerWonValue);
        }
        if (Array.isArray(agentsData)) setAgents(agentsData);
        if (Array.isArray(citiesData)) setCities(citiesData);
        if (profileData) setCurrentUser(profileData);
      })
      .catch((err) => console.error("Error loading data in Leads mount:", err))
      .finally(() => setIsLoadingLeads(false));
  }, []);

  // Fetch lead detail when active changes
  const fetchLeadDetail = async (id: string) => {
    setIsLoadingDetail(true);
    try {
      const res = await fetch(`/api/leads/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDetailedLead(data);
      }
    } catch (err) {
      console.error("Error fetching lead detail:", err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (activeDetailLead) {
      fetchLeadDetail(activeDetailLead.id);
    } else {
      setDetailedLead(null);
    }
  }, [activeDetailLead]);

  // Update lead detailed object locally and list
  const handleStatusChange = async (leadId: string, newStatus: string) => {
    let stage = "LEAD_REGISTRATION";
    let lostAtVal: string | null = null;

    if (newStatus === "new") stage = "LEAD_REGISTRATION";
    else if (newStatus === "contacted") stage = "QUALIFIED";
    else if (newStatus === "sitevisit") stage = "SITE_VISIT_SCHEDULED";
    else if (newStatus === "quoted") stage = "QUOTATION_DRAFTED";
    else if (newStatus === "won") stage = "QUOTATION_APPROVED";
    else if (newStatus === "lost") {
      stage = "LOST";
      lostAtVal = new Date().toISOString();
    }

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentStage: stage,
          lostAt: lostAtVal,
        }),
      });
      if (res.ok) {
        await refreshLeadsList();
        fetchLeadDetail(leadId);
      }
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim() || !detailedLead) return;

    try {
      const res = await fetch(`/api/leads/${detailedLead.id}/remarks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remark: newNoteText.trim() }),
      });
      if (res.ok) {
        setNewNoteText("");
        fetchLeadDetail(detailedLead.id);
        refreshLeadsList();
      }
    } catch (err) {
      console.error("Error adding note:", err);
    }
  };

  // Add Lead Modal submit handler
  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newCityId || !newAgentId) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          phone: newPhone.trim(),
          email: newEmail.trim() || null,
          cityId: newCityId,
          assignedUserId: newAgentId,
          source: newSource,
          currentStage: newStatusStage,
        }),
      });

      if (res.ok) {
        // Reset fields
        setNewName("");
        setNewPhone("");
        setNewEmail("");
        setNewCityId("");
        setNewAgentId("");
        setNewSource("OFFICE");
        setNewStatusStage("LEAD");
        setIsAddModalOpen(false);
        refreshLeadsList();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to create lead.");
      }
    } catch (err) {
      console.error("Error saving lead:", err);
    }
  };

  // Get dynamic KPI values
  const stats = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => getLeadStatus(l) === "new").length;
    const contactedCount = leads.filter(
      (l) => getLeadStatus(l) === "contacted",
    ).length;
    const visits = leads.filter((l) => getLeadStatus(l) === "sitevisit").length;
    const quotes = leads.filter((l) => getLeadStatus(l) === "quoted").length;
    const lostCount = leads.filter((l) => getLeadStatus(l) === "lost").length;

    return {
      total,
      newCount,
      contactedCount,
      visits,
      quotes,
      wonCount,
      lostCount,
      wonValueLakhs,
    };
  }, [leads, wonCount, wonValueLakhs]);

  // Filters leads list client side
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (lead.email &&
          lead.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        lead.city.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatusTab === "all" ||
        getLeadStatus(lead) === selectedStatusTab;

      const matchesAgent =
        filterAgent === "all" || lead.assignedUserId === filterAgent;

      const matchesSource =
        filterSource === "all" || lead.source === filterSource;

      return matchesSearch && matchesStatus && matchesAgent && matchesSource;
    });
  }, [leads, searchQuery, selectedStatusTab, filterAgent, filterSource]);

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
  const getFollowUpBadge = (dateStr: string | null) => {
    if (!dateStr || dateStr === "—")
      return { text: "—", classes: "text-gray-400 font-medium text-xs" };

    if (dateStr === "Done") {
      return {
        text: "Done",
        classes:
          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100/80",
      };
    }

    const todayStr = new Date().toISOString().split("T")[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    if (dateStr === todayStr) {
      return {
        text: "Today",
        classes:
          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100/80",
      };
    }
    if (dateStr === tomorrowStr) {
      return {
        text: "Tomorrow",
        classes:
          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100/80",
      };
    }
    if (dateStr < todayStr) {
      return {
        text: "Overdue",
        classes:
          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-100/80",
      };
    }
    return {
      text: dateStr,
      classes:
        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-600 border border-gray-100/80",
    };
  };

  // Checkbox row toggle
  const toggleRowSelect = (id: string) => {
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
    const allVisibleSelected = filteredLeads.every((l) =>
      selectedLeadIds.has(l.id),
    );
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

  const clearSelection = () => {
    setSelectedLeadIds(new Set());
  };

  // Helper to categorize reminders inside Drawer
  const getReminderCategory = (reminder: DBReminder) => {
    if (reminder.isCompleted) return "Done";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const remDate = new Date(reminder.reminderDate);
    remDate.setHours(0, 0, 0, 0);

    if (remDate.getTime() === today.getTime()) return "Today";
    if (remDate.getTime() === tomorrow.getTime()) return "Tomorrow";
    if (remDate.getTime() < today.getTime()) return "Overdue";
    return "Future";
  };

  const remindersByCategory = useMemo(() => {
    if (!detailedLead?.reminders)
      return { Overdue: [], Today: [], Tomorrow: [], Future: [], Done: [] };
    const categories: Record<string, DBReminder[]> = {
      Overdue: [],
      Today: [],
      Tomorrow: [],
      Future: [],
      Done: [],
    };

    detailedLead.reminders.forEach((r) => {
      const cat = getReminderCategory(r);
      if (categories[cat]) {
        categories[cat].push(r);
      }
    });
    return categories;
  }, [detailedLead]);

  const getStageLabel = (stage: string | null) => {
    if (!stage) return "Initial";
    const labels: Record<string, string> = {
      LEAD_REGISTRATION: "Lead Registration",
      QUALIFIED: "Qualified",
      SITE_VISIT_SCHEDULED: "Site Visit Scheduled",
      SITE_VISIT_COMPLETED: "Site Visit Completed",
      QUOTATION_DRAFTED: "Quotation Drafted",
      QUOTATION_APPROVED: "Quotation Approved",
      INVOICE_GENERATED: "Invoice Generated",
      INSTALLATION_IN_PROGRESS: "Installation In Progress",
      INSTALLATION_COMPLETED: "Installation Completed",
      RECONCILIATION_PENDING: "Reconciliation Pending",
      SERVICE_MAINTENANCE: "Service & Maintenance",
      LOST: "Lost",
    };
    return labels[stage] || stage;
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
                  alert(
                    `Scheduling Follow-up for ${selectedLeadIds.size} leads`,
                  );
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
            <h2 className="text-[17px] font-bold text-gray-900 m-0">Leads</h2>
          </div>

          {/* Search bar inside input */}
          <div className="flex-1 max-w-[280px] relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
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
            <button
              onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
              className={`p-2 border rounded-lg transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
                isFilterPanelOpen ||
                filterAgent !== "all" ||
                filterSource !== "all"
                  ? "bg-blue-50 border-blue-200 text-[#1d6fa4] hover:bg-blue-100"
                  : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700"
              }`}
            >
              <Filter size={15} />
            </button>
            {/* <button className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer">
              <ArrowUpDown size={15} />
            </button> */}
            {/* <button className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer">
              <Download size={15} />
            </button> */}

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

        {/* COLLAPSIBLE FILTER PANEL */}
        {isFilterPanelOpen && (
          <div className="bg-gray-50/50 p-3 rounded-lg border border-gray-150 flex items-center flex-wrap gap-4 animate-in fade-in duration-200">
            {/* Filter Assigned Agent */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
                Assigned Agent
              </span>
              <select
                value={filterAgent}
                onChange={(e) => setFilterAgent(e.target.value)}
                className="bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs text-gray-750 outline-none focus:border-[#1d6fa4]"
              >
                <option value="all">All Agents</option>
                {agents.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Lead Source */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
                Lead Source
              </span>
              <select
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs text-gray-750 outline-none focus:border-[#1d6fa4]"
              >
                <option value="all">All Sources</option>
                {Object.entries(SOURCE_MAP).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Status */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
                Lead Status
              </span>
              <select
                value={selectedStatusTab}
                onChange={(e) => setSelectedStatusTab(e.target.value)}
                className="bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs text-gray-750 outline-none focus:border-[#1d6fa4]"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="sitevisit">Site Visit</option>
                <option value="quoted">Quoted</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            {/* Clear filters button if any active */}
            {(filterAgent !== "all" ||
              filterSource !== "all" ||
              selectedStatusTab !== "all") && (
              <button
                onClick={() => {
                  setFilterAgent("all");
                  setFilterSource("all");
                  setSelectedStatusTab("all");
                }}
                className="self-end text-xs text-red-500 hover:text-red-700 bg-transparent border-none cursor-pointer font-semibold py-1.5 px-2"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* ROW 2: Status filter tabs, Lead counters, and view toggles */}
        <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
          {/* Status filter pill tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {["all", "new", "contacted", "sitevisit", "quoted", "lost"].map(
              (tab) => {
                const isActive = selectedStatusTab === tab;

                const countMap: Record<string, number> = {
                  all: stats.total,
                  new: stats.newCount,
                  contacted: stats.contactedCount,
                  sitevisit: stats.visits,
                  quoted: stats.quotes,
                  lost: stats.lostCount,
                };
                const count = countMap[tab] || 0;

                const labelMap: Record<string, string> = {
                  all: "All Leads",
                  new: "New",
                  contacted: "Contacted",
                  sitevisit: "Site Visit",
                  quoted: "Quoted",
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
                    {labelMap[tab]}{" "}
                    <span className="text-gray-400 font-normal ml-0.5">
                      {count}
                    </span>
                  </button>
                );
              },
            )}
          </div>

          {/* <div className="flex items-center gap-3.5 shrink-0">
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
          </div> */}
        </div>
      </div>

      {/* SECTION 3 — STATS ROW */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 border-b border-gray-100 shrink-0 bg-white select-none">
        {/* Card 1: Total Leads */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Total Leads
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.total}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">
              this month
            </span>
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
            <span className="text-[10px] text-amber-600 font-medium">
              scheduled
            </span>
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
            <span className="text-[10px] text-[#3c3489] font-medium">
              pending reply
            </span>
          </div>
        </div>

        {/* Card 4: Won */}
        <div className="p-3.5 px-4 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-0.5">
            Won
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-gray-900 leading-tight">
              {stats.wonCount}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">
              ₹{stats.wonValueLakhs}L value
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4 — TABLE */}
      <div className="flex-1 min-h-0 overflow-auto bg-gray-50/50">
        <table className="w-full text-left border-collapse table-fixed select-none">
          <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
            <tr className="bg-gray-50/75 backdrop-blur-[2px]">
              {/* Checkbox Header */}
              <th className="w-[40px] py-3 pl-4">
                <input
                  type="checkbox"
                  checked={
                    filteredLeads.length > 0 &&
                    filteredLeads.every((l) => selectedLeadIds.has(l.id))
                  }
                  onChange={toggleAllRows}
                  className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                />
              </th>
              {/* Lead Header */}
              <th className="w-[250px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Lead
              </th>
              {/* Location Header */}
              <th className="w-[130px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Location
              </th>
              {/* Source Header */}
              <th className="w-[130px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Source
              </th>
              {/* Status Header */}
              <th className="w-[140px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Status
              </th>
              {/* Assigned To Header */}
              {/* <th className="w-[160px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Assigned To
              </th> */}
              {/* Follow-up Header */}
              <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Follow-up
              </th>
              {/* Actions Header */}
              <th className="w-[100px] py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoadingLeads ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-20 text-center text-xs text-gray-450 bg-white font-medium"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1d6fa4]"></div>
                    <span>Loading leads...</span>
                  </div>
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-20 text-center bg-white">
                  <div className="flex flex-col items-center justify-center gap-3.5 max-w-sm mx-auto p-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 border border-gray-100">
                      💼
                    </div>
                    <div className="flex flex-col gap-1">
                      <h4 className="text-xs font-bold text-gray-800">
                        No leads found
                      </h4>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        Leads converted from Conversations will appear here.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : filteredLeads.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-gray-400 font-medium bg-white"
                >
                  No matching leads found.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = selectedLeadIds.has(lead.id);
                const followUpDateVal = getCustomerFollowUpDate(lead);
                const followUp = getFollowUpBadge(followUpDateVal);
                const initials = getInitials(lead.name);
                const agentInitials = getInitials(
                  lead.assignedUser?.name || "Unassigned",
                );
                const avatarStyle = getAvatarStyle(lead.name);
                const agentAvatar = getAvatarStyle(
                  lead.assignedUser?.name || "Unassigned",
                );

                return (
                  <tr
                    key={lead.id}
                    className={`transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/70 hover:bg-blue-50/90"
                        : "bg-white hover:bg-gray-50"
                    }`}
                    onClick={() => setActiveDetailLead(lead)}
                  >
                    {/* Checkbox Cell */}
                    <td
                      className={`py-2.5 pl-4 ${isSelected ? "border-l-[3px] border-blue-600 pl-[13px]" : ""}`}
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
                          style={{
                            backgroundColor: avatarStyle.bg,
                            color: avatarStyle.text,
                          }}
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
                    <td className="py-2.5 px-3 text-xs text-gray-750 font-medium truncate">
                      {lead.city?.name || "N/A"}
                    </td>

                    {/* Source Cell */}
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none ${SOURCE_BADGE_CLASSES[lead.source] || "bg-gray-50 text-gray-700 border border-gray-100/80"}`}
                      >
                        {SOURCE_MAP[lead.source] || lead.source}
                      </span>
                    </td>

                    {/* Status Badge Cell */}
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none ${STATUS_BADGE_CLASSES[getLeadStatus(lead)] || "bg-gray-50 text-gray-700 border border-gray-100/80"}`}
                      >
                        {STATUS_BADGES[getLeadStatus(lead)]?.label ||
                          getLeadStatus(lead)}
                      </span>
                    </td>

                    {/* Assigned Agent Cell */}
                    {/* <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div
                          style={{
                            backgroundColor: agentAvatar.bg,
                            color: agentAvatar.text,
                          }}
                          className="w-5.5 h-5.5 rounded-full flex items-center justify-center font-bold text-[9px] shrink-0"
                        >
                          {agentInitials}
                        </div>
                        <span className="text-[12px] text-gray-700 font-medium truncate">
                          {lead.assignedUser?.name || "Unassigned"}
                        </span>
                      </div>
                    </td> */}

                    {/* Follow-up Cell */}
                    <td className="py-2.5 px-3">
                      <span className={followUp.classes}>{followUp.text}</span>
                    </td>

                    {/* Action Buttons Cell */}
                    <td
                      className="py-2.5 px-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={`tel:${lead.phone}`}
                          title="Call Lead"
                          className="w-6.5 h-6.5 border border-gray-200 bg-white hover:bg-gray-150 rounded-lg text-blue-500 transition-colors flex items-center justify-center shrink-0"
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Message on WhatsApp"
                          className="w-6.5 h-6.5 border border-gray-200 bg-white hover:bg-gray-150 rounded-lg text-[#25D366] transition-colors flex items-center justify-center shrink-0"
                        >
                          <MessageCircle size={13} />
                        </a>
                        <button
                          onClick={() => alert(`More actions for ${lead.name}`)}
                          className="w-6.5 h-6.5 border border-gray-200 bg-white hover:bg-gray-150 rounded-lg text-gray-400 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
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
              <h3 className="text-sm font-semibold text-gray-900 m-0">
                Add New Lead
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleAddLeadSubmit}
              className="p-5 flex flex-col gap-4"
            >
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
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. name@example.com"
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    City *
                  </label>
                  <select
                    required
                    value={newCityId}
                    onChange={(e) => setNewCityId(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    <option value="">Select City</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Source *
                  </label>
                  <select
                    required
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    {Object.entries(SOURCE_MAP).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Initial Status
                  </label>
                  <select
                    value={newStatusStage}
                    onChange={(e) => setNewStatusStage(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    <option value="LEAD_REGISTRATION">New</option>
                    <option value="QUALIFIED">Contacted</option>
                    <option value="SITE_VISIT_SCHEDULED">Site Visit</option>
                    <option value="QUOTATION_DRAFTED">Quoted</option>
                    <option value="QUOTATION_APPROVED">Won</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    Assign Agent *
                  </label>
                  <select
                    required
                    value={newAgentId}
                    onChange={(e) => setNewAgentId(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-850 focus:border-[#1d6fa4]"
                  >
                    <option value="">Select Agent</option>
                    {agents.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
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
      {activeDetailLead &&
        (() => {
          const leadSource = detailedLead
            ? SOURCE_MAP[detailedLead.source] || detailedLead.source
            : SOURCE_MAP[activeDetailLead.source] || activeDetailLead.source;
          const primaryConv =
            detailedLead?.conversations && detailedLead.conversations.length > 0
              ? detailedLead.conversations[0]
              : null;

          const conversationStarted = primaryConv
            ? new Date(primaryConv.createdAt).toLocaleDateString()
            : new Date(activeDetailLead.createdAt).toLocaleDateString();

          const lastMessage =
            primaryConv?.messages && primaryConv.messages.length > 0
              ? primaryConv.messages[0].text
              : "No messages yet.";

          const avatarStyle = getAvatarStyle(activeDetailLead.name);
          const hasConversation =
            detailedLead?.conversations &&
            detailedLead.conversations.length > 0;
          const firstConvId = hasConversation
            ? detailedLead.conversations![0].id
            : null;

          // System size is the sum of systemKw in associated projects
          const totalSystemKw =
            detailedLead?.projects?.reduce(
              (acc, p) => acc + Number(p.systemKw),
              0,
            ) || 0;
          const systemSizeStr = totalSystemKw > 0 ? `${totalSystemKw} kW` : "—";
          const followUpDateVal = detailedLead
            ? getCustomerFollowUpDate(detailedLead)
            : getCustomerFollowUpDate(activeDetailLead);

          return (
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
                      style={{
                        backgroundColor: avatarStyle.bg,
                        color: avatarStyle.text,
                      }}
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

                  {isLoadingDetail ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 py-20 text-xs text-gray-450 font-medium">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1d6fa4]"></div>
                      <span>Loading lead details...</span>
                    </div>
                  ) : !detailedLead ? (
                    <div className="text-center text-xs text-red-500 py-10 font-semibold">
                      Failed to load lead details.
                    </div>
                  ) : (
                    <>
                      {/* Quick Actions Bar */}
                      <div className="flex items-center gap-2 border-b border-gray-100 pb-5 justify-between">
                        <a
                          href={`tel:${detailedLead.phone}`}
                          title="Call Lead"
                          className="flex-1 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-blue-500 transition-colors flex items-center justify-center shrink-0"
                        >
                          <Phone size={13} className="mr-1" />
                          <span className="text-[10px] font-semibold">
                            Call
                          </span>
                        </a>
                        <a
                          href={`https://wa.me/${detailedLead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Message on WhatsApp"
                          className="flex-1 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-[#25D366] transition-colors flex items-center justify-center shrink-0"
                        >
                          <MessageCircle size={13} className="mr-1" />
                          <span className="text-[10px] font-semibold">
                            WhatsApp
                          </span>
                        </a>
                        <a
                          href={
                            detailedLead.email
                              ? `mailto:${detailedLead.email}`
                              : `mailto:${detailedLead.name.toLowerCase().replace(/\s+/g, "")}@gmail.com`
                          }
                          title="Email Lead"
                          className="flex-1 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-red-500 transition-colors flex items-center justify-center shrink-0"
                        >
                          <Mail size={13} className="mr-1" />
                          <span className="text-[10px] font-semibold">
                            Email
                          </span>
                        </a>
                      </div>

                      {/* Open Conversation Button */}
                      <button
                        disabled={!hasConversation}
                        onClick={() => {
                          if (firstConvId) {
                            router.push(`/conversations?id=${firstConvId}`);
                          }
                        }}
                        className={`w-full text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors border-none shrink-0 ${
                          hasConversation
                            ? "bg-[#1d6fa4] hover:bg-[#15537c] cursor-pointer"
                            : "bg-gray-300 cursor-not-allowed opacity-60"
                        }`}
                      >
                        <MessageSquare size={13} />
                        Open Conversation
                      </button>

                      {/* Status Update Select */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                          Update Lead Status
                        </label>
                        <select
                          value={getLeadStatus(detailedLead)}
                          onChange={(e) => {
                            const toStatus = e.target.value;
                            let targetStage = "LEAD_REGISTRATION";
                            if (toStatus === "new")
                              targetStage = "LEAD_REGISTRATION";
                            else if (toStatus === "contacted")
                              targetStage = "QUALIFIED";
                            else if (toStatus === "sitevisit")
                              targetStage = "SITE_VISIT_SCHEDULED";
                            else if (toStatus === "quoted")
                              targetStage = "QUOTATION_DRAFTED";
                            else if (toStatus === "won")
                              targetStage = "QUOTATION_APPROVED";
                            else if (toStatus === "lost") targetStage = "LOST";

                            if (targetStage === detailedLead.currentStage)
                              return;

                            const perm = checkClientPermission(
                              currentUser,
                              detailedLead,
                              detailedLead.currentStage,
                              targetStage,
                            );
                            if (!perm.allowed) {
                              alert(perm.reason || "Transition not allowed.");
                            } else {
                              setPendingTransition({
                                customer: detailedLead,
                                fromStage: detailedLead.currentStage,
                                toStage: targetStage,
                              });
                              setTransitionNote("");
                              setNotifyAssignedUser(false);
                            }
                          }}
                          className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 font-semibold cursor-pointer focus:border-[#1d6fa4] transition-colors"
                        >
                          {Object.entries(STATUS_BADGES).map(
                            ([key, details]) => {
                              let targetStage = "LEAD_REGISTRATION";
                              if (key === "new")
                                targetStage = "LEAD_REGISTRATION";
                              else if (key === "contacted")
                                targetStage = "QUALIFIED";
                              else if (key === "sitevisit")
                                targetStage = "SITE_VISIT_SCHEDULED";
                              else if (key === "quoted")
                                targetStage = "QUOTATION_DRAFTED";
                              else if (key === "won")
                                targetStage = "QUOTATION_APPROVED";
                              else if (key === "lost") targetStage = "LOST";

                              const perm = checkClientPermission(
                                currentUser,
                                detailedLead,
                                detailedLead.currentStage,
                                targetStage,
                              );
                              return (
                                <option
                                  key={key}
                                  value={key}
                                  disabled={!perm.allowed}
                                >
                                  {details.label}{" "}
                                  {!perm.allowed ? "(Restricted)" : ""}
                                </option>
                              );
                            },
                          )}
                        </select>
                      </div>

                      {/* Lead Origin Information & kW system size */}
                      <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                        <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
                          Lead Origin & Information
                        </h4>

                        {/* Lead Source */}
                        <div className="flex items-start gap-3 text-xs">
                          <div className="text-gray-400 shrink-0 font-bold w-4 text-center select-none">
                            📌
                          </div>
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Lead Source
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none ${SOURCE_BADGE_CLASSES[detailedLead.source] || "bg-gray-50 text-gray-700 border border-gray-100/80"}`}
                            >
                              {leadSource}
                            </span>
                          </div>
                        </div>

                        {/* Conversation Started */}
                        <div className="flex items-start gap-3 text-xs">
                          <Calendar
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Conversation Started
                            </span>
                            <span className="text-gray-700 font-medium">
                              {conversationStarted}
                            </span>
                          </div>
                        </div>

                        {/* Last Message */}
                        <div className="flex items-start gap-3 text-xs">
                          <MessageSquare
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Last Message
                            </span>
                            <span className="text-gray-600 italic font-medium truncate max-w-[280px]">
                              "{lastMessage}"
                            </span>
                          </div>
                        </div>

                        {/* System Size (Moved from Table) */}
                        <div className="flex items-start gap-3 text-xs">
                          <div className="text-gray-400 shrink-0 font-bold w-4 text-center select-none">
                            ⚡
                          </div>
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              System Size
                            </span>
                            <span className="text-gray-900 font-bold text-xs">
                              {systemSizeStr}
                            </span>
                          </div>
                        </div>

                        {/* Assigned Agent */}
                        <div className="flex items-start gap-3 text-xs">
                          <User
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Assigned Agent
                            </span>
                            <span className="text-gray-700 font-semibold">
                              {detailedLead.assignedUser?.name || "Unassigned"}
                            </span>
                          </div>
                        </div>

                        {/* Location */}
                        <div className="flex items-start gap-3 text-xs">
                          <MapPin
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Location
                            </span>
                            <span className="text-gray-700 font-semibold">
                              {detailedLead.city?.name || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Created Date */}
                        <div className="flex items-start gap-3 text-xs">
                          <Calendar
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Created Date
                            </span>
                            <span className="text-gray-700 font-medium">
                              {new Date(
                                detailedLead.createdAt,
                              ).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Field Follow-up Date */}
                        <div className="flex items-start gap-3 text-xs">
                          <Calendar
                            size={15}
                            className="text-gray-400 shrink-0 mt-0.5"
                          />
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                              Follow-Up Date
                            </span>
                            <input
                              type="date"
                              value={
                                followUpDateVal === "Done"
                                  ? ""
                                  : followUpDateVal || ""
                              }
                              onChange={async (e) => {
                                const selectedVal = e.target.value || null;
                                try {
                                  const res = await fetch(
                                    `/api/leads/${detailedLead.id}`,
                                    {
                                      method: "PATCH",
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                      body: JSON.stringify({
                                        followUpDate: selectedVal,
                                      }),
                                    },
                                  );
                                  if (res.ok) {
                                    await refreshLeadsList();
                                    fetchLeadDetail(detailedLead.id);
                                  }
                                } catch (err) {
                                  console.error(
                                    "Error setting follow up date:",
                                    err,
                                  );
                                }
                              }}
                              className="px-2 py-1 rounded border border-gray-200 outline-none text-xs text-gray-750 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                            />
                          </div>
                        </div>
                      </div>

                      {/* NOTES SECTION */}
                      <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                        <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0 flex items-center justify-between">
                          <span>Notes</span>
                          <span className="text-gray-400 font-normal">
                            ({(detailedLead.remarks || []).length})
                          </span>
                        </h4>

                        {/* Add Note Form */}
                        <div className="flex flex-col gap-2 bg-gray-50 p-2.5 rounded-lg border border-gray-200/60">
                          <textarea
                            value={newNoteText}
                            onChange={(e) => setNewNoteText(e.target.value)}
                            placeholder="Type a new sales note..."
                            rows={2}
                            className="w-full text-xs bg-white border border-gray-200 rounded-md p-2 outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] resize-none"
                          />
                          <button
                            onClick={handleAddNote}
                            disabled={!newNoteText.trim()}
                            className="self-end px-3 py-1 bg-[#1d6fa4] hover:bg-[#15537c] text-white text-[11px] font-bold rounded-md transition-colors border-none cursor-pointer flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Send size={10} />
                            Add Note
                          </button>
                        </div>

                        {/* Notes List */}
                        <div className="flex flex-col gap-3 max-h-[200px] overflow-y-auto pr-1 scrollbar-none">
                          {!(
                            detailedLead.remarks && detailedLead.remarks.length
                          ) ? (
                            <span className="text-xs text-gray-400 italic">
                              No notes created yet.
                            </span>
                          ) : (
                            detailedLead.remarks.map((note) => {
                              return (
                                <div
                                  key={note.id}
                                  className="flex flex-col gap-1 border border-gray-100 bg-white p-2.5 rounded-lg shadow-sm hover:shadow-md transition-shadow relative group"
                                >
                                  <div className="flex items-start justify-between">
                                    <span className="text-[10px] text-gray-400 font-semibold">
                                      {new Date(
                                        note.createdAt,
                                      ).toLocaleString()}
                                    </span>
                                    <span className="text-[9px] text-[#1d6fa4] font-bold bg-blue-50 px-1.5 py-0.5 rounded-full">
                                      {note.createdBy?.name || "Rep"}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-700 m-0 whitespace-pre-wrap font-medium mt-1">
                                    {note.remark}
                                  </p>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* FOLLOW UPS / REMINDERS */}
                      <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                        <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0 flex items-center justify-between">
                          <span>Follow-Ups & Reminders</span>
                          <span className="text-gray-400 font-normal">
                            ({(detailedLead.reminders || []).length})
                          </span>
                        </h4>

                        {/* Add Reminder Form */}
                        <div className="flex flex-col gap-2 bg-gray-50 p-2.5 rounded-lg border border-gray-200/60">
                          <input
                            type="text"
                            placeholder="Reminder title..."
                            value={newReminderTitle}
                            onChange={(e) =>
                              setNewReminderTitle(e.target.value)
                            }
                            className="w-full text-xs bg-white border border-gray-200 rounded-md p-1.5 outline-none text-gray-800 focus:border-[#1d6fa4]"
                          />
                          <input
                            type="datetime-local"
                            value={newReminderDate}
                            onChange={(e) => setNewReminderDate(e.target.value)}
                            className="w-full text-xs bg-white border border-gray-200 rounded-md p-1.5 outline-none text-gray-800 focus:border-[#1d6fa4]"
                          />
                          <button
                            onClick={async () => {
                              if (!newReminderTitle.trim() || !newReminderDate)
                                return;
                              try {
                                const res = await fetch(
                                  `/api/leads/${detailedLead.id}/reminders`,
                                  {
                                    method: "POST",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      title: newReminderTitle.trim(),
                                      reminderDate: newReminderDate,
                                    }),
                                  },
                                );
                                if (res.ok) {
                                  setNewReminderTitle("");
                                  setNewReminderDate("");
                                  fetchLeadDetail(detailedLead.id);
                                  refreshLeadsList();
                                }
                              } catch (err) {
                                console.error("Error creating reminder:", err);
                              }
                            }}
                            disabled={
                              !newReminderTitle.trim() || !newReminderDate
                            }
                            className="self-end px-3 py-1 bg-[#1d6fa4] hover:bg-[#15537c] text-white text-[11px] font-bold rounded-md transition-colors border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Add Reminder
                          </button>
                        </div>

                        {/* Reminders list by category */}
                        <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1 scrollbar-none">
                          {Object.entries(remindersByCategory).map(
                            ([category, items]) => {
                              if (items.length === 0) return null;
                              return (
                                <div
                                  key={category}
                                  className="flex flex-col gap-1.5"
                                >
                                  <span className="text-[9px] uppercase font-extrabold tracking-wider text-gray-400">
                                    {category}
                                  </span>
                                  <div className="flex flex-col gap-1.5">
                                    {items.map((reminder) => (
                                      <div
                                        key={reminder.id}
                                        className={`flex items-start justify-between border p-2.5 rounded-lg shadow-sm transition-shadow ${
                                          reminder.isCompleted
                                            ? "bg-gray-50/50 border-gray-100 opacity-70"
                                            : "bg-white border-gray-100"
                                        }`}
                                      >
                                        <div className="flex items-start gap-2.5">
                                          <input
                                            type="checkbox"
                                            checked={reminder.isCompleted}
                                            onChange={async (e) => {
                                              try {
                                                const res = await fetch(
                                                  `/api/leads/${detailedLead.id}/reminders`,
                                                  {
                                                    method: "PATCH",
                                                    headers: {
                                                      "Content-Type":
                                                        "application/json",
                                                    },
                                                    body: JSON.stringify({
                                                      reminderId: reminder.id,
                                                      isCompleted:
                                                        e.target.checked,
                                                    }),
                                                  },
                                                );
                                                if (res.ok) {
                                                  fetchLeadDetail(
                                                    detailedLead.id,
                                                  );
                                                  refreshLeadsList();
                                                }
                                              } catch (err) {
                                                console.error(
                                                  "Error toggling reminder status:",
                                                  err,
                                                );
                                              }
                                            }}
                                            className="mt-0.5 rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                                          />
                                          <div className="flex flex-col min-w-0">
                                            <span
                                              className={`text-xs font-semibold text-gray-805 ${reminder.isCompleted ? "line-through text-gray-400" : ""}`}
                                            >
                                              {reminder.title}
                                            </span>
                                            <span className="text-[10px] text-gray-400 mt-0.5 font-medium">
                                              {new Date(
                                                reminder.reminderDate,
                                              ).toLocaleString()}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </div>

                      {/* TIMELINE SECTION */}
                      <div className="flex flex-col gap-4">
                        <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0 flex items-center gap-1.5">
                          <Clock size={12} />
                          Lead Timeline
                        </h4>

                        <div className="relative pl-4 border-l border-gray-200 flex flex-col gap-4 text-xs ml-1.5">
                          {!(
                            detailedLead.pipelineHistory &&
                            detailedLead.pipelineHistory.length
                          ) ? (
                            <span className="text-xs text-gray-400 italic">
                              No activity logs recorded.
                            </span>
                          ) : (
                            detailedLead.pipelineHistory.map((event) => {
                              return (
                                <div key={event.id} className="relative">
                                  {/* Dot indicator */}
                                  <div className="absolute -left-[23px] top-0.5 w-[16px] h-[16px] rounded-full flex items-center justify-center text-[8px] bg-purple-400 text-white shadow-sm font-bold">
                                    ⚙️
                                  </div>

                                  <div className="flex flex-col">
                                    <span className="text-gray-700 font-medium">
                                      Stage changed from{" "}
                                      <span className="font-semibold text-gray-900">
                                        {getStageLabel(event.fromStage)}
                                      </span>{" "}
                                      to{" "}
                                      <span className="font-semibold text-gray-900">
                                        {getStageLabel(event.toStage)}
                                      </span>
                                    </span>
                                    <span className="text-[10px] text-gray-450 mt-0.5 font-semibold">
                                      {new Date(
                                        event.changedAt,
                                      ).toLocaleString()}{" "}
                                      by {event.changedBy?.name || "System"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Drawer Actions Footer */}
                <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2.5 bg-gray-50 shrink-0">
                  <button
                    disabled={!detailedLead}
                    onClick={async () => {
                      if (!detailedLead) return;
                      if (
                        confirm(
                          `Are you sure you want to delete ${detailedLead.name}?`,
                        )
                      ) {
                        try {
                          const res = await fetch(
                            `/api/leads/${detailedLead.id}`,
                            {
                              method: "DELETE",
                            },
                          );
                          if (res.ok) {
                            setActiveDetailLead(null);
                            refreshLeadsList();
                          }
                        } catch (err) {
                          console.error("Error deleting lead:", err);
                        }
                      }
                    }}
                    className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer bg-white disabled:opacity-50 disabled:cursor-not-allowed"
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
          );
        })()}

      {/* TRANSITION CONFIRMATION MODAL */}
      {pendingTransition && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 m-0">
                Confirm Stage Transition
              </h3>
              <button
                onClick={() => {
                  setPendingTransition(null);
                  setTransitionNote("");
                }}
                className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div className="text-xs text-gray-500">
                You are moving{" "}
                <span className="font-bold text-slate-800">
                  {pendingTransition.customer.name}
                </span>
                :
              </div>

              <div className="flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 border border-gray-200 rounded-lg">
                <span className="text-xs font-bold text-gray-605">
                  {getStageLabel(pendingTransition.fromStage)}
                </span>
                <span className="text-gray-450 font-bold">→</span>
                <span className="text-xs font-bold text-emerald-700">
                  {getStageLabel(pendingTransition.toStage)}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Transition Comment (Note){" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={transitionNote}
                  onChange={(e) => setTransitionNote(e.target.value)}
                  rows={3}
                  placeholder="Explain why you are moving this customer (minimum 10 characters)..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-all placeholder-gray-400 font-medium"
                />
                <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                  <span>Note required</span>
                  <span
                    className={
                      transitionNote.trim().length >= 10
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }
                  >
                    {transitionNote.trim().length} / 10 characters
                  </span>
                </div>
              </div>

              <label className="flex items-center gap-2 mt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={notifyAssignedUser}
                  onChange={(e) => setNotifyAssignedUser(e.target.checked)}
                  className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-gray-600 font-medium">
                  Notify assigned salesperson about this move
                </span>
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPendingTransition(null);
                  setTransitionNote("");
                }}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  transitionNote.trim().length < 10 || isSubmittingTransition
                }
                onClick={async () => {
                  if (!pendingTransition) return;
                  setIsSubmittingTransition(true);
                  try {
                    const res = await fetch("/api/pipeline", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        customerId: pendingTransition.customer.id,
                        currentStage: pendingTransition.toStage,
                        note: transitionNote.trim(),
                        notifyUser: notifyAssignedUser,
                      }),
                    });

                    if (!res.ok) {
                      const data = await res.json();
                      throw new Error(
                        data.error || "Failed to transition stage",
                      );
                    }

                    alert(
                      `Stage updated successfully for ${pendingTransition.customer.name}`,
                    );
                    await refreshLeadsList();

                    // Close drawers or refresh details
                    setActiveDetailLead(null);
                    setPendingTransition(null);
                    setTransitionNote("");
                    setNotifyAssignedUser(false);
                  } catch (err: any) {
                    alert(err.message);
                  } finally {
                    setIsSubmittingTransition(false);
                  }
                }}
                className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
              >
                {isSubmittingTransition ? "Moving..." : "Confirm Move"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
