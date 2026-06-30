// "use client";

// import React, { useMemo } from "react";
// import { X, User, Briefcase, FileText, CheckCircle, Clock, Calendar, ArrowUpRight, ShieldAlert, Sparkles } from "lucide-react";

// import { InvoiceItem } from "../page";

// interface PaymentDetailsSheetProps {
//   invoice: InvoiceItem | null;
//   onClose: () => void;
// }

// export default function PaymentDetailsSheet({
//   invoice,
//   onClose,
// }: PaymentDetailsSheetProps) {
//   if (!invoice) return null;

//   const collected = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//   const pending = Number(invoice.amount) - collected;
//   const pctPaid = (collected / Number(invoice.amount)) * 100;

//   const getComputedDueDate = (createdAt: string) => {
//     const createdDate = new Date(createdAt);
//     const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
//     return dueDate.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const formatCurrency = (val: number) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(val);
//   };

//   // Chronological Milestone Calculations:
//   // Advance Payment: 20%
//   // Material Payment: 50% (Accumulated 70%)
//   // Installation Payment: 20% (Accumulated 90%)
//   // Final Settlement: Remaining (Accumulated 100%)
//   const milestones = useMemo(() => {
//     const total = Number(invoice.amount);
    
//     return [
//       {
//         name: "Advance Payment (20%)",
//         target: total * 0.20,
//         pct: 20,
//         isCompleted: collected >= total * 0.20,
//         notes: `Initial booking amount to initiate project design and procurement. Target: ${formatCurrency(total * 0.20)}`,
//         status: collected >= total * 0.20 ? "Completed" : "Pending",
//       },
//       {
//         name: "Material Payment (50%)",
//         target: total * 0.50,
//         pct: 50,
//         isCompleted: collected >= total * 0.70,
//         notes: `Collected upon delivery of solar panels, structures, and cables on-site. Target: ${formatCurrency(total * 0.50)}`,
//         status: collected >= total * 0.70 ? "Completed" : "Pending",
//       },
//       {
//         name: "Installation Payment (20%)",
//         target: total * 0.20,
//         pct: 20,
//         isCompleted: collected >= total * 0.90,
//         notes: `Collected upon mechanical and electrical installation completion. Target: ${formatCurrency(total * 0.20)}`,
//         status: collected >= total * 0.90 ? "Completed" : "Pending",
//       },
//       {
//         name: "Final Settlement (10%)",
//         target: total * 0.10,
//         pct: 10,
//         isCompleted: collected >= total,
//         notes: `Paid post net-metering commissioning and subsidy applications. Target: ${formatCurrency(total * 0.10)}`,
//         status: collected >= total ? "Settled" : "Pending",
//       },
//     ];
//   }, [invoice, collected]);

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end">
//       {/* Backdrop overlay */}
//       <div
//         className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-[fadeIn_0.25s_ease-out_forwards]"
//         onClick={onClose}
//       />

//       {/* Drawer content panel */}
//       <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col z-10 animate-[slideLeft_0.25s_ease-out_forwards] border-l border-gray-200">
        
