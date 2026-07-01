/* eslint-disable react-hooks/set-state-in-effect */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable react-hooks/set-state-in-effect */
// import React, { useState, useEffect } from "react";
// import {
//   X,
//   User,
//   Phone,
//   Mail,
//   // MapPin,
//   // Calendar,
//   Layers,
//   CheckCircle2,
//   FileText,
//   DollarSign,
//   Users,
//   // Compass,
//   // AlertCircle,
//   // Clock,
//   // ExternalLink,
//   // ChevronRight,
//   // TrendingUp,
// } from "lucide-react";
// import { toast } from "sonner";
// import { ProjectItem } from "../page";

// interface DetailsDrawerProps {
//   project: ProjectItem | null;
//   engineers: Array<{ id: string; name: string }>;
//   onClose: () => void;
//   onProjectUpdated: (updatedProject: ProjectItem) => void;
// }

// type TabType = "overview" | "timeline" | "materials" | "payments" | "team" | "documents";

// export default function ProjectDetailsDrawer({
//   project,
//   engineers,
//   onClose,
//   onProjectUpdated,
// }: DetailsDrawerProps) {
//   const [activeTab, setActiveTab] = useState<TabType>("overview");
//   const [isSaving, setIsSaving] = useState(false);

//   // Sync tab selection when project changes
//   useEffect(() => {
//     if (project) {
//       setActiveTab("overview");
//     }
//   }, [project]);

//   if (!project) return null;

//   // 1. Calculations & Specs derivation
//   const quote = project.quotations?.[0];
//   const projectValue = quote
//     ? Number(quote.finalAmount)
//     : Number(project.systemKw) * 65000;
//   // const projectValue = Number(quote?.finalAmount);

//   // Payments calculations
//   const invoice = project.invoices?.[0];
//   const totalPaid = invoice?.payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
//   const pendingAmount = Math.max(0, projectValue - totalPaid);

//   let paymentStatus = "Pending";
//   if (totalPaid >= projectValue - 1) {
//     paymentStatus = "Fully Paid";
//   } else if (totalPaid > 0) {
//     paymentStatus = "Partially Paid";
//   }

//   // Derive specs from system size or code
//   const getSpecs = () => {
//     const kw = Number(project.systemKw);
//     if (kw >= 20) {
//       return {
//         plantType: "Commercial On-Grid",
//         roofType: "Industrial Metal Sheet",
//         installationType: "Roof Mounted Grid-Tie",
//       };
//     } else if (kw >= 10) {
//       return {
//         plantType: "Agricultural Hybrid",
//         roofType: "Ground Mounted Structure",
//         installationType: "Ground Mounted",
//       };
//     } else {
//       return {
//         plantType: "Residential On-Grid",
//         roofType: "RCC Flat Slab Roof",
//         installationType: "Elevated Roof Structure",
//       };
//     }
//   };

//   const specs = getSpecs();

//   // Dynamic progress calculation based on pipeline stage
//   const getProgressPercentage = () => {
//     const stage = project.customer.currentStage;
//     switch (stage) {
//       // case "LEAD":
//       // case "LEAD_FOLLOWUP":
//       // case "SITE_VISIT":
//       //   return 10;
//       // case "SITE_VISIT_COMPLETED":
//       //   return 20;
//       // case "QUOTATION_ISSUED":
//       //   return 30;
//       // case "QUOTATION_APPROVED":
//       //   return 40;
//       // case "INVOICE_ISSUED":
//       //   return 50;
//       // case "PAYMENT_RECEIVED":
//       //   return 65;
//       // case "INSTALLATION_STARTED":
//       //   return 80;
//       // case "INSTALLATION_COMPLETED":
//       //   return 90;
//       // case "MATERIAL_RECONCILIATION":
//       // case "SERVICE_MAINTENANCE":
//       case "INVOICE_GENERATED":
//         return 50;
//       case "PAYMENT_RECEIVED":
//         return 65;
//       case "INSTALLATION_IN_PROGRESS":
//         return 80;
//       case "INSTALLATION_COMPLETED":
//         return 90;
//       case "RECONCILIATION_PENDING":
//       case "SERVICE_MAINTENANCE":
//         return 100;
//       default:
//         return 10;
//     }
//   };

//   const progressPercent = getProgressPercentage();

