"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/context/NotificationContext";
import {
  Search,
  Plus,
  Phone,
  MessageCircle,
  MoreHorizontal,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Menu,
  RefreshCw,
  Archive,
  Download,
  X,
  Calendar,
  MapPin,
  User,
  Clock,
  Trash2,
  Paperclip,
  Smile,
  Bold,
  Italic,
  Send,
  Pin,
  Mail,
  Zap,
  Check,
  CheckCheck,
  Smartphone,
  PhoneCall,
  PhoneMissed,
} from "lucide-react";
import { toast } from "sonner";

const FacebookIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

interface ApiConversation {
  id: string;
  platform: "INSTAGRAM" | "FACEBOOK" | "WHATSAPP";
  platformUserId: string;
  status: string;
  customerName: string;
  customerPhone: string | null;
  lastMessage: string;
  lastMessageDirection: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  username?: string | null;
  displayName?: string | null;
  customerId?: string | null;
}

interface ApiMessage {
  id: string;
  senderId: string;
  text: string;
  direction: "INBOUND" | "OUTBOUND";
  createdAt: string;
}

interface ConversationItem {
  id: number;
  leadId: number;
  leadName: string;
  leadStatus:
    | "new"
    | "contacted"
    | "sitevisit"
    | "quoted"
    | "negotiation"
    | "won"
    | "lost";
  location: string;
  avatarBg: string;
  avatarColor: string;
  channel: "whatsapp" | "instagram" | "facebook" | "email" | "sms";
  lastMessage: string;
  lastMessageTime: string;
  lastMessageAt: string | null;
  unreadCount: number;
  isResolved: boolean;
  assignedTo: string;
  systemSize: string;
  source: string;
  followUpDate: string | "Done" | null;
  phone: string;
  dbId?: string;
  username?: string | null;
  customerId?: string | null;
}

interface MessageObject {
  id: number;
  conversationId: string;
  type: "inbound" | "outbound" | "note" | "call" | "system";
  channel: "whatsapp" | "instagram" | "facebook" | "email" | "sms";
  content: string;
  timestamp: string;
  sender: string;
  callDuration?: number; // in seconds
  callStatus?: "answered" | "missed";
  isRead: boolean;
}

// const INITIAL_CONVERSATIONS: ConversationItem[] = [
//   {
//     id: 1,
//     leadId: 1,
//     leadName: "Umar Farooq",
//     leadStatus: "new",
//     location: "Chennai",
//     avatarBg: "#FEE2E2",
//     avatarColor: "#991B1B",
//     channel: "whatsapp",
//     lastMessage: "Can we schedule the site visit for tomorrow at 10 AM?",
//     lastMessageTime: "2h ago",
//     unreadCount: 2,
//     isResolved: false,
//     assignedTo: "Agent Raj",
//     systemSize: "5 kW",
//     source: "Facebook",
//     followUpDate: "2026-06-08",
//     phone: "+91 98765 43210",
//   },
//   {
//     id: 2,
//     leadId: 2,
//     leadName: "Ananya Sharma",
//     leadStatus: "sitevisit",
//     location: "Mumbai",
//     avatarBg: "#E0F2FE",
//     avatarColor: "#0369A1",
//     channel: "instagram",
//     lastMessage: "Sounds good. Please send the quotation over email.",
//     lastMessageTime: "Yesterday",
//     unreadCount: 0,
//     isResolved: false,
//     assignedTo: "Agent Priya",
//     systemSize: "10 kW",
//     source: "Google",
//     followUpDate: "2026-06-09",
//     phone: "+91 91234 56789",
//   },
//   {
//     id: 3,
//     leadId: 3,
//     leadName: "Amit Patel",
//     leadStatus: "quoted",
//     location: "Ahmedabad",
//     avatarBg: "#FEF3C7",
//     avatarColor: "#92400E",
//     channel: "email",
//     lastMessage: "I have attached the revised layout proposal.",
//     lastMessageTime: "10 Jun",
//     unreadCount: 0,
//     isResolved: false,
//     assignedTo: "Agent Raj",
//     systemSize: "3 kW",
//     source: "Referral",
//     followUpDate: "2026-06-07",
//     phone: "+91 99887 76655",
//   },
//   {
//     id: 4,
//     leadId: 6,
//     leadName: "Sunita Rao",
//     leadStatus: "contacted",
//     location: "Hyderabad",
//     avatarBg: "#E0F2FE",
//     avatarColor: "#0369A1",
//     channel: "sms",
//     lastMessage: "Please call me at 5 PM today.",
//     lastMessageTime: "3h ago",
//     unreadCount: 1,
//     isResolved: false,
//     assignedTo: "Agent Priya",
//     systemSize: "6 kW",
//     source: "Google",
//     followUpDate: "2026-06-08",
//     phone: "+91 92222 33333",
//   },
//   {
//     id: 5,
//     leadId: 4,
//     leadName: "Deepa Krishnan",
//     leadStatus: "won",
//     location: "Bangalore",
//     avatarBg: "#D1FAE5",
//     avatarColor: "#065F46",
//     channel: "facebook",
//     lastMessage: "Payment received. Project scheduled.",
//     lastMessageTime: "2d ago",
//     unreadCount: 0,
//     isResolved: true,
//     assignedTo: "Agent Priya",
//     systemSize: "8 kW",
//     source: "Website",
//     followUpDate: "Done",
//     phone: "+91 94440 12345",
//   },
// ];

// const INITIAL_MESSAGES: MessageObject[] = [
//   // Umar Farooq (conv 1)
//   {
//     id: 101,
//     conversationId: 1,
//     type: "system",
//     channel: "whatsapp",
//     content: "Lead created and assigned to Agent Raj",
//     timestamp: "10 Jun, 09:00 AM",
//     sender: "System",
//     isRead: true,
//   },
//   {
//     id: 102,
//     conversationId: 1,
//     type: "inbound",
//     channel: "whatsapp",
//     content: "Hello, I am interested in a 5 kW solar system for my residence in Chennai.",
//     timestamp: "10 Jun, 09:15 AM",
//     sender: "Umar Farooq",
//     isRead: true,
//   },
//   {
//     id: 103,
//     conversationId: 1,
//     type: "outbound",
//     channel: "whatsapp",
//     content: "Hi Umar! Thanks for reaching out. We can definitely help you with a 5 kW installation. Do you have a copy of your recent electricity bill?",
//     timestamp: "10 Jun, 09:20 AM",
//     sender: "Agent Raj",
//     isRead: true,
//   },
//   {
//     id: 104,
//     conversationId: 1,
//     type: "inbound",
//     channel: "whatsapp",
//     content: "Yes, I have it. I'll share it shortly.",
//     timestamp: "10 Jun, 09:35 AM",
//     sender: "Umar Farooq",
//     isRead: true,
//   },
//   {
//     id: 105,
//     conversationId: 1,
//     type: "note",
//     channel: "whatsapp",
//     content: "Customer seems eager. Needs a site inspection to confirm shading from nearby trees.",
//     timestamp: "10 Jun, 10:00 AM",
//     sender: "Agent Raj",
//     isRead: true,
//   },
//   {
//     id: 106,
//     conversationId: 1,
//     type: "call",
//     channel: "whatsapp",
//     content: "Call with Umar Farooq · 5 min · Answered",
//     timestamp: "10 Jun, 11:30 AM",
//     sender: "Agent Raj",
//     callDuration: 300,
//     callStatus: "answered",
//     isRead: true,
//   },
//   {
//     id: 107,
//     conversationId: 1,
//     type: "inbound",
//     channel: "whatsapp",
//     content: "Here is the bill photo.",
//     timestamp: "10 Jun, 04:00 PM",
//     sender: "Umar Farooq",
//     isRead: false,
//   },
//   {
//     id: 108,
//     conversationId: 1,
//     type: "inbound",
//     channel: "whatsapp",
//     content: "Can we schedule the site visit for tomorrow at 10 AM?",
//     timestamp: "10 Jun, 04:15 PM",
//     sender: "Umar Farooq",
//     isRead: false,
//   },

//   // Ananya Sharma (conv 2)
//   {
//     id: 201,
//     conversationId: 2,
//     type: "inbound",
//     channel: "instagram",
//     content: "Hey, saw your solar installations on Instagram! How much does a 10 kW system cost?",
//     timestamp: "Yesterday, 10:00 AM",
//     sender: "Ananya Sharma",
//     isRead: true,
//   },
//   {
//     id: 202,
//     conversationId: 2,
//     type: "outbound",
//     channel: "instagram",
//     content: "Hello Ananya! A 10 kW system starts at approx. ₹6 Lakhs depending on panel selection. We would love to do a site visit to give a precise quote!",
//     timestamp: "Yesterday, 10:15 AM",
//     sender: "Agent Priya",
//     isRead: true,
//   },
//   {
//     id: 203,
//     conversationId: 2,
//     type: "inbound",
//     channel: "instagram",
//     content: "Sounds good. Please send the quotation over email.",
//     timestamp: "Yesterday, 11:00 AM",
//     sender: "Ananya Sharma",
//     isRead: true,
//   },

