// src\app\(client)\(crm)\leads\page.tsx

/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useMemo, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Plus,
  Phone,
  MessageCircle,
  Pin,
  X,
  Calendar,
  MapPin,
  User,
  Clock,
  Trash2,
  MessageSquare,
  Ruler,
  // Edit3,
  Send,
  Newspaper,
  Download,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  checkInstallationValidationClient,
  isInstallationOrSubsequentStage,
  INSTALLATION_VALIDATION_ERROR_MESSAGE,
} from "@/lib/installation-validation";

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

interface DBLeadActivity {
  id: string;
  leadId: string;
  userId: string;
  user?: {
    id: string;
    name: string;
    role: string;
  };
  action: string;
  fromStage: string | null;
  toStage: string | null;
  notes: string | null;
  createdAt: string;
}

interface DBCustomer {
  channelPartner: any;
  channelPartnerId?: string | null;
  address?: string | null;
  billingAddress?: string | null;
  ebNumber?: string | null;
  broughtByAgentName?: string | null;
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
  siteAssessments?: {
    recommendedSystemCapacity: string;
    createdAt: string;
  }[];
  projects?: {
    id: string;
    projectCode: string;
    projectName: string;
    systemKw: number;
    status: string;
    invoices?: {
      id: string;
      invoiceNumber: string;
      amount: number;
      status: string;
      payments?: {
        id: string;
        amount: number;
        paymentMode: string;
        transactionId: string | null;
        receiptNumber: string | null;
        paidAt: string;
        createdAt: string;
      }[];
    }[];
  }[];
  conversations?: DBConversation[];
  leadActivities?: DBLeadActivity[];
}

interface ExistingCustomer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  ebNumber: string | null;
  address: string | null;
  billingAddress: string | null;
  cityId: string;
  city: { name: string };
}

const SOURCE_MAP: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  WALK_IN: "Walk-In",
  IN_OFFICE: "In-Office",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
  INDIAMART: "IndiaMART",
  JUSTDIAL: "Justdial",
  OTHER: "Other",
};

const SOURCE_BADGE_CLASSES: Record<string, string> = {
  FACEBOOK: "bg-blue-50 text-blue-700 border border-blue-100/80",
  INSTAGRAM: "bg-pink-50 text-pink-700 border border-pink-100/80",
  WHATSAPP: "bg-emerald-50 text-emerald-700 border border-emerald-100/80",
  WALK_IN: "bg-stone-50 text-stone-700 border border-stone-100/80",
  IN_OFFICE: "bg-violet-50 text-violet-700 border border-violet-100/80",
  REFERRAL: "bg-teal-50 text-teal-700 border border-teal-100/80",
  CHANNEL_PARTNER: "bg-sky-50 text-sky-700 border border-sky-100/80",
  INDIAMART: "bg-orange-50 text-orange-700 border border-orange-100/80",
  JUSTDIAL: "bg-indigo-50 text-indigo-700 border border-indigo-100/80",
  OTHER: "bg-gray-50 text-gray-700 border border-gray-100/80",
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
    (a, b) => new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime(),
  );
  return sorted[0].reminderDate.split("T")[0];
};

