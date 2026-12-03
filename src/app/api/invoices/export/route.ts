// src\app\api\invoices\export\route.ts

import { NextRequest, NextResponse } from "next/server";
import { InvoiceStatus, PipelineStage, Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";
import { generateExcelResponse, formatDateForExport } from "@/lib/excel-export";

const INVOICE_PAGE_STAGES: PipelineStage[] = [
  PipelineStage.QUOTATION_APPROVED,
  PipelineStage.INVOICE_GENERATED,
  PipelineStage.PAYMENT_RECEIVED,
  PipelineStage.INSTALLATION_IN_PROGRESS,
  PipelineStage.INSTALLATION_COMPLETED,
  PipelineStage.RECONCILIATION_PENDING,
  PipelineStage.SERVICE_MAINTENANCE,
];

type InvoiceDisplayStatus =
  | "NOT_ENTERED"
  | "PENDING"
  | "PARTIALLY_PAID"
  | "PAID"
  | "CANCELLED";

function isAllowedInvoiceUser(role: UserRole) {
  return (
    role === UserRole.SUPER_ADMIN ||
    role === UserRole.MANAGER ||
    role === UserRole.CITY_ADMIN
  );
}

function toNumber(value: Prisma.Decimal | number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return Number(value);
}

function getDerivedInvoiceStatus(
  invoiceStatus: InvoiceStatus,
  amount: number,
  paidAmount: number,
): InvoiceDisplayStatus {
  if (invoiceStatus === InvoiceStatus.CANCELLED) return "CANCELLED";
  if (paidAmount <= 0) return "PENDING";
  if (paidAmount >= amount) return "PAID";
  return "PARTIALLY_PAID";
}

const STATUS_LABELS: Record<InvoiceDisplayStatus, string> = {
  NOT_ENTERED: "Not Entered",
  PENDING: "Pending",
  PARTIALLY_PAID: "Partially Paid",
  PAID: "Paid",
  CANCELLED: "Cancelled",
};

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getRequiredCurrentUser();

    if (!isAllowedInvoiceUser(currentUser.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() || "";
    const city = searchParams.get("city") || "All";
    const stage = searchParams.get("stage") || "All";
    const status = searchParams.get("status") || "All";

    const customerWhere: Prisma.CustomerWhereInput = {
      deletedAt: null,
      currentStage: {
        in: INVOICE_PAGE_STAGES,
      },
    };

    if (city !== "All") {
      customerWhere.cityId = city;
    }

    if (stage !== "All") {
      if (INVOICE_PAGE_STAGES.includes(stage as PipelineStage)) {
        customerWhere.currentStage = stage as PipelineStage;
      }
    }

    if (search) {
      customerWhere.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        {
          projects: {
            some: {
              deletedAt: null,
              OR: [
                { projectCode: { contains: search, mode: "insensitive" } },
                { projectName: { contains: search, mode: "insensitive" } },
              ],
            },
          },
        },
        {
          invoices: {
            some: {
              invoiceNumber: { contains: search, mode: "insensitive" },
            },
          },
        },
      ];
    }

    const customers = await prisma.customer.findMany({
      where: customerWhere,
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        city: {
          select: { name: true },
        },
        quotations: {
          where: {
            deletedAt: null,
            // status: "APPROVED",
            status: { in: ["APPROVED", "SENT"] },
            isLatestVersion: true,
          },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            quotationNumber: true,
            finalAmount: true,
          },
        },
        projects: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            invoices: {
              where: { isLatestVersion: true },
              orderBy: [{ version: "desc" }, { createdAt: "desc" }],
              take: 1,
              include: {
                payments: {
                  select: { amount: true, paidAt: true },
                },
              },
            },
          },
        },
      },
    });

    const invoiceRows = customers.map((customer) => {
      const project = customer.projects[0] ?? null;
      const latestInvoice = project?.invoices[0] ?? null;
      const latestQuotation = customer.quotations[0] ?? null;

      const paidAmount =
        latestInvoice?.payments.reduce(
          (total, payment) => total + toNumber(payment.amount),
          0,
        ) ?? 0;

      const invoiceAmount = latestInvoice ? toNumber(latestInvoice.amount) : 0;
      const balanceAmount = Math.max(invoiceAmount - paidAmount, 0);

      const invoiceStatus: InvoiceDisplayStatus = latestInvoice
        ? getDerivedInvoiceStatus(latestInvoice.status, invoiceAmount, paidAmount)
        : "NOT_ENTERED";

      return {
        id: latestInvoice?.id || "—",
        invoiceNumber: latestInvoice?.invoiceNumber || "—",
        version: latestInvoice?.version || 1,
        customerName: customer.name || "—",
        customerPhone: customer.phone || "—",
        customerEmail: customer.email || "—",
        city: customer.city?.name || "—",
        projectCode: project?.projectCode || "—",
        projectName: project?.projectName || "—",
        quotationNumber: latestQuotation?.quotationNumber || "—",
        quotationAmount: latestQuotation ? toNumber(latestQuotation.finalAmount) : 0,
        invoiceDate: formatDateForExport(latestInvoice?.invoiceDate),
        invoiceAmount,
        discountAmount: latestInvoice ? toNumber(latestInvoice.discountAmount) : 0,
        paidAmount,
        balanceAmount,
        status: STATUS_LABELS[invoiceStatus] || invoiceStatus,
        rawStatus: invoiceStatus,
        createdAt: formatDateForExport(latestInvoice?.createdAt || customer.createdAt),
        updatedAt: formatDateForExport(latestInvoice?.updatedAt || customer.updatedAt),
      };
    });

    const filteredRows = invoiceRows.filter((row) => {
      if (status === "All") return true;
      return row.rawStatus === status;
    });

    const columns = [
      { header: "Invoice ID", key: "id", width: 36 },
      { header: "Invoice Number", key: "invoiceNumber", width: 20 },
      { header: "Version", key: "version", width: 10 },
      { header: "Customer Name", key: "customerName", width: 24 },
      { header: "Mobile Number", key: "customerPhone", width: 16 },
      { header: "Email", key: "customerEmail", width: 26 },
      { header: "City", key: "city", width: 18 },
      { header: "Project Code", key: "projectCode", width: 18 },
      { header: "Project Name", key: "projectName", width: 24 },
      { header: "Quotation Number", key: "quotationNumber", width: 22 },
      { header: "Quotation Amount", key: "quotationAmount", width: 18 },
      { header: "Invoice Date", key: "invoiceDate", width: 16 },
      { header: "Invoice Amount (₹)", key: "invoiceAmount", width: 20 },
      { header: "Discount (₹)", key: "discountAmount", width: 16 },
      { header: "Paid Amount (₹)", key: "paidAmount", width: 18 },
      { header: "Balance Amount (₹)", key: "balanceAmount", width: 18 },
      { header: "Invoice Status", key: "status", width: 16 },
      { header: "Created Date", key: "createdAt", width: 16 },
      { header: "Updated Date", key: "updatedAt", width: 16 },
    ];

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `FUJI-SOLAR-Invoices-${todayStr}.xlsx`;

    return generateExcelResponse("Invoices", columns, filteredRows, filename);
  } catch (error: unknown) {
    console.error("Error exporting invoices:", error);
    const message =
      error instanceof Error ? error.message : "Failed to export invoice data";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      { error: message || "Failed to export invoice data" },
      { status },
    );
  }
}
