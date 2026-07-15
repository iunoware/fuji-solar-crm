// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import {
//   AlertTriangle,
//   Calendar,
//   CheckCircle2,
//   Compass,
//   CreditCard,
//   DollarSign,
//   IndianRupee,
//   Layers,
//   Mail,
//   PackageCheck,
//   Phone,
//   Receipt,
//   User,
//   UserCheck,
//   Users,
//   X,
// } from "lucide-react";
// import { toast } from "sonner";
// import { ProjectItem } from "../page";

// interface EngineerItem {
//   id: string;
//   name: string;
//   email?: string;
//   phone?: string | null;
//   cityId?: string | null;
// }

// interface DetailsDrawerProps {
//   project: ProjectItem | null;
//   engineers: EngineerItem[];
//   onClose: () => void;
//   onProjectUpdated: (updatedProject: ProjectItem) => void;
// }

// type TabType = "overview" | "timeline" | "materials" | "payments" | "team";

// const selectArrowStyle: React.CSSProperties = {
//   backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
//   backgroundSize: "11px",
//   backgroundRepeat: "no-repeat",
//   backgroundPosition: "right 8px center",
// };

// function formatCurrency(value: number) {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 0,
//   }).format(Number.isFinite(value) ? value : 0);
// }

// function formatDate(date?: string | null) {
//   if (!date) return "Not set";

//   const parsed = new Date(date);

//   if (Number.isNaN(parsed.getTime())) return "Not set";

//   return parsed.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatDateTime(date?: string | null) {
//   if (!date) return "Not set";

//   const parsed = new Date(date);

//   if (Number.isNaN(parsed.getTime())) return "Not set";

//   return parsed.toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// function formatQty(value: number) {
//   if (!Number.isFinite(value)) return "0";
//   if (Number.isInteger(value)) return String(value);
//   return value.toFixed(2);
// }

// function normalizeStage(stage: string) {
//   switch (stage) {
//     case "INVOICE_ISSUED":
//       return "INVOICE_GENERATED";
//     case "INSTALLATION_STARTED":
//       return "INSTALLATION_IN_PROGRESS";
//     case "MATERIAL_RECONCILIATION":
//       return "RECONCILIATION_PENDING";
//     default:
//       return stage;
//   }
// }

// function getStageLabel(stage: string) {
//   switch (normalizeStage(stage)) {
//     case "QUOTATION_APPROVED":
//       return "Quotation Approved";
//     case "INVOICE_GENERATED":
//       return "Invoice Generated";
//     case "PAYMENT_RECEIVED":
//       return "Payment Received";
//     case "INSTALLATION_IN_PROGRESS":
//       return "Installation In Progress";
//     case "INSTALLATION_COMPLETED":
//       return "Installation Completed";
//     case "RECONCILIATION_PENDING":
//       return "Reconciliation Pending";
//     case "SERVICE_MAINTENANCE":
//       return "Service / Handover";
//     default:
//       return stage
//         .split("_")
//         .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
//         .join(" ");
//   }
// }

// function getProgressPercentage(stage: string, status: string) {
//   if (status === "COMPLETED") return 100;

//   switch (normalizeStage(stage)) {
//     case "QUOTATION_APPROVED":
//       return 35;
//     case "INVOICE_GENERATED":
//       return 45;
//     case "PAYMENT_RECEIVED":
//       return 60;
//     case "INSTALLATION_IN_PROGRESS":
//       return 75;
//     case "INSTALLATION_COMPLETED":
//       return 90;
//     case "RECONCILIATION_PENDING":
//       return 95;
//     case "SERVICE_MAINTENANCE":
//       return 100;
//     default:
//       return 20;
//   }
// }

// function getPaymentStatus(
//   invoiceAmount: number,
//   totalPaid: number,
//   invoiceStatus?: string,
// ) {
//   if (!invoiceAmount) return "No Invoice";

//   if (invoiceStatus === "PAID" || totalPaid >= invoiceAmount - 1) {
//     return "Fully Paid";
//   }

//   if (totalPaid > 0) {
//     return "Partially Paid";
//   }

//   return "Pending";
// }

// export default function ProjectDetailsDrawer({
//   project,
//   engineers,
//   onClose,
//   onProjectUpdated,
// }: DetailsDrawerProps) {
//   const [activeTab, setActiveTab] = useState<TabType>("overview");
//   const [isSavingEngineer, setIsSavingEngineer] = useState(false);

//   useEffect(() => {
//     if (project) {
//       setActiveTab("overview");
//     }
//   }, [project]);

//   const latestInvoice = useMemo(() => {
//     if (!project?.invoices?.length) return null;

//     return [...project.invoices].sort(
//       (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
//     )[0];
//   }, [project]);

//   if (!project) return null;

//   const normalizedStage = normalizeStage(project.customer.currentStage);
//   const progressPercent = getProgressPercentage(normalizedStage, project.status);

//   const invoiceAmount = latestInvoice ? Number(latestInvoice.amount) : 0;
//   const totalPaid =
//     latestInvoice?.payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) ||
//     0;
//   const pendingAmount = Math.max(0, invoiceAmount - totalPaid);
//   const paymentStatus = getPaymentStatus(invoiceAmount, totalPaid, latestInvoice?.status);

//   const canShowReconciliation = [
//     "INSTALLATION_COMPLETED",
//     "RECONCILIATION_PENDING",
//     "SERVICE_MAINTENANCE",
//   ].includes(normalizedStage);

//   const timelineSteps = [
//     { label: "Quotation Approved", key: "QUOTATION_APPROVED" },
//     { label: "Invoice Generated", key: "INVOICE_GENERATED" },
//     { label: "Payment Received", key: "PAYMENT_RECEIVED" },
//     { label: "Installation In Progress", key: "INSTALLATION_IN_PROGRESS" },
//     { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
//     { label: "Reconciliation Pending", key: "RECONCILIATION_PENDING" },
//     { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
//   ];

