// src/lib/installation-validation.ts

import { PipelineStage } from "@prisma/client";

export const INSTALLATION_VALIDATION_ERROR_MESSAGE =
  "Installation cannot proceed. Please ensure that the project has received an advance payment, an invoice has been generated, or a Delivery Challan has been created.";

/**
 * Pipeline stages considered INSTALLATION_IN_PROGRESS or any stage after it.
 * Canonical ordered sequence:
 * 1. LEAD_REGISTRATION
 * 2. QUALIFIED
 * 3. SITE_VISIT_SCHEDULED
 * 4. SITE_VISIT_COMPLETED
 * 5. QUOTATION_DRAFTED
 * 6. QUOTATION_APPROVED
 * 7. INVOICE_GENERATED
 * 8. PAYMENT_RECEIVED
 * ------------------------------------------- [VALIDATION THRESHOLD]
 * 9. INSTALLATION_IN_PROGRESS (and UI alias INSTALLATION_STARTED)
 * 10. INSTALLATION_COMPLETED (and stageId COMPLETED)
 * 11. RECONCILIATION_PENDING (and UI aliases MATERIAL_RECONCILIATION, NET_METERING)
 * 12. SERVICE_MAINTENANCE
 */
const INSTALLATION_AND_SUBSEQUENT_STAGE_KEYS = new Set<string>([
  PipelineStage.INSTALLATION_IN_PROGRESS,
  "INSTALLATION_STARTED",
  "INSTALLATION_SCHEDULED",
  PipelineStage.INSTALLATION_COMPLETED,
  "COMPLETED",
  PipelineStage.RECONCILIATION_PENDING,
  "MATERIAL_RECONCILIATION",
  "NET_METERING",
  PipelineStage.SERVICE_MAINTENANCE,
]);

/**
 * Checks whether a given stage is INSTALLATION_IN_PROGRESS or any subsequent stage.
 */
export function isInstallationOrSubsequentStage(
  stage: string | null | undefined,
): boolean {
  if (!stage) return false;
  return INSTALLATION_AND_SUBSEQUENT_STAGE_KEYS.has(stage.toUpperCase());
}

/**
 * Server-side validation against database records:
 * Validates whether the project/customer has at least ONE of:
 * 1. At least one advance payment or project payment received
 * 2. At least one invoice created (non-cancelled)
 * 3. At least one Delivery Challan (MaterialIssue) created
 *
 * This is an OR condition.
 */
export async function hasQualifyingInstallationRecord(
  prismaClient: any,
  customerId: string,
  projectIds: string[] = [],
): Promise<boolean> {
  // If no projectIds were supplied, resolve existing active project IDs for this customer
  let allProjectIds = [...projectIds].filter(Boolean);
  if (allProjectIds.length === 0 && customerId) {
    const customerProjects = await prismaClient.project.findMany({
      where: {
        customerId,
        deletedAt: null,
      },
      select: { id: true },
    });
    allProjectIds = customerProjects.map((p: any) => p.id);
  }

  // 1. Check for Advance Payment or any payment linked to the project or its invoices
  const paymentWhereConditions: any[] = [];
  if (allProjectIds.length > 0) {
    paymentWhereConditions.push({ projectId: { in: allProjectIds } });
    paymentWhereConditions.push({
      invoice: { projectId: { in: allProjectIds } },
    });
  }
  if (customerId) {
    paymentWhereConditions.push({
      invoice: { customerId },
    });
  }

  if (paymentWhereConditions.length > 0) {
    const paymentCount = await prismaClient.payment.count({
      where: {
        OR: paymentWhereConditions,
      },
    });
    if (paymentCount > 0) {
      return true;
    }
  }

  // 2. Check for Invoice created (linked to project or customer)
  const invoiceWhereConditions: any[] = [];
  if (allProjectIds.length > 0) {
    invoiceWhereConditions.push({ projectId: { in: allProjectIds } });
  }
  if (customerId) {
    invoiceWhereConditions.push({ customerId });
  }

  if (invoiceWhereConditions.length > 0) {
    const invoiceCount = await prismaClient.invoice.count({
      where: {
        OR: invoiceWhereConditions,
        status: { not: "CANCELLED" },
      },
    });
    if (invoiceCount > 0) {
      return true;
    }
  }

  // 3. Check for Delivery Challan (MaterialIssue created on project)
  if (allProjectIds.length > 0) {
    const dcCount = await prismaClient.materialIssue.count({
      where: {
        projectId: { in: allProjectIds },
      },
    });
    if (dcCount > 0) {
      return true;
    }
  }

  return false;
}

/**
 * Client-side validation helper using in-memory customer and project relations.
 * Verifies if customer/project has:
 * - At least one payment (advance payment or invoice payment)
 * - At least one non-cancelled invoice
 * - At least one Delivery Challan (material issue)
 */
export function checkInstallationValidationClient(customer: any): boolean {
  if (!customer) return false;

  const projects: any[] = Array.isArray(customer.projects)
    ? customer.projects
    : [];
  const customerInvoices: any[] = Array.isArray(customer.invoices)
    ? customer.invoices
    : [];

  // 1. Advance Payment / Project Payments / Invoice Payments
  // Check direct project payments (advance payments)
  const hasProjectPayments = projects.some(
    (p) => Array.isArray(p.payments) && p.payments.length > 0,
  );
  if (hasProjectPayments) return true;

  // Check payments within project invoices
  const hasProjectInvoicePayments = projects.some(
    (p) =>
      Array.isArray(p.invoices) &&
      p.invoices.some(
        (inv: any) => Array.isArray(inv.payments) && inv.payments.length > 0,
      ),
  );
  if (hasProjectInvoicePayments) return true;

  // Check payments within customer-level invoices
  const hasCustomerInvoicePayments = customerInvoices.some(
    (inv: any) => Array.isArray(inv.payments) && inv.payments.length > 0,
  );
  if (hasCustomerInvoicePayments) return true;

  // Check raw payments array if passed directly
  if (Array.isArray(customer.payments) && customer.payments.length > 0) {
    return true;
  }

  // 2. Invoice created (non-cancelled)
  const hasValidCustomerInvoice = customerInvoices.some(
    (inv: any) => inv && inv.status !== "CANCELLED",
  );
  if (hasValidCustomerInvoice) return true;

  const hasValidProjectInvoice = projects.some(
    (p) =>
      Array.isArray(p.invoices) &&
      p.invoices.some((inv: any) => inv && inv.status !== "CANCELLED"),
  );
  if (hasValidProjectInvoice) return true;

  // 3. Delivery Challan (DC / Material Issue) created
  const hasProjectDC = projects.some(
    (p) => Array.isArray(p.materialIssues) && p.materialIssues.length > 0,
  );
  if (hasProjectDC) return true;

  if (
    Array.isArray(customer.materialIssues) &&
    customer.materialIssues.length > 0
  ) {
    return true;
  }

  return false;
}

