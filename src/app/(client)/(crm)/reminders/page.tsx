/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Ban,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Eye,
  CircleAlert,
  ClipboardList,
  Clock3,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  UserCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

type UserRole = "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER";

type ReminderType =
  | "CALL_BACK"
  | "LEAD_FOLLOW_UP"
  | "SITE_VISIT"
  | "QUOTATION_FOLLOW_UP"
  | "PAYMENT_FOLLOW_UP"
  | "DOCUMENT_COLLECTION"
  | "INSTALLATION_TASK"
  | "MATERIAL_TASK"
  | "SERVICE_FOLLOW_UP"
  | "GENERAL";

type ReminderPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
type ReminderStatus = "PENDING" | "COMPLETED" | "CANCELLED";

type ReminderTab = "my" | "team" | "overdue" | "completed" | "cancelled" | "all";

type ReminderActionType = "SNOOZE" | "CANCEL";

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
  city?: City | null;
}

interface Customer {
  id: string;
  name: string;
  phone?: string;
  currentStage?: string;
  city?: City | null;
}

interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  status?: string;
  customer?: Customer | null;
}

interface Reminder {
  id: string;

  cityId?: string | null;
  city?: City | null;

  customerId?: string | null;
  customer?: Customer | null;

  projectId?: string | null;
  project?: Project | null;

  createdById: string;
  createdBy?: User | null;

  assignedToId: string;
  assignedTo?: User | null;

  completedBy?: User | null;

  type: ReminderType;
  priority: ReminderPriority;
  status: ReminderStatus;

  title: string;
  description?: string | null;

  dueAt: string;

  completedAt?: string | null;
  cancelledAt?: string | null;

  createdAt?: string;
  updatedAt?: string;
}

interface ReminderActivity {
  id: string;
  action: string;
  actionType: string | null;
  actionNote: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email?: string;
    role: UserRole;
  } | null;
}

type CurrentUserResponse = unknown;

interface ReminderFormState {
  title: string;
  description: string;
  type: ReminderType;
  priority: ReminderPriority;
  dueAt: string;
  assignedToId: string;
  cityId: string;
  customerId: string;
  projectId: string;
}

// const API = {
//   me: "/api/auth/me",
//   reminders: "/api/reminders",
//   reminderById: (id: string) => `/api/reminders/${id}`,
//   users: "/api/users",
//   customers: "/api/customers",
//   projects: "/api/projects",
//   cities: "/api/cities",
// };

const API = {
  me: "/api/auth/me",
  reminders: "/api/reminders",
  reminderById: (id: string) => `/api/reminders/${id}`,
  activityById: (id: string) => `/api/reminders/${id}/activity`,
  options: "/api/reminders/options",
};

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

const REMINDER_TYPE_OPTIONS: Array<{ value: ReminderType; label: string }> = [
  { value: "CALL_BACK", label: "Call Back" },
  { value: "LEAD_FOLLOW_UP", label: "Lead Follow-up" },
  { value: "SITE_VISIT", label: "Site Visit" },
  { value: "QUOTATION_FOLLOW_UP", label: "Quotation Follow-up" },
  { value: "PAYMENT_FOLLOW_UP", label: "Payment Follow-up" },
  { value: "DOCUMENT_COLLECTION", label: "Document Collection" },
  { value: "INSTALLATION_TASK", label: "Installation Task" },
  { value: "MATERIAL_TASK", label: "Material Task" },
  { value: "SERVICE_FOLLOW_UP", label: "Service Follow-up" },
  { value: "GENERAL", label: "General" },
];