//   // 2. Net Metering & Subsidy steps
//   const getNetMeterStep = () => {
//     const stage = project.customer.currentStage;
//     if (project.status === "COMPLETED" || stage === "SERVICE_MAINTENANCE") return 4; // Commissioned
//     // if (stage === "MATERIAL_RECONCILIATION") return 3; // Commissioning / Installation
//     if (stage === "RECONCILIATION_PENDING") return 3; // Commissioning / Installation
//     if (stage === "INSTALLATION_COMPLETED") return 2; // Installation
//     // if (stage === "INSTALLATION_STARTED") return 2; // Installation
//     if (stage === "INSTALLATION_IN_PROGRESS") return 2; // Installation
//     // if (["INVOICE_ISSUED", "PAYMENT_RECEIVED"].includes(stage)) return 1; // Feasibility Study
//     if (["INVOICE_GENERATED", "PAYMENT_RECEIVED"].includes(stage)) return 1; // Feasibility Study
//     return 0; // Application
//   };

//   const getSubsidyStep = () => {
//     const stage = project.customer.currentStage;
//     if (project.status === "COMPLETED" || stage === "SERVICE_MAINTENANCE") return 4; // Disbursed
//     // if (stage === "MATERIAL_RECONCILIATION") return 3; // Approved
//     if (stage === "RECONCILIATION_PENDING") return 3; // Approved
//     // if (stage === "INSTALLATION_COMPLETED" || stage === "INSTALLATION_STARTED") return 2; // Document Verification
//     if (stage === "INSTALLATION_COMPLETED" || stage === "INSTALLATION_IN_PROGRESS")
//       return 2; // Document Verification
//     if (["QUOTATION_APPROVED", "INVOICE_ISSUED", "PAYMENT_RECEIVED"].includes(stage))
//       return 1; // Verification
//     return 0; // Applied
//   };

//   const netMeterActiveStep = getNetMeterStep();
//   const subsidyActiveStep = getSubsidyStep();

//   // 3. API Updates Handler
//   const handleUpdate = async (field: string, value: string) => {
//     try {
//       setIsSaving(true);
//       const res = await fetch("/api/projects", {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           projectId: project.id,
//           [field]: value,
//         }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Failed to update project settings");

//       toast.success(`Successfully updated project ${field}`);
//       onProjectUpdated(data);
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Something went wrong");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const getTimelineSteps = () => {
//     const current = project.customer.currentStage;
//     // const stages = [
//     //   { label: "Approved", key: "QUOTATION_APPROVED" },
//     //   { label: "Invoiced", key: "INVOICE_ISSUED" },
//     //   { label: "Deposit Paid", key: "PAYMENT_RECEIVED" },
//     //   { label: "Installation Started", key: "INSTALLATION_STARTED" },
//     //   { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
//     //   { label: "Materials Reconciled", key: "MATERIAL_RECONCILIATION" },
//     //   { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
//     // ];
//     const stages = [
//       { label: "Approved", key: "QUOTATION_APPROVED" },
//       { label: "Invoiced", key: "INVOICE_GENERATED" },
//       { label: "Deposit Paid", key: "PAYMENT_RECEIVED" },
//       { label: "Installation Started", key: "INSTALLATION_IN_PROGRESS" },
//       { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
//       { label: "Materials Reconciled", key: "RECONCILIATION_PENDING" },
//       { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
//     ];

//     const currentIdx = stages.findIndex((s) => s.key === current);
//     return stages.map((s, idx) => ({
//       ...s,
//       completed: idx <= currentIdx || project.status === "COMPLETED",
//       active: idx === currentIdx && project.status !== "COMPLETED",
//     }));
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end ">
//       {/* Backdrop overlay */}
//       <div
//         className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
//         onClick={onClose}
//       />

//       {/* Slide-in Drawer Sheet */}
//       <div className="relative w-full max-w-125 bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
//         {/* Drawer Header */}
//         <div className="p-5 border-b border-gray-200/60 flex items-center justify-between shrink-0 bg-white">
//           <div className="flex-1 min-w-0 pr-4">
//             <div className="flex items-center gap-2">
//               <span className="text-[10px] font-extrabold text-[#1d6fa4] bg-[#1d6fa4]/10 border border-[#1d6fa4]/15 px-2 py-0.5 rounded-full uppercase tracking-wider">
//                 {project.projectCode}
//               </span>
//               {isSaving && (
//                 <span className="text-[9px] text-gray-400 font-semibold animate-pulse">
//                   Saving changes...
//                 </span>
//               )}
//             </div>
//             <h3 className="text-sm font-extrabold text-gray-800 truncate mt-1.5">
//               {project.projectName}
//             </h3>
//           </div>

