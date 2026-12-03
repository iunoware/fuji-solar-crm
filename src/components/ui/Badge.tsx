// src\components\ui\Badge.tsx

import { ReactNode } from "react";

type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "violet"
  | "cyan"
  | "pink";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-emerald-50 text-emerald-800 border border-emerald-200/80 font-semibold",
  warning: "bg-amber-50 text-amber-900 border border-amber-200/80 font-semibold",
  danger: "bg-red-50 text-red-800 border border-red-200/80 font-semibold",
  info: "bg-blue-50 text-blue-800 border border-blue-200/80 font-semibold",
  neutral: "bg-slate-100 text-slate-700 border border-slate-200 font-semibold",
  violet: "bg-violet-50 text-violet-800 border border-violet-200/80 font-semibold",
  cyan: "bg-cyan-50 text-cyan-800 border border-cyan-200/80 font-semibold",
  pink: "bg-pink-50 text-pink-800 border border-pink-200/80 font-semibold",
};

// Preset mappers so category -> color logic isn't repeated across pages. Colors match the dashboard cards.
export type ExpenseCategoryKey =
  | "OFFICE_EXPENSES"
  | "CLIENT_ADS_WITH_ASK"
  | "CLIENT_ADS_WITHOUT_ASK"
  | "OWN_MARKETING";

const statusVariantMap: Record<string, { variant: BadgeVariant; label: string }> = {
  PLANNING: { variant: "neutral", label: "Planning" },
  IN_PROGRESS: { variant: "info", label: "In Progress" },
  REVIEW: { variant: "violet", label: "Review" },
  COMPLETED: { variant: "success", label: "Completed" },
  DELAYED: { variant: "danger", label: "Delayed" },
  urgent: { variant: "danger", label: "Urgent" },
  warning: { variant: "warning", label: "Warning" },
  info: { variant: "info", label: "Info" },
};

export function Badge({ children, className = "", variant = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

const categoryMap: Record<ExpenseCategoryKey, { variant: BadgeVariant; label: string }> =
  {
    OFFICE_EXPENSES: { variant: "info", label: "Office Expenses" },
    CLIENT_ADS_WITH_ASK: { variant: "violet", label: "Client Ads — With Ask" },
    CLIENT_ADS_WITHOUT_ASK: { variant: "cyan", label: "Client Ads — Without Ask" },
    OWN_MARKETING: { variant: "pink", label: "Our Own Marketing" },
  };

export function CategoryBadge({ category }: { category: ExpenseCategoryKey }) {
  const item = categoryMap[category] ?? { variant: "neutral" as const, label: category };
  return <Badge variant={item.variant}>{item.label}</Badge>;
}

export function RepaymentBadge() {
  return <Badge variant="warning">Borrow Repayment</Badge>;
}

export interface StatusBadgeProps {
  status: string;
  label?: string;
  showDot?: boolean;
  appearance?: string;
  className?: string;
}

export function StatusBadge({ status, label, showDot, className }: StatusBadgeProps) {
  const item = statusVariantMap[status] ?? {
    variant: "neutral" as BadgeVariant,
    label: status,
  };
  return (
    <Badge variant={item.variant} className={className}>
      {showDot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 inline-block opacity-75" />
      )}
      {label ?? item.label}
    </Badge>
  );
}
