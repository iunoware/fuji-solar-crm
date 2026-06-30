// "use client";

// import React from "react";
// import { Search, X, Calendar, RefreshCw } from "lucide-react";

// import { PartnerItem } from "../page";

// interface PaymentFiltersProps {
//   searchQuery: string;
//   setSearchQuery: (val: string) => void;
//   selectedPartnerId: string;
//   setSelectedPartnerId: (val: string) => void;
//   selectedStatus: string;
//   setSelectedStatus: (val: string) => void;
//   dateFrom: string;
//   setDateFrom: (val: string) => void;
//   dateTo: string;
//   setDateTo: (val: string) => void;
//   sortBy: string;
//   setSortBy: (val: string) => void;
//   partners: PartnerItem[];
//   onReset: () => void;
// }

// export default function PaymentFilters({
//   searchQuery,
//   setSearchQuery,
//   selectedPartnerId,
//   setSelectedPartnerId,
//   selectedStatus,
//   setSelectedStatus,
//   dateFrom,
//   setDateFrom,
//   dateTo,
//   setDateTo,
//   sortBy,
//   setSortBy,
//   partners,
//   onReset,
// }: PaymentFiltersProps) {
//   const isFiltered =
//     searchQuery !== "" ||
//     selectedPartnerId !== "All" ||
//     selectedStatus !== "All" ||
//     dateFrom !== "" ||
//     dateTo !== "" ||
//     sortBy !== "Latest";

//   return (
//     <section className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col xl:flex-row items-center justify-between gap-4.5 sticky top-0 z-20">
//       <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
//         {/* 1. Search customer / project */}
//         <div className="relative w-full sm:max-w-xs">
//           <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search Customer..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-9 pr-8 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all font-semibold"
//           />
//           {searchQuery && (
//             <button
//               onClick={() => setSearchQuery("")}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer flex items-center"
//             >
//               <X size={14} />
//             </button>
//           )}
//         </div>

//         {/* 2. Channel Partner Dropdown */}
//         <div className="relative w-full sm:w-44">
//           <select
//             value={selectedPartnerId}
//             onChange={(e) => setSelectedPartnerId(e.target.value)}
//             className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//           >
//             <option value="All">All Partners</option>
//             {partners.map((partner) => (
//               <option key={partner.id} value={partner.id}>
//                 {partner.name}
//               </option>
//             ))}
//           </select>
//           <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">▼</div>
//         </div>

//         {/* 3. Status Dropdown */}
//         <div className="relative w-full sm:w-40">
//           <select
//             value={selectedStatus}
//             onChange={(e) => setSelectedStatus(e.target.value)}
//             className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//           >
//             <option value="All">All Statuses</option>
//             <option value="Paid">Paid</option>
//             <option value="Partial">Partial</option>
//             <option value="Pending">Pending</option>
//             <option value="Overdue">Overdue</option>
//           </select>
//           <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">▼</div>
//         </div>

//         {/* 4. Date Range Inputs */}
//         <div className="flex items-center gap-1.5 w-full sm:w-auto">
//           <div className="relative w-full sm:w-32">
//             <input
//               type="date"
//               value={dateFrom}
//               onChange={(e) => setDateFrom(e.target.value)}
//               className="w-full bg-gray-50 border border-gray-250 rounded-xl px-2 py-1.5 text-[10px] outline-none text-gray-700 font-semibold focus:border-[#1d6fa4] focus:bg-white transition-all"
//               title="From Date"
//             />
//           </div>
//           <span className="text-gray-400 text-xs font-bold">to</span>
//           <div className="relative w-full sm:w-32">
//             <input
//               type="date"
//               value={dateTo}
//               onChange={(e) => setDateTo(e.target.value)}
//               className="w-full bg-gray-50 border border-gray-250 rounded-xl px-2 py-1.5 text-[10px] outline-none text-gray-700 font-semibold focus:border-[#1d6fa4] focus:bg-white transition-all"
//               title="To Date"
//             />
//           </div>
//         </div>
//       </div>

//       {/* 5. Sort & Reset options */}
//       <div className="flex items-center gap-3 w-full xl:w-auto justify-end">
//         <div className="relative w-full sm:w-40 shrink-0">
//           <select
//             value={sortBy}
//             onChange={(e) => setSortBy(e.target.value)}
//             className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//           >
//             <option value="Latest">Latest Invoices</option>
//             <option value="Oldest">Oldest Invoices</option>
//             <option value="Highest Amount">Highest Amount</option>
//             <option value="Lowest Amount">Lowest Amount</option>
//           </select>
//           <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">▼</div>
//         </div>

//         {isFiltered && (
//           <button
//             onClick={onReset}
//             className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-150 hover:bg-gray-200 text-gray-650 transition-all cursor-pointer flex items-center gap-1.5 border-none active:scale-95 shrink-0"
//           >
//             <RefreshCw size={12} />
//             Reset
//           </button>
//         )}
//       </div>
//     </section>
//   );
// }
