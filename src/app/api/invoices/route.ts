import { InvoiceStatus, PipelineStage, Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

const INVOICE_PAGE_STAGES: PipelineStage[] = [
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

    if (currentUser.role === UserRole.CITY_ADMIN) {
      if (!currentUser.cityId) {
        return NextResponse.json(
          { error: "City admin is not assigned to a city" },
          { status: 403 },
        );
      }

      customerWhere.cityId = currentUser.cityId;
    } else if (city !== "All") {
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

    const projectWhere: Prisma.ProjectWhereInput = {
      deletedAt: null,
      customer: customerWhere,
    };

    if (search) {
      projectWhere.OR = [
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
        {
          customer: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          customer: {
            phone: {
              contains: search,
              mode: "insensitive",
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

    const projects = await prisma.project.findMany({
      where: projectWhere,
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            currentStage: true,
            city: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        quotations: {
          where: {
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
            status: true,
          },
        },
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
    });

    const invoiceRows = projects.map((project) => {
      const latestInvoice = project.invoices[0] || null;
      const latestQuotation = project.quotations[0] || null;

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
        projectId: project.id,
        projectCode: project.projectCode,
        projectName: project.projectName,
        systemKw: toNumber(project.systemKw),
        projectStatus: project.status,
        customer: project.customer,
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
        ? invoiceRows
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

        if (row.invoiceStatus === "PENDING") acc.paymentPending += 1;
        if (row.invoiceStatus === "PARTIALLY_PAID") acc.partiallyPaid += 1;
        if (row.invoiceStatus === "PAID") acc.fullyPaid += 1;
        if (row.invoiceStatus === "CANCELLED") acc.cancelled += 1;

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
      where:
        currentUser.role === UserRole.CITY_ADMIN
          ? {
              id: currentUser.cityId || undefined,
            }
          : {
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
    if (authError) return authError;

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

    const projectId = getRequiredString(body, "projectId");
    const invoiceNumber = getRequiredString(body, "invoiceNumber");
    const amount = getRequiredPositiveAmount(body, "amount");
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
      include: {
        customer: {
          select: {
            cityId: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Invoice can be entered only for invoice-stage projects" },
        { status: 404 },
      );
    }

    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      project.customer.cityId !== currentUser.cityId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        projectId,
        isLatestVersion: true,
      },
      select: {
        id: true,
      },
    });

    if (existingInvoice) {
      return NextResponse.json(
        { error: "Invoice already exists. Use update instead." },
        { status: 409 },
      );
    }

    const invoice = await prisma.invoice.create({
      data: {
        projectId,
        invoiceNumber,
        amount: new Prisma.Decimal(amount),
        invoiceDate,
        status: InvoiceStatus.PENDING,
      },
    });

    return NextResponse.json(serialize({ invoice }), { status: 201 });
  } catch (error) {
    const authError = authErrorResponse(error);
    if (authError) return authError;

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