//   // Amit Patel (conv 3)
//   {
//     id: 301,
//     conversationId: 3,
//     type: "inbound",
//     channel: "email",
//     content: "Dear Fuji Solar team, please provide a quotation for a 3 kW grid-connected system.",
//     timestamp: "09 Jun, 02:00 PM",
//     sender: "Amit Patel",
//     isRead: true,
//   },
//   {
//     id: 302,
//     conversationId: 3,
//     type: "outbound",
//     channel: "email",
//     content: "Dear Amit, thank you for writing. We have compiled a quote of ₹1.8 Lakhs. Attached is the details sheet.",
//     timestamp: "09 Jun, 04:00 PM",
//     sender: "Agent Raj",
//     isRead: true,
//   },
//   {
//     id: 303,
//     conversationId: 3,
//     type: "outbound",
//     channel: "email",
//     content: "I have attached the revised layout proposal.",
//     timestamp: "10 Jun, 10:30 AM",
//     sender: "Agent Raj",
//     isRead: true,
//   },

//   // Sunita Rao (conv 4)
//   {
//     id: 401,
//     conversationId: 4,
//     type: "outbound",
//     channel: "sms",
//     content: "Hi Sunita, this is Agent Priya from Fuji Solar. We tried calling you earlier. When would be a good time to talk?",
//     timestamp: "Today, 09:00 AM",
//     sender: "Agent Priya",
//     isRead: true,
//   },
//   {
//     id: 402,
//     conversationId: 4,
//     type: "inbound",
//     channel: "sms",
//     content: "Please call me at 5 PM today.",
//     timestamp: "Today, 03:00 PM",
//     sender: "Sunita Rao",
//     isRead: false,
//   },

//   // Deepa Krishnan (conv 5)
//   {
//     id: 501,
//     conversationId: 5,
//     type: "inbound",
//     channel: "facebook",
//     content: "Interested in solar for commercial shed.",
//     timestamp: "05 Jun, 11:00 AM",
//     sender: "Deepa Krishnan",
//     isRead: true,
//   },
//   {
//     id: 502,
//     conversationId: 5,
//     type: "outbound",
//     channel: "facebook",
//     content: "Excellent, our commercial engineer will connect with you.",
//     timestamp: "05 Jun, 11:30 AM",
//     sender: "Agent Priya",
//     isRead: true,
//   },
//   {
//     id: 503,
//     conversationId: 5,
//     type: "system",
//     channel: "facebook",
//     content: "Lead status changed to Won by Agent Priya",
//     timestamp: "06 Jun, 04:00 PM",
//     sender: "System",
//     isRead: true,
//   },
// ];

const STATUS_BADGES = {
  new: { label: "New", bg: "#E6F1FB", text: "#0C447C", dot: "#1D6FA4" },
  contacted: {
    label: "Contacted",
    bg: "#FAEEDA",
    text: "#633806",
    dot: "#D97706",
  },
  sitevisit: {
    label: "Site Visit",
    bg: "#EAF3DE",
    text: "#27500A",
    dot: "#65A30D",
  },
  quoted: { label: "Quoted", bg: "#EEEDFE", text: "#3C3489", dot: "#4F46E5" },
  negotiation: {
    label: "Negotiation",
    bg: "#FBEAF0",
    text: "#72243E",
    dot: "#DB2777",
  },
  won: { label: "Won", bg: "#EAF3DE", text: "#173404", dot: "#16A34A" },
  lost: { label: "Lost", bg: "#FCEBEB", text: "#501313", dot: "#DC2626" },
};

const SOURCE_COLORS: Record<string, string> = {
  Facebook: "#185FA5",
  Google: "#A32D2D",
  Referral: "#3B6D11",
  Website: "#854F0B",
  "Walk-in": "#633806",
  FACEBOOK: "#1877F2",
  INSTAGRAM: "#E1306C",
  WHATSAPP: "#25D366",
  facebook: "#1877F2",
  instagram: "#E1306C",
  whatsapp: "#25D366",
};

function getRelativeTime(dateInput: Date | string | null): string {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMs < 0 || diffMins < 1) {
    return "Just now";
  }
  if (diffMins < 60) {
    return `${diffMins}m ago`;
  }
  if (diffHours < 24) {
    const isToday = now.toDateString() === date.toDateString();
    if (isToday) {
      return `${diffHours}h ago`;
    }
  }

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  // Otherwise return short date e.g. "10 Jun"
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

const scanConversationForLeadInfo = (
  convMessages: MessageObject[],
  citiesList: Array<{ id: string; name: string }>,
) => {
  let phone = "";
  let email = "";
  let name = "";
  let address = "";
  let cityId = "";

  const inboundMsgs = [...convMessages]
    .filter((m) => m.type === "inbound")
    .reverse();

  // 1. Phone number scanner
  const phoneRegex = /\b(?:\+91[\-\s]?)?[6789]\d{9}\b/;
  for (const m of inboundMsgs) {
    const match = m.content.match(phoneRegex);
    if (match) {
      phone = match[0];
      break;
    }
  }

  // 2. Email scanner
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-zA-Z]{2,}\b/;
  for (const m of inboundMsgs) {
    const match = m.content.match(emailRegex);
    if (match) {
      email = match[0];
      break;
    }
  }

  // 3. Name scanner
  const nameRegexes = [
    /my\s+name\s+is\s+([A-Za-z\s]{2,30})/i,
    /i['’]m\s+([A-Za-z\s]{2,30})/i,
    /i\s+am\s+([A-Za-z\s]{2,30})/i,
    /this\s+is\s+([A-Za-z\s]{2,30})/i,
  ];
  for (const m of inboundMsgs) {
    let foundName = "";
    for (const regex of nameRegexes) {
      const match = m.content.match(regex);
      if (match) {
        foundName = match[1].trim();
        break;
      }
    }
    if (foundName) {
      name = foundName;
      break;
    }
  }

  // 4. City scanner
  for (const m of inboundMsgs) {
    const matchedCity = citiesList.find((c) =>
      m.content.toLowerCase().includes(c.name.toLowerCase()),
    );
    if (matchedCity) {
      cityId = matchedCity.id;
      break;
    }
  }

  // 5. Address scanner
  const pincodeRegex = /\b\d{6}\b/;
  for (const m of inboundMsgs) {
    const match = m.content.match(pincodeRegex);
    if (match) {
      address = m.content.trim();
      break;
    }
  }

  if (!address) {
    const addressKeywords = [
      "street",
      "road",
      "nagar",
      "colony",
      "avenue",
      "lane",
      "sector",
      "apartment",
      "building",
      "flat",
      "plot",
      "near",
      "opposite",
      "behind",
      "landmark",
      "address is",
      "address:",
    ];
    for (const m of inboundMsgs) {
      const lower = m.content.toLowerCase();
      const matchCount = addressKeywords.filter((kw) =>
        lower.includes(kw),
      ).length;
      if (
        matchCount >= 2 ||
        lower.includes("address is") ||
        lower.includes("address:")
      ) {
        address = m.content.replace(/address\s*(?:is|:|:-)\s*/i, "").trim();
        break;
      }
    }
  }

  return { phone, email, name, address, cityId };
};

