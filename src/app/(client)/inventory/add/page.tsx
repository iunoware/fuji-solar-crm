// "use client";

// import { useState, useEffect, useMemo, useRef } from "react";
// import { useRouter } from "next/navigation";
// import { Loader2, ArrowLeft, Search, X } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";
// import { toast } from "sonner";

// interface City {
//   id: string;
//   name: string;
//   isActive: boolean;
// }

// interface Material {
//   id: string;
//   name: string;
//   unit: string;
//   isActive: boolean;
// }

// export default function AddInventoryPage() {
//   const router = useRouter();
//   const currentUser = getCurrentUser();

//   // Redirect if SITE_ENGINEER
//   useEffect(() => {
//     if (currentUser.role === "SITE_ENGINEER") {
//       router.replace("/inventory");
//     }
//   }, [currentUser.role, router]);

//   // Form states
//   const [cities, setCities] = useState<City[]>([]);
//   const [materials, setMaterials] = useState<Material[]>([]);
//   const [selectedCityId, setSelectedCityId] = useState("");
//   const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
//   const [brand, setBrand] = useState("");
//   const [specification, setSpecification] = useState("");
//   const [purchaseCost, setPurchaseCost] = useState("");
//   const [minimumStock, setMinimumStock] = useState("0");
//   const [openingQuantity, setOpeningQuantity] = useState("0");
//   const [isActive, setIsActive] = useState(true);

//   // Material Search state
//   const [materialSearch, setMaterialSearch] = useState("");
//   const [isSearchingMaterial, setIsSearchingMaterial] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // Toast / Error state
//   // const [toast, setToast] = useState<{
//   //   message: string;
//   //   type: "success" | "error";
//   // } | null>(null);

//   // const showToast = (message: string, type: "success" | "error") => {
//   //   setToast({ message, type });
//   //   setTimeout(() => setToast(null), 4000);
//   // };

//   // Click outside to close material dropdown
//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
//         setIsSearchingMaterial(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Fetch Cities and Materials
//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         setIsLoading(true);
//         // Load active cities
//         const citiesRes = await fetch("/api/cities");
//         const citiesData = await citiesRes.json();

//         // Load active materials
//         const materialsRes = await fetch("/api/materials?isActive=true");
//         const materialsData = await materialsRes.json();

//         if (citiesRes.ok && materialsRes.ok) {
//           setCities(citiesData);
//           setMaterials(materialsData);

//           // Default city selection based on role
//           if (currentUser.role === "CITY_ADMIN" && currentUser.cityId) {
//             setSelectedCityId(currentUser.cityId);
//           } else if (citiesData.length > 0) {
//             setSelectedCityId(citiesData[0].id);
//           }
//         } else {
//           // showToast("Failed to initialize forms metadata", "error");
//           toast.error("Failed to initialize forms metadata");
//         }
//       } catch (err) {
//         console.error(err);
//         // showToast("Network error initializing page data", "error");
//         toast.error("Network error initializing page data");
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     loadData();
//   }, [currentUser.role, currentUser.cityId]);

//   // Filter materials based on input
//   const filteredMaterials = useMemo(() => {
//     if (!materialSearch.trim()) return materials;
//     return materials.filter((m) =>
//       m.name.toLowerCase().includes(materialSearch.toLowerCase()),
//     );
//   }, [materials, materialSearch]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!selectedCityId) {
//       // showToast("City is a required field", "error");
//       toast.error("City is a required field");
//       return;
//     }
//     if (!selectedMaterial) {
//       // showToast("Material is a required field", "error");
//       toast.error("Material is a required field");
//       return;
//     }
//     if (!brand.trim()) {
//       // showToast("Brand is a required field", "error");
//       toast.error("Brand is a required field");
//       return;
//     }

//     const qty = Number(openingQuantity);
//     const minStock = Number(minimumStock);
//     const cost = purchaseCost ? Number(purchaseCost) : null;

//     if (qty < 0) {
//       // showToast("Opening quantity cannot be negative", "error");
//       toast.error("Opening quantity cannot be negative");
//       return;
//     }
//     if (minStock < 0) {
//       // showToast("Minimum stock cannot be negative", "error");
//       toast.error("Minimum stock cannot be negative");
//       return;
//     }
//     if (cost !== null && cost < 0) {
//       // showToast("Purchase cost cannot be negative", "error");
//       toast.error("Purchase cost cannot be negative");
//       return;
//     }

