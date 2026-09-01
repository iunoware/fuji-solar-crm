/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Ban,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  // Info,
  Loader2,
  Pencil,
  Plus,
  RefreshCcw,
  Search,
  // UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

type UserRole =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "CITY_ADMIN"
  | "SITE_ENGINEER"
  | "SITE_ASSESSOR";
type TaskPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
type TaskStatus = "PENDING" | "COMPLETED" | "CANCELLED";
type TaskTab = "my" | "team" | "completed" | "cancelled" | "all";

interface City {
  id: string;
  name: string;
  isActive?: boolean;
}

interface User {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
  cityId: string | null;
  city?: City | null;
}

interface Customer {
  id: string;
  name: string;
  phone?: string;
  cityId?: string;
  city?: City | null;
}

interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw?: string | number;
  status?: string;
  customer?: Customer | null;
}

interface Task {
  id: string;
  cityId: string;
  city?: City | null;

  projectId: string;
  project?: Project | null;

  createdById: string;
  createdBy?: User | null;

  assignedToId: string;
  assignedTo?: User | null;

  completedById?: string | null;
  completedBy?: User | null;

  title: string;
  description?: string | null;

  priority: TaskPriority;
  status: TaskStatus;

  dueAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface OptionsResponse {
  currentUser: User;
  projects: Project[];
  users: User[];
  cities: City[];
}

interface TaskFormState {
  projectId: string;
  assignedToId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueAt: string;
}

const API = {
  tasks: "/api/tasks",
  options: "/api/tasks/options",
  taskById: (id: string) => `/api/tasks/${id}`,
  complete: (id: string) => `/api/tasks/${id}/complete`,
  cancel: (id: string) => `/api/tasks/${id}/cancel`,
};

const EMPTY_FORM: TaskFormState = {
  projectId: "",
  assignedToId: "",
  title: "",
  description: "",
  priority: "NORMAL",
  dueAt: "",
};

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all focus:border-[#1d6fa4] focus:bg-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// function getText(value: unknown, fallback = "") {
//   return typeof value === "string" ? value : fallback;
// }

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return payload as T;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDateTimeLocal(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
}

function getMinDateTime() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getPriorityClasses(priority: TaskPriority) {
  switch (priority) {
    case "LOW":
      return "border-gray-200 bg-gray-50 text-gray-600";
    case "NORMAL":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "HIGH":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "URGENT":
      return "border-red-200 bg-red-50 text-red-700";
  }
}

function getStatusClasses(status: TaskStatus) {
  switch (status) {
    case "PENDING":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "CANCELLED":
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function getDueStatus(task: Task) {
  if (task.status === "COMPLETED") {
    return {
      label: "COMPLETED",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }

  if (task.status === "CANCELLED") {
    return {
      label: "CANCELLED",
      className: "border-gray-200 bg-gray-100 text-gray-600",
    };
  }

  if (!task.dueAt) {
    return {
      label: "NO DUE DATE",
      className: "border-gray-200 bg-gray-50 text-gray-600",
    };
  }

  const dueDate = new Date(task.dueAt);
  const now = new Date();

  if (dueDate < now) {
    return {
      label: "OVERDUE",
      className: "border-red-200 bg-red-50 text-red-700",
    };
  }

  return {
    label: "ACTIVE",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  };
}

function getProjectText(task: Task) {
  const project = task.project;

  if (!project) return "—";

  return `${project.projectName}${project.projectCode ? ` · ${project.projectCode}` : ""}`;
}

function getCustomerText(task: Task) {
  const customer = task.project?.customer;

  if (!customer) return "—";

  return `${customer.name}${customer.phone ? ` · ${customer.phone}` : ""}`;
}

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-gray-700">{children}</label>
  );
}

function Modal({
  title,
  children,
  onClose,
  maxWidthClass = "max-w-lg",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
}) {
  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
      <div
        className={`scrollbar-none max-h-[92vh] w-full overflow-y-auto rounded-xl bg-white p-5 text-gray-900 shadow-xl sm:p-6 ${maxWidthClass}`}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  children,
}: {
  title: string;
  value: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 text-gray-900">
      <div>
        <p className="text-xs font-medium text-gray-400">{title}</p>
        <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
      </div>

      {children}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default function TasksPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<TaskTab>("my");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignedToFilter, setAssignedToFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormState>(EMPTY_FORM);

  const [detailsTask, setDetailsTask] = useState<Task | null>(null);

  const canAssignTask =
    currentUser?.role === "SUPER_ADMIN" ||
    currentUser?.role === "MANAGER" ||
    currentUser?.role === "CITY_ADMIN";

  const fetchTasks = useCallback(async () => {
    const payload = await apiRequest<{ tasks: Task[] }>(API.tasks);
    setTasks(payload.tasks ?? []);
  }, []);

  const fetchOptions = useCallback(async () => {
    const payload = await apiRequest<OptionsResponse>(API.options);

    setCurrentUser(payload.currentUser);
    setProjects(payload.projects ?? []);
    setUsers(payload.users ?? []);
    setCities(payload.cities ?? []);

    if (
      payload.currentUser.role === "SUPER_ADMIN" ||
      payload.currentUser.role === "MANAGER"
    ) {
      setActiveTab("all");
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);

    try {
      await Promise.all([fetchTasks(), fetchOptions()]);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [fetchOptions, fetchTasks]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!currentUser) return;

    if (
      currentUser.role === "SITE_ENGINEER" &&
      (activeTab === "team" || activeTab === "cancelled" || activeTab === "all")
    ) {
      setActiveTab("my");
    }

    if (currentUser.role === "CITY_ADMIN" && activeTab === "all") {
      setActiveTab("team");
    }
  }, [currentUser, activeTab]);

  const summary = useMemo(() => {
    return tasks.reduce(
      (result, task) => {
        if (task.status === "PENDING") result.pending += 1;
        if (task.status === "COMPLETED") result.completed += 1;
        if (task.status === "CANCELLED") result.cancelled += 1;

        if (
          task.status === "PENDING" &&
          task.dueAt &&
          new Date(task.dueAt) < new Date()
        ) {
          result.overdue += 1;
        }

        return result;
      },
      {
        pending: 0,
        completed: 0,
        cancelled: 0,
        overdue: 0,
      },
    );
  }, [tasks]);

  const tabCounts = useMemo(() => {
    return tasks.reduce(
      (result, task) => {
        const isPending = task.status === "PENDING";

        if (currentUser && task.assignedToId === currentUser.id && isPending) {
          result.my += 1;
        }

        if (currentUser && task.assignedToId !== currentUser.id && isPending) {
          result.team += 1;
        }

        if (task.status === "COMPLETED") result.completed += 1;
        if (task.status === "CANCELLED") result.cancelled += 1;
        if (isPending) result.all += 1;

        return result;
      },
      {
        my: 0,
        team: 0,
        completed: 0,
        cancelled: 0,
        all: 0,
      },
    );
  }, [tasks, currentUser]);

  const taskTabs = [
    { value: "my", label: "My Tasks", count: tabCounts.my },

    ...(currentUser?.role !== "SITE_ENGINEER"
      ? [{ value: "team", label: "Team Tasks", count: tabCounts.team }]
      : []),

    { value: "completed", label: "Completed", count: tabCounts.completed },

    ...(currentUser?.role !== "SITE_ENGINEER"
      ? [{ value: "cancelled", label: "Cancelled", count: tabCounts.cancelled }]
      : []),

    ...(currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER"
      ? [{ value: "all", label: "All Tasks", count: tabCounts.all }]
      : []),
  ] as Array<{ value: TaskTab; label: string; count: number }>;

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const projectText = getProjectText(task).toLowerCase();
      const customerText = getCustomerText(task).toLowerCase();

      const matchesTab =
        activeTab === "all"
          ? (currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER") &&
            task.status === "PENDING"
          : activeTab === "my"
            ? currentUser &&
              task.assignedToId === currentUser.id &&
              task.status === "PENDING"
            : activeTab === "team"
              ? currentUser &&
                task.assignedToId !== currentUser.id &&
                task.status === "PENDING"
              : activeTab === "completed"
                ? task.status === "COMPLETED"
                : activeTab === "cancelled"
                  ? task.status === "CANCELLED"
                  : false;

      const matchesSearch =
        !normalizedSearch ||
        task.title.toLowerCase().includes(normalizedSearch) ||
        (task.description ?? "").toLowerCase().includes(normalizedSearch) ||
        projectText.includes(normalizedSearch) ||
        customerText.includes(normalizedSearch) ||
        (task.assignedTo?.name ?? "").toLowerCase().includes(normalizedSearch) ||
        (task.createdBy?.name ?? "").toLowerCase().includes(normalizedSearch) ||
        (task.city?.name ?? "").toLowerCase().includes(normalizedSearch);

      return (
        matchesTab &&
        matchesSearch &&
        (statusFilter === "all" || task.status === statusFilter) &&
        (priorityFilter === "all" || task.priority === priorityFilter) &&
        (assignedToFilter === "all" || task.assignedToId === assignedToFilter) &&
        (cityFilter === "all" || task.cityId === cityFilter)
      );
    });
  }, [
    tasks,
    activeTab,
    currentUser,
    searchQuery,
    statusFilter,
    priorityFilter,
    assignedToFilter,
    cityFilter,
  ]);

