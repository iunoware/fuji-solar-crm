// "use client";

// import React, { useState, useMemo } from "react";
// import { Search, ArrowUpDown, ChevronDown, CheckCircle, Clock, AlertTriangle } from "lucide-react";

// import { PartnerItem } from "../page";
// import { isDateInPeriod } from "@/lib/payments-date-utils";

// interface PartnerSummaryTableProps {
//   partners: PartnerItem[];
//   selectedPartnerId: string;
//   onSelectPartner: (id: string) => void;
//   period: string;
//   customRange: { from: string; to: string };
// }

// type SortField = "name" | "customers" | "projectValue" | "collected" | "pending" | "overdue";
// type SortDirection = "asc" | "desc";

// export default function PartnerSummaryTable({
//   partners,
//   selectedPartnerId,
//   onSelectPartner,
//   period,
//   customRange,
// }: PartnerSummaryTableProps) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [sortField, setSortField] = useState<SortField>("name");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

//   const formatCurrency = (val: number) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(val);
//   };

//   const getPeriodLabel = () => {
//     if (period === "Custom Date Range") {
//       return `${customRange.from} to ${customRange.to}`;
//     }
//     return period;
//   };

//   // Compile partner summaries dynamically, filtered by analytics period
//   const partnerSummaries = useMemo(() => {
//     return partners.map((partner) => {
//       const totalCustomers = partner.customers.length;
//       let totalProjectValue = 0;
//       let collectedAmount = 0;
//       let overdueAmount = 0;
//       let pendingAmount = 0;

//       partner.customers.forEach((customer) => {
//         customer.projects.forEach((project) => {
//           project.invoices.forEach((invoice) => {
//             // Collected sums payments received *in this period* against this invoice, regardless of invoice date
//             const invoicePaidInPeriod = invoice.payments
//               .filter((p) => isDateInPeriod(new Date(p.paidAt), period, customRange))
//               .reduce((sum, p) => sum + Number(p.amount), 0);
//             collectedAmount += invoicePaidInPeriod;

//             // Invoice-based metrics are calculated only for invoices created *within this period*
//             const invoiceInPeriod = isDateInPeriod(new Date(invoice.createdAt), period, customRange);
//             if (invoiceInPeriod) {
//               const invAmt = Number(invoice.amount);
//               totalProjectValue += invAmt;

//               const totalInvoicePaidAllTime = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//               const unpaid = invAmt - totalInvoicePaidAllTime;

//               if (unpaid > 0.01) {
//                 const createdDate = new Date(invoice.createdAt);
//                 const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
//                 const isOverdue = new Date() > dueDate;
//                 if (isOverdue) {
//                   overdueAmount += unpaid;
//                 } else {
//                   pendingAmount += unpaid;
//                 }
//               }
//             }
//           });
//         });
//       });

//       return {
//         id: partner.id,
//         name: partner.name,
//         totalCustomers,
//         totalProjectValue,
//         collectedAmount,
//         pendingAmount,
//         overdueAmount,
//       };
//     });
//   }, [partners, period, customRange]);

//   // Handle sort request
//   const handleSort = (field: SortField) => {
//     if (sortField === field) {
//       setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
//     } else {
//       setSortField(field);
//       setSortDirection("asc");
//     }
//   };

//   // Filter & Sort summaries
//   const filteredAndSortedSummaries = useMemo(() => {
//     return partnerSummaries
//       .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
//       .sort((a, b) => {
//         const getVal = (item: typeof a, field: SortField) => {
//           if (field === "name") return item.name;
//           if (field === "customers") return item.totalCustomers;
//           if (field === "projectValue") return item.totalProjectValue;
//           if (field === "collected") return item.collectedAmount;
//           if (field === "pending") return item.pendingAmount;
//           if (field === "overdue") return item.overdueAmount;
//           return 0;
//         };

//         const valA = getVal(a, sortField);
//         const valB = getVal(b, sortField);

//         if (typeof valA === "string" && typeof valB === "string") {
//           return sortDirection === "asc"
//             ? valA.localeCompare(valB)
//             : valB.localeCompare(valA);
//         } else {
//           return sortDirection === "asc"
//             ? (valA as number) - (valB as number)
//             : (valB as number) - (valA as number);
//         }
//       });
//   }, [partnerSummaries, searchQuery, sortField, sortDirection]);

