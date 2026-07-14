/* eslint-disable react-hooks/immutability */
// /* eslint-disable react-hooks/exhaustive-deps */
// /* eslint-disable react-hooks/set-state-in-effect */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// "use client";

// import { useState, useMemo, useEffect, useRef } from "react";
// import { useRouter } from "next/navigation";
// import {
//   Search,
//   ArrowUpDown,
//   LayoutGrid,
//   List,
//   Plus,
//   Trash2,
//   MoreHorizontal,
//   // MessageCircle,
//   // Phone,
//   Clock,
//   User,
//   MapPin,
//   Check,
//   Wrench,
//   X,
//   Calendar,
//   BookOpen,
//   Filter,
// } from "lucide-react";

// interface Toast {
//   id: number;
//   message: string;
//   type: "success" | "warning" | "error";
// }

// // const STAGES_ORDER = [
// //   "LEAD_REGISTRATION",
// //   "QUALIFIED",
// //   "SITE_VISIT_SCHEDULED",
// //   "SITE_VISIT_COMPLETED",
// //   "QUOTATION_DRAFTED",
// //   "QUOTATION_APPROVED",
// //   "INVOICE_GENERATED",
// //   "INSTALLATION_IN_PROGRESS",
// //   "INSTALLATION_COMPLETED",
// //   "RECONCILIATION_PENDING",
// //   "SERVICE_MAINTENANCE",
// //   "LOST",
// // ];
// const STAGES_ORDER = [
//   "LEAD_REGISTRATION",
//   "QUALIFIED",
//   "SITE_VISIT_SCHEDULED",
//   "SITE_VISIT_COMPLETED",
//   "QUOTATION_DRAFTED",
//   "QUOTATION_APPROVED",
//   "INVOICE_GENERATED",
//   "PAYMENT_RECEIVED",
//   "INSTALLATION_IN_PROGRESS",
//   "INSTALLATION_COMPLETED",
//   "RECONCILIATION_PENDING",
//   "SERVICE_MAINTENANCE",
//   "LOST",
// ];

// const STAGE_CONFIGS = [
//   {
//     id: "LEAD_REGISTRATION",
//     name: "Lead Registration",
//     color: "#6B7280",
//     subStatuses: ["Pending"],
//   },
//   {
//     id: "QUALIFIED",
//     name: "Qualified",
//     color: "#D97706",
//     subStatuses: ["Qualified"],
//   },
//   {
//     id: "SITE_VISIT_SCHEDULED",
//     name: "Site Visit Scheduled",
//     color: "#1D4ED8",
//     subStatuses: ["Scheduled"],
//   },
//   {
//     id: "SITE_VISIT_COMPLETED",
//     name: "Site Visit Completed",
//     color: "#0369A1",
//     subStatuses: ["Completed"],
//   },
//   {
//     id: "QUOTATION_DRAFTED",
//     name: "Quotation Drafted",
//     color: "#6D28D9",
//     subStatuses: ["Draft"],
//   },
//   {
//     id: "QUOTATION_APPROVED",
//     name: "Quotation Approved",
//     color: "#BE185D",
//     subStatuses: ["Approved"],
//   },
//   {
//     id: "INVOICE_GENERATED",
//     name: "Invoice Generated",
//     color: "#4338CA",
//     subStatuses: ["Issued"],
//   },
//   {
//     id: "PAYMENT_RECEIVED",
//     name: "Payment Received",
//     color: "#2563EB",
//     subStatuses: ["Paid"],
//   },
//   {
//     id: "INSTALLATION_IN_PROGRESS",
//     name: "Installation In Progress",
//     color: "#047857",
//     subStatuses: ["In Progress"],
//   },
//   {
//     id: "INSTALLATION_COMPLETED",
//     name: "Installation Completed",
//     color: "#15803D",
//     subStatuses: ["Completed"],
//   },
//   {
//     id: "RECONCILIATION_PENDING",
//     name: "Reconciliation Pending",
//     color: "#B91C1C",
//     subStatuses: ["Pending"],
//   },
//   {
//     id: "SERVICE_MAINTENANCE",
//     name: "Service & Maintenance",
//     color: "#0F766E",
//     subStatuses: ["Active"],
//   },
//   { id: "LOST", name: "Lost", color: "#E11D48", subStatuses: ["Lost"] },
// ];

// const LEAD_SOURCES = [
//   { value: "WALK_IN", label: "Walk-in" },
//   { value: "FACEBOOK", label: "Facebook" },
//   { value: "INSTAGRAM", label: "Instagram" },
//   { value: "WHATSAPP", label: "WhatsApp" },
//   { value: "REFERRAL", label: "Referral" },
//   { value: "CHANNEL_PARTNER", label: "Channel Partner" },
// ];

// const getStageIcon = (id: string, color: string) => {
//   const size = 13;
//   switch (id) {
//     case "LEAD_REGISTRATION":
//       return <User size={size} style={{ color }} />;
//     case "QUALIFIED":
//       return <Check size={size} style={{ color }} />;
//     case "SITE_VISIT_SCHEDULED":
//       return <Calendar size={size} style={{ color }} />;
//     case "SITE_VISIT_COMPLETED":
//       return <MapPin size={size} style={{ color }} />;
//     case "QUOTATION_DRAFTED":
//       return <List size={size} style={{ color }} />;
//     case "QUOTATION_APPROVED":
//       return <Check size={size} style={{ color }} />;
//     case "INVOICE_GENERATED":
//       return <List size={size} style={{ color }} />;
//     case "INSTALLATION_IN_PROGRESS":
//       return <Wrench size={size} style={{ color }} />;
//     case "INSTALLATION_COMPLETED":
//       return <Check size={size} style={{ color }} />;
//     case "RECONCILIATION_PENDING":
//       return <Clock size={size} style={{ color }} />;
//     case "SERVICE_MAINTENANCE":
//       return <Wrench size={size} style={{ color }} />;
//     case "LOST":
//       return <X size={size} style={{ color }} />;
//     default:
//       return <LayoutGrid size={size} style={{ color }} />;
//   }
// };

// const getStageHeaderBgClass = (id: string) => {
//   switch (id) {
//     case "LEAD_REGISTRATION":
//       return "bg-slate-50";
//     case "QUALIFIED":
//       return "bg-amber-50/40";
//     case "SITE_VISIT_SCHEDULED":
//       return "bg-blue-50/40";
//     case "SITE_VISIT_COMPLETED":
//       return "bg-cyan-50/40";
//     case "QUOTATION_DRAFTED":
//       return "bg-purple-50/40";
//     case "QUOTATION_APPROVED":
//       return "bg-orange-50/40";
//     case "INVOICE_GENERATED":
//       return "bg-indigo-50/40";
//     case "INSTALLATION_IN_PROGRESS":
//       return "bg-emerald-50/40";
//     case "INSTALLATION_COMPLETED":
//       return "bg-teal-50/40";
//     case "RECONCILIATION_PENDING":
//       return "bg-red-50/40";
//     case "SERVICE_MAINTENANCE":
//       return "bg-teal-50/40";
//     case "LOST":
//       return "bg-rose-50/40";
//     default:
//       return "bg-slate-50";
//   }
// };

// const getSourceBadge = (source?: string) => {
//   if (!source) return null;
//   return (
//     <span className="bg-gray-50 text-gray-700 border border-gray-200 text-[10px] font-semibold px-2 py-0.5 rounded capitalise tracking-wide">
//       {source.replace("_", " ")}
//     </span>
//   );
// };

// const getInitials = (name: string) => {
//   if (!name) return "U";
//   const parts = name.split(" ").filter(Boolean);
//   if (parts.length >= 2) {
//     return (parts[0][0] + parts[1][0]).toUpperCase();
//   }
//   return parts[0].substring(0, 2).toUpperCase();
// };

// function getProjectValue(customer: any) {
//   const project = customer.projects?.[0];
//   if (!project) return 0;

//   const approvedQuotation = project.quotations?.find((q: any) => q.status === "APPROVED");
//   if (approvedQuotation) {
//     return Number(approvedQuotation.finalAmount);
//   }

//   const validInvoices =
//     project.invoices?.filter((inv: any) => inv.status !== "CANCELLED") || [];
//   if (validInvoices.length > 0) {
//     return validInvoices.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0);
//   }

//   if (project.quotations && project.quotations.length > 0) {
//     return Number(project.quotations[project.quotations.length - 1].finalAmount || 0);
//   }

//   return 0;
// }

// function getProjectPaymentStatus(customer: any) {
//   const project = customer.projects?.[0];
//   if (!project) return "Advance Pending";

//   const invoices =
//     project.invoices?.filter((inv: any) => inv.status !== "CANCELLED") || [];
//   if (invoices.length === 0) {
//     return "Advance Pending";
//   }

//   let totalInvoiced = 0;
//   let totalPaid = 0;
//   let hasPending = false;
//   let hasPartial = false;

//   for (const inv of invoices) {
//     totalInvoiced += Number(inv.amount);
//     const pmts = inv.payments || [];
//     const pmtSum = pmts.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
//     totalPaid += pmtSum;

//     if (inv.status === "PENDING") {
//       hasPending = true;
//     } else if (inv.status === "PARTIALLY_PAID") {
//       hasPartial = true;
//     }
//   }

//   const isOverdue = invoices.some((inv: any) => {
//     if (inv.status === "PENDING" || inv.status === "PARTIALLY_PAID") {
//       const ageInDays =
//         (new Date().getTime() - new Date(inv.createdAt).getTime()) /
//         (1000 * 24 * 60 * 60);
//       return ageInDays > 30;
//     }
//     return false;
//   });

//   if (isOverdue) {
//     return "Overdue";
//   }
//   if (totalInvoiced > 0 && totalPaid >= totalInvoiced) {
//     return "Fully Paid";
//   }
//   if (totalPaid > 0 && totalPaid < totalInvoiced) {
//     return "Partially Paid";
//   }
//   if (totalInvoiced > 0 && totalPaid === 0) {
//     return "Advance Pending";
//   }

//   if (hasPartial) return "Partially Paid";
//   if (hasPending) return "Advance Pending";

//   return "Fully Paid";
// }

// // function checkClientPermission(
// //   currentUser: any,
// //   customer: any,
// //   fromStage: string,
// //   toStage: string,
// // ) {
// //   if (!currentUser) return { allowed: false, reason: "Loading profile..." };

// //   if (currentUser.role === "SUPER_ADMIN") {
// //     return { allowed: true };
// //   }

// //   if (currentUser.role === "CITY_ADMIN") {
// //     if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
// //       return {
// //         allowed: false,
// //         reason: "You can only manage customers in your assigned city.",
// //       };
// //     }

// //     const isSalesperson = customer.assignedUserId === currentUser.id;
// //     if (isSalesperson) {
// //       const allowedSalesStages = [
// //         "LEAD_REGISTRATION",
// //         "QUALIFIED",
// //         "SITE_VISIT_SCHEDULED",
// //         "SITE_VISIT_COMPLETED",
// //         "QUOTATION_DRAFTED",
// //         "LOST",
// //       ];

// //       if (!allowedSalesStages.includes(fromStage)) {
// //         return {
// //           allowed: false,
// //           reason: "Sales Team can only manage leads up to Quotation Drafted.",
// //         };
// //       }

// //       const allowedToStages = [
// //         "LEAD_REGISTRATION",
// //         "QUALIFIED",
// //         "SITE_VISIT_SCHEDULED",
// //         "SITE_VISIT_COMPLETED",
// //         "QUOTATION_DRAFTED",
// //         "QUOTATION_APPROVED",
// //         "LOST",
// //       ];

// //       if (!allowedToStages.includes(toStage)) {
// //         return {
// //           allowed: false,
// //           reason: "Sales Team can only transition up to Quotation Approved or Lost.",
// //         };
// //       }

// //       return { allowed: true };
// //     }

// //     return { allowed: true };
// //   }

// //   if (currentUser.role === "SITE_ENGINEER") {
// //     if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
// //       return {
// //         allowed: false,
// //         reason: "You can only manage customers in your assigned city.",
// //       };
// //     }

// //     const allowedOpsStages = [
// //       "QUOTATION_APPROVED",
// //       "INVOICE_GENERATED",
// //       "INSTALLATION_IN_PROGRESS",
// //       "INSTALLATION_COMPLETED",
// //       "RECONCILIATION_PENDING",
// //       "SERVICE_MAINTENANCE",
// //       "LOST",
// //     ];

// //     if (!allowedOpsStages.includes(fromStage) || !allowedOpsStages.includes(toStage)) {
// //       return {
// //         allowed: false,
// //         reason:
// //           "Operations Team can only manage projects from Quotation Approved onward.",
// //       };
// //     }

// //     return { allowed: true };
// //   }

// //   return { allowed: false, reason: "Insufficient permissions to move stages." };
// // }
// function checkClientPermission(currentUser: any, customer: any) {
//   if (!currentUser) {
//     return {
//       allowed: false,
//       reason: "Loading profile...",
//     };
//   }

//   if (currentUser.role === "SUPER_ADMIN" || currentUser.role === "CITY_ADMIN") {
//     if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
//       return {
//         allowed: false,
//         reason: "You can only manage customers in your assigned city.",
//       };
//     }

//     return { allowed: true };
//   }

//   if (currentUser.role === "SITE_ENGINEER") {
//     return {
//       allowed: false,
//       reason: "Site Engineers can view the pipeline but cannot move stages.",
//     };
//   }

//   return {
//     allowed: false,
//     reason: "Insufficient permissions to move stages.",
//   };
// }

// export default function Pipeline() {
//   const router = useRouter();

//   const [customers, setCustomers] = useState<any[]>([]);
//   const [mobileSelectedStage, setMobileSelectedStage] = useState("LEAD_REGISTRATION");
//   const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
//   const [engineers, setEngineers] = useState<any[]>([]);
//   const [currentUser, setCurrentUser] = useState<any>(null);
//   const [cities, setCities] = useState<any[]>([]);
//   const [allUsers, setAllUsers] = useState<any[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
//   const [selectedAgentFilter, setSelectedAgentFilter] = useState("all");
//   const [selectedStageFilter, setSelectedStageFilter] = useState("all");
//   const [selectedDateFilter, setSelectedDateFilter] = useState("all");
//   const [sortBy, setSortBy] = useState<"newest" | "oldest" | "value" | "days">("newest");
//   const [selectedDealIds, setSelectedDealIds] = useState<Set<string>>(new Set());

//   // Overlays / drawers
//   const [isAddDealOpen, setIsAddDealOpen] = useState(false);
//   const [activeDetailLead, setActiveDetailLead] = useState<any | null>(null);
//   const [activeTimelineCustomer, setActiveTimelineCustomer] = useState<any | null>(null);

//   // Transition confirmation modal
//   const [pendingTransition, setPendingTransition] = useState<any | null>(null);
//   const [transitionNote, setTransitionNote] = useState("");
//   const [notifyAssignedUser, setNotifyAssignedUser] = useState(false);
//   const [isSubmittingTransition, setIsSubmittingTransition] = useState(false);

//   // Add Deal form states
//   const [addName, setAddName] = useState("");
//   const [addPhone, setAddPhone] = useState("");
//   const [addEmail, setAddEmail] = useState("");
//   const [addCityId, setAddCityId] = useState("");
//   const [addAssignedUserId, setAddAssignedUserId] = useState("");
//   const [addSource, setAddSource] = useState("WALK_IN");
//   const [addStage, setAddStage] = useState("LEAD_REGISTRATION");
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
//   const [draggedOverStageId, setDraggedOverStageId] = useState<string | null>(null);

//   const toastIdRef = useRef(0);
//   const [toasts, setToasts] = useState<Toast[]>([]);

//   // Active Dropdowns state
//   const [activeCardActionsDrop, setActiveCardActionsDrop] = useState<string | null>(null);
//   const [activeSortDropOpen, setActiveSortDropOpen] = useState(false);

//   // Sticky Horizontal Scrollbar Refs
//   const kanbanContainerRef = useRef<HTMLDivElement>(null);
//   const dummyScrollbarRef = useRef<HTMLDivElement>(null);
//   const dummySpacerRef = useRef<HTMLDivElement>(null);

//   // Close menus on body clicks
//   useEffect(() => {
//     const handleGlobalClick = () => {
//       setActiveCardActionsDrop(null);
//     };
//     window.addEventListener("click", handleGlobalClick);
//     return () => window.removeEventListener("click", handleGlobalClick);
//   }, []);

//   const triggerToast = (message: string, type: Toast["type"] = "success") => {
//     const newToastId = ++toastIdRef.current;
//     const newToast: Toast = { id: newToastId, message, type };
//     setToasts((prev) => [...prev, newToast]);
//     setTimeout(() => {
//       setToasts((prev) => prev.filter((t) => t.id !== newToastId));
//     }, 3000);
//   };

//   const fetchPipelineData = async () => {
//     try {
//       const res = await fetch("/api/pipeline");
//       if (!res.ok) throw new Error("Failed to fetch pipeline data");
//       const data = await res.json();
//       setCustomers(data.customers || []);
//       setEngineers(data.engineers || []);
//     } catch (err: any) {
//       console.error(err);
//       triggerToast(err.message || "Failed to load pipeline data", "error");
//     }
//   };

//   const fetchProfileAndAux = async () => {
//     setIsLoading(true);
//     try {
//       const profRes = await fetch("/api/profile");
//       if (profRes.ok) {
//         const prof = await profRes.json();
//         setCurrentUser(prof);
//       }

//       const citiesRes = await fetch("/api/cities");
//       if (citiesRes.ok) {
//         const citiesData = await citiesRes.json();
//         setCities(citiesData || []);
//       }

//       const usersRes = await fetch("/api/users");
//       if (usersRes.ok) {
//         const usersData = await usersRes.json();
//         setAllUsers(usersData || []);
//       }

//       await fetchPipelineData();
//     } catch (err: any) {
//       console.error(err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchProfileAndAux();
//   }, []);

//   // Update default states when Add Deal modal opens
//   useEffect(() => {
//     if (isAddDealOpen && currentUser) {
//       if (currentUser.cityId) {
//         setAddCityId(currentUser.cityId);
//       } else if (cities.length > 0) {
//         setAddCityId(cities[0].id);
//       }
//       setAddAssignedUserId(currentUser.id);
//     }
//   }, [isAddDealOpen, currentUser, cities]);

//   // Keep detail modal updated with refreshed customer data
//   useEffect(() => {
//     if (activeDetailLead) {
//       const current = customers.find((c) => c.id === activeDetailLead.id);
//       if (current) {
//         setActiveDetailLead(current);
//       }
//     }
//     if (activeTimelineCustomer) {
//       const current = customers.find((c) => c.id === activeTimelineCustomer.id);
//       if (current) {
//         setActiveTimelineCustomer(current);
//       }
//     }
//   }, [customers]);

//   const getSalespeopleList = () => {
//     if (allUsers.length > 0) {
//       return allUsers.filter((u) => u.role === "SUPER_ADMIN" || u.role === "CITY_ADMIN");
//     }
//     const agentsMap = new Map();
//     customers.forEach((c) => {
//       if (c.assignedUser) {
//         agentsMap.set(c.assignedUser.id, c.assignedUser);
//       }
//     });
//     if (currentUser) {
//       agentsMap.set(currentUser.id, currentUser);
//     }
//     return Array.from(agentsMap.values());
//   };

//   // Pipeline summary stats
//   const stats = useMemo(() => {
//     const totalCount = customers.length;
//     const totalVal = customers.reduce((sum, c) => sum + getProjectValue(c), 0) / 100000;

//     const wonDeals = customers.filter(
//       (c) =>
//         c.currentStage === "INSTALLATION_COMPLETED" ||
//         c.currentStage === "SERVICE_MAINTENANCE",
//     );
//     const wonCount = wonDeals.length;
//     const wonVal = wonDeals.reduce((sum, c) => sum + getProjectValue(c), 0) / 100000;