function checkClientPermission(
  currentUser: any,
  customer: any,
  fromStage: string,
  toStage: string,
) {
  if (!currentUser) return { allowed: false, reason: "Loading profile..." };

  if (toStage && isInstallationOrSubsequentStage(toStage)) {
    if (!checkInstallationValidationClient(customer)) {
      return {
        allowed: false,
        reason: INSTALLATION_VALIDATION_ERROR_MESSAGE,
      };
    }
  }

  if (
    currentUser.role === "SUPER_ADMIN" ||
    currentUser.role === "MANAGER" ||
    currentUser.role === "CITY_ADMIN"
  ) {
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

    if (!allowedOpsStages.includes(fromStage) || !allowedOpsStages.includes(toStage)) {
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

const formatTimelineTimestamp = (dateInput: Date | string) => {
  const date = new Date(dateInput);
  const now = new Date();

  // Reset hours to compare calendar days
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeStr = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  if (compareDate.getTime() === today.getTime()) {
    return `Today • ${timeStr}`;
  } else if (compareDate.getTime() === yesterday.getTime()) {
    return `Yesterday • ${timeStr}`;
  } else {
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "short" });
    const year = date.getFullYear();
    return `${day} ${month} ${year} • ${timeStr}`;
  }
};

const formatActivityAction = (action: string) => {
  if (!action) return "";
  const map: Record<string, string> = {
    STAGE_CHANGED: "Stage Changed",
    LEAD_CREATED: "Lead Created",
    LEAD_UPDATED: "Lead Updated",
    QUOTATION_CREATED: "Quotation Created",
    PAYMENT_ADDED: "Payment Added",
    PROJECT_STARTED: "Project Started",
    DOCUMENT_UPLOADED: "Document Uploaded",
    NOTE_ADDED: "Note Added",
  };
  return (
    map[action] || action.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

export default function Leads() {
  const router = useRouter();

  // State for data
  const [leads, setLeads] = useState<DBCustomer[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [agents, setAgents] = useState<DBUser[]>([]);
  const [cities, setCities] = useState<DBCity[]>([]);

  const [newEbNumber, setNewEbNumber] = useState("");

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
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("all");
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set());

  // Drawer active detail references
  const [activeDetailLead, setActiveDetailLead] = useState<DBCustomer | null>(null);
  const [detailedLead, setDetailedLead] = useState<DBCustomer | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  // const [activeTab, setActiveTab] = useState<
  //   "overview" | "timeline" | "documents" | "payments" | "activity"
  // >("overview");
  const [activeTab, setActiveTab] = useState("overview");
  const [leadDocs, setLeadDocs] = useState<any[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Collapsible filter panel states
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [filterPartner, setFilterPartner] = useState("all");
  const [filterSource, setFilterSource] = useState("all");

  // Drawer remarks states
  const [newNoteText, setNewNoteText] = useState("");

  // Drawer reminder states
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderDate, setNewReminderDate] = useState("");

  // Add Lead form states
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerResults, setCustomerResults] = useState<ExistingCustomer[]>([]);
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCityId, setNewCityId] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isCreatingCity, setIsCreatingCity] = useState(false);
  const [newSource, setNewSource] = useState("WALK_IN");
  const [newStatusStage, setNewStatusStage] = useState("LEAD_REGISTRATION");
  const [newAddress, setNewAddress] = useState("");
  const [newBillingAddress, setNewBillingAddress] = useState("");
  const [billingSameAsInstallation, setBillingSameAsInstallation] = useState(false);
  const [newBroughtByAgentName, setNewBroughtByAgentName] = useState("");

  // User referral states
  const [referralUsers, setReferralUsers] = useState<
    { id: string; name: string; role: string }[]
  >([]);
  const [referralSearch, setReferralSearch] = useState("");
  const [referredByUserId, setReferredByUserId] = useState<string | null>(null);
  const [isReferralDropdownOpen, setIsReferralDropdownOpen] = useState(false);

  // Channel Partner states
  const [channelPartners, setChannelPartners] = useState<any[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [partnerSearch, setPartnerSearch] = useState("");
  const [isPartnerDropdownOpen, setIsPartnerDropdownOpen] = useState(false);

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
      fetch("/api/cities").then((res) => res.json()),
      fetch("/api/profile").then((res) => res.json()),
      fetch("/api/channel-partners").then((res) => res.json()),
    ])
      .then(async ([leadsRes, citiesData, profileData, partnersData]) => {
        // if (profileData) {
        //   setCurrentUser(profileData);
        //   if (
        //     profileData.role !== "SUPER_ADMIN" &&
        //     profileData.role !== "MANAGER" &&
        //     profileData.role !== "CITY_ADMIN"
        //   ) {
        //     router.replace("/dashboard");
        //     return;
        //   }
        // }
        if (profileData) {
          setCurrentUser(profileData);
        }
        if (leadsRes.ok) {
          const leadsData = await leadsRes.json();
          setLeads(leadsData);

          // Read custom KPI headers
          const headerWonCount = leadsRes.headers.get("X-Won-Count");
          const headerWonValue = leadsRes.headers.get("X-Won-Value");
          if (headerWonCount) setWonCount(Number(headerWonCount));
          if (headerWonValue) setWonValueLakhs(headerWonValue);
        }
        if (Array.isArray(citiesData)) setCities(citiesData);
        if (Array.isArray(partnersData)) setChannelPartners(partnersData);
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

  const fetchLeadDocs = async (customerId: string) => {
    setIsLoadingDocs(true);
    try {
      const res = await fetch(`/api/documents/customer/${customerId}`);
      if (res.ok) {
        const data = await res.json();
        setLeadDocs(data.assignedDocuments || []);
      }
    } catch (err) {
      console.error("Error fetching lead documents:", err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    if (activeDetailLead) {
      setActiveTab("overview");
      fetchLeadDetail(activeDetailLead.id);
      fetchLeadDocs(activeDetailLead.id);
    } else {
      setDetailedLead(null);
      setLeadDocs([]);
    }
  }, [activeDetailLead]);

  useEffect(() => {
    if (billingSameAsInstallation) {
      setNewBillingAddress(newAddress);
    }
  }, [billingSameAsInstallation, newAddress]);

  useEffect(() => {
    if (newSource !== "REFERRAL" || referralUsers.length > 0) return;

    // axios
    //   .get("/api/users/referral-users")
    //   .then((res) => setReferralUsers(res.data))
    //   .catch((err) => console.error("Error loading referral users:", err));

    async function loadReferralUsers() {
      try {
        const res = await axios.get("/api/users/referral-users");
        setReferralUsers(res.data);
      } catch (err) {
        console.error("Error loading referral users:", err);
      }
    }

    loadReferralUsers();
  }, [newSource]);

  // Search existing customers (waits 300ms after typing stops)
  useEffect(() => {
    setCustomerResults([]);
    if (customerSearch.trim().length < 2) return;

    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get("/api/leads/search", {
          params: { q: customerSearch.trim() },
        });
        if (!ignore) setCustomerResults(res.data);
      } catch (err) {
        console.error("Error searching customers:", err);
      }
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [customerSearch]);

  // Fill the form with the selected customer's details
  const handleSelectCustomer = (customer: ExistingCustomer) => {
    setNewName(customer.name);
    setNewPhone(customer.phone);
    setNewEmail(customer.email || "");
    setNewEbNumber(customer.ebNumber || "");
    setNewCityId(customer.cityId);
    setCitySearch(customer.city.name);
    setNewAddress(customer.address || "");
    setNewBillingAddress(customer.billingAddress || "");
    setBillingSameAsInstallation(false);
    setCustomerSearch("");
    setIsCustomerDropdownOpen(false);
  };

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

  const handleCreateCity = async () => {
    if (!citySearch.trim()) return;

    setIsCreatingCity(true);
    try {
      const res = await fetch("/api/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: citySearch.trim().toUpperCase() }),
      });

      const data = await res.json();

      if (res.ok) {
        setCities((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
        setNewCityId(data.id);
        setCitySearch(data.name);
        setIsCityDropdownOpen(false);
        toast.success(`City "${data.name}" created`);
      } else {
        toast.error(data.error || "Failed to create city");
      }
    } catch (err) {
      console.error("Error creating city:", err);
      toast.error("Error creating city");
    } finally {
      setIsCreatingCity(false);
    }
  };

  // Add Lead Modal submit handler
  // const handleAddLeadSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   // if (!newName.trim() || !newPhone.trim() || !newCityId || !newEbNumber.trim()) {
  //   if (!newName.trim() || !newPhone.trim() || !newCityId) {
  //     toast.error("Please fill in all required fields.");
  //     return;
  //   }
  //   if (newSource === "IN_OFFICE" && !newBroughtByAgentName.trim()) {
  //     toast.error("Please enter the name of the agent who brought this lead.");
  //     return;
  //   }

  //   try {
  //     const res = await fetch("/api/leads", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         name: newName.trim(),
  //         phone: newPhone.trim(),
  //         email: newEmail.trim() || null,
  //         cityId: newCityId,
  //         source: newSource,
  //         currentStage: newStatusStage,
  //         address: newAddress || null,
  //         billingAddress: newBillingAddress || null,
  //         channelPartnerId: selectedPartnerId,
  //         ebNumber: newEbNumber.trim(),
  //         broughtByAgentName:
  //           newSource === "IN_OFFICE" ? newBroughtByAgentName.trim() : null,
  //       }),
  //     });

  //     if (res.ok) {
  //       // Reset fields
  //       setNewName("");
  //       setNewPhone("");
  //       setNewEmail("");
  //       setNewCityId("");
  //       setCitySearch("");
  //       setNewSource("WALK_IN");
  //       setNewStatusStage("LEAD_REGISTRATION");
  //       setNewAddress("");
  //       setNewBillingAddress("");
  //       setBillingSameAsInstallation(false);
  //       setNewEbNumber("");
  //       setNewBroughtByAgentName("");
  //       setSelectedPartnerId(null);
  //       setIsAddModalOpen(false);
  //       refreshLeadsList();
  //       toast.success("Lead registered successfully");
  //     } else {
  //       const errData = await res.json();
  //       // alert(errData.error || "Failed to create lead.");
  //       toast.error(errData.error || "Failed to create lead.");
  //     }
  //   } catch (err) {
  //     console.error("Error saving lead:", err);
  //   }
  // };

  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newName.trim() || !newPhone.trim() || !newCityId) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (newSource === "IN_OFFICE" && !newBroughtByAgentName.trim()) {
      toast.error("Please enter the name of the agent who brought this lead.");
      return;
    }
    if (newSource === "REFERRAL" && !referralSearch.trim()) {
      toast.error("Please enter who referred this lead (or type N/A).");
      return;
    }

    try {
      await axios.post("/api/leads", {
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim() || null,
        cityId: newCityId,
        source: newSource,
        currentStage: newStatusStage,
        address: newAddress || null,
        billingAddress: newBillingAddress || null,
        channelPartnerId: selectedPartnerId,
        ebNumber: newEbNumber.trim(),
        broughtByAgentName:
          newSource === "IN_OFFICE" ? newBroughtByAgentName.trim() : null,
        referredByUserId: newSource === "REFERRAL" ? referredByUserId : null,
        referredByName:
          newSource === "REFERRAL" && !referredByUserId ? referralSearch.trim() : null,
      });

      // Reset fields
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setNewCityId("");
      setCitySearch("");
      setNewSource("WALK_IN");
      setNewStatusStage("LEAD_REGISTRATION");
      setNewAddress("");
      setNewBillingAddress("");
      setBillingSameAsInstallation(false);
      setNewEbNumber("");
      setNewBroughtByAgentName("");
      setSelectedPartnerId(null);
      setReferralSearch("");
      setReferredByUserId(null);
      setIsReferralDropdownOpen(false);
      setIsAddModalOpen(false);
      refreshLeadsList();
      toast.success("Lead registered successfully");
    } catch (err: any) {
      console.error("Error saving lead:", err);
      toast.error(err.response?.data?.error || "Failed to create lead.");
    }
  };

  // Get dynamic KPI values
  const stats = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => getLeadStatus(l) === "new").length;
    const contactedCount = leads.filter((l) => getLeadStatus(l) === "contacted").length;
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
        (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        lead.city.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatusTab === "all" || getLeadStatus(lead) === selectedStatusTab;

      const matchesPartner =
        filterPartner === "all" || lead.channelPartnerId === filterPartner;

      const matchesSource = filterSource === "all" || lead.source === filterSource;

      return matchesSearch && matchesStatus && matchesPartner && matchesSource;
    });
  }, [leads, searchQuery, selectedStatusTab, filterPartner, filterSource]);

  const handleExportLeads = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        status: selectedStatusTab,
        partner: filterPartner,
        source: filterSource,
      });

      const response = await fetch(`/api/leads/export?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to download lead data");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      const todayStr = new Date().toISOString().slice(0, 10);
      const fileName = fileNameMatch?.[1] ?? `FUJI-SOLAR-Leads-${todayStr}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success(`${filteredLeads.length} lead records downloaded successfully`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to download leads");
    } finally {
      setIsExporting(false);
    }
  };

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

  const filteredReferralUsers = referralUsers.filter((u) =>
    u.name.toLowerCase().includes(referralSearch.toLowerCase()),
  );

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
                  // alert(`Assigning Agent for ${selectedLeadIds.size} leads`);
                  toast.success(`Assigning Agent for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Assign Agent
              </button>
              <button
                onClick={() => {
                  // alert(`Changing Status for ${selectedLeadIds.size} leads`);
                  toast.success(`Changing Status for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Change Status
              </button>
              <button
                onClick={() => {
                  // alert(`Scheduling Follow-up for ${selectedLeadIds.size} leads`);
                  toast.success(`Scheduling Follow-up for ${selectedLeadIds.size} leads`);
                  clearSelection();
                }}
                className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-lg transition-colors border-none cursor-pointer"
              >
                Schedule Follow-up
              </button>
              <button
                onClick={() => {
                  // alert(`Exporting ${selectedLeadIds.size} selected leads`);
                  toast.success(`Exporting ${selectedLeadIds.size} selected leads`);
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
      <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0 bg-white pt-14 md:pt-4">
        {/* ROW 1: Page Title, Search Input, and Utility Buttons */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[17px] font-bold text-gray-900 m-0">Leads</h2>
          </div>

          {/* Search bar inside input */}
          <div className="flex-1 max-w-70 relative">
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
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
              className={`p-2 border rounded-lg transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
                isFilterPanelOpen || filterPartner !== "all" || filterSource !== "all"
                  ? "bg-blue-50 border-blue-200 text-[#1d6fa4] hover:bg-blue-100"
                  : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700"
              }`}
            >
              <Filter size={15} />
            </button>

            <button
              onClick={() => void handleExportLeads()}
              disabled={isExporting}
              className="border border-gray-200 bg-white hover:bg-gray-50 disabled:bg-gray-100 text-gray-700 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 size={14} className="animate-spin text-[#1d6fa4]" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download size={14} className="text-gray-600" />
                  <span>Download / Export</span>
                </>
              )}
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

        {/* COLLAPSIBLE FILTER PANEL */}
        {isFilterPanelOpen && (
          <div className="bg-gray-50/50 p-3 rounded-lg border border-gray-200 flex items-center flex-wrap gap-4 animate-in fade-in duration-200">
            {/* Filter Channel Partner */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
                Channel Partner
              </span>
              <select
                value={filterPartner}
                onChange={(e) => setFilterPartner(e.target.value)}
                className="bg-white text-gray-600 border border-gray-200 rounded-md px-2.5 py-1.5 text-xs outline-none focus:border-[#1d6fa4] cursor-pointer"
              >
                <option value="all">All Channel Partners</option>
                {channelPartners.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name}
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
                className="bg-white text-gray-600 border border-gray-200 rounded-md px-2.5 py-1.5 text-xs outline-none focus:border-[#1d6fa4]"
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
                className="bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs text-gray-600 outline-none focus:border-[#1d6fa4]"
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
            {(filterPartner !== "all" ||
              filterSource !== "all" ||
              selectedStatusTab !== "all") && (
              <button
                onClick={() => {
                  setFilterPartner("all");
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
            {["all", "new", "contacted", "sitevisit", "quoted", "lost"].map((tab) => {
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
                  <span className="text-gray-400 font-normal ml-0.5">{count}</span>
                </button>
              );
            })}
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
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 border-b border-gray-100 shrink-0 bg-white ">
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
        <table className="w-full text-left border-collapse table-fixed min-w-190">
          <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
            <tr className="bg-gray-50/75 backdrop-blur-[2px]">
              {/* Checkbox Header */}
              <th className="w-10 py-3 pl-4">
                {/* <input
                  type="checkbox"
                  checked={
                    filteredLeads.length > 0 &&
                    filteredLeads.every((l) => selectedLeadIds.has(l.id))
                  }
                  onChange={toggleAllRows}
                  className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                /> */}
              </th>
              {/* Lead Header */}
              <th className="w-62.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Lead
              </th>
              {/* Location Header */}
              <th className="w-32.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Location
              </th>
              {/* Source Header */}
              <th className="w-32.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Source
              </th>
              {/* Status Header */}
              <th className="w-35 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Status
              </th>
              {/* Channel Partner Header */}
              <th className="w-40 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Channel Partner
              </th>
              {/* Follow-up Header */}
              <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                Follow-up
              </th>
              {/* Actions Header */}
              <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoadingLeads ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-20 text-center text-xs text-gray-400 bg-white font-medium"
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
                    {/* <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 border border-gray-100">
                      💼
                    </div> */}
                    <div className="flex flex-col gap-1">
                      <h4 className="text-xs font-bold text-gray-800">No leads found</h4>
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
                const avatarStyle = getAvatarStyle(lead.name);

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
                      className={`py-2.5 pl-4 ${isSelected ? "border-l-[3px] border-blue-600 pl-3.25" : ""}`}
                      // onClick={(e) => {
                      //   e.stopPropagation();
                      //   toggleRowSelect(lead.id);
                      // }}
                    >
                      {/* <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}} // Controlled by cell click container
                        className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                      /> */}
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
                    <td className="py-2.5 px-3 text-xs text-gray-700 font-medium truncate">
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
                        {STATUS_BADGES[getLeadStatus(lead)]?.label || getLeadStatus(lead)}
                      </span>
                    </td>

                    {/* Channel Partner Cell */}
                    <td className="py-2.5 px-3 text-xs text-gray-700 font-medium truncate">
                      {lead.channelPartner?.name || "Direct (None)"}
                    </td>

                    {/* Follow-up Cell */}
                    <td className="py-2.5 px-3">
                      <span className={followUp.classes}>{followUp.text}</span>
                    </td>

                    {/* Action Buttons Cell */}
                    <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={`tel:+91${lead.phone}`}
                          title="Call Lead"
                          className="w-6.5 h-6.5 border border-gray-200 bg-white hover:bg-gray-100 rounded-lg text-blue-500 transition-colors flex items-center justify-center shrink-0"
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={`https://wa.me/91${lead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Message on WhatsApp"
                          className="w-6.5 h-6.5 border border-gray-200 bg-white hover:bg-gray-100 rounded-lg text-gray-400 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          {/* <MoreHorizontal size={13} /> */}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="fill-green-400 "
                          >
                            <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                            <g
                              id="SVGRepo_tracerCarrier"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            ></g>
                            <g id="SVGRepo_iconCarrier">
                              {" "}
                              <path
                                d="M17.6 6.31999C16.8669 5.58141 15.9943 4.99596 15.033 4.59767C14.0716 4.19938 13.0406 3.99622 12 3.99999C10.6089 4.00135 9.24248 4.36819 8.03771 5.06377C6.83294 5.75935 5.83208 6.75926 5.13534 7.96335C4.4386 9.16745 4.07046 10.5335 4.06776 11.9246C4.06507 13.3158 4.42793 14.6832 5.12 15.89L4 20L8.2 18.9C9.35975 19.5452 10.6629 19.8891 11.99 19.9C14.0997 19.9001 16.124 19.0668 17.6222 17.5816C19.1205 16.0965 19.9715 14.0796 19.99 11.97C19.983 10.9173 19.7682 9.87634 19.3581 8.9068C18.948 7.93725 18.3505 7.05819 17.6 6.31999ZM12 18.53C10.8177 18.5308 9.65701 18.213 8.64 17.61L8.4 17.46L5.91 18.12L6.57 15.69L6.41 15.44C5.55925 14.0667 5.24174 12.429 5.51762 10.8372C5.7935 9.24545 6.64361 7.81015 7.9069 6.80322C9.1702 5.79628 10.7589 5.28765 12.3721 5.37368C13.9853 5.4597 15.511 6.13441 16.66 7.26999C17.916 8.49818 18.635 10.1735 18.66 11.93C18.6442 13.6859 17.9355 15.3645 16.6882 16.6006C15.441 17.8366 13.756 18.5301 12 18.53ZM15.61 13.59C15.41 13.49 14.44 13.01 14.26 12.95C14.08 12.89 13.94 12.85 13.81 13.05C13.6144 13.3181 13.404 13.5751 13.18 13.82C13.07 13.96 12.95 13.97 12.75 13.82C11.6097 13.3694 10.6597 12.5394 10.06 11.47C9.85 11.12 10.26 11.14 10.64 10.39C10.6681 10.3359 10.6827 10.2759 10.6827 10.215C10.6827 10.1541 10.6681 10.0941 10.64 10.04C10.64 9.93999 10.19 8.95999 10.03 8.56999C9.87 8.17999 9.71 8.23999 9.58 8.22999H9.19C9.08895 8.23154 8.9894 8.25465 8.898 8.29776C8.8066 8.34087 8.72546 8.403 8.66 8.47999C8.43562 8.69817 8.26061 8.96191 8.14676 9.25343C8.03291 9.54495 7.98287 9.85749 8 10.17C8.0627 10.9181 8.34443 11.6311 8.81 12.22C9.6622 13.4958 10.8301 14.5293 12.2 15.22C12.9185 15.6394 13.7535 15.8148 14.58 15.72C14.8552 15.6654 15.1159 15.5535 15.345 15.3915C15.5742 15.2296 15.7667 15.0212 15.91 14.78C16.0428 14.4856 16.0846 14.1583 16.03 13.84C15.94 13.74 15.81 13.69 15.61 13.59Z"
                                fill=""
                              ></path>{" "}
                            </g>
                          </svg>
                        </a>
                        {/* <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          
                          className="w-6.5 h-6.5 border text-blue-600 hover:text-blue-700 border-gray-200 bg-white hover:bg-gray-100 rounded-lg text-[#25D366] transition-colors flex items-center justify-center shrink-0"
                        >
                          <MessageCircle size={13} />
                        </a> */}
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-9999 animate-[fadeIn_0.2s_ease-out] p-4 sm:p-6">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md sm:max-w-lg md:max-w-xl max-h-[90vh] overflow-hidden border border-gray-200 animate-[zoomIn_0.25s_ease-out] flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
              <h3 className="text-sm font-semibold text-gray-900 m-0">Add New Lead</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-600 hover:text-gray-800 bg-transparent border-none cursor-pointer p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleAddLeadSubmit}
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 scrollbar-thin">
                {/* Search existing customer */}
                <div className="flex flex-col gap-1 relative">
                  <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    Search Existing Customer (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setIsCustomerDropdownOpen(true);
                    }}
                    onFocus={() => setIsCustomerDropdownOpen(true)}
                    onBlur={() => setIsCustomerDropdownOpen(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.preventDefault(); // don't submit the form
                    }}
                    placeholder="Search by name, phone, address…"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                  />

                  {isCustomerDropdownOpen && customerResults.length > 0 && (
                    <div
                      onMouseDown={(e) => e.preventDefault()}
                      className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col max-h-52 overflow-y-auto divide-y divide-gray-50"
                    >
                      {customerResults.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectCustomer(c)}
                          className="text-left px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent flex flex-col"
                        >
                          <span className="font-semibold text-gray-900">
                            {c.name} • {c.phone}
                          </span>
                          <span className="text-gray-400">
                            {c.city.name}
                            {c.address ? ` • ${c.address}` : ""}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    Lead Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="e.g. +91 99999 88888"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    EB Number
                  </label>
                  <input
                    type="text"
                    // required
                    value={newEbNumber}
                    onChange={(e) => setNewEbNumber(e.target.value)}
                    placeholder="e.g. 123456789012"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="e.g. name@example.com"
                    className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {/* <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      City *
                    </label>
                    <select
                      required
                      value={newCityId}
                      onChange={(e) => setNewCityId(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 focus:border-[#1d6fa4] cursor-pointer"
                    >
                      <option value="">Select City</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div> */}
                  <div className="flex flex-col gap-1 relative">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      City *
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                        className="w-full text-left px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 flex items-center justify-between cursor-pointer focus:border-[#1d6fa4]"
                      >
                        <span className={newCityId ? "" : "text-gray-400"}>
                          {newCityId
                            ? cities.find((c) => c.id === newCityId)?.name
                            : "Select or create city"}
                        </span>
                        <span className="text-gray-400">▼</span>
                      </button>

                      {isCityDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 flex flex-col gap-2 max-h-52 overflow-y-auto">
                          <input
                            type="text"
                            required
                            placeholder="Search or type a new city..."
                            value={citySearch}
                            onChange={(e) => setCitySearch(e.target.value)}
                            className="w-full px-2 uppercase py-1.5 border border-gray-200 bg-white rounded-md text-xs outline-none focus:border-[#1d6fa4] text-gray-800 placeholder-gray-400"
                          />
                          <div className="flex flex-col max-h-40 overflow-y-auto divide-y divide-gray-50">
                            {cities
                              .filter((c) =>
                                c.name.toLowerCase().includes(citySearch.toLowerCase()),
                              )
                              .map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    setNewCityId(c.id);
                                    setCitySearch(c.name);
                                    setIsCityDropdownOpen(false);
                                  }}
                                  className="text-left px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent"
                                >
                                  {c.name}
                                </button>
                              ))}

                            {citySearch.trim() &&
                              !cities.some(
                                (c) =>
                                  c.name.toLowerCase() ===
                                  citySearch.trim().toLowerCase(),
                              ) && (
                                <button
                                  type="button"
                                  onClick={handleCreateCity}
                                  disabled={isCreatingCity}
                                  className="text-left px-2.5 py-2 text-xs text-[#1d6fa4] font-semibold hover:bg-blue-50 cursor-pointer border-none bg-transparent disabled:opacity-50"
                                >
                                  {isCreatingCity
                                    ? "Creating..."
                                    : `+ Add City "${citySearch.trim().toUpperCase()}"`}
                                </button>
                              )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      Source *
                    </label>
                    <select
                      required
                      value={newSource}
                      onChange={(e) => setNewSource(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 focus:border-[#1d6fa4] cursor-pointer"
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
                  {/* Referred By — only when source is Referral */}
                  {newSource === "REFERRAL" && (
                    <div className="flex flex-col gap-1 col-span-2 relative">
                      <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                        Referred By *
                      </label>
                      <input
                        type="text"
                        required
                        value={referralSearch}
                        onChange={(e) => {
                          setReferralSearch(e.target.value);
                          setReferredByUserId(null);
                          setIsReferralDropdownOpen(true);
                        }}
                        onFocus={() => setIsReferralDropdownOpen(true)}
                        onBlur={() => setIsReferralDropdownOpen(false)}
                        placeholder="Select an employee or type a name (N/A if none)"
                        className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                      />

                      {isReferralDropdownOpen && filteredReferralUsers.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col max-h-40 overflow-y-auto divide-y divide-gray-50">
                          {filteredReferralUsers.map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onMouseDown={() => {
                                setReferredByUserId(u.id);
                                setReferralSearch(u.name);
                                setIsReferralDropdownOpen(false);
                              }}
                              className="text-left px-2.5 py-2 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent flex items-center justify-between"
                            >
                              <span>{u.name}</span>
                              <span className="text-xs text-gray-400 uppercase">
                                {u.role.replace(/_/g, " ")}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      Initial Status
                    </label>
                    <select
                      value={newStatusStage}
                      onChange={(e) => setNewStatusStage(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 focus:border-[#1d6fa4] cursor-pointer"
                    >
                      <option value="LEAD_REGISTRATION">New</option>
                      <option value="QUALIFIED">Contacted</option>
                      <option value="SITE_VISIT_SCHEDULED">Site Visit</option>
                      <option value="QUOTATION_DRAFTED">Quoted</option>
                      <option value="QUOTATION_APPROVED">Won</option>
                    </select>
                  </div>

                  {/* Address */}
                  {/* <div className="flex flex-col gap-1 col-span-2">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      Address
                    </label>
                    <textarea
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="e.g. 123 Street Address"
                      rows={2}
                      className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] resize-none"
                    />
                  </div> */}
                  {/* Installation Address */}
                  <div className="flex flex-col gap-1 col-span-2">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      Installation Address
                    </label>
                    <textarea
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="e.g. 123 Street Address"
                      rows={2}
                      className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] resize-none"
                    />
                  </div>

                  {/* Billing Address */}
                  <div className="flex flex-col gap-1 col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                        Billing Address
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={billingSameAsInstallation}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setBillingSameAsInstallation(checked);
                            setNewBillingAddress(checked ? newAddress : "");
                          }}
                          className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                        />
                        <span className="text-[10px] font-semibold text-gray-500 normal-case">
                          Same as installation address
                        </span>
                      </label>
                    </div>
                    <textarea
                      value={newBillingAddress}
                      onChange={(e) => setNewBillingAddress(e.target.value)}
                      placeholder="e.g. Same or different billing address"
                      rows={2}
                      disabled={billingSameAsInstallation}
                      className={`px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs placeholder-gray-400 focus:border-[#1d6fa4] resize-none ${
                        billingSameAsInstallation
                          ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                          : "bg-white text-gray-800"
                      }`}
                    />
                  </div>

                  {/* Agent Name — only when source is In-Office */}
                  {newSource === "IN_OFFICE" && (
                    <div className="flex flex-col gap-1 col-span-2">
                      <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                        Agent Name (Who brought this lead) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newBroughtByAgentName}
                        onChange={(e) => setNewBroughtByAgentName(e.target.value)}
                        placeholder="e.g. Ramesh Kumar"
                        className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] transition-all"
                      />
                    </div>
                  )}

                  {/* Channel Partner Dropdown */}
                  <div className="flex flex-col gap-1 relative col-span-2">
                    <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                      Channel Partner (Optional)
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsPartnerDropdownOpen(!isPartnerDropdownOpen)}
                        className="w-full text-left px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 flex items-center justify-between cursor-pointer focus:border-[#1d6fa4]"
                      >
                        <span>
                          {selectedPartnerId
                            ? channelPartners.find((cp) => cp.id === selectedPartnerId)
                                ?.name
                            : "None (Direct)"}
                        </span>
                        <span className="text-gray-400">▼</span>
                      </button>

                      {isPartnerDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 flex flex-col gap-2 max-h-52 overflow-y-auto">
                          <input
                            type="text"
                            placeholder="Search channel partner..."
                            value={partnerSearch}
                            onChange={(e) => setPartnerSearch(e.target.value)}
                            className="w-full px-2 py-1.5 border border-gray-200 bg-white rounded-md text-xs outline-none focus:border-[#1d6fa4] text-gray-800 placeholder-gray-400"
                          />
                          <div className="flex flex-col max-h-40 overflow-y-auto divide-y divide-gray-50">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPartnerId(null);
                                setIsPartnerDropdownOpen(false);
                                setPartnerSearch("");
                              }}
                              className="text-left px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent"
                            >
                              None (Direct)
                            </button>
                            {channelPartners
                              .filter((cp) =>
                                cp.name
                                  .toLowerCase()
                                  .includes(partnerSearch.toLowerCase()),
                              )
                              .map((cp) => (
                                <button
                                  key={cp.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedPartnerId(cp.id);
                                    setIsPartnerDropdownOpen(false);
                                    setPartnerSearch("");
                                  }}
                                  className="text-left px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent"
                                >
                                  {cp.name}
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setCitySearch("");
                    setNewCityId("");
                    setIsCityDropdownOpen(false);
                    setNewBillingAddress("");
                    setBillingSameAsInstallation(false);
                    setReferralSearch("");
                    setReferredByUserId(null);
                    setCustomerSearch("");
                    setNewName("");
                    setNewPhone("");
                    setNewEmail("");
                    setNewEbNumber("");
                    setNewAddress("");
                  }}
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
            ? new Date(primaryConv.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })
            : new Date(activeDetailLead.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              });

          const lastMessage =
            primaryConv?.messages && primaryConv.messages.length > 0
              ? primaryConv.messages[0].text
              : "No messages yet.";

          const avatarStyle = getAvatarStyle(activeDetailLead.name);
          const hasConversation =
            detailedLead?.conversations && detailedLead.conversations.length > 0;
          const firstConvId = hasConversation ? detailedLead.conversations![0].id : null;

          // System size is the sum of systemKw in associated projects
          // const totalSystemKw =
          //   detailedLead?.projects?.reduce((acc, p) => acc + Number(p.systemKw), 0) || 0;
          // // const systemSizeStr = totalSystemKw > 0 ? `${totalSystemKw} kW` : "—";
          // const systemSizeStr = detailedLead?.projects?.[0]?.systemKw
          //   ? `${detailedLead.projects[0].systemKw} kW`
          //   : "—";

          const projectSystemKw = detailedLead?.projects?.[0]?.systemKw;

          const assessmentSystemCapacity =
            detailedLead?.siteAssessments?.[0]?.recommendedSystemCapacity;

          const systemSizeStr = projectSystemKw
            ? `${Number(projectSystemKw)} kW`
            : assessmentSystemCapacity || "—";

          const followUpDateVal = detailedLead
            ? getCustomerFollowUpDate(detailedLead)
            : getCustomerFollowUpDate(activeDetailLead);

          return (
            <div className="fixed inset-0 z-9990 flex justify-end ">
              <div
                className="absolute inset-0 bg-black/20 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
                onClick={() => setActiveDetailLead(null)}
              ></div>

              {/* Drawer Panel */}
              <div className="relative w-full max-w-sm h-full bg-white border-l border-gray-200 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
                {/* Drawer Header */}
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-gray-600">
                    Lead Detail Panel
                  </span>
                  <button
                    onClick={() => setActiveDetailLead(null)}
                    className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1 flex items-center justify-center rounded-lg hover:bg-gray-100"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Sticky Profile Card Summary */}
                <div className="px-5 py-4 border-b border-gray-100 bg-white shrink-0">
                  <div className="flex items-center gap-3.5">
                    <div
                      style={{
                        backgroundColor: avatarStyle.bg,
                        color: avatarStyle.text,
                      }}
                      className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-black/10 "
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
                </div>

                {/* Tabs Row */}
                <div className="flex border-b border-gray-100 bg-gray-50 text-center shrink-0">
                  {(
                    [
                      { id: "overview", label: "Overview" },
                      // { id: "timeline", label: "Timeline" },
                      // { id: "documents", label: "Documents" },
                      // { id: "payments", label: "Payments" },
                      // { id: "activity", label: "Activity Log" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 cursor-pointer border-b-2 py-3 text-[10px] font-bold uppercase tracking-wider transition ${
                        activeTab === tab.id
                          ? "border-[#1d6fa4] text-[#1d6fa4] bg-white font-extrabold"
                          : "border-transparent text-gray-400 hover:text-gray-650 hover:bg-gray-100/50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Drawer Content Area (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-none">
                  {isLoadingDetail ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 py-20 text-xs text-gray-400 font-medium">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1d6fa4]"></div>
                      <span>Loading lead details...</span>
                    </div>
                  ) : !detailedLead ? (
                    <div className="text-center text-xs text-red-500 py-10 font-semibold">
                      Failed to load lead details.
                    </div>
                  ) : (
                    <>
                      {/* Overview Tab Content */}
                      {activeTab === "overview" && (
                        <>
                          {/* Quick Actions Bar */}
                          <div className="flex items-center gap-2 border-b border-gray-100 pb-5 justify-between">
                            <a
                              href={`tel:+91${detailedLead.phone}`}
                              title="Call Lead"
                              className="flex-1 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-blue-500 transition-colors flex items-center justify-center shrink-0"
                            >
                              <Phone size={13} className="mr-1" />
                              <span className="text-[10px] font-semibold">Call</span>
                            </a>
                            <a
                              href={`https://wa.me/91${detailedLead.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Message on WhatsApp"
                              className="flex-1 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-[#25D366] transition-colors flex items-center justify-center shrink-0"
                            >
                              <MessageCircle size={13} className="mr-1" />
                              <span className="text-[10px] font-semibold">WhatsApp</span>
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
                                if (toStatus === "new") targetStage = "LEAD_REGISTRATION";
                                else if (toStatus === "contacted")
                                  targetStage = "QUALIFIED";
                                else if (toStatus === "sitevisit")
                                  targetStage = "SITE_VISIT_SCHEDULED";
                                else if (toStatus === "quoted")
                                  targetStage = "QUOTATION_DRAFTED";
                                else if (toStatus === "won")
                                  targetStage = "QUOTATION_APPROVED";
                                else if (toStatus === "lost") targetStage = "LOST";

                                if (targetStage === detailedLead.currentStage) return;

                                const perm = checkClientPermission(
                                  currentUser,
                                  detailedLead,
                                  detailedLead.currentStage,
                                  targetStage,
                                );
                                if (!perm.allowed) {
                                  toast.error(perm.reason || "Transition not allowed.");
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
                              {Object.entries(STATUS_BADGES).map(([key, details]) => {
                                let targetStage = "LEAD_REGISTRATION";
                                if (key === "new") targetStage = "LEAD_REGISTRATION";
                                else if (key === "contacted") targetStage = "QUALIFIED";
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
                                  <option key={key} value={key} disabled={!perm.allowed}>
                                    {details.label} {!perm.allowed ? "(Restricted)" : ""}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          {/* Channel Partner Update Select */}
                          <div className="flex flex-col gap-1.5 mt-2">
                            <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                              Update Channel Partner
                            </label>
                            <select
                              value={detailedLead.channelPartnerId || ""}
                              onChange={async (e) => {
                                const newPartnerId = e.target.value || null;
                                try {
                                  const res = await fetch(
                                    `/api/leads/${detailedLead.id}`,
                                    {
                                      method: "PATCH",
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                      body: JSON.stringify({
                                        channelPartnerId: newPartnerId,
                                      }),
                                    },
                                  );
                                  if (res.ok) {
                                    toast.success(
                                      "Channel Partner updated successfully.",
                                    );
                                    await refreshLeadsList();
                                    fetchLeadDetail(detailedLead.id);
                                  } else {
                                    const data = await res.json();
                                    toast.error(
                                      data.error || "Failed to update Channel Partner.",
                                    );
                                  }
                                } catch (err: any) {
                                  toast.error(
                                    err.message || "Error updating Channel Partner.",
                                  );
                                }
                              }}
                              className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 font-semibold cursor-pointer focus:border-[#1d6fa4] transition-colors"
                            >
                              <option value="">None (Direct)</option>
                              {channelPartners.map((cp) => (
                                <option key={cp.id} value={cp.id}>
                                  {cp.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Lead Origin Information & kW system size */}
                          <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                            <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0">
                              Lead Origin & Information
                            </h4>

                            {/* Lead Source */}
                            <div className="flex items-start gap-3 text-xs">
                              <div className="flex items-start gap-3 text-xs">
                                <Pin
                                  size={15}
                                  className="text-gray-600 shrink-0 mt-0.5"
                                />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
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
                                className="text-gray-600 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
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
                                className="text-gray-600 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col min-w-0">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Last Message
                                </span>
                                <span className="text-gray-600 pt-1 italic font-medium truncate max-w-70">
                                  &quot;{lastMessage}&quot;
                                </span>
                              </div>
                            </div>

                            {/* System Size */}
                            <div className="flex items-start gap-3 text-xs">
                              <div className="flex items-start gap-3 text-xs">
                                <Ruler
                                  size={15}
                                  className="text-gray-600 shrink-0 mt-0.5"
                                />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  System Size
                                </span>
                                <span className="text-gray-900 font-bold text-xs">
                                  {systemSizeStr}
                                </span>
                              </div>
                            </div>

                            {/* Channel Partner */}
                            <div className="flex items-start gap-3 text-xs">
                              <User size={15} className="text-gray-500 shrink-0 mt-0.5" />
                              <div className="flex flex-col">
                                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Channel Partner
                                </span>
                                <span className="text-gray-700 font-semibold">
                                  {detailedLead.channelPartner?.name || "Direct (None)"}
                                </span>
                              </div>
                            </div>

                            {/* Address */}
                            {/* <div className="flex items-start gap-3 text-xs">
                              <MapPin
                                size={15}
                                className="text-gray-500 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Address
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {detailedLead.address || "N/A"}
                                </span>
                              </div>
                            </div> */}

                            {/* Installation Address */}
                            <div className="flex items-start gap-3 text-xs">
                              <MapPin
                                size={15}
                                className="text-gray-500 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Installation Address
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {detailedLead.address || "N/A"}
                                </span>
                              </div>
                            </div>

                            {/* Billing Address */}
                            <div className="flex items-start gap-3 text-xs">
                              <MapPin
                                size={15}
                                className="text-gray-500 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Billing Address
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {detailedLead.billingAddress || "N/A"}
                                </span>
                              </div>
                            </div>

                            {/* Agent Name — only shown when source is In-Office */}
                            {detailedLead.source === "IN_OFFICE" && (
                              <div className="flex items-start gap-3 text-xs">
                                <User
                                  size={15}
                                  className="text-gray-500 shrink-0 mt-0.5"
                                />
                                <div className="flex flex-col">
                                  <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                    Brought By (Agent)
                                  </span>
                                  <span className="text-gray-700 font-medium">
                                    {detailedLead.broughtByAgentName || "N/A"}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* EB number */}
                            <div className="flex items-start gap-3 text-xs">
                              <Newspaper
                                size={15}
                                className="text-gray-500 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  EB Number
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {detailedLead.ebNumber || "N/A"}
                                </span>
                              </div>
                            </div>

                            {/* Location */}
                            <div className="flex items-start gap-3 text-xs">
                              <MapPin
                                size={15}
                                className="text-gray-600 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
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
                                className="text-gray-600 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  Created Date
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {new Date(detailedLead.createdAt).toLocaleString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                              </div>
                            </div>

                            {/* Field Follow-up Date */}
                            <div className="flex items-start gap-3 text-xs">
                              <Calendar
                                size={15}
                                className="text-gray-600 shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col">
                                <span className="text-gray-600 text-[10px] uppercase font-bold tracking-wider mb-0.5">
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
                                      console.error("Error setting follow up date:", err);
                                    }
                                  }}
                                  className="px-2 py-1 rounded border border-gray-500 outline-none text-xs text-gray-700 font-semibold focus:border-[#1d6fa4] transition-colors mt-0.5"
                                />
                              </div>
                            </div>
                          </div>

                          {/* NOTES SECTION */}
                          <div className="flex flex-col gap-4">
                            <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0 flex items-center justify-between">
                              <span>Notes</span>
                              <span className="text-gray-600 font-normal">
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
                            <div className="flex flex-col gap-3 max-h-50 overflow-y-auto pr-1 scrollbar-none">
                              {!(detailedLead.remarks && detailedLead.remarks.length) ? (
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
                                          {new Date(note.createdAt).toLocaleString()}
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
                        </>
                      )}

                      {/* Timeline Tab Content */}
                      {activeTab === "timeline" && (
                        <>
                          {/* FOLLOW UPS / REMINDERS */}
                          <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                            <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0 flex items-center justify-between">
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
                                onChange={(e) => setNewReminderTitle(e.target.value)}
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
                                      toast.success("Reminder set successfully");
                                    }
                                  } catch (err) {
                                    console.error("Error creating reminder:", err);
                                    toast.error("Error creating reminder");
                                  }
                                }}
                                disabled={!newReminderTitle.trim() || !newReminderDate}
                                className="self-end px-3 py-1 bg-[#1d6fa4] hover:bg-[#15537c] text-white text-[11px] font-bold rounded-md transition-colors border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Add Reminder
                              </button>
                            </div>

                            {/* Reminders list by category */}
                            <div className="flex flex-col gap-3 max-h-62.5 overflow-y-auto pr-1 scrollbar-none">
                              {Object.entries(remindersByCategory).map(
                                ([category, items]) => {
                                  if (items.length === 0) return null;
                                  return (
                                    <div key={category} className="flex flex-col gap-1.5">
                                      <span className="text-[9px] uppercase font-extrabold tracking-wider text-gray-700">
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
                                                          isCompleted: e.target.checked,
                                                        }),
                                                      },
                                                    );
                                                    if (res.ok) {
                                                      fetchLeadDetail(detailedLead.id);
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
                                                  className={`text-xs font-semibold text-gray-800 ${reminder.isCompleted ? "line-through text-gray-600" : ""}`}
                                                >
                                                  {reminder.title}
                                                </span>
                                                <span className="text-[10px] text-gray-650 mt-0.5 font-medium">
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

                          {/* TIMELINE SECTION (pipeline history) */}
                          <div className="flex flex-col gap-4">
                            <h4 className="text-[10px] font-bold tracking-wider text-gray-600 uppercase m-0 flex items-center gap-1.5">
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
                                      <div className="absolute -left-5.75 top-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] bg-purple-400 text-white shadow-sm font-bold">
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
                                          {new Date(event.changedAt).toLocaleString()} by{" "}
                                          {event.changedBy?.name || "System"}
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

                      {/* Documents Tab Content */}
                      {activeTab === "documents" && (
                        <div className="flex flex-col gap-4">
                          <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0 flex items-center justify-between">
                            <span>Assigned Documents</span>
                            <span className="text-gray-600 font-normal">
                              ({leadDocs.length})
                            </span>
                          </h4>
                          {isLoadingDocs ? (
                            <div className="py-10 text-center text-xs text-gray-400 font-medium">
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1d6fa4] mx-auto mb-2"></div>
                              <span>Loading documents...</span>
                            </div>
                          ) : leadDocs.length === 0 ? (
                            <span className="text-xs text-gray-400 italic">
                              No documents assigned to this lead.
                            </span>
                          ) : (
                            <div className="flex flex-col gap-2.5">
                              {leadDocs.map((doc) => (
                                <div
                                  key={doc.id}
                                  className={`border p-3 rounded-lg shadow-sm transition-all flex items-start justify-between ${
                                    doc.isCompleted
                                      ? "bg-emerald-50/25 border-emerald-100/60"
                                      : "bg-white border-gray-150"
                                  }`}
                                >
                                  <div className="flex flex-col gap-0.5 min-w-0">
                                    <span className="text-xs font-semibold text-gray-800 truncate">
                                      {doc.documentName}
                                    </span>
                                    {doc.remarks && (
                                      <span className="text-[10px] text-gray-500 italic mt-0.5">
                                        {doc.remarks}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {doc.isRequired && !doc.isCompleted && (
                                      <span className="text-[9px] font-bold text-red-500 bg-red-50 border border-red-100 px-1.5 py-0.2 rounded-full uppercase">
                                        Required
                                      </span>
                                    )}
                                    <span
                                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                                        doc.isCompleted
                                          ? "bg-green-150/30 text-green-700 border-green-200"
                                          : "bg-gray-50 text-gray-450 border-gray-200"
                                      }`}
                                    >
                                      {doc.isCompleted ? "Completed" : "Pending"}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Payments Tab Content */}
                      {activeTab === "payments" &&
                        (() => {
                          const paymentsList =
                            detailedLead.projects?.flatMap(
                              (p) =>
                                p.invoices?.flatMap(
                                  (inv) =>
                                    inv.payments?.map((pmt) => ({
                                      ...pmt,
                                      invoiceNumber: inv.invoiceNumber,
                                      projectName: p.projectName,
                                    })) || [],
                                ) || [],
                            ) || [];

                          return (
                            <div className="flex flex-col gap-4">
                              <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0 flex items-center justify-between">
                                <span>Payment Records</span>
                                <span className="text-gray-600 font-normal">
                                  ({paymentsList.length})
                                </span>
                              </h4>
                              {paymentsList.length === 0 ? (
                                <span className="text-xs text-gray-400 italic">
                                  No payments recorded for this lead.
                                </span>
                              ) : (
                                <div className="flex flex-col gap-3">
                                  {paymentsList.map((pmt: any) => (
                                    <div
                                      key={pmt.id}
                                      className="bg-white border border-gray-150 p-3 rounded-lg shadow-sm hover:shadow-md transition-all flex flex-col gap-1.5"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-slate-800">
                                          ₹{Number(pmt.amount).toLocaleString("en-IN")}
                                        </span>
                                        <span className="text-[9px] font-extrabold uppercase bg-blue-50 text-blue-700 border border-blue-100/80 px-2 py-0.5 rounded-full">
                                          {pmt.paymentMode.replace(/_/g, " ")}
                                        </span>
                                      </div>
                                      <div className="flex flex-col gap-0.5 text-[10.5px] text-gray-500 font-medium">
                                        <div>
                                          Project:{" "}
                                          <span className="font-semibold text-gray-700">
                                            {pmt.projectName}
                                          </span>
                                        </div>
                                        <div>
                                          Invoice:{" "}
                                          <span className="font-semibold text-gray-700">
                                            {pmt.invoiceNumber}
                                          </span>
                                        </div>
                                        {pmt.transactionId && (
                                          <div>
                                            Txn ID:{" "}
                                            <span className="font-mono text-gray-700">
                                              {pmt.transactionId}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-[9.5px] text-gray-450 border-t border-gray-100 pt-1.5 mt-0.5 font-semibold">
                                        Paid At:{" "}
                                        {new Date(pmt.paidAt).toLocaleDateString()}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                      {/* Activity Log Tab Content */}
                      {activeTab === "activity" && (
                        <div className="flex flex-col gap-4">
                          <h4 className="text-[10px] font-bold tracking-wider text-gray-800 uppercase m-0 flex items-center justify-between">
                            <span>Activity Audit Trail</span>
                            <span className="text-gray-600 font-normal">
                              ({(detailedLead.leadActivities || []).length})
                            </span>
                          </h4>
                          <div className="relative pl-5 border-l-2 border-gray-150 flex flex-col gap-6 ml-3 my-2 text-xs">
                            {!(
                              detailedLead.leadActivities &&
                              detailedLead.leadActivities.length
                            ) ? (
                              <span className="text-xs text-gray-400 italic">
                                No activities logged yet.
                              </span>
                            ) : (
                              detailedLead.leadActivities.map((act) => {
                                const initials = getInitials(act.user?.name || "System");
                                const avatarCol = getAvatarStyle(
                                  act.user?.name || "System",
                                );
                                return (
                                  <div
                                    key={act.id}
                                    className="relative flex gap-3.5 items-start"
                                  >
                                    {/* Avatar circle */}
                                    <div
                                      className="absolute -left-9.5 top-0.5 w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm border-2 border-white "
                                      style={{
                                        backgroundColor: avatarCol.bg,
                                        color: avatarCol.text,
                                      }}
                                    >
                                      {initials}
                                    </div>

                                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-slate-800 text-[12.5px] leading-tight">
                                          {act.user?.name || "System"}
                                        </span>
                                        <span className="text-[8.5px] uppercase font-bold text-gray-400 leading-none">
                                          ({act.user?.role || "USER"})
                                        </span>
                                        <span
                                          className={`px-1.5 py-0.5 text-[8px] font-bold tracking-wider rounded-md uppercase border  ${
                                            act.action === "STAGE_CHANGED"
                                              ? "bg-blue-50 text-blue-700 border-blue-150"
                                              : act.action === "LEAD_CREATED"
                                                ? "bg-emerald-50/60 text-emerald-800 border-emerald-150"
                                                : "bg-gray-50 text-gray-700 border-gray-200"
                                          }`}
                                        >
                                          {formatActivityAction(act.action)}
                                        </span>
                                      </div>

                                      {act.action === "STAGE_CHANGED" && (
                                        <div className="flex items-center gap-1.5 text-xs text-gray-700 font-semibold my-0.5 flex-wrap leading-none">
                                          {act.fromStage ? (
                                            <>
                                              <span className="px-1.5 py-0.5 bg-gray-50 border border-gray-200 rounded font-bold text-gray-500 text-[9.5px]">
                                                {getStageLabel(act.fromStage)}
                                              </span>
                                              <span className="text-gray-455 font-bold">
                                                →
                                              </span>
                                            </>
                                          ) : null}
                                          <span className="px-1.5 py-0.5 bg-emerald-50/60 border border-emerald-200 rounded font-bold text-emerald-800 text-[9.5px]">
                                            {getStageLabel(act.toStage)}
                                          </span>
                                        </div>
                                      )}

                                      {act.notes && (
                                        <p className="text-[11.5px] text-gray-650 bg-gray-50/80 border border-gray-150 rounded-lg px-2.5 py-1.5 m-0 italic font-medium max-w-full whitespace-pre-wrap mt-0.5 leading-relaxed shadow-3xs">
                                          &quot;{act.notes}&quot;
                                        </p>
                                      )}

                                      <span className="text-[9.5px] text-gray-450 font-semibold mt-0.5 leading-none">
                                        {formatTimelineTimestamp(act.createdAt)}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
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
                        confirm(`Are you sure you want to delete ${detailedLead.name}?`)
                      ) {
                        try {
                          const res = await fetch(`/api/leads/${detailedLead.id}`, {
                            method: "DELETE",
                          });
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
                <span className="text-xs font-bold text-gray-600">
                  {getStageLabel(pendingTransition.fromStage)}
                </span>
                <span className="text-gray-400 font-bold">→</span>
                <span className="text-xs font-bold text-emerald-700">
                  {getStageLabel(pendingTransition.toStage)}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Transition Comment (Note) <span className="text-red-500">*</span>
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

              <label className="flex items-center gap-2 mt-1 cursor-pointer ">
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
                disabled={transitionNote.trim().length < 10 || isSubmittingTransition}
                onClick={async () => {
                  if (!pendingTransition) return;
                  if (isInstallationOrSubsequentStage(pendingTransition.toStage)) {
                    if (!checkInstallationValidationClient(pendingTransition.customer)) {
                      toast.error(INSTALLATION_VALIDATION_ERROR_MESSAGE);
                      return;
                    }
                  }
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
                      throw new Error(data.error || "Failed to transition stage");
                    }

                    // alert(
                    //   `Stage updated successfully for ${pendingTransition.customer.name}`,
                    // );
                    toast.success(
                      `Stage updated successfully for ${pendingTransition.customer.name}`,
                    );
                    await refreshLeadsList();

                    // Close drawers or refresh details
                    setActiveDetailLead(null);
                    setPendingTransition(null);
                    setTransitionNote("");
                    setNotifyAssignedUser(false);
                  } catch (err: any) {
                    // alert(err.message);
                    toast.error(err.message);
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
