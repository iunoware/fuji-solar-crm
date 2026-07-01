// "use client";

// import React, { useMemo } from "react";
// import { BarChart3, PieChart } from "lucide-react";

// import { InvoiceItem, PaymentItem } from "../page";
// import { getPeriodRange, isDateInPeriod } from "@/lib/payments-date-utils";

// interface CollectionAnalyticsProps {
//   invoices: InvoiceItem[];
//   payments: PaymentItem[];
//   period: string;
//   customRange: { from: string; to: string };
// }

// export default function CollectionAnalytics({
//   invoices,
//   payments,
//   period,
//   customRange,
// }: CollectionAnalyticsProps) {
//   const getCalculatedStatus = (invoice: InvoiceItem) => {
//     const collected = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//     const balance = Number(invoice.amount) - collected;
    
//     if (balance <= 0.01) return "Paid";
    
//     const createdDate = new Date(invoice.createdAt);
//     const dueDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
//     const isOverdue = new Date() > dueDate;

//     if (isOverdue) return "Overdue";
//     if (collected > 0) return "Partial";
//     return "Pending";
//   };

//   const formatCurrency = (val: number) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(val);
//   };

//   // 1. Calculate Trend (Adaptive Grouping based on Period)
//   const trendData = useMemo(() => {
//     const { from, to } = getPeriodRange(period, customRange);
//     const rangeMs = to.getTime() - from.getTime();
//     const rangeDays = rangeMs / (24 * 60 * 60 * 1000);

//     // Filter payments first
//     const filteredPayments = payments.filter((p) => {
//       const paidTime = new Date(p.paidAt).getTime();
//       return paidTime >= from.getTime() && paidTime <= to.getTime();
//     });

//     // A. DAY VIEW: Group by days
//     if (
//       period === "Today" ||
//       period === "Yesterday" ||
//       period === "This Week" ||
//       period === "Last Week" ||
//       (period === "Custom Date Range" && rangeDays <= 7)
//     ) {
//       const daysCount = Math.max(1, Math.ceil(rangeDays));
//       const result: Array<{ label: string; amount: number; orderKey: number }> = [];

//       for (let i = 0; i < daysCount; i++) {
//         const d = new Date(from.getTime() + i * 24 * 60 * 60 * 1000);
//         const dayLabel = d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
//         result.push({
//           label: dayLabel,
//           amount: 0,
//           orderKey: d.getTime(),
//         });
//       }

//       filteredPayments.forEach((p) => {
//         const pDate = new Date(p.paidAt);
//         // Find diff in days relative to start
//         const diffMs = pDate.getTime() - from.getTime();
//         const idx = Math.floor(diffMs / (24 * 60 * 60 * 1000));
//         if (idx >= 0 && idx < result.length) {
//           result[idx].amount += Number(p.amount);
//         }
//       });

//       return result;
//     }

//     // B. MONTH VIEW: Group by weeks
//     if (
//       period === "This Month" ||
//       period === "Last Month" ||
//       (period === "Custom Date Range" && rangeDays <= 31)
//     ) {
//       const result = [
//         { label: "Week 1", amount: 0, startDay: 1, endDay: 7 },
//         { label: "Week 2", amount: 0, startDay: 8, endDay: 14 },
//         { label: "Week 3", amount: 0, startDay: 15, endDay: 21 },
//         { label: "Week 4", amount: 0, startDay: 22, endDay: 28 },
//         { label: "Week 5", amount: 0, startDay: 29, endDay: 31 },
//       ];

//       filteredPayments.forEach((p) => {
//         const pDate = new Date(p.paidAt);
//         const dayOfMonth = pDate.getDate();
//         const foundWeek = result.find(
//           (w) => dayOfMonth >= w.startDay && dayOfMonth <= w.endDay
//         );
//         if (foundWeek) {
//           foundWeek.amount += Number(p.amount);
//         }
//       });

//       return result.map(w => ({ label: w.label, amount: w.amount }));
//     }

//     // C. YEAR VIEW: Group by months
//     const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
//     const result: Record<string, { label: string; amount: number; orderKey: number }> = {};
    
//     let current = new Date(from.getFullYear(), from.getMonth(), 1);
//     const end = new Date(to.getFullYear(), to.getMonth(), 1);
    
//     while (current.getTime() <= end.getTime()) {
//       const key = `${current.getFullYear()}-${current.getMonth()}`;
//       result[key] = {
//         label: `${monthNames[current.getMonth()]} ${current.getFullYear().toString().slice(-2)}`,
//         amount: 0,
//         orderKey: current.getTime(),
//       };
//       current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
//     }

//     filteredPayments.forEach((p) => {
//       const pDate = new Date(p.paidAt);
//       const key = `${pDate.getFullYear()}-${pDate.getMonth()}`;
//       if (result[key]) {
//         result[key].amount += Number(p.amount);
//       }
//     });