//           <div className="flex items-center gap-3">
//             {/* Status Selector */}
//             <select
//               value={project.status}
//               disabled={isSaving}
//               onChange={(e) => handleUpdate("status", e.target.value)}
//               className="h-8.5 rounded-lg border border-gray-200 bg-white hover:border-gray-305 px-2.5 pr-7 text-xs text-gray-700 font-bold outline-none focus:border-[#1d6fa4] transition-all cursor-pointer appearance-none shadow-xs"
//               style={{
//                 backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
//                 backgroundSize: "11px",
//                 backgroundRepeat: "no-repeat",
//                 backgroundPosition: "right 7px center",
//               }}
//             >
//               <option value="ACTIVE">Active</option>
//               <option value="ON_HOLD">On Hold</option>
//               <option value="COMPLETED">Completed</option>
//               <option value="CANCELLED">Cancelled</option>
//             </select>

//             <button
//               onClick={onClose}
//               className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-none bg-transparent"
//             >
//               <X size={18} />
//             </button>
//           </div>
//         </div>

//         {/* Tab Selection */}
//         <div className="flex border-b border-gray-100 bg-gray-50/50 shrink-0 text-center ">
//           {(
//             [
//               "overview",
//               "timeline",
//               "materials",
//               "payments",
//               "team",
//               "documents",
//             ] as TabType[]
//           ).map((tab) => (
//             <button
//               key={tab}
//               onClick={() => setActiveTab(tab)}
//               className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer border-none bg-transparent ${
//                 activeTab === tab
//                   ? "border-[#1d6fa4] text-[#1d6fa4] bg-white font-extrabold"
//                   : "border-transparent text-gray-500 hover:text-gray-700"
//               }`}
//             >
//               {tab}
//             </button>
//           ))}
//         </div>

//         {/* Scrollable Content Container */}
//         <div className="flex-1 overflow-y-auto p-4.5 min-h-0 bg-gray-50/20">
//           {/* TAB 1: OVERVIEW */}
//           {activeTab === "overview" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               {/* Customer Info Card */}
//               <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
//                   <User size={12} className="text-[#1d6fa4]" /> Customer Information
//                 </h4>

//                 <div className="flex flex-col gap-2">
//                   <div className="flex justify-between items-center text-xs">
//                     <span className="text-gray-400 font-semibold">Name</span>
//                     <span className="text-gray-800 font-bold">
//                       {project.customer.name}
//                     </span>
//                   </div>
//                   <div className="flex justify-between items-center text-xs">
//                     <span className="text-gray-400 font-semibold">Phone</span>
//                     <span className="text-gray-800 font-bold flex items-center gap-1">
//                       <Phone size={11} className="text-gray-800" />{" "}
//                       {project.customer.phone}
//                     </span>
//                   </div>
//                   {project.customer.email && (
//                     <div className="flex justify-between items-center text-xs">
//                       <span className="text-gray-400 font-semibold">Email</span>
//                       <span className="text-gray-800 font-bold flex items-center gap-1">
//                         <Mail size={11} className="text-gray-800" />{" "}
//                         {project.customer.email}
//                       </span>
//                     </div>
//                   )}
//                   {project.customer.address && (
//                     <div className="flex justify-between items-start text-xs pt-1.5 border-t border-gray-50">
//                       <span className="text-gray-400 font-semibold shrink-0">
//                         Site Address
//                       </span>
//                       <span className="text-gray-700 font-bold text-right pl-4 max-w-70">
//                         {project.customer.address}, {project.customer.city?.name}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Specs Card */}
//               <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
//                   <Layers size={12} className="text-[#1d6fa4]" /> Project Specifications
//                 </h4>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
//                     <span className="text-[9px] font-bold text-gray-500 uppercase">
//                       System Capacity
//                     </span>
//                     <div className="text-sm font-extrabold text-gray-800 mt-0.5">
//                       {Number(project.systemKw)} kW
//                     </div>
//                   </div>
//                   <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
//                     <span className="text-[9px] font-bold text-gray-500 uppercase">
//                       Project Valuation
//                     </span>
//                     <div className="text-sm font-extrabold text-gray-800 text-emerald-650 mt-0.5">
//                       ₹{projectValue.toLocaleString("en-IN")}
//                     </div>
//                   </div>
//                   <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
//                     <span className="text-[9px] font-bold text-gray-500 uppercase">
//                       Plant Type
//                     </span>
//                     <div className="text-xs font-bold text-gray-700 mt-0.5">
//                       {specs.plantType}
//                     </div>
//                   </div>
//                   <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
//                     <span className="text-[9px] font-bold text-gray-500 uppercase">
//                       Roof Structural Type
//                     </span>
//                     <div className="text-xs font-bold text-gray-700 mt-0.5">
//                       {specs.roofType}
//                     </div>
//                   </div>
//                   <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100 col-span-2">
//                     <span className="text-[9px] font-bold text-gray-500 uppercase">
//                       Installation Method
//                     </span>
//                     <div className="text-xs font-bold text-gray-700 mt-0.5">
//                       {specs.installationType}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Solar Specific Steppers */}
//               {/* <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
//                   <Compass size={12} className="text-[#1d6fa4]" /> Solar Specific Trackers
//                 </h4>

