// import { Package } from "lucide-react";

// export default function Brands() {
//   return (
//     <>
//       <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-center">
//         <Package size={32} className="mb-3 text-gray-300" />
//         <h2 className="text-sm font-semibold text-gray-800">Brands section</h2>
//         <p className="mt-1 text-xs text-gray-400">
//           This section can be connected to its separate component later.
//         </p>
//       </div>
//     </>
//   );
// }

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Check, Download, Edit, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface MaterialCategory {
  id: string;
  name: string;
  isActive: boolean;
}

interface Brand {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  categories: MaterialCategory[];
}

type StatusFilter = "all" | "active" | "inactive";

// const SAMPLE_CATEGORIES: MaterialCategory[] = [
//   {
//     id: "category-1",
//     name: "SOLAR PANEL",
//     isActive: true,
//   },
//   {
//     id: "category-2",
//     name: "INVERTER",
//     isActive: true,
//   },
//   {
//     id: "category-3",
//     name: "WIRE",
//     isActive: true,
//   },
//   {
//     id: "category-4",
//     name: "MOUNTING STRUCTURE",
//     isActive: true,
//   },
// ];

// const SAMPLE_BRANDS: Brand[] = [
//   {
//     id: "brand-1",
//     name: "VIKRAM",
//     isActive: true,
//     createdAt: "2026-06-10T10:30:00.000Z",
//     updatedAt: "2026-06-10T10:30:00.000Z",
//     categories: [SAMPLE_CATEGORIES[0]],
//   },
//   {
//     id: "brand-2",
//     name: "HAVELLS",
//     isActive: true,
//     createdAt: "2026-06-11T09:15:00.000Z",
//     updatedAt: "2026-06-11T09:15:00.000Z",
//     categories: [SAMPLE_CATEGORIES[1], SAMPLE_CATEGORIES[2]],
//   },
//   {
//     id: "brand-3",
//     name: "POLYCAB",
//     isActive: false,
//     createdAt: "2026-06-12T11:45:00.000Z",
//     updatedAt: "2026-06-12T11:45:00.000Z",
//     categories: [SAMPLE_CATEGORIES[2]],
//   },
// ];

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[#1d6fa4]";

export default function Brands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<MaterialCategory[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCategoryLoading, setIsCategoryLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const handleExportBrands = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        status: statusFilter,
        categoryId: categoryFilter,
      });

      const response = await fetch(`/api/brands/export?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to download brand data");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      const todayStr = new Date().toISOString().slice(0, 10);
      const fileName = fileNameMatch?.[1] ?? `FUJI-SOLAR-Brands-${todayStr}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("Brand data downloaded successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to download brand data");
    } finally {
      setIsExporting(false);
    }
  };

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);

  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  // const filteredBrands = useMemo(() => {
  //   const normalizedSearch = searchQuery.trim().toLowerCase();

  //   return brands.filter((brand) => {
  //     const matchesSearch =
  //       !normalizedSearch ||
  //       brand.name.toLowerCase().includes(normalizedSearch) ||
  //       brand.categories.some((category) =>
  //         category.name.toLowerCase().includes(normalizedSearch),
  //       );

  //     const matchesStatus =
  //       statusFilter === "all" ||
  //       (statusFilter === "active" && brand.isActive) ||
  //       (statusFilter === "inactive" && !brand.isActive);

  //     const matchesCategory =
  //       categoryFilter === "all" ||
  //       brand.categories.some((category) => category.id === categoryFilter);

  //     return matchesSearch && matchesStatus && matchesCategory;
  //   });
  // }, [brands, searchQuery, statusFilter, categoryFilter]);

  const fetchCategories = useCallback(async () => {
    try {
      setIsCategoryLoading(true);

      const response = await fetch("/api/material-categories?status=active&search=");

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to load material categories");
        return;
      }

      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      toast.error("Network error loading material categories");
    } finally {
      setIsCategoryLoading(false);
    }
  }, []);

  const fetchBrands = useCallback(async () => {
    try {
      setIsLoading(true);

      const params = new URLSearchParams({
        status: statusFilter,
        search: searchQuery.trim(),
        categoryId: categoryFilter,
      });

      const response = await fetch(`/api/brands?${params.toString()}`);

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to load brands");
        return;
      }

      setBrands(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      toast.error("Network error loading brands");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery, categoryFilter]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  function resetForm() {
    setName("");
    setIsActive(true);
    setSelectedCategoryIds([]);
    setSelectedBrand(null);
  }

  function openCreateModal() {
    resetForm();
    setCreateModalOpen(true);
  }

  function closeCreateModal() {
    setCreateModalOpen(false);
    resetForm();
  }

  function openEditModal(brand: Brand) {
    setSelectedBrand(brand);
    setName(brand.name);
    setIsActive(brand.isActive);
    setSelectedCategoryIds(brand.categories.map((category) => category.id));
    setEditModalOpen(true);
  }

  function closeEditModal() {
    setEditModalOpen(false);
    resetForm();
  }

  function toggleCategory(categoryId: string) {
    setSelectedCategoryIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId],
    );
  }

  // async function handleCreateBrand() {
  //   const normalizedName = name.trim().toUpperCase();

  //   if (!normalizedName) {
  //     toast.error("Brand name is required");
  //     return;
  //   }

  //   if (selectedCategoryIds.length === 0) {
  //     toast.error("Select at least one category");
  //     return;
  //   }

  //   const duplicateBrand = brands.some(
  //     (brand) => brand.name.toLowerCase() === normalizedName.toLowerCase(),
  //   );

  //   if (duplicateBrand) {
  //     toast.error("Brand already exists");
  //     return;
  //   }

  //   setIsSubmitting(true);

  //   try {
  //     const selectedCategories = categories.filter((category) =>
  //       selectedCategoryIds.includes(category.id),
  //     );

  //     const newBrand: Brand = {
  //       id: `brand-${Date.now()}`,
  //       name: normalizedName,
  //       isActive,
  //       createdAt: new Date().toISOString(),
  //       updatedAt: new Date().toISOString(),
  //       categories: selectedCategories,
  //     };

  //     setBrands((previous) => [newBrand, ...previous]);

  //     toast.success(`${normalizedName} created successfully`);

  //     closeCreateModal();
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleCreateBrand() {
    const normalizedName = name.trim().toUpperCase();

    if (!normalizedName) {
      toast.error("Brand name is required");
      return;
    }

    if (selectedCategoryIds.length === 0) {
      toast.error("Select at least one category");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/brands", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          categoryIds: selectedCategoryIds,
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to create brand");
        return;
      }

      toast.success(`${data.name} created successfully`);

      closeCreateModal();
      await fetchBrands();
    } catch (error) {
      console.error(error);
      toast.error("Network error creating brand");
    } finally {
      setIsSubmitting(false);
    }
  }

  // async function handleEditBrand() {
  //   if (!selectedBrand) return;

  //   const normalizedName = name.trim().toUpperCase();

  //   if (!normalizedName) {
  //     toast.error("Brand name is required");
  //     return;
  //   }

  //   if (selectedCategoryIds.length === 0) {
  //     toast.error("Select at least one category");
  //     return;
  //   }

  //   const duplicateBrand = brands.some(
  //     (brand) =>
  //       brand.id !== selectedBrand.id &&
  //       brand.name.toLowerCase() === normalizedName.toLowerCase(),
  //   );

  //   if (duplicateBrand) {
  //     toast.error("Brand already exists");
  //     return;
  //   }

  //   setIsSubmitting(true);

  //   try {
  //     const selectedCategories = categories.filter((category) =>
  //       selectedCategoryIds.includes(category.id),
  //     );

  //     setBrands((previous) =>
  //       previous.map((brand) =>
  //         brand.id === selectedBrand.id
  //           ? {
  //               ...brand,
  //               name: normalizedName,
  //               isActive,
  //               categories: selectedCategories,
  //               updatedAt: new Date().toISOString(),
  //             }
  //           : brand,
  //       ),
  //     );

  //     toast.success("Brand updated successfully");

  //     closeEditModal();
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleEditBrand() {
    if (!selectedBrand) return;

    const normalizedName = name.trim().toUpperCase();

    if (!normalizedName) {
      toast.error("Brand name is required");
      return;
    }

    if (selectedCategoryIds.length === 0) {
      toast.error("Select at least one category");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(`/api/brands/${selectedBrand.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          categoryIds: selectedCategoryIds,
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to update brand");
        return;
      }

      toast.success("Brand updated successfully");

      closeEditModal();
      await fetchBrands();
    } catch (error) {
      console.error(error);
      toast.error("Network error updating brand");
    } finally {
      setIsSubmitting(false);
    }
  }

  // function handleToggleStatus(brand: Brand) {
  //   const newStatus = !brand.isActive;

  //   setBrands((previous) =>
  //     previous.map((item) =>
  //       item.id === brand.id
  //         ? {
  //             ...item,
  //             isActive: newStatus,
  //             updatedAt: new Date().toISOString(),
  //           }
  //         : item,
  //     ),
  //   );

  //   toast.success(
  //     `${brand.name} ${newStatus ? "activated" : "deactivated"} successfully`,
  //   );
  // }
  async function handleToggleStatus(brand: Brand) {
    const newStatus = !brand.isActive;

    try {
      const response = await fetch(`/api/brands/${brand.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to update brand status");
        return;
      }

      setBrands((previous) =>
        previous.map((item) =>
          item.id === brand.id
            ? {
                ...item,
                isActive: newStatus,
              }
            : item,
        ),
      );

      toast.success(
        `${brand.name} ${newStatus ? "activated" : "deactivated"} successfully`,
      );
    } catch (error) {
      console.error(error);
      toast.error("Network error updating brand status");
    }
  }

  // function handleDeleteBrand() {
  //   if (!brandToDelete) return;

  //   setBrands((previous) => previous.filter((brand) => brand.id !== brandToDelete.id));

  //   toast.warning(`${brandToDelete.name} deleted successfully`);

  //   setDeleteModalOpen(false);
  //   setBrandToDelete(null);
  // }
  async function handleDeleteBrand() {
    if (!brandToDelete) return;

    try {
      setIsSubmitting(true);

      const response = await fetch(`/api/brands/${brandToDelete.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to delete brand");
        return;
      }

      toast.warning(data.message);

      setDeleteModalOpen(false);
      setBrandToDelete(null);

      await fetchBrands();
    } catch (error) {
      console.error(error);
      toast.error("Network error deleting brand");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-4">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-col">
            <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
              Brands{" "}
            </h2>
            <span className="mt-1 text-xs text-gray-400">
              Manage brands and connect them to material categories
            </span>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-70">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by brand name..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-gray-400 hover:text-gray-600"
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Download / Export */}
            <button
              type="button"
              onClick={() => void handleExportBrands()}
              disabled={isExporting}
              className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-100"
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

            {/* Add Brand */}
            <button
              type="button"
              onClick={openCreateModal}
              className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-none bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
            >
              <Plus size={14} />
              Add Brand
            </button>
          </div>
        </div>
        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 border-t border-gray-50 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(["all", "active", "inactive"] as const).map((filter) => {
                const isSelected = statusFilter === filter;

                const labels = {
                  all: "All Brands",
                  active: "Active",
                  inactive: "Inactive",
                };

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`cursor-pointer whitespace-nowrap rounded-full border-none px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-gray-100 font-semibold text-gray-900"
                        : "bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                    }`}
                  >
                    {labels[filter]}
                  </button>
                );
              })}
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-[#1d6fa4]"
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* {isCategoryLoading ? (
              <div className="flex items-center justify-center py-8 text-xs font-semibold text-gray-400">
                <Loader2 size={16} className="mr-2 animate-spin" />
                Loading categories...
              </div>
            ) : categories.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-400">
                No active categories available
              </div>
            ) : (
              categories.map((category) => {
                const isSelected = selectedCategoryIds.includes(category.id);

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors last:mb-0 ${
                      isSelected
                        ? "bg-blue-50 font-semibold text-[#1d6fa4]"
                        : "bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{category.name}</span>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        isSelected
                          ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                          : "border-gray-300 bg-white text-transparent"
                      }`}
                    >
                      <Check size={13} />
                    </span>
                  </button>
                );
              })
            )} */}
          </div>

          <span className="text-xs font-medium text-gray-500">
            {brands.length} brands
          </span>
        </div>
        {/* Table */}
        <div className="mt-4 overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 font-semibold text-gray-400">
              <Loader2 className="mr-2 animate-spin" size={18} />
              Loading brands...
            </div>
          ) : brands.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-16 text-center">
              <Badge size={30} className="mb-3 text-gray-300" />

              <span className="mb-1 text-xs font-medium text-gray-400">
                No brands found
              </span>

              <span className="text-[11px] text-gray-400">
                Add your first brand to get started
              </span>
            </div>
          ) : (
            <table className="w-full min-w-225 border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-40 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Brand Name
                  </th>

                  <th className="min-w-60 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Categories
                  </th>

                  <th className="min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Status
                  </th>

                  <th className="min-w-35 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Created At
                  </th>

                  <th className="min-w-35 px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {brands.map((brand) => (
                  <tr
                    key={brand.id}
                    className="transition-colors duration-150 hover:bg-gray-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-gray-900">
                      {brand.name}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {brand.categories.map((category) => (
                          <span
                            key={category.id}
                            className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700"
                          >
                            {category.name}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${
                          brand.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {brand.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-[11px] font-semibold text-gray-400">
                      {new Date(brand.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(brand)}
                          className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white p-1.5 text-gray-400 transition-colors hover:text-gray-700"
                          title="Edit Brand"
                        >
                          <Edit size={20} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(brand)}
                          className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                            brand.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                          title={brand.isActive ? "Deactivate Brand" : "Activate Brand"}
                        >
                          <span
                            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              brand.isActive ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setBrandToDelete(brand);
                            setDeleteModalOpen(true);
                          }}
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-red-500 transition-colors hover:text-red-700"
                          title="Delete Brand"
                        >
                          <Trash2 size={18} />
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
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-gray-900">Add Brand</h2>

              <button
                type="button"
                onClick={closeCreateModal}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Brand Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter brand name"
                  maxLength={150}
                  className={`${INPUT_CLASS} uppercase`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Categories
                </label>

                <div className="max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-2">
                  {categories.map((category) => {
                    const isSelected = selectedCategoryIds.includes(category.id);

                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors last:mb-0 ${
                          isSelected
                            ? "bg-blue-50 font-semibold text-[#1d6fa4]"
                            : "bg-white text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <span>{category.name}</span>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            isSelected
                              ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                              : "border-gray-300 bg-white text-transparent"
                          }`}
                        >
                          <Check size={13} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-1.5 text-[11px] text-gray-400">
                  Select one or more categories
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-900">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
                Active
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1.5 text-xs font-semibold text-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleCreateBrand}
                  disabled={isSubmitting}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 size={14} className="animate-spin" />}

                  {isSubmitting ? "Creating..." : "Create Brand"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Edit Modal */}
      {editModalOpen && selectedBrand && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-gray-900">Edit Brand</h2>

              <button
                type="button"
                onClick={closeEditModal}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Brand Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter brand name"
                  maxLength={150}
                  className={`${INPUT_CLASS} uppercase`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Categories
                </label>

                <div className="max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-2">
                  {categories.map((category) => {
                    const isSelected = selectedCategoryIds.includes(category.id);

                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors last:mb-0 ${
                          isSelected
                            ? "bg-blue-50 font-semibold text-[#1d6fa4]"
                            : "bg-white text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <span>{category.name}</span>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            isSelected
                              ? "border-[#1d6fa4] bg-[#1d6fa4] text-white"
                              : "border-gray-300 bg-white text-transparent"
                          }`}
                        >
                          <Check size={13} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-1.5 text-[11px] text-gray-400">
                  Select one or more categories
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-900">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
                Active
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1.5 text-xs font-semibold text-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleEditBrand}
                  disabled={isSubmitting}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 size={14} className="animate-spin" />}

                  {isSubmitting ? "Updating..." : "Update Brand"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Delete Modal */}
      {deleteModalOpen && brandToDelete && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-3 text-base font-semibold text-gray-900">Delete Brand</h2>

            <p className="mb-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{brandToDelete.name}</span>?
            </p>

            <p className="mb-6 text-sm text-gray-600">
              This action <span className="font-semibold">cannot be reversed</span>.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setBrandToDelete(null);
                }}
                className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1.5 text-xs font-semibold text-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBrand}
                className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
