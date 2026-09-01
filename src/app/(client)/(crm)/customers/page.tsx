/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   Building2,
//   CircleX,
//   Download,
//   Loader2,
//   MapPin,
//   Pencil,
//   RotateCcw,
//   Save,
//   Search,
//   UserCheck,
//   Users,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { toast } from "sonner";

// interface CustomerUser {
//   id: string;
//   name: string;
//   role: string;
// }

// interface CustomerCity {
//   id: string;
//   name: string;
// }

// interface CustomerOption {
//   id: string;
//   name: string;
// }

// interface CustomerProject {
//   id: string;
//   projectCode: string;
//   projectName: string;
//   status: string;
//   createdAt: string;
//   assignedEngineer: CustomerUser | null;
// }

// interface Customer {
//   id: string;
//   name: string;
//   phone: string;
//   email: string | null;
//   address: string | null;
//   state: string | null;
//   pincode: string | null;
//   source: string;
//   currentStage: string;
//   createdAt: string;
//   updatedAt: string;
//   convertedToProjectAt: string | null;
//   lostAt: string | null;

//   city: CustomerCity;

//   assignedUser: CustomerUser;

//   cityAdmin: CustomerUser | null;

//   siteAssessor: CustomerUser | null;

//   siteEngineer: CustomerUser | null;

//   channelPartner: CustomerOption | null;

//   scheme: CustomerOption | null;

//   projects: CustomerProject[];
// }

// interface CurrentUser {
//   id: string;
//   role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER" | "SITE_ASSESSOR";
// }

// const SOURCE_LABELS: Record<string, string> = {
//   FACEBOOK: "Facebook",
//   INSTAGRAM: "Instagram",
//   WHATSAPP: "WhatsApp",
//   REFERRAL: "Referral",
//   CHANNEL_PARTNER: "Channel Partner",
//   INDIAMART: "IndiaMART",
//   JUSTDIAL: "Justdial",
//   WALK_IN: "Walk-In",
//   OTHER: "Other",
// };

// const STAGE_LABELS: Record<string, string> = {
//   LEAD_REGISTRATION: "Lead Registration",
//   QUALIFIED: "Qualified",
//   SITE_VISIT_SCHEDULED: "Site Visit Scheduled",
//   SITE_VISIT_COMPLETED: "Site Visit Completed",
//   QUOTATION_DRAFTED: "Quotation Drafted",
//   QUOTATION_APPROVED: "Quotation Approved",
//   INVOICE_GENERATED: "Invoice Generated",
//   PAYMENT_RECEIVED: "Payment Received",
//   INSTALLATION_IN_PROGRESS: "Installation In Progress",
//   INSTALLATION_COMPLETED: "Installation Completed",
//   RECONCILIATION_PENDING: "Reconciliation Pending",
//   SERVICE_MAINTENANCE: "Service & Maintenance",
//   LOST: "Lost",
// };

// function getErrorMessage(error: unknown) {
//   return error instanceof Error ? error.message : "Something went wrong";
// }

// function formatDate(date: string) {
//   return new Date(date).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function getStageBadgeClasses(stage: string) {
//   switch (stage) {
//     case "LEAD_REGISTRATION":
//       return "border-blue-200 bg-blue-50 text-blue-700";

//     case "QUALIFIED":
//       return "border-cyan-200 bg-cyan-50 text-cyan-700";

//     case "SITE_VISIT_SCHEDULED":
//     case "SITE_VISIT_COMPLETED":
//       return "border-violet-200 bg-violet-50 text-violet-700";

//     case "QUOTATION_DRAFTED":
//     case "QUOTATION_APPROVED":
//       return "border-indigo-200 bg-indigo-50 text-indigo-700";

//     case "INVOICE_GENERATED":
//     case "PAYMENT_RECEIVED":
//       return "border-emerald-200 bg-emerald-50 text-emerald-700";

//     case "INSTALLATION_IN_PROGRESS":
//       return "border-amber-200 bg-amber-50 text-amber-700";

//     case "INSTALLATION_COMPLETED":
//     case "SERVICE_MAINTENANCE":
//       return "border-green-200 bg-green-50 text-green-700";

//     case "RECONCILIATION_PENDING":
//       return "border-orange-200 bg-orange-50 text-orange-700";

//     case "LOST":
//       return "border-red-200 bg-red-50 text-red-700";

//     default:
//       return "border-gray-200 bg-gray-50 text-gray-700";
//   }
// }

// function getSourceBadgeClasses(source: string) {
//   switch (source) {
//     case "FACEBOOK":
//       return "border-blue-100 bg-blue-50 text-blue-700";

//     case "INSTAGRAM":
//       return "border-pink-100 bg-pink-50 text-pink-700";

//     case "WHATSAPP":
//       return "border-emerald-100 bg-emerald-50 text-emerald-700";

//     case "REFERRAL":
//       return "border-teal-100 bg-teal-50 text-teal-700";

//     case "CHANNEL_PARTNER":
//       return "border-sky-100 bg-sky-50 text-sky-700";

//     case "INDIAMART":
//       return "border-orange-100 bg-orange-50 text-orange-700";

//     case "JUSTDIAL":
//       return "border-indigo-100 bg-indigo-50 text-indigo-700";

//     default:
//       return "border-gray-100 bg-gray-50 text-gray-700";
//   }
// }

// function SummaryCard({
//   title,
//   value,
//   icon: Icon,
//   iconClassName,
// }: {
//   title: string;
//   value: string;
//   icon: LucideIcon;
//   iconClassName: string;
// }) {
//   return (
//     <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
//       <div>
//         <p className="text-xs font-medium text-gray-400">{title}</p>

//         <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
//       </div>

//       <div
//         className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
//       >
//         <Icon size={20} />
//       </div>
//     </div>
//   );
// }

// function FilterSelect({
//   value,
//   onChange,
//   options,
//   className = "",
// }: {
//   value: string;
//   onChange: (value: string) => void;
//   options: Array<{
//     value: string;
//     label: string;
//   }>;
//   className?: string;
// }) {
//   return (
//     <select
//       value={value}
//       onChange={(event) => onChange(event.target.value)}
//       className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white ${className}`}
//     >
//       {options.map((option) => (
//         <option key={option.value} value={option.value}>
//           {option.label}
//         </option>
//       ))}
//     </select>
//   );
// }

// function DetailItem({
//   label,
//   value,
// }: {
//   label: string;
//   value: string | null | undefined;
// }) {
//   return (
//     <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//       <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
//         {label}
//       </p>

//       <p className="mt-1 text-xs font-semibold text-gray-800">{value || "-"}</p>
//     </div>
//   );
// }

// export default function CustomersPage() {
//   const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [isExporting, setIsExporting] = useState(false);

//   const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
//   const [isEditing, setIsEditing] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [showDiscardModal, setShowDiscardModal] = useState(false);

//   const [editOptions, setEditOptions] = useState<{
//     cities: CustomerCity[];
//     cityAdmins: CustomerUser[];
//     siteAssessors: CustomerUser[];
//     siteEngineers: CustomerUser[];
//     channelPartners: CustomerOption[];
//     schemes: CustomerOption[];
//   } | null>(null);
//   const [isOptionsLoading, setIsOptionsLoading] = useState(false);

//   const [editForm, setEditForm] = useState({
//     name: "",
//     phone: "",
//     email: "",
//     address: "",
//     cityId: "",
//     source: "",
//     assignedUserId: "",
//     siteAssessorId: "",
//     siteEngineerId: "",
//     channelPartnerId: "",
//     schemeId: "",
//   });

//   const [searchQuery, setSearchQuery] = useState("");
//   const [cityFilter, setCityFilter] = useState("all");
//   const [stageFilter, setStageFilter] = useState("all");
//   const [sourceFilter, setSourceFilter] = useState("all");
//   const [cityAdminFilter, setCityAdminFilter] = useState("all");
//   const [siteAssessorFilter, setSiteAssessorFilter] = useState("all");
//   const [siteEngineerFilter, setSiteEngineerFilter] = useState("all");
//   const [channelPartnerFilter, setChannelPartnerFilter] = useState("all");
//   const [schemeFilter, setSchemeFilter] = useState("all");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");

//   const fetchCustomers = useCallback(async () => {
//     const response = await fetch("/api/customers", {
//       method: "GET",
//       cache: "no-store",
//     });

//     const payload = (await response.json()) as Customer[] | { error?: string };

//     if (!response.ok) {
//       throw new Error(
//         !Array.isArray(payload) && payload.error
//           ? payload.error
//           : "Failed to fetch customers",
//       );
//     }

//     setCustomers(Array.isArray(payload) ? payload : []);
//   }, []);

//   useEffect(() => {
//     let isMounted = true;

//     async function loadData() {
//       try {
//         const profileResponse = await fetch("/api/auth/me", {
//           cache: "no-store",
//         });

//         const profile = (await profileResponse.json()) as CurrentUser;

//         if (
//           !profileResponse.ok ||
//           !["SUPER_ADMIN", "CITY_ADMIN"].includes(profile.role)
//         ) {
//           window.location.replace("/dashboard");
//           return;
//         }

//         const response = await fetch("/api/customers", {
//           cache: "no-store",
//         });

//         const payload = (await response.json()) as Customer[] | { error?: string };

//         if (!response.ok) {
//           throw new Error(
//             !Array.isArray(payload) && payload.error
//               ? payload.error
//               : "Failed to fetch customers",
//           );
//         }

//         if (isMounted) {
//           setCurrentUser(profile);
//           setCustomers(Array.isArray(payload) ? payload : []);
//         }
//       } catch (error) {
//         toast.error(getErrorMessage(error));
//       } finally {
//         if (isMounted) {
//           setIsLoading(false);
//         }
//       }
//     }

//     void loadData();

//     return () => {
//       isMounted = false;
//     };
//   }, []);