//                 <div className="mb-4">
//                   <div className="flex justify-between items-center mb-1.5">
//                     <span className="text-[10px] font-bold text-gray-700 uppercase">
//                       Net Metering Status
//                     </span>
//                     <span className="text-[9px] font-bold text-emerald-600">
//                       {netMeterActiveStep === 4
//                         ? "Commissioned"
//                         : `Step ${netMeterActiveStep + 1}/4`}
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1.5">
//                     {["Application", "Feasibility", "Installation", "Grid Connect"].map(
//                       (step, idx) => {
//                         const completed = idx < netMeterActiveStep;
//                         const active = idx === netMeterActiveStep;
//                         return (
//                           <div key={step} className="flex-1 flex flex-col items-center">
//                             <div
//                               className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
//                                 completed
//                                   ? "bg-emerald-500 border-emerald-500 text-white"
//                                   : active
//                                     ? "bg-blue-500 border-blue-500 text-white"
//                                     : "bg-white border-gray-200 text-gray-400"
//                               }`}
//                             >
//                               {idx + 1}
//                             </div>
//                             <span
//                               className={`text-[8px] mt-0.5 truncate max-w-12.5 font-semibold ${active ? "text-blue-500 font-bold" : completed ? "text-emerald-500" : "text-gray-400"}`}
//                             >
//                               {step}
//                             </span>
//                           </div>
//                         );
//                       },
//                     )}
//                   </div>
//                 </div>

//                 <div>
//                   <div className="flex justify-between items-center mb-1.5">
//                     <span className="text-[10px] font-bold text-gray-700 uppercase">
//                       Govt Subsidy tracker
//                     </span>
//                     <span className="text-[9px] font-bold text-emerald-600">
//                       {subsidyActiveStep === 4
//                         ? "Disbursed"
//                         : `Step ${subsidyActiveStep + 1}/4`}
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1.5">
//                     {["Applied", "Verify", "Approved", "Disbursed"].map((step, idx) => {
//                       const completed = idx < subsidyActiveStep;
//                       const active = idx === subsidyActiveStep;
//                       return (
//                         <div key={step} className="flex-1 flex flex-col items-center">
//                           <div
//                             className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
//                               completed
//                                 ? "bg-emerald-500 border-emerald-500 text-white"
//                                 : active
//                                   ? "bg-[#1d6fa4] border-[#1d6fa4] text-white"
//                                   : "bg-white border-gray-200 text-gray-400"
//                             }`}
//                           >
//                             {idx + 1}
//                           </div>
//                           <span
//                             className={`text-[8px] mt-0.5 truncate max-w-12.5 font-semibold ${active ? "text-[#1d6fa4] font-bold" : completed ? "text-emerald-500" : "text-gray-400"}`}
//                           >
//                             {step}
//                           </span>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </div> */}
//             </div>
//           )}

//           {/* TAB 2: TIMELINE */}
//           {activeTab === "timeline" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               {/* Progress Card */}
//               <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="text-xs font-bold text-gray-700 uppercase">
//                     Installation Milestones
//                   </span>
//                   <span className="text-sm font-extrabold text-[#1d6fa4]">
//                     {progressPercent}%
//                   </span>
//                 </div>

//                 {/* Progress bar */}
//                 <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden mb-4">
//                   <div
//                     className="h-full bg-linear-to-r from-sky-500 to-[#1d6fa4] rounded-full transition-all duration-300"
//                     style={{ width: `${progressPercent}%` }}
//                   />
//                 </div>