//     try {
//       setIsSubmitting(true);
//       const res = await fetch("/api/inventory", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           cityId: selectedCityId,
//           materialId: selectedMaterial.id,
//           brand: brand.trim(),
//           specification: specification.trim() || null,
//           minimumStock: minStock,
//           purchaseCost: cost,
//           openingQuantity: qty,
//           isActive,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok) {
//         // showToast("Inventory item added successfully", "success");
//         toast.error("Inventory item added successfully");
//         setTimeout(() => {
//           router.push("/inventory");
//         }, 1000);
//       } else {
//         // showToast(data.error || "Failed to add inventory item", "error");
//         toast.error(data.error || "Failed to add inventory item");
//       }
//     } catch (err) {
//       console.error(err);
//       // showToast("Network error submitting form", "error");
//       toast.error("Network error submitting form");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-full text-gray-450 font-semibold py-20">
//         <Loader2 className="animate-spin mr-2" size={18} /> Initializing forms metadata...
//       </div>
//     );
//   }

//   return (
//     // <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6 text-xs select-none h-screen w-full bg-white">
//     <div className="p-6 min-h-screen mx-auto flex flex-col gap-6 text-xs select-none bg-white">
//       {/* Back link */}
//       <div className="flex items-center gap-2">
//         <button
//           onClick={() => router.push("/inventory")}
//           className="text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer flex items-center gap-1.5 p-1 font-semibold"
//         >
//           <ArrowLeft size={14} /> Back to Inventory
//         </button>
//       </div>

//       {/* Main card */}
//       <div className="bg-white rounded-xl border border-gray-150 overflow-hidden shadow-sm">
//         <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
//           <h2 className="text-sm font-bold text-gray-900 m-0">Add New Inventory Item</h2>
//           <span className="text-[10px] text-gray-600 font-bold uppercase tracking-wider">
//             Inventory Master
//           </span>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
//           <div className="grid grid-cols-2 gap-4">
//             {/* City Selection (Locked if CITY_ADMIN) */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 City *
//               </label>
//               <select
//                 disabled={currentUser.role === "CITY_ADMIN"}
//                 value={selectedCityId}
//                 onChange={(e) => setSelectedCityId(e.target.value)}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white disabled:bg-gray-50 disabled:text-gray-500 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//               >
//                 {cities.map((city) => (
//                   <option key={city.id} value={city.id}>
//                     {city.name}
//                   </option>
//                 ))}
//               </select>
//               {currentUser.role === "CITY_ADMIN" && (
//                 <span className="text-[10px] text-gray-600 mt-1">
//                   Locked to your assigned city scope.
//                 </span>
//               )}
//             </div>

//             {/* Material Searchable Dropdown */}
//             <div className="flex flex-col gap-1 relative" ref={dropdownRef}>
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Material Name *
//               </label>
//               <div className="relative">
//                 <Search
//                   size={12}
//                   className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
//                 />
//                 <input
//                   type="text"
//                   placeholder="Search and select material..."
//                   value={selectedMaterial ? selectedMaterial.name : materialSearch}
//                   onFocus={() => {
//                     setIsSearchingMaterial(true);
//                     if (selectedMaterial) {
//                       setMaterialSearch("");
//                       setSelectedMaterial(null);
//                     }
//                   }}
//                   onChange={(e) => setMaterialSearch(e.target.value)}
//                   className="w-full px-3.5 py-2.5 pl-9 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors bg-white"
//                 />
//                 {selectedMaterial && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setSelectedMaterial(null);
//                       setMaterialSearch("");
//                     }}
//                     className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-650 bg-transparent border-none cursor-pointer"
//                   >
//                     <X size={12} />
//                   </button>
//                 )}
//               </div>

