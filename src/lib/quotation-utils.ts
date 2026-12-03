// src\lib\quotation-utils.ts

import { QuotationStatus } from "@prisma/client";

export function dbStatusToFeStatus(status: QuotationStatus): string {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "PENDING_APPROVAL":
      return "Pending Approval";
    case "CHANGES_REQUESTED":
      return "Rejected";
    case "REJECTED":
      return "Rejected";
    case "APPROVED":
      return "Approved";
    case "SENT":
      return "Sent";
    case "CUSTOMER_REJECTED":
      return "Customer Rejected";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Draft";
  }
}

export function feStatusToDbStatus(status: string): QuotationStatus {
  switch (status) {
    case "Draft":
      return "DRAFT";
    case "Pending Approval":
      return "PENDING_APPROVAL";
    case "Changes Requested":
      return "REJECTED";
    case "Rejected":
      return "REJECTED";
    case "Approved":
      return "APPROVED";
    case "Sent":
      return "SENT";
    case "Customer Rejected":
      return "CUSTOMER_REJECTED";
    case "Cancelled":
      return "CANCELLED";
    default:
      return "DRAFT";
  }
}

export function dbRoleToFeRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Admin";
    case "CITY_ADMIN":
      return "City Admin";
    case "SITE_ENGINEER":
      return "Site Engineer";
    case "SITE_ASSESSOR":
      return "Site Assessor";
    default:
      return "User";
  }
}

/**
 * Formats a Date or date string into DD/MM/YYYY without timezone shifting.
 * Example: "2026-08-07" -> "07/08/2026"
 */
export function formatQuotationDate(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "";
  if (typeof dateInput === "string") {
    const clean = dateInput.trim();
    if (!clean) return "";
    if (/^\d{2}[\/\-]\d{2}[\/\-]\d{4}$/.test(clean)) {
      return clean.replace(/-/g, "/");
    }
    const match = clean.match(/^(\d{4})[\/\-](\d{2})[\/\-](\d{2})/);
    if (match) {
      const [, y, m, d] = match;
      return `${d}/${m}/${y}`;
    }
  }
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Safely parses string or Date input into a Date object for DB operations.
 * Supports DD/MM/YYYY, YYYY-MM-DD, and Date objects.
 */
export function parseQuotationDateInput(
  input: Date | string | null | undefined,
): Date | undefined {
  if (!input) return undefined;
  if (input instanceof Date) return isNaN(input.getTime()) ? undefined : input;
  if (typeof input === "string") {
    const s = input.trim();
    if (!s) return undefined;
    const ddmmyyyy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (ddmmyyyy) {
      const [, day, month, year] = ddmmyyyy;
      return new Date(
        Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10)),
      );
    }
    const yyyymmdd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    if (yyyymmdd) {
      const [, year, month, day] = yyyymmdd;
      return new Date(
        Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10)),
      );
    }
    const parsed = new Date(s);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }
  return undefined;
}

export { generateReadablePdfFilename } from "./pdf/pdf-filename";
export { formatRupees, formatEnergyRate } from "./commercial-engine";