//                 {/* Progress Stepper List */}
//                 <div className="flex flex-col gap-4 pl-2 relative before:absolute before:left-4.25 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
//                   {getTimelineSteps().map((step, idx) => (
//                     <div key={step.label} className="flex items-center gap-3.5 relative">
//                       <div
//                         className={`w-5.5 h-5.5 rounded-full flex items-center justify-center border-2 shrink-0 z-10 ${
//                           step.completed
//                             ? "bg-emerald-500 border-emerald-500 text-white"
//                             : step.active
//                               ? "bg-white border-[#1d6fa4] text-[#1d6fa4] animate-pulse"
//                               : "bg-white border-gray-200 text-gray-400"
//                         }`}
//                       >
//                         {step.completed ? (
//                           <CheckCircle2
//                             size={10}
//                             className="fill-emerald-500 text-white"
//                           />
//                         ) : (
//                           <span className="text-[9px] font-bold">{idx + 1}</span>
//                         )}
//                       </div>
//                       <div className="flex-1 flex justify-between items-center">
//                         <span
//                           className={`text-xs font-bold ${step.active ? "text-gray-900 font-extrabold" : step.completed ? "text-gray-800" : "text-gray-400"}`}
//                         >
//                           {step.label}
//                         </span>
//                         {step.active && (
//                           <span className="text-[9px] bg-blue-50 text-blue-500 font-extrabold border border-blue-100 rounded px-1 py-0.2 animate-pulse uppercase">
//                             Current Stage
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Pipeline Stage Changer */}
//               <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
//                   Advance Pipeline Stage
//                 </h4>
//                 <div className="flex gap-2 relative">
//                   <select
//                     value={project.customer.currentStage}
//                     disabled={isSaving}
//                     onChange={(e) => handleUpdate("currentStage", e.target.value)}
//                     className="flex-1 h-9 rounded-lg border border-gray-200 bg-white hover:border-gray-300 px-3 pr-8.5 text-xs text-gray-700 font-semibold outline-none transition-all focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 cursor-pointer appearance-none shadow-xs"
//                     style={{
//                       backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
//                       backgroundSize: "12px",
//                       backgroundRepeat: "no-repeat",
//                       backgroundPosition: "right 10px center",
//                     }}
//                   >
//                     {/* <option value="QUOTATION_APPROVED">Approved</option>
//                     <option value="INVOICE_ISSUED">Invoiced</option>
//                     <option value="PAYMENT_RECEIVED">Paid</option>
//                     <option value="INSTALLATION_STARTED">Installation Started</option>
//                     <option value="INSTALLATION_COMPLETED">Installation Completed</option>
//                     <option value="MATERIAL_RECONCILIATION">Reconciliation</option>
//                     <option value="SERVICE_MAINTENANCE">Service / Handover</option> */}
//                     <option value="QUOTATION_APPROVED">Approved</option>
//                     <option value="INVOICE_GENERATED">Invoiced</option>
//                     <option value="PAYMENT_RECEIVED">Paid</option>
//                     <option value="INSTALLATION_IN_PROGRESS">Installation Started</option>
//                     <option value="INSTALLATION_COMPLETED">Installation Completed</option>
//                     <option value="RECONCILIATION_PENDING">Reconciliation</option>
//                     <option value="SERVICE_MAINTENANCE">Service / Handover</option>
//                   </select>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* TAB 3: MATERIALS */}
//           {activeTab === "materials" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
//                 <div className="p-3.5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
//                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
//                     Material Reconciliation
//                   </span>
//                   <span className="text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-lg border border-amber-250/40 font-extrabold uppercase">
//                     Audited Allocations
//                   </span>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <table className="w-full text-left text-xs border-collapse">
//                     <thead>
//                       <tr className="bg-gray-50/20 border-b border-gray-100 text-[9px] text-gray-400 uppercase font-bold ">
//                         <th className="px-3.5 py-2.5">Material</th>
//                         <th className="px-3.5 py-2.5 text-center">Req.</th>
//                         <th className="px-3.5 py-2.5 text-center">Issued</th>
//                         <th className="px-3.5 py-2.5 text-center">Used</th>
//                         <th className="px-3.5 py-2.5 text-center">Shortage</th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-100 bg-white">
//                       {project.materialReconciliations &&
//                       project.materialReconciliations.length > 0 ? (
//                         project.materialReconciliations.map((m) => {
//                           const req = Number(m.requiredQty);
//                           const issued = Number(m.issuedQty);
//                           const shortage = Math.max(0, req - issued);

//                           return (
//                             <tr
//                               key={m.id}
//                               className="hover:bg-gray-55/30 transition-colors font-medium"
//                             >
//                               <td className="px-3.5 py-3">
//                                 <div className="text-[11px] font-bold text-gray-800 leading-tight">
//                                   {m.material.name}
//                                 </div>
//                                 <div className="text-[9px] text-gray-400 mt-0.5 font-bold">
//                                   {m.material.brand?.name} • {m.material.unit}
//                                 </div>
//                               </td>
//                               <td className="px-3.5 py-3 text-center font-bold text-gray-700">
//                                 {req}
//                               </td>
//                               <td className="px-3.5 py-3 text-center font-bold text-gray-700">
//                                 {issued}
//                               </td>
//                               <td className="px-3.5 py-3 text-center font-bold text-gray-600">
//                                 {Number(m.usedQty)}
//                               </td>
//                               <td
//                                 className={`px-3.5 py-3 text-center font-extrabold ${shortage > 0 ? "text-rose-600 bg-rose-50/40 rounded" : "text-gray-400"}`}
//                               >
//                                 {shortage}
//                               </td>
//                             </tr>
//                           );
//                         })
//                       ) : (
//                         <tr>
//                           <td
//                             colSpan={5}
//                             className="px-3.5 py-8 text-center text-gray-400 font-semibold bg-white"
//                           >
//                             No material reconciliation data recorded yet.
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* TAB 4: PAYMENTS */}
//           {activeTab === "payments" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               {/* Payment Summary Metrics */}
//               <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
//                   Payment Collection Status
//                 </h4>