export default function Conversations() {
  const router = useRouter();
  const { refreshCounts } = useNotifications();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [messages, setMessages] = useState<MessageObject[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChannelFilter, setActiveChannelFilter] = useState<string>("all");

  // Input states
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [assignedAgent, setAssignedAgent] = useState("Agent Priya");

  // Workspace Layout States
  const [isListCollapsed, setIsListCollapsed] = useState(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);

  // Unified Sidebar States
  const [activeSidebar, setActiveSidebar] = useState<
    "profile" | "diary" | "convert" | null
  >(null);
  const [showDiscardWarning, setShowDiscardWarning] = useState(false);
  const [deferredAction, setDeferredAction] = useState<(() => void) | null>(
    null,
  );

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsListCollapsed(true);
      } else {
        setIsListCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Convert to Lead Form States
  const [convName, setConvName] = useState("");
  const [convPhone, setConvPhone] = useState("");
  const [convEmail, setConvEmail] = useState("");
  const [convCity, setConvCity] = useState("");
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
  const [isConverting, setIsConverting] = useState(false);

  const [channelPartners, setChannelPartners] = useState<any[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(
    null,
  );
  const [partnerSearch, setPartnerSearch] = useState("");
  const [isPartnerDropdownOpen, setIsPartnerDropdownOpen] = useState(false);
  const [convAddress, setConvAddress] = useState("");

  const isFormDirty = () => {
    return (
      convName.trim() !== "" ||
      convPhone.trim() !== "" ||
      convEmail.trim() !== "" ||
      convAddress.trim() !== "" ||
      selectedPartnerId !== null
    );
  };

  const clearForm = () => {
    setConvName("");
    setConvPhone("");
    setConvEmail("");
    setConvAddress("");
    setConvCity(cities[0]?.id || "");
    setSelectedPartnerId(null);
  };

  const handleToggleSidebar = (
    panel: "profile" | "diary" | "convert" | null,
  ) => {
    if (activeSidebar === "convert" && panel !== "convert" && isFormDirty()) {
      setDeferredAction(() => () => setActiveSidebar(panel));
      setShowDiscardWarning(true);
    } else {
      setActiveSidebar(panel);
    }
  };

  const handleSelectConversation = (dbId: string) => {
    const action = () => {
      setActiveConvId(dbId);
      setActiveSubTab("all-threads");
      setConversations((prev) =>
        prev.map((c) => (c.dbId === dbId ? { ...c, unreadCount: 0 } : c)),
      );
      setMessages((prev) =>
        prev.map((m) =>
          m.conversationId === dbId ? { ...m, isRead: true } : m,
        ),
      );
      refreshCounts();
    };

    if (activeSidebar === "convert" && isFormDirty()) {
      setDeferredAction(() => action);
      setShowDiscardWarning(true);
    } else {
      action();
    }
  };

  useEffect(() => {
    if (!activeSidebar) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleToggleSidebar(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSidebar]);

  useEffect(() => {
    // Fetch profile to verify role and block SITE_ENGINEER
    fetch("/api/profile")
      .then((res) => {
        if (res.status === 403 || res.status === 401) {
          router.replace("/dashboard");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.role === "SITE_ENGINEER") {
          router.replace("/dashboard");
        }
      })
      .catch((err) => console.error("Error fetching profile:", err));

    // Fetch active cities
    fetch("/api/cities")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCities(data.filter((c: any) => c.isActive));
        }
      })
      .catch((err) => console.error("Error fetching cities:", err));

    // Fetch active channel partners
    fetch("/api/channel-partners")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setChannelPartners(data);
        }
      })
      .catch((err) => console.error("Error fetching channel partners:", err));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryId = params.get("id");
      if (queryId) {
        setActiveConvId(queryId);
      }
    }
  }, []);

  const openConvertModal = () => {
    if (!activeConv) return;

    // Only prefill if the form fields are empty (preserve state)
    if (
      !convName &&
      !convPhone &&
      !convEmail &&
      !convAddress &&
      !selectedPartnerId
    ) {
      const currentConvMessages = messages.filter(
        (m) => m.conversationId === activeConvId,
      );
      const scanned = scanConversationForLeadInfo(currentConvMessages, cities);

      setConvName(scanned.name || activeConv.leadName || "");
      setConvPhone(scanned.phone || activeConv.phone || "");
      setConvEmail(scanned.email || "");
      setConvCity(scanned.cityId || cities[0]?.id || "");
      setConvAddress(scanned.address || "");
    }

    handleToggleSidebar("convert");
  };

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv?.dbId || isConverting) return;

    if (!convName.trim() || !convPhone.trim() || !convCity) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsConverting(true);
    try {
      const response = await fetch(
        `/api/conversations/${activeConv.dbId}/convert-to-lead`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: convName,
            phone: convPhone,
            email: convEmail || null,
            cityId: convCity,
            address: convAddress || null,
            channelPartnerId: selectedPartnerId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to convert conversation to lead.",
        );
      }

      toast.success("Successfully converted to lead!");
      clearForm();
      handleToggleSidebar(null);

      // Reload conversations list immediately to update header buttons
      loadConversations();
    } catch (error: any) {
      console.error("Failed to convert lead:", error);
      toast.error(error.message || "Something went wrong.");
    } finally {
      setIsConverting(false);
    }
  };

  // Conversation sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<string>("all-threads");

  // Modals / Overlays
  const [isLogCallOpen, setIsLogCallOpen] = useState(false);

  // Call form states
  const [callDuration, setCallDuration] = useState("5");
  const [callStatus, setCallStatus] = useState<"answered" | "missed">(
    "answered",
  );
  const [callSummary, setCallSummary] = useState("");

  // More menu dropdown
  // const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // Sending and polling progress states
  const [isSending, setIsSending] = useState(false);
  const isFetchingRef = useRef(false);
  const isFetchingConvsRef = useRef(false);

  // Auto-scroll ref
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Get active conversation details
  const activeConv = useMemo(() => {
    return conversations.find((c) => c.dbId === activeConvId) || null;
  }, [conversations, activeConvId]);

  // Scroll to bottom helper
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior, block: "end" });
    }, 50);
  };

  // Scroll to bottom on messages load / update
  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages.length, activeConvId, activeSubTab]);

  // Filters left panel leads list live
  const filteredConversations = useMemo(() => {
    return conversations
      .filter((c) => {
        const matchesSearch =
          c.leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesChannel =
          activeChannelFilter === "all" || c.channel === activeChannelFilter;

        return matchesSearch && matchesChannel;
      })
      .sort((a, b) => {
        const dateA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const dateB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return dateB - dateA;
      });
  }, [conversations, searchQuery, activeChannelFilter]);

  // Filter messages for active conversation based on sub tab selection
  const filteredMessages = useMemo(() => {
    if (!activeConvId) return [];
    return messages.filter((m) => {
      if (m.conversationId !== activeConvId) return false;
      if (activeSubTab === "notes") return m.type === "note";
      if (activeSubTab === "calls") return m.type === "call";
      return true; // "all-threads"
    });
  }, [messages, activeConvId, activeSubTab]);

  // Send message or internal note handler
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || !activeConvId || !activeConv?.dbId || isSending)
      return;

    const textToSend = isNoteMode ? `[Note] ${inputValue}` : inputValue;
    const sender = activeConv?.assignedTo || "Agent Priya";
    setInputValue(""); // Optimistically clear input field
    setIsSending(true);

    const timestampStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dateStr = new Date().toLocaleDateString([], {
      day: "numeric",
      month: "short",
    });

    // eslint-disable-next-line react-hooks/purity
    const tempId = Date.now();
    const newMsg: MessageObject = {
      id: tempId,
      conversationId: activeConvId,
      type: isNoteMode ? "note" : "outbound",
      channel: activeConv?.channel || "facebook",
      content: textToSend,
      timestamp: `${dateStr}, ${timestampStr}`,
      sender: sender,
      isRead: true,
    };

    // Optimistically add message to state
    setMessages((prev) => [...prev, newMsg]);

    // Update last message preview in conversations list and set lastMessageAt to float it to top
    setConversations((prev) =>
      prev.map((c) =>
        c.dbId === activeConvId
          ? {
              ...c,
              lastMessage: textToSend,
              lastMessageTime: "Just now",
              lastMessageAt: new Date().toISOString(),
            }
          : c,
      ),
    );

    // Trigger auto-scroll on send
    scrollToBottom("smooth");

    try {
      const response = await fetch("/api/conversations/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId: activeConv.dbId,
          text: textToSend,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to send message");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Failed to persist outbound message", error);
      toast.error(error.message || "Failed to send message");

      // Rollback optimistic message
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      // Re-fetch conversations list to restore correct metadata
      loadConversations();
    } finally {
      setIsSending(false);
    }
  };

  // Keyboard shortcut command+enter or ctrl+enter to submit
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Log a Call submit handler
  const handleLogCallSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || !activeConv?.dbId) return;

    const durationNum = parseInt(callDuration) || 0;
    const timestampStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dateStr = new Date().toLocaleDateString([], {
      day: "numeric",
      month: "short",
    });

    const callText = `Call with ${activeConv?.leadName} · ${durationNum} min · ${callStatus === "answered" ? "Answered" : "Missed"}`;
    const callSummaryText = callSummary.trim()
      ? `[Call Log Note]: ${callSummary}`
      : "";
    const sender = activeConv?.assignedTo || "Agent Priya";

    // Call message
    const callMsg: MessageObject = {
      id: Date.now(),
      conversationId: activeConvId,
      type: "call",
      channel: activeConv?.channel || "facebook",
      content: callText,
      timestamp: `${dateStr}, ${timestampStr}`,
      sender: sender,
      callDuration: durationNum * 60,
      callStatus: callStatus,
      isRead: true,
    };

    // If summary notes are added, create a separate Note message as well
    const notesMsgs: MessageObject[] = [];
    if (callSummaryText) {
      notesMsgs.push({
        id: Date.now() + 1,
        conversationId: activeConvId,
        type: "note",
        channel: activeConv?.channel || "facebook",
        content: callSummaryText,
        timestamp: `${dateStr}, ${timestampStr}`,
        sender: sender,
        isRead: true,
      });
    }

    setMessages((prev) => [...prev, callMsg, ...notesMsgs]);

    // Update conversation details
    setConversations((prev) =>
      prev.map((c) =>
        c.dbId === activeConvId
          ? {
              ...c,
              lastMessage: `📞 Call Log (${callStatus === "answered" ? "Answered" : "Missed"})`,
              lastMessageTime: "Just now",
            }
          : c,
      ),
    );

    // Reset call modal
    setCallDuration("5");
    setCallStatus("answered");
    setCallSummary("");
    setIsLogCallOpen(false);

    try {
      // Save Call message to DB
      await fetch(`/api/conversations/${activeConv.dbId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: callText,
          senderId: sender,
          direction: "OUTBOUND",
        }),
      });

      // Save summary note to DB if present
      if (callSummaryText) {
        await fetch(`/api/conversations/${activeConv.dbId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: callSummaryText,
            senderId: sender,
            direction: "OUTBOUND",
          }),
        });
      }
    } catch (error) {
      console.error("Failed to save call log to database", error);
    }
  };

  // Update lead attribute inside profile drawer and persist to DB
  const handleUpdateLeadDetail = async <K extends keyof ConversationItem>(
    key: K,
    value: ConversationItem[K],
  ) => {
    if (!activeConvId || !activeConv?.dbId) return;

    // Optimistically update frontend state
    setConversations((prev) =>
      prev.map((c) => (c.dbId === activeConvId ? { ...c, [key]: value } : c)),
    );

    // Build values to update on the backend
    const updateBody: Record<string, any> = {};
    if (key === "leadStatus") updateBody.leadStatus = value;
    if (key === "location") updateBody.location = value;
    if (key === "assignedTo") updateBody.assignedTo = value;

    if (Object.keys(updateBody).length > 0) {
      try {
        await fetch(`/api/conversations/${activeConv.dbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateBody),
        });
      } catch (error) {
        console.error("Failed to update lead details in database", error);
      }
    }
  };

  // Channel helper styling mapping
  const getChannelColor = (chan: string) => {
    switch (chan) {
      // case "whatsapp":
      //   return "#25D366";
      case "instagram":
        return "#E1306C";
      case "facebook":
        return "#1877F2";
      // case "email":
      //   return "#6B7280";
      // case "sms":
      //   return "#7C3AED";
      default:
        return "#9CA3AF";
    }
  };

  const getChannelIcon = (chan: string, size = 12) => {
    switch (chan) {
      case "whatsapp":
        return <MessageCircle size={size} />;
      case "instagram":
        return <InstagramIcon size={size} />;
      case "facebook":
        return <FacebookIcon size={size} />;
      case "email":
        return <Mail size={size} />;
      case "sms":
        return <Smartphone size={size} />;
      default:
        return <MessageCircle size={size} />;
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const loadConversations = async () => {
    if (isFetchingConvsRef.current) {
      console.log(
        "[DEBUG] loadConversations: Skipped, list fetch already in progress",
      );
      return;
    }
    isFetchingConvsRef.current = true;
    try {
      console.log(
        "[DEBUG] loadConversations: Initiating conversations list fetch...",
      );
      const response = await fetch("/api/conversations");
      const data: ApiConversation[] = await response.json();
      console.log(
        "[DEBUG] loadConversations: Successfully fetched conversations list, count =",
        data.length,
      );

      const mappedConversations: ConversationItem[] = data.map(
        (conversation, index) => {
          // If this conversation is currently active, ensure we local-map its unreadCount as 0
          const isActive = activeConvRef.current?.dbId === conversation.id;
          return {
            id: index + 1,
            leadId: index + 1,
            leadName: conversation.customerName || conversation.platformUserId,
            leadStatus: "new",
            location: "Unknown",
            avatarBg: "#E0F2FE",
            avatarColor: "#0369A1",
            channel:
              conversation.platform === "INSTAGRAM" ? "instagram" : "facebook",
            lastMessage: conversation.lastMessage || "",
            lastMessageTime: conversation.lastMessageAt
              ? new Date(conversation.lastMessageAt).toLocaleString()
              : "",
            lastMessageAt: conversation.lastMessageAt,
            unreadCount: isActive ? 0 : conversation.unreadCount || 0,
            isResolved: false,
            assignedTo: "Unassigned",
            systemSize: "-",
            source: conversation.platform,
            followUpDate: "",
            phone: conversation.customerPhone || "",
            dbId: conversation.id,
            username: conversation.username || null,
            customerId: conversation.customerId || null,
          };
        },
      );

      // If a new message has arrived for the currently active conversation, trigger an immediate messages reload
      if (activeConvRef.current) {
        const activeInFetched = data.find(
          (c) => c.id === activeConvRef.current?.dbId,
        );
        if (
          activeInFetched &&
          activeInFetched.lastMessageAt !== activeConvRef.current.lastMessageAt
        ) {
          console.log(
            `[DEBUG] loadConversations: New message detected for active conversation dbId=${activeConvRef.current.dbId}. Reloading messages.`,
          );
          loadMessages(activeConvRef.current);
        }
      }

      console.log(
        "[DEBUG] loadConversations: Setting conversations list state with mapped data:",
        mappedConversations,
      );
      setConversations(mappedConversations);

      if (mappedConversations.length > 0) {
        console.log(
          "[DEBUG] loadConversations: Setting activeConvId if not already set, first item dbId =",
          mappedConversations[0].dbId,
        );
        setActiveConvId(
          (current) => current || mappedConversations[0].dbId || null,
        );
      } else {
        console.log(
          "[DEBUG] loadConversations: No conversations found in data",
        );
      }
    } catch (error) {
      console.error(
        "[DEBUG] loadConversations: Failed loading conversations:",
        error,
      );
    } finally {
      isFetchingConvsRef.current = false;
    }
  };

  // Keep a reference to the latest activeConv to avoid stale closures in the polling interval
  const activeConvRef = useRef<ConversationItem | null>(null);
  useEffect(() => {
    console.log(
      "[DEBUG] activeConvRef update: activeConv changed to:",
      activeConv,
    );
    activeConvRef.current = activeConv;
  }, [activeConv]);

  const loadMessages = async (
    conversation: ConversationItem,
    signal?: AbortSignal,
  ) => {
    if (isFetchingRef.current) {
      console.log("[DEBUG] loadMessages: Skipped, fetch already in progress");
      return;
    }
    isFetchingRef.current = true;
    try {
      if (!conversation.dbId) {
        console.log(
          "[DEBUG] loadMessages: Aborted. Conversation has no dbId:",
          conversation,
        );
        return;
      }

      console.log(
        `[DEBUG] loadMessages: Initiating API fetch for messages of conversation dbId=${conversation.dbId}`,
      );
      const response = await fetch(`/api/conversations/${conversation.dbId}`, {
        signal,
      });
      console.log(
        `[DEBUG] loadMessages: API response status for dbId=${conversation.dbId} is ${response.status}`,
      );

      const data = await response.json();
      console.log(
        `[DEBUG] loadMessages: API response data for dbId=${conversation.dbId}:`,
        data,
      );

      if (!response.ok || !data || !data.messages) {
        throw new Error(data?.error || "Failed to load messages");
      }

      // Race condition check: Ensure this response matches the currently active conversation.
      // If the user has switched conversations while this fetch was in flight, ignore the response.
      if (activeConvRef.current?.dbId !== conversation.dbId) {
        console.log(
          `[DEBUG] loadMessages: Stale response ignored. activeConvRef.current.dbId (${activeConvRef.current?.dbId}) !== conversation.dbId (${conversation.dbId})`,
        );
        return;
      }

      const mappedMessages: MessageObject[] = data.messages.map(
        (message: ApiMessage, index: number) => {
          let msgType: "inbound" | "outbound" | "note" | "call" | "system" =
            message.direction === "INBOUND" ? "inbound" : "outbound";

          if (
            message.text.startsWith("[Note] ") ||
            message.text.startsWith("[Call Log Note]: ")
          ) {
            msgType = "note";
          } else if (
            message.text.startsWith("Call with ") ||
            message.text.startsWith("Call Log")
          ) {
            msgType = "call";
          }

          return {
            id: index + 1,
            conversationId: conversation.dbId || "",
            type: msgType,
            channel: conversation.channel,
            content: message.text,
            timestamp: new Date(message.createdAt).toLocaleString(),
            sender:
              message.direction === "INBOUND"
                ? conversation.leadName
                : message.senderId || "Agent",
            isRead: true,
          };
        },
      );

      console.log(
        `[DEBUG] Request completed: Successfully updated messages for dbId=${conversation.dbId}`,
      );
      setMessages(mappedMessages);

      // Reset unread count locally for this conversation
      setConversations((prev) =>
        prev.map((c) =>
          c.dbId === conversation.dbId ? { ...c, unreadCount: 0 } : c,
        ),
      );
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log(
          `[DEBUG] Request aborted: Fetch cancelled for dbId=${conversation.dbId}`,
        );
      } else {
        console.error(
          `[DEBUG] loadMessages: Failed loading messages for dbId=${conversation.dbId}:`,
          error,
        );
      }
    } finally {
      isFetchingRef.current = false;
    }
  };

  // Poll for the conversations list every 5 seconds
  useEffect(() => {
    let intervalId: any = null;

    const startPollingList = () => {
      console.log("[DEBUG] Conversations list polling started.");
      // Load conversations immediately
      loadConversations();
      // Establish interval
      intervalId = setInterval(() => {
        console.log("[DEBUG] Conversations list polling interval tick.");
        loadConversations();
      }, 5000);
    };

    const stopPollingList = () => {
      if (intervalId) {
        console.log("[DEBUG] Conversations list polling stopped.");
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    if (document.visibilityState === "visible") {
      startPollingList();
    } else {
      console.log(
        "[DEBUG] Skipping initial list polling because tab is inactive.",
      );
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        console.log("[DEBUG] Tab active: Resuming list polling.");
        startPollingList();
      } else {
        console.log("[DEBUG] Tab inactive: Pausing list polling.");
        stopPollingList();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopPollingList();
    };
  }, []);

  // Poll for new messages every 5 seconds when a conversation is open
  useEffect(() => {
    if (!activeConv || !activeConv.dbId) {
      console.log("[DEBUG] Polling stopped: No active conversation selected.");
      return;
    }

    let intervalId: any = null;
    let abortController = new AbortController();

    const startPolling = () => {
      console.log(
        `[DEBUG] Polling started for conversation dbId=${activeConv.dbId}`,
      );

      // Load messages immediately
      console.log(`[DEBUG] Request started for dbId=${activeConv.dbId}`);
      loadMessages(activeConv, abortController.signal);

      console.log(
        `[DEBUG] Interval created: 5000ms delay for dbId=${activeConv.dbId}`,
      );
      intervalId = setInterval(() => {
        console.log(
          `[DEBUG] Polling interval execution for dbId=${activeConvRef.current?.dbId}`,
        );
        if (activeConvRef.current) {
          console.log(
            `[DEBUG] Request started for dbId=${activeConvRef.current.dbId}`,
          );
          loadMessages(activeConvRef.current, abortController.signal);
        }
      }, 5000);
    };

    const stopPolling = () => {
      if (intervalId) {
        console.log(`[DEBUG] Interval destroyed for dbId=${activeConv.dbId}`);
        clearInterval(intervalId);
        intervalId = null;
      }
      console.log(
        `[DEBUG] Request aborted: Cancelling in-flight requests for dbId=${activeConv.dbId}`,
      );
      abortController.abort();
      // Re-create controller so we can start again if visible
      abortController = new AbortController();
      console.log(
        `[DEBUG] Polling stopped for conversation dbId=${activeConv.dbId}`,
      );
    };

    // Initial check and setup
    if (document.visibilityState === "visible") {
      startPolling();
    } else {
      console.log(
        `[DEBUG] Polling skipped on start: Browser tab is inactive/hidden.`,
      );
    }

    // Visibility change handler
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        console.log("[DEBUG] Browser tab active: Resuming polling.");
        startPolling();
      } else {
        console.log("[DEBUG] Browser tab inactive: Pausing polling.");
        stopPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Clean up interval and listener on unmount or switch
    return () => {
      console.log(
        `[DEBUG] Polling cleanup executed for dbId=${activeConv.dbId}`,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopPolling();
    };
  }, [activeConv?.dbId]);

  return (
    <div className="flex h-full w-full bg-slate-50/50 relative overflow-hidden text-slate-900">
      {/* LEFT PANEL: 320px wide (collapsible) */}
      <div
        className={`shrink-0 border-r border-slate-200/80 flex flex-col h-full bg-white z-10 transition-all duration-300 ease-in-out ${
          isListCollapsed ? "w-[72px]" : "w-[320px]"
        }`}
      >
        {/* Left header */}
        <div
          className={`p-4 border-b border-slate-200/80 flex items-center ${isListCollapsed ? "justify-center" : "justify-between"}`}
        >
          {!isListCollapsed ? (
            <>
              <h2 className="text-sm font-bold text-slate-900 m-0 flex items-center gap-2 tracking-tight">
                <span>☰</span> Conversations
              </h2>
              <button
                onClick={() => setIsListCollapsed(true)}
                title="Collapse Panel"
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-all duration-150 active:scale-95 cursor-pointer shadow-xs"
              >
                <ChevronLeft size={16} />
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsListCollapsed(false)}
              title="Expand Panel"
              className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-all duration-150 active:scale-95 cursor-pointer shadow-xs"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Search Input */}
        {!isListCollapsed && (
          <div className="px-3.5 py-2.5 relative border-b border-slate-100 bg-white">
            <Search
              size={14}
              className="absolute left-6.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads or messages…"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8.5 pr-8 py-2 text-xs outline-none text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/15 transition-all duration-150"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer p-0.5 rounded-md hover:bg-slate-200/50 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* Channel Filters */}
        {!isListCollapsed && (
          <div className="px-3 border-b border-slate-200/80 flex gap-1.5 overflow-x-auto scrollbar-none py-2 bg-slate-50/50">
            {[
              { id: "all", label: "All" },
              { id: "instagram", label: "Instagram" },
              { id: "facebook", label: "Facebook" },
            ].map((tab) => {
              const isActive = activeChannelFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveChannelFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border-none cursor-pointer whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? "bg-white text-blue-700 shadow-xs border border-slate-200/80 font-bold"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 bg-transparent font-medium"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable leads conversation list */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100/80 scrollbar-none p-2 space-y-1">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 font-medium select-none">
              {searchQuery ? "No conversations found" : ""}
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = activeConvId === conv.dbId;
              const statusDot =
                STATUS_BADGES[conv.leadStatus]?.dot || "#9CA3AF";
              const initials = getInitials(conv.leadName);

              if (isListCollapsed) {
                return (
                  <div
                    key={conv.dbId}
                    onClick={() => {
                      if (conv.dbId) {
                        handleSelectConversation(conv.dbId);
                      }
                    }}
                    className={`py-3 px-2 flex justify-center items-center cursor-pointer relative group transition-all duration-150 rounded-xl ${
                      isActive
                        ? "bg-blue-50/80 ring-1 ring-blue-500/30 text-blue-900 shadow-xs"
                        : "bg-white hover:bg-slate-50"
                    }`}
                    title={conv.leadName}
                  >
                    <div className="relative select-none group-hover:scale-105 transition-transform duration-200">
                      <div
                        style={{
                          backgroundColor: conv.avatarBg,
                          color: conv.avatarColor,
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-xs"
                      >
                        {initials}
                      </div>
                      <div
                        style={{
                          background:
                            conv.channel === "instagram"
                              ? "linear-gradient(45deg, #f58529, #dd2a7b, #8134af)"
                              : getChannelColor(conv.channel),
                        }}
                        className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center text-white"
                      >
                        {getChannelIcon(conv.channel, 8)}
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold h-4.5 min-w-4.5 px-1 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={conv.dbId}
                  onClick={() => {
                    if (conv.dbId) {
                      handleSelectConversation(conv.dbId);
                    }
                  }}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-150 relative border ${
                    isActive
                      ? "bg-blue-50/70 border-blue-200 shadow-xs"
                      : conv.unreadCount > 0
                        ? "bg-slate-50/90 border-slate-200/90"
                        : "bg-white border-transparent hover:bg-slate-50/80 hover:border-slate-100"
                  }`}
                >
                  {/* Avatar + Channel Superimposed Icon */}
                  <div className="relative shrink-0 select-none">
                    <div
                      style={{
                        backgroundColor: conv.avatarBg,
                        color: conv.avatarColor,
                      }}
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-xs"
                    >
                      {initials}
                    </div>
                    <div
                      style={{
                        background:
                          conv.channel === "instagram"
                            ? "linear-gradient(45deg, #f58529, #dd2a7b, #8134af)"
                            : getChannelColor(conv.channel),
                      }}
                      className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full border-2 border-white flex items-center justify-center text-white shadow-2xs"
                    >
                      {getChannelIcon(conv.channel, 8)}
                    </div>
                  </div>

                  {/* Center Text Information */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-xs truncate ${
                            conv.unreadCount > 0
                              ? "font-bold text-slate-900"
                              : "font-semibold text-slate-800"
                          }`}
                        >
                          {conv.leadName}
                        </span>
                        <span
                          style={{ backgroundColor: statusDot }}
                          className="w-2 h-2 rounded-full shrink-0 shadow-2xs"
                          title={`Status: ${STATUS_BADGES[conv.leadStatus]?.label}`}
                        ></span>
                      </div>
                      <span
                        className={`text-[10px] font-medium shrink-0 ${
                          conv.unreadCount > 0
                            ? "text-blue-600 font-bold"
                            : "text-slate-400"
                        }`}
                      >
                        {getRelativeTime(conv.lastMessageAt)}
                      </span>
                    </div>

                    <p
                      className={`text-[12px] truncate m-0 mt-1 ${
                        conv.unreadCount > 0
                          ? "text-slate-900 font-semibold"
                          : "text-slate-500 font-normal"
                      }`}
                    >
                      {conv.lastMessage.length > 60
                        ? conv.lastMessage.slice(0, 60) + "..."
                        : conv.lastMessage}
                    </p>
                  </div>

                  {/* Unread Badge Count */}
                  {conv.unreadCount > 0 && (
                    <div className="shrink-0 flex items-center justify-center bg-blue-600 text-white text-[10px] font-bold h-4.5 min-w-4.5 px-1.5 rounded-full shadow-xs mt-1 animate-in zoom-in-95 duration-150">
                      {conv.unreadCount}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANEL: flex-1 */}
      <div className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
        {activeConvId === null || !activeConv ? (
          /* Empty Default State */
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50/50 select-none">
            <div className="w-16 h-16 rounded-2xl bg-blue-50/80 flex items-center justify-center text-blue-600 mb-4 shadow-xs border border-blue-100">
              <MessageCircle size={32} />
            </div>
            <h3 className="text-sm font-bold text-slate-800 m-0">
              No customer selected
            </h3>
            <p className="text-xs text-slate-400 font-medium max-w-xs text-center mt-1.5 leading-relaxed">
              Choose a conversation from the list to view the chat thread and
              manage lead details.
            </p>
          </div>
        ) : (
          /* Active Chat Thread */
          <>
            {/* 1. Header */}
            <div className="border-b border-slate-200/80 px-6 py-3 flex flex-wrap items-center justify-between gap-4 bg-white shrink-0 shadow-2xs">
              {/* Left detail info (Prioritized) */}
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{
                    backgroundColor: activeConv.avatarBg,
                    color: activeConv.avatarColor,
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-xs"
                >
                  {getInitials(activeConv.leadName)}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold text-slate-900 truncate leading-snug">
                    {activeConv.leadName}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[11px] text-slate-400 font-medium capitalize">
                      {activeConv.channel}
                    </span>
                    <span className="text-[11px] text-slate-300 font-bold">
                      •
                    </span>
                    <span
                      style={{
                        backgroundColor:
                          STATUS_BADGES[activeConv.leadStatus]?.bg,
                        color: STATUS_BADGES[activeConv.leadStatus]?.text,
                      }}
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none shadow-2xs"
                    >
                      {STATUS_BADGES[activeConv.leadStatus]?.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Action buttons (Grouped Toolbar) */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {activeConv.customerId ? (
                  <button
                    onClick={() => {
                      const query = encodeURIComponent(
                        activeConv.phone || activeConv.leadName,
                      );
                      router.push(`/leads?search=${query}`);
                    }}
                    title="View Lead Details"
                    className="h-8 px-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white rounded-lg text-xs font-semibold cursor-pointer transition-all duration-150 flex items-center justify-center gap-1.5 shadow-xs border-none"
                  >
                    View Lead
                  </button>
                ) : (
                  <button
                    onClick={openConvertModal}
                    title="Convert to Lead"
                    className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 shadow-xs border-none active:scale-[0.98] ${
                      activeSidebar === "convert"
                        ? "bg-blue-700 text-white ring-2 ring-blue-500/20"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    Convert to Lead
                  </button>
                )}

                <button
                  onClick={() =>
                    handleToggleSidebar(
                      activeSidebar === "profile" ? null : "profile",
                    )
                  }
                  title="Lead Profile Details"
                  className={`h-8 px-3.5 border rounded-lg transition-all duration-150 flex items-center justify-center cursor-pointer text-xs font-semibold gap-1.5 shadow-xs active:scale-[0.98] ${
                    activeSidebar === "profile"
                      ? "bg-blue-50 text-blue-700 border-blue-300"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50 bg-white"
                  }`}
                >
                  <User size={13} />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() =>
                    handleToggleSidebar(
                      activeSidebar === "diary" ? null : "diary",
                    )
                  }
                  title="Lead Diary & Timeline Logs"
                  className={`h-8 px-3.5 border rounded-lg transition-all duration-150 flex items-center justify-center cursor-pointer text-xs font-semibold gap-1.5 shadow-xs active:scale-[0.98] ${
                    activeSidebar === "diary"
                      ? "bg-blue-50 text-blue-700 border-blue-300"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50 bg-white"
                  }`}
                >
                  <Calendar size={13} />
                  <span>Diary</span>
                </button>

                {/* Overflow Menu */}
                <div className="relative">
                  <button
                    onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
                    title="More actions"
                    className={`h-8 w-8 border rounded-lg transition-all duration-150 flex items-center justify-center cursor-pointer bg-white active:scale-[0.98] ${
                      isHeaderMenuOpen
                        ? "border-blue-300 text-blue-700 bg-blue-50/40"
                        : "border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <MoreVertical size={14} />
                  </button>

                  {isHeaderMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md">
                      <button
                        onClick={() => {
                          loadMessages(activeConv);
                          setIsHeaderMenuOpen(false);
                          toast.success("Conversation refreshed!");
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-medium text-slate-700 bg-white border-none cursor-pointer flex items-center gap-2.5 transition-colors"
                      >
                        <RefreshCw size={13} className="text-slate-400" />
                        Refresh
                      </button>
                      <button
                        onClick={() => {
                          setConversations((prev) =>
                            prev.map((c) =>
                              c.dbId === activeConv.dbId
                                ? { ...c, unreadCount: 1 }
                                : c,
                            ),
                          );
                          setIsHeaderMenuOpen(false);
                          toast.success("Conversation marked as unread!");
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-medium text-slate-700 bg-white border-none cursor-pointer flex items-center gap-2.5 transition-colors"
                      >
                        <Mail size={13} className="text-slate-400" />
                        Mark Unread
                      </button>
                      <button
                        onClick={() => {
                          alert("Conversation archived!");
                          setIsHeaderMenuOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-medium text-slate-700 bg-white border-none cursor-pointer flex items-center gap-2.5 transition-colors"
                      >
                        <Archive size={13} className="text-slate-400" />
                        Archive
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              "Are you sure you want to delete this conversation?",
                            )
                          ) {
                            setConversations((prev) =>
                              prev.filter((c) => c.dbId !== activeConv.dbId),
                            );
                            setMessages((prev) =>
                              prev.filter(
                                (m) => m.conversationId !== activeConv.dbId,
                              ),
                            );
                            setActiveConvId(null);
                          }
                          setIsHeaderMenuOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-xs font-semibold text-red-600 bg-white border-none cursor-pointer flex items-center gap-2.5 transition-colors"
                      >
                        <Trash2 size={13} className="text-red-400" />
                        Delete Conversation
                      </button>
                      <button
                        onClick={() => {
                          const chatText = messages
                            .filter((m) => m.conversationId === activeConv.dbId)
                            .map(
                              (m) =>
                                `[${m.timestamp}] ${m.sender}: ${m.content}`,
                            )
                            .join("\n");
                          const blob = new Blob([chatText], {
                            type: "text/plain",
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `chat_${activeConv.leadName}.txt`;
                          a.click();
                          setIsHeaderMenuOpen(false);
                          toast.success("Chat history exported!");
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-medium text-slate-700 bg-white border-none cursor-pointer flex items-center gap-2.5 transition-colors"
                      >
                        <Download size={13} className="text-slate-400" />
                        Export Chat
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Conversation Sub Channel Tab Row */}
            <div className="px-6 border-b border-slate-200/80 bg-white flex gap-6 shrink-0">
              {[
                { id: "all-threads", label: "All Threads" },
                { id: "notes", label: "Notes" },
                { id: "calls", label: "Call Logs" },
              ].map((tab) => {
                const isActive = activeSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSubTab(tab.id)}
                    className={`py-2.5 text-xs font-semibold border-none bg-transparent cursor-pointer whitespace-nowrap relative transition-colors duration-150 ${
                      isActive
                        ? "text-blue-600 font-bold"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full animate-in fade-in duration-150" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 3. Messages viewport thread */}
            <div className="flex-1 overflow-y-auto bg-slate-50/60 p-6 flex flex-col gap-4 scrollbar-none">
              {filteredMessages.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-400 font-medium">
                  No messages in this filter tab yet.
                </div>
              ) : (
                filteredMessages.map((msg, index) => {
                  // Render System message
                  if (msg.type === "system") {
                    return (
                      <div
                        key={msg.id}
                        className="text-center my-1.5 animate-in fade-in duration-150"
                      >
                        <span className="text-[10px] text-slate-500 bg-slate-200/60 rounded-full px-3 py-1 font-medium select-none shadow-2xs border border-slate-200/50">
                          {msg.content}
                        </span>
                      </div>
                    );
                  }

                  // Render Date Separator simulation (e.g. if first message or arbitrary)
                  const showDate = index === 0;

                  // Render Call Log
                  if (msg.type === "call") {
                    return (
                      <div
                        key={msg.id}
                        className="flex flex-col items-center my-2 animate-in fade-in duration-150"
                      >
                        {showDate && (
                          <div className="bg-slate-200/70 text-slate-600 text-[10px] font-semibold rounded-full px-3 py-0.5 mb-3 select-none shadow-2xs">
                            Today
                          </div>
                        )}
                        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col gap-3 shadow-xs relative hover:border-slate-300 transition-colors">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                msg.callStatus === "answered"
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-200/80"
                                  : "bg-red-50 text-red-600 border border-red-200/80"
                              }`}
                            >
                              {msg.callStatus === "answered" ? (
                                <PhoneCall size={14} />
                              ) : (
                                <PhoneMissed size={14} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-900 m-0">
                                {msg.content}
                              </p>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10.5px]">
                            <span className="text-slate-400 font-medium">
                              Logged by {msg.sender}
                            </span>
                            <button
                              onClick={() => {
                                setIsNoteMode(true);
                                setInputValue(`[Call Note Summary]: `);
                              }}
                              className="text-blue-600 hover:text-blue-700 hover:underline font-semibold bg-transparent border-none cursor-pointer"
                            >
                              Add Note to Call
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Render Internal Note
                  if (msg.type === "note") {
                    return (
                      <div
                        key={msg.id}
                        className="flex justify-center my-2 w-full animate-in fade-in duration-150"
                      >
                        <div className="w-full max-w-lg bg-amber-50/90 border border-amber-200/80 rounded-xl p-3.5 flex flex-col gap-1.5 shadow-xs border-dashed">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-800 tracking-wider uppercase">
                            <Pin size={12} className="text-amber-600" />
                            Internal Note
                          </div>
                          <p className="text-xs text-amber-950 font-medium m-0 leading-relaxed">
                            {msg.content}
                          </p>
                          <span className="text-[10px] text-amber-700 font-medium text-right mt-0.5">
                            Added by {msg.sender} · {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  // Render Inbound / Outbound Chat Bubble
                  const isInbound = msg.type === "inbound";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col w-full ${isInbound ? "items-start" : "items-end"} animate-in fade-in duration-150`}
                    >
                      {/* Bubble box */}
                      <div
                        style={{ maxWidth: "62%" }}
                        className="relative group"
                      >
                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed font-normal shadow-xs border select-text ${
                            isInbound
                              ? "bg-white text-slate-800 border-slate-200/80 rounded-tl-xs"
                              : "bg-blue-600 text-white border-blue-600 rounded-tr-xs"
                          }`}
                        >
                          <p className="m-0 whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(msg.content);
                            toast.success("Message copied!");
                          }}
                          className={`absolute ${
                            isInbound ? "-right-9" : "-left-9"
                          } top-1/2 -translate-y-1/2 hidden group-hover:flex items-center justify-center p-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-all border border-slate-200 shadow-xs cursor-pointer z-10`}
                          title="Copy text"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              width="14"
                              height="14"
                              x="8"
                              y="8"
                              rx="2"
                              ry="2"
                            />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                        </button>
                      </div>

                      {/* Timestamp & read receipts */}
                      <div className="flex items-center gap-1.5 mt-1 px-1">
                        <span className="text-[10px] text-slate-400 font-medium select-none">
                          {msg.timestamp}
                        </span>
                        {!isInbound && (
                          <CheckCheck
                            size={13}
                            className="text-blue-500 shrink-0 select-none"
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={threadEndRef} />
            </div>

            {/* 4. Bottom Input Box container */}
            <div
              className={`border-t border-slate-200/90 p-4 shrink-0 transition-colors duration-200 ${
                isNoteMode ? "bg-amber-50/40" : "bg-white"
              }`}
            >
              {/* Row 1: Editor actions & note toggler */}
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <div className="flex items-center gap-1 text-slate-400">
                  <button className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none cursor-pointer">
                    <Bold size={14} />
                  </button>
                  <button className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none cursor-pointer">
                    <Italic size={14} />
                  </button>
                  <button className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none cursor-pointer">
                    <Smile size={14} />
                  </button>
                  <button className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none cursor-pointer">
                    <Paperclip size={14} />
                  </button>
                </div>

                {/* Switcher Toggles (Message / Note) */}
                <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-semibold border border-slate-200/80 select-none">
                  <button
                    onClick={() => setIsNoteMode(false)}
                    className={`px-3 py-1.5 rounded-md border-none cursor-pointer transition-all duration-150 ${
                      !isNoteMode
                        ? "bg-blue-600 text-white shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-700 bg-transparent font-medium"
                    }`}
                  >
                    Message
                  </button>
                  <button
                    onClick={() => setIsNoteMode(true)}
                    className={`px-3 py-1.5 rounded-md border-none cursor-pointer transition-all duration-150 ${
                      isNoteMode
                        ? "bg-amber-600 text-white shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-700 bg-transparent font-medium"
                    }`}
                  >
                    Internal Note
                  </button>
                </div>
              </div>

              {/* Row 2: Textarea editor */}
              <div className="relative">
                <textarea
                  rows={2}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isNoteMode ? "Write an internal note…" : "Type a message…"
                  }
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs outline-none text-slate-900 placeholder-slate-400 resize-none leading-relaxed transition-all duration-150 ${
                    isNoteMode
                      ? "bg-amber-50/70 border-amber-300 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
                      : "bg-slate-50/60 border-slate-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                  }`}
                />
              </div>

              {/* Row 3: Actions footer */}
              <div className="flex items-center justify-between gap-4 mt-2.5">
                {/* Left quick shortcut CTAs */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsLogCallOpen(true)}
                    className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer bg-white transition-all shadow-2xs active:scale-95"
                  >
                    <Phone size={12} className="text-slate-400" />
                    Log Call
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputValue(
                        "Hi, thank you for contacting Fuji Solar. We would love to address your solar inquiry...",
                      );
                    }}
                    className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer bg-white transition-all shadow-2xs active:scale-95"
                  >
                    <Zap size={12} className="text-amber-500" />
                    Templates
                  </button>
                </div>

                {/* Right assignee select and Submit button */}
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-400 font-medium">Assign:</span>
                    <select
                      value={assignedAgent}
                      onChange={(e) => {
                        setAssignedAgent(e.target.value);
                        handleUpdateLeadDetail("assignedTo", e.target.value);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white outline-none text-xs font-semibold text-slate-700 cursor-pointer hover:border-slate-300 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="Agent Priya">Agent Priya</option>
                      <option value="Agent Raj">Agent Raj</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={isSending || !inputValue.trim()}
                    className={`h-8 px-4 rounded-lg text-xs font-semibold border-none cursor-pointer text-white flex items-center gap-1.5 transition-all duration-150 shadow-xs active:scale-[0.98] ${
                      isSending
                        ? "bg-slate-400 cursor-not-allowed"
                        : isNoteMode
                          ? "bg-amber-600 hover:bg-amber-700"
                          : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isSending ? (
                      <span className="animate-pulse">Sending...</span>
                    ) : (
                      <>
                        <Send size={12} />
                        {isNoteMode ? "Save Note" : "Send"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* DIALOG MODAL: LOG A CALL */}
      {isLogCallOpen && activeConv && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Log a Call
              </h3>
              <button
                onClick={() => setIsLogCallOpen(false)}
                className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-slate-200/50 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleLogCallSubmit}
              className="p-6 flex flex-col gap-4"
            >
              {/* Lead Name field (readonly) */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Lead Client
                </label>
                <input
                  type="text"
                  readOnly
                  value={activeConv.leadName}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50 outline-none text-xs text-slate-600 font-semibold select-none"
                />
              </div>

              {/* Call parameters */}
              <div className="grid grid-cols-2 gap-4">
                {/* Duration */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={callDuration}
                    onChange={(e) => setCallDuration(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none text-xs text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                  />
                </div>
                {/* Status */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Call Status
                  </label>
                  <select
                    value={callStatus}
                    onChange={(e) =>
                      setCallStatus(e.target.value as "answered" | "missed")
                    }
                    className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white outline-none text-xs text-slate-900 font-semibold cursor-pointer focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="answered">Answered</option>
                    <option value="missed">Missed</option>
                  </select>
                </div>
              </div>

              {/* Summary note text area */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Call Summary Notes
                </label>
                <textarea
                  rows={3}
                  value={callSummary}
                  onChange={(e) => setCallSummary(e.target.value)}
                  placeholder="Summarize the conversation layout or follow-up details..."
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 resize-none leading-relaxed transition-all"
                />
              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsLogCallOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 font-semibold text-xs cursor-pointer bg-white transition-all shadow-2xs active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white rounded-lg font-semibold text-xs border-none cursor-pointer shadow-xs transition-all"
                >
                  Save Call Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SIDEBAR SYSTEM */}
      {activeSidebar && activeConv && (
        <div className="fixed lg:relative inset-y-0 lg:inset-auto right-0 lg:right-auto z-50 lg:z-0 w-full sm:max-w-[450px] lg:w-[450px] lg:max-w-[450px] shrink-0 h-full bg-white border-l border-slate-200/90 shadow-xl lg:shadow-none flex flex-col animate-in slide-in-from-right duration-200">
          {/* Shared Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60 shrink-0 select-none relative">
            <div className="flex flex-col gap-1 pr-6">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                {activeSidebar === "profile" && "Lead Profile Details"}
                {activeSidebar === "diary" && "Project Diary & Logs"}
                {activeSidebar === "convert" && "Convert to Lead"}
              </h3>
              <p className="text-[11px] text-slate-400 font-medium m-0 leading-relaxed">
                {activeSidebar === "profile" &&
                  "View and update lead contact details, status, and system configurations."}
                {activeSidebar === "diary" &&
                  "Chronological log of activities, status updates, and call history for this lead."}
                {activeSidebar === "convert" &&
                  "Convert this chat conversation into a CRM lead record."}
              </p>
            </div>
            <button
              onClick={() => handleToggleSidebar(null)}
              type="button"
              className="text-slate-400 hover:text-slate-700 bg-transparent border-none cursor-pointer p-1.5 flex items-center justify-center rounded-lg hover:bg-slate-200/50 transition-all absolute right-5 top-5"
              title="Close Drawer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body: Profile Panel */}
          {activeSidebar === "profile" &&
            (!activeConv.leadName ? (
              <div className="flex-grow flex items-center justify-center p-6 text-slate-400 text-xs">
                No profile information available.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 scrollbar-none select-none">
                {/* Profile Card Summary */}
                <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
                  <div
                    style={{
                      backgroundColor: activeConv.avatarBg,
                      color: activeConv.avatarColor,
                    }}
                    className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-xs"
                  >
                    {getInitials(activeConv.leadName)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 m-0 truncate">
                      {activeConv.leadName}
                    </h3>
                    <span className="text-xs text-slate-400 mt-0.5 font-medium">
                      {activeConv.channel === "instagram" && activeConv.username
                        ? `@${activeConv.username}`
                        : activeConv.phone}
                    </span>
                  </div>
                </div>

                {/* Status Update Select */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Update Lead Status
                  </label>
                  <select
                    value={activeConv.leadStatus}
                    onChange={(e) =>
                      handleUpdateLeadDetail(
                        "leadStatus",
                        e.target.value as ConversationItem["leadStatus"],
                      )
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white outline-none text-xs text-slate-800 font-semibold cursor-pointer focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all"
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
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0">
                    Lead Information
                  </h4>

                  {/* Field Location */}
                  <div className="flex items-start gap-3 text-xs">
                    <MapPin
                      size={15}
                      className="text-slate-400 shrink-0 mt-1"
                    />
                    <div className="flex flex-col flex-1">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Location
                      </span>
                      <input
                        type="text"
                        value={activeConv.location}
                        onChange={(e) =>
                          handleUpdateLeadDetail("location", e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none text-xs text-slate-800 font-semibold focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all mt-0.5"
                      />
                    </div>
                  </div>

                  {/* Field System Size */}
                  <div className="flex items-start gap-3 text-xs">
                    <div className="text-slate-400 shrink-0 font-bold w-4 text-center mt-1 select-none">
                      kW
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        System Size
                      </span>
                      <select
                        value={activeConv.systemSize}
                        onChange={(e) =>
                          handleUpdateLeadDetail("systemSize", e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none text-xs text-slate-800 font-semibold focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all mt-0.5 cursor-pointer"
                      >
                        {[
                          "3 kW",
                          "5 kW",
                          "8 kW",
                          "10 kW",
                          "12 kW",
                          "15 kW",
                        ].map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Field Source */}
                  <div className="flex items-start gap-3 text-xs">
                    <div
                      style={{
                        backgroundColor:
                          SOURCE_COLORS[activeConv.source] || "#000",
                      }}
                      className="w-2.5 h-2.5 rounded-full shrink-0 mt-1.5"
                    ></div>
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Lead Source
                      </span>
                      <span className="text-slate-800 font-semibold">
                        {activeConv.source}
                      </span>
                    </div>
                  </div>

                  {/* Field Assigned Agent */}
                  <div className="flex items-start gap-3 text-xs">
                    <User size={15} className="text-slate-400 shrink-0 mt-1" />
                    <div className="flex flex-col flex-1">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Assigned Agent
                      </span>
                      <select
                        value={activeConv.assignedTo}
                        onChange={(e) =>
                          handleUpdateLeadDetail("assignedTo", e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none text-xs text-slate-800 font-semibold focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all mt-0.5 cursor-pointer"
                      >
                        <option value="Agent Priya">Agent Priya</option>
                        <option value="Agent Raj">Agent Raj</option>
                      </select>
                    </div>
                  </div>

                  {/* Field Follow-up Date */}
                  <div className="flex items-start gap-3 text-xs">
                    <Calendar
                      size={15}
                      className="text-slate-400 shrink-0 mt-1"
                    />
                    <div className="flex flex-col flex-1">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Follow-Up Date
                      </span>
                      <input
                        type="date"
                        value={
                          activeConv.followUpDate === "Done"
                            ? "2026-06-08"
                            : activeConv.followUpDate || ""
                        }
                        onChange={(e) =>
                          handleUpdateLeadDetail(
                            "followUpDate",
                            e.target.value || null,
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none text-xs text-slate-800 font-semibold focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 transition-all mt-0.5"
                      />
                    </div>
                  </div>
                </div>

                {/* Timeline activity log */}
                <div className="flex flex-col gap-4 pt-4 border-t border-slate-100">
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0 flex items-center gap-1.5">
                    <Clock size={12} />
                    Activity Timeline
                  </h4>
                  <div className="flex flex-col gap-3 text-xs">
                    <div className="flex gap-2">
                      <span className="text-emerald-500 font-bold shrink-0">
                        ●
                      </span>
                      <div className="flex flex-col">
                        <span className="text-slate-700 font-medium">
                          Lead status set to {activeConv.leadStatus}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold mt-0.5">
                          Today
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-slate-300 font-bold shrink-0">
                        ●
                      </span>
                      <div className="flex flex-col">
                        <span className="text-slate-600">
                          Lead assigned to {activeConv.assignedTo}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold mt-0.5">
                          3d ago
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          `Are you sure you want to delete the lead ${activeConv.leadName}?`,
                        )
                      ) {
                        setConversations((prev) =>
                          prev.filter((c) => c.dbId !== activeConv.dbId),
                        );
                        setMessages((prev) =>
                          prev.filter(
                            (m) => m.conversationId !== activeConv.dbId,
                          ),
                        );
                        setActiveConvId(null);
                        handleToggleSidebar(null);
                      }
                    }}
                    className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white active:scale-95"
                  >
                    <Trash2 size={13} />
                    Delete Lead
                  </button>
                  <button
                    onClick={() => handleToggleSidebar(null)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white rounded-lg font-semibold text-xs border-none cursor-pointer shadow-xs transition-all"
                  >
                    Done
                  </button>
                </div>
              </div>
            ))}

          {/* Body: Diary Panel */}
          {activeSidebar === "diary" && (
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 min-h-0 bg-white select-none">
              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0 flex items-center gap-1.5">
                  <Clock size={12} />
                  Project Diary & Logs
                </h4>
                {(() => {
                  const events: Array<{
                    id: string;
                    title: string;
                    desc: string;
                    date: string;
                    color: string;
                  }> = [
                    {
                      id: "created",
                      title: "Conversation Started",
                      desc: `First messages received on ${activeConv.channel}`,
                      date: activeConv.lastMessageTime || "Recently",
                      color: "bg-blue-500",
                    },
                  ];

                  if (activeConv.leadStatus) {
                    events.push({
                      id: "status",
                      title: "Status Updated",
                      desc: `Lead status updated to ${STATUS_BADGES[activeConv.leadStatus]?.label || activeConv.leadStatus}`,
                      date: "Today",
                      color: "bg-emerald-500",
                    });
                  }

                  if (activeConv.assignedTo) {
                    events.push({
                      id: "assigned",
                      title: "Agent Assigned",
                      desc: `Assigned to ${activeConv.assignedTo}`,
                      date: "Recently",
                      color: "bg-purple-500",
                    });
                  }

                  const callLogs = messages
                    .filter(
                      (m) =>
                        m.conversationId === activeConvId && m.type === "call",
                    )
                    .map((m) => ({
                      id: m.id.toString(),
                      title: m.content.includes("Answered")
                        ? "Answered Call"
                        : "Missed Call",
                      desc: m.content,
                      date: m.timestamp,
                      color: m.content.includes("Answered")
                        ? "bg-emerald-500"
                        : "bg-red-500",
                    }));
                  events.push(...callLogs);

                  return (
                    <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 flex flex-col gap-6 py-2 mt-2">
                      {events.map((ev) => (
                        <div key={ev.id} className="relative">
                          <div
                            className={`absolute -left-[26px] top-1 w-3 h-3 rounded-full border-2 border-white shadow-2xs ${ev.color}`}
                          ></div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800">
                              {ev.title}
                            </span>
                            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-relaxed">
                              {ev.desc}
                            </p>
                            <span className="text-[9px] text-slate-400 font-semibold mt-1">
                              {ev.date}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Body: Convert to Lead Panel */}
          {activeSidebar === "convert" && (
            <form
              onSubmit={handleConvertSubmit}
              className="flex-1 flex flex-col min-h-0 bg-white text-slate-900"
            >
              <div className="overflow-y-auto p-6 flex flex-col gap-5 flex-grow">
                {/* Section: Customer Information */}
                <div className="flex flex-col gap-3.5 pb-4 border-b border-slate-100">
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0">
                    Customer Information
                  </h4>
                  {/* Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={convName}
                      onChange={(e) => setConvName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                    />
                  </div>
                  {/* Phone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={convPhone}
                      onChange={(e) => setConvPhone(e.target.value)}
                      placeholder="e.g. +91 99999 88888"
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                    />
                  </div>
                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Email
                    </label>
                    <input
                      type="email"
                      value={convEmail}
                      onChange={(e) => setConvEmail(e.target.value)}
                      placeholder="e.g. john@example.com"
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                    />
                  </div>
                </div>

                {/* Section: Location */}
                <div className="flex flex-col gap-3.5 pb-4 border-b border-slate-100">
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0">
                    Location
                  </h4>
                  {/* City */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      City *
                    </label>
                    <select
                      required
                      value={convCity}
                      onChange={(e) => setConvCity(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 cursor-pointer font-medium transition-all"
                    >
                      <option value="" disabled className="text-slate-400">
                        Select a city
                      </option>
                      {cities.map((city) => (
                        <option
                          key={city.id}
                          value={city.id}
                          className="text-slate-900 bg-white font-medium"
                        >
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Address */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Address
                    </label>
                    <textarea
                      value={convAddress}
                      onChange={(e) => setConvAddress(e.target.value)}
                      placeholder="e.g. 123 Street, City Admin"
                      rows={2}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 resize-none font-medium transition-all"
                    />
                  </div>
                </div>

                {/* Section: Business Details */}
                <div className="flex flex-col gap-3.5">
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase m-0">
                    Business Details
                  </h4>
                  {/* Source */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Source
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={
                        activeConv.source === "INSTAGRAM"
                          ? "Instagram"
                          : activeConv.source === "FACEBOOK"
                            ? "Facebook"
                            : activeConv.source
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50 outline-none text-xs text-slate-600 font-semibold select-none"
                    />
                  </div>

                  {/* Channel Partner Dropdown */}
                  <div
                    className={`flex flex-col gap-1.5 relative transition-all duration-200 ${
                      isPartnerDropdownOpen ? "pb-56" : ""
                    }`}
                  >
                    <label className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                      Channel Partner (Optional)
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setIsPartnerDropdownOpen(!isPartnerDropdownOpen)
                        }
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 outline-none flex items-center justify-between cursor-pointer focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                      >
                        <span>
                          {selectedPartnerId
                            ? channelPartners.find(
                                (cp) => cp.id === selectedPartnerId,
                              )?.name
                            : "None (Direct)"}
                        </span>
                        <span className="text-slate-400 text-[10px]">▼</span>
                      </button>

                      {isPartnerDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-2 flex flex-col gap-2 max-h-52 overflow-y-auto backdrop-blur-md">
                          <input
                            type="text"
                            placeholder="Search channel partner..."
                            value={partnerSearch}
                            onChange={(e) => setPartnerSearch(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white text-slate-900 rounded-lg text-xs outline-none focus:border-blue-600 font-medium"
                          />
                          <div className="flex flex-col max-h-40 overflow-y-auto divide-y divide-slate-100">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPartnerId(null);
                                setIsPartnerDropdownOpen(false);
                                setPartnerSearch("");
                              }}
                              className="text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer border-none bg-transparent font-medium"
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
                                  className="text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer border-none bg-transparent font-medium"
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

              {/* Sticky Footer */}
              <div className="px-6 py-4 border-t border-slate-200/90 bg-slate-50/80 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleSidebar(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-700 font-semibold text-xs cursor-pointer bg-white transition-all shadow-2xs active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isConverting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white rounded-lg font-semibold text-xs border-none cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed shadow-xs transition-all"
                >
                  {isConverting ? "Converting..." : "Save Lead"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* DISCARD LEAD WARNING DIALOG */}
      {showDiscardWarning && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-[10000] p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 border border-slate-200 flex flex-col gap-4 animate-in zoom-in-95 duration-150 text-slate-900">
            <h3 className="text-base font-bold text-slate-900 m-0">
              Discard Lead?
            </h3>
            <p className="text-xs text-slate-500 m-0 leading-relaxed font-medium">
              You have unsaved information.
            </p>
            <div className="flex items-center justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDiscardWarning(false);
                  setDeferredAction(null);
                }}
                className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-2xs active:scale-95"
              >
                Continue Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  clearForm();
                  setShowDiscardWarning(false);
                  if (deferredAction) {
                    deferredAction();
                    setDeferredAction(null);
                  }
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white rounded-lg text-xs font-semibold cursor-pointer border-none shadow-xs transition-all"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