//   const cities = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.city)
//           .map((customer) => [customer.city.id, customer.city]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const cityAdmins = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.cityAdmin)
//           .map((customer) => [customer.cityAdmin!.id, customer.cityAdmin!]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const siteAssessors = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.siteAssessor)
//           .map((customer) => [customer.siteAssessor!.id, customer.siteAssessor!]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const siteEngineers = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.siteEngineer)
//           .map((customer) => [customer.siteEngineer!.id, customer.siteEngineer!]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const channelPartners = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.channelPartner)
//           .map((customer) => [customer.channelPartner!.id, customer.channelPartner!]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const schemes = useMemo(() => {
//     return Array.from(
//       new Map(
//         customers
//           .filter((customer) => customer.scheme)
//           .map((customer) => [customer.scheme!.id, customer.scheme!]),
//       ).values(),
//     ).sort((a, b) => a.name.localeCompare(b.name));
//   }, [customers]);

//   const filteredCustomers = useMemo(() => {
//     const normalizedSearch = searchQuery.trim().toLowerCase();

//     return customers.filter((customer) => {
//       const createdDate = customer.createdAt.slice(0, 10);

//       const matchesSearch =
//         !normalizedSearch ||
//         customer.name.toLowerCase().includes(normalizedSearch) ||
//         customer.phone.toLowerCase().includes(normalizedSearch) ||
//         (customer.email ?? "").toLowerCase().includes(normalizedSearch) ||
//         (customer.address ?? "").toLowerCase().includes(normalizedSearch) ||
//         (customer.state ?? "").toLowerCase().includes(normalizedSearch) ||
//         (customer.pincode ?? "").toLowerCase().includes(normalizedSearch) ||
//         customer.city.name.toLowerCase().includes(normalizedSearch);

//       const matchesCity = cityFilter === "all" || customer.city.id === cityFilter;

//       const matchesStage = stageFilter === "all" || customer.currentStage === stageFilter;

//       const matchesSource = sourceFilter === "all" || customer.source === sourceFilter;

//       const matchesCityAdmin =
//         cityAdminFilter === "all" ||
//         (cityAdminFilter === "unassigned" && !customer.cityAdmin) ||
//         customer.cityAdmin?.id === cityAdminFilter;

//       const matchesSiteAssessor =
//         siteAssessorFilter === "all" ||
//         (siteAssessorFilter === "unassigned" && !customer.siteAssessor) ||
//         customer.siteAssessor?.id === siteAssessorFilter;

//       const matchesSiteEngineer =
//         siteEngineerFilter === "all" ||
//         (siteEngineerFilter === "unassigned" && !customer.siteEngineer) ||
//         customer.siteEngineer?.id === siteEngineerFilter;

//       const matchesChannelPartner =
//         channelPartnerFilter === "all" ||
//         (channelPartnerFilter === "unassigned" && !customer.channelPartner) ||
//         customer.channelPartner?.id === channelPartnerFilter;

//       const matchesScheme =
//         schemeFilter === "all" ||
//         (schemeFilter === "unassigned" && !customer.scheme) ||
//         customer.scheme?.id === schemeFilter;

//       const matchesDateFrom = !dateFrom || createdDate >= dateFrom;
//       const matchesDateTo = !dateTo || createdDate <= dateTo;

//       return (
//         matchesSearch &&
//         matchesCity &&
//         matchesStage &&
//         matchesSource &&
//         matchesCityAdmin &&
//         matchesSiteAssessor &&
//         matchesSiteEngineer &&
//         matchesChannelPartner &&
//         matchesScheme &&
//         matchesDateFrom &&
//         matchesDateTo
//       );
//     });
//   }, [
//     customers,
//     searchQuery,
//     cityFilter,
//     stageFilter,
//     sourceFilter,
//     cityAdminFilter,
//     siteAssessorFilter,
//     siteEngineerFilter,
//     channelPartnerFilter,
//     schemeFilter,
//     dateFrom,
//     dateTo,
//   ]);

//   const summary = useMemo(() => {
//     return customers.reduce(
//       (result, customer) => {
//         result.totalCustomers += 1;

//         if (customer.currentStage === "LOST") {
//           result.lostCustomers += 1;
//         } else {
//           result.activeCustomers += 1;
//         }

//         if (customer.convertedToProjectAt || customer.projects.length > 0) {
//           result.convertedCustomers += 1;
//         }

//         return result;
//       },
//       {
//         totalCustomers: 0,
//         activeCustomers: 0,
//         convertedCustomers: 0,
//         lostCustomers: 0,
//       },
//     );
//   }, [customers]);

//   function clearFilters() {
//     setSearchQuery("");
//     setCityFilter("all");
//     setStageFilter("all");
//     setSourceFilter("all");
//     setCityAdminFilter("all");
//     setSiteAssessorFilter("all");
//     setSiteEngineerFilter("all");
//     setChannelPartnerFilter("all");
//     setSchemeFilter("all");
//     setDateFrom("");
//     setDateTo("");
//   }

//   async function handleRefresh() {
//     setIsRefreshing(true);

//     try {
//       await fetchCustomers();
//       toast.success("Customers refreshed");
//     } catch (error) {
//       toast.error(getErrorMessage(error));
//     } finally {
//       setIsRefreshing(false);
//     }
//   }

//   async function handleExportExcel() {
//     if (isExporting) return;
//     setIsExporting(true);

//     try {
//       const params = new URLSearchParams();
//       if (searchQuery.trim()) params.set("search", searchQuery.trim());
//       if (cityFilter !== "all") params.set("city", cityFilter);
//       if (stageFilter !== "all") params.set("stage", stageFilter);
//       if (sourceFilter !== "all") params.set("source", sourceFilter);
//       if (cityAdminFilter !== "all") params.set("cityAdmin", cityAdminFilter);
//       if (siteAssessorFilter !== "all") params.set("siteAssessor", siteAssessorFilter);
//       if (siteEngineerFilter !== "all") params.set("siteEngineer", siteEngineerFilter);
//       if (channelPartnerFilter !== "all") params.set("channelPartner", channelPartnerFilter);
//       if (schemeFilter !== "all") params.set("scheme", schemeFilter);
//       if (dateFrom) params.set("dateFrom", dateFrom);
//       if (dateTo) params.set("dateTo", dateTo);

//       const response = await fetch(`/api/customers/export?${params.toString()}`, {
//         method: "GET",
//       });

//       if (!response.ok) {
//         if (response.status === 404) {
//           const data = (await response.json()) as { message?: string };
//           toast.error(data.message || "No customers found for the selected filters.");
//           return;
//         }
//         throw new Error("Unable to export customer data. Please try again.");
//       }

//       const blob = await response.blob();
//       const contentDisposition = response.headers.get("Content-Disposition");
//       let filename = "Fuji_Solar_Customers.xlsx";
//       if (contentDisposition) {
//         const match = contentDisposition.match(/filename="?([^"]+)"?/);
//         if (match && match[1]) {
//           filename = match[1];
//         }
//       }

//       const url = window.URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = filename;
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       window.URL.revokeObjectURL(url);

//       toast.success("Customer data exported successfully.");
//     } finally {
//       setIsExporting(false);
//     }
//   }

//   const fetchEditOptions = useCallback(async () => {
//     if (editOptions || isOptionsLoading) return;
//     setIsOptionsLoading(true);

//     try {
//       const response = await fetch("/api/customers/options", {
//         cache: "no-store",
//       });

//       if (!response.ok) {
//         throw new Error("Failed to load options");
//       }

//       const data = await response.json();
//       setEditOptions(data);
//     } catch (error) {
//       toast.error(getErrorMessage(error));
//     } finally {
//       setIsOptionsLoading(false);
//     }
//   }, [editOptions, isOptionsLoading]);

//   const populateEditForm = useCallback((customer: Customer) => {
//     setEditForm({
//       name: customer.name || "",
//       phone: customer.phone || "",
//       email: customer.email || "",
//       address: customer.address || "",
//       cityId: customer.city?.id || "",
//       source: customer.source || "",
//       assignedUserId: customer.cityAdmin?.id || customer.assignedUser?.id || "",
//       siteAssessorId: customer.siteAssessor?.id || "",
//       siteEngineerId: customer.siteEngineer?.id || "",
//       channelPartnerId: customer.channelPartner?.id || "",
//       schemeId: customer.scheme?.id || "",
//     });
//   }, []);

//   const handleStartEdit = useCallback(() => {
//     if (!selectedCustomer) return;
//     populateEditForm(selectedCustomer);
//     setIsEditing(true);
//     void fetchEditOptions();
//   }, [selectedCustomer, populateEditForm, fetchEditOptions]);

//   const isFormModified = useMemo(() => {
//     if (!selectedCustomer) return false;
//     return (
//       editForm.name !== (selectedCustomer.name || "") ||
//       editForm.phone !== (selectedCustomer.phone || "") ||
//       editForm.email !== (selectedCustomer.email || "") ||
//       editForm.address !== (selectedCustomer.address || "") ||
//       editForm.cityId !== (selectedCustomer.city?.id || "") ||
//       editForm.source !== (selectedCustomer.source || "") ||
//       editForm.assignedUserId !== (selectedCustomer.cityAdmin?.id || selectedCustomer.assignedUser?.id || "") ||
//       editForm.siteAssessorId !== (selectedCustomer.siteAssessor?.id || "") ||
//       editForm.siteEngineerId !== (selectedCustomer.siteEngineer?.id || "") ||
//       editForm.channelPartnerId !== (selectedCustomer.channelPartner?.id || "") ||
//       editForm.schemeId !== (selectedCustomer.scheme?.id || "")
//     );
//   }, [selectedCustomer, editForm]);

//   const handleCancelEdit = useCallback(() => {
//     if (isFormModified) {
//       setShowDiscardModal(true);
//     } else {
//       setIsEditing(false);
//     }
//   }, [isFormModified]);

//   const confirmDiscardEdit = useCallback(() => {
//     setShowDiscardModal(false);
//     setIsEditing(false);
//     if (selectedCustomer) {
//       populateEditForm(selectedCustomer);
//     }
//   }, [selectedCustomer, populateEditForm]);

