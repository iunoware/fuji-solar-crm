/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import axios from "axios";
import { Edit, Eye, EyeOff, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type UserRole =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "CITY_ADMIN"
  | "SITE_ENGINEER"
  | "SITE_ASSESSOR";

interface City {
  id: string;
  name: string;
  isActive: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  cityId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  city: {
    id: string;
    name: string;
  } | null;
}

const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  CITY_ADMIN: "City Admin",
  SITE_ENGINEER: "Site Engineer",
  SITE_ASSESSOR: "Site Assessor",
};

function getAxiosErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }

  return fallback;
}

function getPasswordError(password: string) {
  if (password.length < 8) {
    return "Password must contain at least 8 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter";
  }

  if (!/\d/.test(password)) {
    return "Password must contain at least one number";
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=]/.test(password)) {
    return "Password must contain at least one special character";
  }

  return null;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("CITY_ADMIN");
  const [cityId, setCityId] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [citySearch, setCitySearch] = useState("");
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isCreatingCity, setIsCreatingCity] = useState(false);

  async function handleCreateCity() {
    if (!citySearch.trim()) return;

    setIsCreatingCity(true);
    try {
      const res = await axios.post<City>("/api/cities", {
        name: citySearch.trim().toUpperCase(),
      });

      setCities((prev) =>
        [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setCityId(res.data.id);
      setCitySearch(res.data.name);
      setIsCityDropdownOpen(false);
      toast.success(`City "${res.data.name}" created`);
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to create city"));
    } finally {
      setIsCreatingCity(false);
    }
  }

  function resetForm() {
    setName("");
    setEmail("");
    setPhone("");
    setRole("CITY_ADMIN");
    setCityId("");
    setCitySearch("");
    setIsCityDropdownOpen(false);
    setPassword("");
    setIsActive(true);
    setShowPassword(false);
    setSelectedUser(null);
  }

  async function fetchUsers() {
    try {
      setIsLoading(true);

      const res = await axios.get<User[]>("/api/users", {
        params: {
          search: searchQuery,
          status: statusFilter,
          role: roleFilter,
        },
      });

      setUsers(res.data);
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to load users"));
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchCities() {
    try {
      const res = await axios.get<City[]>("/api/cities", {
        params: {
          status: "active",
        },
      });

      setCities(res.data);
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to load cities"));
    }
  }

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [searchQuery, statusFilter, roleFilter]);

  // async function handleCreateUser() {
  //   try {
  //     setIsSubmitting(true);

  //     await axios.post("/api/users", {
  //       name: name.trim(),
  //       email: email.trim(),
  //       phone: phone.trim(),
  //       role,
  //       cityId,
  //       password,
  //       isActive,
  //     });

  //     toast.success("User created successfully");
  //     setCreateModalOpen(false);
  //     resetForm();
  //     fetchUsers();
  //   } catch (error) {
  //     toast.error(getAxiosErrorMessage(error, "Failed to create user"));
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleCreateUser() {
    const passwordError = getPasswordError(password);

    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    try {
      setIsSubmitting(true);

      await axios.post("/api/users", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        cityId,
        password,
        isActive,
      });

      toast.success("User created successfully");
      setCreateModalOpen(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to create user"));
    } finally {
      setIsSubmitting(false);
    }
  }

  // async function handleEditUser() {
  //   if (!selectedUser) return;

  //   try {
  //     setIsSubmitting(true);

  //     await axios.patch(`/api/users/${selectedUser.id}`, {
  //       name: name.trim(),
  //       email: email.trim(),
  //       phone: phone.trim(),
  //       role,
  //       cityId,
  //       password,
  //       isActive,
  //     });

  //     toast.success("User updated successfully");
  //     setEditModalOpen(false);
  //     resetForm();
  //     fetchUsers();
  //   } catch (error) {
  //     toast.error(getAxiosErrorMessage(error, "Failed to update user"));
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }
  async function handleEditUser() {
    if (!selectedUser) return;

    if (password) {
      const passwordError = getPasswordError(password);

      if (passwordError) {
        toast.error(passwordError);
        return;
      }
    }

    try {
      setIsSubmitting(true);

      await axios.patch(`/api/users/${selectedUser.id}`, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        cityId,
        password,
        isActive,
      });

      toast.success("User updated successfully");
      setEditModalOpen(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to update user"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleStatus(user: User) {
    try {
      const newStatus = !user.isActive;

      await axios.patch(`/api/users/${user.id}`, {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        cityId: user.cityId,
        password: "",
        isActive: newStatus,
      });

      toast.success(
        `${user.name} ${newStatus ? "activated" : "deactivated"} successfully`,
      );

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, isActive: newStatus } : item,
        ),
      );
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to update user status"));
    }
  }

  async function handleDeleteUser() {
    if (!userToDelete) return;

    try {
      setIsSubmitting(true);

      await axios.delete(`/api/users/${userToDelete.id}`);

      toast.warning(`${userToDelete.name} deleted successfully`);
      setDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to delete user"));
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
              Users
            </h2>
            <span className="mt-1 text-xs text-gray-400">
              Manage City Admins, Site Engineers, and Site Assessors
            </span>
          </div>

          <div className="relative max-w-80 flex-1">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or phone..."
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
            onClick={() => {
              resetForm();
              setCreateModalOpen(true);
            }}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-none bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
          >
            <Plus size={14} />
            Add User
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-gray-50 pt-3 md:flex-row md:items-center md:justify-between">
          <div className="scrollbar-none flex items-center gap-1.5 overflow-x-auto">
            {(["all", "active", "inactive"] as const).map((filter) => {
              const active = statusFilter === filter;

              const labelMap = {
                all: "All Users",
                active: "Active",
                inactive: "Inactive",
              };

              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-gray-100 font-semibold text-gray-900"
                      : "bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                  }`}
                >
                  {labelMap[filter]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1d6fa4] focus:bg-white"
            >
              <option value="all">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="CITY_ADMIN">City Admin</option>
              <option value="SITE_ENGINEER">Site Engineer</option>
              <option value="SITE_ASSESSOR">Site Assessor</option>
            </select>

            <span className="whitespace-nowrap text-xs font-medium text-gray-500">
              {users.length} users
            </span>
          </div>
        </div>

        <div className="mt-4 min-h-0 flex-1 overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
              <Loader2 className="mr-2 animate-spin" size={18} />
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
              <span className="mb-1 text-xs font-medium text-gray-400">
                No users found
              </span>
              <span className="text-[11px] text-gray-400">
                Add your first user to get started
              </span>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                  <th className="min-w-40 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    User
                  </th>
                  <th className="min-w-52 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Email
                  </th>
                  <th className="min-w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Phone
                  </th>
                  <th className="min-w-36 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Role
                  </th>
                  <th className="min-w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    City
                  </th>
                  <th className="min-w-28 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Status
                  </th>
                  <th className="min-w-32 px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors duration-150 hover:bg-gray-50/80"
                  >
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {user.name}
                    </td>

                    <td className="px-4 py-3 text-xs font-medium text-gray-600">
                      {user.email}
                    </td>

                    <td className="px-4 py-3 text-xs font-medium text-gray-600">
                      {user.phone || "-"}
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-700">
                        {roleLabels[user.role]}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-xs font-medium text-gray-600">
                      {user.city?.name || "-"}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${
                          user.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      {user.role !== "SUPER_ADMIN" ? (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setName(user.name);
                              setEmail(user.email);
                              setPhone(user.phone || "");
                              setRole(user.role);
                              setCityId(user.cityId || "");
                              setCitySearch(user.city?.name || "");
                              setPassword("");
                              setIsActive(user.isActive);
                              setShowPassword(false);
                              setEditModalOpen(true);
                            }}
                            className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white p-1.5 text-gray-400 transition-colors hover:text-gray-700"
                            title="Edit User"
                          >
                            <Edit size={20} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(user)}
                            className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                              user.isActive ? "bg-green-500" : "bg-red-500"
                            }`}
                            title={user.isActive ? "Deactivate" : "Activate"}
                          >
                            <span
                              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                                user.isActive ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </button>

                          <button
                            onClick={() => {
                              setUserToDelete(user);
                              setDeleteModalOpen(true);
                            }}
                            className="shrink-0 cursor-pointer rounded-lg p-1.5 text-red-500 transition-colors hover:text-red-700"
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {createModalOpen && (
        <UserModal
          title="Add User"
          submitLabel="Create User"
          name={name}
          setName={setName}
          email={email}
          setEmail={setEmail}
          phone={phone}
          setPhone={setPhone}
          role={role}
          setRole={setRole}
          cityId={cityId}
          setCityId={setCityId}
          password={password}
          setPassword={setPassword}
          isActive={isActive}
          setIsActive={setIsActive}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          cities={cities}
          citySearch={citySearch}
          setCitySearch={setCitySearch}
          isCityDropdownOpen={isCityDropdownOpen}
          setIsCityDropdownOpen={setIsCityDropdownOpen}
          isCreatingCity={isCreatingCity}
          handleCreateCity={handleCreateCity}
          isSubmitting={isSubmitting}
          onClose={() => {
            setCreateModalOpen(false);
            resetForm();
          }}
          onSubmit={handleCreateUser}
          passwordRequired
        />
      )}

      {editModalOpen && (
        <UserModal
          title="Edit User"
          submitLabel="Update User"
          name={name}
          setName={setName}
          email={email}
          setEmail={setEmail}
          phone={phone}
          setPhone={setPhone}
          role={role}
          setRole={setRole}
          cityId={cityId}
          setCityId={setCityId}
          password={password}
          setPassword={setPassword}
          isActive={isActive}
          setIsActive={setIsActive}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          cities={cities}
          citySearch={citySearch}
          setCitySearch={setCitySearch}
          isCityDropdownOpen={isCityDropdownOpen}
          setIsCityDropdownOpen={setIsCityDropdownOpen}
          isCreatingCity={isCreatingCity}
          handleCreateCity={handleCreateCity}
          isSubmitting={isSubmitting}
          onClose={() => {
            setEditModalOpen(false);
            resetForm();
          }}
          onSubmit={handleEditUser}
          passwordRequired={false}
        />
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="m-3 w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-3 text-md font-semibold text-gray-900">Delete User</h2>

            <p className="mb-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{userToDelete?.name}</span>?
            </p>

            <p className="mb-6 text-sm text-gray-600">
              This will deactivate the user and hide them from active records.
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setUserToDelete(null);
                }}
                className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1 text-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteUser}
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

interface UserModalProps {
  title: string;
  submitLabel: string;
  name: string;
  setName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  role: UserRole;
  setRole: (value: UserRole) => void;
  cityId: string;
  setCityId: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  isActive: boolean;
  setIsActive: (value: boolean) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
  cities: City[];
  isSubmitting: boolean;
  citySearch: string;
  setCitySearch: (value: string) => void;
  isCityDropdownOpen: boolean;
  setIsCityDropdownOpen: (value: boolean) => void;
  isCreatingCity: boolean;
  handleCreateCity: () => void;
  onClose: () => void;
  onSubmit: () => void;
  passwordRequired: boolean;
}

function UserModal({
  title,
  submitLabel,
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  role,
  setRole,
  cityId,
  setCityId,
  password,
  setPassword,
  isActive,
  setIsActive,
  showPassword,
  setShowPassword,
  cities,
  isSubmitting,
  citySearch,
  setCitySearch,
  isCityDropdownOpen,
  setIsCityDropdownOpen,
  isCreatingCity,
  handleCreateCity,
  onClose,
  onSubmit,
  passwordRequired,
}: UserModalProps) {
  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-xs">
      <div className="m-3 w-full max-w-xl rounded-xl bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-md font-semibold text-gray-900">{title}</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">Name</label>
            <input
              type="text"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">Email</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">Phone</label>
            <input
              type="text"
              placeholder="Enter phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
            >
              <option value="CITY_ADMIN">City Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="SITE_ENGINEER">Site Engineer</option>
              <option value="SITE_ASSESSOR">Site Assessor</option>
            </select>
          </div>

          {/* <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">City</label>
            <select
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
            >
              <option value="">Select city</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div> */}

          <div className="flex flex-col gap-1 relative">
            <label className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
              City *
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                className="w-full text-left px-3 py-2.5 rounded-lg border border-gray-200 bg-white outline-none text-xs text-gray-800 flex items-center justify-between cursor-pointer focus:border-[#1d6fa4]"
              >
                {/* <span className={newCityId ? "" : "text-gray-400"}>
                  {newCityId
                    ? cities.find((c) => c.id === newCityId)?.name */}
                <span className={cityId ? "" : "text-gray-400"}>
                  {cityId
                    ? cities.find((c) => c.id === cityId)?.name
                    : "Select or create city"}
                </span>
                <span className="text-gray-400">▼</span>
              </button>

              {isCityDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 flex flex-col gap-2 max-h-52 overflow-y-auto">
                  <input
                    type="text"
                    required
                    placeholder="Search or type a new city..."
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    className="w-full px-2 uppercase py-1.5 border border-gray-200 bg-white rounded-md text-xs outline-none focus:border-[#1d6fa4] text-gray-800 placeholder-gray-400"
                  />
                  <div className="flex flex-col max-h-40 overflow-y-auto divide-y divide-gray-50">
                    {cities
                      .filter((c) =>
                        c.name.toLowerCase().includes(citySearch.toLowerCase()),
                      )
                      .map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            // setNewCityId(c.id);
                            setCityId(c.id);
                            setCitySearch(c.name);
                            setIsCityDropdownOpen(false);
                          }}
                          className="text-left px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer border-none bg-transparent"
                        >
                          {c.name}
                        </button>
                      ))}

                    {citySearch.trim() &&
                      !cities.some(
                        (c) => c.name.toLowerCase() === citySearch.trim().toLowerCase(),
                      ) && (
                        <button
                          type="button"
                          onClick={handleCreateCity}
                          disabled={isCreatingCity}
                          className="text-left px-2.5 py-2 text-xs text-[#1d6fa4] font-semibold hover:bg-blue-50 cursor-pointer border-none bg-transparent disabled:opacity-50"
                        >
                          {isCreatingCity
                            ? "Creating..."
                            : `+ Add City "${citySearch.trim().toUpperCase()}"`}
                        </button>
                      )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Password {passwordRequired ? "" : "(optional)"}
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={
                  passwordRequired ? "Enter password" : "Leave empty to keep old password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-[11px] leading-4 text-gray-500">
              Password must contain at least 8 characters, including an uppercase letter,
              lowercase letter, number, and special character.
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-900">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Active user
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-gray-800 px-3 py-1.5 text-sm text-gray-800"
          >
            Cancel
          </button>

          <button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
