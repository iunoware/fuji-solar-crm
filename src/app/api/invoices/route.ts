import { InvoiceStatus, PipelineStage, ProjectStatus, Prisma, UserRole } from "@prisma/client";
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
  return role === UserRole.SUPER_ADMIN || role === UserRole.CITY_ADMIN;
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

function getRequiredString(body: Record<string, unknown>, key: string) {
  const value = body[key];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${key} is required`);
  }

  return value.trim();
}

function getRequiredPositiveAmount(body: Record<string, unknown>, key: string) {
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

function getRequiredDate(body: Record<string, unknown>, key: string) {
  const rawValue = body[key];

  if (typeof rawValue !== "string" || rawValue.trim() === "") {
    throw new Error(`${key} is required`);
  }

  const date = new Date(`${rawValue}T00:00:00`);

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

    const page = Math.max(Number(searchParams.get("page") || "1"), 1);

    const limit = Math.min(Math.max(Number(searchParams.get("limit") || "10"), 1), 50);

    const customerWhere: Prisma.CustomerWhereInput = {
      deletedAt: null,
      currentStage: {
        in: INVOICE_PAGE_STAGES,
      },
    };

    // Both Super Admin and City Admin can filter and view every city.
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
            status: "APPROVED",
            isLatestVersion: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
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
<<<<<<< HEAD
            payments: {
              select: {
                id: true,
                amount: true,
                paymentMode: true,
                transactionId: true,
                receiptNumber: true,
                paidAt: true,
=======
            invoices: {
              where: {
                isLatestVersion: true,
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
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
              include: {
                payments: {
                  select: {
                    id: true,
                    amount: true,
                    paymentMode: true,
                    transactionId: true,
                    paidAt: true,
                  },
                  orderBy: {
                    paidAt: "desc",
                  },
                },
              },
            },
          },
        },
      },
    });

    const invoiceRows = customers.map((customer) => {
      const project = customer.projects[0] || null;
      const latestInvoice = project?.invoices[0] || null;
      const latestQuotation = customer.quotations[0] || null;

      const paidAmount =
        latestInvoice?.payments.reduce(
          (total, payment) => total + toNumber(payment.amount),
          0,
        ) || 0;

      const invoiceAmount = latestInvoice ? toNumber(latestInvoice.amount) : 0;

      const balanceAmount = Math.max(invoiceAmount - paidAmount, 0);

      const invoiceStatus: InvoiceDisplayStatus = latestInvoice
        ? getDerivedInvoiceStatus(latestInvoice.status, invoiceAmount, paidAmount)
        : "NOT_ENTERED";

      return {
        projectId: project?.id || `temp-${customer.id}`,
        projectCode: project?.projectCode || "—",
        projectName: project?.projectName || "—",
        systemKw: project ? toNumber(project.systemKw) : (latestQuotation ? toNumber(latestQuotation.systemKw) : 0),
        projectStatus: project?.status || "ACTIVE",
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
              invoiceDate: latestInvoice.invoiceDate,
              status: latestInvoice.status,
              displayStatus: invoiceStatus,
              createdAt: latestInvoice.createdAt,
              updatedAt: latestInvoice.updatedAt,
            }
          : null,
        paidAmount,
        balanceAmount,
        invoiceStatus,
      };
    });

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

    // Both roles receive all active cities.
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
        statuses: ["NOT_ENTERED", "PENDING", "PARTIALLY_PAID", "PAID", "CANCELLED"],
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

    const body = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

<<<<<<< HEAD
    const projectId = getRequiredString(body, "projectId");

=======
    const quotationId = getRequiredString(body, "quotationId");
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
    const invoiceNumber = getRequiredString(body, "invoiceNumber");

    const amount = getRequiredPositiveAmount(body, "amount");

    const invoiceDate = getRequiredDate(body, "invoiceDate");

    const quotation = await prisma.quotation.findFirst({
      where: {
        id: quotationId,
        deletedAt: null,
        status: "APPROVED",
      },
<<<<<<< HEAD
      select: {
        id: true,
=======
      include: {
        customer: true,
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
      },
    });

    if (!quotation) {
      return NextResponse.json(
<<<<<<< HEAD
        {
          error: "Invoice can be entered only for invoice-stage projects",
        },
=======
        { error: "Approved quotation not found" },
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
        { status: 404 },
      );
    }

<<<<<<< HEAD
=======
    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      quotation.customer.cityId !== currentUser.cityId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        quotationId,
        isLatestVersion: true,
      },
      select: {
        id: true,
      },
    });

    if (existingInvoice) {
      return NextResponse.json(
<<<<<<< HEAD
        {
          error: "Invoice already exists. Use update instead.",
        },
=======
        { error: "Invoice already exists for this quotation. Use update instead." },
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
        { status: 409 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Generate unique project code
      const projects = await tx.project.findMany({
        select: {
          projectCode: true,
        },
      });

      let nextNumber = projects.length + 1;
      let projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
      const existingCodes = new Set(projects.map((project) => project.projectCode));

      while (existingCodes.has(projectCode)) {
        nextNumber += 1;
        projectCode = `PROJ-${String(nextNumber).padStart(4, "0")}`;
      }

      const projectName = `${quotation.customerName} ${Number(
        quotation.systemKw,
      )}kW ${quotation.projectType || ""}`.trim();

      // 2. Create Project
      const project = await tx.project.create({
        data: {
          projectCode,
          projectName,
          systemKw: quotation.systemKw,
          status: "ACTIVE",
          customerId: quotation.customerId,
          quotationId: quotation.id,
          priority: "NORMAL",
          installationType: quotation.projectType,
          structureType: quotation.structureType,
          notes: quotation.notes || null,
        },
      });

      // 3. Create Invoice
      const invoice = await tx.invoice.create({
        data: {
          projectId: project.id,
          customerId: quotation.customerId,
          quotationId: quotation.id,
          invoiceNumber,
          amount: new Prisma.Decimal(amount),
          invoiceDate,
          status: InvoiceStatus.PENDING,
        },
      });

      // 4. Update Customer Stage
      const fromStage = quotation.customer.currentStage;
      await tx.customer.update({
        where: {
          id: quotation.customerId,
        },
        data: {
          currentStage: PipelineStage.INVOICE_GENERATED,
          convertedToProjectAt: new Date(),
        },
      });

      // 5. Create History and Logs
      await tx.pipelineHistory.create({
        data: {
          customerId: quotation.customerId,
          fromStage,
          toStage: PipelineStage.INVOICE_GENERATED,
          changedById: currentUser.id,
          note: `Invoice ${invoiceNumber} generated and Project ${projectCode} created from approved quotation.`,
        },
      });

      await tx.projectStatusHistory.create({
        data: {
          projectId: project.id,
          oldStatus: null,
          newStatus: ProjectStatus.ACTIVE,
          changedById: currentUser.id,
        },
      });

      return { invoice, project };
    });

    return NextResponse.json(serialize({ invoice: result.invoice }), { status: 201 });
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
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("POST /api/invoices error:", error);

    return NextResponse.json({ error: "Failed to save invoice" }, { status: 500 });
  }
}