//   const handleCloseModal = useCallback(() => {
//     if (isEditing && isFormModified) {
//       setShowDiscardModal(true);
//     } else {
//       setIsEditing(false);
//       setSelectedCustomer(null);
//     }
//   }, [isEditing, isFormModified]);

//   const handleSaveChanges = useCallback(async () => {
//     if (!selectedCustomer || isSaving) return;

//     if (!editForm.name.trim()) {
//       toast.error("Customer Name is required");
//       return;
//     }

//     if (!editForm.phone.trim()) {
//       toast.error("Phone number is required");
//       return;
//     }

//     setIsSaving(true);

//     try {
//       const response = await fetch(`/api/customers/${selectedCustomer.id}`, {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           name: editForm.name.trim(),
//           phone: editForm.phone.trim(),
//           email: editForm.email.trim() || null,
//           address: editForm.address.trim() || null,
//           cityId: editForm.cityId || undefined,
//           source: editForm.source || undefined,
//           assignedUserId: editForm.assignedUserId || undefined,
//           siteAssessorId: editForm.siteAssessorId || null,
//           siteEngineerId: editForm.siteEngineerId || null,
//           channelPartnerId: editForm.channelPartnerId || null,
//           schemeId: editForm.schemeId || null,
//         }),
//       });

//       const payload = await response.json();

//       if (!response.ok) {
//         throw new Error(payload.error || "Failed to update customer");
//       }

//       const updatedCustomer = payload as Customer;

//       setCustomers((prev) =>
//         prev.map((cust) => (cust.id === updatedCustomer.id ? updatedCustomer : cust))
//       );
//       setSelectedCustomer(updatedCustomer);
//       setIsEditing(false);
//       toast.success("Customer updated successfully.");
//     } catch (error) {
//       toast.error(getErrorMessage(error));
//     } finally {
//       setIsSaving(false);
//     }
//   }, [selectedCustomer, isSaving, editForm]);

//   return (
//     <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 md:pt-4">
//       <section className="flex flex-col gap-4">
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
//           <SummaryCard
//             title="Total Customers"
//             value={String(summary.totalCustomers)}
//             icon={Users}
//             iconClassName="bg-blue-50 text-blue-700"
//           />

//           <SummaryCard
//             title="Active Customers"
//             value={String(summary.activeCustomers)}
//             icon={UserCheck}
//             iconClassName="bg-emerald-50 text-emerald-700"
//           />

//           <SummaryCard
//             title="Converted Customers"
//             value={String(summary.convertedCustomers)}
//             icon={Building2}
//             iconClassName="bg-violet-50 text-violet-700"
//           />

//           <SummaryCard
//             title="Lost Customers"
//             value={String(summary.lostCustomers)}
//             icon={CircleX}
//             iconClassName="bg-red-50 text-red-700"
//           />
//         </div>

//         <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
//           <div className="flex flex-col gap-4 p-4">
//             <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
//               <div>
//                 <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
//                   Customers
//                 </h2>

//                 <span className="mt-1 block text-xs text-gray-400">
//                   View customers from all cities and pipeline stages
//                 </span>
//               </div>

//               <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
//                 <button
//                   type="button"
//                   onClick={() => void handleRefresh()}
//                   disabled={isRefreshing || isExporting}
//                   className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
//                   Refresh
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => void handleExportExcel()}
//                   disabled={isExporting || isRefreshing}
//                   className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1d6fa4] bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   {isExporting ? (
//                     <Loader2 size={14} className="animate-spin" />
//                   ) : (
//                     <Download size={14} />
//                   )}
//                   {isExporting ? "Exporting..." : "Export Excel"}
//                 </button>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-6">
//               <div className="relative md:col-span-2 xl:col-span-2">
//                 <Search
//                   size={14}
//                   className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
//                 />

//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(event) => setSearchQuery(event.target.value)}
//                   placeholder="Search name, phone, email, address or pincode..."
//                   className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
//                 />

//                 {searchQuery && (
//                   <button
//                     type="button"
//                     onClick={() => setSearchQuery("")}
//                     className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
//                     title="Clear search"
//                   >
//                     <X size={14} />
//                   </button>
//                 )}
//               </div>

//               <FilterSelect
//                 value={cityFilter}
//                 onChange={setCityFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Cities",
//                   },
//                   ...cities.map((city) => ({
//                     value: city.id,
//                     label: city.name,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={stageFilter}
//                 onChange={setStageFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Stages",
//                   },
//                   ...Object.entries(STAGE_LABELS).map(([value, label]) => ({
//                     value,
//                     label,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={sourceFilter}
//                 onChange={setSourceFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Sources",
//                   },
//                   ...Object.entries(SOURCE_LABELS).map(([value, label]) => ({
//                     value,
//                     label,
//                   })),
//                 ]}
//               />

//               <button
//                 type="button"
//                 onClick={clearFilters}
//                 className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
//               >
//                 <RotateCcw size={14} />
//                 Clear Filters
//               </button>

//               <FilterSelect
//                 value={cityAdminFilter}
//                 onChange={setCityAdminFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All City Admins",
//                   },
//                   {
//                     value: "unassigned",
//                     label: "No City Admin",
//                   },
//                   ...cityAdmins.map((user) => ({
//                     value: user.id,
//                     label: user.name,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={siteAssessorFilter}
//                 onChange={setSiteAssessorFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Site Assessors",
//                   },
//                   {
//                     value: "unassigned",
//                     label: "No Site Assessor",
//                   },
//                   ...siteAssessors.map((user) => ({
//                     value: user.id,
//                     label: user.name,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={siteEngineerFilter}
//                 onChange={setSiteEngineerFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Site Engineers",
//                   },
//                   {
//                     value: "unassigned",
//                     label: "No Site Engineer",
//                   },
//                   ...siteEngineers.map((user) => ({
//                     value: user.id,
//                     label: user.name,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={channelPartnerFilter}
//                 onChange={setChannelPartnerFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Channel Partners",
//                   },
//                   {
//                     value: "unassigned",
//                     label: "Direct Customers",
//                   },
//                   ...channelPartners.map((partner) => ({
//                     value: partner.id,
//                     label: partner.name,
//                   })),
//                 ]}
//               />

//               <FilterSelect
//                 value={schemeFilter}
//                 onChange={setSchemeFilter}
//                 options={[
//                   {
//                     value: "all",
//                     label: "All Schemes",
//                   },
//                   {
//                     value: "unassigned",
//                     label: "No Scheme",
//                   },
//                   ...schemes.map((scheme) => ({
//                     value: scheme.id,
//                     label: scheme.name,
//                   })),
//                 ]}
//               />

//               <div className="flex gap-2">
//                 <input
//                   type="date"
//                   value={dateFrom}
//                   onChange={(event) => setDateFrom(event.target.value)}
//                   className="h-8.5 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] focus:bg-white"
//                   title="Created date from"
//                 />

//                 <input
//                   type="date"
//                   value={dateTo}
//                   min={dateFrom || undefined}
//                   onChange={(event) => setDateTo(event.target.value)}
//                   className="h-8.5 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] focus:bg-white"
//                   title="Created date to"
//                 />
//               </div>
//             </div>

//             <div className="flex items-center justify-between gap-3">
//               <span className="text-xs font-medium text-gray-500">
//                 {filteredCustomers.length} customer records
//               </span>

//               <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
//                 <MapPin size={13} />
//                 All cities
//               </div>
//             </div>
//           </div>

//           <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
//             {isLoading ? (
//               <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
//                 <Loader2 className="mr-2 animate-spin" size={18} />
//                 Loading customers...
//               </div>
//             ) : filteredCustomers.length === 0 ? (
//               <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
//                 <Users size={30} className="mb-3 text-gray-300" />

//                 <span className="mb-1 text-xs font-medium text-gray-400">
//                   No customer records found
//                 </span>

//                 <span className="text-[11px] text-gray-400">
//                   Try changing or clearing the selected filters
//                 </span>
//               </div>
//             ) : (
//               <table className="w-full min-w-400 border-collapse text-left">
//                 <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
//                   <tr className="bg-gray-50/75 backdrop-blur-[2px]">
//                     {[
//                       "Customer",
//                       "Email",
//                       "City",
//                       "Lead Source",
//                       "Pipeline Stage",
//                       "City Admin",
//                       "Site Assessor",
//                       "Site Engineer",
//                       "Channel Partner",
//                       // "Scheme",
//                       "Created Date",
//                     ].map((heading) => (
//                       <th
//                         key={heading}
//                         className="min-w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
//                       >
//                         {heading}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-gray-100 bg-white">
//                   {filteredCustomers.map((customer) => (
//                     <tr
//                       key={customer.id}
//                       onClick={() => setSelectedCustomer(customer)}
//                       className="cursor-pointer transition-colors duration-150 hover:bg-gray-50/80"
//                     >
//                       <td className="px-4 py-3">
//                         <div className="min-w-48">
//                           <p className="text-nowrap text-sm font-semibold text-gray-900">
//                             {customer.name}
//                           </p>

//                           <p className="mt-1 text-nowrap text-[11px] font-medium text-gray-400">
//                             {customer.phone}
//                           </p>
//                         </div>
//                       </td>

//                       <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                         {customer.email || "-"}
//                       </td>

//                       <td className="px-4 py-3">
//                         <span className="inline-block text-nowrap rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
//                           {customer.city.name}
//                         </span>
//                       </td>

//                       <td className="px-4 py-3">
//                         <span
//                           className={`inline-block text-nowrap rounded-full border px-3 py-1 text-[10px] font-bold ${getSourceBadgeClasses(
//                             customer.source,
//                           )}`}
//                         >
//                           {SOURCE_LABELS[customer.source] || customer.source}
//                         </span>
//                       </td>

//                       <td className="px-4 py-3">
//                         <span
//                           className={`inline-block text-nowrap rounded-full border px-3 py-1 text-[10px] font-bold ${getStageBadgeClasses(
//                             customer.currentStage,
//                           )}`}
//                         >
//                           {STAGE_LABELS[customer.currentStage] || customer.currentStage}
//                         </span>
//                       </td>

//                       <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                         {customer.cityAdmin?.name || "-"}
//                       </td>

