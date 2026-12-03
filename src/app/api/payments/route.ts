// src\app\api\payments\route.ts

import {
  ActivityAction,
  InvoiceStatus,
  PaymentMode,
  PipelineStage,
  Prisma,
  UserRole,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { ProjectStatus } from "@prisma/client";
import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

const PAYMENT_MODES = [
  PaymentMode.CASH,
  PaymentMode.BANK_TRANSFER,
  PaymentMode.UPI,
  PaymentMode.CHEQUE,
];

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: error.message,
      },
      {
        status: error.status,
      },
    );
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        {
          error: "Forbidden",
        },
        {
          status: 403,
        },
      );
    }
  }

  return null;
}

function readJsonObject(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Invalid request body");
  }

  return body as Record<string, unknown>;
}

function readRequiredString(value: unknown, fieldName: string, maxLength = 255) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  const trimmed = value.trim();

  if (trimmed.length > maxLength) {
    throw new ApiError(400, `${fieldName} cannot exceed ${maxLength} characters`);
  }

  return trimmed;
}

function readOptionalString(value: unknown, fieldName: string, maxLength = 255) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new ApiError(400, `${fieldName} must be a string`);
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.length > maxLength) {
    throw new ApiError(400, `${fieldName} cannot exceed ${maxLength} characters`);
  }

  return trimmed;
}

function readPaymentMode(value: unknown) {
  if (typeof value !== "string" || !PAYMENT_MODES.includes(value as PaymentMode)) {
    throw new ApiError(400, "Invalid payment mode");
  }

  return value as PaymentMode;
}

function readAmount(value: unknown) {
  const rawValue =
    typeof value === "number" || typeof value === "string" ? String(value).trim() : "";

  if (!rawValue) {
    throw new ApiError(400, "Payment amount is required");
  }

  const amount = Number(rawValue);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(400, "Payment amount must be greater than zero");
  }

  if (amount > 9999999999.99) {
    throw new ApiError(400, "Payment amount is too large");
  }

  return new Prisma.Decimal(amount.toFixed(2));
}

function readPaidAt(value: unknown) {
  const paidAtValue = readRequiredString(value, "Paid date");

  const paidAt = new Date(`${paidAtValue}T00:00:00.000Z`);

  if (Number.isNaN(paidAt.getTime())) {
    throw new ApiError(400, "Invalid paid date");
  }

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  if (paidAt > today) {
    throw new ApiError(400, "Paid date cannot be in the future");
  }

  return paidAt;
}