//                 <div className="grid grid-cols-3 gap-2">
//                   <div className="bg-gray-50 rounded-lg p-2 text-center">
//                     <span className="text-[9px] font-bold text-gray-400 uppercase">
//                       Valuation
//                     </span>
//                     <div className="text-xs font-extrabold text-gray-800 mt-0.5">
//                       ₹{(projectValue / 100000).toFixed(2)}L
//                     </div>
//                   </div>
//                   <div className="bg-gray-50 rounded-lg p-2 text-center">
//                     <span className="text-[9px] font-bold text-gray-400 uppercase">
//                       Collected
//                     </span>
//                     <div className="text-xs font-extrabold text-emerald-600 mt-0.5">
//                       ₹{(totalPaid / 100000).toFixed(2)}L
//                     </div>
//                   </div>
//                   <div className="bg-gray-50 rounded-lg p-2 text-center">
//                     <span className="text-[9px] font-bold text-gray-400 uppercase">
//                       Outstanding
//                     </span>
//                     <div className="text-xs font-extrabold text-rose-500 mt-0.5">
//                       ₹{(pendingAmount / 100000).toFixed(2)}L
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-3 flex justify-between items-center text-xs">
//                   <span className="text-gray-400 font-semibold">Payment Status</span>
//                   <span
//                     className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
//                       paymentStatus === "Fully Paid"
//                         ? "bg-emerald-50 text-emerald-700"
//                         : paymentStatus === "Partially Paid"
//                           ? "bg-blue-50 text-blue-700"
//                           : "bg-rose-50 text-rose-700"
//                     }`}
//                   >
//                     {paymentStatus}
//                   </span>
//                 </div>
//               </div>

//               {/* Transactions History */}
//               <div className="bg-white rounded-2xl border border-gray-255 overflow-hidden shadow-xs">
//                 <div className="p-3.5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
//                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
//                     Payments Logs
//                   </span>
//                   <DollarSign size={13} className="text-gray-450" />
//                 </div>

//                 <div className="overflow-x-auto">
//                   <table className="w-full text-left text-xs border-collapse">
//                     <thead>
//                       <tr className="bg-gray-50/20 border-b border-gray-100 text-[9px] text-gray-400 uppercase font-bold ">
//                         <th className="px-3.5 py-2.5">Date</th>
//                         <th className="px-3.5 py-2.5">Txn ID / Mode</th>
//                         <th className="px-3.5 py-2.5 text-right">Amount</th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-100 bg-white">
//                       {invoice && invoice.payments && invoice.payments.length > 0 ? (
//                         invoice.payments.map((p) => (
//                           <tr
//                             key={p.id}
//                             className="hover:bg-gray-50/50 transition-colors font-medium"
//                           >
//                             <td className="px-3.5 py-3 text-gray-400 font-semibold">
//                               {new Date(p.paidAt).toLocaleDateString("en-IN", {
//                                 day: "2-digit",
//                                 month: "short",
//                                 year: "2-digit",
//                               })}
//                             </td>
//                             <td className="px-3.5 py-3 text-gray-800">
//                               <div className="font-extrabold">{p.paymentMode}</div>
//                               <div className="text-[9px] text-gray-400 mt-0.5 truncate max-w-30 font-bold">
//                                 {p.transactionId || "No Txn ID"}
//                               </div>
//                             </td>
//                             <td className="px-3.5 py-3 text-right font-extrabold text-emerald-600">
//                               ₹{Number(p.amount).toLocaleString("en-IN")}
//                             </td>
//                           </tr>
//                         ))
//                       ) : (
//                         <tr>
//                           <td
//                             colSpan={3}
//                             className="px-3.5 py-8 text-center text-gray-400 font-semibold bg-white"
//                           >
//                             No transactions recorded for this invoice.
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* TAB 5: TEAM */}
//           {activeTab === "team" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               {/* Assigned Site Engineer dropdown */}
//               <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
//                   Update Team Assignment
//                 </h4>
//                 <div className="flex flex-col gap-1.5 relative">
//                   <span className="text-[10.5px] text-gray-400 font-bold">
//                     Site Engineer
//                   </span>
//                   <select
//                     value={project.assignedEngineerId || ""}
//                     disabled={isSaving}
//                     onChange={(e) => handleUpdate("assignedEngineerId", e.target.value)}
//                     className="h-9 w-full rounded-lg border border-gray-200 bg-white hover:border-gray-300 px-3 pr-8 text-xs text-gray-750 font-semibold outline-none transition-all focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 cursor-pointer appearance-none shadow-xs"
//                     style={{
//                       backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
//                       backgroundSize: "12px",
//                       backgroundRepeat: "no-repeat",
//                       backgroundPosition: "right 10px center",
//                     }}
//                   >
//                     <option value="">Unassigned</option>
//                     {engineers.map((eng) => (
//                       <option key={eng.id} value={eng.id}>
//                         {eng.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </div>