//                       <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                         {customer.siteAssessor?.name || "-"}
//                       </td>

//                       <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                         {customer.siteEngineer?.name || "-"}
//                       </td>

//                       <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                         {customer.channelPartner?.name || "-"}
//                       </td>

//                       {/* <td className="px-4 py-3 text-xs font-medium text-gray-600">
//                         {customer.scheme?.name || "-"}
//                       </td> */}

//                       <td className="px-4 py-3 text-nowrap text-[11px] font-semibold text-gray-500">
//                         {formatDate(customer.createdAt)}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         </div>
//       </section>

//       {selectedCustomer && (
//         <div
//           className="fixed inset-0 z-9999 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
//           onClick={handleCloseModal}
//         >
//           <div
//             className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-5 py-4">
//               <div>
//                 <h3 className="m-0 text-base font-bold text-gray-900">
//                   {isEditing ? "Edit Customer Details" : "Customer Details"}
//                 </h3>

//                 <p className="mt-1 text-xs text-gray-400">
//                   {isEditing
//                     ? "Update customer fields and assignments"
//                     : "Complete customer and assignment information"}
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={handleCloseModal}
//                 className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="flex-1 overflow-y-auto p-5">
//               {!isEditing ? (
//                 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//                   <DetailItem label="Customer Name" value={selectedCustomer.name} />
//                   <DetailItem label="Phone" value={selectedCustomer.phone} />
//                   <DetailItem label="Email" value={selectedCustomer.email} />
//                   <DetailItem label="City" value={selectedCustomer.city?.name} />
//                   <DetailItem
//                     label="Lead Source"
//                     value={
//                       SOURCE_LABELS[selectedCustomer.source] || selectedCustomer.source
//                     }
//                   />
//                   <DetailItem
//                     label="Pipeline Stage"
//                     value={
//                       STAGE_LABELS[selectedCustomer.currentStage] ||
//                       selectedCustomer.currentStage
//                     }
//                   />
//                   <DetailItem label="Address" value={selectedCustomer.address} />
//                   <DetailItem label="City Admin" value={selectedCustomer.cityAdmin?.name} />
//                   <DetailItem
//                     label="Site Assessor"
//                     value={selectedCustomer.siteAssessor?.name}
//                   />
//                   <DetailItem
//                     label="Site Engineer"
//                     value={selectedCustomer.siteEngineer?.name}
//                   />
//                   <DetailItem
//                     label="Channel Partner"
//                     value={selectedCustomer.channelPartner?.name}
//                   />
//                   <DetailItem
//                     label="Created Date"
//                     value={formatDate(selectedCustomer.createdAt)}
//                   />
//                   <DetailItem
//                     label="Updated Date"
//                     value={formatDate(selectedCustomer.updatedAt)}
//                   />
//                   <DetailItem
//                     label="Lost Date"
//                     value={
//                       selectedCustomer.lostAt ? formatDate(selectedCustomer.lostAt) : null
//                     }
//                   />
//                 </div>
//               ) : isOptionsLoading ? (
//                 <div className="flex items-center justify-center py-16 text-xs font-semibold text-gray-400">
//                   <Loader2 className="mr-2 animate-spin" size={18} />
//                   Loading edit options...
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Customer Name <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       value={editForm.name}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, name: e.target.value }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     />
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Phone <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       value={editForm.phone}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, phone: e.target.value }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     />
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Email
//                     </label>
//                     <input
//                       type="email"
//                       value={editForm.email}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, email: e.target.value }))
//                       }
//                       placeholder="example@gmail.com"
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     />
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       City
//                     </label>
//                     <select
//                       value={editForm.cityId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, cityId: e.target.value }))
//                       }
//                       disabled={currentUser?.role === "CITY_ADMIN"}
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4] disabled:bg-gray-100"
//                     >
//                       {(editOptions?.cities || cities).map((c) => (
//                         <option key={c.id} value={c.id}>
//                           {c.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Lead Source
//                     </label>
//                     <select
//                       value={editForm.source}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, source: e.target.value }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       {Object.entries(SOURCE_LABELS).map(([value, label]) => (
//                         <option key={value} value={value}>
//                           {label}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Pipeline Stage
//                     </label>
//                     <div className="mt-1.5 flex flex-col gap-1">
//                       <span
//                         className={`inline-block w-fit rounded-full border px-3 py-1 text-[10px] font-bold ${getStageBadgeClasses(
//                           selectedCustomer.currentStage,
//                         )}`}
//                       >
//                         {STAGE_LABELS[selectedCustomer.currentStage] ||
//                           selectedCustomer.currentStage}
//                       </span>
//                       <span className="text-[10px] italic text-gray-400">
//                         (Managed via Pipeline workflow)
//                       </span>
//                     </div>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 md:col-span-2">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Address
//                     </label>
//                     <input
//                       type="text"
//                       value={editForm.address}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({ ...prev, address: e.target.value }))
//                       }
//                       placeholder="Enter customer full address"
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     />
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       City Admin
//                     </label>
//                     <select
//                       value={editForm.assignedUserId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({
//                           ...prev,
//                           assignedUserId: e.target.value,
//                         }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       <option value="">Select City Admin</option>
//                       {(editOptions?.cityAdmins || cityAdmins).map((user) => (
//                         <option key={user.id} value={user.id}>
//                           {user.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Site Assessor
//                     </label>
//                     <select
//                       value={editForm.siteAssessorId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({
//                           ...prev,
//                           siteAssessorId: e.target.value,
//                         }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       <option value="">- Unassigned -</option>
//                       {(editOptions?.siteAssessors || siteAssessors).map((user) => (
//                         <option key={user.id} value={user.id}>
//                           {user.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Site Engineer
//                     </label>
//                     <select
//                       value={editForm.siteEngineerId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({
//                           ...prev,
//                           siteEngineerId: e.target.value,
//                         }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       <option value="">- Unassigned -</option>
//                       {(editOptions?.siteEngineers || siteEngineers).map((user) => (
//                         <option key={user.id} value={user.id}>
//                           {user.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Channel Partner
//                     </label>
//                     <select
//                       value={editForm.channelPartnerId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({
//                           ...prev,
//                           channelPartnerId: e.target.value,
//                         }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       <option value="">- Direct Customer -</option>
//                       {(editOptions?.channelPartners || channelPartners).map((partner) => (
//                         <option key={partner.id} value={partner.id}>
//                           {partner.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
//                     <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                       Scheme
//                     </label>
//                     <select
//                       value={editForm.schemeId}
//                       onChange={(e) =>
//                         setEditForm((prev) => ({
//                           ...prev,
//                           schemeId: e.target.value,
//                         }))
//                       }
//                       className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
//                     >
//                       <option value="">- No Scheme -</option>
//                       {(editOptions?.schemes || schemes).map((scheme) => (
//                         <option key={scheme.id} value={scheme.id}>
//                           {scheme.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <DetailItem
//                     label="Created Date"
//                     value={formatDate(selectedCustomer.createdAt)}
//                   />
//                 </div>
//               )}

//               <div className="mt-6 border-t border-gray-200 pt-5">
//                 <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
//                   Projects
//                 </h4>

//                 {selectedCustomer.projects.length === 0 ? (
//                   <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-5 text-center text-xs text-gray-400">
//                     No projects available
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto rounded-lg border border-gray-200">
//                     <table className="w-full min-w-150 border-collapse text-left">
//                       <thead className="border-b border-gray-200 bg-gray-50">
//                         <tr>
//                           <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                             Project Code
//                           </th>

//                           <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                             Project Name
//                           </th>

//                           <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                             Status
//                           </th>

//                           <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                             Site Engineer
//                           </th>

//                           <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                             Created Date
//                           </th>
//                         </tr>
//                       </thead>

//                       <tbody className="divide-y divide-gray-100">
//                         {selectedCustomer.projects.map((project) => (
//                           <tr key={project.id}>
//                             <td className="px-4 py-3 text-xs font-semibold text-gray-700">
//                               {project.projectCode || "-"}
//                             </td>

//                             <td className="px-4 py-3 text-xs font-medium text-gray-700">
//                               {project.projectName || "-"}
//                             </td>

//                             <td className="px-4 py-3 text-xs font-medium text-gray-700">
//                               {project.status || "-"}
//                             </td>

//                             <td className="px-4 py-3 text-xs font-medium text-gray-700">
//                               {project.assignedEngineer?.name || "-"}
//                             </td>

//                             <td className="px-4 py-3 text-xs font-medium text-gray-500">
//                               {formatDate(project.createdAt)}
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4">
//               {!isEditing ? (
//                 <>
//                   {["SUPER_ADMIN", "CITY_ADMIN"].includes(currentUser?.role || "") && (
//                     <button
//                       type="button"
//                       onClick={handleStartEdit}
//                       className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
//                     >
//                       <Pencil size={14} />
//                       Edit Customer
//                     </button>
//                   )}