//     return Object.values(result).sort((a, b) => a.orderKey - b.orderKey);
//   }, [payments, period, customRange]);

//   // 2. Calculate Status Distribution (recalculated using filtered data)
//   const statusStats = useMemo(() => {
//     // Filter invoices by selected period
//     const filteredInvoices = invoices.filter((inv) =>
//       isDateInPeriod(new Date(inv.createdAt), period, customRange)
//     );

//     const counts = { Paid: 0, Partial: 0, Pending: 0, Overdue: 0 };
//     filteredInvoices.forEach((inv) => {
//       const status = getCalculatedStatus(inv);
//       if (status === "Paid") counts.Paid++;
//       else if (status === "Partial") counts.Partial++;
//       else if (status === "Pending") counts.Pending++;
//       else if (status === "Overdue") counts.Overdue++;
//     });
    
//     const total = filteredInvoices.length || 1;
//     return [
//       { name: "Paid", count: counts.Paid, pct: (counts.Paid / total) * 100, color: "#10b981" },
//       { name: "Partial", count: counts.Partial, pct: (counts.Partial / total) * 100, color: "#f59e0b" },
//       { name: "Pending", count: counts.Pending, pct: (counts.Pending / total) * 100, color: "#94a3b8" },
//       { name: "Overdue", count: counts.Overdue, pct: (counts.Overdue / total) * 100, color: "#f43f5e" },
//     ];
//   }, [invoices, period, customRange]);

//   // 3. Compute SVG Coordinates for Area Chart
//   const lineChartPath = useMemo(() => {
//     if (trendData.length === 0) return { line: "", area: "" };
    
//     const maxVal = Math.max(...trendData.map((d) => d.amount), 100000);
//     const width = 450;
//     const height = 110;
//     const paddingLeft = 40;
//     const paddingTop = 10;
    
//     const divisor = trendData.length > 1 ? trendData.length - 1 : 1;
//     const points = trendData.map((d, index) => {
//       const x = trendData.length > 1
//         ? paddingLeft + (index / divisor) * (width - paddingLeft)
//         : paddingLeft + (width - paddingLeft) / 2; // Center single data point
//       const y = paddingTop + height - (d.amount / maxVal) * height;
//       return { x, y };
//     });

//     const linePath = points.reduce((acc, p, index) => {
//       return acc + `${index === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
//     }, "");

//     const areaPath = points.length > 0
//       ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} L ${points[0].x.toFixed(1)} ${(paddingTop + height).toFixed(1)} Z`
//       : "";

//     return { line: linePath, area: areaPath, points, maxVal };
//   }, [trendData]);

//   // Donut chart stroke calculations
//   const donutCircles = useMemo(() => {
//     let currentOffset = 0;
//     return statusStats.map((item) => {
//       const strokeDash = `${item.pct} ${100 - item.pct}`;
//       const strokeOffset = 100 - currentOffset + 25; // Align rotation starting at 12 o'clock
//       currentOffset += item.pct;
//       return {
//         ...item,
//         strokeDash,
//         strokeOffset,
//       };
//     });
//   }, [statusStats]);

//   const getPeriodLabel = () => {
//     if (period === "Custom Date Range") {
//       return `${customRange.from} to ${customRange.to}`;
//     }
//     return period;
//   };

//   const maxValFormatted = formatCurrency(lineChartPath.maxVal || 100000);

//   // Recalculated invoices count for selected period
//   const filteredInvoicesCount = useMemo(() => {
//     return invoices.filter((inv) =>
//       isDateInPeriod(new Date(inv.createdAt), period, customRange)
//     ).length;
//   }, [invoices, period, customRange]);

//   return (
//     <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//       {/* Chart 1: Monthly Collection Trend (2/3 columns on large screens) */}
//       <div className="lg:col-span-2 bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm space-y-4">
//         <div className="flex items-center justify-between pb-2 border-b border-gray-100 shrink-0">
//           <div className="flex items-center gap-2">
//             <span className="p-1.5 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
//               <BarChart3 size={15} />
//             </span>
//             <div>
//               <h3 className="text-sm font-bold text-gray-900 tracking-tight">Collection Trend</h3>
//               <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Monthly summary of payments collected</p>
//             </div>
//           </div>
//           <span className="text-[9px] px-2 py-0.5 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4] font-extrabold uppercase tracking-wider shrink-0" title={getPeriodLabel()}>
//             {getPeriodLabel()}
//           </span>
//         </div>

//         {/* Line / Area Chart View */}
//         <div className="relative w-full h-44 flex items-center justify-center">
//           <svg className="w-full h-full" viewBox="0 0 500 160" preserveAspectRatio="none">
//             <defs>
//               <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="0%" stopColor="#1d6fa4" stopOpacity="0.25" />
//                 <stop offset="100%" stopColor="#1d6fa4" stopOpacity="0.0" />
//               </linearGradient>
//             </defs>

