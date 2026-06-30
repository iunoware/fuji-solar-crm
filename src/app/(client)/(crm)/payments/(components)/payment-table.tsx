// "use client";

// import React, { useState } from "react";
// import { Eye, Plus, Send, Download, AlertCircle, FileText, ChevronLeft, ChevronRight } from "lucide-react";
// import { toast } from "sonner";

// import { InvoiceItem } from "../page";

// interface PaymentTableProps {
//   invoices: InvoiceItem[];
//   isLoading: boolean;
//   onViewDetails: (invoice: InvoiceItem) => void;
//   onAddPayment: (invoice: InvoiceItem) => void;
// }

// export default function PaymentTable({
//   invoices,
//   isLoading,
//   onViewDetails,
//   onAddPayment,
// }: PaymentTableProps) {
//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 8;

//   const getCalculatedStatus = (invoice: InvoiceItem) => {
//     const collected = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//     const balance = Number(invoice.amount) - collected;
    
//     if (balance <= 0.01) return "Paid";
    
//     // Check if overdue: 14 days after creation
//     const createdDate = new Date(invoice.createdAt);
//     const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
//     const isOverdue = new Date() > dueDate;

//     if (isOverdue) return "Overdue";
//     if (collected > 0) return "Partial";
//     return "Pending";
//   };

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

//   // Pagination logic
//   const totalPages = Math.ceil(invoices.length / itemsPerPage);
//   const paginatedInvoices = invoices.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

//   return (
//     <section className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-sm relative">
//       {isLoading ? (
//         /* SKELETON LOADER STATE */
//         <div className="divide-y divide-gray-100">
//           <div className="bg-gray-50/75 py-4 px-6 grid grid-cols-10 gap-4">
//             <div className="h-3 bg-gray-200 rounded-sm w-3/4 animate-pulse col-span-2"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-2/3 animate-pulse col-span-1"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse col-span-2"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-2/3 animate-pulse col-span-1"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse col-span-1"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse col-span-1"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-1/3 animate-pulse col-span-1"></div>
//             <div className="h-3 bg-gray-200 rounded-sm w-1/4 animate-pulse col-span-1 justify-self-center"></div>
//           </div>
//           {[1, 2, 3, 4, 5].map((idx) => (
//             <div key={idx} className="py-4.5 px-6 grid grid-cols-10 gap-4 items-center">
//               <div className="h-4.5 bg-gray-100 rounded-md w-3/4 animate-pulse col-span-2"></div>
//               <div className="h-4.5 bg-gray-100 rounded-md w-1/3 animate-pulse col-span-1"></div>
//               <div className="h-4.5 bg-gray-100 rounded-md w-1/2 animate-pulse col-span-2"></div>
//               <div className="h-4.5 bg-gray-100 rounded-md w-2/3 animate-pulse col-span-1"></div>
//               <div className="h-4.5 bg-gray-100 rounded-md w-1/2 animate-pulse col-span-1"></div>
//               <div className="h-4.5 bg-gray-100 rounded-md w-1/2 animate-pulse col-span-1"></div>
//               <div className="h-5 bg-gray-100 rounded-full w-16 animate-pulse col-span-1"></div>
//               <div className="h-4 bg-gray-100 rounded-md w-1/3 animate-pulse col-span-1 justify-self-center"></div>
//             </div>
//           ))}
//         </div>
//       ) : invoices.length === 0 ? (
//         /* EMPTY STATE */
//         <div className="py-20 px-4 text-center flex flex-col items-center justify-center">
//           <div className="p-4 bg-gray-50 rounded-full text-gray-400 mb-4 border border-gray-100">
//             <AlertCircle size={28} />
//           </div>
//           <h3 className="text-sm font-bold text-gray-900">No Payments or Invoices Found</h3>
//           <p className="text-xs text-gray-500 mt-1.5 max-w-xs">
//             We couldn't find any invoice history matching the active filter properties.
//           </p>
//         </div>
//       ) : (
//         /* ACTIVE TABLE DATA */
//         <div className="flex flex-col">
//           <div className="overflow-x-auto">
//             <table className="w-full text-left border-collapse min-w-[1100px]">
//               <thead>
//                 <tr className="bg-gray-50/75 border-b border-gray-200 text-gray-500">
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/5">
//                     Customer & Project
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/8">
//                     Channel Partner
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10">
//                     Invoice No
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10 text-right">
//                     Invoice Amt
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10 text-right">
//                     Collected
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10 text-right">
//                     Pending
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10">
//                     Due Date
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/12">
//                     Status
//                   </th>
//                   <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/10 text-center">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-100 bg-white">
//                 {paginatedInvoices.map((invoice) => {
//                   const collected = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//                   const pending = Number(invoice.amount) - collected;
//                   const status = getCalculatedStatus(invoice);

