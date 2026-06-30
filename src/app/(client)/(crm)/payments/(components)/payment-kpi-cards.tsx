// "use client";

// import React from "react";
// import {
//   IndianRupee,
//   CheckCircle,
//   Clock,
//   AlertTriangle,
//   ArrowUpRight,
//   ArrowDownRight,
// } from "lucide-react";

// interface PaymentKpiProps {
//   totalRevenue: number;
//   totalCollected: number;
//   pendingAmount: number;
//   overdueAmount: number;
// }

// export default function PaymentKpiCards({
//   totalRevenue,
//   totalCollected,
//   pendingAmount,
//   overdueAmount,
// }: PaymentKpiProps) {
//   const formatCurrency = (val: number) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(val);
//   };

//   return (
//     <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//       {/* 1. Total Revenue Card */}
//       <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//         <div className="p-3 bg-linear-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] rounded-xl border border-[#1d6fa4]/10 shrink-0">
//           <IndianRupee
//             size={22}
//             className="group-hover:scale-110 transition-transform duration-300"
//           />
//         </div>
//         <div className="flex-1 min-w-0">
//           <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//             Total Revenue
//           </span>
//           <span className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1 block">
//             {formatCurrency(totalRevenue)}
//           </span>
//           <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-1">
//             <ArrowUpRight size={12} /> +14.2% invoice value
//           </span>
//         </div>
//       </div>

//       {/* 2. Total Collected Card */}
//       <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//         <div className="p-3 bg-linear-to-br from-emerald-500/15 to-emerald-500/5 text-emerald-600 rounded-xl border border-emerald-500/10 shrink-0">
//           <CheckCircle
//             size={22}
//             className="group-hover:scale-110 transition-transform duration-300"
//           />
//         </div>
//         <div className="flex-1 min-w-0">
//           <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//             Total Collected
//           </span>
//           <span className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1 block">
//             {formatCurrency(totalCollected)}
//           </span>
//           <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-1">
//             <ArrowUpRight size={12} />{" "}
//             {totalRevenue
//               ? ((totalCollected / totalRevenue) * 100).toFixed(1)
//               : 0}
//             % recovery rate
//           </span>
//         </div>
//       </div>

//       {/* 3. Pending Amount Card */}
//       <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//         <div className="p-3 bg-linear-to-br from-amber-500/15 to-amber-500/5 text-amber-600 rounded-xl border border-amber-500/10 shrink-0">
//           <Clock
//             size={22}
//             className="group-hover:scale-110 transition-transform duration-300"
//           />
//         </div>
//         <div className="flex-1 min-w-0">
//           <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//             Pending Amount
//           </span>
//           <span className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1 block">
//             {formatCurrency(pendingAmount)}
//           </span>
//           <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-0.5 mt-1">
//             <Clock size={10} /> Active pipeline invoices
//           </span>
//         </div>
//       </div>

//       {/* 4. Overdue Amount Card */}
//       <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//         <div className="p-3 bg-linear-to-br from-rose-500/15 to-rose-500/5 text-rose-600 rounded-xl border border-rose-500/10 shrink-0">
//           <AlertTriangle
//             size={22}
//             className="group-hover:scale-110 transition-transform duration-300"
//           />
//         </div>
//         <div className="flex-1 min-w-0">
//           <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//             Overdue Amount
//           </span>
//           <span className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1 block">
//             {formatCurrency(overdueAmount)}
//           </span>
//           <span className="text-[10px] text-rose-600 font-semibold flex items-center gap-0.5 mt-1">
//             <ArrowDownRight size={12} /> Requires follow-up
//           </span>
//         </div>
//       </div>
//     </section>
//   );
// }