//     const totalValueRaw = customers.reduce((sum, c) => sum + getProjectValue(c), 0);
//     const avgDealSize = totalCount > 0 ? Math.round(totalValueRaw / totalCount) : 0;
//     const convRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0;

//     return {
//       totalCount,
//       totalVal: totalVal.toFixed(1),
//       wonCount,
//       wonVal: wonVal.toFixed(1),
//       avgDealSize: avgDealSize.toLocaleString("en-IN"),
//       convRate,
//     };
//   }, [customers]);

//   // Filters & Sorting logic
//   const filteredCustomers = useMemo(() => {
//     return customers
//       .filter((c) => {
//         const matchesSearch =
//           c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           (c.phone && c.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
//           (c.city?.name &&
//             c.city.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
//           (c.assignedUser?.name &&
//             c.assignedUser.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
//           (c.projects?.[0]?.assignedEngineer?.name &&
//             c.projects[0].assignedEngineer.name
//               .toLowerCase()
//               .includes(searchQuery.toLowerCase()));

//         const matchesAgent =
//           selectedAgentFilter === "all" || c.assignedUserId === selectedAgentFilter;

//         const matchesStage =
//           selectedStageFilter === "all" || c.currentStage === selectedStageFilter;

//         const matchesDate = (() => {
//           if (selectedDateFilter === "all") return true;
//           const todayStr = new Date().toISOString().split("T")[0];
//           // We check reminders / follow-up dates
//           const reminderDates =
//             c.reminders?.map((r: any) => new Date(r.dueAt).toISOString().split("T")[0]) ||
//             [];

//           if (selectedDateFilter === "today") {
//             return reminderDates.includes(todayStr);
//           }
//           if (selectedDateFilter === "this-week") {
//             const today = new Date();
//             return reminderDates.some((dStr: string) => {
//               const d = new Date(dStr);
//               const diffTime = d.getTime() - today.getTime();
//               const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//               return diffDays >= -1 && diffDays <= 7;
//             });
//           }
//           if (selectedDateFilter === "this-month") {
//             const today = new Date();
//             return reminderDates.some((dStr: string) => {
//               const d = new Date(dStr);
//               return (
//                 d.getMonth() === today.getMonth() &&
//                 d.getFullYear() === today.getFullYear()
//               );
//             });
//           }
//           return true;
//         })();

//         return matchesSearch && matchesAgent && matchesStage && matchesDate;
//       })
//       .sort((a, b) => {
//         if (sortBy === "newest")
//           return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
//         if (sortBy === "oldest")
//           return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
//         if (sortBy === "value") return getProjectValue(b) - getProjectValue(a);
//         if (sortBy === "days") {
//           // Days in stage calculation based on latest pipelineHistory
//           const aLast = a.pipelineHistory?.[0]?.changedAt
//             ? new Date(a.pipelineHistory[0].changedAt).getTime()
//             : new Date(a.createdAt).getTime();
//           const bLast = b.pipelineHistory?.[0]?.changedAt
//             ? new Date(b.pipelineHistory[0].changedAt).getTime()
//             : new Date(b.createdAt).getTime();
//           return bLast - aLast; // oldest changes first
//         }
//         return 0;
//       });
//   }, [
//     customers,
//     searchQuery,
//     selectedAgentFilter,
//     selectedStageFilter,
//     selectedDateFilter,
//     sortBy,
//   ]);

//   // Sticky Horizontal Scrollbar logic
//   useEffect(() => {
//     if (viewMode !== "kanban") return;

//     const board = kanbanContainerRef.current;
//     const dummy = dummyScrollbarRef.current;
//     const spacer = dummySpacerRef.current;
//     if (!board || !dummy || !spacer) return;

//     const updateScrollbar = () => {
//       const rect = board.getBoundingClientRect();
//       const isScrollable = board.scrollWidth > board.clientWidth;
//       const show =
//         isScrollable && rect.top < window.innerHeight && rect.bottom > window.innerHeight;

//       if (show) {
//         dummy.style.display = "block";
//         dummy.style.left = `${rect.left}px`;
//         dummy.style.width = `${rect.width}px`;
//         spacer.style.width = `${board.scrollWidth}px`;
//         dummy.scrollLeft = board.scrollLeft;
//       } else {
//         dummy.style.display = "none";
//       }
//     };

//     const handleBoardScroll = () => {
//       if (Math.abs(dummy.scrollLeft - board.scrollLeft) > 1) {
//         dummy.scrollLeft = board.scrollLeft;
//       }
//     };

//     const handleDummyScroll = () => {
//       if (Math.abs(board.scrollLeft - dummy.scrollLeft) > 1) {
//         board.scrollLeft = dummy.scrollLeft;
//       }
//     };

//     window.addEventListener("scroll", updateScrollbar, { passive: true });
//     window.addEventListener("resize", updateScrollbar);
//     board.addEventListener("scroll", handleBoardScroll, { passive: true });
//     dummy.addEventListener("scroll", handleDummyScroll, { passive: true });

//     const resizeObserver = new ResizeObserver(() => {
//       updateScrollbar();
//     });
//     resizeObserver.observe(board);

//     updateScrollbar();

//     return () => {
//       window.removeEventListener("scroll", updateScrollbar);
//       window.removeEventListener("resize", updateScrollbar);
//       board.removeEventListener("scroll", handleBoardScroll);
//       dummy.removeEventListener("scroll", handleDummyScroll);
//       resizeObserver.disconnect();
//     };
//   }, [viewMode, filteredCustomers]);

//   const getSubStatusColorClass = (status: string) => {
//     switch (status) {
//       case "Fully Paid":
//         return "bg-emerald-50 text-emerald-700 border-emerald-200";
//       case "Partially Paid":
//         return "bg-amber-50 text-amber-700 border-amber-200";
//       case "Overdue":
//         return "bg-red-50 text-red-700 border-red-200";
//       default:
//         return "bg-gray-50 text-gray-600 border-gray-200";
//     }
//   };

//   // Add Deal Submit handler (writes to database via /api/leads)
//   const handleAddDealSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!addName.trim() || !addPhone.trim() || !addCityId || !addAssignedUserId) {
//       triggerToast("Please fill in all required fields", "error");
//       return;
//     }
//     setIsSubmitting(true);
//     try {
//       const res = await fetch("/api/leads", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           name: addName.trim(),
//           phone: addPhone.trim(),
//           email: addEmail.trim() || null,
//           cityId: addCityId,
//           assignedUserId: addAssignedUserId,
//           source: addSource,
//           currentStage: addStage,
//         }),
//       });
//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.error || "Failed to create deal");
//       }
//       triggerToast(`New deal for ${addName} added successfully!`);
//       fetchPipelineData();

//       // Reset fields
//       setAddName("");
//       setAddPhone("");
//       setAddEmail("");
//       setIsAddDealOpen(false);
//     } catch (err: any) {
//       triggerToast(err.message, "error");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Confirm and Execute stage transition PATCH call
//   const handleConfirmTransition = async () => {
//     if (!pendingTransition) return;
//     if (transitionNote.trim().length < 10) {
//       triggerToast("Note must be at least 10 characters long.", "error");
//       return;
//     }

//     setIsSubmittingTransition(true);
//     try {
//       const res = await fetch("/api/pipeline", {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           customerId: pendingTransition.customer.id,
//           currentStage: pendingTransition.toStage,
//           note: transitionNote.trim(),
//           notifyUser: notifyAssignedUser,
//         }),
//       });

//       const updatedCustomer = await res.json();
//       if (!res.ok) {
//         throw new Error(updatedCustomer.error || "Failed to transition stage");
//       }

//       triggerToast(`Stage updated successfully for ${pendingTransition.customer.name}`);
//       fetchPipelineData();
//       setPendingTransition(null);
//       setTransitionNote("");
//       setNotifyAssignedUser(false);
//     } catch (err: any) {
//       triggerToast(err.message, "error");
//     } finally {
//       setIsSubmittingTransition(false);
//     }
//   };

//   // Quick field updates from Lead details drawer
//   const handleUpdateSalesperson = async (customerId: string, assignedUserId: string) => {
//     try {
//       const res = await fetch(`/api/leads/${customerId}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ assignedUserId }),
//       });
//       if (!res.ok) {
//         const data = await res.json();
//         throw new Error(data.error || "Failed to update salesperson");
//       }
//       triggerToast("Salesperson updated successfully");
//       fetchPipelineData();
//     } catch (err: any) {
//       triggerToast(err.message, "error");
//     }
//   };

//   const handleUpdateEngineer = async (projectId: string, assignedEngineerId: string) => {
//     try {
//       const res = await fetch("/api/projects", {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ projectId, assignedEngineerId }),
//       });
//       if (!res.ok) {
//         const data = await res.json();
//         throw new Error(data.error || "Failed to update site engineer");
//       }
//       triggerToast("Site engineer updated successfully");
//       fetchPipelineData();
//     } catch (err: any) {
//       triggerToast(err.message, "error");
//     }
//   };

//   const handleDeleteLead = async (customerId: string, name: string) => {
//     if (!confirm(`Are you sure you want to delete ${name}? This action is irreversible.`))
//       return;
//     try {
//       const res = await fetch(`/api/leads/${customerId}`, {
//         method: "DELETE",
//       });
//       if (!res.ok) {
//         const data = await res.json();
//         throw new Error(data.error || "Failed to delete customer");
//       }
//       triggerToast("Customer deleted successfully", "success");
//       fetchPipelineData();
//       setActiveDetailLead(null);
//     } catch (err: any) {
//       triggerToast(err.message, "error");
//     }
//   };

//   // Selection helpers
//   const toggleRowSelect = (id: string) => {
//     setSelectedDealIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) {
//         next.delete(id);
//       } else {
//         next.add(id);
//       }
//       return next;
//     });
//   };

//   const toggleAllRows = () => {
//     const allSelected = filteredCustomers.every((c) => selectedDealIds.has(c.id));
//     setSelectedDealIds((prev) => {
//       const next = new Set(prev);
//       if (allSelected) {
//         filteredCustomers.forEach((c) => next.delete(c.id));
//       } else {
//         filteredCustomers.forEach((c) => next.add(c.id));
//       }
//       return next;
//     });
//   };

//   const clearSelection = () => {
//     setSelectedDealIds(new Set());
//   };

//   // Helper to format days since last update
//   const getDaysSinceUpdate = (updatedAtStr: string) => {
//     const diff = new Date().getTime() - new Date(updatedAtStr).getTime();
//     const days = Math.floor(diff / (1000 * 24 * 60 * 60));
//     return days <= 0 ? 0 : days;
//   };

//   // Filter stage for mobile view
//   const mobileDeals = useMemo(() => {
//     return filteredCustomers.filter((c) => c.currentStage === mobileSelectedStage);
//   }, [filteredCustomers, mobileSelectedStage]);

//   const canManagePipeline =
//     currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "CITY_ADMIN";

//   return (
//     <div className="flex flex-col min-h-screen bg-[#F5F7FA]  text-slate-800">
//       {/* DESKTOP LAYOUT */}
//       <div className="hidden md:flex flex-col flex-1">
//         {/* SECTION 1 — TOP BAR */}
//         <div className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col gap-4 shrink-0">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div className="flex items-center gap-3 border-l-4 border-[#A32D2D] pl-3">
//               <div>
//                 <h2 className="text-[17px] font-bold text-gray-900 m-0">Pipeline</h2>
//                 <p className="text-[11px] text-gray-500 m-0 font-medium">
//                   Track customer lifecycle from Lead Registration to Service & Maintenance
//                 </p>
//               </div>
//             </div>

//             {/* Unified consistent-height toolbar */}
//             <div className="flex flex-wrap items-center gap-3">
//               {/* Search Input */}
//               <div className="relative w-56">
//                 <Search
//                   size={14}
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                 />
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder="Search deals, locations, agents…"
//                   className="w-full h-9 bg-gray-50 border border-gray-200 rounded-lg pl-8.5 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all font-medium"
//                 />
//                 {searchQuery && (
//                   <button
//                     onClick={() => setSearchQuery("")}
//                     className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-0.5"
//                   >
//                     <X size={14} />
//                   </button>
//                 )}
//               </div>
//               {/* Stage Filter */}
//               <select
//                 value={selectedStageFilter}
//                 onChange={(e) => setSelectedStageFilter(e.target.value)}
//                 className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
//               >
//                 <option value="all">All Stages</option>
//                 {STAGE_CONFIGS.map((s) => (
//                   <option key={s.id} value={s.id}>
//                     {s.name}
//                   </option>
//                 ))}
//               </select>
//               {/* Agent Filter */}
//               <select
//                 value={selectedAgentFilter}
//                 onChange={(e) => setSelectedAgentFilter(e.target.value)}
//                 className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
//               >
//                 <option value="all">All Agents</option>
//                 {getSalespeopleList().map((u) => (
//                   <option key={u.id} value={u.id}>
//                     {u.name}
//                   </option>
//                 ))}
//               </select>
//               {/* Date Filter */}
//               <select
//                 value={selectedDateFilter}
//                 onChange={(e) => setSelectedDateFilter(e.target.value)}
//                 className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
//               >
//                 <option value="all">All Dates</option>
//                 <option value="this-week">This Week</option>
//                 <option value="this-month">This Month</option>
//               </select>
//               {/* Sort Toggle */}
//               <div className="relative">
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setActiveSortDropOpen(!activeSortDropOpen);
//                   }}
//                   className={`h-9 px-3 border rounded-lg text-gray-500 hover:text-[#1d6fa4] transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-white ${
//                     activeSortDropOpen
//                       ? "border-[#1d6fa4] text-[#1d6fa4]"
//                       : "border-gray-200 hover:bg-gray-50"
//                   }`}
//                 >
//                   <ArrowUpDown size={15} />
//                 </button>

//                 {activeSortDropOpen && (
//                   <div
//                     onClick={(e) => e.stopPropagation()}
//                     className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 animate-[zoomIn_0.15s_ease-out]"
//                   >
//                     <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block px-3.5 mb-1">
//                       Sort Options
//                     </span>
//                     {[
//                       { id: "newest", label: "Newest first" },
//                       { id: "oldest", label: "Oldest first" },
//                     ].map((opt) => (
//                       <button
//                         key={opt.id}
//                         onClick={() => {
//                           setSortBy(opt.id as any);
//                           setActiveSortDropOpen(false);
//                         }}
//                         className={`w-full text-left px-3.5 py-2 hover:bg-gray-55 text-xs font-semibold border-none cursor-pointer ${
//                           sortBy === opt.id
//                             ? "text-[#1d6fa4] bg-blue-50/20"
//                             : "text-gray-600 bg-white"
//                         }`}
//                       >
//                         {opt.label}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//               {/* Solid Add Deal Button */}
//               {canManagePipeline && (
//                 <button
//                   onClick={() => setIsAddDealOpen(true)}
//                   className="h-9 bg-[#A32D2D] hover:bg-[#852525] text-white text-xs font-semibold px-4.5 rounded-lg flex items-center gap-1.5 transition-all border-none cursor-pointer shadow-sm"
//                 >
//                   <Plus size={14} />
//                   Add Deal
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* SECTION 2 — STATS ROW */}
//         <div className="grid grid-cols-5 gap-4 px-6 py-4 shrink-0 bg-[#F5F7FA] ">
//           {/* Total Deals */}
//           <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
//                 Total Lifecycle Leads
//               </span>
//               <div className="flex items-baseline gap-1.5 mt-1.5">
//                 <span className="text-2xl font-bold text-slate-800 leading-none">
//                   {stats.totalCount}
//                 </span>
//               </div>
//             </div>
//             <LayoutGrid size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Total Value */}
//           <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
//                 Pipeline Value
//               </span>
//               <div className="flex items-baseline gap-1.5 mt-1.5">
//                 <span className="text-2xl font-bold text-slate-800 leading-none">
//                   ₹{stats.totalVal}L
//                 </span>
//               </div>
//             </div>
//             <ArrowUpDown size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Won value */}
//           <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
//                 Completed / Maintenance
//               </span>
//               <div className="flex items-baseline gap-1.5 mt-1.5">
//                 <span className="text-2xl font-bold text-slate-800 leading-none">
//                   {stats.wonCount}
//                 </span>
//               </div>
//             </div>
//             <Check size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Average size */}
//           <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
//                 Avg Deal Size
//               </span>
//               <div className="flex items-baseline mt-1.5">
//                 <span className="text-2xl font-bold text-slate-800 leading-none">
//                   ₹{stats.avgDealSize}
//                 </span>
//               </div>
//             </div>
//             <Wrench size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Conversion rate */}
//           <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
//                 Conversion Rate
//               </span>
//               <div className="flex items-baseline gap-1.5 mt-1.5">
//                 <span className="text-2xl font-bold text-slate-800 leading-none">
//                   {stats.convRate}%
//                 </span>
//               </div>
//             </div>
//             <Clock size={15} className="text-gray-400 shrink-0" />
//           </div>
//         </div>

//         {/* SECTION 3 — VIEWS (Kanban vs List) */}
//         <div className="flex-1 bg-[#F5F7FA]">
//           {isLoading ? (
//             <div className="flex flex-col items-center justify-center py-20 text-gray-400 text-xs font-semibold">
//               <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#A32D2D] mb-4"></div>
//               Loading CRM Sales Pipeline...
//             </div>
//           ) : viewMode === "kanban" ? (
//             /* KANBAN BOARD VIEW */
//             <div
//               ref={kanbanContainerRef}
//               className="flex gap-5 px-6 py-4 overflow-x-auto  bg-[#F5F7FA] items-start min-w-full custom-sticky-scrollbar"
//             >
//               {STAGE_CONFIGS.filter(
//                 (stage) =>
//                   selectedStageFilter === "all" || stage.id === selectedStageFilter,
//               ).map((stage) => {
//                 const stageDeals = filteredCustomers.filter(
//                   (c) => c.currentStage === stage.id,
//                 );
//                 const columnTotalValLakhs =
//                   stageDeals.reduce((sum, c) => sum + getProjectValue(c), 0) / 100000;

//                 return (
//                   <div
//                     key={stage.id}
//                     onDragOver={(e) => {
//                       e.preventDefault();
//                       if (draggedOverStageId !== stage.id) {
//                         setDraggedOverStageId(stage.id);
//                       }
//                     }}
//                     onDragLeave={() => {
//                       setDraggedOverStageId(null);
//                     }}
//                     onDrop={(e) => {
//                       e.preventDefault();
//                       const custId =
//                         e.dataTransfer.getData("text/plain") || String(draggedDealId);
//                       const customer = customers.find((c) => c.id === custId);
//                       if (customer) {
//                         if (customer.currentStage === stage.id) {
//                           setDraggedDealId(null);
//                           setDraggedOverStageId(null);
//                           return;
//                         }
//                         const perm = checkClientPermission(
//                           currentUser,
//                           customer,
//                           // customer.currentStage,
//                           // stage.id,
//                         );
//                         if (!perm.allowed) {
//                           triggerToast(perm.reason || "Transition not allowed.", "error");
//                         } else {
//                           setPendingTransition({
//                             customer,
//                             fromStage: customer.currentStage,
//                             toStage: stage.id,
//                           });
//                           setTransitionNote("");
//                           setNotifyAssignedUser(false);
//                         }
//                       }
//                       setDraggedDealId(null);
//                       setDraggedOverStageId(null);
//                     }}
//                     className={`w-70.5 shrink-0 flex flex-col rounded-xl border transition-all duration-150 ${
//                       draggedOverStageId === stage.id
//                         ? "bg-[#F3F4F6] border-gray-300"
//                         : "bg-[#F8FAFC] border-gray-200/60"
//                     } p-3 shadow-none`}
//                   >
//                     {/* Column Header */}
//                     <div className="pt-1.5 pb-2.5 px-1.5 flex flex-col gap-1.5 shrink-0 bg-transparent">
//                       <div className="flex items-center justify-between gap-2 text-xs font-bold">
//                         <div className="flex items-center gap-1.5 min-w-0">
//                           <span
//                             className="text-[13px] font-semibold text-slate-800 truncate"
//                             title={stage.name}
//                           >
//                             {stage.name}
//                           </span>
//                           <span className="text-gray-400 text-[10px] font-semibold shrink-0 bg-gray-100 px-1.5 py-0.5 rounded">
//                             {stageDeals.length}
//                           </span>
//                         </div>
//                         <span className="text-slate-600 font-bold shrink-0 text-[11px]">
//                           ₹{columnTotalValLakhs.toFixed(1)}L
//                         </span>
//                       </div>
//                       {/* Thin progress indicator line below stage info */}
//                       <div
//                         style={{ backgroundColor: stage.color }}
//                         className="h-0.5 w-full rounded-full mt-1"
//                       ></div>
//                     </div>