//                   return (
//                     <tr
//                       key={invoice.id}
//                       className="hover:bg-slate-50/60 transition-colors duration-150 group"
//                     >
//                       {/* Customer & Project */}
//                       <td className="py-4 px-6">
//                         <span className="font-bold text-gray-900 text-sm block group-hover:text-[#1d6fa4] transition-colors">
//                           {invoice.project.customer.name}
//                         </span>
//                         <span className="text-[10px] text-gray-400 font-medium block truncate max-w-[200px] mt-0.5" title={invoice.project.projectName}>
//                           {invoice.project.projectName}
//                         </span>
//                       </td>

//                       {/* Channel Partner */}
//                       <td className="py-4 px-6 text-xs text-gray-600 font-bold whitespace-nowrap">
//                         {invoice.project.customer.channelPartner?.name || (
//                           <span className="text-gray-400 font-medium italic">Direct Customer</span>
//                         )}
//                       </td>

//                       {/* Invoice No */}
//                       <td className="py-4 px-6 text-xs text-gray-500 font-bold whitespace-nowrap">
//                         <span className="inline-flex items-center gap-1">
//                           <FileText size={12} className="text-gray-400" />
//                           {invoice.invoiceNumber}
//                         </span>
//                       </td>

//                       {/* Invoice Amount */}
//                       <td className="py-4 px-6 text-xs font-bold text-gray-900 text-right">
//                         {formatCurrency(Number(invoice.amount))}
//                       </td>

//                       {/* Collected Amount */}
//                       <td className="py-4 px-6 text-xs font-bold text-emerald-600 text-right">
//                         {formatCurrency(collected)}
//                       </td>

//                       {/* Pending Amount */}
//                       <td className="py-4 px-6 text-xs font-bold text-gray-600 text-right">
//                         {formatCurrency(pending > 0 ? pending : 0)}
//                       </td>

//                       {/* Due Date */}
//                       <td className="py-4 px-6 text-[11px] font-semibold text-gray-400">
//                         {getComputedDueDate(invoice.createdAt)}
//                       </td>

//                       {/* Status Badges */}
//                       <td className="py-4 px-6">
//                         {status === "Paid" && (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
//                             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
//                             Paid
//                           </span>
//                         )}
//                         {status === "Partial" && (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
//                             <span className="w-1.5 h-1.5 rounded-full bg-amber-550 animate-pulse"></span>
//                             Partial
//                           </span>
//                         )}
//                         {status === "Pending" && (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
//                             <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
//                             Pending
//                           </span>
//                         )}
//                         {status === "Overdue" && (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-250">
//                             <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
//                             Overdue
//                           </span>
//                         )}
//                       </td>

//                       {/* Actions */}
//                       <td className="py-4 px-6 text-center">
//                         <div className="flex items-center justify-center gap-1">
//                           <button
//                             onClick={() => onViewDetails(invoice)}
//                             className="p-2 text-gray-400 hover:text-[#1d6fa4] hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center border-none bg-transparent"
//                             title="View Details"
//                           >
//                             <Eye size={14} />
//                           </button>
                          
//                           {pending > 0.01 && (
//                             <button
//                               onClick={() => onAddPayment(invoice)}
//                               className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center border-none bg-transparent"
//                               title="Add Payment"
//                             >
//                               <Plus size={14} />
//                             </button>
//                           )}

//                           <button
//                             onClick={() => {
//                               toast.info(`Receipt for ${invoice.invoiceNumber} prepared for printing.`);
//                             }}
//                             className="p-2 text-gray-400 hover:text-gray-700 hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center border-none bg-transparent"
//                             title="Download Receipt"
//                           >
//                             <Download size={14} />
//                           </button>

//                           {pending > 0.01 && (
//                             <button
//                               onClick={() => {
//                                 toast.success(`Payment reminder sent to ${invoice.project.customer.name}!`);
//                               }}
//                               className="p-2 text-gray-400 hover:text-[#1d6fa4] hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center border-none bg-transparent"
//                               title="Send Reminder"
//                             >
//                               <Send size={14} />
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination Footer */}
//           {totalPages > 1 && (
//             <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
//               <span className="text-[11px] text-gray-400 font-semibold">
//                 Showing Page {currentPage} of {totalPages} ({invoices.length} Invoices)
//               </span>
//               <div className="flex items-center gap-1.5">
//                 <button
//                   disabled={currentPage === 1}
//                   onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                   className="p-1.5 border border-gray-250 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 disabled:opacity-40 disabled:pointer-events-none rounded-lg cursor-pointer transition-all border-none"
//                 >
//                   <ChevronLeft size={14} />
//                 </button>
//                 <button
//                   disabled={currentPage === totalPages}
//                   onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//                   className="p-1.5 border border-gray-250 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 disabled:opacity-40 disabled:pointer-events-none rounded-lg cursor-pointer transition-all border-none"
//                 >
//                   <ChevronRight size={14} />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       )}
//     </section>
//   );
// }
