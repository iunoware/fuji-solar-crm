// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { Loader2, Plus, Search, X, Edit, ToggleLeft, ToggleRight } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";
// import { toast } from "sonner";

// interface City {
//   id: string;
//   name: string;
//   isActive: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// export default function CitiesPage() {
//   const router = useRouter();
//   const currentUser = getCurrentUser();

//   // Redirect if not SUPER_ADMIN
//   useEffect(() => {
//     if (currentUser.role !== "SUPER_ADMIN") {
//       router.replace("/");
//     }
//   }, [currentUser.role, router]);

//   const [cities, setCities] = useState<City[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

//   const fetchCities = async () => {
//     try {
//       setIsLoading(true);
//       const res = await fetch(
//         `/api/cities?status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`,
//       );
//       if (res.ok) {
//         const data = await res.json();
//         setCities(data);
//       } else {
//         toast.error("Failed to load cities");
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Error loading cities");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (currentUser.role === "SUPER_ADMIN") {
//       fetchCities();
//     }
//   }, [statusFilter, searchQuery, currentUser.role]);

//   const handleToggleStatus = async (city: City) => {
//     const newStatus = !city.isActive;
//     try {
//       const res = await fetch(`/api/cities/${city.id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ isActive: newStatus }),
//       });
//       if (res.ok) {
//         toast.success(`City ${newStatus ? "activated" : "deactivated"} successfully`);
//         setCities((prev) =>
//           prev.map((c) => (c.id === city.id ? { ...c, isActive: newStatus } : c)),
//         );
//       } else {
//         const errorData = await res.json();
//         toast.error(errorData.error || "Failed to update city status");
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Network error updating city status");
//     }
//   };

//   if (currentUser.role !== "SUPER_ADMIN") {
//     return null;
//   }

//   return (
//     <div className="flex flex-col h-full bg-white relative overflow-hidden select-none">
//       {/* HEADER SECTION */}
//       <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0 bg-white">
//         <div className="flex items-center justify-between gap-4">
//           <div className="flex flex-col">
//             <h2 className="text-[17px] font-bold text-gray-900 m-0 leading-tight">
//               Cities
//             </h2>
//             <span className="text-xs text-gray-400 mt-1">
//               Manage cities used throughout the CRM system
//             </span>
//           </div>

//           {/* Search bar */}
//           <div className="flex-1 max-w-[280px] relative">
//             <Search
//               size={14}
//               className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
//             />
//             <input
//               type="text"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               placeholder="Search by city name..."
//               className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3.5 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all"
//             />
//             {searchQuery && (
//               <button
//                 onClick={() => setSearchQuery("")}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
//               >
//                 <X size={14} />
//               </button>
//             )}
//           </div>

//           {/* Action button */}
//           <button
//             onClick={() => router.push("/settings/cities/create")}
//             className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer shrink-0"
//           >
//             <Plus size={14} />
//             Add City
//           </button>
//         </div>

//         {/* Filters */}
//         <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
//           <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
//             {(["all", "active", "inactive"] as const).map((filter) => {
//               const isActive = statusFilter === filter;
//               const labelMap = {
//                 all: "All Cities",
//                 active: "Active",
//                 inactive: "Inactive",
//               };
//               return (
//                 <button
//                   key={filter}
//                   onClick={() => setStatusFilter(filter)}
//                   className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
//                     isActive
//                       ? "bg-gray-100 text-gray-900 font-semibold"
//                       : "text-gray-500 hover:bg-gray-50 hover:text-gray-800 bg-transparent"
//                   }`}
//                 >
//                   {labelMap[filter]}
//                 </button>
//               );
//             })}
//           </div>
//           <span className="text-xs text-gray-500 font-medium">
//             {cities.length} cities
//           </span>
//         </div>
//       </div>

//       {/* TABLE SECTION */}
//       <div className="flex-1 min-h-0 overflow-auto bg-gray-50/50">
//         {isLoading ? (
//           <div className="flex items-center justify-center py-20 text-gray-400 font-semibold">
//             <Loader2 className="animate-spin mr-2" size={18} /> Loading cities...
//           </div>
//         ) : cities.length === 0 ? (
//           <div className="py-20 text-center bg-white flex flex-col items-center justify-center border-b border-gray-200">
//             <span className="text-xs text-gray-400 font-medium mb-1">
//               No cities found
//             </span>
//             <span className="text-[11px] text-gray-400">
//               Add your first city to get started
//             </span>
//           </div>
//         ) : (
//           <table className="w-full text-left border-collapse table-fixed select-none">
//             <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
//               <tr className="bg-gray-50/75 backdrop-blur-[2px]">
//                 <th className="w-2/5 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                   City Name
//                 </th>
//                 <th className="w-1/5 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                   Status
//                 </th>
//                 <th className="w-1/5 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
//                   Created At
//                 </th>
//                 <th className="w-1/5 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-100 bg-white">
//               {cities.map((city) => (
//                 <tr
//                   key={city.id}
//                   className="hover:bg-gray-50/80 transition-colors duration-150"
//                 >
//                   <td className="py-3 px-4 font-semibold text-gray-900 truncate">
//                     {city.name}
//                   </td>
//                   <td className="py-3 px-4">
//                     <span
//                       className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide leading-none ${
//                         city.isActive
//                           ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
//                           : "bg-red-50 text-red-700 border border-red-200"
//                       }`}
//                     >
//                       {city.isActive ? "Active" : "Inactive"}
//                     </span>
//                   </td>
//                   <td className="py-3 px-4 text-[11px] text-gray-400 font-semibold">
//                     {new Date(city.createdAt).toLocaleDateString("en-IN", {
//                       day: "2-digit",
//                       month: "short",
//                       year: "numeric",
//                     })}
//                   </td>
//                   <td className="py-3 px-4 text-center">
//                     <div className="flex items-center justify-center gap-2">
//                       <button
//                         onClick={() => router.push(`/settings/cities/${city.id}/edit`)}
//                         className="p-1.5 text-gray-400 hover:text-gray-700 border border-gray-200 rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center"
//                         title="Edit City"
//                       >
//                         <Edit size={13} />
//                       </button>
//                       <button
//                         onClick={() => handleToggleStatus(city)}
//                         className={`p-1.5 border rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center ${
//                           city.isActive
//                             ? "text-red-500 border-red-100 hover:bg-red-50"
//                             : "text-emerald-500 border-emerald-100 hover:bg-emerald-50"
//                         }`}
//                         title={city.isActive ? "Deactivate" : "Activate"}
//                       >
//                         {city.isActive ? (
//                           <ToggleRight size={15} />
//                         ) : (
//                           <ToggleLeft size={15} />
//                         )}
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>
//     </div>
//   );
// }

export default function CitiesPage() {
  return null;
}