//                     {/* Column Body */}
//                     <div className="flex flex-col gap-3.5 mt-2 bg-transparent">
//                       {stageDeals.length === 0 ? (
//                         <div className="border border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center bg-white/30 my-1">
//                           <span className="text-[11px] text-gray-400 font-medium leading-relaxed mb-2.5">
//                             No Deals
//                           </span>

//                           {canManagePipeline && (
//                             <button
//                               type="button"
//                               onClick={() => {
//                                 setAddStage(stage.id);
//                                 setIsAddDealOpen(true);
//                               }}
//                               className="px-2.5 py-1.5 border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700 text-[10px] font-bold rounded-md bg-white cursor-pointer transition-all shadow-xs"
//                             >
//                               Add Deal
//                             </button>
//                           )}
//                         </div>
//                       ) : (
//                         stageDeals.map((c) => {
//                           const project = c.projects?.[0];
//                           const sysSize = project ? `${project.systemKw} kW` : "—";
//                           const paymentStatus = getProjectPaymentStatus(c);
//                           const salespersonName = c.assignedUser?.name || "Unassigned";
//                           const engineerName =
//                             project?.assignedEngineer?.name || "Unassigned";
//                           const daysAge = getDaysSinceUpdate(c.updatedAt);

//                           let ageColorClass = "text-gray-400";
//                           if (daysAge > 14) ageColorClass = "text-red-500 font-bold";
//                           else if (daysAge > 7)
//                             ageColorClass = "text-amber-600 font-bold";

//                           return (
//                             <div
//                               key={c.id}
//                               onClick={() => {
//                                 setActiveDetailLead(c);
//                               }}
//                               // draggable={true}
//                               draggable={canManagePipeline}
//                               onDragStart={(e) => {
//                                 if (!canManagePipeline) {
//                                   e.preventDefault();
//                                   return;
//                                 }
//                                 setDraggedDealId(c.id);
//                                 e.dataTransfer.effectAllowed = "move";
//                                 e.dataTransfer.setData("text/plain", c.id);
//                               }}
//                               onDragEnd={() => {
//                                 setDraggedDealId(null);
//                                 setDraggedOverStageId(null);
//                               }}
//                               className={`bg-white border ${
//                                 draggedDealId === c.id
//                                   ? "border-gray-300 opacity-40"
//                                   : "border-gray-200 hover:border-gray-350 hover:-translate-y-0.5"
//                               } rounded-xl p-4 shadow-xs cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-sm relative group flex flex-col gap-3.5`}
//                             >
//                               {/* Row 1: Name + Actions Dropdown */}
//                               <div className="flex items-start justify-between gap-2.5">
//                                 <div className="flex flex-col min-w-0">
//                                   <h4 className="text-[14px] font-semibold text-slate-800 truncate tracking-tight leading-tight">
//                                     {c.name}
//                                   </h4>
//                                   <span className="text-[11px] text-gray-500 font-normal mt-0.5">
//                                     {c.phone}
//                                   </span>
//                                 </div>

//                                 <div className="relative shrink-0">
//                                   <button
//                                     type="button"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       setActiveCardActionsDrop(
//                                         activeCardActionsDrop === c.id ? null : c.id,
//                                       );
//                                     }}
//                                     className="w-6 h-6 hover:bg-gray-100 text-gray-400 hover:text-gray-650 rounded flex items-center justify-center cursor-pointer bg-white border-none"
//                                   >
//                                     <MoreHorizontal size={13} />
//                                   </button>

//                                   {activeCardActionsDrop === c.id && (
//                                     <div
//                                       onClick={(e) => e.stopPropagation()}
//                                       className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 animate-[zoomIn_0.12s_ease-out]"
//                                     >
//                                       <button
//                                         onClick={() => {
//                                           setActiveDetailLead(c);
//                                           setActiveCardActionsDrop(null);
//                                         }}
//                                         className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
//                                       >
//                                         Edit Details
//                                       </button>
//                                       <button
//                                         onClick={() => {
//                                           router.push(
//                                             `/leads?search=${encodeURIComponent(c.name)}`,
//                                           );
//                                           setActiveCardActionsDrop(null);
//                                         }}
//                                         className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
//                                       >
//                                         Open Customer
//                                       </button>
//                                       {project && (
//                                         <button
//                                           onClick={() => {
//                                             router.push(
//                                               `/projects?search=${encodeURIComponent(c.name)}`,
//                                             );
//                                             setActiveCardActionsDrop(null);
//                                           }}
//                                           className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
//                                         >
//                                           View Project
//                                         </button>
//                                       )}
//                                       <button
//                                         onClick={() => {
//                                           setActiveTimelineCustomer(c);
//                                           setActiveCardActionsDrop(null);
//                                         }}
//                                         className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer flex items-center gap-1.5"
//                                       >
//                                         <BookOpen size={11} className="text-gray-400" />
//                                         View Diary
//                                       </button>
//                                       <button
//                                         onClick={() => {
//                                           handleDeleteLead(c.id, c.name);
//                                           setActiveCardActionsDrop(null);
//                                         }}
//                                         className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-[11px] font-bold text-red-500 bg-white border-none cursor-pointer"
//                                       >
//                                         Delete Customer
//                                       </button>
//                                     </div>
//                                   )}
//                                 </div>
//                               </div>

//                               {/* Source badge */}
//                               {c.source && (
//                                 <div className="flex items-center gap-1.5">
//                                   {getSourceBadge(c.source)}
//                                 </div>
//                               )}

//                               {/* Information layout */}
//                               <div className="flex flex-col gap-1.5">
//                                 <div className="text-xs text-slate-700 font-bold">
//                                   {sysSize} Solar System
//                                 </div>
//                                 <div className="text-[11px] text-gray-500 flex flex-col gap-1 font-medium">
//                                   <div className="flex items-center gap-1 text-slate-600">
//                                     <MapPin size={11} className="text-gray-400" />
//                                     <span>{c.city?.name || "No City"}</span>
//                                   </div>
//                                   <div className="flex items-center gap-1">
//                                     <span className="text-gray-400">Sales:</span>
//                                     <span>{salespersonName}</span>
//                                   </div>
//                                   <div className="flex items-center gap-1">
//                                     <span className="text-gray-400">Engineer:</span>
//                                     <span>{engineerName}</span>
//                                   </div>
//                                 </div>
//                                 <div
//                                   className={`text-[10px] font-semibold ${ageColorClass} mt-0.5`}
//                                 >
//                                   Updated {daysAge} {daysAge === 1 ? "day" : "days"} ago
//                                 </div>
//                               </div>

//                               {/* Value + Status badge row */}
//                               <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-0.5">
//                                 <div className="text-sm font-bold text-slate-800 tracking-tight">
//                                   ₹{getProjectValue(c).toLocaleString("en-IN")}
//                                 </div>
//                                 <span
//                                   className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
//                                     paymentStatus,
//                                   )}`}
//                                 >
//                                   {paymentStatus}
//                                 </span>
//                               </div>
//                             </div>
//                           );
//                         })
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           ) : (
//             /* LIST TABLE VIEW */
//             <div className="px-6 py-4">
//               <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
//                 {selectedDealIds.size > 0 && (
//                   <div className="bg-[#A32D2D] px-4 py-3 flex items-center justify-between transition-all animate-[fadeIn_0.15s_ease-out]">
//                     <span className="text-xs font-bold text-white">
//                       {selectedDealIds.size} customer
//                       {selectedDealIds.size > 1 ? "s" : ""} selected
//                     </span>
//                     <div className="flex items-center gap-3">
//                       <button
//                         onClick={() => {
//                           if (confirm(`Delete ${selectedDealIds.size} customers?`)) {
//                             selectedDealIds.forEach((id) => {
//                               fetch(`/api/leads/${id}`, {
//                                 method: "DELETE",
//                               }).then(() => fetchPipelineData());
//                             });
//                             triggerToast("Selected customers deleted", "error");
//                             clearSelection();
//                           }
//                         }}
//                         className="bg-red-750 hover:bg-red-800 text-white text-[11px] font-bold px-3 py-1.5 rounded border-none cursor-pointer"
//                       >
//                         Delete Selected
//                       </button>
//                       <button
//                         onClick={clearSelection}
//                         className="text-white hover:text-white/80 font-bold text-xs bg-transparent border-none cursor-pointer py-1 px-3"
//                       >
//                         Clear
//                       </button>
//                     </div>
//                   </div>
//                 )}

//                 <table className="w-full text-left border-collapse table-fixed ">
//                   <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
//                     <tr className="bg-gray-50/75 backdrop-blur-[2px]">
//                       <th className="w-9 py-3 pl-4">
//                         <input
//                           type="checkbox"
//                           checked={
//                             filteredCustomers.length > 0 &&
//                             filteredCustomers.every((c) => selectedDealIds.has(c.id))
//                           }
//                           onChange={toggleAllRows}
//                           className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
//                         />
//                       </th>
//                       <th className="w-45 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Customer Name
//                       </th>
//                       <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         City
//                       </th>
//                       <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         System Size
//                       </th>
//                       <th className="w-37.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Current Stage
//                       </th>
//                       <th className="w-30 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Payment Status
//                       </th>
//                       <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Deal Value
//                       </th>
//                       <th className="w-27.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Sales Person
//                       </th>
//                       <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                         Age
//                       </th>
//                       <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-100 bg-white">
//                     {filteredCustomers.length === 0 ? (
//                       <tr>
//                         <td
//                           colSpan={10}
//                           className="py-10 text-center text-xs text-gray-400 font-medium bg-white"
//                         >
//                           No matching customers found in list view.
//                         </td>
//                       </tr>
//                     ) : (
//                       filteredCustomers.map((c) => {
//                         const isSelected = selectedDealIds.has(c.id);
//                         const project = c.projects?.[0];
//                         const sysSize = project ? `${project.systemKw} kW` : "—";
//                         const stageConf = STAGE_CONFIGS.find(
//                           (s) => s.id === c.currentStage,
//                         ) || { name: c.currentStage, color: "#6B7280" };
//                         const paymentStatus = getProjectPaymentStatus(c);
//                         const daysAge = getDaysSinceUpdate(c.updatedAt);

//                         let ageClass = "text-gray-655";
//                         if (daysAge > 14) ageClass = "text-red-600 font-bold";
//                         else if (daysAge > 7) ageClass = "text-amber-600 font-bold";

//                         return (
//                           <tr
//                             key={c.id}
//                             onClick={() => setActiveDetailLead(c)}
//                             className={`hover:bg-gray-55/80 transition-colors duration-150 cursor-pointer ${
//                               isSelected ? "bg-red-50/10 hover:bg-red-50/20" : ""
//                             }`}
//                           >
//                             <td
//                               className="py-2.5 pl-4"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 toggleRowSelect(c.id);
//                               }}
//                             >
//                               <input
//                                 type="checkbox"
//                                 checked={isSelected}
//                                 onChange={() => {}}
//                                 className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
//                               />
//                             </td>
//                             <td className="py-2.5 px-3 truncate font-semibold text-gray-800 text-xs">
//                               {c.name}
//                             </td>
//                             <td className="py-2.5 px-3 truncate text-xs text-gray-500 font-medium">
//                               {c.city?.name || "—"}
//                             </td>
//                             <td className="py-2.5 px-3 text-xs text-gray-800 font-bold">
//                               {sysSize}
//                             </td>
//                             <td className="py-2.5 px-3 text-xs font-semibold">
//                               <span
//                                 style={{ borderLeftColor: stageConf.color }}
//                                 className="border-l-2 pl-2 text-slate-800"
//                               >
//                                 {stageConf.name}
//                               </span>
//                             </td>
//                             <td className="py-2.5 px-3 text-xs">
//                               <span
//                                 className={`px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
//                                   paymentStatus,
//                                 )}`}
//                               >
//                                 {paymentStatus}
//                               </span>
//                             </td>
//                             <td className="py-2.5 px-3 text-xs font-bold text-gray-850">
//                               ₹{getProjectValue(c).toLocaleString("en-IN")}
//                             </td>
//                             <td className="py-2.5 px-3 truncate text-xs text-gray-500 font-medium">
//                               {c.assignedUser?.name || "Unassigned"}
//                             </td>
//                             <td
//                               className={`py-2.5 px-3 text-xs font-semibold ${ageClass}`}
//                             >
//                               {daysAge} d
//                             </td>
//                             <td
//                               className="py-2.5 px-3 text-center text-xs"
//                               onClick={(e) => e.stopPropagation()}
//                             >
//                               <div className="flex items-center justify-center gap-1">
//                                 <button
//                                   onClick={() => setActiveDetailLead(c)}
//                                   className="px-2.5 py-1 text-[10px] font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded cursor-pointer transition-all"
//                                 >
//                                   View
//                                 </button>
//                                 <button
//                                   onClick={() => setActiveTimelineCustomer(c)}
//                                   className="px-2 py-1 text-[10px] font-bold text-slate-650 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded cursor-pointer transition-all flex items-center gap-1"
//                                 >
//                                   <BookOpen size={10} />
//                                   Diary
//                                 </button>
//                                 <button
//                                   onClick={() => handleDeleteLead(c.id, c.name)}
//                                   className="px-2 py-1 text-[10px] font-bold text-red-500 bg-red-50 hover:bg-red-100 border border-red-205 rounded cursor-pointer transition-all"
//                                 >
//                                   Delete
//                                 </button>
//                               </div>
//                             </td>
//                           </tr>
//                         );
//                       })
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* MOBILE LAYOUT */}
//       <div className="flex md:hidden flex-col flex-1 bg-[#F5F7FA] pb-24">
//         {/* Title, Search, and Filters top bar */}
//         <div className="bg-white px-4 py-3.5 border-b border-gray-250/60 shrink-0 flex flex-col gap-3">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-2 border-l-3 border-[#A32D2D] pl-2">
//               <div>
//                 <h2 className="text-base font-bold text-gray-900 m-0">Pipeline</h2>
//                 <p className="text-[10px] text-gray-400 m-0 font-medium">
//                   Track lifecycle stages
//                 </p>
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center gap-2.5">
//             {/* Search Input */}
//             <div className="relative flex-1">
//               <Search
//                 size={13}
//                 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//               />
//               <input
//                 type="text"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 placeholder="Search deals, locations, agents…"
//                 className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl pl-8.5 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-450 focus:border-[#1d6fa4] focus:bg-white transition-all font-medium"
//               />
//               {searchQuery && (
//                 <button
//                   onClick={() => setSearchQuery("")}
//                   className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5"
//                 >
//                   <X size={13} />
//                 </button>
//               )}
//             </div>

//             {/* Filters Button */}
//             <button
//               onClick={() => setIsMobileFiltersOpen(true)}
//               className={`h-10 w-10 border rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
//                 selectedAgentFilter !== "all" ||
//                 selectedDateFilter !== "all" ||
//                 sortBy !== "newest"
//                   ? "bg-blue-50 border-blue-200 text-[#1d6fa4]"
//                   : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500"
//               }`}
//             >
//               <Filter size={15} />
//             </button>
//           </div>
//         </div>

//         {/* Horizontally Scrollable KPI Carousel */}
//         <div className="flex overflow-x-auto gap-3.5 px-4 py-3 bg-[#F5F7FA] scrollbar-none snap-x snap-mandatory shrink-0">
//           {/* Card 1: Total Deals */}
//           <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
//                 Total Lifecycle Leads
//               </span>
//               <span className="text-xl font-bold text-slate-800 mt-1">
//                 {stats.totalCount}
//               </span>
//             </div>
//             <LayoutGrid size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Card 2: Pipeline Value */}
//           <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
//                 Pipeline Value
//               </span>
//               <span className="text-xl font-bold text-slate-800 mt-1">
//                 ₹{stats.totalVal}L
//               </span>
//             </div>
//             <ArrowUpDown size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Card 3: Completed / Maintenance */}
//           <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
//                 Completed / Maintenance
//               </span>
//               <span className="text-xl font-bold text-slate-800 mt-1">
//                 {stats.wonCount}
//               </span>
//             </div>
//             <Check size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Card 4: Avg Deal Size */}
//           <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
//                 Avg Deal Size
//               </span>
//               <span className="text-xl font-bold text-slate-800 mt-1">
//                 ₹{stats.avgDealSize}
//               </span>
//             </div>
//             <Wrench size={15} className="text-gray-400 shrink-0" />
//           </div>

//           {/* Card 5: Conversion Rate */}
//           <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
//             <div className="flex flex-col min-w-0">
//               <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
//                 Conversion Rate
//               </span>
//               <span className="text-xl font-bold text-slate-800 mt-1">
//                 {stats.convRate}%
//               </span>
//             </div>
//             <Clock size={15} className="text-gray-400 shrink-0" />
//           </div>
//         </div>

//         {/* Horizontally Scrollable Stage Chips */}
//         <div className="flex overflow-x-auto gap-2 px-4 py-2 bg-white border-b border-gray-250/60 scrollbar-none sticky top-0 z-30 shrink-0">
//           {STAGE_CONFIGS.map((s) => {
//             const isActive = mobileSelectedStage === s.id;
//             const count = customers.filter((c) => c.currentStage === s.id).length;
//             return (
//               <button
//                 key={s.id}
//                 onClick={() => setMobileSelectedStage(s.id)}
//                 className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
//                   isActive
//                     ? "bg-[#A32D2D] text-white border-[#A32D2D] shadow-xs"
//                     : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
//                 }`}
//               >
//                 <span>{s.name}</span>
//                 <span
//                   className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
//                     isActive ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"
//                   }`}
//                 >
//                   {count}
//                 </span>
//               </button>
//             );
//           })}
//         </div>

//         {/* Mobile customer list cards */}
//         <div className="flex flex-col gap-3.5 p-4 flex-1 overflow-y-auto">
//           {mobileDeals.length === 0 ? (
//             <div className="text-center py-12 text-gray-400 text-xs font-bold bg-white rounded-xl border border-gray-200 shadow-xs">
//               No deals in this stage
//             </div>
//           ) : (
//             mobileDeals.map((c) => {
//               const project = c.projects?.[0];
//               const sysSize = project ? `${project.systemKw} kW` : "—";
//               const paymentStatus = getProjectPaymentStatus(c);
//               const salespersonName = c.assignedUser?.name || "Unassigned";
//               const daysAge = getDaysSinceUpdate(c.updatedAt);

//               let ageColorClass = "text-gray-400";
//               if (daysAge > 14) ageColorClass = "text-red-500 font-bold";
//               else if (daysAge > 7) ageColorClass = "text-amber-600 font-bold";

//               return (
//                 <div
//                   key={c.id}
//                   onClick={() => setActiveDetailLead(c)}
//                   className="bg-white rounded-xl p-4 shadow-xs border border-gray-200 active:scale-[0.99] active:bg-gray-50/50 transition-all flex flex-col gap-3"
//                 >
//                   <div className="flex items-start justify-between gap-2.5">
//                     <h4 className="text-[14px] font-bold text-slate-800 leading-tight truncate flex-1">
//                       {c.name}
//                     </h4>
//                     <span className="text-xs font-bold text-slate-800 shrink-0">
//                       ₹{getProjectValue(c).toLocaleString("en-IN")}
//                     </span>
//                   </div>

//                   <div className="grid grid-cols-2 gap-y-2 text-[11px] text-gray-500 font-medium">
//                     <div className="flex items-center gap-1">
//                       <MapPin size={11} className="text-gray-400" />
//                       <span>{c.city?.name || "No City"}</span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <span className="text-gray-400">Size:</span>
//                       <span>{sysSize}</span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <span className="text-gray-400">Sales:</span>
//                       <span>{salespersonName}</span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <span className="text-gray-400">Updated:</span>
//                       <span className={ageColorClass}>{daysAge}d ago</span>
//                     </div>
//                   </div>

//                   <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 mt-0.5">
//                     <span
//                       className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
//                         paymentStatus,
//                       )}`}
//                     >
//                       {paymentStatus}
//                     </span>
//                     <span className="text-[10px] text-gray-400 font-semibold">
//                       Taps to view details
//                     </span>
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>
//       </div>

//       {/* MOBILE ADD DEAL FAB */}
//       <button
//         type="button"
//         onClick={() => {
//           setAddStage(mobileSelectedStage);
//           setIsAddDealOpen(true);
//         }}
//         className="flex md:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-full items-center justify-center shadow-lg active:scale-95 transition-all border-none cursor-pointer"
//       >
//         <Plus size={26} />
//       </button>

//       {/* MOBILE FILTERS BOTTOM SHEET */}
//       {isMobileFiltersOpen && (
//         <div className="flex md:hidden fixed inset-0 z-9990 flex-col justify-end bg-black/40 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
//           <div
//             className="absolute inset-0"
//             onClick={() => setIsMobileFiltersOpen(false)}
//           ></div>

//           <div className="relative w-full bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto flex flex-col z-9995 animate-[slideUp_0.25s_ease-out] pb-6">
//             <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto my-3 shrink-0"></div>

//             <div className="px-5 py-2 flex items-center justify-between border-b border-gray-100 shrink-0">
//               <h3 className="text-sm font-bold text-slate-800 m-0">
//                 Filter & Sort Deals
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsMobileFiltersOpen(false)}
//                 className="text-gray-400 hover:text-gray-650 bg-gray-50 border-none cursor-pointer p-1.5 rounded-full"
//               >
//                 <X size={15} />
//               </button>
//             </div>

//             <div className="p-5 flex flex-col gap-4 overflow-y-auto">
//               {/* Agent Filter */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                   Assigned Agent
//                 </label>
//                 <select
//                   value={selectedAgentFilter}
//                   onChange={(e) => setSelectedAgentFilter(e.target.value)}
//                   className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
//                 >
//                   <option value="all">All Agents</option>
//                   {getSalespeopleList().map((u) => (
//                     <option key={u.id} value={u.id}>
//                       {u.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Date Filter */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                   Follow-up Date
//                 </label>
//                 <select
//                   value={selectedDateFilter}
//                   onChange={(e) => setSelectedDateFilter(e.target.value)}
//                   className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
//                 >
//                   <option value="all">All Dates</option>
//                   <option value="this-week">This Week</option>
//                   <option value="this-month">This Month</option>
//                 </select>
//               </div>

//               {/* Sort By */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                   Sort Order
//                 </label>
//                 <select
//                   value={sortBy}
//                   onChange={(e) => setSortBy(e.target.value as any)}
//                   className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
//                 >
//                   <option value="newest">Newest first</option>
//                   <option value="oldest">Oldest first</option>
//                   <option value="value">Highest Value</option>
//                   <option value="days">Days in Stage</option>
//                 </select>
//               </div>
//             </div>

//             <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-3 shrink-0 bg-white">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setSelectedAgentFilter("all");
//                   setSelectedDateFilter("all");
//                   setSortBy("newest");
//                 }}
//                 className="flex-1 py-3 border border-gray-205 hover:bg-gray-50 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer"
//               >
//                 Reset Filters
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setIsMobileFiltersOpen(false)}
//                 className="flex-1 py-3 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs"
//               >
//                 Apply Filters
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* MOBILE LEAD PROFILE DETAILS BOTTOM SHEET */}
//       {activeDetailLead && (
//         <div className="flex md:hidden fixed inset-0 z-9990 flex-col justify-end bg-black/40 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
//           <div
//             className="absolute inset-0"
//             onClick={() => setActiveDetailLead(null)}
//           ></div>

//           <div className="relative w-full bg-white rounded-t-2xl shadow-2xl max-h-[85vh] overflow-y-auto flex flex-col z-9995 animate-[slideUp_0.25s_ease-out] pb-6">
//             <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto my-3 shrink-0"></div>

//             <div className="px-5 py-2 flex items-center justify-between border-b border-gray-100 shrink-0 bg-white">
//               <div>
//                 <span className="text-[9px] font-bold tracking-wider uppercase text-gray-400 block">
//                   Project Details
//                 </span>
//                 <h3 className="text-sm font-bold text-slate-800 m-0 mt-0.5">
//                   {activeDetailLead.name}
//                 </h3>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setActiveDetailLead(null)}
//                 className="text-gray-400 hover:text-gray-650 bg-gray-50 border-none cursor-pointer p-1.5 rounded-full"
//               >
//                 <X size={15} />
//               </button>
//             </div>

//             <div className="p-5 flex flex-col gap-5 overflow-y-auto">
//               {/* Customer fields */}
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex flex-col">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     Phone
//                   </span>
//                   <span className="text-xs text-gray-700 mt-1 font-semibold">
//                     {activeDetailLead.phone}
//                   </span>
//                 </div>
//                 <div className="flex flex-col">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     City
//                   </span>
//                   <span className="text-xs text-gray-700 mt-1 font-semibold">
//                     {activeDetailLead.city?.name || "N/A"}
//                   </span>
//                 </div>
//                 <div className="flex flex-col">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     Acquisition Source
//                   </span>
//                   <span className="text-xs text-gray-700 mt-1 font-semibold capitalize">
//                     {activeDetailLead.source?.toLowerCase().replace("_", " ")}
//                   </span>
//                 </div>
//                 <div className="flex flex-col">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     Project Value
//                   </span>
//                   <span className="text-xs text-slate-850 mt-1 font-bold">
//                     ₹{getProjectValue(activeDetailLead).toLocaleString("en-IN")}
//                   </span>
//                 </div>
//               </div>

//               <div className="border-t border-gray-100 pt-4 flex flex-col gap-4">
//                 {/* Assigned Staff (Salesperson) */}
//                 <div className="flex flex-col gap-1.5">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     Assigned Salesperson
//                   </span>
//                   <select
//                     value={activeDetailLead.assignedUserId || ""}
//                     onChange={(e) =>
//                       handleUpdateSalesperson(activeDetailLead.id, e.target.value)
//                     }
//                     className="px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50 outline-none text-xs text-gray-800 font-medium"
//                   >
//                     <option value="">Unassigned</option>
//                     {getSalespeopleList().map((u) => (
//                       <option key={u.id} value={u.id}>
//                         {u.name} ({u.role})
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Current Pipeline Stage */}
//                 <div className="flex flex-col gap-1.5">
//                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
//                     Current Pipeline Stage
//                   </span>
//                   <select
//                     value={activeDetailLead.currentStage}
//                     onChange={(e) => {
//                       const toStage = e.target.value;
//                       if (toStage === activeDetailLead.currentStage) return;
//                       const perm = checkClientPermission(
//                         currentUser,
//                         activeDetailLead,
//                         // activeDetailLead.currentStage,
//                         // toStage,
//                       );
//                       if (!perm.allowed) {
//                         triggerToast(perm.reason || "Transition not allowed.", "error");
//                       } else {
//                         setPendingTransition({
//                           customer: activeDetailLead,
//                           fromStage: activeDetailLead.currentStage,
//                           toStage: toStage,
//                         });
//                         setTransitionNote("");
//                         setNotifyAssignedUser(false);
//                       }
//                     }}
//                     className="px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50 outline-none text-xs text-gray-800 font-medium cursor-pointer"
//                   >
//                     {STAGE_CONFIGS.map((stg) => {
//                       const perm = checkClientPermission(
//                         currentUser,
//                         activeDetailLead,
//                         // activeDetailLead.currentStage,
//                         // stg.id,
//                       );
//                       return (
//                         <option key={stg.id} value={stg.id} disabled={!perm.allowed}>
//                           {stg.name} {!perm.allowed ? `(${perm.reason})` : ""}
//                         </option>
//                       );
//                     })}
//                   </select>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* TRANSITION CONFIRMATION MODAL */}
//       {pendingTransition && (
//         <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
//           <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]">
//             <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
//               <h3 className="text-sm font-bold text-slate-800 m-0">
//                 Confirm Stage Transition
//               </h3>
//               <button
//                 onClick={() => {
//                   setPendingTransition(null);
//                   setTransitionNote("");
//                 }}
//                 className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="p-5 flex flex-col gap-4">
//               <div className="text-xs text-gray-500">
//                 You are moving{" "}
//                 <span className="font-bold text-slate-800">
//                   {pendingTransition.customer.name}
//                 </span>
//                 :
//               </div>

//               <div className="flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 border border-gray-200 rounded-lg">
//                 <span className="text-xs font-bold text-gray-600">
//                   {STAGE_CONFIGS.find((s) => s.id === pendingTransition.fromStage)
//                     ?.name || pendingTransition.fromStage}
//                 </span>
//                 <span className="text-gray-450 font-bold">→</span>
//                 <span className="text-xs font-bold text-emerald-700">
//                   {STAGE_CONFIGS.find((s) => s.id === pendingTransition.toStage)?.name ||
//                     pendingTransition.toStage}
//                 </span>
//               </div>

//               <div className="flex flex-col gap-1.5 mt-1">
//                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                   Transition Comment (Note) <span className="text-red-500">*</span>
//                 </label>
//                 <textarea
//                   value={transitionNote}
//                   onChange={(e) => setTransitionNote(e.target.value)}
//                   rows={3}
//                   placeholder="Explain why you are moving this customer (minimum 10 characters)..."
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-all placeholder-gray-400 font-medium"
//                 />
//                 <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
//                   <span>Note required</span>
//                   <span
//                     className={
//                       transitionNote.trim().length >= 10
//                         ? "text-emerald-600"
//                         : "text-amber-600"
//                     }
//                   >
//                     {transitionNote.trim().length} / 10 characters
//                   </span>
//                 </div>
//               </div>

//               <label className="flex items-center gap-2 mt-1 cursor-pointer ">
//                 <input
//                   type="checkbox"
//                   checked={notifyAssignedUser}
//                   onChange={(e) => setNotifyAssignedUser(e.target.checked)}
//                   className="rounded border-gray-300 text-[#A32D2D] focus:ring-[#A32D2D] w-4 h-4 cursor-pointer"
//                 />
//                 <span className="text-xs text-gray-600 font-medium">
//                   Notify assigned salesperson about this move
//                 </span>
//               </label>
//             </div>

//             <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2.5">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setPendingTransition(null);
//                   setTransitionNote("");
//                 }}
//                 className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer transition-all"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 disabled={transitionNote.trim().length < 10 || isSubmittingTransition}
//                 onClick={handleConfirmTransition}
//                 className="px-4 py-2 bg-[#A32D2D] hover:bg-[#852525] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs transition-all flex items-center gap-1.5"
//               >
//                 {isSubmittingTransition ? "Moving..." : "Confirm Move"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* DRAWER — DIARY / TIMELINE SIDE DRAWER */}
//       {activeTimelineCustomer && (
//         <div className="hidden md:flex fixed inset-0 z-9990 justify-end">
//           <div
//             className="absolute inset-0 bg-black/25 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
//             onClick={() => setActiveTimelineCustomer(null)}
//           ></div>

//           <div className="relative w-full max-w-md h-full bg-white border-l border-gray-250 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
//             <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
//               <div>
//                 <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400 block">
//                   Project Diary & Log
//                 </span>
//                 <h3 className="text-sm font-bold text-slate-800 m-0 mt-0.5">
//                   Timeline: {activeTimelineCustomer.name}
//                 </h3>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setActiveTimelineCustomer(null)}
//                 className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1.5 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-all"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 scrollbar-none">
//               {!activeTimelineCustomer.pipelineHistory ||
//               activeTimelineCustomer.pipelineHistory.length === 0 ? (
//                 <div className="text-center py-10 text-xs text-gray-400 font-medium">
//                   No timeline logs recorded for this customer.
//                 </div>
//               ) : (
//                 <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 flex flex-col gap-6.5 py-2">
//                   {activeTimelineCustomer.pipelineHistory.map((item: any) => {
//                     const fromStageConf = STAGE_CONFIGS.find(
//                       (s) => s.id === item.fromStage,
//                     );
//                     const toStageConf = STAGE_CONFIGS.find((s) => s.id === item.toStage);

//                     return (
//                       <div key={item.id} className="relative">
//                         {/* Timeline Bullet node */}
//                         <div
//                           style={{
//                             backgroundColor: toStageConf?.color || "#A32D2D",
//                           }}
//                           className="absolute left-[-26.5px] top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-xs"
//                         ></div>

//                         <div className="flex flex-col gap-1.5">
//                           <div className="flex items-center gap-1.5 flex-wrap">
//                             {item.fromStage ? (
//                               <>
//                                 <span className="text-xs font-bold text-gray-600 bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded">
//                                   {fromStageConf?.name || item.fromStage}
//                                 </span>
//                                 <span className="text-gray-400 font-semibold">→</span>
//                               </>
//                             ) : null}
//                             <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-150 px-1.5 py-0.5 rounded">
//                               {toStageConf?.name || item.toStage}
//                             </span>
//                           </div>

//                           <div className="text-[10px] text-gray-400 font-bold flex items-center gap-1.5">
//                             <span>Changed by {item.changedBy?.name || "System"}</span>
//                             <span className="bg-gray-100 text-gray-500 px-1 py-0.2 rounded uppercase font-bold text-[8.5px]">
//                               {item.changedBy?.role || "USER"}
//                             </span>
//                             <span>•</span>
//                             <span>
//                               {new Date(item.changedAt).toLocaleString("en-IN")}
//                             </span>
//                           </div>

//                           {item.note && (
//                             <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-650 italic mt-1 wrap-break-words font-medium">
//                               &quot;{item.note}&quot;
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>

//             <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-end bg-white shrink-0">
//               <button
//                 type="button"
//                 onClick={() => setActiveTimelineCustomer(null)}
//                 className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs hover:shadow-sm transition-all"
//               >
//                 Close Diary
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* DRAWER — LEAD PROFILE SIDE DRAWER */}
//       {activeDetailLead && (
//         <div className="hidden md:flex fixed inset-0 z-9990 justify-end">
//           {/* Drawer backdrop overlay */}
//           <div
//             className="absolute inset-0 bg-black/25 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
//             onClick={() => setActiveDetailLead(null)}
//           ></div>

//           {/* Drawer Panel */}
//           <div className="relative w-full max-w-md h-full bg-white border-l border-gray-250 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
//             {/* Drawer Header */}
//             <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
//               <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
//                 Customer Details Panel
//               </span>
//               <button
//                 type="button"
//                 onClick={() => setActiveDetailLead(null)}
//                 className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1.5 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-all"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             {/* Drawer Content Area */}
//             <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-none">
//               {/* Profile Card Summary */}
//               <div className="flex items-center gap-3.5 pb-5 border-b border-gray-200">
//                 <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border border-gray-200 bg-[#E0F2FE] text-[#0369A1]">
//                   {getInitials(activeDetailLead.name)}
//                 </div>
//                 <div className="flex flex-col min-w-0">
//                   <h3 className="text-sm font-semibold text-gray-800 m-0 truncate tracking-tight">
//                     {activeDetailLead.name}
//                   </h3>
//                   <span className="text-xs text-gray-400 mt-0.5 font-normal">
//                     {activeDetailLead.phone}
//                   </span>
//                 </div>
//               </div>

//               {/* Status Update Select */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
//                   Update Pipeline Stage
//                 </label>
//                 <select
//                   value={activeDetailLead.currentStage}
//                   onChange={(e) => {
//                     const toStage = e.target.value;
//                     if (toStage === activeDetailLead.currentStage) return;
//                     const perm = checkClientPermission(
//                       currentUser,
//                       activeDetailLead,
//                       // activeDetailLead.currentStage,
//                       // toStage,
//                     );
//                     if (!perm.allowed) {
//                       triggerToast(perm.reason || "Transition not allowed.", "error");
//                     } else {
//                       setPendingTransition({
//                         customer: activeDetailLead,
//                         fromStage: activeDetailLead.currentStage,
//                         toStage: toStage,
//                       });
//                       setTransitionNote("");
//                       setNotifyAssignedUser(false);
//                     }
//                   }}
//                   className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
//                 >
//                   {STAGE_CONFIGS.map((stg) => {
//                     const perm = checkClientPermission(
//                       currentUser,
//                       activeDetailLead,
//                       // activeDetailLead.currentStage,
//                       // stg.id,
//                     );
//                     return (
//                       <option key={stg.id} value={stg.id} disabled={!perm.allowed}>
//                         {stg.name} {!perm.allowed ? `(${perm.reason})` : ""}
//                       </option>
//                     );
//                   })}
//                 </select>
//               </div>

//               {/* Quick Details Fields list */}
//               <div className="flex flex-col gap-4">
//                 <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
//                   Assignments & Details
//                 </h4>

//                 {/* Field Location/City */}
//                 <div className="flex items-start gap-3.5 text-xs">
//                   <MapPin size={15} className="text-gray-400 shrink-0 mt-2" />
//                   <div className="flex flex-col flex-1">
//                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                       Assigned City
//                     </span>
//                     <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
//                       {activeDetailLead.city?.name || "No City Assigned"}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Field System Size */}
//                 <div className="flex items-start gap-3.5 text-xs">
//                   <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
//                     kW
//                   </div>
//                   <div className="flex flex-col flex-1">
//                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                       System Size
//                     </span>
//                     <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
//                       {activeDetailLead.projects?.[0]
//                         ? `${activeDetailLead.projects[0].systemKw} kW`
//                         : "N/A"}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Project Value */}
//                 <div className="flex items-start gap-3.5 text-xs">
//                   <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
//                     ₹
//                   </div>
//                   <div className="flex flex-col flex-1">
//                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                       Project Value
//                     </span>
//                     <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
//                       ₹{getProjectValue(activeDetailLead).toLocaleString("en-IN")}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Field Assigned Salesperson */}
//                 <div className="flex items-start gap-3.5 text-xs">
//                   <User size={15} className="text-gray-400 shrink-0 mt-2" />
//                   <div className="flex flex-col flex-1">
//                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                       Assigned Agent (Sales)
//                     </span>
//                     <select
//                       value={activeDetailLead.assignedUserId || ""}
//                       onChange={(e) =>
//                         handleUpdateSalesperson(activeDetailLead.id, e.target.value)
//                       }
//                       className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
//                     >
//                       <option value="">Unassigned</option>
//                       {getSalespeopleList().map((u) => (
//                         <option key={u.id} value={u.id}>
//                           {u.name} ({u.role})
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>

//                 {/* Field Assigned Site Engineer (only visible if project exists) */}
//                 {activeDetailLead.projects?.[0] && (
//                   <div className="flex items-start gap-3.5 text-xs">
//                     <Wrench size={15} className="text-gray-400 shrink-0 mt-2" />
//                     <div className="flex flex-col flex-1">
//                       <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                         Site Engineer
//                       </span>
//                       <select
//                         value={activeDetailLead.projects[0].assignedEngineerId || ""}
//                         onChange={(e) =>
//                           handleUpdateEngineer(
//                             activeDetailLead.projects[0].id,
//                             e.target.value,
//                           )
//                         }
//                         className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
//                       >
//                         <option value="">Unassigned</option>
//                         {engineers.map((e) => (
//                           <option key={e.id} value={e.id}>
//                             {e.name}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>
//                 )}

