// src\app\(client)\(crm)\inventory\(components)\Materials.tsx

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect, useMemo } from "react";
// import { useRouter } from "next/navigation";
import { Download, Loader2, Plus, Search, X, Edit, Trash2 } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";
import { toast } from "sonner";
import axios from "axios";

interface MaterialCategory {
  id: string;
  name: string;
  isActive: boolean;
}

interface Brand {
  id: string;
  name: string;
  isActive: boolean;
  categories: MaterialCategory[];
}

interface Material {
  id: string;
  categoryId: string;
  brandId: string;
  category: MaterialCategory;
  brand: Brand;
  name: string;
  unit: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const MATERIAL_UNITS = [
  "NOS",
  "PCS",
  "SET",
  "KIT",
  "PAIR",
  "BOX",
  "PACK",
  "BUNDLE",
  "ROLL",
  "COIL",
  "BAG",
  "BOTTLE",
  "CAN",
  "DRUM",
  "TUBE",
  "SHEET",
  "PLATE",
  "PANEL",
  "MODULE",

  "MILLIMETER",
  "CENTIMETER",
  "METER",
  "FOOT",
  "INCH",

  "SQ METER",
  "SQ FOOT",

  "LITER",

  "MILLIGRAM",
  "GRAM",
  "KILOGRAM",
  "TON",

  "CUSTOM",
] as const;

export default function Materials() {
  // const router = useRouter();
  // const currentUser = getCurrentUser();

  // State
  const [brandFilter, setBrandFilter] = useState("");
  const [customUnit, setCustomUnit] = useState("");

  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandId, setBrandId] = useState("");

  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);

  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportMaterials = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        status: statusFilter,
        categoryId: categoryFilter,
        brandId: brandFilter,
      });

      const response = await fetch(`/api/materials/export?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to download material data");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      const todayStr = new Date().toISOString().slice(0, 10);
      const fileName = fileNameMatch?.[1] ?? `FUJI-SOLAR-Materials-${todayStr}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("Material data downloaded successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to download material data");
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    async function loadMaterials() {
      try {
        setIsLoading(true);

        const { data } = await axios.get<Material[]>("/api/materials", {
          params: {
            status: statusFilter,
            search: searchQuery.trim(),
            categoryId: categoryFilter || undefined,
            brandId: brandFilter || undefined,
          },
        });

        setMaterials(data);
      } catch (error) {
        console.error(error);
        toast.error("Error loading materials");
      } finally {
        setIsLoading(false);
      }
    }

    loadMaterials();
  }, [statusFilter, searchQuery, categoryFilter, brandFilter]);

  useEffect(() => {
    async function fetchFormOptions() {
      try {
        const [categoryResponse, brandResponse] = await Promise.all([
          axios.get<MaterialCategory[]>("/api/material-categories?status=all"),
          axios.get<Brand[]>("/api/brands?status=all&categoryId=all"),
        ]);

        setCategories(categoryResponse.data);
        setBrands(brandResponse.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load categories and brands");
      }
    }

    fetchFormOptions();
  }, []);

  async function fetchMaterials() {
    try {
      setIsLoading(true);

      const { data } = await axios.get<Material[]>("/api/materials", {
        params: {
          status: statusFilter,
          search: searchQuery.trim(),
          categoryId: categoryFilter || undefined,
          brandId: brandFilter || undefined,
        },
      });

      setMaterials(data);
    } catch (error) {
      console.error(error);
      toast.error("Error loading materials");
    } finally {
      setIsLoading(false);
    }
  }

  function getFinalUnit() {
    return unit === "CUSTOM"
      ? customUnit.trim().toUpperCase()
      : unit.trim().toUpperCase();
  }

  // — CRUD handlers —
  // async function handleCreateMaterial() {
  //   if (!categoryId) return toast.error("Please select a category");
  //   if (!name.trim()) return toast.error("Material name is required");
  //   if (!unit.trim()) return toast.error("Unit is required");

  //   try {
  //     setIsSubmitting(true);
  //     await axios.post("/api/materials", { categoryId, brandId, name, unit, isActive });
  //     toast.success(`${name.toUpperCase()} created successfully`);
  //     setCreateModalOpen(false);
  //     fetchMaterials();
  //   } catch (err) {
  //     if (axios.isAxiosError(err)) {
  //       toast.error(err.response?.data?.error || "Failed to create material");
  //     } else {
  //       toast.error("Network error creating material");
  //     }
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleCreateMaterial() {
    const normalizedName = name.trim().toUpperCase();
    const finalUnit = getFinalUnit();

    if (!categoryId) {
      toast.error("Please select a category");
      return;
    }

    if (!brandId) {
      toast.error("Please select a brand");
      return;
    }

    if (!normalizedName) {
      toast.error("Material name is required");
      return;
    }

    if (!finalUnit) {
      toast.error(unit === "CUSTOM" ? "Custom unit is required" : "Unit is required");
      return;
    }

    try {
      setIsSubmitting(true);

      await axios.post("/api/materials", {
        categoryId,
        brandId,
        name: normalizedName,
        unit: finalUnit,
        isActive,
      });

      toast.success(`${normalizedName} created successfully`);

      setCreateModalOpen(false);
      setName("");
      setCategoryId("");
      setBrandId("");
      setUnit("");
      setCustomUnit("");
      setIsActive(true);

      await fetchMaterials();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Failed to create material");
      } else {
        toast.error("Network error creating material");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // async function handleEditMaterial() {
  //   if (!selectedMaterial) return;
  //   if (!categoryId) return toast.error("Please select a category");
  //   if (!name.trim()) return toast.error("Material name is required");
  //   if (!unit.trim()) return toast.error("Unit is required");

  //   try {
  //     setIsSubmitting(true);
  //     await axios.put(`/api/materials/${selectedMaterial.id}`, {
  //       categoryId,
  //       brandId,
  //       name,
  //       unit,
  //       isActive,
  //     });
  //     toast.success("Material updated successfully");
  //     setEditModalOpen(false);
  //     fetchMaterials();
  //   } catch (err) {
  //     if (axios.isAxiosError(err)) {
  //       toast.error(err.response?.data?.error || "Failed to update material");
  //     } else {
  //       toast.error("Network error updating material");
  //     }
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleEditMaterial() {
    if (!selectedMaterial) return;

    const normalizedName = name.trim().toUpperCase();
    const finalUnit = getFinalUnit();

    if (!categoryId) {
      toast.error("Please select a category");
      return;
    }

    if (!brandId) {
      toast.error("Please select a brand");
      return;
    }

    if (!normalizedName) {
      toast.error("Material name is required");
      return;
    }

    if (!finalUnit) {
      toast.error(unit === "CUSTOM" ? "Custom unit is required" : "Unit is required");
      return;
    }

    try {
      setIsSubmitting(true);

      await axios.put(`/api/materials/${selectedMaterial.id}`, {
        categoryId,
        brandId,
        name: normalizedName,
        unit: finalUnit,
        isActive,
      });

      toast.success("Material updated successfully");

      setEditModalOpen(false);
      setSelectedMaterial(null);
      setName("");
      setCategoryId("");
      setBrandId("");
      setUnit("");
      setCustomUnit("");
      setIsActive(true);

      await fetchMaterials();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Failed to update material");
      } else {
        toast.error("Network error updating material");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // async function handleDeleteMaterial() {
  //   if (!materialToDelete) return;
  //   try {
  //     await axios.delete(`/api/materials/${materialToDelete.id}`);
  //     toast.warning(`${materialToDelete.name} deleted successfully`);
  //     setDeleteModalOpen(false);
  //     setMaterialToDelete(null);
  //     fetchMaterials();
  //   } catch (err) {
  //     if (axios.isAxiosError(err)) {
  //       toast.error(err.response?.data?.error || "Failed to delete material");
  //     } else {
  //       toast.error("Network error deleting material");
  //     }
  //   }
  // }
  async function handleDeleteMaterial() {
    if (!materialToDelete) return;

    try {
      setIsSubmitting(true);

      const { data } = await axios.delete<{
        message?: string;
      }>(`/api/materials/${materialToDelete.id}`);

      toast.warning(data.message || `${materialToDelete.name} deleted successfully`);

      setDeleteModalOpen(false);
      setMaterialToDelete(null);

      await fetchMaterials();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Failed to delete material");
      } else {
        toast.error("Network error deleting material");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleStatus(material: Material) {
    const newStatus = !material.isActive;
    try {
      await axios.put(`/api/materials/${material.id}`, { isActive: newStatus });
      toast.success(
        `${material.name} ${newStatus ? "activated" : "deactivated"} successfully`,
      );
      setMaterials((prev) =>
        prev.map((m) => (m.id === material.id ? { ...m, isActive: newStatus } : m)),
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || "Failed to update status");
      } else {
        toast.error("Network error updating status");
      }
    }
  }

  const formCategories = useMemo(
    () =>
      categories.filter((category) => category.isActive || category.id === categoryId),
    [categories, categoryId],
  );

  const availableBrands = useMemo(
    () =>
      brands.filter(
        (brand) =>
          (brand.isActive || brand.id === brandId) &&
          brand.categories.some((category) => category.id === categoryId),
      ),
    [brands, categoryId, brandId],
  );

  function openEditModal(material: Material) {
    setSelectedMaterial(material);

    setCategoryId(material.categoryId);
    setBrandId(material.brandId);
    setName(material.name);
    setIsActive(material.isActive);

    if (MATERIAL_UNITS.includes(material.unit as (typeof MATERIAL_UNITS)[number])) {
      setUnit(material.unit);
      setCustomUnit("");
    } else {
      setUnit("CUSTOM");
      setCustomUnit(material.unit);
    }

    setEditModalOpen(true);
  }

  return (
    <div className="flex flex-col gap-6 p-4 bg-gray-50 min-h-full md:pt-4 pt-15 pb-10">
      <div className="flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0">
          <div className="flex md:flex-row flex-col md:items-center items-start justify-between gap-4">
            <div className="flex flex-col">
              <h2 className="text-[17px] font-bold text-gray-900 m-0 leading-tight">
                Materials
              </h2>
              <span className="text-xs text-gray-400 mt-1">
                Manage materials used in inventory
              </span>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-70 relative">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by material name..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3.5 py-2 text-xs outline-none text-gray-800 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Download / Export */}
            <button
              onClick={() => void handleExportMaterials()}
              disabled={isExporting}
              className="border border-gray-200 bg-white hover:bg-gray-50 disabled:bg-gray-100 text-gray-700 text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              {isExporting ? (
                <>
                  <Loader2 size={14} className="animate-spin text-[#1d6fa4]" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download size={14} className="text-gray-600" />
                  <span>Download / Export</span>
                </>
              )}
            </button>

            {/* Add button */}
            <button
              onClick={() => {
                setName("");
                setCategoryId("");
                setBrandId("");
                setUnit("");
                setCustomUnit("");
                setIsActive(true);
                setCreateModalOpen(true);
              }}
              className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer shrink-0"
            >
              <Plus size={14} />
              Add Material
            </button>
          </div>

          {/* Filters row */}
          <div className="flex md:flex-row flex-col items-center justify-between gap-4 border-t border-gray-50 pt-3 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {(["all", "active", "inactive"] as const).map((filter) => {
                const active = statusFilter === filter;
                const labelMap = { all: "All", active: "Active", inactive: "Inactive" };
                return (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? "bg-gray-100 text-gray-900 font-semibold"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-800 bg-transparent"
                    }`}
                  >
                    {labelMap[filter]}
                  </button>
                );
              })}

              {/* Category filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="ml-2 bg-gray-50 border border-gray-200 rounded-lg px-1.5 py-1.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4] cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              {/* brand filter */}
              <select
                value={brandFilter}
                onChange={(event) => setBrandFilter(event.target.value)}
                className="ml-2 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-1.5 py-1.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4]"
              >
                <option value="">All Brands</option>

                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs text-gray-500 font-medium">
              {materials.length} materials
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-gray-400 font-semibold">
              <Loader2 className="animate-spin mr-2" size={18} /> Loading materials...
            </div>
          ) : materials.length === 0 ? (
            <div className="py-16 text-center bg-white flex flex-col items-center justify-center border-b border-gray-200">
              <span className="text-xs text-gray-400 font-medium mb-1">
                No materials found
              </span>
              <span className="text-[11px] text-gray-400">
                Add your first material to get started
              </span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-30 text-nowrap py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Material Name
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Category
                  </th>
                  <th className="min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Brand
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Unit
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Status
                  </th>
                  <th className="min-w-30 text-nowrap py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Created At
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {materials.map((material) => (
                  <tr
                    key={material.id}
                    className="hover:bg-gray-50/80 transition-colors duration-150"
                  >
                    <td className="py-3 px-4 text-nowrap text-sm font-semibold text-gray-900">
                      {material.name}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block text-nowrap px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-semibold">
                        {material.category.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block whitespace-nowrap rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                        {material.brand.name}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600 font-semibold">
                      <span className="inline-block whitespace-nowrap rounded-md border border-pink-100 bg-pink-50 px-2.5 py-1 text-[11px] font-semibold text-pink-700">
                        {material.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block text-nowrap px-3 py-1 rounded-full text-[10px] font-bold tracking-wide leading-none ${
                          material.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {material.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-gray-400 font-semibold">
                      {new Date(material.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          // onClick={() => {
                          //   setSelectedMaterial(material);
                          //   setName(material.name);
                          //   setUnit(material.unit);
                          //   setCategoryId(material.categoryId);
                          //   setIsActive(material.isActive);
                          //   setEditModalOpen(true);
                          // }}
                          onClick={() => {
                            setSelectedMaterial(material);
                            setCategoryId(material.categoryId);
                            setBrandId(material.brandId);
                            setName(material.name);
                            setIsActive(material.isActive);

                            if (
                              MATERIAL_UNITS.includes(
                                material.unit as (typeof MATERIAL_UNITS)[number],
                              )
                            ) {
                              setUnit(material.unit);
                              setCustomUnit("");
                            } else {
                              setUnit("CUSTOM");
                              setCustomUnit(material.unit);
                            }

                            setEditModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-gray-400 hover:text-gray-700 rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center"
                          title="Edit Material"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(material)}
                          className={`relative shrink-0 w-9 h-5 rounded-full transition-colors cursor-pointer ${
                            material.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                              material.isActive ? "translate-x-0" : "-translate-x-4"
                            }`}
                          />
                        </button>

                        <button
                          onClick={() => {
                            setMaterialToDelete(material);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-red-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                          title="Delete Material"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            <h2 className="text-md text-gray-900 font-semibold mb-4">Add Material</h2>
            <div className="flex flex-col gap-4">
              {/* <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="border border-gray-300 text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div> */}

              {/* category */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Category</label>

                <select
                  value={categoryId}
                  onChange={(event) => {
                    setCategoryId(event.target.value);
                    setBrandId("");
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                >
                  <option value="">Select a category</option>

                  {formCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brand */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Brand</label>

                <select
                  value={brandId}
                  onChange={(event) => setBrandId(event.target.value)}
                  disabled={!categoryId}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">
                    {!categoryId
                      ? "Select a category first"
                      : availableBrands.length === 0
                        ? "No brands available"
                        : "Select a brand"}
                  </option>

                  {availableBrands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Material Name</label>
                <input
                  type="text"
                  placeholder="e.g. SOLAR PANEL"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-gray-300 uppercase text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                />
              </div> */}

              {/* material name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Material Name</label>

                <input
                  type="text"
                  placeholder="e.g. SPV 550W MONO"
                  value={name}
                  maxLength={255}
                  onChange={(event) => setName(event.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase text-gray-900 outline-none focus:border-[#1d6fa4]"
                />
              </div>

              {/* <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Unit</label>
                <input
                  type="text"
                  placeholder="e.g. PCS, KG, MTR"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="border border-gray-300 uppercase text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                />
              </div> */}

              {/* Unit */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Unit</label>

                <select
                  value={unit}
                  onChange={(event) => {
                    setUnit(event.target.value);

                    if (event.target.value !== "CUSTOM") {
                      setCustomUnit("");
                    }
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                >
                  <option value="">Select a unit</option>

                  {MATERIAL_UNITS.map((materialUnit) => (
                    <option key={materialUnit} value={materialUnit}>
                      {materialUnit}
                    </option>
                  ))}
                </select>
              </div>

              {unit === "CUSTOM" && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-500">Custom Unit</label>

                  <input
                    type="text"
                    value={customUnit}
                    maxLength={50}
                    onChange={(event) => setCustomUnit(event.target.value.toUpperCase())}
                    placeholder="Enter custom unit"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase text-gray-900 outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              )}

              <label className="flex items-center text-gray-900 gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setCreateModalOpen(false)}
                  className="px-3 py-1.5 border border-gray-800 text-gray-800 text-sm cursor-pointer rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateMaterial}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 bg-[#1d6fa4] text-white text-sm cursor-pointer rounded-lg disabled:opacity-60"
                >
                  {isSubmitting ? "Creating..." : "Create Material"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            <h2 className="text-md text-gray-900 font-semibold mb-4">Edit Material</h2>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setBrandId("");
                  }}
                  className="border border-gray-300 text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Brand</label>

                <select
                  value={brandId}
                  onChange={(event) => setBrandId(event.target.value)}
                  disabled={!categoryId}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4] disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">
                    {!categoryId
                      ? "Select a category first"
                      : availableBrands.length === 0
                        ? "No brands available"
                        : "Select a brand"}
                  </option>

                  {availableBrands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Material Name</label>
                <input
                  type="text"
                  placeholder="e.g. SOLAR PANEL"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-gray-300 uppercase text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                />
              </div>

              {/* <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">Unit</label>
                <input
                  type="text"
                  placeholder="e.g. PCS, KG, MTR"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="border border-gray-300 uppercase text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1d6fa4]"
                />
              </div> */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Unit</label>

                <select
                  value={unit}
                  onChange={(event) => {
                    setUnit(event.target.value);

                    if (event.target.value !== "CUSTOM") {
                      setCustomUnit("");
                    }
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                >
                  <option value="">Select a unit</option>

                  {MATERIAL_UNITS.map((materialUnit) => (
                    <option key={materialUnit} value={materialUnit}>
                      {materialUnit}
                    </option>
                  ))}
                </select>
              </div>

              {unit === "CUSTOM" && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-500">Custom Unit</label>

                  <input
                    type="text"
                    value={customUnit}
                    maxLength={50}
                    onChange={(event) => setCustomUnit(event.target.value.toUpperCase())}
                    placeholder="Enter custom unit"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase text-gray-900 outline-none focus:border-[#1d6fa4]"
                  />
                </div>
              )}

              <label className="flex items-center text-gray-900 gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="px-3 py-1.5 border border-gray-800 text-gray-800 text-sm cursor-pointer rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditMaterial}
                  // onClick={() => openEditModal(materials)}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 bg-[#1d6fa4] text-white text-sm cursor-pointer rounded-lg disabled:opacity-60"
                >
                  {isSubmitting ? "Updating..." : "Update Material"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            <h2 className="text-md font-semibold text-gray-900 mb-3">Delete Material</h2>
            <p className="text-sm text-gray-600 mb-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{materialToDelete?.name}</span>?
            </p>
            <p className="text-sm text-gray-600 mb-6">
              This action <span className="font-semibold">cannot be undone</span>
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setMaterialToDelete(null);
                }}
                className="px-3 py-1.5 border rounded-lg border-gray-800 text-gray-800 text-sm cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteMaterial}
                disabled={isSubmitting}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