async function getPaymentsUser() {
  const currentUser = await getRequiredCurrentUser();

  const user = await prisma.user.findUnique({
    where: {
      id: currentUser.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
      isActive: true,
      deletedAt: true,
      city: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!user || !user.isActive || user.deletedAt) {
    throw new ApiError(401, "Unauthorized");
  }

  if (
    user.role !== UserRole.SUPER_ADMIN &&
    user.role !== UserRole.MANAGER &&
    user.role !== UserRole.CITY_ADMIN
  ) {
    throw new ApiError(
      403,
      "Payments can be accessed only by Super Admin and City Admin",
    );
  }

  return user;
}

/*
async function findAccessibleInvoice(invoiceId: string) {
  return prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      isLatestVersion: true,
      status: {
        not: InvoiceStatus.CANCELLED,
      },
      project: {
        deletedAt: null,
        customer: {
          deletedAt: null,
        },
      },
    },
    include: {
      payments: {
        select: {
          id: true,
          amount: true,
        },
      },
      project: {
        include: {
          customer: true,
        },
      },
    },
  });
}

function sumPayments(payments: Array<{ amount: Prisma.Decimal }>) {
  return payments.reduce(
    (sum, payment) => sum.plus(payment.amount),
    new Prisma.Decimal(0),
  );
}

function getNextInvoiceStatus(invoiceAmount: Prisma.Decimal, paidAmount: Prisma.Decimal) {
  if (paidAmount.greaterThanOrEqualTo(invoiceAmount)) {
    return InvoiceStatus.PAID;
  }

  if (paidAmount.greaterThan(0)) {
    return InvoiceStatus.PARTIALLY_PAID;
  }

  return InvoiceStatus.PENDING;
}

async function syncInvoiceAfterPayment(
  tx: Prisma.TransactionClient,
  invoiceId: string,
  userId: string,
) {
  const invoice = await tx.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    include: {
      payments: {
        select: {
          amount: true,
        },
      },
      customer: true,
      project: {
        include: {
          customer: true,
        },
      },
    },
  });

  if (!invoice) {
    throw new ApiError(404, "Invoice not found");
  }

  const paidAmount = sumPayments(invoice.payments);

  const nextStatus = getNextInvoiceStatus(invoice.amount, paidAmount);

  const updatedInvoice = await tx.invoice.update({
    where: {
      id: invoice.id,
    },
    data: {
      status: nextStatus,
    },
  });

  const customer = invoice.project?.customer ?? invoice.customer;

  if (!customer) {
    throw new ApiError(404, "Customer not found");
  }

  if (
    nextStatus === InvoiceStatus.PAID &&
    customer.currentStage === PipelineStage.INVOICE_GENERATED
  ) {
    await tx.customer.update({
      where: {
        id: customer.id,
      },
      data: {
        currentStage: PipelineStage.PAYMENT_RECEIVED,
      },
    });

    await tx.pipelineHistory.create({
      data: {
        customerId: customer.id,
        fromStage: PipelineStage.INVOICE_GENERATED,
        toStage: PipelineStage.PAYMENT_RECEIVED,
        changedById: userId,
        note: "Payment fully received from payments page",
      },
    });
  }

  return updatedInvoice;
}

async function getFullInvoice(invoiceId: string) {
  return prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    include: {
      payments: {
        orderBy: {
          paidAt: "desc",
        },
      },
      project: {
        select: {
          id: true,
          projectName: true,
          projectCode: true,
          systemKw: true,
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
              address: true,
              currentStage: true,
              city: {
                select: {
                  id: true,
                  name: true,
                },
              },
              channelPartner: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function GET() {
  try {
    const user = await getPaymentsUser();

    const invoices = await prisma.invoice.findMany({
      where: {
        isLatestVersion: true,
        status: {
          not: InvoiceStatus.CANCELLED,
        },
        project: {
          deletedAt: null,
          customer: {
            deletedAt: null,
          },
        },
      },
      include: {
        payments: {
          orderBy: {
            paidAt: "desc",
          },
        },
        project: {
          select: {
            id: true,
            projectName: true,
            projectCode: true,
            systemKw: true,
            customer: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                address: true,
                currentStage: true,
                city: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                channelPartner: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const partnerMap = new Map<
      string,
      {
        id: string;
        name: string;
      }
    >();

    invoices.forEach((invoice) => {
      const partner = invoice.project?.customer.channelPartner;

      if (partner) {
        partnerMap.set(partner.id, partner);
      }
    });

    return NextResponse.json(
      serialize({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          cityId: user.cityId,
          city: user.city,
        },
        invoices,
        channelPartners: Array.from(partnerMap.values()).sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      }),
    );
  } catch (error: unknown) {
    const response = errorResponse(error);

    if (response) {
      return response;
    }

    console.error("GET /api/payments error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getPaymentsUser();

    const body = readJsonObject(await request.json());

    const invoiceId = readRequiredString(body.invoiceId, "Invoice ID");

    const amount = readAmount(body.amount);

    const paymentMode = readPaymentMode(body.paymentMode);

    const transactionId = readOptionalString(body.transactionId, "Transaction ID", 255);

    const receiptNumber = readRequiredString(body.receiptNumber, "Receipt Number", 100);

    const paidAt = readPaidAt(body.paidAt);

    if (paymentMode !== PaymentMode.CASH && !transactionId) {
      throw new ApiError(400, "Transaction ID is required for non-cash payments");
    }

    const invoice = await findAccessibleInvoice(invoiceId);

    if (!invoice) {
      throw new ApiError(404, "Invoice not found");
    }

    const paidAmount = sumPayments(invoice.payments);

    const balanceAmount = invoice.amount.minus(paidAmount);

    if (balanceAmount.lessThanOrEqualTo(0)) {
      throw new ApiError(400, "This invoice is already fully paid");
    }

    if (amount.greaterThan(balanceAmount.plus(new Prisma.Decimal("0.01")))) {
      throw new ApiError(400, "Payment amount cannot exceed pending balance");
    }

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount,
          paymentMode,
          transactionId,
          receiptNumber,
          paidAt,
        },
      });

      const updatedInvoice = await syncInvoiceAfterPayment(tx, invoice.id, user.id);

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Payment",
          entityId: payment.id,
          action: ActivityAction.CREATE,
          oldData: Prisma.JsonNull,
          newData: serialize(payment),
          metadata: {
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            updatedInvoiceStatus: updatedInvoice.status,
          },
        },
      });

      return {
        payment,
        invoice: updatedInvoice,
      };
    });

    const fullInvoice = await getFullInvoice(invoice.id);

    return NextResponse.json(
      serialize({
        message: "Payment added successfully",
        payment: result.payment,
        invoice: fullInvoice,
      }),
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    const response = errorResponse(error);

    if (response) {
      return response;
    }

    console.error("POST /api/payments error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getPaymentsUser();

    const body = readJsonObject(await request.json());

    const paymentId = readRequiredString(body.paymentId, "Payment ID");

    const amount = readAmount(body.amount);

    const paymentMode = readPaymentMode(body.paymentMode);

    const transactionId = readOptionalString(body.transactionId, "Transaction ID", 255);

    const receiptNumber = readRequiredString(body.receiptNumber, "Receipt Number", 100);

    const paidAt = readPaidAt(body.paidAt);

    if (paymentMode !== PaymentMode.CASH && !transactionId) {
      throw new ApiError(400, "Transaction ID is required for non-cash payments");
    }

    const existingPayment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        invoice: {
          status: {
            not: InvoiceStatus.CANCELLED,
          },
          project: {
            deletedAt: null,
            customer: {
              deletedAt: null,
            },
          },
        },
      },
      include: {
        invoice: {
          include: {
            payments: {
              select: {
                id: true,
                amount: true,
              },
            },
            project: {
              include: {
                customer: true,
              },
            },
          },
        },
      },
    });

    if (!existingPayment) {
      throw new ApiError(404, "Payment not found");
    }

    const paidWithoutCurrentPayment = existingPayment.invoice.payments.reduce(
      (sum, payment) => {
        if (payment.id === existingPayment.id) {
          return sum;
        }

        return sum.plus(payment.amount);
      },
      new Prisma.Decimal(0),
    );

    const maxAllowedAmount = existingPayment.invoice.amount.minus(
      paidWithoutCurrentPayment,
    );

    if (amount.greaterThan(maxAllowedAmount.plus(new Prisma.Decimal("0.01")))) {
      throw new ApiError(400, "Payment amount cannot exceed pending balance");
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: {
          id: existingPayment.id,
        },
        data: {
          amount,
          paymentMode,
          transactionId,
          receiptNumber,
          paidAt,
        },
      });

      const updatedInvoice = await syncInvoiceAfterPayment(
        tx,
        existingPayment.invoiceId,
        user.id,
      );

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Payment",
          entityId: updatedPayment.id,
          action: ActivityAction.UPDATE,
          oldData: serialize(existingPayment),
          newData: serialize(updatedPayment),
          metadata: {
            invoiceId: existingPayment.invoiceId,
            invoiceNumber: existingPayment.invoice.invoiceNumber,
            updatedInvoiceStatus: updatedInvoice.status,
          },
        },
      });

      return {
        payment: updatedPayment,
        invoice: updatedInvoice,
      };
    });

    const fullInvoice = await getFullInvoice(existingPayment.invoiceId);

    return NextResponse.json(
      serialize({
        message: "Payment updated successfully",
        payment: result.payment,
        invoice: fullInvoice,
      }),
    );
  } catch (error: unknown) {
    const response = errorResponse(error);

    if (response) {
      return response;
    }

    console.error("PATCH /api/payments error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
*/

// changes for payments to make with quotations

const PAYABLE_STAGES: PipelineStage[] = [
  PipelineStage.QUOTATION_APPROVED,
  PipelineStage.INVOICE_GENERATED,
  PipelineStage.PAYMENT_RECEIVED,
  PipelineStage.INSTALLATION_IN_PROGRESS,
  PipelineStage.INSTALLATION_COMPLETED,
  PipelineStage.RECONCILIATION_PENDING,
];

const projectSelect = {
  id: true,
  projectName: true,
  projectCode: true,
  systemKw: true,
  customer: {
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      address: true,
      currentStage: true,
      city: { select: { id: true, name: true } },
      channelPartner: { select: { id: true, name: true } },
    },
  },
  quotation: { select: { quotationNumber: true, finalAmount: true } },
  invoices: {
    where: { isLatestVersion: true, status: { not: InvoiceStatus.CANCELLED } },
    orderBy: { createdAt: "desc" as const },
    take: 1,
  },
  payments: { orderBy: { paidAt: "desc" as const } },
} satisfies Prisma.ProjectSelect;

type ProjectRow = Prisma.ProjectGetPayload<{ select: typeof projectSelect }>;

function sumPayments(payments: Array<{ amount: Prisma.Decimal }>) {
  return payments.reduce((sum, p) => sum.plus(p.amount), new Prisma.Decimal(0));
}

// Total = invoice amount if invoice exists, else quotation final amount
function getTotal(project: ProjectRow) {
  const invoice = project.invoices[0];
  if (invoice) return invoice.amount;
  if (project.quotation) return project.quotation.finalAmount;
  return new Prisma.Decimal(0);
}

function withMoney(project: ProjectRow) {
  const total = getTotal(project);
  const paid = sumPayments(project.payments);
  const balance = Prisma.Decimal.max(total.minus(paid), 0);

  return {
    ...project,
    totalAmount: total.toString(),
    paidAmount: paid.toString(),
    balanceAmount: balance.toString(),
  };
}

const accessibleProjectWhere = {
  deletedAt: null,
  customer: { deletedAt: null },
} satisfies Prisma.ProjectWhereInput;

async function getProjectRow(projectId: string) {
  return prisma.project.findFirst({
    where: { id: projectId, ...accessibleProjectWhere },
    select: projectSelect,
  });
}

function getNextInvoiceStatus(invoiceAmount: Prisma.Decimal, paidAmount: Prisma.Decimal) {
  if (paidAmount.greaterThanOrEqualTo(invoiceAmount)) return InvoiceStatus.PAID;
  if (paidAmount.greaterThan(0)) return InvoiceStatus.PARTIALLY_PAID;
  return InvoiceStatus.PENDING;
}

// After any payment change: update the latest invoice status (if there is one)
async function syncInvoice(
  tx: Prisma.TransactionClient,
  projectId: string,
  userId: string,
) {
  const project = await tx.project.findUnique({
    where: { id: projectId },
    include: {
      customer: true,
      payments: { select: { amount: true } },
      invoices: {
        where: { isLatestVersion: true, status: { not: InvoiceStatus.CANCELLED } },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!project) throw new ApiError(404, "Project not found");

  const invoice = project.invoices[0];
  if (!invoice) return null;

  const status = getNextInvoiceStatus(invoice.amount, sumPayments(project.payments));

  await tx.invoice.update({ where: { id: invoice.id }, data: { status } });

  if (
    status === InvoiceStatus.PAID &&
    project.customer.currentStage === PipelineStage.INVOICE_GENERATED
  ) {
    await tx.customer.update({
      where: { id: project.customerId },
      data: { currentStage: PipelineStage.PAYMENT_RECEIVED },
    });

    await tx.pipelineHistory.create({
      data: {
        customerId: project.customerId,
        fromStage: PipelineStage.INVOICE_GENERATED,
        toStage: PipelineStage.PAYMENT_RECEIVED,
        changedById: userId,
        note: "Payment fully received from payments page",
      },
    });
  }

  return status;
}

export async function GET() {
  try {
    const user = await getPaymentsUser();

    // Table: projects that have a payment or an invoice
    const listed = await prisma.project.findMany({
      where: {
        ...accessibleProjectWhere,
        OR: [
          { payments: { some: {} } },
          {
            invoices: {
              some: { isLatestVersion: true, status: { not: InvoiceStatus.CANCELLED } },
            },
          },
        ],
      },
      select: projectSelect,
      orderBy: { createdAt: "desc" },
    });

    // Add Payment picker: projects with a quotation and balance left
    const payable = await prisma.project.findMany({
      where: {
        ...accessibleProjectWhere,
        status: ProjectStatus.ACTIVE,
        quotationId: { not: null },
        customer: { deletedAt: null, currentStage: { in: PAYABLE_STAGES } },
      },
      select: projectSelect,
      orderBy: { createdAt: "desc" },
    });

    const projects = listed.map(withMoney);
    const payableProjects = payable
      .map(withMoney)
      .filter((p) => Number(p.balanceAmount) > 0.01);

    const partnerMap = new Map<string, { id: string; name: string }>();
    projects.forEach((p) => {
      const partner = p.customer.channelPartner;
      if (partner) partnerMap.set(partner.id, partner);
    });

    return NextResponse.json(
      serialize({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          cityId: user.cityId,
          city: user.city,
        },
        projects,
        payableProjects,
        channelPartners: Array.from(partnerMap.values()).sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      }),
    );
  } catch (error: unknown) {
    const response = errorResponse(error);
    if (response) return response;

    console.error("GET /api/payments error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getPaymentsUser();
    const body = readJsonObject(await request.json());

    const projectId = readRequiredString(body.projectId, "Project ID");
    const amount = readAmount(body.amount);
    const paymentMode = readPaymentMode(body.paymentMode);
    const transactionId = readOptionalString(body.transactionId, "Transaction ID", 255);
    const receiptNumber = readRequiredString(body.receiptNumber, "Receipt Number", 100);
    const paidAt = readPaidAt(body.paidAt);

    if (paymentMode !== PaymentMode.CASH && !transactionId) {
      throw new ApiError(400, "Transaction ID is required for non-cash payments");
    }

    const project = await getProjectRow(projectId);
    if (!project) throw new ApiError(404, "Project not found");

    const total = getTotal(project);
    if (total.lessThanOrEqualTo(0)) {
      throw new ApiError(400, "This project has no quotation or invoice amount");
    }

    const balance = total.minus(sumPayments(project.payments));
    if (balance.lessThanOrEqualTo(0)) {
      throw new ApiError(400, "This project is already fully paid");
    }

    if (amount.greaterThan(balance.plus(new Prisma.Decimal("0.01")))) {
      throw new ApiError(400, "Payment amount cannot exceed pending balance");
    }

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: { projectId, amount, paymentMode, transactionId, receiptNumber, paidAt },
      });

      const invoiceStatus = await syncInvoice(tx, projectId, user.id);

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Payment",
          entityId: created.id,
          action: ActivityAction.CREATE,
          oldData: Prisma.JsonNull,
          newData: serialize(created),
          metadata: { projectId, projectCode: project.projectCode, invoiceStatus },
        },
      });

      return created;
    });

    const updated = await getProjectRow(projectId);

    return NextResponse.json(
      serialize({
        message: "Payment added successfully",
        payment,
        project: updated ? withMoney(updated) : null,
      }),
      { status: 201 },
    );
  } catch (error: unknown) {
    const response = errorResponse(error);
    if (response) return response;

    console.error("POST /api/payments error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getPaymentsUser();
    const body = readJsonObject(await request.json());

    const paymentId = readRequiredString(body.paymentId, "Payment ID");
    const amount = readAmount(body.amount);
    const paymentMode = readPaymentMode(body.paymentMode);
    const transactionId = readOptionalString(body.transactionId, "Transaction ID", 255);
    const receiptNumber = readRequiredString(body.receiptNumber, "Receipt Number", 100);
    const paidAt = readPaidAt(body.paidAt);

    if (paymentMode !== PaymentMode.CASH && !transactionId) {
      throw new ApiError(400, "Transaction ID is required for non-cash payments");
    }

    const existing = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!existing || !existing.projectId) throw new ApiError(404, "Payment not found");

    const projectId = existing.projectId;

    const project = await getProjectRow(projectId);
    if (!project) throw new ApiError(404, "Project not found");

    const paidWithoutThis = sumPayments(
      project.payments.filter((p) => p.id !== existing.id),
    );
    const maxAllowed = getTotal(project).minus(paidWithoutThis);

    if (amount.greaterThan(maxAllowed.plus(new Prisma.Decimal("0.01")))) {
      throw new ApiError(400, "Payment amount cannot exceed pending balance");
    }

    const payment = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: existing.id },
        data: { amount, paymentMode, transactionId, receiptNumber, paidAt },
      });

      const invoiceStatus = await syncInvoice(tx, projectId, user.id);

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Payment",
          entityId: updatedPayment.id,
          action: ActivityAction.UPDATE,
          oldData: serialize(existing),
          newData: serialize(updatedPayment),
          metadata: { projectId, projectCode: project.projectCode, invoiceStatus },
        },
      });

      return updatedPayment;
    });

    const updated = await getProjectRow(projectId);

    return NextResponse.json(
      serialize({
        message: "Payment updated successfully",
        payment,
        project: updated ? withMoney(updated) : null,
      }),
    );
  } catch (error: unknown) {
    const response = errorResponse(error);
    if (response) return response;

    console.error("PATCH /api/payments error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
