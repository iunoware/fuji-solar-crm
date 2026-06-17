/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Search, X, Edit, Trash2 } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { toast } from "sonner";

interface City {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function City() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [cityToDelete, setCityToDelete] = useState<City | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const currentUser = getCurrentUser();

  // POST
  async function handleCreateCity() {
    const res = await fetch("/api/cities", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim().toUpperCase(),
        isActive,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      toast.success(`${name.toUpperCase()} created successfully`);
      setCreateModalOpen(false);
      fetchCities();
    } else {
      toast.error(data.error || "Failed to create city");
    }
  }

  // PUT
  async function handleEditCity() {
    if (!selectedCity) return;

    const res = await fetch(`/api/cities/${selectedCity.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim().toUpperCase(),
        isActive,
      }),
    });

    if (res.ok) {
      toast.success(`City updated successfully`);
      setEditModalOpen(false);
      fetchCities();
    }
  }

  // DELETE
  const handleDeleteCity = async () => {
    if (!cityToDelete) return;

    try {
      const res = await fetch(`/api/cities/${cityToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.warning(`${cityToDelete.name} deleted successfully`);
        setDeleteModalOpen(false);
        setCityToDelete(null);
        fetchCities();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete city");
      }
    } catch {
      toast.error("Network error deleting city");
    }
  };

  // Redirect if not SUPER_ADMIN
  useEffect(() => {
    if (currentUser.role !== "SUPER_ADMIN") {
      router.replace("/");
    }
  }, [currentUser.role, router]);

  const [cities, setCities] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  async function fetchCities() {
    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/cities?status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`,
      );
      if (res.ok) {
        const data = await res.json();
        setCities(data);
      } else {
        toast.error("Failed to load cities");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading cities");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (currentUser.role === "SUPER_ADMIN") {
      fetchCities();
    }
  }, [statusFilter, searchQuery, currentUser.role]);

  async function handleToggleStatus(city: City) {
    const newStatus = !city.isActive;
    try {
      const res = await fetch(`/api/cities/${city.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      if (res.ok) {
        toast.success(
          `${city.name} ${newStatus ? "activated" : "deactivated"} successfully`,
        );
        setCities((prev) =>
          prev.map((c) => (c.id === city.id ? { ...c, isActive: newStatus } : c)),
        );
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update city status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error updating city status");
    }
  }

  if (currentUser.role !== "SUPER_ADMIN") {
    return null;
  }

  return (
    // <div className="flex flex-col h-fit bg-white relative overflow-hidden md:pt-0 pt-15">
    <div className="flex flex-col gap-6 p-4 bg-gray-50 min-h-full md:pt-4 pt-15 pb-10">
      {/* HEADER SECTION */}
      {/* <div className="p-4 border-b border-gray-100 flex flex-col gap-4 shrink-0 bg-white"> */}
      <div className="flex flex-col p-4 bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex md:flex-row flex-col md:items-center items-start justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-[17px] font-bold text-gray-900 m-0 leading-tight">
              Cities
            </h2>
            <span className="text-xs text-gray-400 mt-1">
              Manage cities used throughout the CRM system
            </span>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-70 relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by city name..."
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

          {/* Action button */}
          <button
            // onClick={() => router.push("/settings/cities/create")}
            onClick={() => {
              setName("");
              setIsActive(true);
              setCreateModalOpen(true);
            }}
            className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors border-none cursor-pointer shrink-0"
          >
            <Plus size={14} />
            Add City
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {(["all", "active", "inactive"] as const).map((filter) => {
              const isActive = statusFilter === filter;
              const labelMap = {
                all: "All Cities",
                active: "Active",
                inactive: "Inactive",
              };
              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border-none cursor-pointer transition-colors whitespace-nowrap ${
                    isActive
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
            {cities.length} cities
          </span>
        </div>

        {/* TABLE SECTION */}
        <div className="flex-1 min-h-0 overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 text-gray-400 font-semibold">
              <Loader2 className="animate-spin mr-2" size={18} /> Loading cities...
            </div>
          ) : cities.length === 0 ? (
            <div className="py-20 text-center bg-white flex flex-col items-center justify-center border-b border-gray-200">
              <span className="text-xs text-gray-400 font-medium mb-1">
                No cities found
              </span>
              <span className="text-[11px] text-gray-400">
                Add your first city to get started
              </span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-30 py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                    City Name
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
                {cities.map((city) => (
                  <tr
                    key={city.id}
                    className="hover:bg-gray-50/80 transition-colors duration-150"
                  >
                    <td className="py-3 px-4 text-sm font-semibold text-gray-900 ">
                      {city.name}
                    </td>

                    <td className="py-3 px-4 ">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wide leading-none ${
                          city.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {city.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="py-3 w-fit px-4 text-[11px] text-gray-400 font-semibold">
                      {new Date(city.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* edit */}
                        <button
                          onClick={() => {
                            setSelectedCity(city);
                            setName(city.name);
                            setIsActive(city.isActive);
                            setEditModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-gray-400 hover:text-gray-700 rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center"
                          title="Edit City"
                        >
                          <Edit size={20} />
                        </button>

                        {/* <button
                        onClick={() => handleToggleStatus(city)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer bg-white flex items-center justify-center 
                          ${city.isActive ? "text-emerald-500 " : "text-red-500"}
                        `}
                        title={city.isActive ? "Deactivate" : "Activate"}
                      >
                        {city.isActive ? (
                          <ToggleRight className="" size={25} />
                        ) : (
                          <ToggleLeft size={25} />
                        )}
                      </button> */}

                        {/* toggle (active / in-active) */}
                        <button
                          onClick={() => handleToggleStatus(city)}
                          className={`relative shrink-0 w-9 h-5 rounded-full transition-colors cursor-pointer ${
                            city.isActive ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 mb-5 bg-white rounded-full transition-transform ${
                              city.isActive ? "translate-x-0" : "-translate-x-4"
                            }`}
                          />
                        </button>

                        {/* delete */}
                        <button
                          onClick={() => {
                            setCityToDelete(city);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 shrink-0 text-red-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                          title="Delete City"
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

      {createModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            {/* <div className="flex justify-end">
              <X
                className="text-gray-900 cursor-pointer"
                onClick={() => setCreateModalOpen(false)}
              />
            </div> */}
            <h2 className="text-md text-gray-900 font-semibold mb-4">Add City</h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="City Name"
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
                  onClick={handleCreateCity}
                  className="px-3 py-1 bg-[#1d6fa4] text-white cursor-pointer rounded-lg"
                >
                  Create City
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            {/* <div className="flex justify-end">
              <X
                className="text-gray-900 cursor-pointer"
                onClick={() => setEditModalOpen(false)}
              />
            </div> */}

            <h2 className="text-md text-gray-900 font-semibold mb-4">Edit City</h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="City Name"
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
                  onClick={handleEditCity}
                  disabled={isSubmitting}
                  className="px-3 py-1 bg-[#1d6fa4] text-white rounded-lg cursor-pointer"
                >
                  Update City
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-3">
            <h2 className="text-md font-semibold text-gray-900 mb-3">Delete City</h2>

            <p className="text-sm text-gray-600 mb-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{cityToDelete?.name}</span>?
            </p>

            <p className="text-sm text-gray-600 mb-6">
              This action <span className="font-semibold">cannot be reversed</span>
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setCityToDelete(null);
                }}
                className="px-3 py-1 border rounded-lg border-gray-800 text-gray-800 cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteCity}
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
