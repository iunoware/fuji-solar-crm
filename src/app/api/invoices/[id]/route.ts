// import { InvoiceStatus, Prisma, UserRole } from "@prisma/client";
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { getRequiredCurrentUser } from "@/lib/current-user";

// export const dynamic = "force-dynamic";

// function serialize(data: unknown) {
//   return JSON.parse(JSON.stringify(data));
// }

// function authErrorResponse(error: unknown) {
//   if (error instanceof Error && error.message === "UNAUTHORIZED") {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   return null;
// }

// function isAllowedInvoiceUser(role: UserRole) {
//   return role === UserRole.SUPER_ADMIN || role === UserRole.CITY_ADMIN;
// }

// function isRecord(value: unknown): value is Record<string, unknown> {
//   return typeof value === "object" && value !== null;
// }

// function getRequiredString(body: Record<string, unknown>, key: string) {
//   const value = body[key];

//   if (typeof value !== "string" || value.trim() === "") {
//     throw new Error(`${key} is required`);
//   }

//   return value.trim();
// }

// function getRequiredPositiveAmount(body: Record<string, unknown>, key: string) {
//   const rawValue = body[key];
//   const value =
//     typeof rawValue === "number"
//       ? rawValue
//       : typeof rawValue === "string"
//         ? Number(rawValue)
//         : NaN;

//   if (!Number.isFinite(value) || value <= 0) {
//     throw new Error(`${key} must be a valid amount`);
//   }

//   return value;
// }

// function getRequiredDate(body: Record<string, unknown>, key: string) {
//   const rawValue = body[key];

//   if (typeof rawValue !== "string" || rawValue.trim() === "") {
//     throw new Error(`${key} is required`);
//   }

//   const date = new Date(`${rawValue}T00:00:00`);

//   if (Number.isNaN(date.getTime())) {
//     throw new Error(`${key} must be a valid date`);
//   }

//   return date;
// }

// function toNumber(value: Prisma.Decimal | number | string | null | undefined) {
//   if (value === null || value === undefined) return 0;
//   return Number(value);
// }

// function getInvoiceStatus(amount: number, paidAmount: number) {
//   if (paidAmount <= 0) return InvoiceStatus.PENDING;
//   if (paidAmount >= amount) return InvoiceStatus.PAID;
//   return InvoiceStatus.PARTIALLY_PAID;
// }

// export async function PATCH(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const currentUser = await getRequiredCurrentUser();

//     if (!isAllowedInvoiceUser(currentUser.role)) {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     const { id } = await params;
//     const body = await request.json();

//     if (!isRecord(body)) {
//       return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
//     }

//     const invoiceNumber = getRequiredString(body, "invoiceNumber");
//     const amount = getRequiredPositiveAmount(body, "amount");
//     const invoiceDate = getRequiredDate(body, "invoiceDate");

//     const invoice = await prisma.invoice.findUnique({
//       where: {
//         id,
//       },
//       include: {
//         payments: {
//           select: {
//             amount: true,
//           },
//         },
//         project: {
//           include: {
//             customer: {
//               select: {
//                 cityId: true,
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!invoice) {
//       return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
//     }

//     if (
//       currentUser.role === UserRole.CITY_ADMIN &&
//       invoice.project.customer.cityId !== currentUser.cityId
//     ) {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     const paidAmount = invoice.payments.reduce(
//       (total, payment) => total + toNumber(payment.amount),
//       0,
//     );

//     const status = getInvoiceStatus(amount, paidAmount);

//     const updatedInvoice = await prisma.invoice.update({
//       where: {
//         id,
//       },
//       data: {
//         invoiceNumber,
//         amount: new Prisma.Decimal(amount),
//         invoiceDate,
//         status,
//       },
//     });

//     return NextResponse.json(serialize({ invoice: updatedInvoice }));
//   } catch (error) {
//     const authError = authErrorResponse(error);
//     if (authError) return authError;

//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
//       return NextResponse.json(
//         { error: "Invoice number already exists" },
//         { status: 409 },
//       );
//     }

//     if (error instanceof Error) {
//       return NextResponse.json({ error: error.message }, { status: 400 });
//     }

//     console.error("PATCH /api/invoices/[id] error:", error);

//     return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 });
//   }
// }

import { InvoiceStatus, Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { getRequiredCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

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

function toNumber(value: Prisma.Decimal | number | string | null | undefined) {
  if (value === null || value === undefined) {
    return 0;
  }

  return Number(value);
}

function getInvoiceStatus(amount: number, paidAmount: number) {
  if (paidAmount <= 0) {
    return InvoiceStatus.PENDING;
  }

  if (paidAmount >= amount) {
    return InvoiceStatus.PAID;
  }

  return InvoiceStatus.PARTIALLY_PAID;
}

export async function PATCH(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const currentUser = await getRequiredCurrentUser();

    if (!isAllowedInvoiceUser(currentUser.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const invoiceNumber = getRequiredString(body, "invoiceNumber");

    const amount = getRequiredPositiveAmount(body, "amount");

    const invoiceDate = getRequiredDate(body, "invoiceDate");

    const invoice = await prisma.invoice.findUnique({
      where: {
        id,
      },
      include: {
        payments: {
          select: {
            amount: true,
          },
        },
<<<<<<< HEAD
=======
        customer: {
          select: {
            cityId: true,
          },
        },
        project: {
          include: {
            customer: {
              select: {
                cityId: true,
              },
            },
          },
        },
>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

<<<<<<< HEAD
=======
    const cityId = invoice.project?.customer?.cityId ?? invoice.customer?.cityId;

    if (
      currentUser.role === UserRole.CITY_ADMIN &&
      cityId !== currentUser.cityId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

>>>>>>> 9c6093146e80c008664481debf96eca28d981f22
    const paidAmount = invoice.payments.reduce(
      (total, payment) => total + toNumber(payment.amount),
      0,
    );

    const status = getInvoiceStatus(amount, paidAmount);

    const updatedInvoice = await prisma.invoice.update({
      where: {
        id,
      },
      data: {
        invoiceNumber,
        amount: new Prisma.Decimal(amount),
        invoiceDate,
        status,
      },
    });

    return NextResponse.json(
      serialize({
        invoice: updatedInvoice,
      }),
    );
  } catch (error) {
    const authError = authErrorResponse(error);

    if (authError) {
      return authError;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        {
          error: "Invoice number already exists",
        },
        { status: 409 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("PATCH /api/invoices/[id] error:", error);

    return NextResponse.json(
      {
        error: "Failed to update invoice",
      },
      { status: 500 },
    );
  }
}