//   const currentTimelineIndex = timelineSteps.findIndex(
//     (step) => step.key === normalizedStage,
//   );

//   const handleEngineerChange = async (engineerId: string) => {
//     try {
//       setIsSavingEngineer(true);

//       const res = await fetch("/api/projects", {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           projectId: project.id,
//           assignedEngineerId: engineerId || null,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.error || "Failed to assign site engineer");
//       }

//       toast.success(
//         engineerId
//           ? "Site engineer assigned successfully"
//           : "Site engineer removed successfully",
//       );

//       onProjectUpdated(data);
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Failed to update site engineer");
//     } finally {
//       setIsSavingEngineer(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end scheme:light">
//       <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

//       <div className="relative z-10 flex h-full w-full max-w-130 flex-col bg-white text-slate-900 shadow-2xl">
//         <div className="shrink-0 border-b border-slate-200 bg-white p-5">
//           <div className="flex items-start justify-between gap-4">
//             <div className="min-w-0 flex-1">
//               <div className="flex flex-wrap items-center gap-2">
//                 <span className="rounded-full border border-[#1d6fa4]/15 bg-[#1d6fa4]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1d6fa4]">
//                   {project.projectCode}
//                 </span>

//                 <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
//                   {project.status}
//                 </span>
//               </div>

//               <h3 className="mt-2 truncate text-sm font-extrabold text-slate-950">
//                 {project.projectName}
//               </h3>

//               <p className="mt-1 text-xs font-semibold text-slate-500">
//                 {getStageLabel(normalizedStage)}
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={onClose}
//               className="rounded-lg border-none bg-transparent p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
//             >
//               <X size={18} />
//             </button>
//           </div>

//           <div className="mt-4">
//             <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
//               <span>Project Progress</span>
//               <span>{progressPercent}%</span>
//             </div>

//             <div className="h-2 overflow-hidden rounded-full bg-slate-100">
//               <div
//                 className="h-full rounded-full bg-[#1d6fa4] transition-all"
//                 style={{ width: `${progressPercent}%` }}
//               />
//             </div>
//           </div>
//         </div>

//         <div className="flex shrink-0 border-b border-slate-100 bg-slate-50/60 text-center">
//           {(["overview", "timeline", "materials", "payments", "team"] as TabType[]).map(
//             (tab) => (
//               <button
//                 key={tab}
//                 type="button"
//                 onClick={() => setActiveTab(tab)}
//                 className={`flex-1 cursor-pointer border-none bg-transparent px-2 py-3 text-[10px] font-extrabold uppercase tracking-wider transition ${
//                   activeTab === tab
//                     ? "bg-white text-black"
//                     : "text-gray-400 hover:text-gray-800"
//                 }`}
//               >
//                 {tab}
//               </button>
//             ),
//           )}
//         </div>

//         <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/30 p-4">
//           {activeTab === "overview" && (
//             <div className="space-y-4">
//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <User size={12} className="text-[#1d6fa4]" />
//                   Customer Information
//                 </h4>

//                 <div className="space-y-2 text-xs">
//                   <div className="flex justify-between gap-4">
//                     <span className="font-semibold text-slate-500">Name</span>
//                     <span className="text-right font-bold text-slate-900">
//                       {project.customer.name}
//                     </span>
//                   </div>

//                   <div className="flex justify-between gap-4">
//                     <span className="font-semibold text-slate-500">Phone</span>
//                     <span className="flex items-center gap-1 text-right font-bold text-slate-900">
//                       <Phone size={11} className="text-slate-400" />
//                       {project.customer.phone}
//                     </span>
//                   </div>

//                   {project.customer.email && (
//                     <div className="flex justify-between gap-4">
//                       <span className="font-semibold text-slate-500">Email</span>
//                       <span className="flex min-w-0 items-center gap-1 truncate text-right font-bold text-slate-900">
//                         <Mail size={11} className="shrink-0 text-slate-400" />
//                         {project.customer.email}
//                       </span>
//                     </div>
//                   )}

//                   <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
//                     <span className="shrink-0 font-semibold text-slate-500">
//                       Site Address
//                     </span>
//                     <span className="max-w-70 text-right font-bold text-slate-800">
//                       {project.customer.address || "Not provided"}
//                       {project.customer.city?.name
//                         ? `, ${project.customer.city.name}`
//                         : ""}
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <Layers size={12} className="text-[#1d6fa4]" />
//                   Project Specifications
//                 </h4>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                     <span className="text-[9px] font-bold uppercase text-slate-500">
//                       System Capacity
//                     </span>
//                     <div className="mt-1 text-sm font-extrabold text-slate-950">
//                       {Number(project.systemKw)} kW
//                     </div>
//                   </div>

//                   <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                     <span className="text-[9px] font-bold uppercase text-slate-500">
//                       Installation Type
//                     </span>
//                     <div className="mt-1 text-xs font-extrabold text-slate-950">
//                       {project.installationType || "Not set"}
//                     </div>
//                   </div>

//                   <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                     <span className="text-[9px] font-bold uppercase text-slate-500">
//                       Start Date
//                     </span>
//                     <div className="mt-1 text-xs font-extrabold text-slate-950">
//                       {formatDate(project.expectedStartDate)}
//                     </div>
//                   </div>

//                   <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                     <span className="text-[9px] font-bold uppercase text-slate-500">
//                       Completion Date
//                     </span>
//                     <div className="mt-1 text-xs font-extrabold text-slate-950">
//                       {formatDate(project.expectedCompletionDate)}
//                     </div>
//                   </div>
//                 </div>

