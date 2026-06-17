// "use client";

// import { useState, useEffect, use } from "react";
// import { useRouter } from "next/navigation";
// import { Loader2, ArrowLeft } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";
// import { toast } from "sonner";

// interface EditMaterialPageProps {
//   params: Promise<{ id: string }>;
// }

// export default function EditMaterialPage({ params }: EditMaterialPageProps) {
//   const router = useRouter();
//   const currentUser = getCurrentUser();
//   const { id } = use(params);

//   // Redirect if not SUPER_ADMIN
//   useEffect(() => {
//     if (currentUser.role !== "SUPER_ADMIN") {
//       router.replace("/");
//     }
//   }, [currentUser.role, router]);

//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [name, setName] = useState("");
//   const [unit, setUnit] = useState("");
//   const [isActive, setIsActive] = useState(true);

//   useEffect(() => {
//     const fetchMaterial = async () => {
//       try {
//         setIsLoading(true);
//         const res = await fetch(`/api/materials/${id}`);
//         const data = await res.json();

//         if (res.ok) {
//           setName(data.name);
//           setUnit(data.unit);
//           setIsActive(data.isActive);
//         } else {
//           toast.error(data.error || "Failed to load material details");
//           router.replace("/masters/materials");
//         }
//       } catch (err) {
//         toast.error("Error loading material details");
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     if (currentUser.role === "SUPER_ADMIN") {
//       fetchMaterial();
//     }
//   }, [id, currentUser.role, router]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!name.trim()) {
//       toast.error("Material Name is required");
//       return;
//     }
//     if (!unit.trim()) {
//       toast.error("Unit is required");
//       return;
//     }

//     try {
//       setIsSubmitting(true);
//       const res = await fetch(`/api/materials/${id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           name: name.trim(),
//           unit: unit.trim().toUpperCase(),
//           isActive,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok) {
//         toast.success("Material updated successfully");
//         router.push("/masters/materials");
//       } else {
//         toast.error(data.error || "Failed to update material");
//       }
//     } catch (err) {
//       toast.error("Network error submitting form");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (currentUser.role !== "SUPER_ADMIN") {
//     return null;
//   }

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-full text-gray-450 font-semibold py-20">
//         <Loader2 className="animate-spin mr-2" size={18} /> Loading material details...
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6 text-xs select-none">
//       {/* Back link */}
//       <div className="flex items-center gap-2">
//         <button
//           onClick={() => router.push("/masters/materials")}
//           className="text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer flex items-center gap-1.5 p-1 font-semibold"
//         >
//           <ArrowLeft size={14} /> Back to Materials
//         </button>
//       </div>

//       {/* Main card */}
//       <div className="bg-white rounded-xl border border-gray-150 overflow-hidden shadow-sm">
//         <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
//           <h2 className="text-sm font-bold text-gray-900 m-0">Edit Material</h2>
//           <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Material Master</span>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
//           {/* Material Name */}
//           <div className="flex flex-col gap-1">
//             <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//               Material Name *
//             </label>
//             <input
//               type="text"
//               required
//               placeholder="e.g. Solar Panels, Inverters"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors"
//             />
//           </div>

//           {/* Unit */}
//           <div className="flex flex-col gap-1">
//             <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
//               Unit *
//             </label>
//             <input
//               type="text"
//               required
//               placeholder="e.g. NOS, KG, METER"
//               value={unit}
//               onChange={(e) => setUnit(e.target.value)}
//               className="px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none text-xs text-gray-800 focus:border-[#1d6fa4] transition-colors uppercase"
//             />
//           </div>

//           {/* Active Status Checkbox */}
//           <div className="flex items-center gap-3 bg-gray-50/50 border border-gray-150 rounded-lg p-3">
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
//               <span className="text-[10.5px] text-gray-400">If checked, this material will be active in the system.</span>
//             </div>
//           </div>

//           {/* Footer Actions */}
//           <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
//             <button
//               type="button"
//               onClick={() => router.push("/masters/materials")}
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
//               Update Material
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