const PRIORITY_OPTIONS: Array<{ value: ReminderPriority; label: string }> = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const STATUS_OPTIONS: Array<{ value: ReminderStatus; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const EMPTY_FORM: ReminderFormState = {
  title: "",
  description: "",
  type: "GENERAL",
  priority: "NORMAL",
  dueAt: "",
  assignedToId: "",
  cityId: "",
  customerId: "",
  projectId: "",
};

function normalizeCurrentUserPayload(payload: unknown): User | null {
  if (!payload) return null;

  if (isRecord(payload) && "user" in payload) {
    return payload.user ? normalizeUser(payload.user) : null;
  }

  return normalizeUser(payload);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getText(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function extractArray<T>(payload: unknown, possibleKeys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (!isRecord(payload)) return [];

  for (const key of possibleKeys) {
    const value = payload[key];
    if (Array.isArray(value)) return value as T[];
  }

  return [];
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
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : isRecord(payload) && typeof payload.message === "string"
          ? payload.message
          : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return payload as T;
}

function normalizeCity(raw: unknown): City {
  const city = isRecord(raw) ? raw : {};

  return {
    id: getText(city.id),
    name: getText(city.name),
    isActive: city.isActive !== false,
  };
}

function normalizeUser(raw: unknown): User {
  const user = isRecord(raw) ? raw : {};
  const city = isRecord(user.city) ? normalizeCity(user.city) : null;

  return {
    id: getText(user.id),
    name: getText(user.name, "Unknown user"),
    email: getText(user.email) || undefined,
    role: getText(user.role, "SITE_ENGINEER") as UserRole,
    city,
  };
}

function normalizeCustomer(raw: unknown): Customer {
  const customer = isRecord(raw) ? raw : {};
  const city = isRecord(customer.city) ? normalizeCity(customer.city) : null;

  return {
    id: getText(customer.id),
    name: getText(customer.name),
    phone: getText(customer.phone) || undefined,
    currentStage: getText(customer.currentStage) || undefined,
    city,
  };
}

function normalizeProject(raw: unknown): Project {
  const project = isRecord(raw) ? raw : {};
  const customer = isRecord(project.customer)
    ? normalizeCustomer(project.customer)
    : null;

  return {
    id: getText(project.id),
    projectCode: getText(project.projectCode),
    projectName: getText(project.projectName),
    status: getText(project.status) || undefined,
    customer,
  };
}

function isReminderType(value: string): value is ReminderType {
  return REMINDER_TYPE_OPTIONS.some((option) => option.value === value);
}

function isReminderPriority(value: string): value is ReminderPriority {
  return PRIORITY_OPTIONS.some((option) => option.value === value);
}

function isReminderStatus(value: string): value is ReminderStatus {
  return STATUS_OPTIONS.some((option) => option.value === value);
}

function normalizeReminder(raw: unknown): Reminder {
  const reminder = isRecord(raw) ? raw : {};

  const customer = isRecord(reminder.customer)
    ? normalizeCustomer(reminder.customer)
    : null;

  const project = isRecord(reminder.project) ? normalizeProject(reminder.project) : null;

  const city = isRecord(reminder.city)
    ? normalizeCity(reminder.city)
    : (customer?.city ?? project?.customer?.city ?? null);

  const createdBy = isRecord(reminder.createdBy)
    ? normalizeUser(reminder.createdBy)
    : null;

  const assignedTo = isRecord(reminder.assignedTo)
    ? normalizeUser(reminder.assignedTo)
    : null;

  const completedBy = isRecord(reminder.completedBy)
    ? normalizeUser(reminder.completedBy)
    : null;

  const rawType = getText(reminder.type);
  const rawPriority = getText(reminder.priority);
  const rawStatus = getText(reminder.status);

  let status: ReminderStatus = "PENDING";

  if (isReminderStatus(rawStatus)) {
    status = rawStatus;
  } else if (reminder.isCompleted === true) {
    status = "COMPLETED";
  }

  return {
    id: getText(reminder.id),

    cityId: getText(reminder.cityId, city?.id ?? "") || null,
    city,

    customerId: getText(reminder.customerId, customer?.id ?? "") || null,
    customer,

    projectId: getText(reminder.projectId, project?.id ?? "") || null,
    project,

    createdById: getText(reminder.createdById, createdBy?.id ?? ""),
    createdBy,

    assignedToId: getText(reminder.assignedToId, assignedTo?.id ?? ""),
    assignedTo,

    completedBy,

    type: isReminderType(rawType) ? rawType : "GENERAL",
    priority: isReminderPriority(rawPriority) ? rawPriority : "NORMAL",
    status,

    title: getText(reminder.title),
    description: typeof reminder.description === "string" ? reminder.description : null,

    dueAt: getText(reminder.dueAt, getText(reminder.reminderDate)),

    completedAt: getText(reminder.completedAt) || null,
    cancelledAt: getText(reminder.cancelledAt) || null,

    createdAt: getText(reminder.createdAt) || undefined,
    updatedAt: getText(reminder.updatedAt) || undefined,
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

function formatDateTime(value: string) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDateTimeLocal(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
}

function getTypeLabel(type: ReminderType) {
  return REMINDER_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

function getPriorityBadgeClasses(priority: ReminderPriority) {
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

function getStatusBadgeClasses(status: ReminderStatus) {
  switch (status) {
    case "PENDING":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "CANCELLED":
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function getTypeBadgeClasses(type: ReminderType) {
  switch (type) {
    case "CALL_BACK":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "LEAD_FOLLOW_UP":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "SITE_VISIT":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "QUOTATION_FOLLOW_UP":
      return "border-indigo-200 bg-indigo-50 text-indigo-700";
    case "PAYMENT_FOLLOW_UP":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "DOCUMENT_COLLECTION":
      return "border-orange-200 bg-orange-50 text-orange-700";
    case "INSTALLATION_TASK":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "MATERIAL_TASK":
      return "border-pink-200 bg-pink-50 text-pink-700";
    case "SERVICE_FOLLOW_UP":
      return "border-teal-200 bg-teal-50 text-teal-700";
    case "GENERAL":
      return "border-gray-200 bg-gray-50 text-gray-600";
  }
}

function getDueBadge(reminder: Reminder) {
  if (reminder.status === "COMPLETED") {
    return {
      label: "COMPLETED",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }

  if (reminder.status === "CANCELLED") {
    return {
      label: "CANCELLED",
      className: "border-gray-200 bg-gray-100 text-gray-600",
    };
  }

  const dueDate = new Date(reminder.dueAt);
  const now = new Date();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  if (dueDate < now) {
    return {
      label: "OVERDUE",
      className: "border-red-200 bg-red-50 text-red-700",
    };
  }

  if (dueDate >= startOfToday && dueDate <= endOfToday) {
    return {
      label: "TODAY",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  return {
    label: "UPCOMING",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  };
}

function getRelatedText(reminder: Reminder) {
  if (reminder.project) {
    return `${reminder.project.projectName || "Project"}${
      reminder.project.projectCode ? ` · ${reminder.project.projectCode}` : ""
    }`;
  }

  if (reminder.customer) {
    return `${reminder.customer.name}${
      reminder.customer.phone ? ` · ${reminder.customer.phone}` : ""
    }`;
  }

  return "Internal reminder";
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
      <div>
        <p className="text-xs font-medium text-gray-400">{title}</p>
        <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
      </div>
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
      >
        <Icon size={20} />
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-8.5 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition-colors focus:border-[#1d6fa4] focus:bg-white ${className}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Modal({
  title,
  children,
  onClose,
  maxWidthClass = "max-w-md",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
}) {
  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs">
      <div
        className={`scrollbar-none max-h-[92vh] w-full overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6 ${maxWidthClass}`}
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

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-gray-700">{children}</label>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export default function RemindersPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [cities, setCities] = useState<City[]>([]);

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<ReminderTab>("my");

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assignedToFilter, setAssignedToFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [form, setForm] = useState<ReminderFormState>(EMPTY_FORM);

  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionReminder, setActionReminder] = useState<Reminder | null>(null);
  const [actionType, setActionType] = useState<ReminderActionType | null>(null);
  // const [actionNote, setActionNote] = useState("");

  const [detailsReminder, setDetailsReminder] = useState<Reminder | null>(null);
  const [detailsActivities, setDetailsActivities] = useState<ReminderActivity[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  function getMinDateTime() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  const fetchReminders = useCallback(async () => {
    try {
      const payload = await apiRequest<unknown>(API.reminders);

      const records = extractArray<unknown>(payload, ["reminders", "items", "data"])
        .map(normalizeReminder)
        .filter((reminder) => reminder.id && reminder.title && reminder.dueAt);

      setReminders(records);
    } catch (error) {
      setReminders([]);
      toast.error(getErrorMessage(error));
      console.error("Failed to fetch reminders:", error);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);

    try {
      const [meResult, remindersResult, optionsResult] = await Promise.allSettled([
        apiRequest<CurrentUserResponse>(API.me),
        apiRequest<unknown>(API.reminders),
        apiRequest<unknown>(API.options),
      ]);

      if (meResult.status === "fulfilled") {
        const user = normalizeCurrentUserPayload(meResult.value);

        setCurrentUser(user);

        if (user?.role === "SUPER_ADMIN" || user?.role === "MANAGER") {
          setActiveTab("all");
        }
      } else {
        console.error("Failed to fetch current user:", meResult.reason);
      }

      if (remindersResult.status === "fulfilled") {
        const reminderRecords = extractArray<unknown>(remindersResult.value, [
          "reminders",
          "items",
          "data",
        ])
          .map(normalizeReminder)
          .filter((reminder) => reminder.id && reminder.title && reminder.dueAt);

        setReminders(reminderRecords);
      } else {
        setReminders([]);
        toast.error("Failed to fetch reminders");
        console.error("Failed to fetch reminders:", remindersResult.reason);
      }

      if (optionsResult.status === "fulfilled") {
        const userRecords = extractArray<unknown>(optionsResult.value, ["users"])
          .map(normalizeUser)
          .filter((user) => user.id);

        const cityRecords = extractArray<unknown>(optionsResult.value, ["cities"])
          .map(normalizeCity)
          .filter((city) => city.id && city.isActive !== false);

        const customerRecords = extractArray<unknown>(optionsResult.value, ["customers"])
          .map(normalizeCustomer)
          .filter((customer) => customer.id);

        const projectRecords = extractArray<unknown>(optionsResult.value, ["projects"])
          .map(normalizeProject)
          .filter((project) => project.id);

        setUsers(userRecords);
        setCities(cityRecords);
        setCustomers(customerRecords);
        setProjects(projectRecords);
      } else {
        setUsers([]);
        setCities([]);
        setCustomers([]);
        setProjects([]);
        toast.error("Failed to fetch reminder options");
        console.error("Failed to fetch reminder options:", optionsResult.reason);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (
      currentUser?.role !== "SUPER_ADMIN" &&
      currentUser?.role !== "MANAGER" &&
      activeTab === "all"
    ) {
      setActiveTab("my");
    }

    if (
      currentUser?.role === "SITE_ENGINEER" &&
      (activeTab === "team" || activeTab === "cancelled" || activeTab === "all")
    ) {
      setActiveTab("my");
    }
  }, [currentUser, activeTab]);

  // const cities = useMemo(() => {
  //   const cityMap = new Map<string, City>();

  //   reminders.forEach((reminder) => {
  //     if (reminder.city?.id) cityMap.set(reminder.city.id, reminder.city);
  //   });

  //   customers.forEach((customer) => {
  //     if (customer.city?.id) cityMap.set(customer.city.id, customer.city);
  //   });

  //   users.forEach((user) => {
  //     if (user.city?.id) cityMap.set(user.city.id, user.city);
  //   });

  //   return Array.from(cityMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  // }, [reminders, customers, users]);

  const summary = useMemo(() => {
    const now = new Date();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    return reminders.reduce(
      (result, reminder) => {
        const dueDate = new Date(reminder.dueAt);

        if (reminder.status === "COMPLETED") {
          result.completed += 1;
          return result;
        }

        if (reminder.status === "CANCELLED") {
          result.cancelled += 1;
          return result;
        }

        result.pending += 1;

        if (dueDate < now) result.overdue += 1;
        else if (dueDate >= startOfToday && dueDate <= endOfToday) result.today += 1;
        else result.upcoming += 1;

        return result;
      },
      {
        today: 0,
        overdue: 0,
        upcoming: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
      },
    );
  }, [reminders]);

  const tabCounts = useMemo(() => {
    const now = new Date();

    return reminders.reduce(
      (result, reminder) => {
        const isPending = reminder.status === "PENDING";

        if (currentUser && reminder.assignedToId === currentUser.id && isPending) {
          result.my += 1;
        }

        if (currentUser && reminder.assignedToId !== currentUser.id && isPending) {
          result.team += 1;
        }

        if (isPending && new Date(reminder.dueAt) < now) {
          result.overdue += 1;
        }

        if (reminder.status === "COMPLETED") {
          result.completed += 1;
        }

        if (reminder.status === "CANCELLED") {
          result.cancelled += 1;
        }

        if (isPending) {
          result.all += 1;
        }

        return result;
      },
      {
        my: 0,
        team: 0,
        overdue: 0,
        completed: 0,
        cancelled: 0,
        all: 0,
      },
    );
  }, [reminders, currentUser]);

  const filteredReminders = useMemo(() => {
    const now = new Date();
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return reminders.filter((reminder) => {
      const relatedText = getRelatedText(reminder).toLowerCase();

      // const matchesTab =
      //   activeTab === "all" ||
      //   (activeTab === "my" && currentUser && reminder.assignedToId === currentUser.id) ||
      //   (activeTab === "team" &&
      //     currentUser &&
      //     reminder.assignedToId !== currentUser.id) ||
      //   (activeTab === "overdue" &&
      //     reminder.status === "PENDING" &&
      //     new Date(reminder.dueAt) < now) ||
      //   (activeTab === "completed" && reminder.status === "COMPLETED");
      const matchesTab =
        activeTab === "all"
          ? (currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER") &&
            reminder.status === "PENDING"
          : activeTab === "my"
            ? currentUser &&
              reminder.assignedToId === currentUser.id &&
              reminder.status === "PENDING"
            : activeTab === "team"
              ? currentUser &&
                reminder.assignedToId !== currentUser.id &&
                reminder.status === "PENDING"
              : activeTab === "overdue"
                ? reminder.status === "PENDING" && new Date(reminder.dueAt) < now
                : activeTab === "completed"
                  ? reminder.status === "COMPLETED"
                  : activeTab === "cancelled"
                    ? reminder.status === "CANCELLED"
                    : false;

      const matchesSearch =
        !normalizedSearch ||
        reminder.title.toLowerCase().includes(normalizedSearch) ||
        (reminder.description ?? "").toLowerCase().includes(normalizedSearch) ||
        relatedText.includes(normalizedSearch) ||
        (reminder.assignedTo?.name ?? "").toLowerCase().includes(normalizedSearch) ||
        (reminder.createdBy?.name ?? "").toLowerCase().includes(normalizedSearch) ||
        (reminder.city?.name ?? "").toLowerCase().includes(normalizedSearch);

      return (
        matchesTab &&
        matchesSearch &&
        (typeFilter === "all" || reminder.type === typeFilter) &&
        (priorityFilter === "all" || reminder.priority === priorityFilter) &&
        (statusFilter === "all" || reminder.status === statusFilter) &&
        (assignedToFilter === "all" || reminder.assignedToId === assignedToFilter) &&
        (cityFilter === "all" || reminder.cityId === cityFilter)
      );
    });
  }, [
    reminders,
    activeTab,
    currentUser,
    searchQuery,
    typeFilter,
    priorityFilter,
    statusFilter,
    assignedToFilter,
    cityFilter,
  ]);

  const visibleCustomers = useMemo(() => {
    if (!form.cityId) return customers;

    return customers.filter((customer) => customer.city?.id === form.cityId);
  }, [customers, form.cityId]);

  const visibleProjects = useMemo(() => {
    return projects.filter((project) => {
      if (form.customerId && project.customer?.id !== form.customerId) return false;
      if (form.cityId && project.customer?.city?.id !== form.cityId) return false;
      return true;
    });
  }, [projects, form.customerId, form.cityId]);

  async function openDetailsModal(reminder: Reminder) {
    setDetailsReminder(reminder);
    setDetailsActivities([]);
    setDetailsLoading(true);

    try {
      const payload = await apiRequest<{ activities: ReminderActivity[] }>(
        API.activityById(reminder.id),
      );

      setDetailsActivities(payload.activities ?? []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDetailsLoading(false);
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setTypeFilter("all");
    setPriorityFilter("all");
    setStatusFilter("all");
    setAssignedToFilter("all");
    setCityFilter("all");
  }

  function openCreateModal() {
    setEditingReminder(null);
    setForm({
      ...EMPTY_FORM,
      assignedToId: currentUser?.id ?? "",
    });
    setFormModalOpen(true);
  }

  function openEditModal(reminder: Reminder) {
    setEditingReminder(reminder);
    setForm({
      title: reminder.title,
      description: reminder.description ?? "",
      type: reminder.type,
      priority: reminder.priority,
      dueAt: toDateTimeLocal(reminder.dueAt),
      assignedToId: reminder.assignedToId,
      cityId: reminder.cityId ?? "",
      customerId: reminder.customerId ?? "",
      projectId: reminder.projectId ?? "",
    });
    setFormModalOpen(true);
  }

  function closeFormModal() {
    setFormModalOpen(false);
    setEditingReminder(null);
    setForm(EMPTY_FORM);
  }

  function handleCityChange(cityId: string) {
    setForm((current) => ({
      ...current,
      cityId,
      customerId:
        current.customerId &&
        customers.find((customer) => customer.id === current.customerId)?.city?.id !==
          cityId
          ? ""
          : current.customerId,
      projectId: "",
    }));
  }

  function handleCustomerChange(customerId: string) {
    const customer = customers.find((item) => item.id === customerId);

    setForm((current) => ({
      ...current,
      customerId,
      cityId: customer?.city?.id ?? current.cityId,
      projectId: "",
    }));
  }

  function handleProjectChange(projectId: string) {
    const project = projects.find((item) => item.id === projectId);

    setForm((current) => ({
      ...current,
      projectId,
      customerId: project?.customer?.id ?? current.customerId,
      cityId: project?.customer?.city?.id ?? current.cityId,
    }));
  }

  async function handleSaveReminder() {
    if (!form.title.trim()) {
      toast.error("Enter reminder title");
      return;
    }

    if (!form.assignedToId) {
      toast.error("Select assigned user");
      return;
    }

    if (!form.dueAt) {
      toast.error("Select due date and time");
      return;
    }

    setIsSubmitting(true);

    try {
      const body = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        type: form.type,
        priority: form.priority,
        dueAt: new Date(form.dueAt).toISOString(),
        assignedToId: form.assignedToId,
        cityId: form.cityId || undefined,
        customerId: form.customerId || undefined,
        projectId: form.projectId || undefined,
      };

      if (editingReminder) {
        await apiRequest(API.reminderById(editingReminder.id), {
          method: "PATCH",
          body: JSON.stringify(body),
        });

        toast.success("Reminder updated successfully");
      } else {
        await apiRequest(API.reminders, {
          method: "POST",
          body: JSON.stringify(body),
        });

        toast.success("Reminder created successfully");
      }

      await fetchReminders();
      closeFormModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateReminderStatus(reminder: Reminder, status: ReminderStatus) {
    setIsSubmitting(true);

    try {
      await apiRequest(API.reminderById(reminder.id), {
        method: "PATCH",
        body: JSON.stringify({
          status,
          actionType:
            status === "COMPLETED"
              ? "COMPLETE"
              : status === "PENDING"
                ? "REOPEN"
                : "EDIT",
        }),
      });

      await fetchReminders();

      toast.success(
        status === "COMPLETED"
          ? "Reminder marked as completed"
          : status === "PENDING"
            ? "Reminder reopened"
            : "Reminder updated",
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function openActionModal(reminder: Reminder, type: ReminderActionType) {
    setActionReminder(reminder);
    setActionType(type);
    setActionModalOpen(true);
    // setActionNote("");
  }

  function closeActionModal() {
    setActionModalOpen(false);
    setActionReminder(null);
    setActionType(null);
    // setActionNote("");
  }

  async function handleActionSubmit() {
    if (!actionReminder || !actionType) return;

    // if (!actionNote.trim()) {
    //   toast.error("Reason note is required");
    //   return;
    // }

    setIsSubmitting(true);

    try {
      if (actionType === "SNOOZE") {
        const nextDueDate = new Date(actionReminder.dueAt);
        nextDueDate.setDate(nextDueDate.getDate() + 1);

        await apiRequest(API.reminderById(actionReminder.id), {
          method: "PATCH",
          body: JSON.stringify({
            dueAt: nextDueDate.toISOString(),
            status: "PENDING",
            actionType: "SNOOZE",
            // actionNote: actionNote.trim(),
          }),
        });

        toast.success("Reminder snoozed by 1 day");
      }

      if (actionType === "CANCEL") {
        await apiRequest(API.reminderById(actionReminder.id), {
          method: "PATCH",
          body: JSON.stringify({
            status: "CANCELLED",
            actionType: "CANCEL",
            // actionNote: actionNote.trim(),
          }),
        });

        toast.success("Reminder cancelled");
      }

      await fetchReminders();
      closeActionModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await fetchReminders();
      toast.success("Reminders refreshed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  const canCreateReminder =
    currentUser?.role === "SUPER_ADMIN" ||
    currentUser?.role === "MANAGER" ||
    currentUser?.role === "CITY_ADMIN";

  const reminderTabs = [
    { value: "my", label: "My Reminders", count: tabCounts.my },

    ...(currentUser?.role !== "SITE_ENGINEER"
      ? [{ value: "team", label: "Team Reminders", count: tabCounts.team }]
      : []),

    { value: "overdue", label: "Overdue", count: tabCounts.overdue },
    { value: "completed", label: "Completed", count: tabCounts.completed },

    ...(currentUser?.role !== "SITE_ENGINEER"
      ? [{ value: "cancelled", label: "Cancelled", count: tabCounts.cancelled }]
      : []),

    ...(currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER"
      ? [{ value: "all", label: "All Reminders", count: tabCounts.all }]
      : []),
  ];

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-1 pb-10 pt-15 md:pt-4">
      <section className="flex flex-col gap-4">
        {(currentUser?.role === "SUPER_ADMIN" ||
          currentUser?.role === "MANAGER" ||
          currentUser?.role === "CITY_ADMIN") && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Due Today"
              value={String(summary.today)}
              icon={BellRing}
              iconClassName="bg-amber-50 text-amber-700"
            />

            <SummaryCard
              title="Overdue"
              value={String(summary.overdue)}
              icon={CircleAlert}
              iconClassName="bg-red-50 text-red-700"
            />

            <SummaryCard
              title="Upcoming"
              value={String(summary.upcoming)}
              icon={Clock3}
              iconClassName="bg-blue-50 text-blue-700"
            />

            <SummaryCard
              title="Completed"
              value={String(summary.completed)}
              icon={CheckCircle2}
              iconClassName="bg-emerald-50 text-emerald-700"
            />
          </div>
        )}

        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex flex-col">
                <h2 className="m-0 text-[17px] font-bold leading-tight text-gray-900">
                  Reminders
                </h2>
                <span className="mt-1 text-xs text-gray-400">
                  Track customer follow-ups, admin tasks, project work and assigned
                  reminders
                </span>
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={14} className={isRefreshing ? "animate-spin" : ""} />
                  Refresh
                </button>

                {canCreateReminder && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15537c]"
                  >
                    <Plus size={14} />
                    Add Reminder
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto border-t border-gray-50 pt-3">
              {/* {[
                { value: "my", label: "My Reminders", count: tabCounts.my },
                { value: "team", label: "Team Reminders", count: tabCounts.team },
                { value: "overdue", label: "Overdue", count: tabCounts.overdue },
                { value: "completed", label: "Completed", count: tabCounts.completed },
                { value: "all", label: "All Reminders", count: tabCounts.all },
              ].map((tab) => ( */}
              {reminderTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value as ReminderTab)}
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

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-7">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, customer, project, user or city..."
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-[#1d6fa4] focus:bg-white"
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
                value={typeFilter}
                onChange={setTypeFilter}
                options={[{ value: "all", label: "All Types" }, ...REMINDER_TYPE_OPTIONS]}
              />

              <FilterSelect
                value={priorityFilter}
                onChange={setPriorityFilter}
                options={[{ value: "all", label: "All Priority" }, ...PRIORITY_OPTIONS]}
              />

              <FilterSelect
                value={statusFilter}
                onChange={setStatusFilter}
                options={[{ value: "all", label: "All Status" }, ...STATUS_OPTIONS]}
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
                  className="flex-1"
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
                  className="flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800"
                  title="Clear filters"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-gray-500">
                {filteredReminders.length} reminders
              </span>

              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <MapPin size={13} />
                Role and city scoped reminders
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto bg-gray-50/50">
            {isLoading ? (
              <div className="flex items-center justify-center py-20 font-semibold text-gray-400">
                <Loader2 className="mr-2 animate-spin" size={18} />
                Loading reminders...
              </div>
            ) : filteredReminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center border-b border-gray-200 bg-white py-20 text-center">
                <ClipboardList size={30} className="mb-3 text-gray-300" />
                <span className="mb-1 text-xs font-medium text-gray-400">
                  No reminders found
                </span>
                <span className="text-[11px] text-gray-400">
                  Create a reminder for customer follow-up, payment, visit or internal
                  work
                </span>
              </div>
            ) : (
              <table className="w-full min-w-360 border-collapse text-left">
                <thead className="sticky top-0 z-10 text-nowrap border-b border-gray-200 bg-white">
                  <tr className="bg-gray-50/75 backdrop-blur-[2px]">
                    {[
                      "Reminder",
                      "Type",
                      "Related To",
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
                        className={`min-w-30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 ${
                          heading === "Actions" ? "text-center" : ""
                        }`}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {filteredReminders.map((reminder) => {
                    const dueBadge = getDueBadge(reminder);

                    return (
                      <tr
                        key={reminder.id}
                        className="transition-colors text-nowrap duration-150 hover:bg-gray-50/80"
                      >
                        <td className="max-w-80 px-4 py-3">
                          <p className="line-clamp-1 text-sm font-semibold text-gray-900">
                            {reminder.title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-gray-400">
                            {reminder.description || "No description"}
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-block whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-semibold ${getTypeBadgeClasses(
                              reminder.type,
                            )}`}
                          >
                            {getTypeLabel(reminder.type)}
                          </span>
                        </td>

                        <td className="max-w-72 px-4 py-3 text-xs font-semibold text-gray-700">
                          <p className="line-clamp-2">{getRelatedText(reminder)}</p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-600">
                          {reminder.city?.name ?? "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-700">
                          {reminder.assignedTo?.name ?? "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-gray-500">
                          {formatDateTime(reminder.dueAt)}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${dueBadge.className}`}
                          >
                            {dueBadge.label}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getPriorityBadgeClasses(
                              reminder.priority,
                            )}`}
                          >
                            {reminder.priority}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getStatusBadgeClasses(
                              reminder.status,
                            )}`}
                          >
                            {reminder.status}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-600">
                          {reminder.createdBy?.name ?? "—"}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* {reminder.status !== "COMPLETED" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void updateReminderStatus(reminder, "COMPLETED")
                                }
                                title="Mark Complete"
                                disabled={isSubmitting}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-emerald-600 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}

                            {reminder.status === "PENDING" && (
                              <button
                                type="button"
                                // onClick={() => void snoozeReminder(reminder)}
                                onClick={() => openActionModal(reminder, "SNOOZE")}
                                title="Snooze 1 day"
                                disabled={isSubmitting}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-amber-600 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Clock3 size={16} />
                              </button>
                            )}

                            {canCreateReminder && (
                              <button
                                type="button"
                                onClick={() => openEditModal(reminder)}
                                title="Edit Reminder"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-blue-600 transition-colors hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>
                            )}

                            {reminder.status !== "CANCELLED" ? (
                              <button
                                type="button"
                                // onClick={() =>
                                //   void updateReminderStatus(reminder, "CANCELLED")
                                // }
                                onClick={() => openActionModal(reminder, "CANCEL")}
                                title="Cancel Reminder"
                                disabled={isSubmitting}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Ban size={16} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  void updateReminderStatus(reminder, "PENDING")
                                }
                                title="Reopen Reminder"
                                disabled={isSubmitting}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-violet-600 transition-colors hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <RotateCcw size={16} />
                              </button>
                            )} */}

                            <button
                              type="button"
                              onClick={() => void openDetailsModal(reminder)}
                              title="View Details"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100"
                            >
                              <Eye size={16} />
                            </button>

                            {reminder.status === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void updateReminderStatus(reminder, "COMPLETED")
                                  }
                                  title="Mark Complete"
                                  disabled={isSubmitting}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-emerald-600 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <CheckCircle2 size={16} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openActionModal(reminder, "SNOOZE")}
                                  title="Snooze 1 day"
                                  disabled={isSubmitting}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-amber-600 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Clock3 size={16} />
                                </button>

                                {canCreateReminder && (
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(reminder)}
                                    title="Edit Reminder"
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-blue-600 transition-colors hover:bg-blue-50"
                                  >
                                    <Pencil size={16} />
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => openActionModal(reminder, "CANCEL")}
                                  title="Cancel Reminder"
                                  disabled={isSubmitting}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Ban size={16} />
                                </button>
                              </>
                            )}

                            {reminder.status === "CANCELLED" && canCreateReminder && (
                              <button
                                type="button"
                                onClick={() =>
                                  void updateReminderStatus(reminder, "PENDING")
                                }
                                title="Reopen Reminder"
                                disabled={isSubmitting}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-violet-600 transition-colors hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <RotateCcw size={16} />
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
        </div>
      </section>

      {formModalOpen && (
        <Modal
          title={editingReminder ? "Edit Reminder" : "Add Reminder"}
          maxWidthClass="max-w-3xl"
          onClose={closeFormModal}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label>Reminder Title</Label>
              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Example: Call customer for quotation confirmation"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <Label>Reminder Type</Label>
              <select
                value={form.type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    type: event.target.value as ReminderType,
                  }))
                }
                className={INPUT_CLASS}
              >
                {REMINDER_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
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
                    priority: event.target.value as ReminderPriority,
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
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} — {user.role.replaceAll("_", " ")} — {user.city?.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>City</Label>
              <select
                value={form.cityId}
                onChange={(event) => handleCityChange(event.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">No city / Internal</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Customer</Label>
              <select
                value={form.customerId}
                onChange={(event) => handleCustomerChange(event.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">No customer</option>
                {visibleCustomers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                    {customer.phone ? ` — ${customer.phone}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <Label>Project</Label>
              <select
                value={form.projectId}
                onChange={(event) => handleProjectChange(event.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">No project</option>
                {visibleProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.projectName}
                    {project.projectCode ? ` — ${project.projectCode}` : ""}
                    {project.customer?.name ? ` — ${project.customer.name}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <Label>Description / Notes</Label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Example: Customer said they will confirm after 2 days. Call and ask for final confirmation."
                rows={4}
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 md:col-span-2 sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Selected City
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-900">
                  {cities.find((city) => city.id === form.cityId)?.name ?? "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Selected Customer
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-900">
                  {customers.find((customer) => customer.id === form.customerId)?.name ??
                    "—"}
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
            <SecondaryButton onClick={closeFormModal} disabled={isSubmitting}>
              Cancel
            </SecondaryButton>

            <PrimaryButton
              onClick={() => void handleSaveReminder()}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {editingReminder ? "Update Reminder" : "Add Reminder"}
            </PrimaryButton>
          </div>
        </Modal>
      )}

      {detailsReminder && (
        <Modal
          title="Reminder Details"
          maxWidthClass="max-w-2xl"
          onClose={() => setDetailsReminder(null)}
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {detailsReminder.title}
                  </p>

                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    {detailsReminder.description || "No description"}
                  </p>
                </div>

                <span
                  className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold leading-none tracking-wide ${getStatusBadgeClasses(
                    detailsReminder.status,
                  )}`}
                >
                  {detailsReminder.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["Type", getTypeLabel(detailsReminder.type)],
                ["Related To", getRelatedText(detailsReminder)],
                ["City", detailsReminder.city?.name ?? "—"],
                ["Assigned To", detailsReminder.assignedTo?.name ?? "—"],
                ["Created By", detailsReminder.createdBy?.name ?? "—"],
                ["Due Date", formatDateTime(detailsReminder.dueAt)],
                ["Priority", detailsReminder.priority],
                ["Status", detailsReminder.status],
                ["Customer", detailsReminder.customer?.name ?? "—"],
                ["Customer Phone", detailsReminder.customer?.phone ?? "—"],
                ["Project", detailsReminder.project?.projectName ?? "—"],
                ["Project Code", detailsReminder.project?.projectCode ?? "—"],
                ["Customer Stage", detailsReminder.customer?.currentStage ?? "—"],
                ["Project Status", detailsReminder.project?.status ?? "—"],
                ["Completed By", detailsReminder.completedBy?.name ?? "—"],
                [
                  "Completed At",
                  detailsReminder.completedAt
                    ? formatDateTime(detailsReminder.completedAt)
                    : "—",
                ],
                [
                  "Cancelled At",
                  detailsReminder.cancelledAt
                    ? formatDateTime(detailsReminder.cancelledAt)
                    : "—",
                ],
                [
                  "Cancelled By",
                  detailsActivities.find((activity) => activity.actionType === "CANCEL")
                    ?.user?.name ?? "—",
                ],
                [
                  "Created At",
                  detailsReminder.createdAt
                    ? formatDateTime(detailsReminder.createdAt)
                    : "—",
                ],
                [
                  "Updated At",
                  detailsReminder.updatedAt
                    ? formatDateTime(detailsReminder.updatedAt)
                    : "—",
                ],
                [
                  "Last Activity",
                  detailsLoading
                    ? "Loading..."
                    : (detailsActivities[0]?.actionType ?? "—"),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-gray-200 bg-white p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    {label}
                  </p>

                  <p className="mt-1 wrap-break-words text-xs font-semibold text-gray-900">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              {detailsReminder.type === "SITE_VISIT" && detailsReminder.customerId && (
                <Link
                  href={`/my-projects?customerId=${detailsReminder.customerId}`}
                  onClick={() => {
                    setDetailsReminder(null);
                    setDetailsActivities([]);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1d6fa4] hover:bg-[#15537c] px-3.5 py-2 text-xs font-bold text-white transition-all shadow-xs"
                >
                  Open Project
                </Link>
              )}
              <SecondaryButton
                onClick={() => {
                  setDetailsReminder(null);
                  setDetailsActivities([]);
                }}
              >
                Close
              </SecondaryButton>
            </div>
          </div>
        </Modal>
      )}

      {actionModalOpen && actionReminder && actionType && (
        <Modal
          title={actionType === "SNOOZE" ? "Snooze Reminder" : "Cancel Reminder"}
          onClose={closeActionModal}
        >
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-sm font-semibold text-gray-900">{actionReminder.title}</p>
            <p className="mt-1 text-xs text-gray-500">
              Due: {formatDateTime(actionReminder.dueAt)}
            </p>
          </div>

          <div className="mt-4">
            <Label>
              {actionType === "SNOOZE" ? "Snooze Reason" : "Cancellation Reason"}
            </Label>

            {/* <textarea
              value={actionNote}
              onChange={(event) => setActionNote(event.target.value)}
              placeholder={
                actionType === "SNOOZE"
                  ? "Example: Customer asked to call tomorrow..."
                  : "Example: Reminder is no longer needed..."
              }
              rows={4}
              className={`${INPUT_CLASS} resize-none`}
            /> */}
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-800">
                {actionType === "SNOOZE"
                  ? "This reminder will be moved to tomorrow."
                  : "This reminder will be cancelled and moved out of active reminders."}
              </p>

              <p className="mt-1 text-[11px] leading-5 text-amber-700">
                Please confirm this action. This step is shown to avoid accidental
                changes.
              </p>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-gray-500">
              This note is required and will be saved in activity history.
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <SecondaryButton onClick={closeActionModal} disabled={isSubmitting}>
              Close
            </SecondaryButton>

            <button
              type="button"
              onClick={() => void handleActionSubmit()}
              disabled={isSubmitting}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                actionType === "SNOOZE"
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {actionType === "SNOOZE" ? "Snooze 1 Day" : "Cancel Reminder"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