//                 {project.notes && (
//                   <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
//                     <span className="text-[9px] font-bold uppercase text-slate-500">
//                       Notes
//                     </span>
//                     <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
//                       {project.notes}
//                     </p>
//                   </div>
//                 )}
//               </div>

//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <IndianRupee size={12} className="text-[#1d6fa4]" />
//                   Payment Snapshot
//                 </h4>

//                 {latestInvoice ? (
//                   <div className="grid grid-cols-3 gap-2">
//                     <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                       <div className="text-[9px] font-bold uppercase text-slate-500">
//                         Invoice
//                       </div>
//                       <div className="mt-1 text-xs font-extrabold text-slate-950">
//                         {formatCurrency(invoiceAmount)}
//                       </div>
//                     </div>

//                     <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
//                       <div className="text-[9px] font-bold uppercase text-emerald-600">
//                         Paid
//                       </div>
//                       <div className="mt-1 text-xs font-extrabold text-emerald-700">
//                         {formatCurrency(totalPaid)}
//                       </div>
//                     </div>

//                     <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
//                       <div className="text-[9px] font-bold uppercase text-amber-600">
//                         Pending
//                       </div>
//                       <div className="mt-1 text-xs font-extrabold text-amber-700">
//                         {formatCurrency(pendingAmount)}
//                       </div>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
//                     <div className="flex items-start gap-2">
//                       <AlertTriangle size={15} className="mt-0.5 text-amber-600" />
//                       <div>
//                         <div className="text-xs font-extrabold text-amber-800">
//                           Invoice not created yet
//                         </div>
//                         <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
//                           Create an invoice first. This project page will only reflect
//                           values from the invoice and payments table.
//                         </p>

//                         <a
//                           href={`/invoices?projectId=${project.id}`}
//                           className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
//                         >
//                           Go to Invoices
//                         </a>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeTab === "timeline" && (
//             <div className="space-y-4">
//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <Compass size={12} className="text-[#1d6fa4]" />
//                   Project Timeline
//                 </h4>

//                 <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-[11px] font-semibold leading-5 text-blue-800">
//                   This section is read-only. Pipeline movement should be handled only from
//                   the Pipeline page.
//                 </div>

//                 <div className="mt-4 space-y-3">
//                   {timelineSteps.map((step, index) => {
//                     const isCompleted =
//                       project.status === "COMPLETED" ||
//                       (currentTimelineIndex >= 0 && index < currentTimelineIndex);
//                     const isActive =
//                       project.status !== "COMPLETED" && index === currentTimelineIndex;

//                     return (
//                       <div key={step.key} className="flex gap-3">
//                         <div className="flex flex-col items-center">
//                           <div
//                             className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-extrabold ${
//                               isCompleted
//                                 ? "border-emerald-200 bg-emerald-50 text-emerald-600"
//                                 : isActive
//                                   ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
//                                   : "border-slate-200 bg-slate-50 text-slate-400"
//                             }`}
//                           >
//                             {isCompleted ? <CheckCircle2 size={14} /> : index + 1}
//                           </div>

//                           {index < timelineSteps.length - 1 && (
//                             <div className="h-8 w-px bg-slate-200" />
//                           )}
//                         </div>

//                         <div className="min-w-0 flex-1 pb-2">
//                           <div
//                             className={`text-xs font-extrabold ${
//                               isActive ? "text-[#1d6fa4]" : "text-slate-900"
//                             }`}
//                           >
//                             {step.label}
//                           </div>

//                           <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
//                             {isActive
//                               ? "Current stage"
//                               : isCompleted
//                                 ? "Completed"
//                                 : "Upcoming"}
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>

//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <Calendar size={12} className="text-[#1d6fa4]" />
//                   Installation Records
//                 </h4>

//                 {project.installations?.length ? (
//                   <div className="space-y-2">
//                     {project.installations.map((installation) => (
//                       <div
//                         key={installation.id}
//                         className="rounded-xl border border-slate-100 bg-slate-50 p-3"
//                       >
//                         <div className="flex items-center justify-between gap-3">
//                           <span className="text-xs font-extrabold text-slate-900">
//                             {installation.status}
//                           </span>
//                           <span className="text-[10px] font-bold text-slate-500">
//                             {formatDate(installation.installationDate)}
//                           </span>
//                         </div>

//                         {installation.remarks && (
//                           <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-600">
//                             {installation.remarks}
//                           </p>
//                         )}

