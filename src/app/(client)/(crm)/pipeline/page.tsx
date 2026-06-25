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
  source?: "Meta" | "Website" | "Walk-in" | "Referral";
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
    source: "Meta",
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
    source: "Website",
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
    source: "Walk-in",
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
    source: "Referral",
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
    source: "Meta",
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
    source: "Website",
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
    source: "Walk-in",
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
    source: "Referral",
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
    source: "Meta",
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
    source: "Website",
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
    source: "Walk-in",
  },
];

interface Toast {
  id: number;
  message: string;
  type: "success" | "warning" | "error";
}

const getStageIcon = (id: string, color: string) => {
  const size = 13;
  switch (id) {
    case "lead":
      return <User size={size} style={{ color }} />;
    case "followup":
      return <Phone size={size} style={{ color }} />;
    case "visit_scheduled":
      return <Calendar size={size} style={{ color }} />;
    case "visit_status":
      return <MapPin size={size} style={{ color }} />;
    case "quoted":
      return <List size={size} style={{ color }} />;
    case "quote_status":
      return <ArrowUpDown size={size} style={{ color }} />;
    case "invoice":
      return <List size={size} style={{ color }} />;
    case "payment":
      return <Check size={size} style={{ color }} />;
    case "installation":
      return <Wrench size={size} style={{ color }} />;
    case "install_status":
      return <Check size={size} style={{ color }} />;
    default:
      return <LayoutGrid size={size} style={{ color }} />;
  }
};

const getStageHeaderBgClass = (id: string) => {
  switch (id) {
    case "lead":
      return "bg-slate-50";
    case "followup":
      return "bg-amber-50/40";
    case "visit_scheduled":
      return "bg-blue-50/40";
    case "visit_status":
      return "bg-cyan-50/40";
    case "quoted":
      return "bg-purple-50/40";
    case "quote_status":
      return "bg-orange-50/40";
    case "invoice":
      return "bg-indigo-50/40";
    case "payment":
      return "bg-red-50/40";
    case "installation":
      return "bg-emerald-50/40";
    case "install_status":
      return "bg-teal-50/40";
    default:
      return "bg-slate-50";
  }
};

const getSourceBadge = (source?: string) => {
  if (!source) return null;
  return (
    <span className="bg-gray-50 text-gray-700 border border-gray-250/70 text-[10px] font-semibold px-2.5 py-0.5 rounded-md capitalize">
      {source}
    </span>
  );
};