//                 {/* Field Acquisition Source */}
//                 <div className="flex items-start gap-3.5 text-xs">
//                   <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
//                     src
//                   </div>
//                   <div className="flex flex-col flex-1">
//                     <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
//                       Acquisition Source
//                     </span>
//                     <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium  capitalize">
//                       {activeDetailLead.source?.toLowerCase().replace("_", " ")}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Drawer Actions Footer */}
//             <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between bg-white shrink-0">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setActiveTimelineCustomer(activeDetailLead);
//                 }}
//                 className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white shadow-xs"
//               >
//                 <BookOpen size={13} />
//                 View Diary
//               </button>

//               <div className="flex gap-2">
//                 {canManagePipeline && (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       handleDeleteLead(activeDetailLead.id, activeDetailLead.name)
//                     }
//                     className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white shadow-xs"
//                   >
//                     <Trash2 size={13} />
//                     Delete
//                   </button>
//                 )}
//                 <button
//                   type="button"
//                   onClick={() => setActiveDetailLead(null)}
//                   className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs hover:shadow-sm transition-all"
//                 >
//                   Done
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ADD LEAD MODAL */}
//       {isAddDealOpen && (
//         <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
//           <form
//             onSubmit={handleAddDealSubmit}
//             className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]"
//           >
//             <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
//               <h3 className="text-sm font-bold text-slate-800 m-0">Add Customer Deal</h3>
//               <button
//                 type="button"
//                 onClick={() => setIsAddDealOpen(false)}
//                 className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     Client Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     required
//                     value={addName}
//                     onChange={(e) => setAddName(e.target.value)}
//                     placeholder="Enter client full name..."
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
//                   />
//                 </div>

//                 <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     Phone Number <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     required
//                     value={addPhone}
//                     onChange={(e) => setAddPhone(e.target.value)}
//                     placeholder="e.g. 9876543210"
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
//                   />
//                 </div>
//               </div>

//               <div className="flex flex-col gap-1">
//                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                   Email Address
//                 </label>
//                 <input
//                   type="email"
//                   value={addEmail}
//                   onChange={(e) => setAddEmail(e.target.value)}
//                   placeholder="e.g. client@gmail.com"
//                   className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     City <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={addCityId}
//                     onChange={(e) => setAddCityId(e.target.value)}
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
//                   >
//                     {cities.map((city) => (
//                       <option key={city.id} value={city.id}>
//                         {city.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     Assigned Agent (Sales) <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={addAssignedUserId}
//                     onChange={(e) => setAddAssignedUserId(e.target.value)}
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
//                   >
//                     {getSalespeopleList().map((u) => (
//                       <option key={u.id} value={u.id}>
//                         {u.name} ({u.role})
//                       </option>
//                     ))}
//                   </select>
//                 </div> */}

//                 <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     Acquisition Source <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={addSource}
//                     onChange={(e) => setAddSource(e.target.value)}
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
//                   >
//                     {LEAD_SOURCES.map((s) => (
//                       <option key={s.value} value={s.value}>
//                         {s.label}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex flex-col gap-1">
//                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                     Pipeline Stage <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={addStage}
//                     onChange={(e) => setAddStage(e.target.value)}
//                     className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
//                   >
//                     {STAGE_CONFIGS.map((s) => (
//                       <option key={s.id} value={s.id}>
//                         {s.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </div>
//             </div>

//             <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2.5">
//               <button
//                 type="button"
//                 onClick={() => setIsAddDealOpen(false)}
//                 className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer transition-all"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={isSubmitting}
//                 className="px-4 py-2 bg-[#A32D2D] hover:bg-[#852525] disabled:bg-gray-250 text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs transition-all"
//               >
//                 {isSubmitting ? "Adding..." : "Add Deal"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* STICKY HORIZONTAL SCROLLBAR */}
//       {viewMode === "kanban" && (
//         <div
//           ref={dummyScrollbarRef}
//           className="fixed bottom-0 z-40 bg-white/95 backdrop-blur-[2px] border-t border-gray-200 overflow-x-auto  custom-sticky-scrollbar"
//           style={{
//             display: "none",
//             height: "10px",
//           }}
//         >
//           <div ref={dummySpacerRef} style={{ height: "1px" }}></div>
//         </div>
//       )}

//       {/* TOAST SYSTEM CONTAINER */}
//       <div className="fixed bottom-5 right-5 z-9999 flex flex-col gap-2.5 pointer-events-none">
//         {toasts.map((t) => {
//           let bg = "bg-white border-emerald-200 text-emerald-800";
//           if (t.type === "error") bg = "bg-red-50 border-red-200 text-red-800";
//           else if (t.type === "warning")
//             bg = "bg-amber-50 border-amber-200 text-amber-800";

//           return (
//             <div
//               key={t.id}
//               className={`px-4 py-3 border rounded-lg shadow-lg flex items-center gap-2 text-xs font-semibold pointer-events-auto animate-[fadeIn_0.15s_ease-out] ${bg}`}
//             >
//               <span>{t.message}</span>
//             </div>
//           );
//         })}
//       </div>

//       <style>{`
//         .custom-sticky-scrollbar::-webkit-scrollbar {
//           height: 8px;
//         }
//         .custom-sticky-scrollbar::-webkit-scrollbar-track {
//           background: #f8fafc;
//           border-radius: 4px;
//         }
//         .custom-sticky-scrollbar::-webkit-scrollbar-thumb {
//           background: #cbd5e1;
//           border-radius: 4px;
//           border: 1px solid #f8fafc;
//           transition: background 0.15s ease;
//         }
//         .custom-sticky-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: #94a3b8;
//         }
//         .custom-sticky-scrollbar {
//           scrollbar-width: thin;
//           scrollbar-color: #cbd5e1 #f8fafc;
//         }
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
//         @keyframes slideUp {
//           from { transform: translateY(100%); }
//           to { transform: translateY(0); }
//         }
//         @keyframes slideLeft {
//           from { transform: translateX(100%); }
//           to { transform: translateX(0); }
//         }
//         @keyframes zoomIn {
//           from { transform: scale(0.95); opacity: 0; }
//           to { transform: scale(1); opacity: 1; }
//         }
//       `}</style>
//     </div>
//   );
// }

/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowUpDown,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  MoreHorizontal,
  // MessageCircle,
  // Phone,
  Clock,
  User,
  MapPin,
  Check,
  Wrench,
  X,
  Calendar,
  BookOpen,
  Filter,
} from "lucide-react";

interface Toast {
  id: number;
  message: string;
  type: "success" | "warning" | "error";
}

type ReconciliationRow = {
  issueItemId: string;
  inventoryId: string;
  materialId: string;
  materialName: string;
  categoryName: string;
  brandName: string;
  unit: string;
  issuedQty: string;
  usedQty: string;
  returnedQty: string;
  currentStock: string;
};

const STAGES_ORDER = [
  "LEAD_REGISTRATION",
  "QUALIFIED",
  "SITE_VISIT_SCHEDULED",
  "SITE_VISIT_COMPLETED",
  "QUOTATION_DRAFTED",
  "QUOTATION_APPROVED",
  "INVOICE_GENERATED",
  "PAYMENT_RECEIVED",
  "INSTALLATION_IN_PROGRESS",
  "INSTALLATION_COMPLETED",
  "RECONCILIATION_PENDING",
  "SERVICE_MAINTENANCE",
  "LOST",
];

const STAGE_CONFIGS = [
  {
    id: "LEAD_REGISTRATION",
    name: "Lead Registration",
    color: "#6B7280",
    subStatuses: ["Pending"],
  },
  {
    id: "QUALIFIED",
    name: "Qualified",
    color: "#D97706",
    subStatuses: ["Qualified"],
  },
  {
    id: "SITE_VISIT_SCHEDULED",
    name: "Site Visit Scheduled",
    color: "#1D4ED8",
    subStatuses: ["Scheduled"],
  },
  {
    id: "SITE_VISIT_COMPLETED",
    name: "Site Visit Completed",
    color: "#0369A1",
    subStatuses: ["Completed"],
  },
  {
    id: "QUOTATION_DRAFTED",
    name: "Quotation Drafted",
    color: "#6D28D9",
    subStatuses: ["Draft"],
  },
  {
    id: "QUOTATION_APPROVED",
    name: "Quotation Approved",
    color: "#BE185D",
    subStatuses: ["Approved"],
  },
  {
    id: "INVOICE_GENERATED",
    name: "Invoice Generated",
    color: "#4338CA",
    subStatuses: ["Issued"],
  },
  {
    id: "PAYMENT_RECEIVED",
    name: "Payment Received",
    color: "#2563EB",
    subStatuses: ["Paid"],
  },
  {
    id: "INSTALLATION_IN_PROGRESS",
    name: "Installation In Progress",
    color: "#047857",
    subStatuses: ["In Progress"],
  },
  {
    id: "INSTALLATION_COMPLETED",
    name: "Installation Completed",
    color: "#15803D",
    subStatuses: ["Completed"],
  },
  {
    id: "RECONCILIATION_PENDING",
    name: "Reconciliation Pending",
    color: "#B91C1C",
    subStatuses: ["Pending"],
  },
  {
    id: "SERVICE_MAINTENANCE",
    name: "Service & Maintenance",
    color: "#0F766E",
    subStatuses: ["Active"],
  },
  { id: "LOST", name: "Lost", color: "#E11D48", subStatuses: ["Lost"] },
];

const LEAD_SOURCES = [
  { value: "WALK_IN", label: "Walk-in" },
  { value: "FACEBOOK", label: "Facebook" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "REFERRAL", label: "Referral" },
  { value: "CHANNEL_PARTNER", label: "Channel Partner" },
];

const getStageIcon = (id: string, color: string) => {
  const size = 13;
  switch (id) {
    case "LEAD_REGISTRATION":
      return <User size={size} style={{ color }} />;
    case "QUALIFIED":
      return <Check size={size} style={{ color }} />;
    case "SITE_VISIT_SCHEDULED":
      return <Calendar size={size} style={{ color }} />;
    case "SITE_VISIT_COMPLETED":
      return <MapPin size={size} style={{ color }} />;
    case "QUOTATION_DRAFTED":
      return <List size={size} style={{ color }} />;
    case "QUOTATION_APPROVED":
      return <Check size={size} style={{ color }} />;
    case "INVOICE_GENERATED":
      return <List size={size} style={{ color }} />;
    case "PAYMENT_RECEIVED":
      return <Check size={size} style={{ color }} />;
    case "INSTALLATION_IN_PROGRESS":
      return <Wrench size={size} style={{ color }} />;
    case "INSTALLATION_COMPLETED":
      return <Check size={size} style={{ color }} />;
    case "RECONCILIATION_PENDING":
      return <Clock size={size} style={{ color }} />;
    case "SERVICE_MAINTENANCE":
      return <Wrench size={size} style={{ color }} />;
    case "LOST":
      return <X size={size} style={{ color }} />;
    default:
      return <LayoutGrid size={size} style={{ color }} />;
  }
};

const getStageHeaderBgClass = (id: string) => {
  switch (id) {
    case "LEAD_REGISTRATION":
      return "bg-slate-50";
    case "QUALIFIED":
      return "bg-amber-50/40";
    case "SITE_VISIT_SCHEDULED":
      return "bg-blue-50/40";
    case "SITE_VISIT_COMPLETED":
      return "bg-cyan-50/40";
    case "QUOTATION_DRAFTED":
      return "bg-purple-50/40";
    case "QUOTATION_APPROVED":
      return "bg-orange-50/40";
    case "INVOICE_GENERATED":
      return "bg-indigo-50/40";
    case "PAYMENT_RECEIVED":
      return "bg-blue-50/40";
    case "INSTALLATION_IN_PROGRESS":
      return "bg-emerald-50/40";
    case "INSTALLATION_COMPLETED":
      return "bg-teal-50/40";
    case "RECONCILIATION_PENDING":
      return "bg-red-50/40";
    case "SERVICE_MAINTENANCE":
      return "bg-teal-50/40";
    case "LOST":
      return "bg-rose-50/40";
    default:
      return "bg-slate-50";
  }
};

const getSourceBadge = (source?: string) => {
  if (!source) return null;
  return (
    <span className="bg-gray-50 text-gray-700 border border-gray-200 text-[10px] font-semibold px-2 py-0.5 rounded capitalise tracking-wide">
      {source.replace("_", " ")}
    </span>
  );
};

const getInitials = (name: string) => {
  if (!name) return "U";
  const parts = name.split(" ").filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
};

function getProjectValue(customer: any) {
  const project = customer.projects?.[0];
  if (!project) return 0;

  const approvedQuotation = project.quotations?.find(
    (q: any) => q.status === "APPROVED",
  );
  if (approvedQuotation) {
    return Number(approvedQuotation.finalAmount);
  }

  const validInvoices =
    project.invoices?.filter((inv: any) => inv.status !== "CANCELLED") || [];
  if (validInvoices.length > 0) {
    return validInvoices.reduce(
      (sum: number, inv: any) => sum + Number(inv.amount),
      0,
    );
  }

  if (project.quotations && project.quotations.length > 0) {
    return Number(
      project.quotations[project.quotations.length - 1].finalAmount || 0,
    );
  }

  return 0;
}

function getProjectPaymentStatus(customer: any) {
  const project = customer.projects?.[0];
  if (!project) return "Advance Pending";

  const invoices =
    project.invoices?.filter((inv: any) => inv.status !== "CANCELLED") || [];
  if (invoices.length === 0) {
    return "Advance Pending";
  }

  let totalInvoiced = 0;
  let totalPaid = 0;
  let hasPending = false;
  let hasPartial = false;

  for (const inv of invoices) {
    totalInvoiced += Number(inv.amount);
    const pmts = inv.payments || [];
    const pmtSum = pmts.reduce(
      (sum: number, p: any) => sum + Number(p.amount),
      0,
    );
    totalPaid += pmtSum;

    if (inv.status === "PENDING") {
      hasPending = true;
    } else if (inv.status === "PARTIALLY_PAID") {
      hasPartial = true;
    }
  }

  const isOverdue = invoices.some((inv: any) => {
    if (inv.status === "PENDING" || inv.status === "PARTIALLY_PAID") {
      const ageInDays =
        (new Date().getTime() - new Date(inv.createdAt).getTime()) /
        (1000 * 24 * 60 * 60);
      return ageInDays > 30;
    }
    return false;
  });

  if (isOverdue) {
    return "Overdue";
  }
  if (totalInvoiced > 0 && totalPaid >= totalInvoiced) {
    return "Fully Paid";
  }
  if (totalPaid > 0 && totalPaid < totalInvoiced) {
    return "Partially Paid";
  }
  if (totalInvoiced > 0 && totalPaid === 0) {
    return "Advance Pending";
  }

  if (hasPartial) return "Partially Paid";
  if (hasPending) return "Advance Pending";

  return "Fully Paid";
}

// function checkClientPermission(
//   currentUser: any,
//   customer: any,
//   fromStage: string,
//   toStage: string,
// ) {
//   if (!currentUser) return { allowed: false, reason: "Loading profile..." };

//   if (currentUser.role === "SUPER_ADMIN") {
//     return { allowed: true };
//   }

//   if (currentUser.role === "CITY_ADMIN") {
//     if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
//       return {
//         allowed: false,
//         reason: "You can only manage customers in your assigned city.",
//       };
//     }

//     const isSalesperson = customer.assignedUserId === currentUser.id;
//     if (isSalesperson) {
//       const allowedSalesStages = [
//         "LEAD_REGISTRATION",
//         "QUALIFIED",
//         "SITE_VISIT_SCHEDULED",
//         "SITE_VISIT_COMPLETED",
//         "QUOTATION_DRAFTED",
//         "LOST",
//       ];

//       if (!allowedSalesStages.includes(fromStage)) {
//         return {
//           allowed: false,
//           reason: "Sales Team can only manage leads up to Quotation Drafted.",
//         };
//       }

//       const allowedToStages = [
//         "LEAD_REGISTRATION",
//         "QUALIFIED",
//         "SITE_VISIT_SCHEDULED",
//         "SITE_VISIT_COMPLETED",
//         "QUOTATION_DRAFTED",
//         "QUOTATION_APPROVED",
//         "LOST",
//       ];

//       if (!allowedToStages.includes(toStage)) {
//         return {
//           allowed: false,
//           reason: "Sales Team can only transition up to Quotation Approved or Lost.",
//         };
//       }

//       return { allowed: true };
//     }

//     return { allowed: true };
//   }

//   if (currentUser.role === "SITE_ENGINEER") {
//     if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
//       return {
//         allowed: false,
//         reason: "You can only manage customers in your assigned city.",
//       };
//     }

//     const allowedOpsStages = [
//       "QUOTATION_APPROVED",
//       "INVOICE_GENERATED",
//       "INSTALLATION_IN_PROGRESS",
//       "INSTALLATION_COMPLETED",
//       "RECONCILIATION_PENDING",
//       "SERVICE_MAINTENANCE",
//       "LOST",
//     ];

//     if (!allowedOpsStages.includes(fromStage) || !allowedOpsStages.includes(toStage)) {
//       return {
//         allowed: false,
//         reason:
//           "Operations Team can only manage projects from Quotation Approved onward.",
//       };
//     }

//     return { allowed: true };
//   }

//   return { allowed: false, reason: "Insufficient permissions to move stages." };
// }
function checkClientPermission(currentUser: any, customer: any) {
  if (!currentUser) {
    return {
      allowed: false,
      reason: "Loading profile...",
    };
  }

  // if (currentUser.role === "SUPER_ADMIN" || currentUser.role === "CITY_ADMIN") {
  //   if (currentUser.cityId && customer.cityId !== currentUser.cityId) {
  //     return {
  //       allowed: false,
  //       reason: "You can only manage customers in your assigned city.",
  //     };
  //   }

  //   return { allowed: true };
  // }

  if (currentUser.role === "SUPER_ADMIN" || currentUser.role === "CITY_ADMIN") {
    return { allowed: true };
  }

  if (currentUser.role === "SITE_ENGINEER") {
    return {
      allowed: false,
      reason: "Site Engineers can view the pipeline but cannot move stages.",
    };
  }

  return {
    allowed: false,
    reason: "Insufficient permissions to move stages.",
  };
}