//                         {installation.completedAt && (
//                           <p className="mt-1 text-[10px] font-bold text-emerald-600">
//                             Completed: {formatDateTime(installation.completedAt)}
//                           </p>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
//                     No installation record found yet.
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeTab === "materials" && (
//             <div className="space-y-4">
//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <PackageCheck size={12} className="text-[#1d6fa4]" />
//                   Material Reconciliation
//                 </h4>

//                 {!canShowReconciliation ? (
//                   <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
//                     <div className="flex items-start gap-2">
//                       <AlertTriangle
//                         size={15}
//                         className="mt-0.5 shrink-0 text-amber-600"
//                       />
//                       <div>
//                         <div className="text-xs font-extrabold text-amber-800">
//                           Reconciliation is not required yet
//                         </div>
//                         <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
//                           Material reconciliation should be handled after installation is
//                           completed.
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ) : project.materialReconciliations?.length ? (
//                   <div className="overflow-hidden rounded-xl border border-slate-200">
//                     <table className="w-full border-collapse text-left text-xs">
//                       <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500">
//                         <tr>
//                           <th className="px-3 py-2 font-bold">Material</th>
//                           <th className="px-3 py-2 text-right font-bold">Req.</th>
//                           <th className="px-3 py-2 text-right font-bold">Issued</th>
//                           <th className="px-3 py-2 text-right font-bold">Used</th>
//                           <th className="px-3 py-2 text-right font-bold">Remain</th>
//                         </tr>
//                       </thead>

//                       <tbody className="divide-y divide-slate-100 bg-white">
//                         {project.materialReconciliations.map((item) => (
//                           <tr key={item.id}>
//                             <td className="px-3 py-2">
//                               <div className="font-extrabold text-slate-900">
//                                 {item.material.name}
//                               </div>
//                               <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
//                                 {item.material.brand.name} · {item.material.category.name}
//                               </div>
//                             </td>
//                             <td className="px-3 py-2 text-right font-bold text-slate-700">
//                               {formatQty(Number(item.requiredQty))}
//                             </td>
//                             <td className="px-3 py-2 text-right font-bold text-slate-700">
//                               {formatQty(Number(item.issuedQty))}
//                             </td>
//                             <td className="px-3 py-2 text-right font-bold text-slate-700">
//                               {formatQty(Number(item.usedQty))}
//                             </td>
//                             <td className="px-3 py-2 text-right font-bold text-slate-900">
//                               {formatQty(Number(item.remainingQty))}{" "}
//                               <span className="text-[10px] text-slate-500">
//                                 {item.material.unit}
//                               </span>
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 ) : (
//                   <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
//                     No material reconciliation records found for this project.
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeTab === "payments" && (
//             <div className="space-y-4">
//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <DollarSign size={12} className="text-[#1d6fa4]" />
//                   Payment Details
//                 </h4>

//                 {!latestInvoice ? (
//                   <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
//                     <div className="flex items-start gap-2">
//                       <Receipt size={15} className="mt-0.5 text-amber-600" />
//                       <div>
//                         <div className="text-xs font-extrabold text-amber-800">
//                           Invoice not created yet
//                         </div>
//                         <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
//                           Payment details cannot be calculated until an invoice exists for
//                           this project.
//                         </p>

//                         <a
//                           href={`/invoices?projectId=${project.id}`}
//                           className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
//                         >
//                           Go to Invoices
//                         </a>
//                       </div>
//                     </div>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="grid grid-cols-3 gap-2">
//                       <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                         <div className="text-[9px] font-bold uppercase text-slate-500">
//                           Invoice Amount
//                         </div>
//                         <div className="mt-1 text-xs font-extrabold text-slate-950">
//                           {formatCurrency(invoiceAmount)}
//                         </div>
//                       </div>

//                       <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
//                         <div className="text-[9px] font-bold uppercase text-emerald-600">
//                           Paid
//                         </div>
//                         <div className="mt-1 text-xs font-extrabold text-emerald-700">
//                           {formatCurrency(totalPaid)}
//                         </div>
//                       </div>

//                       <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
//                         <div className="text-[9px] font-bold uppercase text-amber-600">
//                           Pending
//                         </div>
//                         <div className="mt-1 text-xs font-extrabold text-amber-700">
//                           {formatCurrency(pendingAmount)}
//                         </div>
//                       </div>
//                     </div>

//                     <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                       <div className="flex items-center justify-between gap-3">
//                         <div>
//                           <div className="text-[9px] font-bold uppercase text-slate-500">
//                             Latest Invoice
//                           </div>
//                           <div className="mt-1 text-xs font-extrabold text-slate-950">
//                             {latestInvoice.invoiceNumber}
//                           </div>
//                         </div>

//                         <span
//                           className={`rounded-full border px-2 py-1 text-[10px] font-extrabold uppercase ${
//                             paymentStatus === "Fully Paid"
//                               ? "border-emerald-100 bg-emerald-50 text-emerald-700"
//                               : paymentStatus === "Partially Paid"
//                                 ? "border-amber-100 bg-amber-50 text-amber-700"
//                                 : "border-slate-200 bg-white text-slate-600"
//                           }`}
//                         >
//                           {paymentStatus}
//                         </span>
//                       </div>
//                     </div>

//                     <div className="rounded-xl border border-slate-200 bg-white">
//                       <div className="border-b border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                         Payment History
//                       </div>

//                       {latestInvoice.payments?.length ? (
//                         <div className="divide-y divide-slate-100">
//                           {latestInvoice.payments.map((payment) => (
//                             <div
//                               key={payment.id}
//                               className="flex items-center justify-between gap-3 px-3 py-2"
//                             >
//                               <div className="flex min-w-0 items-center gap-2">
//                                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
//                                   <CreditCard size={14} />
//                                 </div>

//                                 <div className="min-w-0">
//                                   <div className="text-xs font-extrabold text-slate-900">
//                                     {payment.paymentMode.replaceAll("_", " ")}
//                                   </div>
//                                   <div className="truncate text-[10px] font-semibold text-slate-500">
//                                     {payment.transactionId || "No transaction ID"} ·{" "}
//                                     {formatDate(payment.paidAt)}
//                                   </div>
//                                 </div>
//                               </div>

//                               <div className="shrink-0 text-xs font-extrabold text-emerald-700">
//                                 {formatCurrency(Number(payment.amount))}
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       ) : (
//                         <div className="p-4 text-center text-xs font-semibold text-slate-500">
//                           No payment records found for this invoice.
//                         </div>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeTab === "team" && (
//             <div className="space-y-4">
//               <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                 <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                   <Users size={12} className="text-[#1d6fa4]" />
//                   Team Management
//                 </h4>

//                 <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
//                   <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                     Assigned Site Engineer
//                   </label>

//                   <select
//                     value={project.assignedEngineerId || ""}
//                     disabled={isSavingEngineer}
//                     onChange={(e) => handleEngineerChange(e.target.value)}
//                     className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-xs font-bold text-slate-800 outline-none transition focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
//                     style={selectArrowStyle}
//                   >
//                     <option value="">Unassigned</option>
//                     {engineers.map((engineer) => (
//                       <option key={engineer.id} value={engineer.id}>
//                         {engineer.name}
//                       </option>
//                     ))}
//                   </select>

//                   {isSavingEngineer && (
//                     <p className="mt-2 text-[10px] font-bold text-[#1d6fa4]">
//                       Updating site engineer...
//                     </p>
//                   )}
//                 </div>

//                 <div className="mt-4 rounded-xl border border-slate-100 bg-white p-3">
//                   <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                     Current Assignment
//                   </div>

//                   {project.assignedEngineer ? (
//                     <div className="flex items-center justify-between gap-3">
//                       <div className="flex min-w-0 items-center gap-2">
//                         <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d6fa4]/10 text-xs font-extrabold text-[#1d6fa4]">
//                           {project.assignedEngineer.name
//                             .split(" ")
//                             .map((part) => part[0])
//                             .join("")
//                             .slice(0, 2)
//                             .toUpperCase()}
//                         </div>

//                         <div className="min-w-0">
//                           <div className="truncate text-xs font-extrabold text-slate-900">
//                             {project.assignedEngineer.name}
//                           </div>

//                           <div className="truncate text-[10px] font-semibold text-slate-500">
//                             {project.assignedEngineer.email || "Site Engineer"}
//                           </div>
//                         </div>
//                       </div>

//                       <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-extrabold uppercase text-emerald-700">
//                         Assigned
//                       </span>
//                     </div>
//                   ) : (
//                     <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
//                       <UserCheck size={15} className="mt-0.5 shrink-0 text-amber-600" />
//                       <div>
//                         <div className="text-xs font-extrabold text-amber-800">
//                           No site engineer assigned
//                         </div>
//                         <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
//                           Select a site engineer above to assign this project.
//                         </p>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {engineers.length === 0 && (
//                   <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-semibold text-red-700">
//                     No active site engineers found. Create or activate a SITE_ENGINEER
//                     user first.
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Compass,
  CreditCard,
  DollarSign,
  IndianRupee,
  Layers,
  Loader2,
  Mail,
  PackageCheck,
  Phone,
  Receipt,
  User,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectItem } from "../page";

interface EngineerItem {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  cityId?: string | null;
}
interface InstallationProgressNote {
  id: string;
  remarks: string;
  projectStatus: string;
  mode: "COMPLETE_STAGE" | "ADD_NOTE";
  date: string;
  updatedBy: {
    id: string;
    name: string;
  } | null;
}

interface InstallationProgressStage {
  stageId: string;
  stageLabel: string;
  isCompleted: boolean;
  latestDate: string | null;
  notes: InstallationProgressNote[];
}

interface InstallationProgressResponse {
  projectId: string;
  completedStageIds: string[];
  completionPercent: number;
  completedStages: number;
  totalStages: number;
  stages: InstallationProgressStage[];
  timeline: Array<
    InstallationProgressNote & {
      stageId: string;
      stageLabel: string;
    }
  >;
}

interface DetailsDrawerProps {
  project: ProjectItem | null;
  engineers: EngineerItem[];
  onClose: () => void;
  onProjectUpdated: (updatedProject: ProjectItem) => void;
}

type TabType =
  | "overview"
  | "timeline"
  | "installation"
  | "materials"
  | "payments"
  | "team";

const selectArrowStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' strokeLinejoin='round' strokeWidth='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
  backgroundSize: "11px",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 8px center",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatDate(date?: string | null) {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date?: string | null) {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatQty(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2);
}