//         {/* Drawer Header */}
//         <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-gray-50/50 shrink-0">
//           <div>
//             <div className="flex items-center gap-2">
//               <h2 className="text-base font-bold text-gray-900 leading-none">
//                 Invoice Details: {invoice.invoiceNumber}
//               </h2>
//               <span
//                 className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border leading-none ${
//                   invoice.status === "PAID" || pending <= 0.01
//                     ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//                     : invoice.status === "PARTIALLY_PAID" || collected > 0
//                     ? "bg-amber-50 text-amber-700 border-amber-200"
//                     : "bg-slate-100 text-slate-700 border-slate-200"
//                 }`}
//               >
//                 {pending <= 0.01 ? "PAID" : collected > 0 ? "PARTIALLY PAID" : "PENDING"}
//               </span>
//             </div>
//             <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
//               Issued Date: {new Date(invoice.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
//             </p>
//           </div>
//           <button
//             onClick={onClose}
//             className="p-2 hover:bg-gray-150 rounded-xl text-gray-400 hover:text-gray-600 transition-colors border-none bg-transparent cursor-pointer"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         {/* Drawer Scrollable Body */}
//         <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
//           {/* 1. CUSTOMER INFORMATION */}
//           <div className="bg-white border border-gray-150 rounded-2xl p-4.5 space-y-3.5 shadow-2xs">
//             <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2">
//               <span className="text-[#1d6fa4]">
//                 <User size={15} />
//               </span>
//               <h3 className="text-xs uppercase font-extrabold text-gray-900 tracking-wider">
//                 Customer Information
//               </h3>
//             </div>
//             <div className="grid grid-cols-2 gap-4 text-xs">
//               <div>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase block">Name</span>
//                 <span className="font-bold text-gray-900 block mt-0.5">{invoice.project.customer.name}</span>
//               </div>
//               <div>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase block">Phone</span>
//                 <span className="font-bold text-gray-900 block mt-0.5">{invoice.project.customer.phone}</span>
//               </div>
//               {invoice.project.customer.email && (
//                 <div className="col-span-2 sm:col-span-1">
//                   <span className="text-[10px] text-gray-400 font-bold uppercase block">Email Address</span>
//                   <span className="font-bold text-gray-900 block mt-0.5 truncate">{invoice.project.customer.email}</span>
//                 </div>
//               )}
//               {invoice.project.customer.channelPartner && (
//                 <div className="col-span-2 sm:col-span-1">
//                   <span className="text-[10px] text-gray-400 font-bold uppercase block">Channel Partner</span>
//                   <span className="font-bold text-[#1d6fa4] block mt-0.5 truncate">{invoice.project.customer.channelPartner.name}</span>
//                 </div>
//               )}
//               {invoice.project.customer.address && (
//                 <div className="col-span-2">
//                   <span className="text-[10px] text-gray-400 font-bold uppercase block">Installation Address</span>
//                   <span className="font-semibold text-gray-650 block mt-0.5">{invoice.project.customer.address}</span>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* 2. PROJECT INFORMATION */}
//           <div className="bg-white border border-gray-150 rounded-2xl p-4.5 space-y-3.5 shadow-2xs">
//             <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2">
//               <span className="text-[#1d6fa4]">
//                 <Briefcase size={15} />
//               </span>
//               <h3 className="text-xs uppercase font-extrabold text-gray-900 tracking-wider">
//                 Project Information
//               </h3>
//             </div>
//             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
//               <div>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase block">Project Name</span>
//                 <span className="font-bold text-gray-900 block mt-0.5 truncate" title={invoice.project.projectName}>
//                   {invoice.project.projectName}
//                 </span>
//               </div>
//               <div>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase block">Project Code</span>
//                 <span className="font-mono font-bold text-gray-700 block mt-0.5">{invoice.project.projectCode}</span>
//               </div>
//               <div>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase block">System Size</span>
//                 <span className="font-bold text-gray-900 block mt-0.5">{Number(invoice.project.systemKw)} KW</span>
//               </div>
//             </div>
//           </div>

//           {/* 3. PAYMENT SUMMARY */}
//           <div className="bg-slate-55/40 border border-gray-150 rounded-2xl p-5 space-y-4">
//             <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 shrink-0">
//               <div className="flex items-center gap-1.5">
//                 <span className="text-[#1d6fa4]">
//                   <FileText size={15} />
//                 </span>
//                 <h3 className="text-xs uppercase font-extrabold text-gray-900 tracking-wider">
//                   Payment Summary
//                 </h3>
//               </div>
//               <span className="text-xs font-bold text-gray-650">
//                 {pctPaid.toFixed(0)}% Collected
//               </span>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//               {/* Total Invoice Amount */}
//               <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
//                 <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Total Amount</span>
//                 <span className="text-base font-extrabold text-gray-950 block mt-1">{formatCurrency(Number(invoice.amount))}</span>
//               </div>

