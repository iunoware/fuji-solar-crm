// "use client";

// import { useState, useEffect, use } from "react";
// import { useRouter } from "next/navigation";
// import { Loader2, ArrowLeft, CheckCircle, AlertTriangle } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";

// interface EditInventoryPageProps {
//   params: Promise<{ id: string }>;
// }

// export default function EditInventoryPage({ params }: EditInventoryPageProps) {
//   const router = useRouter();
//   const currentUser = getCurrentUser();
//   const { id } = use(params);

//   // Redirect if SITE_ENGINEER
//   useEffect(() => {
//     if (currentUser.role === "SITE_ENGINEER") {
//       router.replace("/inventory");
//     }
//   }, [currentUser.role, router]);

//   // Loading and form states
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [materialName, setMaterialName] = useState("");
//   const [unit, setUnit] = useState("");
//   const [cityName, setCityName] = useState("");
//   const [itemCityId, setItemCityId] = useState("");

//   const [brand, setBrand] = useState("");
//   const [specification, setSpecification] = useState("");
//   const [purchaseCost, setPurchaseCost] = useState("");
//   const [minimumStock, setMinimumStock] = useState("0");
//   const [isActive, setIsActive] = useState(true);

//   // Toast / Error state
//   const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

//   const showToast = (message: string, type: "success" | "error") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   // Fetch current item details
//   useEffect(() => {
//     const fetchItem = async () => {
//       try {
//         setIsLoading(true);
//         const res = await fetch(`/api/inventory/${id}`);
//         const data = await res.json();

//         if (res.ok) {
//           // Verify CITY_ADMIN is restricted to their assigned city
//           if (currentUser.role === "CITY_ADMIN" && data.cityId !== currentUser.cityId) {
//             showToast("Forbidden: Access denied to this city's inventory", "error");
//             setTimeout(() => router.replace("/inventory"), 1500);
//             return;
//           }

//           setMaterialName(data.material.name);
//           setUnit(data.material.unit);
//           setCityName(data.city.name);
//           setItemCityId(data.cityId);

//           setBrand(data.brand);
//           setSpecification(data.specification || "");
//           setPurchaseCost(data.purchaseCost !== null ? String(data.purchaseCost) : "");
//           setMinimumStock(data.minimumStock !== null ? String(data.minimumStock) : "0");
//           setIsActive(data.isActive);
//         } else {
//           showToast(data.error || "Failed to load inventory item details", "error");
//         }
//       } catch (err) {
//         showToast("Error loading inventory item details", "error");
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchItem();
//   }, [id, currentUser.role, currentUser.cityId, router]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!brand.trim()) {
//       showToast("Brand is a required field", "error");
//       return;
//     }

//     const minStock = Number(minimumStock);
//     const cost = purchaseCost ? Number(purchaseCost) : null;

//     if (minStock < 0) {
//       showToast("Minimum stock cannot be negative", "error");
//       return;
//     }
//     if (cost !== null && cost < 0) {
//       showToast("Purchase cost cannot be negative", "error");
//       return;
//     }

//     try {
//       setIsSubmitting(true);
//       const res = await fetch(`/api/inventory/${id}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           brand: brand.trim(),
//           specification: specification.trim() || null,
//           minimumStock: minStock,
//           purchaseCost: cost,
//           isActive,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok) {
//         showToast("Inventory item updated successfully", "success");
//         setTimeout(() => {
//           router.push("/inventory");
//         }, 1000);
//       } else {
//         showToast(data.error || "Failed to update inventory item", "error");
//       }
//     } catch (err) {
//       showToast("Network error submitting form", "error");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-full text-gray-450 font-semibold py-20">
//         <Loader2 className="animate-spin mr-2" size={18} /> Loading item details...
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6 text-xs select-none">
      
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
//           <h2 className="text-sm font-bold text-gray-900 m-0">Edit Inventory Item</h2>
//           <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Inventory Master</span>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          
//           <div className="grid grid-cols-2 gap-4">
            
//             {/* City (Read Only) */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                 City (Locked)
//               </label>
//               <input
//                 type="text"
//                 readOnly
//                 value={cityName}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-semibold text-xs outline-none cursor-not-allowed"
//               />
//             </div>

//             {/* Material Name (Read Only) */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                 Material Name (Locked)
//               </label>
//               <input
//                 type="text"
//                 readOnly
//                 value={materialName}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-semibold text-xs outline-none cursor-not-allowed"
//               />
//             </div>
//           </div>

//           <div className="grid grid-cols-3 gap-4">
            
//             {/* Brand */}
//             <div className="flex flex-col gap-1 col-span-2">
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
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
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//                 Unit
//               </label>
//               <input
//                 type="text"
//                 readOnly
//                 value={unit}
//                 className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-semibold text-xs outline-none cursor-not-allowed"
//               />
//             </div>
//           </div>

//           {/* Specification / Variant */}
//           <div className="flex flex-col gap-1">
//             <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//               Specification / Variant
//             </label>
//             <input
//               type="text"
//               placeholder="e.g. 4 sq mm, 10kW hybrid (Optional)"
//               value={specification}
//               onChange={(e) => setSpecification(e.target.value)}
//               className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-4">
            
//             {/* Purchase Cost */}
//             <div className="flex flex-col gap-1">
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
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
//               <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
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
//           </div>

//           {/* Active Status Checkbox */}
//           <div className="flex items-center gap-3 bg-gray-50/50 border border-gray-150 rounded-lg p-3 mt-1">
//             <input
//               type="checkbox"
//               id="isActiveToggle"
//               checked={isActive}
//               onChange={(e) => setIsActive(e.target.checked)}
//               className="rounded border-gray-300 text-[#1d6fa4] focus:ring-[#1d6fa4] w-4 h-4 cursor-pointer"
//             />
//             <div className="flex flex-col cursor-pointer" onClick={() => setIsActive(!isActive)}>
//               <label htmlFor="isActiveToggle" className="font-semibold text-gray-800 cursor-pointer">
//                 Active Status
//               </label>
//               <span className="text-[10.5px] text-gray-400">If checked, site engineers can view and log issue/return requests for this item.</span>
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
//               Save Changes
//             </button>
//           </div>

//         </form>
//       </div>

//       {/* Toast */}
//       {toast && (
//         <div className={`fixed bottom-5 right-5 z-9999 px-4 py-3 rounded-lg shadow-xl text-white font-semibold flex items-center gap-2 animate-[zoomIn_0.2s_ease-out] ${
//           toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
//         }`}>
//           {toast.type === "success" ? <CheckCircle size={15} /> : <AlertTriangle size={15} />}
//           <span>{toast.message}</span>
//         </div>
//       )}

//     </div>
//   );
// }

export default function EditInventoryPagePlaceholder() {
  return null;
}