function normalizeStage(stage: string) {
  switch (stage) {
    case "INVOICE_ISSUED":
      return "INVOICE_GENERATED";
    case "INSTALLATION_STARTED":
      return "INSTALLATION_IN_PROGRESS";
    case "MATERIAL_RECONCILIATION":
      return "RECONCILIATION_PENDING";
    default:
      return stage;
  }
}

function getStageLabel(stage: string) {
  switch (normalizeStage(stage)) {
    case "QUOTATION_APPROVED":
      return "Quotation Approved";
    case "INVOICE_GENERATED":
      return "Invoice Generated";
    case "PAYMENT_RECEIVED":
      return "Payment Received";
    case "INSTALLATION_IN_PROGRESS":
      return "Installation In Progress";
    case "INSTALLATION_COMPLETED":
      return "Installation Completed";
    case "RECONCILIATION_PENDING":
      return "Reconciliation Pending";
    case "SERVICE_MAINTENANCE":
      return "Service / Handover";
    default:
      return stage
        .split("_")
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ");
  }
}

function getProgressPercentage(stage: string, status: string) {
  if (status === "COMPLETED") return 100;

  switch (normalizeStage(stage)) {
    case "QUOTATION_APPROVED":
      return 35;
    case "INVOICE_GENERATED":
      return 45;
    case "PAYMENT_RECEIVED":
      return 60;
    case "INSTALLATION_IN_PROGRESS":
      return 75;
    case "INSTALLATION_COMPLETED":
      return 90;
    case "RECONCILIATION_PENDING":
      return 95;
    case "SERVICE_MAINTENANCE":
      return 100;
    default:
      return 20;
  }
}

function getPaymentStatus(
  invoiceAmount: number,
  totalPaid: number,
  invoiceStatus?: string,
) {
  if (!invoiceAmount) return "No Invoice";

  if (invoiceStatus === "PAID" || totalPaid >= invoiceAmount - 1) {
    return "Fully Paid";
  }

  if (totalPaid > 0) {
    return "Partially Paid";
  }

  return "Pending";
}