export default function Pipeline() {
  const [deals, setDeals] = useState<PipelineDeal[]>(INITIAL_DEALS);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState("all");
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "value" | "days">("newest");
  const [selectedDealIds, setSelectedDealIds] = useState<Set<number>>(new Set());
  const [selectedStageFilter, setSelectedStageFilter] = useState("all");
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
 
  // Overlays / drawers
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [activeDetailLead, setActiveDetailLead] = useState<PipelineDeal | null>(null);
  const [activeMaterialsDeal, setActiveMaterialsDeal] = useState<PipelineDeal | null>(null);

  const toastIdRef = useRef(0);
  const dealIdRef = useRef(1000);

  // Sticky Horizontal Scrollbar Refs
  const kanbanContainerRef = useRef<HTMLDivElement>(null);
  const dummyScrollbarRef = useRef<HTMLDivElement>(null);
  const dummySpacerRef = useRef<HTMLDivElement>(null);

  // Add Deal form states
  const [addName, setAddName] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addLocation, setAddLocation] = useState("");
  const [addSystemSize, setAddSystemSize] = useState("5 kW");
  const [addDealValue, setAddDealValue] = useState("300000");
  const [addStage, setAddStage] = useState("lead");
  const [addAgent, setAddAgent] = useState("Agent Priya");
  const [addSource, setAddSource] = useState<"Meta" | "Website" | "Walk-in" | "Referral">("Meta");

  const [draggedDealId, setDraggedDealId] = useState<number | null>(null);
  const [draggedOverStageId, setDraggedOverStageId] = useState<string | null>(null);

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

        const matchesStage =
          selectedStageFilter === "all" || d.stage === selectedStageFilter;

        const matchesDate = (() => {
          if (selectedDateFilter === "all") return true;
          const todayStr = new Date().toISOString().split("T")[0];
          if (selectedDateFilter === "today") {
            return d.followUpDate === todayStr;
          }
          if (selectedDateFilter === "this-week") {
            const today = new Date();
            const followDate = new Date(d.followUpDate);
            const diffTime = followDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays >= -1 && diffDays <= 7;
          }
          if (selectedDateFilter === "this-month") {
            const today = new Date();
            const followDate = new Date(d.followUpDate);
            return (
              followDate.getMonth() === today.getMonth() &&
              followDate.getFullYear() === today.getFullYear()
            );
          }
          return true;
        })();
 
        return matchesSearch && matchesAgent && matchesPriority && matchesStage && matchesDate;
      })
      .sort((a, b) => {
        if (sortBy === "newest") return b.id - a.id;
        if (sortBy === "oldest") return a.id - b.id;
        if (sortBy === "value") return b.dealValue - a.dealValue;
        if (sortBy === "days") return b.daysInStage - a.daysInStage;
        return 0;
      });
  }, [deals, searchQuery, selectedAgentFilter, selectedPriorityFilter, selectedStageFilter, selectedDateFilter, sortBy]);

  // Sticky Horizontal Scrollbar logic
  useEffect(() => {
    if (viewMode !== "kanban") return;

    const board = kanbanContainerRef.current;
    const dummy = dummyScrollbarRef.current;
    const spacer = dummySpacerRef.current;
    if (!board || !dummy || !spacer) return;

    const updateScrollbar = () => {
      const rect = board.getBoundingClientRect();
      const isScrollable = board.scrollWidth > board.clientWidth;
      
      // Determine viewport overlap
      const show = isScrollable && rect.top < window.innerHeight && rect.bottom > window.innerHeight;

      if (show) {
        dummy.style.display = "block";
        dummy.style.left = `${rect.left}px`;
        dummy.style.width = `${rect.width}px`;
        spacer.style.width = `${board.scrollWidth}px`;
        dummy.scrollLeft = board.scrollLeft;
      } else {
        dummy.style.display = "none";
      }
    };

    const handleBoardScroll = () => {
      if (Math.abs(dummy.scrollLeft - board.scrollLeft) > 1) {
        dummy.scrollLeft = board.scrollLeft;
      }
    };

    const handleDummyScroll = () => {
      if (Math.abs(board.scrollLeft - dummy.scrollLeft) > 1) {
        board.scrollLeft = dummy.scrollLeft;
      }
    };

    // Events
    window.addEventListener("scroll", updateScrollbar, { passive: true });
    window.addEventListener("resize", updateScrollbar);
    board.addEventListener("scroll", handleBoardScroll, { passive: true });
    dummy.addEventListener("scroll", handleDummyScroll, { passive: true });

    // ResizeObserver to catch mutations and dimensions
    const resizeObserver = new ResizeObserver(() => {
      updateScrollbar();
    });
    resizeObserver.observe(board);

    // Initial check
    updateScrollbar();

    return () => {
      window.removeEventListener("scroll", updateScrollbar);
      window.removeEventListener("resize", updateScrollbar);
      board.removeEventListener("scroll", handleBoardScroll);
      dummy.removeEventListener("scroll", handleDummyScroll);
      resizeObserver.disconnect();
    };
  }, [viewMode, filteredDeals]);

  const getSubStatusColorClass = (sub: string) => {
    const successList = ["Completed", "Accepted", "Fully Paid", "Handover Done", "Confirmed"];
    const warningList = ["Overdue", "On Hold", "Negotiating"];
    const dangerList = ["No Show", "Cancelled", "Rejected", "Missed"];
    
    if (successList.includes(sub)) {
      return "bg-emerald-50 text-emerald-700 border-emerald-150";
    }
    if (warningList.includes(sub)) {
      return "bg-amber-50 text-amber-700 border-amber-150";
    }
    if (dangerList.includes(sub)) {
      return "bg-red-50 text-red-700 border-red-150";
    }
    return "bg-gray-50 text-gray-700 border-gray-200/80";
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
      source: addSource,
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
    setAddSource("Meta");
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
  return (    <div className="flex flex-col min-h-screen bg-[#F5F7FA] select-none">
      
      {/* SECTION 1 — TOP BAR */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col gap-4 shrink-0">
        
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[17px] font-medium text-gray-900 m-0">Pipeline</h2>
          </div>
 
          {/* Unified consistent-height toolbar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals, locations, agents…"
                className="w-full h-[36px] bg-gray-50 border border-gray-200 rounded-lg pl-8.5 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all font-medium"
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
 
            {/* Stage Filter */}
            <select
              value={selectedStageFilter}
              onChange={(e) => setSelectedStageFilter(e.target.value)}
              className="h-[36px] px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
            >
              <option value="all">All Stages</option>
              {STAGE_CONFIGS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
 
            {/* Agent Filter */}
            <select
              value={selectedAgentFilter}
              onChange={(e) => setSelectedAgentFilter(e.target.value)}
              className="h-[36px] px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
            >
              <option value="all">All Agents</option>
              <option value="Agent Priya">Agent Priya</option>
              <option value="Agent Raj">Agent Raj</option>
            </select>
 
            {/* Date Filter */}
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="h-[36px] px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
            >
              <option value="all">All Dates</option>
              <option value="today">Due Today</option>
              <option value="this-week">This Week</option>
              <option value="this-month">This Month</option>
            </select>
 
            {/* Priority Filter */}
            <select
              value={selectedPriorityFilter}
              onChange={(e) => setSelectedPriorityFilter(e.target.value)}
              className="h-[36px] px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
 
            {/* Sort Toggle */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSortDropOpen(!activeSortDropOpen);
                }}
                className={`h-[36px] px-3 border rounded-lg text-gray-550 hover:text-[#1d6fa4] transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-white ${
                  activeSortDropOpen ? "border-[#1d6fa4] text-[#1d6fa4]" : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <ArrowUpDown size={15} />
              </button>
 
              {activeSortDropOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 animate-[zoomIn_0.15s_ease-out]"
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
                      className={`w-full text-left px-3.5 py-2 hover:bg-gray-50 text-xs font-semibold border-none cursor-pointer ${
                        sortBy === opt.id ? "text-[#1d6fa4] bg-blue-50/20" : "text-gray-650 bg-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
 
            {/* View Mode Toggle Group */}
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden shrink-0 bg-white p-0.5 h-[36px]">
              <button
                onClick={() => setViewMode("kanban")}
                className={`h-full px-2.5 flex items-center justify-center cursor-pointer border-none transition-all ${
                  viewMode === "kanban" ? "bg-gray-100 text-gray-800 rounded-md" : "bg-white text-gray-400 hover:text-gray-700"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`h-full px-2.5 flex items-center justify-center cursor-pointer border-none transition-all ${
                  viewMode === "list" ? "bg-gray-100 text-gray-800 rounded-md" : "bg-white text-gray-400 hover:text-gray-700"
                }`}
              >
                <List size={15} />
              </button>
            </div>
 
            {/* Solid Add Deal Button */}
            <button
              onClick={() => setIsAddDealOpen(true)}
              className="h-[36px] bg-[#A32D2D] hover:bg-[#852525] text-white text-xs font-semibold px-4.5 rounded-lg flex items-center gap-1.5 transition-all border-none cursor-pointer shadow-sm"
            >
              <Plus size={14} />
              Add Deal
            </button>
          </div>
        </div>
      </div>
      {/* SECTION 2 — STATS ROW */}
      <div className="grid grid-cols-5 gap-4 px-6 py-4 shrink-0 bg-[#F5F7FA] select-none">
        
        {/* Total Deals */}
        <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Total Deals</span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-800 leading-none">{stats.totalCount}</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +8%
              </span>
            </div>
          </div>
          <LayoutGrid size={15} className="text-gray-400 shrink-0" />
        </div>
 
        {/* Total Value */}
        <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Total Value</span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-800 leading-none">₹{stats.totalVal}L</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +12%
              </span>
            </div>
          </div>
          <ArrowUpDown size={15} className="text-gray-400 shrink-0" />
        </div>
 
        {/* Won value */}
        <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Won This Month</span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-800 leading-none">{stats.wonCount}</span>
              <span className="text-[10px] text-emerald-655 font-bold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +25%
              </span>
            </div>
          </div>
          <Check size={15} className="text-gray-400 shrink-0" />
        </div>
 
        {/* Average size */}
        <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Avg Deal Size</span>
            <div className="flex items-baseline mt-1.5">
              <span className="text-2xl font-bold text-slate-800 leading-none">₹{stats.avgDealSize}</span>
            </div>
          </div>
          <Wrench size={15} className="text-gray-400 shrink-0" />
        </div>
 
        {/* Conversion rate */}
        <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Conversion Rate</span>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-800 leading-none">{stats.convRate}%</span>
              <span className="text-[10px] text-emerald-655 font-bold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +2.1%
              </span>
            </div>
          </div>
          <Clock size={15} className="text-gray-400 shrink-0" />
        </div>
      </div>
      {/* SECTION 3 — VIEWS (Kanban vs List) */}
      <div className="flex-1 bg-[#F5F7FA]">
        
        {viewMode === "kanban" ? (
          
          /* KANBAN BOARD VIEW */
          <div
            ref={kanbanContainerRef}
            className="flex gap-5 px-6 py-4 overflow-x-auto select-none bg-[#F5F7FA] items-start min-w-full custom-sticky-scrollbar"
          >
            {STAGE_CONFIGS.filter(stage => selectedStageFilter === "all" || stage.id === selectedStageFilter).map((stage) => {
              const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
              const columnTotalValLakhs = stageDeals.reduce((sum, d) => sum + d.dealValue, 0) / 100000;
              
              return (
                <div
                  key={stage.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedOverStageId !== stage.id) {
                      setDraggedOverStageId(stage.id);
                    }
                  }}
                  onDragLeave={() => {
                    setDraggedOverStageId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dealIdStr = e.dataTransfer.getData("text/plain") || String(draggedDealId);
                    const dealId = parseInt(dealIdStr);
                    if (!isNaN(dealId)) {
                      handleMoveStage(dealId, stage.id);
                    }
                    setDraggedDealId(null);
                    setDraggedOverStageId(null);
                  }}
                  className={`w-[282px] shrink-0 flex flex-col rounded-xl border transition-all duration-150 ${
                    draggedOverStageId === stage.id
                      ? "bg-[#F3F4F6] border-gray-300"
                      : "bg-[#F8FAFC] border-gray-200/60"
                  } p-3 shadow-none`}
                >
                  {/* Column Header */}
                  <div className="pt-1.5 pb-2.5 px-1.5 flex flex-col gap-1.5 shrink-0 bg-transparent">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[14px] font-semibold text-slate-800 truncate" title={stage.name}>
                          {stage.name}
                        </span>
                        <span className="text-gray-400 text-[11px] font-medium shrink-0 bg-gray-100 px-1.5 py-0.5 rounded-full">
                          {stageDeals.length}
                        </span>
                      </div>
                      <span className="text-slate-600 font-bold shrink-0 text-[11.5px]">
                        ₹{columnTotalValLakhs.toFixed(1)}L
                      </span>
                    </div>
                    {/* Thin progress indicator line below stage info */}
                    <div style={{ backgroundColor: stage.color }} className="h-[2px] w-full rounded-full mt-1"></div>
                  </div>
 
                  {/* Column Body */}
                  <div className="flex flex-col gap-3.5 mt-2 bg-transparent">
                    {stageDeals.length === 0 ? (
                      <div className="border border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center bg-white/30 my-1">
                        <span className="text-[11px] text-gray-400 font-medium leading-relaxed mb-2.5">
                          No Deals
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAddStage(stage.id);
                            setIsAddDealOpen(true);
                          }}
                          className="px-2.5 py-1.5 border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-750 text-[10px] font-bold rounded-md bg-white cursor-pointer transition-all shadow-xs"
                        >
                          Add Lead
                        </button>
                      </div>
                    ) : (
                      stageDeals.map((deal) => {
                        
                        // Days age color trigger
                        let ageColorClass = "text-gray-400";
                        if (deal.daysInStage > 14) ageColorClass = "text-red-500 font-bold";
                        else if (deal.daysInStage > 7) ageColorClass = "text-amber-650 font-bold";
 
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
                            draggable={true}
                            onDragStart={(e) => {
                              setDraggedDealId(deal.id);
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", String(deal.id));
                            }}
                            onDragEnd={() => {
                              setDraggedDealId(null);
                              setDraggedOverStageId(null);
                            }}
                            className={`bg-white border ${
                              draggedDealId === deal.id
                                ? "border-gray-300 opacity-40"
                                : "border-gray-200 hover:border-gray-300 hover:-translate-y-0.5"
                            } rounded-xl p-4 shadow-xs cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-sm relative group flex flex-col gap-3.5`}
                          >
                            {/* Row 1: Name + Priority dot */}
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex flex-col min-w-0">
                                <h4 className="text-[15px] font-semibold text-slate-800 truncate tracking-tight leading-tight">
                                  {deal.leadName}
                                </h4>
                                <span className="text-xs text-gray-500 font-normal mt-0.5">
                                  {deal.phone}
                                </span>
                              </div>
                              <span
                                style={{ backgroundColor: priorityDotColor }}
                                className="w-1.5 h-1.5 rounded-full shrink-0 mt-1"
                                title={`Priority: ${deal.priority}`}
                              ></span>
                            </div>
 
                            {/* Source badge */}
                            {deal.source && (
                              <div className="flex items-center gap-1.5">
                                {getSourceBadge(deal.source)}
                              </div>
                            )}
 
                            {/* Information layout - Chennai, kW size, Agent, Age */}
                            <div className="flex flex-col gap-1.5">
                              <div className="text-xs text-slate-700 font-semibold">
                                {deal.systemSize} System
                              </div>
                              <div className="text-xs text-gray-500 flex flex-wrap items-center gap-1.5 font-medium">
                                <span>{deal.location}</span>
                                <span className="text-gray-300">•</span>
                                <span>{deal.assignedTo.name}</span>
                              </div>
                              <div className="text-[11px] text-gray-400 font-medium">
                                Updated {deal.daysInStage} {deal.daysInStage === 1 ? 'day' : 'days'} ago
                              </div>
                            </div>
 
                            {/* Value + Status badge row */}
                            <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-0.5">
                              <div className="text-base font-bold text-slate-800 tracking-tight">
                                ₹{deal.dealValue.toLocaleString("en-IN")}
                              </div>
                              <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${getSubStatusColorClass(
                                deal.subStatus
                              )}`}>
                                {deal.subStatus}
                              </span>
                            </div>
 
                            {/* Record materials button when relevant */}
                            {deal.stage === "install_status" && deal.subStatus === "Completed" && (
                              <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                                {deal.materialsRecorded ? (
                                  <span className="w-full inline-flex items-center justify-center gap-1 text-[10.5px] font-bold text-emerald-600 bg-emerald-50/50 border border-emerald-100 rounded-xl py-1.5">
                                    <Check size={11} />
                                    Materials Reconciled
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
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
                                    className="w-full py-1.5 bg-amber-50/50 hover:bg-amber-100/70 border border-amber-100 text-amber-800 text-[10.5px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <Wrench size={10} className="text-amber-600" />
                                    Record Materials
                                  </button>
                                )}
                              </div>
                            )}
 
                            {/* Ghost quick actions overlay (Visible only on hover) */}
                            <div className="absolute inset-x-0 bottom-0 bg-white border-t border-gray-150 p-2.5 flex items-center justify-between rounded-b-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 pointer-events-none group-hover:pointer-events-auto" onClick={(e) => e.stopPropagation()}>
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMoveDrop(activeMoveDrop === deal.id ? null : deal.id);
                                    setActiveSubStatusDrop(null);
                                    setActiveCardActionsDrop(null);
                                  }}
                                  className="px-2.5 py-1 bg-gray-50 hover:bg-gray-105 text-gray-600 border border-gray-200 text-[10px] font-bold rounded-md cursor-pointer transition-all"
                                >
                                  Move stage
                                </button>
 
                                {/* Stages Drop list */}
                                {activeMoveDrop === deal.id && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute bottom-full left-0 mb-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-250 py-1 z-9990 max-h-48 overflow-y-auto"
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
                                          className={`w-full text-left px-3 py-2 text-[10px] font-bold border-none cursor-pointer flex items-center justify-between ${
                                            isCurrent
                                              ? "text-gray-305 bg-gray-50 cursor-not-allowed"
                                              : "text-gray-655 hover:bg-gray-50 bg-white"
                                          }`}
                                        >
                                          {stg.name}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
 
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={`tel:${deal.phone}`}
                                  title="Call Phone"
                                  className="w-6.5 h-6.5 hover:bg-gray-100 text-gray-500 hover:text-[#0C447C] rounded-lg flex items-center justify-center transition-all"
                                >
                                  <Phone size={12} />
                                </a>
                                <a
                                  href={`https://wa.me/${deal.phone.replace(/[^0-9]/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  title="WhatsApp Chat"
                                  className="w-6.5 h-6.5 hover:bg-gray-100 text-gray-500 hover:text-[#25D366] rounded-lg flex items-center justify-center transition-all"
                                >
                                  <MessageCircle size={12} />
                                </a>
                                
                                {/* More Actions */}
                                <div className="relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveCardActionsDrop(activeCardActionsDrop === deal.id ? null : deal.id);
                                      setActiveSubStatusDrop(null);
                                      setActiveMoveDrop(null);
                                    }}
                                    className="w-6.5 h-6.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg flex items-center justify-center cursor-pointer bg-white border-none"
                                  >
                                    <MoreHorizontal size={12} />
                                  </button>
 
                                  {activeCardActionsDrop === deal.id && (
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      className="absolute right-0 bottom-full mb-1.5 w-32 bg-white rounded-lg shadow-lg border border-gray-250 py-1.5 z-9990"
                                    >
                                      <button
                                        onClick={() => {
                                          setActiveDetailLead(deal);
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[10px] font-bold text-gray-700 bg-white border-none cursor-pointer"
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
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[10px] font-bold text-red-500 bg-white border-none cursor-pointer"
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
 
                    {/* Add Deal Button at the bottom of the column */}
                    {stageDeals.length > 0 && (
                      <button
                        onClick={() => {
                          setAddStage(stage.id);
                          setIsAddDealOpen(true);
                        }}
                        className="w-full py-2 bg-transparent hover:bg-gray-100 text-gray-500 hover:text-gray-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all border border-dashed border-gray-200 mt-1 cursor-pointer"
                      >
                        <Plus size={13} />
                        Add Deal
                      </button>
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
                        <td className="py-2.5 px-3 text-xs font-semibold text-slate-800">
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
        <div className="fixed inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
              <h3 className="text-sm font-semibold text-gray-900 m-0">Add New Deal</h3>
              <button
                type="button"
                onClick={() => setIsAddDealOpen(false)}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1"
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
                  placeholder="e.g. Umar Farooq"
                  className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                />
              </div>
 
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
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
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">System Size</label>
                  <select
                    value={addSystemSize}
                    onChange={(e) => setAddSystemSize(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all cursor-pointer font-medium"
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
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Pipeline Stage</label>
                  <select
                    value={addStage}
                    onChange={(e) => setAddStage(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all cursor-pointer font-medium"
                  >
                    {STAGE_CONFIGS.map((stg) => (
                      <option key={stg.id} value={stg.id}>{stg.name}</option>
                    ))}
                  </select>
                </div>
              </div>
 
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Assign Agent</label>
                  <select
                    value={addAgent}
                    onChange={(e) => setAddAgent(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all cursor-pointer font-medium"
                  >
                    <option value="Agent Priya">Agent Priya</option>
                    <option value="Agent Raj">Agent Raj</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">Acquisition Source</label>
                  <select
                    value={addSource}
                    onChange={(e) => setAddSource(e.target.value as PipelineDeal["source"])}
                    className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all cursor-pointer font-medium"
                  >
                    <option value="Meta">Meta</option>
                    <option value="Website">Website</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Referral">Referral</option>
                  </select>
                </div>
              </div>
 
              <div className="flex items-center justify-end gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => setIsAddDealOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 font-semibold text-xs cursor-pointer bg-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-semibold text-xs border-none cursor-pointer transition-all shadow-sm"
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
        <div className="fixed inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out] flex flex-col max-h-[85vh]">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
              <h3 className="text-sm font-semibold text-gray-900 m-0">
                Record Materials — {activeMaterialsDeal.leadName}
              </h3>
              <button
                type="button"
                onClick={() => setActiveMaterialsDeal(null)}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>
 
            <form onSubmit={handleMaterialsSubmit} className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 min-h-0">
              
              {/* 1. Project Summary Read-Only Strip */}
              <div className="bg-gray-55/40 border border-gray-200 rounded-lg p-4 grid grid-cols-5 gap-4 text-xs text-gray-500 font-medium shrink-0">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Lead Name</span>
                  <span className="text-slate-800 font-semibold">{activeMaterialsDeal.leadName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Location</span>
                  <span className="text-slate-800 font-semibold">{activeMaterialsDeal.location}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">System Size</span>
                  <span className="text-slate-850 font-bold">{activeMaterialsDeal.systemSize}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Agent Assigned</span>
                  <span className="text-slate-800 font-semibold">{activeMaterialsDeal.assignedTo.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Follow-up Date</span>
                  <span className="text-slate-800 font-semibold">{activeMaterialsDeal.followUpDate}</span>
                </div>
              </div>
 
              {/* 2. Materials Table */}
              <div className="flex-1 border border-gray-200 rounded-lg overflow-auto min-h-[200px] shadow-none">
                <table className="w-full text-left border-collapse table-fixed bg-white">
                  <thead className="sticky top-0 bg-[#F8FAFC] border-b border-gray-200 z-10 text-[10.5px] uppercase font-bold tracking-wider text-gray-405 select-none">
                    <tr>
                      <th className="w-[280px] p-3 pl-4">Material Name</th>
                      <th className="w-[110px] p-3">Category</th>
                      <th className="w-[80px] p-3 text-center">Unit</th>
                      <th className="w-[100px] p-3 text-center">Planned Qty</th>
                      <th className="w-[100px] p-3 text-center">Used Qty</th>
                      <th className="w-[90px] p-3 text-center">Variance</th>
                      <th className="w-[180px] p-3">Notes</th>
                      <th className="w-[45px] p-3 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                    {materialsList.map((row, idx) => {
                      const variance = row.qtyPlanned - row.qtyUsed;
                      
                      return (
                        <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                          {/* Material Catalog select */}
                          <td className="p-2.5 pl-4">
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
                              className="w-full border border-gray-200 rounded-md px-2 py-1.5 bg-white hover:bg-gray-50/30 text-gray-800 outline-none focus:border-[#1d6fa4] transition-all cursor-pointer text-xs"
                            >
                              {MATERIAL_CATALOG.map((c) => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                              ))}
                            </select>
                          </td>
 
                          {/* Category */}
                          <td className="p-2.5 font-medium text-gray-500 capitalize">{row.category}</td>
 
                          {/* Unit */}
                          <td className="p-2.5 text-center text-gray-600 font-medium">{row.unit}</td>
 
                          {/* Qty Planned */}
                          <td className="p-2.5 text-center font-semibold text-gray-700">{row.qtyPlanned}</td>
 
                          {/* Qty Used input */}
                          <td className="p-2.5">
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
                              className="w-full border border-gray-200 rounded-md px-2 py-1 text-center font-semibold text-gray-800 bg-white focus:border-[#1d6fa4] outline-none transition-all text-xs"
                            />
                          </td>
 
                          {/* Variance */}
                          <td className={`p-2.5 text-center font-semibold ${variance < 0 ? "text-red-600" : variance > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                            {variance}
                          </td>
 
                          {/* Notes */}
                          <td className="p-2.5">
                            <input
                              type="text"
                              value={row.notes}
                              onChange={(e) => {
                                setMaterialsList((prev) =>
                                  prev.map((r, i) => (i === idx ? { ...r, notes: e.target.value } : r))
                                );
                              }}
                              placeholder="Remarks"
                              className="w-full border border-gray-200 rounded-md px-2.5 py-1 text-xs placeholder-gray-300 bg-white focus:border-[#1d6fa4] outline-none transition-all"
                            />
                          </td>
 
                          {/* Action remove row */}
                          <td className="p-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setMaterialsList((prev) => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-gray-400 hover:text-red-500 hover:scale-105 transition-all bg-transparent border-none cursor-pointer text-xs"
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
                  className="px-3.5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition-all cursor-pointer bg-white"
                >
                  <Plus size={12} />
                  Add Material Row
                </button>
              </div>
 
              {/* 3. Reconciliation Summary */}
              <div className="grid grid-cols-2 gap-5 pt-3 border-t border-gray-255 shrink-0">
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Reconciliation Indicators</span>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold">
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 flex flex-col justify-center">
                      <span className="block text-gray-400 text-[9px] uppercase font-bold mb-0.5">Total</span>
                      <span className="text-gray-800 font-bold text-sm">{reconciliationSummary.totalItems}</span>
                    </div>
                    <div className="bg-emerald-50/50 border border-emerald-100 text-emerald-700 rounded-lg p-2 flex flex-col justify-center">
                      <span className="block text-emerald-500 text-[9px] uppercase font-bold mb-0.5">Matched</span>
                      <span className="font-bold text-sm">{reconciliationSummary.matched}</span>
                    </div>
                    <div className="bg-red-50/50 border border-red-100 text-red-700 rounded-lg p-2 flex flex-col justify-center">
                      <span className="block text-red-500 text-[9px] uppercase font-bold mb-0.5">Overused</span>
                      <span className="font-bold text-sm">{reconciliationSummary.overUsed}</span>
                    </div>
                    <div className="bg-amber-50/50 border border-amber-100 text-amber-700 rounded-lg p-2 flex flex-col justify-center">
                      <span className="block text-amber-500 text-[9px] uppercase font-bold mb-0.5">Underused</span>
                      <span className="font-bold text-sm">{reconciliationSummary.underUsed}</span>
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
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white resize-none bg-gray-50/40 focus:shadow-xs transition-all leading-relaxed"
                  />
                </div>
              </div>
 
              {/* 4. Footer */}
              <div className="flex items-center justify-end gap-3 pt-3.5 border-t border-gray-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveMaterialsDeal(null)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-gray-700 font-semibold text-xs cursor-pointer bg-white transition-colors"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-semibold text-xs border-none cursor-pointer transition-all shadow-sm"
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
            className="absolute inset-0 bg-black/25 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
            onClick={() => setActiveDetailLead(null)}
          ></div>
 
          {/* Drawer Panel */}
          <div className="relative w-full max-w-sm h-full bg-white border-l border-gray-250 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
            
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
              <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
                Deal Details Panel
              </span>
              <button
                type="button"
                onClick={() => setActiveDetailLead(null)}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1.5 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-all"
              >
                <X size={16} />
              </button>
            </div>
 
            {/* Drawer Content Area */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-none">
              
              {/* Profile Card Summary */}
              <div className="flex items-center gap-3.5 pb-5 border-b border-gray-200">
                <div
                  style={{ backgroundColor: activeDetailLead.assignedTo.avatarBg, color: activeDetailLead.assignedTo.avatarColor }}
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border border-gray-100"
                >
                  {getInitials(activeDetailLead.leadName)}
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-gray-800 m-0 truncate tracking-tight">
                    {activeDetailLead.leadName}
                  </h3>
                  <span className="text-xs text-gray-400 mt-0.5 font-normal">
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
                  className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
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
                <div className="flex items-start gap-3.5 text-xs">
                  <MapPin size={15} className="text-gray-400 shrink-0 mt-2" />
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Location</span>
                    <input
                      type="text"
                      value={activeDetailLead.location}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, location: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, location: val } : null));
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                    />
                  </div>
                </div>
 
                {/* Field System Size */}
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 select-none">kW</div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">System Size</span>
                    <select
                      value={activeDetailLead.systemSize}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, systemSize: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, systemSize: val } : null));
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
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
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 select-none">₹</div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Deal Value</span>
                    <input
                      type="number"
                      value={activeDetailLead.dealValue}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, dealValue: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, dealValue: val } : null));
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                    />
                  </div>
                </div>
 
                {/* Field Assigned Agent */}
                <div className="flex items-start gap-3.5 text-xs">
                  <User size={15} className="text-gray-400 shrink-0 mt-2" />
                  <div className="flex flex-col flex-1">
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
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
                    >
                      <option value="Agent Priya">Agent Priya</option>
                      <option value="Agent Raj">Agent Raj</option>
                    </select>
                  </div>
                </div>
 
                {/* Field Acquisition Source */}
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 select-none">src</div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Acquisition Source</span>
                    <select
                      value={activeDetailLead.source || "Meta"}
                      onChange={(e) => {
                        const val = e.target.value as PipelineDeal["source"];
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, source: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, source: val } : null));
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
                    >
                      <option value="Meta">Meta</option>
                      <option value="Website">Website</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                </div>
 
                {/* Field Follow-up Date */}
                <div className="flex items-start gap-3.5 text-xs">
                  <Calendar size={15} className="text-gray-400 shrink-0 mt-2" />
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Follow-Up Date</span>
                    <input
                      type="date"
                      value={activeDetailLead.followUpDate}
                      onChange={(e) => {
                        const val = e.target.value || "";
                        setDeals((prev) => prev.map((d) => (d.id === activeDetailLead.id ? { ...d, followUpDate: val } : d)));
                        setActiveDetailLead((prev) => (prev ? { ...prev, followUpDate: val } : null));
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium"
                    />
                  </div>
                </div>
              </div>
 
            </div>
 
            {/* Drawer Actions Footer */}
            <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-end gap-2.5 bg-white shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${activeDetailLead.leadName}?`)) {
                    setDeals((prev) => prev.filter((d) => d.id !== activeDetailLead.id));
                    triggerToast("Deal deleted", "error");
                    setActiveDetailLead(null);
                  }
                }}
                className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white shadow-xs"
              >
                <Trash2 size={13} />
                Delete Deal
              </button>
              <button
                type="button"
                onClick={() => setActiveDetailLead(null)}
                className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs hover:shadow-sm transition-all"
              >
                Done
              </button>
            </div>
 
          </div>
        </div>
      )}
 
      {/* STICKY HORIZONTAL SCROLLBAR */}
      {viewMode === "kanban" && (
        <div
          ref={dummyScrollbarRef}
          className="fixed bottom-0 z-40 bg-white/95 backdrop-blur-[2px] border-t border-gray-200 overflow-x-auto select-none custom-sticky-scrollbar"
          style={{
            display: "none",
            height: "10px",
          }}
        >
          <div ref={dummySpacerRef} style={{ height: "1px" }}></div>
        </div>
      )}

      {/* CUSTOM SCROLLBAR COMPONENT STYLE */}
      <style>{`
        .custom-sticky-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .custom-sticky-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 4px;
        }
        .custom-sticky-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
          border: 1px solid #f8fafc;
          transition: background 0.15s ease;
        }
        .custom-sticky-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .custom-sticky-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f8fafc;
        }
      `}</style>

    </div>
  );
}

// Wrapper state helper to rename log materials flag
const isLogMaterialsOpen = true;