//   return (
//     <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm space-y-4">
//       {/* Header and Search */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
//         <div className="flex items-center justify-between w-full sm:w-auto">
//           <div>
//             <h3 className="text-sm font-bold text-gray-900 tracking-tight">Channel Partner Collections</h3>
//             <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Summary of partner-level revenue status</p>
//           </div>
//           <span className="text-[9px] px-2 py-0.5 rounded-lg bg-gray-100 text-gray-600 font-extrabold uppercase tracking-wider shrink-0 ml-3" title={getPeriodLabel()}>
//             {getPeriodLabel()}
//           </span>
//         </div>
//         <div className="relative w-full sm:w-60">
//           <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search Partner..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8.5 pr-3.5 py-1.5 text-xs outline-none focus:border-[#1d6fa4] focus:bg-white transition-all font-semibold"
//           />
//         </div>
//       </div>

//       {/* Grid List */}
//       <div className="overflow-x-auto">
//         <table className="w-full text-left border-collapse min-w-[700px] text-xs">
//           <thead>
//             <tr className="text-gray-400 border-b border-gray-100 bg-slate-50/50">
//               <th className="py-2.5 px-4 font-bold cursor-pointer hover:text-gray-700" onClick={() => handleSort("name")}>
//                 <span className="flex items-center gap-1">
//                   Channel Partner <ArrowUpDown size={10} />
//                 </span>
//               </th>
//               <th className="py-2.5 px-4 font-bold text-center cursor-pointer hover:text-gray-700" onClick={() => handleSort("customers")}>
//                 <span className="flex items-center gap-1 justify-center">
//                   Total Cust <ArrowUpDown size={10} />
//                 </span>
//               </th>
//               <th className="py-2.5 px-4 font-bold text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort("projectValue")}>
//                 <span className="flex items-center gap-1 justify-end">
//                   Project Value <ArrowUpDown size={10} />
//                 </span>
//               </th>
//               <th className="py-2.5 px-4 font-bold text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort("collected")}>
//                 <span className="flex items-center gap-1 justify-end text-emerald-650">
//                   Collected <ArrowUpDown size={10} />
//                 </span>
//               </th>
//               <th className="py-2.5 px-4 font-bold text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort("pending")}>
//                 <span className="flex items-center gap-1 justify-end text-slate-600">
//                   Pending <ArrowUpDown size={10} />
//                 </span>
//               </th>
//               <th className="py-2.5 px-4 font-bold text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort("overdue")}>
//                 <span className="flex items-center gap-1 justify-end text-rose-600">
//                   Overdue <ArrowUpDown size={10} />
//                 </span>
//               </th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-100 bg-white font-medium">
//             {filteredAndSortedSummaries.map((summary) => {
//               const isActiveFilter = selectedPartnerId === summary.id;
//               return (
//                 <tr
//                   key={summary.id}
//                   onClick={() => onSelectPartner(isActiveFilter ? "All" : summary.id)}
//                   className={`hover:bg-[#1d6fa4]/5 transition-colors cursor-pointer duration-150 ${
//                     isActiveFilter ? "bg-[#1d6fa4]/5 border-l-4 border-l-[#1d6fa4] rounded-r-lg" : ""
//                   }`}
//                 >
//                   <td className="py-3 px-4 font-bold text-gray-900">{summary.name}</td>
//                   <td className="py-3 px-4 text-center text-gray-650 font-bold">{summary.totalCustomers}</td>
//                   <td className="py-3 px-4 text-right text-gray-800">{formatCurrency(summary.totalProjectValue)}</td>
//                   <td className="py-3 px-4 text-right text-emerald-600">{formatCurrency(summary.collectedAmount)}</td>
//                   <td className="py-3 px-4 text-right text-gray-500">{formatCurrency(summary.pendingAmount)}</td>
//                   <td className="py-3 px-4 text-right text-rose-650">{formatCurrency(summary.overdueAmount)}</td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }
