import { QuotationStatus } from "@prisma/client";

export function dbStatusToFeStatus(status: QuotationStatus): string {
  switch (status) {
    case "DRAFT": return "Draft";
    case "PENDING_APPROVAL": return "Pending Approval";
    case "CHANGES_REQUESTED": return "Rejected";
    case "REJECTED": return "Rejected";
    case "APPROVED": return "Approved";
    case "SENT": return "Sent";
    case "CANCELLED": return "Cancelled";
    default: return "Draft";
  }
}

export function feStatusToDbStatus(status: string): QuotationStatus {
  switch (status) {
    case "Draft": return "DRAFT";
    case "Pending Approval": return "PENDING_APPROVAL";
    case "Changes Requested": return "REJECTED";
    case "Rejected": return "REJECTED";
    case "Approved": return "APPROVED";
    case "Sent": return "SENT";
    case "Cancelled": return "CANCELLED";
    default: return "DRAFT";
  }
}

export function dbRoleToFeRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN": return "Super Admin";
    case "CITY_ADMIN": return "City Admin";
    case "SITE_ENGINEER": return "Site Engineer";
    case "SITE_ASSESSOR": return "Site Assessor";
    default: return "User";
  }
}