//             {/* Grid Lines */}
//             <line x1="40" y1="10" x2="480" y2="10" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
//             <line x1="40" y1="65" x2="480" y2="65" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
//             <line x1="40" y1="120" x2="480" y2="120" stroke="#cbd5e1" strokeWidth="1" />

//             {/* Y-Axis labels */}
//             <text x="32" y="14" fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="end">{maxValFormatted}</text>
//             <text x="32" y="69" fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="end">{formatCurrency((lineChartPath.maxVal || 100000) / 2)}</text>
//             <text x="32" y="124" fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="end">₹0</text>

//             {/* Gradient Area Fill */}
//             {lineChartPath.area && (
//               <path d={lineChartPath.area} fill="url(#chartGradient)" />
//             )}

//             {/* Area Line */}
//             {lineChartPath.line && (
//               <path d={lineChartPath.line} fill="none" stroke="#1d6fa4" strokeWidth="2.5" strokeLinecap="round" />
//             )}

//             {/* Data Dots and values */}
//             {lineChartPath.points &&
//               lineChartPath.points.map((p, idx) => {
//                 const amountVal = trendData[idx].amount;
//                 return (
//                   <g key={idx} className="group cursor-pointer">
//                     <circle
//                       cx={p.x}
//                       cy={p.y}
//                       r="4"
//                       fill="#ffffff"
//                       stroke="#1d6fa4"
//                       strokeWidth="2"
//                       className="hover:r-5 hover:fill-[#1d6fa4] transition-all duration-150"
//                     />
//                     <text
//                       x={p.x}
//                       y={p.y - 8}
//                       fill="#475569"
//                       fontSize="7"
//                       fontWeight="extrabold"
//                       textAnchor="middle"
//                       className="opacity-0 group-hover:opacity-100 transition-opacity bg-white duration-150"
//                     >
//                       {formatCurrency(amountVal)}
//                     </text>
//                   </g>
//                 );
//               })}

//             {/* X Axis Labels */}
//             {lineChartPath.points &&
//               lineChartPath.points.map((p, idx) => (
//                 <text key={idx} x={p.x} y="142" fill="#64748b" fontSize="8" fontWeight="bold" textAnchor="middle">
//                   {trendData[idx].label}
//                 </text>
//               ))}
//           </svg>
//         </div>
//       </div>

//       {/* Chart 2: Payment Status Distribution (1/3 column) */}
//       <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm space-y-4">
//         <div className="flex items-center justify-between pb-2 border-b border-gray-100 shrink-0">
//           <div className="flex items-center gap-2">
//             <span className="p-1.5 rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
//               <PieChart size={15} />
//             </span>
//             <div>
//               <h3 className="text-sm font-bold text-gray-900 tracking-tight">Status Share</h3>
//               <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Breakdown of invoices status</p>
//             </div>
//           </div>
//           <span className="text-[9px] px-2 py-0.5 rounded-lg bg-gray-100 text-gray-600 font-extrabold uppercase tracking-wider shrink-0" title={getPeriodLabel()}>
//             {getPeriodLabel()}
//           </span>
//         </div>

//         {/* Donut and Legend Flex row */}
//         <div className="flex items-center justify-around h-44 py-2">
//           {/* SVG Donut */}
//           <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
//             <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
//               <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4.5" />
//               {donutCircles.map((circle, idx) => (
//                 itemPctGreaterThanZero(circle.pct) && (
//                   <circle
//                     key={idx}
//                     cx="21"
//                     cy="21"
//                     r="15.915"
//                     fill="transparent"
//                     stroke={circle.color}
//                     strokeWidth="4.5"
//                     strokeDasharray={circle.strokeDash}
//                     strokeDashoffset={circle.strokeOffset}
//                     className="transition-all duration-300 hover:stroke-[5.5px]"
//                   />
//                 )
//               ))}
//             </svg>
//             <div className="absolute flex flex-col items-center justify-center leading-none text-center">
//               <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Invoices</span>
//               <span className="text-base font-extrabold text-gray-800 mt-1">{filteredInvoicesCount}</span>
//             </div>
//           </div>

//           {/* Color Legend */}
//           <div className="space-y-2 shrink-0">
//             {statusStats.map((item, index) => (
//               <div key={index} className="flex items-center gap-2 text-xs">
//                 <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
//                 <div className="font-semibold text-gray-700">
//                   <span>{item.name}: </span>
//                   <span className="font-bold text-gray-950">{item.count}</span>
//                   <span className="text-[10px] text-gray-400 ml-1">({item.pct.toFixed(0)}%)</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// function itemPctGreaterThanZero(pct: number) {
//   return pct > 0;
// }