//               {/* Suggestions dropdown */}
//               {isSearchingMaterial && (
//                 <div className="absolute top-[102%] left-0 right-0 max-h-48 overflow-y-auto bg-white border border-gray-150 rounded-lg shadow-lg z-50 divide-y divide-gray-50 animate-[zoomIn_0.1s_ease-out]">
//                   {filteredMaterials.length === 0 ? (
//                     <div className="px-3.5 py-2.5 text-gray-600 italic">
//                       No active materials found
//                     </div>
//                   ) : (
//                     filteredMaterials.map((material) => (
//                       <div
//                         key={material.id}
//                         onClick={() => {
//                           setSelectedMaterial(material);
//                           setIsSearchingMaterial(false);
//                         }}
//                         className="px-3.5 py-2 hover:bg-gray-50 cursor-pointer transition-colors text-xs text-gray-700 font-semibold"
//                       >
//                         {material.name} ({material.unit})
//                       </div>
//                     ))
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="grid grid-cols-3 gap-4">
//             {/* Brand */}
//             <div className="flex flex-col gap-1 col-span-2">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Brand *
//               </label>
//               <input
//                 type="text"
//                 required
//                 placeholder="e.g. Havells, Polycab, Waaree"
//                 value={brand}
//                 onChange={(e) => setBrand(e.target.value)}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//               />
//             </div>

//             {/* Unit display (Read only) */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Unit (Auto-filled)
//               </label>
//               <input
//                 type="text"
//                 readOnly
//                 placeholder="—"
//                 value={selectedMaterial ? selectedMaterial.unit : ""}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-semibold text-xs outline-none cursor-not-allowed"
//               />
//             </div>
//           </div>

//           {/* Specification / Variant */}
//           <div className="flex flex-col gap-1">
//             <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//               Specification / Variant
//             </label>
//             <input
//               type="text"
//               placeholder="e.g. 4 sq mm, 10kW hybrid, 500W mono perc (Optional)"
//               value={specification}
//               onChange={(e) => setSpecification(e.target.value)}
//               className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//             />
//           </div>

//           <div className="grid grid-cols-3 gap-4">
//             {/* Purchase Cost */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Purchase Cost (₹)
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 step="any"
//                 placeholder="Cost per unit"
//                 value={purchaseCost}
//                 onChange={(e) => setPurchaseCost(e.target.value)}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//               />
//             </div>

//             {/* Minimum Stock */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Minimum Stock
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 step="any"
//                 placeholder="e.g. 5"
//                 value={minimumStock}
//                 onChange={(e) => setMinimumStock(e.target.value)}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//               />
//             </div>

//             {/* Opening Quantity */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
//                 Opening Quantity
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 step="any"
//                 placeholder="Initial stock level"
//                 value={openingQuantity}
//                 onChange={(e) => setOpeningQuantity(e.target.value)}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//               />
//             </div>
//           </div>

//           {/* Active Status Checkbox */}
//           <div className="inline-flex w-fit items-center gap-3 bg-gray-50/50 border border-gray-150 rounded-lg p-3 mt-1">
//             <input
//               type="checkbox"
//               id="isActiveToggle"
//               checked={isActive}
//               onChange={(e) => setIsActive(e.target.checked)}
//               className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-4 h-4 cursor-pointer"
//             />
//             <div
//               className="flex flex-col cursor-pointer"
//               onClick={() => setIsActive(!isActive)}
//             >
//               <label
//                 htmlFor="isActiveToggle"
//                 className="font-semibold text-md text-gray-800 cursor-pointer"
//               >
//                 Active Status
//               </label>
//               <span className="text-md text-gray-600">
//                 If checked, site engineers can view and log issue/return requests for this
//                 item.
//               </span>
//             </div>
//           </div>

//           {/* Footer Actions */}
//           <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
//             <button
//               type="button"
//               onClick={() => router.push("/inventory")}
//               className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-500 font-semibold text-xs cursor-pointer bg-white"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={isSubmitting}
//               className="px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] disabled:opacity-50 text-white rounded-lg font-semibold text-xs border-none cursor-pointer flex items-center"
//             >
//               {isSubmitting && <Loader2 size={12} className="animate-spin mr-1.5" />}
//               Save Inventory Item
//             </button>
//           </div>
//         </form>
//       </div>

//       {/* Toast */}
//       {/* {toast && (
//         <div
//           className={`fixed bottom-5 right-5 z-9999 px-4 py-3 rounded-lg shadow-xl text-white font-semibold flex items-center gap-2 animate-[zoomIn_0.2s_ease-out] ${
//             toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
//           }`}
//         >
//           {toast.type === "success" ? (
//             <CheckCircle size={15} />
//           ) : (
//             <AlertTriangle size={15} />
//           )}
//           <span>{toast.message}</span>
//         </div>
//       )} */}
//     </div>
//   );
// }

export default function Page() {
  return null;
}