  const selectedProject = useMemo(() => {
    return projects.find((project) => project.id === form.projectId) ?? null;
  }, [projects, form.projectId]);

  const selectedProjectCityId = selectedProject?.customer?.city?.id ?? null;

  const assignableUsers = useMemo(() => {
    return users.filter((user) => {
      if (selectedProjectCityId && user.cityId !== selectedProjectCityId) {
        return false;
      }

      if (currentUser?.role === "CITY_ADMIN") {
        return user.role === "SITE_ENGINEER" || user.role === "SITE_ASSESSOR";
      }

      if (currentUser?.role === "MANAGER") {
        return (
          user.role === "CITY_ADMIN" ||
          user.role === "SITE_ENGINEER" ||
          user.role === "SITE_ASSESSOR"
        );
      }

      if (currentUser?.role === "SUPER_ADMIN") {
        return (
          user.role === "CITY_ADMIN" ||
          user.role === "MANAGER" ||
          user.role === "SITE_ENGINEER" ||
          user.role === "SITE_ASSESSOR"
        );
      }

      return false;
    });
  }, [users, selectedProjectCityId, currentUser]);

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setAssignedToFilter("all");
    setCityFilter("all");
  }

  function openCreateModal() {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);

    setForm({
      projectId: task.projectId,
      assignedToId: task.assignedToId,
      title: task.title,
      description: task.description ?? "",
      priority: task.priority,
      dueAt: toDateTimeLocal(task.dueAt),
    });

    setFormModalOpen(true);
  }

  function closeFormModal() {
    setFormModalOpen(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
  }

  function handleProjectChange(projectId: string) {
    setForm((current) => ({
      ...current,
      projectId,
      assignedToId: "",
    }));
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await Promise.all([fetchTasks(), fetchOptions()]);
      toast.success("Tasks refreshed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSaveTask() {
    if (!form.projectId) {
      toast.error("Select project");
      return;
    }

    if (!form.assignedToId) {
      toast.error("Select assigned user");
      return;
    }

    setIsSubmitting(true);

    try {
      const body = {
        projectId: form.projectId,
        assignedToId: form.assignedToId,
        title: form.title.trim() || undefined,
        description: form.description.trim() || undefined,
        priority: form.priority,
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : undefined,
      };

      if (editingTask) {
        await apiRequest(API.taskById(editingTask.id), {
          method: "PATCH",
          body: JSON.stringify(body),
        });

        toast.success("Task updated successfully");
      } else {
        await apiRequest(API.tasks, {
          method: "POST",
          body: JSON.stringify(body),
        });

        toast.success("Task assigned successfully");
      }

      await Promise.all([fetchTasks(), fetchOptions()]);
      closeFormModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function completeTask(task: Task) {
    setIsSubmitting(true);

    try {
      await apiRequest(API.complete(task.id), {
        method: "PATCH",
      });

      await Promise.all([fetchTasks(), fetchOptions()]);
      toast.success("Task completed successfully");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function cancelTask(task: Task) {
    setIsSubmitting(true);

    try {
      await apiRequest(API.cancel(task.id), {
        method: "PATCH",
      });

      await Promise.all([fetchTasks(), fetchOptions()]);
      toast.success("Task cancelled successfully");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 text-gray-900 md:pt-4">
      {canAssignTask && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard title="Pending Tasks" value={String(summary.pending)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <ClipboardList size={20} />
            </div>
          </SummaryCard>

          <SummaryCard title="Overdue Tasks" value={String(summary.overdue)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Clock3 size={20} />
            </div>
          </SummaryCard>

          <SummaryCard title="Completed Tasks" value={String(summary.completed)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 size={20} />
            </div>
          </SummaryCard>

          <SummaryCard title="Cancelled Tasks" value={String(summary.cancelled)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
              <Ban size={20} />
            </div>
          </SummaryCard>
        </section>
      )}

      <section className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900">
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
                Tasks
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Assign project work and track assigned task completion.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={isRefreshing}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
                Refresh
              </button>

              {canAssignTask && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
                >
                  <Plus size={14} />
                  Assign Task
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto border-t border-gray-50 pt-3">
            {taskTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.value
                    ? "border-[#1d6fa4] bg-blue-50 text-[#1d6fa4]"
                    : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === tab.value
                      ? "bg-white text-[#1d6fa4]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-6">
            <div className="relative md:col-span-2">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all focus:border-[#1d6fa4] focus:bg-white"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <FilterSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[{ value: "all", label: "All Status" }, ...STATUS_OPTIONS]}
            />

            <FilterSelect
              value={priorityFilter}
              onChange={setPriorityFilter}
              options={[{ value: "all", label: "All Priority" }, ...PRIORITY_OPTIONS]}
            />

            <FilterSelect
              value={assignedToFilter}
              onChange={setAssignedToFilter}
              options={[
                { value: "all", label: "All Users" },
                ...users.map((user) => ({
                  value: user.id,
                  label: user.name,
                })),
              ]}
            />

            <div className="flex gap-2">
              <FilterSelect
                value={cityFilter}
                onChange={setCityFilter}
                options={[
                  { value: "all", label: "All Cities" },
                  ...cities.map((city) => ({
                    value: city.id,
                    label: city.name,
                  })),
                ]}
              />

              <button
                type="button"
                onClick={clearFilters}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800"
                title="Clear filters"
              >
                <RefreshCcw size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-gray-500">
              {filteredTasks.length} tasks
            </span>

            <span className="text-[11px] text-gray-400">
              Role and city scoped task access
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
              <Loader2 className="mr-2 animate-spin" size={18} />
              Loading tasks
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-t border-gray-100 bg-white py-20 text-center">
              <ClipboardList size={30} className="mb-3 text-gray-300" />
              <span className="mb-1 text-xs font-medium text-gray-500">
                No tasks found
              </span>
              <span className="text-[11px] text-gray-400">
                Assign a project task after creating eligible projects.
              </span>
            </div>
          ) : (
            <table className="w-full min-w-300 border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                <tr className="bg-gray-50/75">
                  {[
                    "Task",
                    "Project",
                    "Customer",
                    "City",
                    "Assigned To",
                    "Due Date",
                    "Due Status",
                    "Priority",
                    "Status",
                    "Created By",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-4 py-3 text-nowrap text-[11px] font-semibold uppercase tracking-wider text-gray-400 ${
                        heading === "Actions" ? "text-center" : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredTasks.map((task) => {
                  const dueStatus = getDueStatus(task);
                  const canComplete =
                    task.status === "PENDING" && task.assignedToId === currentUser?.id;
                  const canEdit = canAssignTask && task.status === "PENDING";
                  const canCancel = canAssignTask && task.status === "PENDING";

                  return (
                    <tr
                      key={task.id}
                      className="transition-colors text-nowrap duration-150 hover:bg-gray-50/80"
                    >
                      <td className="max-w-80 px-4 py-3">
                        <p className="line-clamp-1 text-sm font-semibold text-gray-900">
                          {task.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-gray-400">
                          {task.description || "—"}
                        </p>
                      </td>

                      <td className="max-w-72 px-4 py-3 text-xs font-semibold text-gray-700">
                        <p className="line-clamp-2">{getProjectText(task)}</p>
                      </td>

                      <td className="max-w-72 px-4 py-3 text-xs font-semibold text-gray-700">
                        <p className="line-clamp-2">{getCustomerText(task)}</p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-600">
                        {task.city?.name ?? "—"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-700">
                        {task.assignedTo?.name ?? "—"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-gray-500">
                        {formatDateTime(task.dueAt)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${dueStatus.className}`}
                        >
                          {dueStatus.label}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getPriorityClasses(
                            task.priority,
                          )}`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getStatusClasses(
                            task.status,
                          )}`}
                        >
                          {task.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-600">
                        {task.createdBy?.name ?? "—"}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailsTask(task)}
                            title="View Details"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100"
                          >
                            <Eye size={16} />
                            {/* <Info size={16} /> */}
                          </button>

                          {canComplete && (
                            <button
                              type="button"
                              onClick={() => void completeTask(task)}
                              disabled={isSubmitting}
                              title="Complete Task"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-emerald-600 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                          )}

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              title="Edit / Reassign Task"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-blue-600 transition-colors hover:bg-blue-50"
                            >
                              <Pencil size={16} />
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => void cancelTask(task)}
                              disabled={isSubmitting}
                              title="Cancel Task"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Ban size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {formModalOpen && (
        <Modal
          title={editingTask ? "Edit Task" : "Assign Task"}
          maxWidthClass="max-w-3xl"
          onClose={closeFormModal}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label>Project</Label>
              <select
                value={form.projectId}
                onChange={(event) => handleProjectChange(event.target.value)}
                disabled={Boolean(editingTask)}
                className={INPUT_CLASS}
              >
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.projectName}
                    {project.projectCode ? ` — ${project.projectCode}` : ""}
                    {project.customer?.name ? ` — ${project.customer.name}` : ""}
                    {project.customer?.city?.name
                      ? ` — ${project.customer.city.name}`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Assigned To</Label>
              <select
                value={form.assignedToId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    assignedToId: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              >
                <option value="">Select user</option>
                {assignableUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} — {user.role.replaceAll("_", " ")} — {user.city?.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Priority</Label>
              <select
                value={form.priority}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priority: event.target.value as TaskPriority,
                  }))
                }
                className={INPUT_CLASS}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Due Date and Time</Label>
              <input
                type="datetime-local"
                value={form.dueAt}
                min={getMinDateTime()}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    dueAt: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Task Title</Label>
              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Description / Instructions</Label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                rows={4}
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Project City
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-900">
                  {selectedProject?.customer?.city?.name ?? "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Customer
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-900">
                  {selectedProject?.customer?.name ?? "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Assigned User
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-900">
                  {users.find((user) => user.id === form.assignedToId)?.name ?? "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeFormModal}
              disabled={isSubmitting}
              className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleSaveTask()}
              disabled={isSubmitting}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {editingTask ? "Update Task" : "Assign Task"}
            </button>
          </div>
        </Modal>
      )}

      {detailsTask && (
        <Modal
          title="Task Details"
          maxWidthClass="max-w-2xl"
          onClose={() => setDetailsTask(null)}
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-900">{detailsTask.title}</p>
              <p className="mt-2 text-xs leading-6 text-gray-500">
                {detailsTask.description || "—"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["Project", getProjectText(detailsTask)],
                ["Customer", getCustomerText(detailsTask)],
                ["City", detailsTask.city?.name ?? "—"],
                ["Assigned To", detailsTask.assignedTo?.name ?? "—"],
                ["Created By", detailsTask.createdBy?.name ?? "—"],
                ["Due Date", formatDateTime(detailsTask.dueAt)],
                ["Priority", detailsTask.priority],
                ["Status", detailsTask.status],
                ["Completed By", detailsTask.completedBy?.name ?? "—"],
                ["Completed At", formatDateTime(detailsTask.completedAt)],
                ["Cancelled At", formatDateTime(detailsTask.cancelledAt)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-gray-200 bg-white p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    {label}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-gray-900">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailsTask(null)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