export default function ProjectDetailsDrawer({
  project,
  engineers,
  onClose,
  onProjectUpdated,
}: DetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isSavingEngineer, setIsSavingEngineer] = useState(false);
  const [installationProgress, setInstallationProgress] =
    useState<InstallationProgressResponse | null>(null);
  const [isLoadingInstallationProgress, setIsLoadingInstallationProgress] =
    useState(false);
  const [installationProgressError, setInstallationProgressError] =
    useState("");
  const [installationProgressReloadKey, setInstallationProgressReloadKey] =
    useState(0);

  useEffect(() => {
    if (project) {
      setActiveTab("overview");
      setInstallationProgress(null);
      setInstallationProgressError("");
    }
  }, [project]);

  useEffect(() => {
    if (!project || activeTab !== "installation") return;

    let isMounted = true;

    async function loadInstallationProgress() {
      if (!project) return;
      try {
        setIsLoadingInstallationProgress(true);
        setInstallationProgressError("");

        const res = await fetch(
          `/api/projects/${project.id}/installation-progress`,
          {
            cache: "no-store",
          },
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load installation progress");
        }

        if (isMounted) {
          setInstallationProgress(data);
        }
      } catch (error: any) {
        if (isMounted) {
          setInstallationProgressError(
            error.message || "Failed to load installation progress",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingInstallationProgress(false);
        }
      }
    }

    loadInstallationProgress();

    return () => {
      isMounted = false;
    };
  }, [activeTab, project, installationProgressReloadKey]);

  const latestInvoice = useMemo(() => {
    if (!project?.invoices?.length) return null;

    return [...project.invoices].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  }, [project]);

  if (!project) return null;

  const normalizedStage = normalizeStage(project.customer.currentStage);
  const progressPercent = getProgressPercentage(
    normalizedStage,
    project.status,
  );
  const completedInstallationStages =
    installationProgress?.stages.filter((stage) => stage.isCompleted) ?? [];

  const invoiceAmount = latestInvoice ? Number(latestInvoice.amount) : 0;
  const totalPaid =
    latestInvoice?.payments?.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    ) || 0;
  const pendingAmount = Math.max(0, invoiceAmount - totalPaid);
  const paymentStatus = getPaymentStatus(
    invoiceAmount,
    totalPaid,
    latestInvoice?.status,
  );

  const canShowReconciliation = [
    "INSTALLATION_COMPLETED",
    "RECONCILIATION_PENDING",
    "SERVICE_MAINTENANCE",
  ].includes(normalizedStage);

  const timelineSteps = [
    { label: "Quotation Approved", key: "QUOTATION_APPROVED" },
    { label: "Invoice Generated", key: "INVOICE_GENERATED" },
    { label: "Payment Received", key: "PAYMENT_RECEIVED" },
    { label: "Installation In Progress", key: "INSTALLATION_IN_PROGRESS" },
    { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
    { label: "Reconciliation Pending", key: "RECONCILIATION_PENDING" },
    { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
  ];

  const currentTimelineIndex = timelineSteps.findIndex(
    (step) => step.key === normalizedStage,
  );

  const handleEngineerChange = async (engineerId: string) => {
    try {
      setIsSavingEngineer(true);

      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          assignedEngineerId: engineerId || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to assign site engineer");
      }

      toast.success(
        engineerId
          ? "Site engineer assigned successfully"
          : "Site engineer removed successfully",
      );

      onProjectUpdated(data);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to update site engineer");
    } finally {
      setIsSavingEngineer(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end scheme:light">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-130 flex-col bg-white text-slate-900 shadow-2xl">
        <div className="shrink-0 border-b border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#1d6fa4]/15 bg-[#1d6fa4]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1d6fa4]">
                  {project.projectCode}
                </span>

                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {project.status}
                </span>
              </div>

              <h3 className="mt-2 truncate text-sm font-extrabold text-slate-950">
                {project.projectName}
              </h3>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                {getStageLabel(normalizedStage)}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-none bg-transparent p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span>Project Progress</span>
              <span>{progressPercent}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1d6fa4] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 border-b border-slate-100 bg-slate-50/60 text-center">
          {(
            [
              "overview",
              "timeline",
              "installation",
              "materials",
              "payments",
              "team",
            ] as TabType[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 cursor-pointer border-none bg-transparent px-2 py-3 text-[10px] font-bold uppercase tracking-wider transition ${
                activeTab === tab
                  ? "bg-white text-black"
                  : "text-gray-400 hover:text-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/30 p-4">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <User size={12} className="text-[#1d6fa4]" />
                  Customer Information
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-slate-500">Name</span>
                    <span className="text-right font-bold text-slate-900">
                      {project.customer.name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-slate-500">Phone</span>
                    <span className="flex items-center gap-1 text-right font-bold text-slate-900">
                      <Phone size={11} className="text-slate-400" />
                      {project.customer.phone}
                    </span>
                  </div>

                  {project.customer.email && (
                    <div className="flex justify-between gap-4">
                      <span className="font-semibold text-slate-500">
                        Email
                      </span>
                      <span className="flex min-w-0 items-center gap-1 truncate text-right font-bold text-slate-900">
                        <Mail size={11} className="shrink-0 text-slate-400" />
                        {project.customer.email}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
                    <span className="shrink-0 font-semibold text-slate-500">
                      Site Address
                    </span>
                    <span className="max-w-70 text-right font-bold text-slate-800">
                      {project.customer.address || "Not provided"}
                      {project.customer.city?.name
                        ? `, ${project.customer.city.name}`
                        : ""}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Layers size={12} className="text-[#1d6fa4]" />
                  Project Specifications
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      System Capacity
                    </span>
                    <div className="mt-1 text-sm font-extrabold text-slate-950">
                      {Number(project.systemKw)} kW
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Installation Type
                    </span>
                    <div className="mt-1 text-xs font-extrabold text-slate-950">
                      {project.installationType || "Not set"}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Start Date
                    </span>
                    <div className="mt-1 text-xs font-extrabold text-slate-950">
                      {formatDate(project.expectedStartDate)}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Completion Date
                    </span>
                    <div className="mt-1 text-xs font-extrabold text-slate-950">
                      {formatDate(project.expectedCompletionDate)}
                    </div>
                  </div>
                </div>

                {project.notes && (
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-[9px] font-bold uppercase text-slate-500">
                      Notes
                    </span>
                    <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
                      {project.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <IndianRupee size={12} className="text-[#1d6fa4]" />
                  Payment Snapshot
                </h4>

                {latestInvoice ? (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-slate-500">
                        Invoice
                      </div>
                      <div className="mt-1 text-xs font-extrabold text-slate-950">
                        {formatCurrency(invoiceAmount)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-emerald-600">
                        Paid
                      </div>
                      <div className="mt-1 text-xs font-extrabold text-emerald-700">
                        {formatCurrency(totalPaid)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <div className="text-[9px] font-bold uppercase text-amber-600">
                        Pending
                      </div>
                      <div className="mt-1 text-xs font-extrabold text-amber-700">
                        {formatCurrency(pendingAmount)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        size={15}
                        className="mt-0.5 text-amber-600"
                      />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          Invoice not created yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Create an invoice first. This project page will only
                          reflect values from the invoice and payments table.
                        </p>

                        <a
                          href={`/invoices?projectId=${project.id}`}
                          className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
                        >
                          Go to Invoices
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Compass size={12} className="text-[#1d6fa4]" />
                  Project Timeline
                </h4>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-[11px] font-semibold leading-5 text-blue-800">
                  This section is read-only. Pipeline movement should be handled
                  only from the Pipeline page.
                </div>

                <div className="mt-4 space-y-3">
                  {timelineSteps.map((step, index) => {
                    const isCompleted =
                      project.status === "COMPLETED" ||
                      (currentTimelineIndex >= 0 &&
                        index < currentTimelineIndex);
                    const isActive =
                      project.status !== "COMPLETED" &&
                      index === currentTimelineIndex;

                    return (
                      <div key={step.key} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-extrabold ${
                              isCompleted
                                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                : isActive
                                  ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                                  : "border-slate-200 bg-slate-50 text-slate-400"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 size={14} />
                            ) : (
                              index + 1
                            )}
                          </div>

                          {index < timelineSteps.length - 1 && (
                            <div className="h-8 w-px bg-slate-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pb-2">
                          <div
                            className={`text-xs font-extrabold ${
                              isActive ? "text-[#1d6fa4]" : "text-slate-900"
                            }`}
                          >
                            {step.label}
                          </div>

                          <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                            {isActive
                              ? "Current stage"
                              : isCompleted
                                ? "Completed"
                                : "Upcoming"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Calendar size={12} className="text-[#1d6fa4]" />
                  Installation Records
                </h4>

                {project.installations?.length ? (
                  <div className="space-y-2">
                    {project.installations.map((installation) => (
                      <div
                        key={installation.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-extrabold text-slate-900">
                            {installation.status}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500">
                            {formatDate(installation.installationDate)}
                          </span>
                        </div>

                        {installation.remarks && (
                          <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-600">
                            {installation.remarks}
                          </p>
                        )}

                        {installation.completedAt && (
                          <p className="mt-1 text-[10px] font-bold text-emerald-600">
                            Completed: {formatDateTime(installation.completedAt)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                    No installation record found yet.
                  </div>
                )}
              </div> */}
            </div>
          )}

          {activeTab === "installation" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <Wrench size={12} className="text-[#1d6fa4]" />
                      Site Engineer Installation Progress
                    </h4>
                    <p className="mt-1 text-[11px] font-semibold leading-5 text-slate-500">
                      Shows only work updates submitted by the assigned site
                      engineer.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setInstallationProgress(null);
                      setInstallationProgressError("");
                      setInstallationProgressReloadKey((value) => value + 1);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 transition hover:border-[#1d6fa4] hover:text-[#1d6fa4]"
                  >
                    Refresh
                  </button>
                </div>

                {isLoadingInstallationProgress ? (
                  <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-5 text-xs font-bold text-slate-600">
                    <Loader2
                      size={15}
                      className="animate-spin text-[#1d6fa4]"
                    />
                    Loading installation progress...
                  </div>
                ) : installationProgressError ? (
                  <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-xs font-semibold text-red-700">
                    {installationProgressError}
                  </div>
                ) : installationProgress ? (
                  <>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Completed
                        </div>
                        <div className="mt-1 text-sm font-extrabold text-slate-950">
                          {installationProgress.completedStages}/
                          {installationProgress.totalStages}
                        </div>
                      </div>

                      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-blue-600">
                          Progress
                        </div>
                        <div className="mt-1 text-sm font-extrabold text-blue-700">
                          {installationProgress.completionPercent}%
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-emerald-600">
                          Updates
                        </div>
                        <div className="mt-1 text-sm font-extrabold text-emerald-700">
                          {installationProgress.timeline.length}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <span>Installation Completion</span>
                        <span>{installationProgress.completionPercent}%</span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#1d6fa4] transition-all"
                          style={{
                            width: `${installationProgress.completionPercent}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      {completedInstallationStages.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500">
                          No site engineer progress updates found yet.
                        </div>
                      ) : (
                        completedInstallationStages.map((stage) => (
                          <div
                            key={stage.stageId}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs font-extrabold text-slate-950">
                                  {stage.stageLabel}
                                </div>
                                <div className="mt-1 text-[10px] font-bold text-slate-500">
                                  Last updated:{" "}
                                  {formatDateTime(stage.latestDate)}
                                </div>
                              </div>

                              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-extrabold uppercase text-emerald-700">
                                Done
                              </span>
                            </div>

                            <div className="mt-3 space-y-2">
                              {stage.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className="rounded-lg border border-slate-200 bg-white p-3"
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="text-[9px] font-bold uppercase text-slate-500">
                                      {note.mode === "ADD_NOTE"
                                        ? "Additional Note"
                                        : "Stage Completed"}
                                    </span>
                                    <span className="text-[9px] font-bold text-slate-500">
                                      {formatDateTime(note.date)}
                                    </span>
                                  </div>

                                  <p className="mt-2 text-xs font-semibold leading-5 text-slate-700">
                                    {note.remarks || "No remarks added."}
                                  </p>

                                  <p className="mt-2 text-[10px] font-bold text-slate-500">
                                    Updated by{" "}
                                    {note.updatedBy?.name || "Unknown user"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500">
                    Open this tab to load installation progress.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "materials" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <PackageCheck size={12} className="text-[#1d6fa4]" />
                  Material Reconciliation
                </h4>

                {!canShowReconciliation ? (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          Reconciliation is not required yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Material reconciliation should be handled after
                          installation is completed.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : project.materialReconciliations?.length ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-3 py-2 font-bold">Material</th>
                          <th className="px-3 py-2 text-right font-bold">
                            Req.
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Issued
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Used
                          </th>
                          <th className="px-3 py-2 text-right font-bold">
                            Remain
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100 bg-white">
                        {project.materialReconciliations.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2">
                              <div className="font-extrabold text-slate-900">
                                {item.material.name}
                              </div>
                              <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                                {item.material.brand.name} ·{" "}
                                {item.material.category.name}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.requiredQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.issuedQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-700">
                              {formatQty(Number(item.usedQty))}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-slate-900">
                              {formatQty(Number(item.remainingQty))}{" "}
                              <span className="text-[10px] text-slate-500">
                                {item.material.unit}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                    No material reconciliation records found for this project.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <DollarSign size={12} className="text-[#1d6fa4]" />
                  Payment Details
                </h4>

                {!latestInvoice ? (
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <Receipt size={15} className="mt-0.5 text-amber-600" />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          Invoice not created yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Payment details cannot be calculated until an invoice
                          exists for this project.
                        </p>

                        <a
                          href={`/invoices?projectId=${project.id}`}
                          className="mt-2 inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white no-underline hover:bg-amber-700"
                        >
                          Go to Invoices
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-slate-500">
                          Invoice Amount
                        </div>
                        <div className="mt-1 text-xs font-extrabold text-slate-950">
                          {formatCurrency(invoiceAmount)}
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-emerald-600">
                          Paid
                        </div>
                        <div className="mt-1 text-xs font-extrabold text-emerald-700">
                          {formatCurrency(totalPaid)}
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                        <div className="text-[9px] font-bold uppercase text-amber-600">
                          Pending
                        </div>
                        <div className="mt-1 text-xs font-extrabold text-amber-700">
                          {formatCurrency(pendingAmount)}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[9px] font-bold uppercase text-slate-500">
                            Latest Invoice
                          </div>
                          <div className="mt-1 text-xs font-extrabold text-slate-950">
                            {latestInvoice.invoiceNumber}
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-2 py-1 text-[10px] font-extrabold uppercase ${
                            paymentStatus === "Fully Paid"
                              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                              : paymentStatus === "Partially Paid"
                                ? "border-amber-100 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-white text-slate-600"
                          }`}
                        >
                          {paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Payment History
                      </div>

                      {latestInvoice.payments?.length ? (
                        <div className="divide-y divide-slate-100">
                          {latestInvoice.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex items-center justify-between gap-3 px-3 py-2"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                  <CreditCard size={14} />
                                </div>

                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-slate-900">
                                    {payment.paymentMode.replaceAll("_", " ")}
                                  </div>
                                  <div className="truncate text-[10px] font-semibold text-slate-500">
                                    {payment.transactionId ||
                                      "No transaction ID"}{" "}
                                    · {formatDate(payment.paidAt)}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 text-xs font-extrabold text-emerald-700">
                                {formatCurrency(Number(payment.amount))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs font-semibold text-slate-500">
                          No payment records found for this invoice.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === "team" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Users size={12} className="text-[#1d6fa4]" />
                  Team Management
                </h4>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Assigned Site Engineer
                  </label>

                  <select
                    value={project.assignedEngineerId || ""}
                    disabled={isSavingEngineer}
                    onChange={(e) => handleEngineerChange(e.target.value)}
                    className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-xs font-bold text-slate-800 outline-none transition focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                    style={selectArrowStyle}
                  >
                    <option value="">Unassigned</option>
                    {engineers.map((engineer) => (
                      <option key={engineer.id} value={engineer.id}>
                        {engineer.name}
                      </option>
                    ))}
                  </select>

                  {isSavingEngineer && (
                    <p className="mt-2 text-[10px] font-bold text-[#1d6fa4]">
                      Updating site engineer...
                    </p>
                  )}
                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-white p-3">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Current Assignment
                  </div>

                  {project.assignedEngineer ? (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d6fa4]/10 text-xs font-extrabold text-[#1d6fa4]">
                          {project.assignedEngineer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="truncate text-xs font-extrabold text-slate-900">
                            {project.assignedEngineer.name}
                          </div>

                          <div className="truncate text-[10px] font-semibold text-slate-500">
                            {project.assignedEngineer.email || "Site Engineer"}
                          </div>
                        </div>
                      </div>

                      <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 text-[9px] font-extrabold uppercase text-emerald-700">
                        Assigned
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
                      <UserCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          No site engineer assigned
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Select a site engineer above to assign this project.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {engineers.length === 0 && (
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-semibold text-red-700">
                    No active site engineers found. Create or activate a
                    SITE_ENGINEER user first.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