export default function Pipeline() {
  const router = useRouter();

  const [customers, setCustomers] = useState<any[]>([]);
  const [mobileSelectedStage, setMobileSelectedStage] =
    useState("LEAD_REGISTRATION");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [engineers, setEngineers] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [cities, setCities] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState("all");
  const [selectedStageFilter, setSelectedStageFilter] = useState("all");
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "value" | "days">(
    "newest",
  );
  const [selectedDealIds, setSelectedDealIds] = useState<Set<string>>(
    new Set(),
  );

  // Overlays / drawers
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [activeDetailLead, setActiveDetailLead] = useState<any | null>(null);
  const [activeTimelineCustomer, setActiveTimelineCustomer] = useState<
    any | null
  >(null);

  // Transition confirmation modal
  const [pendingTransition, setPendingTransition] = useState<any | null>(null);
  const [transitionNote, setTransitionNote] = useState("");
  const [notifyAssignedUser, setNotifyAssignedUser] = useState(false);
  const [isSubmittingTransition, setIsSubmittingTransition] = useState(false);
  const [reconciliationRows, setReconciliationRows] = useState<
    ReconciliationRow[]
  >([]);
  const [isLoadingReconciliation, setIsLoadingReconciliation] = useState(false);

  // Add Deal form states
  const [addName, setAddName] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addCityId, setAddCityId] = useState("");
  const [addAssignedUserId, setAddAssignedUserId] = useState("");
  const [addSource, setAddSource] = useState("WALK_IN");
  const [addStage, setAddStage] = useState("LEAD_REGISTRATION");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [draggedOverStageId, setDraggedOverStageId] = useState<string | null>(
    null,
  );

  const toastIdRef = useRef(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Active Dropdowns state
  const [activeCardActionsDrop, setActiveCardActionsDrop] = useState<
    string | null
  >(null);
  const [activeSortDropOpen, setActiveSortDropOpen] = useState(false);

  // Sticky Horizontal Scrollbar Refs
  const kanbanContainerRef = useRef<HTMLDivElement>(null);
  const dummyScrollbarRef = useRef<HTMLDivElement>(null);
  const dummySpacerRef = useRef<HTMLDivElement>(null);

  // Close menus on body clicks
  useEffect(() => {
    const handleGlobalClick = () => {
      setActiveCardActionsDrop(null);
    };
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  const triggerToast = (message: string, type: Toast["type"] = "success") => {
    const newToastId = ++toastIdRef.current;
    const newToast: Toast = { id: newToastId, message, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToastId));
    }, 3000);
  };

  const fetchPipelineData = async () => {
    try {
      const res = await fetch("/api/pipeline");
      if (!res.ok) throw new Error("Failed to fetch pipeline data");
      const data = await res.json();
      setCustomers(data.customers || []);
      setEngineers(data.engineers || []);
    } catch (err: any) {
      console.error(err);
      triggerToast(err.message || "Failed to load pipeline data", "error");
    }
  };

  const fetchProfileAndAux = async () => {
    setIsLoading(true);
    try {
      const profRes = await fetch("/api/profile");
      if (profRes.ok) {
        const prof = await profRes.json();
        setCurrentUser(prof);
      }

      const citiesRes = await fetch("/api/cities");
      if (citiesRes.ok) {
        const citiesData = await citiesRes.json();
        setCities(citiesData || []);
      }

      const usersRes = await fetch("/api/users");
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setAllUsers(usersData || []);
      }

      await fetchPipelineData();
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndAux();
  }, []);

  // Update default states when Add Deal modal opens
  useEffect(() => {
    if (isAddDealOpen && currentUser) {
      if (currentUser.cityId) {
        setAddCityId(currentUser.cityId);
      } else if (cities.length > 0) {
        setAddCityId(cities[0].id);
      }
      setAddAssignedUserId(currentUser.id);
    }
  }, [isAddDealOpen, currentUser, cities]);

  // Keep detail modal updated with refreshed customer data
  useEffect(() => {
    if (activeDetailLead) {
      const current = customers.find((c) => c.id === activeDetailLead.id);
      if (current) {
        setActiveDetailLead(current);
      }
    }
    if (activeTimelineCustomer) {
      const current = customers.find((c) => c.id === activeTimelineCustomer.id);
      if (current) {
        setActiveTimelineCustomer(current);
      }
    }
  }, [customers]);

  useEffect(() => {
    if (!pendingTransition) {
      setReconciliationRows([]);
      return;
    }

    if (pendingTransition.toStage !== "RECONCILIATION_PENDING") {
      setReconciliationRows([]);
      return;
    }

    const projectId = pendingTransition.customer.projects?.[0]?.id;

    if (!projectId) {
      triggerToast("Create a project before material reconciliation.", "error");
      setReconciliationRows([]);
      return;
    }

    fetchReconciliationRows(projectId);
  }, [pendingTransition?.customer?.id, pendingTransition?.toStage]);

  const getSalespeopleList = () => {
    if (allUsers.length > 0) {
      return allUsers.filter(
        (u) => u.role === "SUPER_ADMIN" || u.role === "CITY_ADMIN",
      );
    }
    const agentsMap = new Map();
    customers.forEach((c) => {
      if (c.assignedUser) {
        agentsMap.set(c.assignedUser.id, c.assignedUser);
      }
    });
    if (currentUser) {
      agentsMap.set(currentUser.id, currentUser);
    }
    return Array.from(agentsMap.values());
  };

  // Pipeline summary stats
  const stats = useMemo(() => {
    const totalCount = customers.length;
    const totalVal =
      customers.reduce((sum, c) => sum + getProjectValue(c), 0) / 100000;

    const wonDeals = customers.filter(
      (c) =>
        c.currentStage === "INSTALLATION_COMPLETED" ||
        c.currentStage === "SERVICE_MAINTENANCE",
    );
    const wonCount = wonDeals.length;
    const wonVal =
      wonDeals.reduce((sum, c) => sum + getProjectValue(c), 0) / 100000;

    const totalValueRaw = customers.reduce(
      (sum, c) => sum + getProjectValue(c),
      0,
    );
    const avgDealSize =
      totalCount > 0 ? Math.round(totalValueRaw / totalCount) : 0;
    const convRate =
      totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0;

    return {
      totalCount,
      totalVal: totalVal.toFixed(1),
      wonCount,
      wonVal: wonVal.toFixed(1),
      avgDealSize: avgDealSize.toLocaleString("en-IN"),
      convRate,
    };
  }, [customers]);

  // Filters & Sorting logic
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.phone &&
            c.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (c.city?.name &&
            c.city.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (c.assignedUser?.name &&
            c.assignedUser.name
              .toLowerCase()
              .includes(searchQuery.toLowerCase())) ||
          (c.projects?.[0]?.assignedEngineer?.name &&
            c.projects[0].assignedEngineer.name
              .toLowerCase()
              .includes(searchQuery.toLowerCase()));

        const matchesAgent =
          selectedAgentFilter === "all" ||
          c.assignedUserId === selectedAgentFilter;

        const matchesStage =
          selectedStageFilter === "all" ||
          c.currentStage === selectedStageFilter;

        const matchesDate = (() => {
          if (selectedDateFilter === "all") return true;
          const todayStr = new Date().toISOString().split("T")[0];
          // We check reminders / follow-up dates
          const reminderDates =
            c.reminders?.map(
              (r: any) => new Date(r.dueAt).toISOString().split("T")[0],
            ) || [];

          if (selectedDateFilter === "today") {
            return reminderDates.includes(todayStr);
          }
          if (selectedDateFilter === "this-week") {
            const today = new Date();
            return reminderDates.some((dStr: string) => {
              const d = new Date(dStr);
              const diffTime = d.getTime() - today.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              return diffDays >= -1 && diffDays <= 7;
            });
          }
          if (selectedDateFilter === "this-month") {
            const today = new Date();
            return reminderDates.some((dStr: string) => {
              const d = new Date(dStr);
              return (
                d.getMonth() === today.getMonth() &&
                d.getFullYear() === today.getFullYear()
              );
            });
          }
          return true;
        })();

        return matchesSearch && matchesAgent && matchesStage && matchesDate;
      })
      .sort((a, b) => {
        if (sortBy === "newest")
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        if (sortBy === "oldest")
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        if (sortBy === "value") return getProjectValue(b) - getProjectValue(a);
        if (sortBy === "days") {
          // Days in stage calculation based on latest pipelineHistory
          const aLast = a.pipelineHistory?.[0]?.changedAt
            ? new Date(a.pipelineHistory[0].changedAt).getTime()
            : new Date(a.createdAt).getTime();
          const bLast = b.pipelineHistory?.[0]?.changedAt
            ? new Date(b.pipelineHistory[0].changedAt).getTime()
            : new Date(b.createdAt).getTime();
          return bLast - aLast; // oldest changes first
        }
        return 0;
      });
  }, [
    customers,
    searchQuery,
    selectedAgentFilter,
    selectedStageFilter,
    selectedDateFilter,
    sortBy,
  ]);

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
      const show =
        isScrollable &&
        rect.top < window.innerHeight &&
        rect.bottom > window.innerHeight;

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

    window.addEventListener("scroll", updateScrollbar, { passive: true });
    window.addEventListener("resize", updateScrollbar);
    board.addEventListener("scroll", handleBoardScroll, { passive: true });
    dummy.addEventListener("scroll", handleDummyScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      updateScrollbar();
    });
    resizeObserver.observe(board);

    updateScrollbar();

    return () => {
      window.removeEventListener("scroll", updateScrollbar);
      window.removeEventListener("resize", updateScrollbar);
      board.removeEventListener("scroll", handleBoardScroll);
      dummy.removeEventListener("scroll", handleDummyScroll);
      resizeObserver.disconnect();
    };
  }, [viewMode, filteredCustomers]);

  const getSubStatusColorClass = (status: string) => {
    switch (status) {
      case "Fully Paid":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Partially Paid":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Overdue":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  // Add Deal Submit handler (writes to database via /api/leads)
  const handleAddDealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addName.trim() ||
      !addPhone.trim() ||
      !addCityId ||
      !addAssignedUserId
    ) {
      triggerToast("Please fill in all required fields", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: addName.trim(),
          phone: addPhone.trim(),
          email: addEmail.trim() || null,
          cityId: addCityId,
          assignedUserId: addAssignedUserId,
          source: addSource,
          currentStage: addStage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create deal");
      }
      triggerToast(`New deal for ${addName} added successfully!`);
      fetchPipelineData();

      // Reset fields
      setAddName("");
      setAddPhone("");
      setAddEmail("");
      setIsAddDealOpen(false);
    } catch (err: any) {
      triggerToast(err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isReconciliationTransition =
    pendingTransition?.toStage === "RECONCILIATION_PENDING";

  const fetchReconciliationRows = async (projectId: string) => {
    setIsLoadingReconciliation(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/reconciliation`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to load reconciliation materials",
        );
      }

      setReconciliationRows(data.rows || []);
    } catch (err: any) {
      triggerToast(
        err.message || "Failed to load reconciliation materials",
        "error",
      );
      setReconciliationRows([]);
    } finally {
      setIsLoadingReconciliation(false);
    }
  };

  const updateReconciliationUsedQty = (issueItemId: string, value: string) => {
    setReconciliationRows((prev) =>
      prev.map((row) =>
        row.issueItemId === issueItemId
          ? {
              ...row,
              usedQty: value,
            }
          : row,
      ),
    );
  };

  const buildReconciliationPayload = () => {
    return reconciliationRows.map((row) => {
      const issuedQty = Number(row.issuedQty);
      const usedQty = Number(row.usedQty);

      return {
        issueItemId: row.issueItemId,
        usedQty,
        returnedQty: Math.max(issuedQty - usedQty, 0),
      };
    });
  };

  const validateReconciliationRows = () => {
    if (reconciliationRows.length === 0) {
      return "No issued materials found for this project. Issue materials before reconciliation.";
    }

    for (const row of reconciliationRows) {
      const usedQty = Number(row.usedQty);

      if (Number.isNaN(usedQty) || usedQty < 0) {
        return `Enter a valid used quantity for ${row.materialName}`;
      }
    }

    return null;
  };

  // Confirm and Execute stage transition PATCH call
  const handleConfirmTransition = async () => {
    if (!pendingTransition) return;

    if (transitionNote.trim().length < 10) {
      triggerToast("Note must be at least 10 characters long.", "error");
      return;
    }

    const projectId = pendingTransition.customer.projects?.[0]?.id;

    setIsSubmittingTransition(true);

    try {
      if (pendingTransition.toStage === "RECONCILIATION_PENDING") {
        if (!projectId) {
          throw new Error("Create a project before material reconciliation.");
        }

        const validationError = validateReconciliationRows();

        if (validationError) {
          throw new Error(validationError);
        }

        const reconciliationRes = await fetch(
          `/api/projects/${projectId}/reconciliation`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              rows: buildReconciliationPayload(),
            }),
          },
        );

        const reconciliationData = await reconciliationRes.json();

        if (!reconciliationRes.ok) {
          throw new Error(
            reconciliationData.error ||
              "Failed to save material reconciliation",
          );
        }
      }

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

      const updatedCustomer = await res.json();
      if (!res.ok) {
        throw new Error(updatedCustomer.error || "Failed to transition stage");
      }

      triggerToast(
        `Stage updated successfully for ${pendingTransition.customer.name}`,
      );
      fetchPipelineData();
      setPendingTransition(null);
      setTransitionNote("");
      setNotifyAssignedUser(false);
      setReconciliationRows([]);
    } catch (err: any) {
      triggerToast(err.message, "error");
    } finally {
      setIsSubmittingTransition(false);
    }
  };

  // Quick field updates from Lead details drawer
  const handleUpdateSalesperson = async (
    customerId: string,
    assignedUserId: string,
  ) => {
    try {
      const res = await fetch(`/api/leads/${customerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedUserId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update salesperson");
      }
      triggerToast("Salesperson updated successfully");
      fetchPipelineData();
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  const handleUpdateEngineer = async (
    projectId: string,
    assignedEngineerId: string,
  ) => {
    try {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, assignedEngineerId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update site engineer");
      }
      triggerToast("Site engineer updated successfully");
      fetchPipelineData();
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  const handleDeleteLead = async (customerId: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete ${name}? This action is irreversible.`,
      )
    )
      return;
    try {
      const res = await fetch(`/api/leads/${customerId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete customer");
      }
      triggerToast("Customer deleted successfully", "success");
      fetchPipelineData();
      setActiveDetailLead(null);
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  // Selection helpers
  const toggleRowSelect = (id: string) => {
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
    const allSelected = filteredCustomers.every((c) =>
      selectedDealIds.has(c.id),
    );
    setSelectedDealIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        filteredCustomers.forEach((c) => next.delete(c.id));
      } else {
        filteredCustomers.forEach((c) => next.add(c.id));
      }
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedDealIds(new Set());
  };

  // Helper to format days since last update
  const getDaysSinceUpdate = (updatedAtStr: string) => {
    const diff = new Date().getTime() - new Date(updatedAtStr).getTime();
    const days = Math.floor(diff / (1000 * 24 * 60 * 60));
    return days <= 0 ? 0 : days;
  };

  // Filter stage for mobile view
  const mobileDeals = useMemo(() => {
    return filteredCustomers.filter(
      (c) => c.currentStage === mobileSelectedStage,
    );
  }, [filteredCustomers, mobileSelectedStage]);

  const canManagePipeline =
    currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "CITY_ADMIN";

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F7FA]  text-slate-800">
      {/* DESKTOP LAYOUT */}
      <div className="hidden md:flex flex-col flex-1">
        {/* SECTION 1 — TOP BAR */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col gap-4 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 border-l-4 border-[#A32D2D] pl-3">
              <div>
                <h2 className="text-[17px] font-bold text-gray-900 m-0">
                  Pipeline
                </h2>
                <p className="text-[11px] text-gray-500 m-0 font-medium">
                  Track customer lifecycle from Lead Registration to Service &
                  Maintenance
                </p>
              </div>
            </div>

            {/* Unified consistent-height toolbar */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Input */}
              <div className="relative w-56">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search deals, locations, agents…"
                  className="w-full h-9 bg-gray-50 border border-gray-200 rounded-lg pl-8.5 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-0.5"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              {/* Stage Filter */}
              <select
                value={selectedStageFilter}
                onChange={(e) => setSelectedStageFilter(e.target.value)}
                className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
              >
                <option value="all">All Stages</option>
                {STAGE_CONFIGS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {/* Agent Filter */}
              <select
                value={selectedAgentFilter}
                onChange={(e) => setSelectedAgentFilter(e.target.value)}
                className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
              >
                <option value="all">All Agents</option>
                {getSalespeopleList().map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              {/* Date Filter */}
              <select
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                className="h-9 px-3 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 outline-none focus:border-[#1d6fa4] font-medium cursor-pointer"
              >
                <option value="all">All Dates</option>
                <option value="this-week">This Week</option>
                <option value="this-month">This Month</option>
              </select>
              {/* Sort Toggle */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSortDropOpen(!activeSortDropOpen);
                  }}
                  className={`h-9 px-3 border rounded-lg text-gray-500 hover:text-[#1d6fa4] transition-colors flex items-center justify-center shrink-0 cursor-pointer bg-white ${
                    activeSortDropOpen
                      ? "border-[#1d6fa4] text-[#1d6fa4]"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <ArrowUpDown size={15} />
                </button>

                {activeSortDropOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 animate-[zoomIn_0.15s_ease-out]"
                  >
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block px-3.5 mb-1">
                      Sort Options
                    </span>
                    {[
                      { id: "newest", label: "Newest first" },
                      { id: "oldest", label: "Oldest first" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSortBy(opt.id as any);
                          setActiveSortDropOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 hover:bg-gray-55 text-xs font-semibold border-none cursor-pointer ${
                          sortBy === opt.id
                            ? "text-[#1d6fa4] bg-blue-50/20"
                            : "text-gray-600 bg-white"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Solid Add Deal Button */}
              {/* {canManagePipeline && (
                <button
                  onClick={() => setIsAddDealOpen(true)}
                  className="h-9 bg-[#A32D2D] hover:bg-[#852525] text-white text-xs font-semibold px-4.5 rounded-lg flex items-center gap-1.5 transition-all border-none cursor-pointer shadow-sm"
                >
                  <Plus size={14} />
                  Add Deal
                </button>
              )} */}
            </div>
          </div>
        </div>

        {/* SECTION 2 — STATS ROW */}
        <div className="grid grid-cols-5 gap-4 px-6 py-4 shrink-0 bg-[#F5F7FA] ">
          {/* Total Deals */}
          <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                Total Lifecycle Leads
              </span>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  {stats.totalCount}
                </span>
              </div>
            </div>
            <LayoutGrid size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Total Value */}
          <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                Pipeline Value
              </span>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  ₹{stats.totalVal}L
                </span>
              </div>
            </div>
            <ArrowUpDown size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Won value */}
          <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                Completed / Maintenance
              </span>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  {stats.wonCount}
                </span>
              </div>
            </div>
            <Check size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Average size */}
          <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                Avg Deal Size
              </span>
              <div className="flex items-baseline mt-1.5">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  ₹{stats.avgDealSize}
                </span>
              </div>
            </div>
            <Wrench size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Conversion rate */}
          <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between transition-all hover:shadow-sm">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                Conversion Rate
              </span>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  {stats.convRate}%
                </span>
              </div>
            </div>
            <Clock size={15} className="text-gray-400 shrink-0" />
          </div>
        </div>

        {/* SECTION 3 — VIEWS (Kanban vs List) */}
        <div className="flex-1 bg-[#F5F7FA]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 text-xs font-semibold">
              <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#A32D2D] mb-4"></div>
              Loading CRM Sales Pipeline...
            </div>
          ) : viewMode === "kanban" ? (
            /* KANBAN BOARD VIEW */
            <div
              ref={kanbanContainerRef}
              className="flex gap-5 px-6 py-4 overflow-x-auto  bg-[#F5F7FA] items-start min-w-full custom-sticky-scrollbar"
            >
              {STAGE_CONFIGS.filter(
                (stage) =>
                  selectedStageFilter === "all" ||
                  stage.id === selectedStageFilter,
              ).map((stage) => {
                const stageDeals = filteredCustomers.filter(
                  (c) => c.currentStage === stage.id,
                );
                const columnTotalValLakhs =
                  stageDeals.reduce((sum, c) => sum + getProjectValue(c), 0) /
                  100000;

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
                      const custId =
                        e.dataTransfer.getData("text/plain") ||
                        String(draggedDealId);
                      const customer = customers.find((c) => c.id === custId);
                      if (customer) {
                        if (customer.currentStage === stage.id) {
                          setDraggedDealId(null);
                          setDraggedOverStageId(null);
                          return;
                        }
                        const perm = checkClientPermission(
                          currentUser,
                          customer,
                          // customer.currentStage,
                          // stage.id,
                        );
                        if (!perm.allowed) {
                          triggerToast(
                            perm.reason || "Transition not allowed.",
                            "error",
                          );
                        } else {
                          setPendingTransition({
                            customer,
                            fromStage: customer.currentStage,
                            toStage: stage.id,
                          });
                          setTransitionNote("");
                          setNotifyAssignedUser(false);
                        }
                      }
                      setDraggedDealId(null);
                      setDraggedOverStageId(null);
                    }}
                    className={`w-70.5 shrink-0 flex flex-col rounded-xl border transition-all duration-150 ${
                      draggedOverStageId === stage.id
                        ? "bg-[#F3F4F6] border-gray-300"
                        : "bg-[#F8FAFC] border-gray-200/60"
                    } p-3 shadow-none`}
                  >
                    {/* Column Header */}
                    <div className="pt-1.5 pb-2.5 px-1.5 flex flex-col gap-1.5 shrink-0 bg-transparent">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="text-[13px] font-semibold text-slate-800 truncate"
                            title={stage.name}
                          >
                            {stage.name}
                          </span>
                          <span className="text-gray-400 text-[10px] font-semibold shrink-0 bg-gray-100 px-1.5 py-0.5 rounded">
                            {stageDeals.length}
                          </span>
                        </div>
                        <span className="text-slate-600 font-bold shrink-0 text-[11px]">
                          ₹{columnTotalValLakhs.toFixed(1)}L
                        </span>
                      </div>
                      {/* Thin progress indicator line below stage info */}
                      <div
                        style={{ backgroundColor: stage.color }}
                        className="h-0.5 w-full rounded-full mt-1"
                      ></div>
                    </div>

                    {/* Column Body */}
                    <div className="flex flex-col gap-3.5 mt-2 bg-transparent">
                      {stageDeals.length === 0 ? (
                        <div className="border border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center bg-white/30 my-1">
                          <span className="text-[11px] text-gray-400 font-medium leading-relaxed mb-2.5">
                            No Deals
                          </span>

                          {/* {canManagePipeline && (
                            <button
                              type="button"
                              onClick={() => {
                                setAddStage(stage.id);
                                setIsAddDealOpen(true);
                              }}
                              className="px-2.5 py-1.5 border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700 text-[10px] font-bold rounded-md bg-white cursor-pointer transition-all shadow-xs"
                            >
                              Add Deal
                            </button>
                          )} */}
                        </div>
                      ) : (
                        stageDeals.map((c) => {
                          const project = c.projects?.[0];
                          const sysSize = project
                            ? `${project.systemKw} kW`
                            : "—";
                          const paymentStatus = getProjectPaymentStatus(c);
                          const salespersonName =
                            c.assignedUser?.name || "Unassigned";
                          const engineerName =
                            project?.assignedEngineer?.name || "Unassigned";
                          const daysAge = getDaysSinceUpdate(c.updatedAt);

                          let ageColorClass = "text-gray-400";
                          if (daysAge > 14)
                            ageColorClass = "text-red-500 font-bold";
                          else if (daysAge > 7)
                            ageColorClass = "text-amber-600 font-bold";

                          return (
                            <div
                              key={c.id}
                              onClick={() => {
                                setActiveDetailLead(c);
                              }}
                              // draggable={true}
                              draggable={canManagePipeline}
                              onDragStart={(e) => {
                                if (!canManagePipeline) {
                                  e.preventDefault();
                                  return;
                                }
                                setDraggedDealId(c.id);
                                e.dataTransfer.effectAllowed = "move";
                                e.dataTransfer.setData("text/plain", c.id);
                              }}
                              onDragEnd={() => {
                                setDraggedDealId(null);
                                setDraggedOverStageId(null);
                              }}
                              className={`bg-white border ${
                                draggedDealId === c.id
                                  ? "border-gray-300 opacity-40"
                                  : "border-gray-200 hover:border-gray-350 hover:-translate-y-0.5"
                              } rounded-xl p-4 shadow-xs cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-sm relative group flex flex-col gap-3.5`}
                            >
                              {/* Row 1: Name + Actions Dropdown */}
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="flex flex-col min-w-0">
                                  <h4 className="text-[14px] font-semibold text-slate-800 truncate tracking-tight leading-tight">
                                    {c.name}
                                  </h4>
                                  <span className="text-[11px] text-gray-500 font-normal mt-0.5">
                                    {c.phone}
                                  </span>
                                </div>

                                <div className="relative shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveCardActionsDrop(
                                        activeCardActionsDrop === c.id
                                          ? null
                                          : c.id,
                                      );
                                    }}
                                    className="w-6 h-6 hover:bg-gray-100 text-gray-400 hover:text-gray-650 rounded flex items-center justify-center cursor-pointer bg-white border-none"
                                  >
                                    <MoreHorizontal size={13} />
                                  </button>

                                  {activeCardActionsDrop === c.id && (
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 animate-[zoomIn_0.12s_ease-out]"
                                    >
                                      <button
                                        onClick={() => {
                                          setActiveDetailLead(c);
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
                                      >
                                        Edit Details
                                      </button>
                                      <button
                                        onClick={() => {
                                          router.push(
                                            `/leads?search=${encodeURIComponent(c.name)}`,
                                          );
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
                                      >
                                        Open Customer
                                      </button>
                                      {project && (
                                        <button
                                          onClick={() => {
                                            router.push(
                                              `/projects?search=${encodeURIComponent(c.name)}`,
                                            );
                                            setActiveCardActionsDrop(null);
                                          }}
                                          className="w-full text-left px-3 py-1.5 hover:bg-gray-55 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer"
                                        >
                                          View Project
                                        </button>
                                      )}
                                      <button
                                        onClick={() => {
                                          setActiveTimelineCustomer(c);
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-gray-50 text-[11px] font-bold text-gray-700 bg-white border-none cursor-pointer flex items-center gap-1.5"
                                      >
                                        <BookOpen
                                          size={11}
                                          className="text-gray-400"
                                        />
                                        View Diary
                                      </button>
                                      <button
                                        onClick={() => {
                                          handleDeleteLead(c.id, c.name);
                                          setActiveCardActionsDrop(null);
                                        }}
                                        className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-[11px] font-bold text-red-500 bg-white border-none cursor-pointer"
                                      >
                                        Delete Customer
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Source badge */}
                              {c.source && (
                                <div className="flex items-center gap-1.5">
                                  {getSourceBadge(c.source)}
                                </div>
                              )}

                              {/* Information layout */}
                              <div className="flex flex-col gap-1.5">
                                <div className="text-xs text-slate-700 font-bold">
                                  {sysSize} Solar System
                                </div>
                                <div className="text-[11px] text-gray-500 flex flex-col gap-1 font-medium">
                                  <div className="flex items-center gap-1 text-slate-600">
                                    <MapPin
                                      size={11}
                                      className="text-gray-400"
                                    />
                                    <span>{c.city?.name || "No City"}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <span className="text-gray-400">
                                      Sales:
                                    </span>
                                    <span>{salespersonName}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <span className="text-gray-400">
                                      Engineer:
                                    </span>
                                    <span>{engineerName}</span>
                                  </div>
                                  {c.leadActivities &&
                                  c.leadActivities.length > 0 ? (
                                    (() => {
                                      const latestAct = c.leadActivities[0];
                                      const relativeTime = getDaysSinceUpdate(
                                        latestAct.createdAt,
                                      );
                                      const timeLabel =
                                        relativeTime === 0
                                          ? "Today"
                                          : relativeTime === 1
                                            ? "Yesterday"
                                            : `${relativeTime} days ago`;
                                      return (
                                        <div className="flex flex-col gap-0.5 mt-1 border-t border-gray-100/50 pt-1 text-[9.5px]">
                                          <span className="text-gray-400 font-bold uppercase tracking-wider text-[8px] leading-none">
                                            Last Updated
                                          </span>
                                          <div className="flex items-center justify-between text-gray-500 font-medium">
                                            <span className="truncate max-w-[125px]">
                                              {latestAct.action ===
                                              "STAGE_CHANGED"
                                                ? "Stage Changed"
                                                : latestAct.action ===
                                                    "LEAD_CREATED"
                                                  ? "Lead Created"
                                                  : latestAct.action.replace(
                                                      /_/g,
                                                      " ",
                                                    )}{" "}
                                              by{" "}
                                              <span className="font-semibold text-gray-700">
                                                {latestAct.user?.name ||
                                                  "System"}
                                              </span>
                                            </span>
                                            <span className="shrink-0 font-semibold text-gray-450">
                                              {timeLabel}
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <div
                                      className={`text-[10px] font-semibold ${ageColorClass} mt-0.5`}
                                    >
                                      Updated {daysAge}{" "}
                                      {daysAge === 1 ? "day" : "days"} ago
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Value + Status badge row */}
                              <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-0.5">
                                <div className="text-sm font-bold text-slate-800 tracking-tight">
                                  ₹{getProjectValue(c).toLocaleString("en-IN")}
                                </div>
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
                                    paymentStatus,
                                  )}`}
                                >
                                  {paymentStatus}
                                </span>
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
            /* LIST TABLE VIEW */
            <div className="px-6 py-4">
              <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                {selectedDealIds.size > 0 && (
                  <div className="bg-[#A32D2D] px-4 py-3 flex items-center justify-between transition-all animate-[fadeIn_0.15s_ease-out]">
                    <span className="text-xs font-bold text-white">
                      {selectedDealIds.size} customer
                      {selectedDealIds.size > 1 ? "s" : ""} selected
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          if (
                            confirm(`Delete ${selectedDealIds.size} customers?`)
                          ) {
                            selectedDealIds.forEach((id) => {
                              fetch(`/api/leads/${id}`, {
                                method: "DELETE",
                              }).then(() => fetchPipelineData());
                            });
                            triggerToast("Selected customers deleted", "error");
                            clearSelection();
                          }
                        }}
                        className="bg-red-750 hover:bg-red-800 text-white text-[11px] font-bold px-3 py-1.5 rounded border-none cursor-pointer"
                      >
                        Delete Selected
                      </button>
                      <button
                        onClick={clearSelection}
                        className="text-white hover:text-white/80 font-bold text-xs bg-transparent border-none cursor-pointer py-1 px-3"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                <table className="w-full text-left border-collapse table-fixed ">
                  <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                    <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                      <th className="w-9 py-3 pl-4">
                        <input
                          type="checkbox"
                          checked={
                            filteredCustomers.length > 0 &&
                            filteredCustomers.every((c) =>
                              selectedDealIds.has(c.id),
                            )
                          }
                          onChange={toggleAllRows}
                          className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                        />
                      </th>
                      <th className="w-45 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Customer Name
                      </th>
                      <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        City
                      </th>
                      <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        System Size
                      </th>
                      <th className="w-37.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Current Stage
                      </th>
                      <th className="w-30 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Payment Status
                      </th>
                      <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Deal Value
                      </th>
                      <th className="w-27.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Sales Person
                      </th>
                      <th className="w-22.5 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Age
                      </th>
                      <th className="w-25 py-3 px-3 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={10}
                          className="py-10 text-center text-xs text-gray-400 font-medium bg-white"
                        >
                          No matching customers found in list view.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((c) => {
                        const isSelected = selectedDealIds.has(c.id);
                        const project = c.projects?.[0];
                        const sysSize = project
                          ? `${project.systemKw} kW`
                          : "—";
                        const stageConf = STAGE_CONFIGS.find(
                          (s) => s.id === c.currentStage,
                        ) || { name: c.currentStage, color: "#6B7280" };
                        const paymentStatus = getProjectPaymentStatus(c);
                        const daysAge = getDaysSinceUpdate(c.updatedAt);

                        let ageClass = "text-gray-655";
                        if (daysAge > 14) ageClass = "text-red-600 font-bold";
                        else if (daysAge > 7)
                          ageClass = "text-amber-600 font-bold";

                        return (
                          <tr
                            key={c.id}
                            onClick={() => setActiveDetailLead(c)}
                            className={`hover:bg-gray-55/80 transition-colors duration-150 cursor-pointer ${
                              isSelected
                                ? "bg-red-50/10 hover:bg-red-50/20"
                                : ""
                            }`}
                          >
                            <td
                              className="py-2.5 pl-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRowSelect(c.id);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-3.5 h-3.5 cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 truncate font-semibold text-gray-800 text-xs">
                              {c.name}
                            </td>
                            <td className="py-2.5 px-3 truncate text-xs text-gray-500 font-medium">
                              {c.city?.name || "—"}
                            </td>
                            <td className="py-2.5 px-3 text-xs text-gray-800 font-bold">
                              {sysSize}
                            </td>
                            <td className="py-2.5 px-3 text-xs font-semibold">
                              <span
                                style={{ borderLeftColor: stageConf.color }}
                                className="border-l-2 pl-2 text-slate-800"
                              >
                                {stageConf.name}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-xs">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
                                  paymentStatus,
                                )}`}
                              >
                                {paymentStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-xs font-bold text-gray-850">
                              ₹{getProjectValue(c).toLocaleString("en-IN")}
                            </td>
                            <td className="py-2.5 px-3 truncate text-xs text-gray-500 font-medium">
                              {c.assignedUser?.name || "Unassigned"}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-xs font-semibold ${ageClass}`}
                            >
                              {daysAge} d
                            </td>
                            <td
                              className="py-2.5 px-3 text-center text-xs"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => setActiveDetailLead(c)}
                                  className="px-2.5 py-1 text-[10px] font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded cursor-pointer transition-all"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => setActiveTimelineCustomer(c)}
                                  className="px-2 py-1 text-[10px] font-bold text-slate-650 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded cursor-pointer transition-all flex items-center gap-1"
                                >
                                  <BookOpen size={10} />
                                  Diary
                                </button>
                                <button
                                  onClick={() => handleDeleteLead(c.id, c.name)}
                                  className="px-2 py-1 text-[10px] font-bold text-red-500 bg-red-50 hover:bg-red-100 border border-red-205 rounded cursor-pointer transition-all"
                                >
                                  Delete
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
            </div>
          )}
        </div>
      </div>

      {/* MOBILE LAYOUT */}
      <div className="flex md:hidden flex-col flex-1 bg-[#F5F7FA] pb-24">
        {/* Title, Search, and Filters top bar */}
        <div className="bg-white px-4 py-3.5 border-b border-gray-250/60 shrink-0 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 border-l-3 border-[#A32D2D] pl-2">
              <div>
                <h2 className="text-base font-bold text-gray-900 m-0">
                  Pipeline
                </h2>
                <p className="text-[10px] text-gray-400 m-0 font-medium">
                  Track lifecycle stages
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals, locations, agents…"
                className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl pl-8.5 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-450 focus:border-[#1d6fa4] focus:bg-white transition-all font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0.5"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Filters Button */}
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className={`h-10 w-10 border rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                selectedAgentFilter !== "all" ||
                selectedDateFilter !== "all" ||
                sortBy !== "newest"
                  ? "bg-blue-50 border-blue-200 text-[#1d6fa4]"
                  : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500"
              }`}
            >
              <Filter size={15} />
            </button>
          </div>
        </div>

        {/* Horizontally Scrollable KPI Carousel */}
        <div className="flex overflow-x-auto gap-3.5 px-4 py-3 bg-[#F5F7FA] scrollbar-none snap-x snap-mandatory shrink-0">
          {/* Card 1: Total Deals */}
          <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Total Lifecycle Leads
              </span>
              <span className="text-xl font-bold text-slate-800 mt-1">
                {stats.totalCount}
              </span>
            </div>
            <LayoutGrid size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Card 2: Pipeline Value */}
          <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Pipeline Value
              </span>
              <span className="text-xl font-bold text-slate-800 mt-1">
                ₹{stats.totalVal}L
              </span>
            </div>
            <ArrowUpDown size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Card 3: Completed / Maintenance */}
          <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Completed / Maintenance
              </span>
              <span className="text-xl font-bold text-slate-800 mt-1">
                {stats.wonCount}
              </span>
            </div>
            <Check size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Card 4: Avg Deal Size */}
          <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Avg Deal Size
              </span>
              <span className="text-xl font-bold text-slate-800 mt-1">
                ₹{stats.avgDealSize}
              </span>
            </div>
            <Wrench size={15} className="text-gray-400 shrink-0" />
          </div>

          {/* Card 5: Conversion Rate */}
          <div className="snap-start shrink-0 w-60 p-3.5 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Conversion Rate
              </span>
              <span className="text-xl font-bold text-slate-800 mt-1">
                {stats.convRate}%
              </span>
            </div>
            <Clock size={15} className="text-gray-400 shrink-0" />
          </div>
        </div>

        {/* Horizontally Scrollable Stage Chips */}
        <div className="flex overflow-x-auto gap-2 px-4 py-2 bg-white border-b border-gray-250/60 scrollbar-none sticky top-0 z-30 shrink-0">
          {STAGE_CONFIGS.map((s) => {
            const isActive = mobileSelectedStage === s.id;
            const count = customers.filter(
              (c) => c.currentStage === s.id,
            ).length;
            return (
              <button
                key={s.id}
                onClick={() => setMobileSelectedStage(s.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-[#A32D2D] text-white border-[#A32D2D] shadow-xs"
                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <span>{s.name}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile customer list cards */}
        <div className="flex flex-col gap-3.5 p-4 flex-1 overflow-y-auto">
          {mobileDeals.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs font-bold bg-white rounded-xl border border-gray-200 shadow-xs">
              No deals in this stage
            </div>
          ) : (
            mobileDeals.map((c) => {
              const project = c.projects?.[0];
              const sysSize = project ? `${project.systemKw} kW` : "—";
              const paymentStatus = getProjectPaymentStatus(c);
              const salespersonName = c.assignedUser?.name || "Unassigned";
              const daysAge = getDaysSinceUpdate(c.updatedAt);

              let ageColorClass = "text-gray-400";
              if (daysAge > 14) ageColorClass = "text-red-500 font-bold";
              else if (daysAge > 7) ageColorClass = "text-amber-600 font-bold";

              return (
                <div
                  key={c.id}
                  onClick={() => setActiveDetailLead(c)}
                  className="bg-white rounded-xl p-4 shadow-xs border border-gray-200 active:scale-[0.99] active:bg-gray-50/50 transition-all flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <h4 className="text-[14px] font-bold text-slate-800 leading-tight truncate flex-1">
                      {c.name}
                    </h4>
                    <span className="text-xs font-bold text-slate-800 shrink-0">
                      ₹{getProjectValue(c).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 text-[11px] text-gray-500 font-medium">
                    <div className="flex items-center gap-1">
                      <MapPin size={11} className="text-gray-400" />
                      <span>{c.city?.name || "No City"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">Size:</span>
                      <span>{sysSize}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">Sales:</span>
                      <span>{salespersonName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">Updated:</span>
                      <span className={ageColorClass}>{daysAge}d ago</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 mt-0.5">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${getSubStatusColorClass(
                        paymentStatus,
                      )}`}
                    >
                      {paymentStatus}
                    </span>
                    <span className="text-[10px] text-gray-400 font-semibold">
                      Taps to view details
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MOBILE ADD DEAL FAB */}
      {/* <button
        type="button"
        onClick={() => {
          setAddStage(mobileSelectedStage);
          setIsAddDealOpen(true);
        }}
        className="flex md:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-full items-center justify-center shadow-lg active:scale-95 transition-all border-none cursor-pointer"
      >
        <Plus size={26} />
      </button> */}

      {/* MOBILE FILTERS BOTTOM SHEET */}
      {isMobileFiltersOpen && (
        <div className="flex md:hidden fixed inset-0 z-9990 flex-col justify-end bg-black/40 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
          <div
            className="absolute inset-0"
            onClick={() => setIsMobileFiltersOpen(false)}
          ></div>

          <div className="relative w-full bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto flex flex-col z-9995 animate-[slideUp_0.25s_ease-out] pb-6">
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto my-3 shrink-0"></div>

            <div className="px-5 py-2 flex items-center justify-between border-b border-gray-100 shrink-0">
              <h3 className="text-sm font-bold text-slate-800 m-0">
                Filter & Sort Deals
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="text-gray-400 hover:text-gray-650 bg-gray-50 border-none cursor-pointer p-1.5 rounded-full"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 overflow-y-auto">
              {/* Agent Filter */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Assigned Agent
                </label>
                <select
                  value={selectedAgentFilter}
                  onChange={(e) => setSelectedAgentFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
                >
                  <option value="all">All Agents</option>
                  {getSalespeopleList().map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Filter */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Follow-up Date
                </label>
                <select
                  value={selectedDateFilter}
                  onChange={(e) => setSelectedDateFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
                >
                  <option value="all">All Dates</option>
                  <option value="this-week">This Week</option>
                  <option value="this-month">This Month</option>
                </select>
              </div>

              {/* Sort By */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Sort Order
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 font-medium"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="value">Highest Value</option>
                  <option value="days">Days in Stage</option>
                </select>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-3 shrink-0 bg-white">
              <button
                type="button"
                onClick={() => {
                  setSelectedAgentFilter("all");
                  setSelectedDateFilter("all");
                  setSortBy("newest");
                }}
                className="flex-1 py-3 border border-gray-205 hover:bg-gray-50 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="flex-1 py-3 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE LEAD PROFILE DETAILS BOTTOM SHEET */}
      {activeDetailLead && (
        <div className="flex md:hidden fixed inset-0 z-9990 flex-col justify-end bg-black/40 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
          <div
            className="absolute inset-0"
            onClick={() => setActiveDetailLead(null)}
          ></div>

          <div className="relative w-full bg-white rounded-t-2xl shadow-2xl max-h-[85vh] overflow-y-auto flex flex-col z-9995 animate-[slideUp_0.25s_ease-out] pb-6">
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto my-3 shrink-0"></div>

            <div className="px-5 py-2 flex items-center justify-between border-b border-gray-100 shrink-0 bg-white">
              <div>
                <span className="text-[9px] font-bold tracking-wider uppercase text-gray-400 block">
                  Project Details
                </span>
                <h3 className="text-sm font-bold text-slate-800 m-0 mt-0.5">
                  {activeDetailLead.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDetailLead(null)}
                className="text-gray-400 hover:text-gray-650 bg-gray-50 border-none cursor-pointer p-1.5 rounded-full"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-5 overflow-y-auto">
              {/* Customer fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Phone
                  </span>
                  <span className="text-xs text-gray-700 mt-1 font-semibold">
                    {activeDetailLead.phone}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    City
                  </span>
                  <span className="text-xs text-gray-700 mt-1 font-semibold">
                    {activeDetailLead.city?.name || "N/A"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Acquisition Source
                  </span>
                  <span className="text-xs text-gray-700 mt-1 font-semibold capitalize">
                    {activeDetailLead.source?.toLowerCase().replace("_", " ")}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Project Value
                  </span>
                  <span className="text-xs text-slate-850 mt-1 font-bold">
                    ₹{getProjectValue(activeDetailLead).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex flex-col gap-4">
                {/* Assigned Staff (Salesperson) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Assigned Salesperson
                  </span>
                  <select
                    value={activeDetailLead.assignedUserId || ""}
                    onChange={(e) =>
                      handleUpdateSalesperson(
                        activeDetailLead.id,
                        e.target.value,
                      )
                    }
                    className="px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50 outline-none text-xs text-gray-800 font-medium"
                  >
                    <option value="">Unassigned</option>
                    {getSalespeopleList().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Current Pipeline Stage */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                    Current Pipeline Stage
                  </span>
                  <select
                    value={activeDetailLead.currentStage}
                    onChange={(e) => {
                      const toStage = e.target.value;
                      if (toStage === activeDetailLead.currentStage) return;
                      const perm = checkClientPermission(
                        currentUser,
                        activeDetailLead,
                        // activeDetailLead.currentStage,
                        // toStage,
                      );
                      if (!perm.allowed) {
                        triggerToast(
                          perm.reason || "Transition not allowed.",
                          "error",
                        );
                      } else {
                        setPendingTransition({
                          customer: activeDetailLead,
                          fromStage: activeDetailLead.currentStage,
                          toStage: toStage,
                        });
                        setTransitionNote("");
                        setNotifyAssignedUser(false);
                      }
                    }}
                    className="px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50 outline-none text-xs text-gray-800 font-medium cursor-pointer"
                  >
                    {STAGE_CONFIGS.map((stg) => {
                      const perm = checkClientPermission(
                        currentUser,
                        activeDetailLead,
                        // activeDetailLead.currentStage,
                        // stg.id,
                      );
                      return (
                        <option
                          key={stg.id}
                          value={stg.id}
                          disabled={!perm.allowed}
                        >
                          {stg.name} {!perm.allowed ? `(${perm.reason})` : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRANSITION CONFIRMATION MODAL */}
      {pendingTransition && (
        <div className="fixed inset-0 z-9999 flex items-start md:items-center justify-center overflow-y-auto p-3 md:p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
          <div className="w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] md:max-h-[calc(100vh-2rem)] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 m-0">
                Confirm Stage Transition
              </h3>
              <button
                onClick={() => {
                  setPendingTransition(null);
                  setTransitionNote("");
                  setReconciliationRows([]);
                }}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-4">
              <div className="text-xs text-gray-500">
                You are moving{" "}
                <span className="font-bold text-slate-800">
                  {pendingTransition.customer.name}
                </span>
                :
              </div>

              <div className="flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 border border-gray-200 rounded-lg">
                <span className="text-xs font-bold text-gray-600">
                  {STAGE_CONFIGS.find(
                    (s) => s.id === pendingTransition.fromStage,
                  )?.name || pendingTransition.fromStage}
                </span>
                <span className="text-gray-450 font-bold">→</span>
                <span className="text-xs font-bold text-emerald-700">
                  {STAGE_CONFIGS.find((s) => s.id === pendingTransition.toStage)
                    ?.name || pendingTransition.toStage}
                </span>
              </div>

              {isReconciliationTransition && (
                <div className="rounded-xl border border-red-100 bg-red-50/40 p-3 flex flex-col gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-red-800 m-0">
                      Material Reconciliation
                    </h4>
                    <p className="text-[11px] text-red-700/80 mt-1 leading-5">
                      Check whether issued materials were left out or whether
                      extra materials were used during installation.
                    </p>
                  </div>

                  {isLoadingReconciliation ? (
                    <div className="py-6 text-center text-xs font-semibold text-gray-500">
                      Loading issued materials...
                    </div>
                  ) : reconciliationRows.length === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                      No issued materials found for this project. Issue
                      materials before moving to reconciliation.
                    </div>
                  ) : (
                    <div className="max-h-56 md:max-h-72 overflow-auto rounded-lg border border-gray-200 bg-white">
                      <table className="min-w-170 w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase text-gray-400">
                              Material
                            </th>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase text-gray-400">
                              Issued
                            </th>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase text-gray-400">
                              Used
                            </th>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase text-gray-400">
                              Result
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                          {reconciliationRows.map((row) => {
                            const issuedQty = Number(row.issuedQty);
                            const usedQty = Number(row.usedQty || 0);
                            const leftOutQty = Math.max(issuedQty - usedQty, 0);
                            const extraUsedQty = Math.max(
                              usedQty - issuedQty,
                              0,
                            );

                            return (
                              <tr key={row.issueItemId}>
                                <td className="px-3 py-2 align-top">
                                  <div className="text-xs font-bold text-slate-800">
                                    {row.materialName}
                                  </div>
                                  <div className="text-[10px] text-gray-400 font-semibold mt-0.5">
                                    {row.brandName} • {row.categoryName}
                                  </div>
                                </td>

                                <td className="px-3 py-2 align-top text-xs font-bold text-gray-700 whitespace-nowrap">
                                  {issuedQty} {row.unit}
                                </td>

                                <td className="px-3 py-2 align-top">
                                  <input
                                    type="number"
                                    min="0"
                                    // step="0.01"
                                    value={row.usedQty}
                                    onChange={(e) =>
                                      updateReconciliationUsedQty(
                                        row.issueItemId,
                                        e.target.value,
                                      )
                                    }
                                    className="w-24 rounded-md border border-gray-200 px-2 py-1.5 text-xs font-semibold outline-none focus:border-[#A32D2D]"
                                  />
                                </td>

                                <td className="px-3 py-2 align-top">
                                  {extraUsedQty > 0 ? (
                                    <span className="inline-flex rounded bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700 border border-red-100 whitespace-nowrap">
                                      Extra used: {extraUsedQty} {row.unit}
                                    </span>
                                  ) : leftOutQty > 0 ? (
                                    <span className="inline-flex rounded bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700 border border-amber-100 whitespace-nowrap">
                                      Left out: {leftOutQty} {row.unit}
                                    </span>
                                  ) : (
                                    <span className="inline-flex rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-100 whitespace-nowrap">
                                      Exact usage
                                    </span>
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
              )}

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

              <label className="flex items-center gap-2 mt-1 cursor-pointer ">
                <input
                  type="checkbox"
                  checked={notifyAssignedUser}
                  onChange={(e) => setNotifyAssignedUser(e.target.checked)}
                  className="rounded border-gray-300 text-[#A32D2D] focus:ring-[#A32D2D] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-gray-600 font-medium">
                  Notify assigned salesperson about this move
                </span>
              </label>
            </div>

            <div className="shrink-0 px-4 md:px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPendingTransition(null);
                  setTransitionNote("");
                  setReconciliationRows([]);
                }}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  transitionNote.trim().length < 10 ||
                  isSubmittingTransition ||
                  isLoadingReconciliation ||
                  (isReconciliationTransition &&
                    reconciliationRows.length === 0)
                }
                onClick={handleConfirmTransition}
                className="px-4 py-2 bg-[#A32D2D] hover:bg-[#852525] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs transition-all flex items-center gap-1.5"
              >
                {isSubmittingTransition ? "Moving..." : "Confirm Move"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER — DIARY / TIMELINE SIDE DRAWER */}
      {activeTimelineCustomer && (
        <div className="hidden md:flex fixed inset-0 z-9990 justify-end">
          <div
            className="absolute inset-0 bg-black/25 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
            onClick={() => setActiveTimelineCustomer(null)}
          ></div>

          <div className="relative w-full max-w-md h-full bg-white border-l border-gray-250 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400 block">
                  Project Diary & Log
                </span>
                <h3 className="text-sm font-bold text-slate-800 m-0 mt-0.5">
                  Timeline: {activeTimelineCustomer.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTimelineCustomer(null)}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1.5 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 scrollbar-none">
              {!activeTimelineCustomer.pipelineHistory ||
              activeTimelineCustomer.pipelineHistory.length === 0 ? (
                <div className="text-center py-10 text-xs text-gray-400 font-medium">
                  No timeline logs recorded for this customer.
                </div>
              ) : (
                <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 flex flex-col gap-6.5 py-2">
                  {activeTimelineCustomer.pipelineHistory.map((item: any) => {
                    const fromStageConf = STAGE_CONFIGS.find(
                      (s) => s.id === item.fromStage,
                    );
                    const toStageConf = STAGE_CONFIGS.find(
                      (s) => s.id === item.toStage,
                    );

                    return (
                      <div key={item.id} className="relative">
                        {/* Timeline Bullet node */}
                        <div
                          style={{
                            backgroundColor: toStageConf?.color || "#A32D2D",
                          }}
                          className="absolute left-[-26.5px] top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-xs"
                        ></div>

                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.fromStage ? (
                              <>
                                <span className="text-xs font-bold text-gray-600 bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded">
                                  {fromStageConf?.name || item.fromStage}
                                </span>
                                <span className="text-gray-400 font-semibold">
                                  →
                                </span>
                              </>
                            ) : null}
                            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-150 px-1.5 py-0.5 rounded">
                              {toStageConf?.name || item.toStage}
                            </span>
                          </div>

                          <div className="text-[10px] text-gray-400 font-bold flex items-center gap-1.5">
                            <span>
                              Changed by {item.changedBy?.name || "System"}
                            </span>
                            <span className="bg-gray-100 text-gray-500 px-1 py-0.2 rounded uppercase font-bold text-[8.5px]">
                              {item.changedBy?.role || "USER"}
                            </span>
                            <span>•</span>
                            <span>
                              {new Date(item.changedAt).toLocaleString("en-IN")}
                            </span>
                          </div>

                          {item.note && (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-650 italic mt-1 wrap-break-words font-medium">
                              &quot;{item.note}&quot;
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-end bg-white shrink-0">
              <button
                type="button"
                onClick={() => setActiveTimelineCustomer(null)}
                className="px-5 py-2 bg-[#A32D2D] hover:bg-[#852525] text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs hover:shadow-sm transition-all"
              >
                Close Diary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER — LEAD PROFILE SIDE DRAWER */}
      {activeDetailLead && (
        <div className="hidden md:flex fixed inset-0 z-9990 justify-end">
          {/* Drawer backdrop overlay */}
          <div
            className="absolute inset-0 bg-black/25 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out]"
            onClick={() => setActiveDetailLead(null)}
          ></div>

          {/* Drawer Panel */}
          <div className="relative w-full max-w-md h-full bg-white border-l border-gray-250 shadow-2xl flex flex-col z-9995 animate-[slideLeft_0.25s_ease-out]">
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
              <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
                Customer Details Panel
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
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border border-gray-200 bg-[#E0F2FE] text-[#0369A1]">
                  {getInitials(activeDetailLead.name)}
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-gray-800 m-0 truncate tracking-tight">
                    {activeDetailLead.name}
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
                  value={activeDetailLead.currentStage}
                  onChange={(e) => {
                    const toStage = e.target.value;
                    if (toStage === activeDetailLead.currentStage) return;
                    const perm = checkClientPermission(
                      currentUser,
                      activeDetailLead,
                      // activeDetailLead.currentStage,
                      // toStage,
                    );
                    if (!perm.allowed) {
                      triggerToast(
                        perm.reason || "Transition not allowed.",
                        "error",
                      );
                    } else {
                      setPendingTransition({
                        customer: activeDetailLead,
                        fromStage: activeDetailLead.currentStage,
                        toStage: toStage,
                      });
                      setTransitionNote("");
                      setNotifyAssignedUser(false);
                    }
                  }}
                  className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
                >
                  {STAGE_CONFIGS.map((stg) => {
                    const perm = checkClientPermission(
                      currentUser,
                      activeDetailLead,
                      // activeDetailLead.currentStage,
                      // stg.id,
                    );
                    return (
                      <option
                        key={stg.id}
                        value={stg.id}
                        disabled={!perm.allowed}
                      >
                        {stg.name} {!perm.allowed ? `(${perm.reason})` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Quick Details Fields list */}
              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 uppercase m-0">
                  Assignments & Details
                </h4>

                {/* Field Location/City */}
                <div className="flex items-start gap-3.5 text-xs">
                  <MapPin size={15} className="text-gray-400 shrink-0 mt-2" />
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Assigned City
                    </span>
                    <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
                      {activeDetailLead.city?.name || "No City Assigned"}
                    </div>
                  </div>
                </div>

                {/* Field System Size */}
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
                    kW
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      System Size
                    </span>
                    <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
                      {activeDetailLead.projects?.[0]
                        ? `${activeDetailLead.projects[0].systemKw} kW`
                        : "N/A"}
                    </div>
                  </div>
                </div>

                {/* Project Value */}
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
                    ₹
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Project Value
                    </span>
                    <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium ">
                      ₹
                      {getProjectValue(activeDetailLead).toLocaleString(
                        "en-IN",
                      )}
                    </div>
                  </div>
                </div>

                {/* Field Assigned Salesperson */}
                <div className="flex items-start gap-3.5 text-xs">
                  <User size={15} className="text-gray-400 shrink-0 mt-2" />
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Assigned Agent (Sales)
                    </span>
                    <select
                      value={activeDetailLead.assignedUserId || ""}
                      onChange={(e) =>
                        handleUpdateSalesperson(
                          activeDetailLead.id,
                          e.target.value,
                        )
                      }
                      className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
                    >
                      <option value="">Unassigned</option>
                      {getSalespeopleList().map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Field Assigned Site Engineer (only visible if project exists) */}
                {activeDetailLead.projects?.[0] && (
                  <div className="flex items-start gap-3.5 text-xs">
                    <Wrench size={15} className="text-gray-400 shrink-0 mt-2" />
                    <div className="flex flex-col flex-1">
                      <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Site Engineer
                      </span>
                      <select
                        value={
                          activeDetailLead.projects[0].assignedEngineerId || ""
                        }
                        onChange={(e) =>
                          handleUpdateEngineer(
                            activeDetailLead.projects[0].id,
                            e.target.value,
                          )
                        }
                        className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50/40 outline-none text-xs text-gray-800 focus:bg-white focus:border-[#1d6fa4] transition-all font-medium cursor-pointer"
                      >
                        <option value="">Unassigned</option>
                        {engineers.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Field Acquisition Source */}
                <div className="flex items-start gap-3.5 text-xs">
                  <div className="text-gray-400 shrink-0 font-bold w-3.5 text-center mt-2 ">
                    src
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      Acquisition Source
                    </span>
                    <div className="px-3 py-2 border border-gray-100 rounded-lg bg-gray-50 text-xs text-gray-600 font-medium  capitalize">
                      {activeDetailLead.source?.toLowerCase().replace("_", " ")}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Actions Footer */}
            <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between bg-white shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTimelineCustomer(activeDetailLead);
                }}
                className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white shadow-xs"
              >
                <BookOpen size={13} />
                View Diary
              </button>

              <div className="flex gap-2">
                {canManagePipeline && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteLead(
                        activeDetailLead.id,
                        activeDetailLead.name,
                      )
                    }
                    className="px-3.5 py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white shadow-xs"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                )}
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
        </div>
      )}

      {/* ADD LEAD MODAL */}
      {isAddDealOpen && (
        <div className="fixed inset-0 z-9999 flex items-start md:items-center justify-center overflow-y-auto p-3 md:p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
          <form
            onSubmit={handleAddDealSubmit}
            className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col z-50 animate-[zoomIn_0.18s_ease-out]"
          >
            <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 m-0">
                Add Customer Deal
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDealOpen(false)}
                className="text-gray-400 hover:text-gray-650 bg-transparent border-none cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Client Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="Enter client full name..."
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addPhone}
                    onChange={(e) => setAddPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  placeholder="e.g. client@gmail.com"
                  className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    City <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={addCityId}
                    onChange={(e) => setAddCityId(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
                  >
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Assigned Agent (Sales) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={addAssignedUserId}
                    onChange={(e) => setAddAssignedUserId(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
                  >
                    {getSalespeopleList().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div> */}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Acquisition Source <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={addSource}
                    onChange={(e) => setAddSource(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
                  >
                    {LEAD_SOURCES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Pipeline Stage <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={addStage}
                    onChange={(e) => setAddStage(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-xs text-gray-800 focus:border-[#1d6fa4] font-medium cursor-pointer"
                  >
                    {STAGE_CONFIGS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-4 md:px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddDealOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-lg font-bold text-xs bg-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-[#A32D2D] hover:bg-[#852525] disabled:bg-gray-250 text-white rounded-lg font-bold text-xs border-none cursor-pointer shadow-xs transition-all"
              >
                {isSubmitting ? "Adding..." : "Add Deal"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STICKY HORIZONTAL SCROLLBAR */}
      {viewMode === "kanban" && (
        <div
          ref={dummyScrollbarRef}
          className="fixed bottom-0 z-40 bg-white/95 backdrop-blur-[2px] border-t border-gray-200 overflow-x-auto  custom-sticky-scrollbar"
          style={{
            display: "none",
            height: "10px",
          }}
        >
          <div ref={dummySpacerRef} style={{ height: "1px" }}></div>
        </div>
      )}

      {/* TOAST SYSTEM CONTAINER */}
      <div className="fixed bottom-5 right-5 z-9999 flex flex-col gap-2.5 pointer-events-none">
        {toasts.map((t) => {
          let bg = "bg-white border-emerald-200 text-emerald-800";
          if (t.type === "error") bg = "bg-red-50 border-red-200 text-red-800";
          else if (t.type === "warning")
            bg = "bg-amber-50 border-amber-200 text-amber-800";

          return (
            <div
              key={t.id}
              className={`px-4 py-3 border rounded-lg shadow-lg flex items-center gap-2 text-xs font-semibold pointer-events-auto animate-[fadeIn_0.15s_ease-out] ${bg}`}
            >
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>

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
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes slideLeft {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes zoomIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
