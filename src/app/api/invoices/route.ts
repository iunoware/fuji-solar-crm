// src\app\api\invoices\route.ts

import { InvoiceStatus, PipelineStage, Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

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

function serialize(data: unknown) {
  return JSON.parse(JSON.stringify(data));
}

function authErrorResponse(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

function isAllowedInvoiceUser(role: UserRole) {
  return (
    role === UserRole.SUPER_ADMIN ||
    role === UserRole.MANAGER ||
    role === UserRole.CITY_ADMIN
  );
}

function toNumber(value: Prisma.Decimal | number | string | null | undefined) {
  if (value === null || value === undefined) {
    return 0;
  }

  return Number(value);
}

function getDerivedInvoiceStatus(
  invoiceStatus: InvoiceStatus,
  amount: number,
  paidAmount: number,
): InvoiceDisplayStatus {
  if (invoiceStatus === InvoiceStatus.CANCELLED) {
    return "CANCELLED";
  }

  if (paidAmount <= 0) {
    return "PENDING";
  }

  if (paidAmount >= amount) {
    return "PAID";
  }

  return "PARTIALLY_PAID";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getRequiredString(body: Record<string, unknown>, key: string): string {
  const value = body[key];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${key} is required`);
  }

  return value.trim();
}

function getRequiredPositiveAmount(body: Record<string, unknown>, key: string): number {
  const rawValue = body[key];

  const value =
    typeof rawValue === "number"
      ? rawValue
      : typeof rawValue === "string"
        ? Number(rawValue)
        : NaN;

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${key} must be a valid amount`);
  }

  return value;
}

function getOptionalDiscount(body: Record<string, unknown>, grossAmount: number): number {
  const rawValue = body.discountAmount;

  if (rawValue === undefined || rawValue === null || rawValue === "") {
    return 0;
  }

  const value = typeof rawValue === "number" ? rawValue : Number(rawValue);

  if (!Number.isFinite(value) || value < 0) {
    throw new Error("discountAmount must be a valid amount");
  }

  if (value >= grossAmount) {
    throw new Error("Discount must be less than the invoice amount");
  }

  return value;
}

function getRequiredDate(body: Record<string, unknown>, key: string): Date {
  const rawValue = body[key];

  if (typeof rawValue !== "string" || rawValue.trim() === "") {
    throw new Error(`${key} is required`);
  }

  const date = new Date(`${rawValue.trim()}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`${key} must be a valid date`);
  }

  return date;
}

export async function GET(request: Request) {
  try {
    const currentUser = await getRequiredCurrentUser();

    if (!isAllowedInvoiceUser(currentUser.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const city = searchParams.get("city") || "All";
    const stage = searchParams.get("stage") || "All";
    const status = searchParams.get("status") || "All";

    const requestedPage = Number(searchParams.get("page") || "1");
    const requestedLimit = Number(searchParams.get("limit") || "10");

    const page =
      Number.isFinite(requestedPage) && requestedPage > 0 ? Math.floor(requestedPage) : 1;

    const limit =
      Number.isFinite(requestedLimit) && requestedLimit > 0
        ? Math.min(Math.floor(requestedLimit), 50)
        : 10;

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
      if (!INVOICE_PAGE_STAGES.includes(stage as PipelineStage)) {
        return NextResponse.json(
          { error: "Invalid invoice stage filter" },
          { status: 400 },
        );
      }

      customerWhere.currentStage = stage as PipelineStage;
    }

    if (search) {
      customerWhere.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          phone: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          projects: {
            some: {
              deletedAt: null,
              OR: [
                {
                  projectCode: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  projectName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            },
          },
        },
        {
          invoices: {
            some: {
              invoiceNumber: {
                contains: search,
                mode: "insensitive",
              },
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
          select: {
            id: true,
            name: true,
          },
        },

        quotations: {
          where: {
            deletedAt: null,
            status: { in: ["APPROVED", "SENT"] },
            isLatestVersion: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            id: true,
            quotationNumber: true,
            finalAmount: true,
            solarSystemQuotation: {
              select: {
                systemCapacity: true,
                systemSize: true,
              },
            },
            status: true,
          },
        },

        projects: {
          where: {
            deletedAt: null,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          include: {
            invoices: {
              where: {
                isLatestVersion: true,
              },
              orderBy: [
                {
                  version: "desc",
                },
                {
                  createdAt: "desc",
                },
              ],
              take: 1,
            },
            payments: {
              select: {
                id: true,
                amount: true,
                paymentMode: true,
                transactionId: true,
                receiptNumber: true,
                paidAt: true,
              },
              orderBy: {
                paidAt: "desc",
              },
            },
            quotation: {
              select: {
                finalAmount: true,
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
        project?.payments.reduce((total, p) => total + toNumber(p.amount), 0) ?? 0;
      const invoiceAmount = latestInvoice ? toNumber(latestInvoice.amount) : 0;
      const totalAmount = latestInvoice
        ? invoiceAmount
        : toNumber(project?.quotation?.finalAmount ?? latestQuotation?.finalAmount);
      const balanceAmount = Math.max(totalAmount - paidAmount, 0);

      const invoiceStatus: InvoiceDisplayStatus = latestInvoice
        ? getDerivedInvoiceStatus(latestInvoice.status, invoiceAmount, paidAmount)
        : "NOT_ENTERED";

      return {
        projectId: project?.id ?? null,
        projectCode: project?.projectCode ?? "—",
        projectName: project?.projectName ?? "—",

        systemKw: project
          ? toNumber(project.systemKw)
          : latestQuotation
            ? toNumber(
                latestQuotation.solarSystemQuotation?.systemCapacity ||
                  latestQuotation.solarSystemQuotation?.systemSize ||
                  0,
              )
            : 0,

        projectStatus: project?.status ?? null,

        customer: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          currentStage: customer.currentStage,
          city: customer.city,
        },

        quotation: latestQuotation
          ? {
              id: latestQuotation.id,
              quotationNumber: latestQuotation.quotationNumber,
              finalAmount: toNumber(latestQuotation.finalAmount),
              status: latestQuotation.status,
            }
          : null,

        invoice: latestInvoice
          ? {
              id: latestInvoice.id,
              invoiceNumber: latestInvoice.invoiceNumber,
              amount: invoiceAmount,
              discountAmount: toNumber(latestInvoice.discountAmount),
              invoiceDate: latestInvoice.invoiceDate,
              status: latestInvoice.status,
              displayStatus: invoiceStatus,
              createdAt: latestInvoice.createdAt,
              updatedAt: latestInvoice.updatedAt,
              payments: project?.payments ?? [],
            }
          : null,

        paidAmount,
        balanceAmount,
        invoiceStatus,
      };
    });

    const validStatuses: InvoiceDisplayStatus[] = [
      "NOT_ENTERED",
      "PENDING",
      "PARTIALLY_PAID",
      "PAID",
      "CANCELLED",
    ];

    if (status !== "All" && !validStatuses.includes(status as InvoiceDisplayStatus)) {
      return NextResponse.json(
        { error: "Invalid invoice status filter" },
        { status: 400 },
      );
    }

    /*
     * Default invoice page:
     * hide fully paid invoices.
     *
     * Fully paid invoices appear only when the
     * PAID option is selected.
     */
    const filteredRows =
      status === "All"
        ? invoiceRows.filter((row) => row.invoiceStatus !== "PAID")
        : invoiceRows.filter((row) => row.invoiceStatus === status);

    const totalCount = filteredRows.length;
    const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * limit;

    const paginatedRows = filteredRows.slice(startIndex, startIndex + limit);

    const summary = filteredRows.reduce(
      (acc, row) => {
        acc.totalProjects += 1;

        if (row.invoice) {
          acc.invoiceEntered += 1;
          acc.totalInvoiceAmount += row.invoice.amount;
          acc.totalPaidAmount += row.paidAmount;
          acc.totalBalanceAmount += row.balanceAmount;
        } else {
          acc.invoicePendingEntry += 1;
        }

        if (row.invoiceStatus === "PENDING") {
          acc.paymentPending += 1;
        }

        if (row.invoiceStatus === "PARTIALLY_PAID") {
          acc.partiallyPaid += 1;
        }

        if (row.invoiceStatus === "PAID") {
          acc.fullyPaid += 1;
        }

        if (row.invoiceStatus === "CANCELLED") {
          acc.cancelled += 1;
        }

        return acc;
      },
      {
        totalProjects: 0,
        invoiceEntered: 0,
        invoicePendingEntry: 0,
        paymentPending: 0,
        partiallyPaid: 0,
        fullyPaid: 0,
        cancelled: 0,
        totalInvoiceAmount: 0,
        totalPaidAmount: 0,
        totalBalanceAmount: 0,
      },
    );

    const cities = await prisma.city.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(
      serialize({
        invoices: paginatedRows,
        summary,
        cities,
        stages: INVOICE_PAGE_STAGES,
        statuses: validStatuses,
        pagination: {
          page: safePage,
          limit,
          totalCount,
          totalPages,
        },
      }),
    );
  } catch (error) {
    const authError = authErrorResponse(error);

    if (authError) {
      return authError;
    }

    console.error("GET /api/invoices error:", error);

    return NextResponse.json({ error: "Failed to load invoices" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await getRequiredCurrentUser();

    if (!isAllowedInvoiceUser(currentUser.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body: unknown = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const projectId = getRequiredString(body, "projectId");
    const invoiceNumber = getRequiredString(body, "invoiceNumber");
    const amount = getRequiredPositiveAmount(body, "amount");
    const discountAmount = getOptionalDiscount(body, amount);
    const finalAmount = Math.round((amount - discountAmount) * 100) / 100;
    const invoiceDate = getRequiredDate(body, "invoiceDate");

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        deletedAt: null,
        customer: {
          deletedAt: null,
          currentStage: {
            in: INVOICE_PAGE_STAGES,
          },
        },
      },
      select: {
        id: true,
        customerId: true,
        customer: {
          select: {
            id: true,
            currentStage: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        {
          error: "Invoice can be entered only for a valid invoice-stage project",
        },
        { status: 404 },
      );
    }

    const approvedQuotation = await prisma.quotation.findFirst({
      where: {
        customerId: project.customerId,
        deletedAt: null,
        status: { in: ["APPROVED", "SENT"] },
        isLatestVersion: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
      },
    });

    if (!approvedQuotation) {
      return NextResponse.json(
        {
          error: "This customer does not have an approved quotation",
        },
        { status: 400 },
      );
    }

    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        projectId: project.id,
        isLatestVersion: true,
      },
      select: {
        id: true,
      },
    });

    if (existingInvoice) {
      return NextResponse.json(
        {
          error: "Invoice already exists. Use update instead.",
        },
        { status: 409 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // const invoiceAmount = new Prisma.Decimal(amount);
      const invoiceAmount = new Prisma.Decimal(finalAmount);
      const paidAgg = await tx.payment.aggregate({
        where: { projectId: project.id },
        _sum: { amount: true },
      });
      const alreadyPaid = paidAgg._sum.amount ?? new Prisma.Decimal(0);
      if (alreadyPaid.greaterThan(invoiceAmount)) {
        throw new Error(
          `Invoice amount cannot be less than the ₹${alreadyPaid.toString()} already paid`,
        );
      }
      const startStatus = alreadyPaid.greaterThanOrEqualTo(invoiceAmount)
        ? InvoiceStatus.PAID
        : alreadyPaid.greaterThan(0)
          ? InvoiceStatus.PARTIALLY_PAID
          : InvoiceStatus.PENDING;

      const invoice = await tx.invoice.create({
        data: {
          projectId: project.id,
          customerId: project.customerId,
          quotationId: approvedQuotation.id,
          invoiceNumber,
          amount: invoiceAmount,
          discountAmount: new Prisma.Decimal(discountAmount),
          invoiceDate,
          status: startStatus,
          version: 1,
          isLatestVersion: true,
        },
      });

      const fromStage = project.customer.currentStage;

      if (fromStage === PipelineStage.QUOTATION_APPROVED) {
        await tx.customer.update({
          where: {
            id: project.customerId,
          },
          data: {
            currentStage: PipelineStage.INVOICE_GENERATED,
          },
        });

        await tx.pipelineHistory.create({
          data: {
            customerId: project.customerId,
            fromStage,
            toStage: PipelineStage.INVOICE_GENERATED,
            changedById: currentUser.id,
            note: `Invoice ${invoiceNumber} generated.`,
          },
        });

        await tx.leadActivity.create({
          data: {
            leadId: project.customerId,
            userId: currentUser.id,
            action: "STAGE_CHANGED",
            fromStage,
            toStage: PipelineStage.INVOICE_GENERATED,
            notes: `Invoice ${invoiceNumber} generated.`,
          },
        });
      }

      return invoice;
    });

    return NextResponse.json(serialize({ invoice: result }), { status: 201 });
  } catch (error) {
    const authError = authErrorResponse(error);

    if (authError) {
      return authError;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Invoice number already exists" },
        { status: 409 },
      );
    }

    if (error instanceof Error) {
      console.error("POST /api/invoices error:", error);

      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("POST /api/invoices error:", error);

    return NextResponse.json({ error: "Failed to save invoice" }, { status: 500 });
  }
}
