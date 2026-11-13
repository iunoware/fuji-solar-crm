/* eslint-disable @typescript-eslint/no-explicit-any */
// src\app\(client)\(crm)\inventory\(components)\MaterialCategories.tsx

"use client";

import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
import { Download, Loader2, Plus, Search, X, Edit, Trash2 } from "lucide-react";
// import { getCurrentUser } from "@/lib/current-user";
import { toast } from "sonner";

interface MaterialCategory {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function MaterialCategories() {
  // const router = useRouter();
  // const currentUser = getCurrentUser();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [categoryToDelete, setCategoryToDelete] = useState<MaterialCategory | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | null>(null);

  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isExporting, setIsExporting] = useState(false);

  const handleExportCategories = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        status: statusFilter,
      });

      const response = await fetch(
        `/api/material-categories/export?${params.toString()}`,
        {
          method: "GET",
        },
      );

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to download category data");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      const todayStr = new Date().toISOString().slice(0, 10);
      const fileName = fileNameMatch?.[1] ?? `FUJI-SOLAR-Categories-${todayStr}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("Category data downloaded successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to download category data");
    } finally {
      setIsExporting(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/material-categories?status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`,
      );
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      } else {
        toast.error("Failed to load material categories");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading material categories");
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect(() => {
  //   fetchCategories();
  // }, [statusFilter, searchQuery]);

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const res = await fetch(
          `/api/material-categories?status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`,
        );
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        } else {
          toast.error("Failed to load material categories");
        }
      } catch (err) {
        console.error(err);
        toast.error("Error loading material categories");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [statusFilter, searchQuery]);

  // Redirect if not SUPER_ADMIN
  // const hasAccess =
  //   currentUser.role === "SUPER_ADMIN" || currentUser.role === "CITY_ADMIN";

  // useEffect(() => {
  //   if (!hasAccess) {
  //     router.replace("/");
  //   }
  // }, [hasAccess, router]);

  // if (!hasAccess) return null;

  // POST
  async function handleCreateCategory() {
    try {
      setIsSubmitting(true);
      const res = await fetch("/api/material-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim().toUpperCase(), isActive }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`${name.toUpperCase()} created successfully`);
        setCreateModalOpen(false);
        fetchCategories();
      } else {
        toast.error(data.error || "Failed to create category");
      }
    } catch {
      toast.error("Network error creating category");
    } finally {
      setIsSubmitting(false);
    }
  }

  // PUT
  async function handleEditCategory() {
    if (!selectedCategory) return;
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/material-categories/${selectedCategory.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim().toUpperCase(), isActive }),
      });
      if (res.ok) {
        toast.success("Category updated successfully");
        setEditModalOpen(false);
        fetchCategories();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update category");
      }
    } catch {
      toast.error("Network error updating category");
    } finally {
      setIsSubmitting(false);
    }
  }

  // DELETE
  async function handleDeleteCategory() {
    if (!categoryToDelete) return;
    try {
      const res = await fetch(`/api/material-categories/${categoryToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.warning(`${categoryToDelete.name} deleted successfully`);
        setDeleteModalOpen(false);
        setCategoryToDelete(null);
        fetchCategories();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete category");
      }
    } catch {
      toast.error("Network error deleting category");
    }
  }

  async function handleToggleStatus(category: MaterialCategory) {
    const newStatus = !category.isActive;
    try {
      const res = await fetch(`/api/material-categories/${category.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      if (res.ok) {
        toast.success(
          `${category.name} ${newStatus ? "activated" : "deactivated"} successfully`,
        );
        setCategories((prev) =>
          prev.map((c) => (c.id === category.id ? { ...c, isActive: newStatus } : c)),
        );
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update category status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error updating category status");
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 bg-gray-50 md:pt-4 pt-15 pb-10">
      {/* <MaterialCategoriesSection /> */}
      <div className="flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden ">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0">
          <div className="flex md:flex-row flex-col md:items-center items-start justify-between gap-4">
            <div className="flex flex-col">
              <h2 className="text-[17px] font-bold text-gray-900 m-0 leading-tight">
                Material Categories
              </h2>
              <span className="text-xs text-gray-400 mt-1">
                Manage material categories used in inventory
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
                placeholder="Search by category name..."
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
              onClick={() => void handleExportCategories()}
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
                setIsActive(true);
                setCreateModalOpen(true);
              }}
              className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer shrink-0"
            >
              <Plus size={14} />
              Add Category
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {(["all", "active", "inactive"] as const).map((filter) => {
                const active = statusFilter === filter;
                const labelMap = {
                  all: "All Categories",
                  active: "Active",
                  inactive: "Inactive",
                };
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
            </div>

            <span className="text-xs text-gray-500 font-medium">
              {categories.length} categories
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-gray-400 font-semibold">
              <Loader2 className="animate-spin mr-2" size={18} /> Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="py-16 text-center bg-white flex flex-col items-center justify-center border-b border-gray-200">
              <span className="text-xs text-gray-400 font-medium mb-1">
                No categories found
              </span>
              <span className="text-[11px] text-gray-400">
                Add your first category to get started
              </span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse ">
              <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-30 text-nowrap py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Category Name
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Status
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    Created At
                  </th>
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400 text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-gray-50/80 transition-colors duration-150"
                  >
                    <td className="py-3 px-4 text-sm text-nowrap font-semibold text-gray-900">
                      {category.name}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wide leading-none ${
                          category.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-gray-400 font-semibold">
                      {new Date(category.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedCategory(category);
                            setName(category.name);
                            setIsActive(category.isActive);
                            setEditModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-gray-400 hover:text-gray-700 rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center"
                          title="Edit Category"
                        >
                          <Edit size={20} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(category)}
                          className={`relative shrink-0 w-9 h-5 rounded-full transition-colors cursor-pointer ${
                            category.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                              category.isActive ? "translate-x-0" : "-translate-x-4"
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => {
                            setCategoryToDelete(category);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-red-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                          title="Delete Category"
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
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            <h2 className="text-md text-gray-900 font-semibold mb-4">
              Add Material Category
            </h2>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Category Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-gray-300 uppercase text-gray-900 rounded-lg px-3 py-2"
              />
              <label className="flex items-center text-gray-900 gap-2">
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
                  className="px-3 py-1 border border-gray-800 text-gray-800 cursor-pointer rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCategory}
                  disabled={isSubmitting}
                  className="px-3 py-1 bg-[#1d6fa4] text-white cursor-pointer rounded-lg"
                >
                  {isSubmitting ? "Creating..." : "Create Category"}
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
            <h2 className="text-md text-gray-900 font-semibold mb-4">
              Edit Material Category
            </h2>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Category Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border uppercase border-gray-300 text-gray-900 rounded-lg px-3 py-2"
              />
              <label className="flex items-center text-gray-900 gap-2">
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
                  className="px-3 py-1 border rounded-lg border-gray-800 text-gray-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditCategory}
                  disabled={isSubmitting}
                  className="px-3 py-1 bg-[#1d6fa4] text-white rounded-lg cursor-pointer"
                >
                  {isSubmitting ? "Updating..." : "Update Category"}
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
            <h2 className="text-md font-semibold text-gray-900 mb-3">Delete Category</h2>
            <p className="text-sm text-gray-600 mb-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{categoryToDelete?.name}</span>?
            </p>
            <p className="text-sm text-gray-600 mb-6">
              This action <span className="font-semibold">cannot be reversed</span>
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setCategoryToDelete(null);
                }}
                className="px-3 py-1 border rounded-lg border-gray-800 text-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCategory}
                className="px-3 py-1 bg-red-600 text-white rounded-lg cursor-pointer"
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
