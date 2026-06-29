/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { Edit, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface ChannelPartner {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  commissionPercentage: string | number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    customers: number;
  };
}

export default function ChannelPartners() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [channelPartnerToDelete, setChannelPartnerToDelete] =
    useState<ChannelPartner | null>(null);
  const [selectedChannelPartner, setSelectedChannelPartner] =
    useState<ChannelPartner | null>(null);

  const [channelPartners, setChannelPartners] = useState<ChannelPartner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [commissionPercentage, setCommissionPercentage] = useState("");
  const [isActive, setIsActive] = useState(true);

  function resetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setCommissionPercentage("");
    setIsActive(true);
  }

  function openCreateModal() {
    resetForm();
    setCreateModalOpen(true);
  }

  function openEditModal(channelPartner: ChannelPartner) {
    setSelectedChannelPartner(channelPartner);
    setName(channelPartner.name);
    setPhone(channelPartner.phone ?? "");
    setEmail(channelPartner.email ?? "");
    setAddress(channelPartner.address ?? "");
    setCommissionPercentage(String(channelPartner.commissionPercentage ?? ""));
    setIsActive(channelPartner.isActive);
    setEditModalOpen(true);
  }

  async function fetchChannelPartners() {
    try {
      setIsLoading(true);

      const res = await fetch(
        `/api/channel-partners?status=${statusFilter}&search=${encodeURIComponent(
          searchQuery,
        )}`,
      );

      if (res.ok) {
        const data = await res.json();
        setChannelPartners(data);
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to load channel partners");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading channel partners");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchChannelPartners();
  }, [statusFilter, searchQuery]);

  async function handleCreateChannelPartner() {
    try {
      setIsSubmitting(true);

      const res = await fetch("/api/channel-partners", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          address: address.trim() || null,
          commissionPercentage,
          isActive,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(`${name.trim()} created successfully`);
        setCreateModalOpen(false);
        resetForm();
        fetchChannelPartners();
      } else {
        toast.error(data.error || "Failed to create channel partner");
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error creating channel partner");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditChannelPartner() {
    if (!selectedChannelPartner) return;

    try {
      setIsSubmitting(true);

      const res = await fetch(`/api/channel-partners/${selectedChannelPartner.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          address: address.trim() || null,
          commissionPercentage,
          isActive,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Channel partner updated successfully");
        setEditModalOpen(false);
        setSelectedChannelPartner(null);
        resetForm();
        fetchChannelPartners();
      } else {
        toast.error(data.error || "Failed to update channel partner");
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error updating channel partner");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleStatus(channelPartner: ChannelPartner) {
    const newStatus = !channelPartner.isActive;

    try {
      const res = await fetch(`/api/channel-partners/${channelPartner.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: newStatus,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(
          `${channelPartner.name} ${
            newStatus ? "activated" : "deactivated"
          } successfully`,
        );

        setChannelPartners((prev) =>
          prev.map((partner) =>
            partner.id === channelPartner.id
              ? { ...partner, isActive: newStatus }
              : partner,
          ),
        );
      } else {
        toast.error(data.error || "Failed to update channel partner status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error updating channel partner status");
    }
  }

  async function handleDeleteChannelPartner() {
    if (!channelPartnerToDelete) return;

    try {
      setIsSubmitting(true);

      const res = await fetch(`/api/channel-partners/${channelPartnerToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        toast.warning(`${channelPartnerToDelete.name} deleted successfully`);
        setDeleteModalOpen(false);
        setChannelPartnerToDelete(null);
        fetchChannelPartners();
      } else {
        toast.error(data.error || "Failed to delete channel partner");
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error deleting channel partner");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4">
      <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-col">
            <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
              Channel Partners
            </h2>
            <span className="mt-1 text-xs text-gray-400">
              Manage channel partners and commission details
            </span>
          </div>

          <div className="relative max-w-70 flex-1">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, email..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3.5 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            onClick={openCreateModal}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-none bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
          >
            <Plus size={14} />
            Add Channel Partner
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-gray-50 pt-3">
          <div className="scrollbar-none flex items-center gap-1.5 overflow-x-auto">
            {(["all", "active", "inactive"] as const).map((filter) => {
              const isSelected = statusFilter === filter;

              const labelMap = {
                all: "All Partners",
                active: "Active",
                inactive: "Inactive",
              };

              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`cursor-pointer whitespace-nowrap rounded-full border-none px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-gray-100 font-semibold text-gray-900"
                      : "bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                  }`}
                >
                  {labelMap[filter]}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-gray-500">
            {channelPartners.length} partners
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
              <Loader2 className="mr-2 animate-spin" size={18} />
              Loading channel partners...
            </div>
          ) : channelPartners.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
              <span className="mb-1 text-xs font-medium text-gray-400">
                No channel partners found
              </span>
              <span className="text-[11px] text-gray-400">
                Add your first channel partner to get started
              </span>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-44 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Partner Name
                  </th>
                  <th className="min-w-52 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Contact
                  </th>
                  <th className="min-w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Commission
                  </th>
                  <th className="min-w-28 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Customers
                  </th>
                  <th className="min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Status
                  </th>
                  <th className="min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Created At
                  </th>
                  <th className="min-w-30 px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {channelPartners.map((channelPartner) => (
                  <tr
                    key={channelPartner.id}
                    className="transition-colors duration-150 hover:bg-gray-50/80"
                  >
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      <div className="flex flex-col">
                        <span>{channelPartner.name}</span>
                        {channelPartner.address && (
                          <span className="mt-1 line-clamp-1 text-[11px] font-medium text-gray-400">
                            {channelPartner.address}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-semibold text-gray-700">
                          {channelPartner.phone || "No phone"}
                        </span>
                        <span className="text-[11px] font-medium text-gray-400">
                          {channelPartner.email || "No email"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs font-bold text-gray-800">
                      {Number(channelPartner.commissionPercentage).toFixed(2)}%
                    </td>

                    <td className="px-4 py-3 text-xs font-semibold text-gray-500">
                      {channelPartner._count?.customers ?? 0}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${
                          channelPartner.isActive
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {channelPartner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="w-fit px-4 py-3 text-[11px] font-semibold text-gray-400">
                      {new Date(channelPartner.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(channelPartner)}
                          className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white p-1.5 text-gray-400 transition-colors hover:text-gray-700"
                          title="Edit Channel Partner"
                        >
                          <Edit size={20} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(channelPartner)}
                          className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                            channelPartner.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                          title={channelPartner.isActive ? "Deactivate" : "Activate"}
                        >
                          <span
                            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              channelPartner.isActive ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </button>

                        <button
                          onClick={() => {
                            setChannelPartnerToDelete(channelPartner);
                            setDeleteModalOpen(true);
                          }}
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-red-500 transition-colors hover:text-red-700"
                          title="Delete Channel Partner"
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
          <div className="m-3 w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-md font-semibold text-gray-900">
              Add Channel Partner
            </h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Partner Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Commission Percentage"
                value={commissionPercentage}
                onChange={(e) => setCommissionPercentage(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <textarea
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="resize-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <label className="flex items-center gap-2 text-gray-900">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setCreateModalOpen(false);
                    resetForm();
                  }}
                  className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1 text-gray-800"
                >
                  Cancel
                </button>

                <button
                  onClick={handleCreateChannelPartner}
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-lg bg-[#1d6fa4] px-3 py-1 text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Creating..." : "Create Partner"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="m-3 w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-md font-semibold text-gray-900">
              Edit Channel Partner
            </h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Partner Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Commission Percentage"
                value={commissionPercentage}
                onChange={(e) => setCommissionPercentage(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <textarea
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="resize-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />

              <label className="flex items-center gap-2 text-gray-900">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setEditModalOpen(false);
                    setSelectedChannelPartner(null);
                    resetForm();
                  }}
                  className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1 text-gray-800"
                >
                  Cancel
                </button>

                <button
                  onClick={handleEditChannelPartner}
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-lg bg-[#1d6fa4] px-3 py-1 text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Updating..." : "Update Partner"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="m-3 w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-3 text-md font-semibold text-gray-900">
              Delete Channel Partner
            </h2>

            <p className="mb-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{channelPartnerToDelete?.name}</span>?
            </p>

            <p className="mb-6 text-sm text-gray-600">
              This action <span className="font-semibold">cannot be reversed</span>. If
              this partner is linked with customers, delete will be blocked.
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setChannelPartnerToDelete(null);
                }}
                className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1 text-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteChannelPartner}
                disabled={isSubmitting}
                className="cursor-pointer rounded-lg bg-red-600 px-3 py-1 text-white disabled:cursor-not-allowed disabled:opacity-60"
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