//               {/* Total Collected */}
//               <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
//                 <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Collected Amount</span>
//                 <span className="text-base font-extrabold text-emerald-600 block mt-1">{formatCurrency(collected)}</span>
//               </div>

//               {/* Total Pending */}
//               <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
//                 <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Pending Balance</span>
//                 <span className={`text-base font-extrabold block mt-1 ${pending > 0.01 ? "text-rose-600" : "text-gray-500"}`}>
//                   {formatCurrency(pending > 0 ? pending : 0)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* 4. PAYMENT MILESTONES TIMELINE */}
//           <div className="bg-white border border-gray-150 rounded-2xl p-5 space-y-4 shadow-2xs">
//             <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2">
//               <span className="text-[#1d6fa4]">
//                 <Sparkles size={15} />
//               </span>
//               <h3 className="text-xs uppercase font-extrabold text-gray-900 tracking-wider">
//                 Payment Milestones
//               </h3>
//             </div>
            
//             {/* Visual Timeline Path */}
//             <div className="relative pl-6.5 border-l-2 border-slate-100 space-y-6.5 text-xs font-semibold py-1">
//               {milestones.map((milestone, idx) => (
//                 <div key={idx} className="relative">
//                   {/* Indicator Dot */}
//                   <div
//                     className={`absolute -left-[30.5px] top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center ${
//                       milestone.isCompleted
//                         ? "bg-emerald-500 text-white"
//                         : "bg-slate-200 text-slate-500"
//                     }`}
//                   >
//                     {milestone.isCompleted && <span className="text-[8px] font-bold">✓</span>}
//                   </div>
//                   <div>
//                     <div className="flex items-center justify-between">
//                       <p className={`font-extrabold text-xs ${milestone.isCompleted ? "text-gray-900" : "text-gray-400"}`}>
//                         {milestone.name}
//                       </p>
//                       <span
//                         className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
//                           milestone.isCompleted
//                             ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
//                             : "bg-slate-50 text-slate-400 border border-slate-100"
//                         }`}
//                       >
//                         {milestone.status}
//                       </span>
//                     </div>
//                     <p className="text-[10px] text-gray-450 mt-1 leading-normal font-medium">
//                       {milestone.notes}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* 5. INDIVIDUAL TRANSACTIONS HISTORY */}
//           <div className="bg-white border border-gray-150 rounded-2xl p-5 space-y-4 shadow-2xs">
//             <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2">
//               <span className="text-[#1d6fa4]">
//                 <Calendar size={15} />
//               </span>
//               <h3 className="text-xs uppercase font-extrabold text-gray-900 tracking-wider">
//                 Transaction History
//               </h3>
//             </div>
            
//             {invoice.payments.length === 0 ? (
//               <div className="p-6 bg-slate-50/50 rounded-xl border border-dashed border-gray-200 text-center text-xs text-gray-400 italic">
//                 No payments registered yet for this invoice.
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {invoice.payments.map((pmt) => (
//                   <div key={pmt.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-gray-150/60 rounded-xl text-xs hover:bg-slate-100/50 transition-colors">
//                     <div className="space-y-0.5">
//                       <p className="font-bold text-gray-900">{formatCurrency(Number(pmt.amount))}</p>
//                       <p className="text-[10px] text-gray-450 font-bold uppercase tracking-wider">
//                         {pmt.paymentMode.replace("_", " ")} {pmt.transactionId && `• Ref: ${pmt.transactionId}`}
//                       </p>
//                     </div>
//                     <span className="text-[10px] text-gray-400 font-bold">
//                       {new Date(pmt.paidAt).toLocaleDateString("en-IN", {
//                         day: "2-digit",
//                         month: "short",
//                         year: "numeric",
//                       })}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//         </div>

//       </div>
//     </div>
//   );
// }