//                   <button
//                     type="button"
//                     onClick={handleCloseModal}
//                     className="cursor-pointer rounded-lg bg-[#1d6fa4] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
//                   >
//                     Close
//                   </button>
//                 </>
//               ) : (
//                 <>
//                   <button
//                     type="button"
//                     onClick={handleCancelEdit}
//                     disabled={isSaving}
//                     className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => void handleSaveChanges()}
//                     disabled={isSaving}
//                     className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d6fa4] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:opacity-60"
//                   >
//                     {isSaving ? (
//                       <Loader2 size={14} className="animate-spin" />
//                     ) : (
//                       <Save size={14} />
//                     )}
//                     {isSaving ? "Saving..." : "Save Changes"}
//                   </button>
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {showDiscardModal && (
//         <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
//           <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-2xl">
//             <h4 className="m-0 text-sm font-bold text-gray-900">Discard Unsaved Changes?</h4>
//             <p className="mt-2 text-xs text-gray-500">
//               You have modified customer fields. Are you sure you want to discard your changes?
//             </p>

//             <div className="mt-5 flex justify-end gap-2">
//               <button
//                 type="button"
//                 onClick={() => setShowDiscardModal(false)}
//                 className="cursor-pointer rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
//               >
//                 Keep Editing
//               </button>

//               <button
//                 type="button"
//                 onClick={confirmDiscardEdit}
//                 className="cursor-pointer rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
//               >
//                 Discard
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CircleX,
  Download,
  Loader2,
  MapPin,
  Pencil,
  RotateCcw,
  Save,
  Search,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import CustomerDetailTabs, {
  type CustomerDetail,
} from "./(components)/customer-detail-tabs";

interface CustomerUser {
  id: string;
  name: string;
  role: string;
}

interface CustomerCity {
  id: string;
  name: string;
}

interface CustomerOption {
  id: string;
  name: string;
}

interface CustomerProject {
  id: string;
  projectCode: string;
  projectName: string;
  status: string;
  createdAt: string;
  assignedEngineer: CustomerUser | null;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  customerType: "RESIDENTIAL" | "COMMERCIAL";
  address: string | null;
  billingAddress: string | null;
  state: string | null;
  pincode: string | null;
  ebNumber: string | null;
  companyName: string | null;
  gstNumber: string | null;
  contactPersonName: string | null;
  contactPersonDesignation: string | null;
  broughtByAgentName: string | null;
  latitude: number | null;
  longitude: number | null;
  source: string;
  currentStage: string;
  createdAt: string;
  updatedAt: string;
  convertedToProjectAt: string | null;
  lostAt: string | null;

  city: CustomerCity;

  assignedUser: CustomerUser;

  cityAdmin: CustomerUser | null;

  siteAssessor: CustomerUser | null;

  siteEngineer: CustomerUser | null;

  channelPartner: CustomerOption | null;

  scheme: CustomerOption | null;

  projects: CustomerProject[];
}

interface CurrentUser {
  id: string;
  role: "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER" | "SITE_ASSESSOR";
}

const SOURCE_LABELS: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
  INDIAMART: "IndiaMART",
  JUSTDIAL: "Justdial",
  WALK_IN: "Walk-In",
  OTHER: "Other",
};

const STAGE_LABELS: Record<string, string> = {
  LEAD_REGISTRATION: "Lead Registration",
  QUALIFIED: "Qualified",
  SITE_VISIT_SCHEDULED: "Site Visit Scheduled",
  SITE_VISIT_COMPLETED: "Site Visit Completed",
  QUOTATION_DRAFTED: "Quotation Drafted",
  QUOTATION_APPROVED: "Quotation Approved",
  INVOICE_GENERATED: "Invoice Generated",
  PAYMENT_RECEIVED: "Payment Received",
  INSTALLATION_IN_PROGRESS: "Installation In Progress",
  INSTALLATION_COMPLETED: "Installation Completed",
  RECONCILIATION_PENDING: "Reconciliation Pending",
  SERVICE_MAINTENANCE: "Service & Maintenance",
  LOST: "Lost",
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStageBadgeClasses(stage: string) {
  switch (stage) {
    case "LEAD_REGISTRATION":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "QUALIFIED":
      return "border-cyan-200 bg-cyan-50 text-cyan-700";

    case "SITE_VISIT_SCHEDULED":
    case "SITE_VISIT_COMPLETED":
      return "border-violet-200 bg-violet-50 text-violet-700";

    case "QUOTATION_DRAFTED":
    case "QUOTATION_APPROVED":
      return "border-indigo-200 bg-indigo-50 text-indigo-700";

    case "INVOICE_GENERATED":
    case "PAYMENT_RECEIVED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "INSTALLATION_IN_PROGRESS":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "INSTALLATION_COMPLETED":
    case "SERVICE_MAINTENANCE":
      return "border-green-200 bg-green-50 text-green-700";

    case "RECONCILIATION_PENDING":
      return "border-orange-200 bg-orange-50 text-orange-700";

    case "LOST":
      return "border-red-200 bg-red-50 text-red-700";

    default:
      return "border-gray-200 bg-gray-50 text-gray-700";
  }
}

function getSourceBadgeClasses(source: string) {
  switch (source) {
    case "FACEBOOK":
      return "border-blue-100 bg-blue-50 text-blue-700";

    case "INSTAGRAM":
      return "border-pink-100 bg-pink-50 text-pink-700";

    case "WHATSAPP":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";

    case "REFERRAL":
      return "border-teal-100 bg-teal-50 text-teal-700";

    case "CHANNEL_PARTNER":
      return "border-sky-100 bg-sky-50 text-sky-700";

    case "INDIAMART":
      return "border-orange-100 bg-orange-50 text-orange-700";

    case "JUSTDIAL":
      return "border-indigo-100 bg-indigo-50 text-indigo-700";

    default:
      return "border-gray-100 bg-gray-50 text-gray-700";
  }
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
      <div>
        <p className="text-xs font-medium text-gray-400">{title}</p>

        <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
      </div>

      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
      >
        <Icon size={20} />
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{
    value: string;
    label: string;
  }>;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white ${className}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-xs font-semibold text-gray-800">{value || "-"}</p>
    </div>
  );
}

export default function CustomersPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const [customerDetail, setCustomerDetail] = useState<CustomerDetail | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [editOptions, setEditOptions] = useState<{
    cities: CustomerCity[];
    cityAdmins: CustomerUser[];
    siteAssessors: CustomerUser[];
    siteEngineers: CustomerUser[];
    channelPartners: CustomerOption[];
    schemes: CustomerOption[];
  } | null>(null);
  const [isOptionsLoading, setIsOptionsLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    customerType: "RESIDENTIAL" as "RESIDENTIAL" | "COMMERCIAL",
    name: "",
    phone: "",
    email: "",
    ebNumber: "",
    address: "",
    billingAddress: "",
    state: "",
    pincode: "",
    cityId: "",
    latitude: "",
    longitude: "",
    companyName: "",
    gstNumber: "",
    contactPersonName: "",
    contactPersonDesignation: "",
    source: "",
    assignedUserId: "",
    siteAssessorId: "",
    siteEngineerId: "",
    channelPartnerId: "",
    schemeId: "",
    broughtByAgentName: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [cityAdminFilter, setCityAdminFilter] = useState("all");
  const [siteAssessorFilter, setSiteAssessorFilter] = useState("all");
  const [siteEngineerFilter, setSiteEngineerFilter] = useState("all");
  const [channelPartnerFilter, setChannelPartnerFilter] = useState("all");
  const [schemeFilter, setSchemeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchCustomers = useCallback(async () => {
    const response = await fetch("/api/customers", {
      method: "GET",
      cache: "no-store",
    });

    const payload = (await response.json()) as Customer[] | { error?: string };

    if (!response.ok) {
      throw new Error(
        !Array.isArray(payload) && payload.error
          ? payload.error
          : "Failed to fetch customers",
      );
    }

    setCustomers(Array.isArray(payload) ? payload : []);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const profileResponse = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const profile = (await profileResponse.json()) as CurrentUser;

        if (
          !profileResponse.ok ||
          !["SUPER_ADMIN", "MANAGER", "CITY_ADMIN"].includes(profile.role)
        ) {
          window.location.replace("/dashboard");
          return;
        }

        const response = await fetch("/api/customers", {
          cache: "no-store",
        });

        const payload = (await response.json()) as Customer[] | { error?: string };

        if (!response.ok) {
          throw new Error(
            !Array.isArray(payload) && payload.error
              ? payload.error
              : "Failed to fetch customers",
          );
        }

        if (isMounted) {
          setCurrentUser(profile);
          setCustomers(Array.isArray(payload) ? payload : []);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch the fully-loaded customer (all related tables) whenever the modal opens
  // for a given customer. Cleared out when the modal closes.
  useEffect(() => {
    if (!selectedCustomer) {
      setCustomerDetail(null);
      setDetailError(null);
      return;
    }

    let isCancelled = false;

    async function loadCustomerDetail(id: string) {
      setIsDetailLoading(true);
      setDetailError(null);

      try {
        const response = await fetch(`/api/customers/${id}`, {
          cache: "no-store",
        });

        const payload = (await response.json()) as CustomerDetail | { error?: string };

        if (!response.ok) {
          throw new Error(
            "error" in payload && payload.error
              ? payload.error
              : "Failed to load customer details",
          );
        }

        if (!isCancelled) {
          setCustomerDetail(payload as CustomerDetail);
        }
      } catch (error) {
        if (!isCancelled) {
          setDetailError(getErrorMessage(error));
        }
      } finally {
        if (!isCancelled) {
          setIsDetailLoading(false);
        }
      }
    }

    void loadCustomerDetail(selectedCustomer.id);

    return () => {
      isCancelled = true;
    };
  }, [selectedCustomer?.id]);

  const cities = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.city)
          .map((customer) => [customer.city.id, customer.city]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const cityAdmins = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.cityAdmin)
          .map((customer) => [customer.cityAdmin!.id, customer.cityAdmin!]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const siteAssessors = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.siteAssessor)
          .map((customer) => [customer.siteAssessor!.id, customer.siteAssessor!]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const siteEngineers = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.siteEngineer)
          .map((customer) => [customer.siteEngineer!.id, customer.siteEngineer!]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const channelPartners = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.channelPartner)
          .map((customer) => [customer.channelPartner!.id, customer.channelPartner!]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const schemes = useMemo(() => {
    return Array.from(
      new Map(
        customers
          .filter((customer) => customer.scheme)
          .map((customer) => [customer.scheme!.id, customer.scheme!]),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return customers.filter((customer) => {
      const createdDate = customer.createdAt.slice(0, 10);

      const matchesSearch =
        !normalizedSearch ||
        customer.name.toLowerCase().includes(normalizedSearch) ||
        customer.phone.toLowerCase().includes(normalizedSearch) ||
        (customer.email ?? "").toLowerCase().includes(normalizedSearch) ||
        (customer.address ?? "").toLowerCase().includes(normalizedSearch) ||
        (customer.state ?? "").toLowerCase().includes(normalizedSearch) ||
        (customer.pincode ?? "").toLowerCase().includes(normalizedSearch) ||
        customer.city.name.toLowerCase().includes(normalizedSearch);

      const matchesCity = cityFilter === "all" || customer.city.id === cityFilter;

      const matchesStage = stageFilter === "all" || customer.currentStage === stageFilter;

      const matchesSource = sourceFilter === "all" || customer.source === sourceFilter;

      const matchesCityAdmin =
        cityAdminFilter === "all" ||
        (cityAdminFilter === "unassigned" && !customer.cityAdmin) ||
        customer.cityAdmin?.id === cityAdminFilter;

      const matchesSiteAssessor =
        siteAssessorFilter === "all" ||
        (siteAssessorFilter === "unassigned" && !customer.siteAssessor) ||
        customer.siteAssessor?.id === siteAssessorFilter;

      const matchesSiteEngineer =
        siteEngineerFilter === "all" ||
        (siteEngineerFilter === "unassigned" && !customer.siteEngineer) ||
        customer.siteEngineer?.id === siteEngineerFilter;

      const matchesChannelPartner =
        channelPartnerFilter === "all" ||
        (channelPartnerFilter === "unassigned" && !customer.channelPartner) ||
        customer.channelPartner?.id === channelPartnerFilter;

      const matchesScheme =
        schemeFilter === "all" ||
        (schemeFilter === "unassigned" && !customer.scheme) ||
        customer.scheme?.id === schemeFilter;

      const matchesDateFrom = !dateFrom || createdDate >= dateFrom;
      const matchesDateTo = !dateTo || createdDate <= dateTo;

      return (
        matchesSearch &&
        matchesCity &&
        matchesStage &&
        matchesSource &&
        matchesCityAdmin &&
        matchesSiteAssessor &&
        matchesSiteEngineer &&
        matchesChannelPartner &&
        matchesScheme &&
        matchesDateFrom &&
        matchesDateTo
      );
    });
  }, [
    customers,
    searchQuery,
    cityFilter,
    stageFilter,
    sourceFilter,
    cityAdminFilter,
    siteAssessorFilter,
    siteEngineerFilter,
    channelPartnerFilter,
    schemeFilter,
    dateFrom,
    dateTo,
  ]);

  const summary = useMemo(() => {
    return customers.reduce(
      (result, customer) => {
        result.totalCustomers += 1;

        if (customer.currentStage === "LOST") {
          result.lostCustomers += 1;
        } else {
          result.activeCustomers += 1;
        }

        if (customer.convertedToProjectAt || customer.projects.length > 0) {
          result.convertedCustomers += 1;
        }

        return result;
      },
      {
        totalCustomers: 0,
        activeCustomers: 0,
        convertedCustomers: 0,
        lostCustomers: 0,
      },
    );
  }, [customers]);

  function clearFilters() {
    setSearchQuery("");
    setCityFilter("all");
    setStageFilter("all");
    setSourceFilter("all");
    setCityAdminFilter("all");
    setSiteAssessorFilter("all");
    setSiteEngineerFilter("all");
    setChannelPartnerFilter("all");
    setSchemeFilter("all");
    setDateFrom("");
    setDateTo("");
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await fetchCustomers();
      toast.success("Customers refreshed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleExportExcel() {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (cityFilter !== "all") params.set("city", cityFilter);
      if (stageFilter !== "all") params.set("stage", stageFilter);
      if (sourceFilter !== "all") params.set("source", sourceFilter);
      if (cityAdminFilter !== "all") params.set("cityAdmin", cityAdminFilter);
      if (siteAssessorFilter !== "all") params.set("siteAssessor", siteAssessorFilter);
      if (siteEngineerFilter !== "all") params.set("siteEngineer", siteEngineerFilter);
      if (channelPartnerFilter !== "all")
        params.set("channelPartner", channelPartnerFilter);
      if (schemeFilter !== "all") params.set("scheme", schemeFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const response = await fetch(`/api/customers/export?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        if (response.status === 404) {
          const data = (await response.json()) as { message?: string };
          toast.error(data.message || "No customers found for the selected filters.");
          return;
        }
        throw new Error("Unable to export customer data. Please try again.");
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "Fuji_Solar_Customers.xlsx";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Customer data exported successfully.");
    } finally {
      setIsExporting(false);
    }
  }

  const fetchEditOptions = useCallback(async () => {
    if (editOptions || isOptionsLoading) return;
    setIsOptionsLoading(true);

    try {
      const response = await fetch("/api/customers/options", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load options");
      }

      const data = await response.json();
      setEditOptions(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsOptionsLoading(false);
    }
  }, [editOptions, isOptionsLoading]);

  const populateEditForm = useCallback((customer: Customer) => {
    setEditForm({
      customerType: customer.customerType || "RESIDENTIAL",
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      ebNumber: customer.ebNumber || "",
      address: customer.address || "",
      billingAddress: customer.billingAddress || "",
      state: customer.state || "",
      pincode: customer.pincode || "",
      cityId: customer.city?.id || "",
      latitude:
        customer.latitude !== null && customer.latitude !== undefined
          ? String(customer.latitude)
          : "",
      longitude:
        customer.longitude !== null && customer.longitude !== undefined
          ? String(customer.longitude)
          : "",
      companyName: customer.companyName || "",
      gstNumber: customer.gstNumber || "",
      contactPersonName: customer.contactPersonName || "",
      contactPersonDesignation: customer.contactPersonDesignation || "",
      source: customer.source || "",
      assignedUserId: customer.cityAdmin?.id || customer.assignedUser?.id || "",
      siteAssessorId: customer.siteAssessor?.id || "",
      siteEngineerId: customer.siteEngineer?.id || "",
      channelPartnerId: customer.channelPartner?.id || "",
      schemeId: customer.scheme?.id || "",
      broughtByAgentName: customer.broughtByAgentName || "",
    });
  }, []);

  const handleStartEdit = useCallback(() => {
    if (!selectedCustomer) return;
    populateEditForm(selectedCustomer);
    setIsEditing(true);
    void fetchEditOptions();
  }, [selectedCustomer, populateEditForm, fetchEditOptions]);

  const isFormModified = useMemo(() => {
    if (!selectedCustomer) return false;
    return (
      editForm.customerType !== (selectedCustomer.customerType || "RESIDENTIAL") ||
      editForm.name !== (selectedCustomer.name || "") ||
      editForm.phone !== (selectedCustomer.phone || "") ||
      editForm.email !== (selectedCustomer.email || "") ||
      editForm.ebNumber !== (selectedCustomer.ebNumber || "") ||
      editForm.address !== (selectedCustomer.address || "") ||
      editForm.billingAddress !== (selectedCustomer.billingAddress || "") ||
      editForm.state !== (selectedCustomer.state || "") ||
      editForm.pincode !== (selectedCustomer.pincode || "") ||
      editForm.cityId !== (selectedCustomer.city?.id || "") ||
      editForm.latitude !==
        (selectedCustomer.latitude !== null && selectedCustomer.latitude !== undefined
          ? String(selectedCustomer.latitude)
          : "") ||
      editForm.longitude !==
        (selectedCustomer.longitude !== null && selectedCustomer.longitude !== undefined
          ? String(selectedCustomer.longitude)
          : "") ||
      editForm.companyName !== (selectedCustomer.companyName || "") ||
      editForm.gstNumber !== (selectedCustomer.gstNumber || "") ||
      editForm.contactPersonName !== (selectedCustomer.contactPersonName || "") ||
      editForm.contactPersonDesignation !==
        (selectedCustomer.contactPersonDesignation || "") ||
      editForm.source !== (selectedCustomer.source || "") ||
      editForm.assignedUserId !==
        (selectedCustomer.cityAdmin?.id || selectedCustomer.assignedUser?.id || "") ||
      editForm.siteAssessorId !== (selectedCustomer.siteAssessor?.id || "") ||
      editForm.siteEngineerId !== (selectedCustomer.siteEngineer?.id || "") ||
      editForm.channelPartnerId !== (selectedCustomer.channelPartner?.id || "") ||
      editForm.schemeId !== (selectedCustomer.scheme?.id || "") ||
      editForm.broughtByAgentName !== (selectedCustomer.broughtByAgentName || "")
    );
  }, [selectedCustomer, editForm]);

  const handleCancelEdit = useCallback(() => {
    if (isFormModified) {
      setShowDiscardModal(true);
    } else {
      setIsEditing(false);
    }
  }, [isFormModified]);

  const confirmDiscardEdit = useCallback(() => {
    setShowDiscardModal(false);
    setIsEditing(false);
    if (selectedCustomer) {
      populateEditForm(selectedCustomer);
    }
  }, [selectedCustomer, populateEditForm]);

  const handleCloseModal = useCallback(() => {
    if (isEditing && isFormModified) {
      setShowDiscardModal(true);
    } else {
      setIsEditing(false);
      setSelectedCustomer(null);
    }
  }, [isEditing, isFormModified]);

  useEffect(() => {
    if (!selectedCustomer) return;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showDiscardModal) {
          setShowDiscardModal(false);
        } else {
          handleCloseModal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCustomer, showDiscardModal, handleCloseModal]);

  const handleSaveChanges = useCallback(async () => {
    if (!selectedCustomer || isSaving) return;

    if (!editForm.name.trim()) {
      toast.error("Customer Name is required");
      return;
    }

    if (!editForm.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    if (editForm.customerType === "COMMERCIAL" && editForm.companyName.trim() === "") {
      // Optional hint or validation if needed
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/customers/${selectedCustomer.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerType: editForm.customerType,
          name: editForm.name.trim(),
          phone: editForm.phone.trim(),
          email: editForm.email.trim() || null,
          ebNumber: editForm.ebNumber.trim() || null,
          address: editForm.address.trim() || null,
          billingAddress: editForm.billingAddress.trim() || null,
          state: editForm.state.trim() || null,
          pincode: editForm.pincode.trim() || null,
          cityId: editForm.cityId || undefined,
          latitude: editForm.latitude !== "" ? Number(editForm.latitude) : null,
          longitude: editForm.longitude !== "" ? Number(editForm.longitude) : null,
          companyName: editForm.companyName.trim() || null,
          gstNumber: editForm.gstNumber.trim() || null,
          contactPersonName: editForm.contactPersonName.trim() || null,
          contactPersonDesignation: editForm.contactPersonDesignation.trim() || null,
          source: editForm.source || undefined,
          assignedUserId: editForm.assignedUserId || undefined,
          siteAssessorId: editForm.siteAssessorId || null,
          siteEngineerId: editForm.siteEngineerId || null,
          channelPartnerId: editForm.channelPartnerId || null,
          schemeId: editForm.schemeId || null,
          broughtByAgentName: editForm.broughtByAgentName.trim() || null,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to update customer");
      }

      const updatedCustomer = payload as Customer;

      setCustomers((prev) =>
        prev.map((cust) => (cust.id === updatedCustomer.id ? updatedCustomer : cust)),
      );
      setSelectedCustomer(updatedCustomer);
      setIsEditing(false);
      toast.success("Customer updated successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }, [selectedCustomer, isSaving, editForm]);

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 md:pt-4">
      <section className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Customers"
            value={String(summary.totalCustomers)}
            icon={Users}
            iconClassName="bg-blue-50 text-blue-700"
          />

          <SummaryCard
            title="Active Customers"
            value={String(summary.activeCustomers)}
            icon={UserCheck}
            iconClassName="bg-emerald-50 text-emerald-700"
          />

          <SummaryCard
            title="Converted Customers"
            value={String(summary.convertedCustomers)}
            icon={Building2}
            iconClassName="bg-violet-50 text-violet-700"
          />

          <SummaryCard
            title="Lost Customers"
            value={String(summary.lostCustomers)}
            icon={CircleX}
            iconClassName="bg-red-50 text-red-700"
          />
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
                  Customers
                </h2>

                <span className="mt-1 block text-xs text-gray-400">
                  View customers from all cities and pipeline stages
                </span>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing || isExporting}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={() => void handleExportExcel()}
                  disabled={isExporting || isRefreshing}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1d6fa4] bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isExporting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Download size={14} />
                  )}
                  {isExporting ? "Exporting..." : "Export Excel"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-gray-50 pt-3 md:grid-cols-2 xl:grid-cols-6">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search name, phone, email, address or pincode..."
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <FilterSelect
                value={cityFilter}
                onChange={setCityFilter}
                options={[
                  {
                    value: "all",
                    label: "All Cities",
                  },
                  ...cities.map((city) => ({
                    value: city.id,
                    label: city.name,
                  })),
                ]}
              />

              <FilterSelect
                value={stageFilter}
                onChange={setStageFilter}
                options={[
                  {
                    value: "all",
                    label: "All Stages",
                  },
                  ...Object.entries(STAGE_LABELS).map(([value, label]) => ({
                    value,
                    label,
                  })),
                ]}
              />

              <FilterSelect
                value={sourceFilter}
                onChange={setSourceFilter}
                options={[
                  {
                    value: "all",
                    label: "All Sources",
                  },
                  ...Object.entries(SOURCE_LABELS).map(([value, label]) => ({
                    value,
                    label,
                  })),
                ]}
              />

              <button
                type="button"
                onClick={clearFilters}
                className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
              >
                <RotateCcw size={14} />
                Clear Filters
              </button>

              <FilterSelect
                value={cityAdminFilter}
                onChange={setCityAdminFilter}
                options={[
                  {
                    value: "all",
                    label: "All City Admins",
                  },
                  {
                    value: "unassigned",
                    label: "No City Admin",
                  },
                  ...cityAdmins.map((user) => ({
                    value: user.id,
                    label: user.name,
                  })),
                ]}
              />

              <FilterSelect
                value={siteAssessorFilter}
                onChange={setSiteAssessorFilter}
                options={[
                  {
                    value: "all",
                    label: "All Site Assessors",
                  },
                  {
                    value: "unassigned",
                    label: "No Site Assessor",
                  },
                  ...siteAssessors.map((user) => ({
                    value: user.id,
                    label: user.name,
                  })),
                ]}
              />

              <FilterSelect
                value={siteEngineerFilter}
                onChange={setSiteEngineerFilter}
                options={[
                  {
                    value: "all",
                    label: "All Site Engineers",
                  },
                  {
                    value: "unassigned",
                    label: "No Site Engineer",
                  },
                  ...siteEngineers.map((user) => ({
                    value: user.id,
                    label: user.name,
                  })),
                ]}
              />

              <FilterSelect
                value={channelPartnerFilter}
                onChange={setChannelPartnerFilter}
                options={[
                  {
                    value: "all",
                    label: "All Channel Partners",
                  },
                  {
                    value: "unassigned",
                    label: "Direct Customers",
                  },
                  ...channelPartners.map((partner) => ({
                    value: partner.id,
                    label: partner.name,
                  })),
                ]}
              />

              <FilterSelect
                value={schemeFilter}
                onChange={setSchemeFilter}
                options={[
                  {
                    value: "all",
                    label: "All Schemes",
                  },
                  {
                    value: "unassigned",
                    label: "No Scheme",
                  },
                  ...schemes.map((scheme) => ({
                    value: scheme.id,
                    label: scheme.name,
                  })),
                ]}
              />

              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  className="h-8.5 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] focus:bg-white"
                  title="Created date from"
                />

                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => setDateTo(event.target.value)}
                  className="h-8.5 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] focus:bg-white"
                  title="Created date to"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-gray-500">
                {filteredCustomers.length} customer records
              </span>

              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <MapPin size={13} />
                All cities
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
            {isLoading ? (
              <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
                <Loader2 className="mr-2 animate-spin" size={18} />
                Loading customers...
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
                <Users size={30} className="mb-3 text-gray-300" />

                <span className="mb-1 text-xs font-medium text-gray-400">
                  No customer records found
                </span>

                <span className="text-[11px] text-gray-400">
                  Try changing or clearing the selected filters
                </span>
              </div>
            ) : (
              <table className="w-full min-w-400 border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                  <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                    {[
                      "Customer",
                      "Email",
                      "City",
                      "Lead Source",
                      "Pipeline Stage",
                      "City Admin",
                      "Site Assessor",
                      "Site Engineer",
                      "Channel Partner",
                      // "Scheme",
                      "Created Date",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="min-w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      onClick={() => setSelectedCustomer(customer)}
                      className="cursor-pointer transition-colors duration-150 hover:bg-gray-50/80"
                    >
                      <td className="px-4 py-3">
                        <div className="min-w-48">
                          <p className="text-nowrap text-sm font-semibold text-gray-900">
                            {customer.name}
                          </p>

                          <p className="mt-1 text-nowrap text-[11px] font-medium text-gray-400">
                            {customer.phone}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-xs font-medium text-gray-600">
                        {customer.email || "-"}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block text-nowrap rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          {customer.city.name}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block text-nowrap rounded-full border px-3 py-1 text-[10px] font-bold ${getSourceBadgeClasses(
                            customer.source,
                          )}`}
                        >
                          {SOURCE_LABELS[customer.source] || customer.source}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block text-nowrap rounded-full border px-3 py-1 text-[10px] font-bold ${getStageBadgeClasses(
                            customer.currentStage,
                          )}`}
                        >
                          {STAGE_LABELS[customer.currentStage] || customer.currentStage}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                        {customer.cityAdmin?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                        {customer.siteAssessor?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                        {customer.siteEngineer?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-xs font-medium text-gray-600">
                        {customer.channelPartner?.name || "-"}
                      </td>

                      {/* <td className="px-4 py-3 text-xs font-medium text-gray-600">
                        {customer.scheme?.name || "-"}
                      </td> */}

                      <td className="px-4 py-3 text-nowrap text-[11px] font-semibold text-gray-500">
                        {formatDate(customer.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-9999 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={handleCloseModal}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-5 py-4">
              <div>
                <h3 className="m-0 text-base font-bold text-gray-900">
                  {isEditing ? "Edit Customer Details" : "Customer Details"}
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  {isEditing
                    ? "Update customer fields and assignments"
                    : "Complete customer and assignment information"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {!isEditing ? (
                <div className="flex flex-col gap-6">
                  {/* Basic Information */}
                  <div>
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      Basic Information
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                      <DetailItem label="Customer Name" value={selectedCustomer.name} />
                      <DetailItem label="Phone" value={selectedCustomer.phone} />
                      <DetailItem label="Email" value={selectedCustomer.email} />
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Customer Type
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                            selectedCustomer.customerType === "COMMERCIAL"
                              ? "border-purple-200 bg-purple-50 text-purple-700"
                              : "border-blue-200 bg-blue-50 text-blue-700"
                          }`}
                        >
                          {selectedCustomer.customerType || "RESIDENTIAL"}
                        </span>
                      </div>
                      <DetailItem
                        label="EB / Consumer Number"
                        value={selectedCustomer.ebNumber}
                      />
                    </div>
                  </div>

                  {/* Address & Location Information */}
                  <div>
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      Address & Location
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                      <DetailItem label="Address" value={selectedCustomer.address} />
                      <DetailItem
                        label="Billing Address"
                        value={selectedCustomer.billingAddress}
                      />
                      <DetailItem label="State" value={selectedCustomer.state} />
                      <DetailItem label="Pincode" value={selectedCustomer.pincode} />
                      <DetailItem label="City" value={selectedCustomer.city?.name} />
                      <DetailItem
                        label="Coordinates (Lat / Lng)"
                        value={
                          selectedCustomer.latitude && selectedCustomer.longitude
                            ? `${selectedCustomer.latitude}, ${selectedCustomer.longitude}`
                            : null
                        }
                      />
                    </div>
                  </div>

                  {/* Commercial / Business Information */}
                  {selectedCustomer.customerType === "COMMERCIAL" && (
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                        Business & Commercial Details
                      </h4>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                        <DetailItem
                          label="Company Name"
                          value={selectedCustomer.companyName}
                        />
                        <DetailItem
                          label="GST Number"
                          value={selectedCustomer.gstNumber}
                        />
                        <DetailItem
                          label="Contact Person"
                          value={selectedCustomer.contactPersonName}
                        />
                        <DetailItem
                          label="Designation"
                          value={selectedCustomer.contactPersonDesignation}
                        />
                      </div>
                    </div>
                  )}

                  {/* Lead & Assignment Information */}
                  <div>
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      Lead & Team Assignments
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                      <DetailItem
                        label="Lead Source"
                        value={
                          SOURCE_LABELS[selectedCustomer.source] ||
                          selectedCustomer.source
                        }
                      />
                      <DetailItem
                        label="Agent / Referral"
                        value={selectedCustomer.broughtByAgentName}
                      />
                      <DetailItem
                        label="City Admin"
                        value={selectedCustomer.cityAdmin?.name}
                      />
                      <DetailItem
                        label="Site Assessor"
                        value={selectedCustomer.siteAssessor?.name}
                      />
                      <DetailItem
                        label="Site Engineer"
                        value={selectedCustomer.siteEngineer?.name}
                      />
                      <DetailItem
                        label="Channel Partner"
                        value={selectedCustomer.channelPartner?.name}
                      />
                      <DetailItem label="Scheme" value={selectedCustomer.scheme?.name} />
                    </div>
                  </div>

                  {/* Lifecycle / System Information */}
                  <div>
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                      System & Lifecycle Information
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Pipeline Stage
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${getStageBadgeClasses(
                            selectedCustomer.currentStage,
                          )}`}
                        >
                          {STAGE_LABELS[selectedCustomer.currentStage] ||
                            selectedCustomer.currentStage}
                        </span>
                      </div>
                      <DetailItem
                        label="Created Date"
                        value={formatDate(selectedCustomer.createdAt)}
                      />
                      <DetailItem
                        label="Updated Date"
                        value={formatDate(selectedCustomer.updatedAt)}
                      />
                      <DetailItem
                        label="Lost Date"
                        value={
                          selectedCustomer.lostAt
                            ? formatDate(selectedCustomer.lostAt)
                            : null
                        }
                      />
                    </div>
                  </div>
                </div>
              ) : isOptionsLoading ? (
                <div className="flex items-center justify-center py-16 text-xs font-semibold text-gray-400">
                  <Loader2 className="mr-2 animate-spin" size={18} />
                  Loading edit options...
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* 1. Basic Information */}
                  <div>
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      1. Basic Information
                    </h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 md:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Customer Type
                        </label>
                        <div className="mt-2 flex gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setEditForm((prev) => ({
                                ...prev,
                                customerType: "RESIDENTIAL",
                              }))
                            }
                            className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-all ${
                              editForm.customerType === "RESIDENTIAL"
                                ? "border-[#1d6fa4] bg-[#1d6fa4] text-white shadow-sm"
                                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            Residential
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditForm((prev) => ({
                                ...prev,
                                customerType: "COMMERCIAL",
                              }))
                            }
                            className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-all ${
                              editForm.customerType === "COMMERCIAL"
                                ? "border-purple-600 bg-purple-600 text-white shadow-sm"
                                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            Commercial
                          </button>
                        </div>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Customer Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Phone <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Email
                        </label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="example@gmail.com"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          EB / Consumer Number
                        </label>
                        <input
                          type="text"
                          value={editForm.ebNumber}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, ebNumber: e.target.value }))
                          }
                          placeholder="Enter EB / Electricity Consumer Number"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Address & Location Information */}
                  <div>
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      2. Address & Location Information
                    </h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 md:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Address
                        </label>
                        <input
                          type="text"
                          value={editForm.address}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, address: e.target.value }))
                          }
                          placeholder="Enter customer installation/primary address"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 md:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Billing Address
                        </label>
                        <input
                          type="text"
                          value={editForm.billingAddress}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              billingAddress: e.target.value,
                            }))
                          }
                          placeholder="Enter billing address (if different from primary address)"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          State
                        </label>
                        <input
                          type="text"
                          value={editForm.state}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, state: e.target.value }))
                          }
                          placeholder="e.g. Tamil Nadu"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Pincode
                        </label>
                        <input
                          type="text"
                          value={editForm.pincode}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, pincode: e.target.value }))
                          }
                          placeholder="e.g. 625001"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          City
                        </label>
                        <select
                          value={editForm.cityId}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, cityId: e.target.value }))
                          }
                          disabled={currentUser?.role === "CITY_ADMIN"}
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4] disabled:bg-gray-100"
                        >
                          {(editOptions?.cities || cities).map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Latitude
                          </label>
                          <input
                            type="text"
                            value={editForm.latitude}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                latitude: e.target.value,
                              }))
                            }
                            placeholder="Lat"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Longitude
                          </label>
                          <input
                            type="text"
                            value={editForm.longitude}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                longitude: e.target.value,
                              }))
                            }
                            placeholder="Lng"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Business / Commercial Information */}
                  {editForm.customerType === "COMMERCIAL" && (
                    <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 transition-all">
                      <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-purple-800">
                        3. Commercial / Business Information
                      </h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-gray-200 bg-white p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Company Name
                          </label>
                          <input
                            type="text"
                            value={editForm.companyName}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                companyName: e.target.value,
                              }))
                            }
                            placeholder="Enter Registered Company / Business Name"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            GST Number
                          </label>
                          <input
                            type="text"
                            value={editForm.gstNumber}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                gstNumber: e.target.value,
                              }))
                            }
                            placeholder="e.g. 33AAAAA0000A1Z5"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Contact Person Name
                          </label>
                          <input
                            type="text"
                            value={editForm.contactPersonName}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                contactPersonName: e.target.value,
                              }))
                            }
                            placeholder="Primary contact person name"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-3">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Contact Person Designation
                          </label>
                          <input
                            type="text"
                            value={editForm.contactPersonDesignation}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                contactPersonDesignation: e.target.value,
                              }))
                            }
                            placeholder="e.g. Manager / Director / Partner"
                            className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Lead & Assignment Information */}
                  <div>
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#1d6fa4]">
                      {editForm.customerType === "COMMERCIAL"
                        ? "4. Lead & Team Assignments"
                        : "3. Lead & Team Assignments"}
                    </h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Lead Source
                        </label>
                        <select
                          value={editForm.source}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, source: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          {Object.entries(SOURCE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Agent / Referral Name
                        </label>
                        <input
                          type="text"
                          value={editForm.broughtByAgentName}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              broughtByAgentName: e.target.value,
                            }))
                          }
                          placeholder="Name of agent or referring party"
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        />
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          City Admin
                        </label>
                        <select
                          value={editForm.assignedUserId}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              assignedUserId: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          <option value="">Select City Admin</option>
                          {(editOptions?.cityAdmins || cityAdmins).map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Site Assessor
                        </label>
                        <select
                          value={editForm.siteAssessorId}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              siteAssessorId: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          <option value="">- Unassigned -</option>
                          {(editOptions?.siteAssessors || siteAssessors).map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Site Engineer{" "}
                          <span className="font-normal text-gray-400">
                            (Applies to Projects)
                          </span>
                        </label>
                        <select
                          value={editForm.siteEngineerId}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              siteEngineerId: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          <option value="">- Unassigned -</option>
                          {(editOptions?.siteEngineers || siteEngineers).map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Channel Partner
                        </label>
                        <select
                          value={editForm.channelPartnerId}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              channelPartnerId: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          <option value="">- Direct Customer -</option>
                          {(editOptions?.channelPartners || channelPartners).map(
                            (partner) => (
                              <option key={partner.id} value={partner.id}>
                                {partner.name}
                              </option>
                            ),
                          )}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Scheme
                        </label>
                        <select
                          value={editForm.schemeId}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              schemeId: e.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 outline-none transition-colors focus:border-[#1d6fa4]"
                        >
                          <option value="">- No Scheme -</option>
                          {(editOptions?.schemes || schemes).map((scheme) => (
                            <option key={scheme.id} value={scheme.id}>
                              {scheme.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Pipeline Stage
                        </label>
                        <div className="mt-1.5 flex flex-col gap-1">
                          <span
                            className={`inline-block w-fit rounded-full border px-3 py-1 text-[10px] font-bold ${getStageBadgeClasses(
                              selectedCustomer.currentStage,
                            )}`}
                          >
                            {STAGE_LABELS[selectedCustomer.currentStage] ||
                              selectedCustomer.currentStage}
                          </span>
                          <span className="text-[10px] italic text-gray-400">
                            (Managed via Pipeline workflow)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Full related-table data: projects, financials, site & documents,
                  activity, and conversations. Lazy-loaded via /api/customers/[id]
                  when the modal opens. Only shown in view mode, not while editing
                  the core fields above. */}
              {!isEditing && (
                <>
                  {isDetailLoading && (
                    <div className="mt-6 flex items-center justify-center border-t border-gray-200 py-10 text-xs font-semibold text-gray-400">
                      <Loader2 className="mr-2 animate-spin" size={16} />
                      Loading complete customer record...
                    </div>
                  )}

                  {!isDetailLoading && detailError && (
                    <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-600">
                      {detailError}
                    </div>
                  )}

                  {!isDetailLoading && !detailError && customerDetail && (
                    <CustomerDetailTabs customer={customerDetail} />
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4">
              {!isEditing ? (
                <>
                  {["SUPER_ADMIN", "MANAGER", "CITY_ADMIN"].includes(
                    currentUser?.role || "",
                  ) && (
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <Pencil size={14} />
                      Edit Customer
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="cursor-pointer rounded-lg bg-[#1d6fa4] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleSaveChanges()}
                    disabled={isSaving}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d6fa4] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showDiscardModal && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-2xl">
            <h4 className="m-0 text-sm font-bold text-gray-900">
              Discard Unsaved Changes?
            </h4>
            <p className="mt-2 text-xs text-gray-500">
              You have modified customer fields. Are you sure you want to discard your
              changes?
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDiscardModal(false)}
                className="cursor-pointer rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Keep Editing
              </button>

              <button
                type="button"
                onClick={confirmDiscardEdit}
                className="cursor-pointer rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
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