//               {/* Execution Team */}
//               <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
//                   <Users size={12} className="text-[#1d6fa4]" /> Execution Team
//                 </h4>

//                 <div className="flex flex-col gap-3">
//                   {/* Site Engineer Chip */}
//                   <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
//                     <div className="flex items-center gap-2">
//                       <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
//                         {project.assignedEngineer
//                           ? project.assignedEngineer.name
//                               .split(" ")
//                               .map((x: string) => x[0])
//                               .join("")
//                           : "?"}
//                       </div>
//                       <div>
//                         <div className="text-xs font-bold text-gray-800 leading-tight">
//                           {project.assignedEngineer?.name || "Unassigned"}
//                         </div>
//                         <div className="text-[9px] text-gray-400 mt-0.5">
//                           Site Engineer (Assigned)
//                         </div>
//                       </div>
//                     </div>
//                     {project.assignedEngineer?.phone && (
//                       <span className="text-[10px] font-bold text-gray-600">
//                         {project.assignedEngineer.phone}
//                       </span>
//                     )}
//                   </div>

//                   {/* Supervisor Chip */}
//                   <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
//                     <div className="flex items-center gap-2">
//                       <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">
//                         AS
//                       </div>
//                       <div>
//                         <div className="text-xs font-bold text-gray-800 leading-tight">
//                           Anand Selvam
//                         </div>
//                         <div className="text-[9px] text-gray-400 mt-0.5">
//                           Regional Supervisor (Operations)
//                         </div>
//                       </div>
//                     </div>
//                     <span className="text-[10px] font-bold text-gray-600">
//                       9000020002
//                     </span>
//                   </div>

//                   {/* Installation Lead Chip */}
//                   <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
//                     <div className="flex items-center gap-2">
//                       <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">
//                         FS
//                       </div>
//                       <div>
//                         <div className="text-xs font-bold text-gray-800 leading-tight">
//                           Fuji Crew Alpha
//                         </div>
//                         <div className="text-[9px] text-gray-400 mt-0.5">
//                           On-site Installation Labor Team
//                         </div>
//                       </div>
//                     </div>
//                     <span className="text-[9px] bg-emerald-50 text-emerald-600 font-extrabold border border-emerald-100 px-1.5 py-0.2 rounded uppercase">
//                       Active
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* TAB 6: DOCUMENTS */}
//           {activeTab === "documents" && (
//             <div className="flex flex-col gap-4 animate-in fade-in duration-150">
//               <div className="bg-white rounded-xl border border-gray-150 p-4 shadow-sm">
//                 <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">
//                   Required Document Checklist
//                 </h4>

//                 <div className="flex flex-col gap-2.5">
//                   {/* Hardcoded system docs */}
//                   <div className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100">
//                     <div className="flex items-center gap-2 pr-4">
//                       <FileText size={14} className="text-[#1d6fa4] shrink-0" />
//                       <div>
//                         <div className="font-bold text-gray-800">Quotation Document</div>
//                         <div className="text-[9px] text-gray-400">
//                           Auto-generated pdf summary
//                         </div>
//                       </div>
//                     </div>
//                     <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold border border-emerald-150 px-2 py-0.5 rounded uppercase">
//                       Generated
//                     </span>
//                   </div>

//                   {/* Customer specific documents checklist from DB */}
//                   {project.customer.customerDocuments &&
//                   project.customer.customerDocuments.length > 0 ? (
//                     project.customer.customerDocuments.map((doc) => {
//                       const uploaded = doc.documentValue !== "Pending";
//                       return (
//                         <div
//                           key={doc.id}
//                           className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100"
//                         >
//                           <div className="flex items-center gap-2 pr-4">
//                             <FileText size={14} className="text-[#1d6fa4] shrink-0" />
//                             <div>
//                               <div className="font-bold text-gray-800">
//                                 {doc.document.name}
//                               </div>
//                               <div className="text-[9px] text-gray-400 truncate max-w-50">
//                                 {uploaded
//                                   ? doc.documentValue
//                                   : "Required for grid-tie / physical mapping"}
//                               </div>
//                             </div>
//                           </div>
//                           <span
//                             className={`text-[9px] font-extrabold border px-2 py-0.5 rounded uppercase ${
//                               uploaded
//                                 ? "bg-emerald-50 text-emerald-700 border-emerald-150"
//                                 : "bg-amber-50 text-amber-700 border-amber-150 animate-pulse"
//                             }`}
//                           >
//                             {uploaded ? "Uploaded" : "Pending"}
//                           </span>
//                         </div>
//                       );
//                     })
//                   ) : (
//                     <div className="text-center p-4 text-xs text-gray-400 font-semibold">
//                       No document checklist records synced for this customer.
//                     </div>
//                   )}

//                   {/* Completion Certificate (simulated) */}
//                   <div className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100">
//                     <div className="flex items-center gap-2 pr-4">
//                       <FileText size={14} className="text-[#1d6fa4] shrink-0" />
//                       <div>
//                         <div className="font-bold text-gray-800">
//                           Completion Certificate
//                         </div>
//                         <div className="text-[9px] text-gray-400">
//                           Final commissioned electrical NOC
//                         </div>
//                       </div>
//                     </div>
//                     <span
//                       className={`text-[9px] font-extrabold border px-2 py-0.5 rounded uppercase ${
//                         project.status === "COMPLETED"
//                           ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//                           : "bg-gray-50 text-gray-400 border-gray-200"
//                       }`}
//                     >
//                       {project.status === "COMPLETED" ? "Generated" : "Pending"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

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
  Mail,
  PackageCheck,
  Phone,
  Receipt,
  User,
  UserCheck,
  Users,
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

interface DetailsDrawerProps {
  project: ProjectItem | null;
  engineers: EngineerItem[];
  onClose: () => void;
  onProjectUpdated: (updatedProject: ProjectItem) => void;
}

type TabType = "overview" | "timeline" | "materials" | "payments" | "team";

const selectArrowStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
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

  useEffect(() => {
    if (project) {
      setActiveTab("overview");
    }
  }, [project]);

  const latestInvoice = useMemo(() => {
    if (!project?.invoices?.length) return null;

    return [...project.invoices].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  }, [project]);

  if (!project) return null;

  const normalizedStage = normalizeStage(project.customer.currentStage);
  const progressPercent = getProgressPercentage(normalizedStage, project.status);

  const invoiceAmount = latestInvoice ? Number(latestInvoice.amount) : 0;
  const totalPaid =
    latestInvoice?.payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) ||
    0;
  const pendingAmount = Math.max(0, invoiceAmount - totalPaid);
  const paymentStatus = getPaymentStatus(invoiceAmount, totalPaid, latestInvoice?.status);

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
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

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
          {(["overview", "timeline", "materials", "payments", "team"] as TabType[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 cursor-pointer border-none bg-transparent px-2 py-3 text-[10px] font-extrabold uppercase tracking-wider transition ${
                  activeTab === tab
                    ? "bg-white text-black"
                    : "text-gray-400 hover:text-gray-800"
                }`}
              >
                {tab}
              </button>
            ),
          )}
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
                      <span className="font-semibold text-slate-500">Email</span>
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
                      <AlertTriangle size={15} className="mt-0.5 text-amber-600" />
                      <div>
                        <div className="text-xs font-extrabold text-amber-800">
                          Invoice not created yet
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-700">
                          Create an invoice first. This project page will only reflect
                          values from the invoice and payments table.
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
                  This section is read-only. Pipeline movement should be handled only from
                  the Pipeline page.
                </div>

                <div className="mt-4 space-y-3">
                  {timelineSteps.map((step, index) => {
                    const isCompleted =
                      project.status === "COMPLETED" ||
                      (currentTimelineIndex >= 0 && index < currentTimelineIndex);
                    const isActive =
                      project.status !== "COMPLETED" && index === currentTimelineIndex;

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
                            {isCompleted ? <CheckCircle2 size={14} /> : index + 1}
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

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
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
                          Material reconciliation should be handled after installation is
                          completed.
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
                          <th className="px-3 py-2 text-right font-bold">Req.</th>
                          <th className="px-3 py-2 text-right font-bold">Issued</th>
                          <th className="px-3 py-2 text-right font-bold">Used</th>
                          <th className="px-3 py-2 text-right font-bold">Remain</th>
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
                                {item.material.brand.name} · {item.material.category.name}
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
                          Payment details cannot be calculated until an invoice exists for
                          this project.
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
                                    {payment.transactionId || "No transaction ID"} ·{" "}
                                    {formatDate(payment.paidAt)}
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
                      <UserCheck size={15} className="mt-0.5 shrink-0 text-amber-600" />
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
                    No active site engineers found. Create or activate a SITE_ENGINEER
                    user first.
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
