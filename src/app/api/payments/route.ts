import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { PaymentMode, InvoiceStatus, PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

// Dynamic auto-seeding logic if DB is empty
async function ensureSeedData() {
  const partnerCount = await prisma.channelPartner.count();
  if (partnerCount > 0) return;

  console.log("🌱 Database is empty of channel partners. Auto-seeding Payments module sample data...");

  // Get or create a city
  let city = await prisma.city.findFirst();
  if (!city) {
    city = await prisma.city.create({
      data: { name: "Chennai", isActive: true },
    });
  }

  // Get or create a user
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: "Super Admin",
        email: "admin@fujisolar.in",
        passwordHash: "$2a$10$Qj2wXq.kRzH63Jkly08B3eJ.jL2t4sQ4o9h4a.6oZ1O1o1o1o1o1o", // dummy
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
  }

  // 1. Create Channel Partners
  const cp1 = await prisma.channelPartner.create({
    data: {
      name: "Apex Solar Solutions",
      phone: "9876543210",
      email: "contact@apexsolar.in",
      address: "Anna Nagar, Chennai",
      commissionPercentage: 5.0,
      isActive: true,
    },
  });

  const cp2 = await prisma.channelPartner.create({
    data: {
      name: "SunPower Partners",
      phone: "9876543211",
      email: "info@sunpower.in",
      address: "KK Nagar, Madurai",
      commissionPercentage: 4.5,
      isActive: true,
    },
  });

  const cp3 = await prisma.channelPartner.create({
    data: {
      name: "Zenith Energy",
      phone: "9876543212",
      email: "deals@zenithenergy.in",
      address: "Gandhipuram, Coimbatore",
      commissionPercentage: 6.0,
      isActive: true,
    },
  });

  // 2. Create Customers
  const cust1 = await prisma.customer.create({
    data: {
      name: "Vikram Sharma",
      phone: "9000010001",
      email: "vikram@gmail.com",
      address: "12, Kasturi Rangan Road",
      cityId: city.id,
      assignedUserId: user.id,
      channelPartnerId: cp1.id,
      source: "CHANNEL_PARTNER",
      currentStage: PipelineStage.INVOICE_GENERATED,
    },
  });

  const cust2 = await prisma.customer.create({
    data: {
      name: "Meera Krishnan",
      phone: "9000010002",
      email: "meera@gmail.com",
      address: "45, Luz Church Road",
      cityId: city.id,
      assignedUserId: user.id,
      channelPartnerId: cp2.id,
      source: "CHANNEL_PARTNER",
      currentStage: PipelineStage.RECONCILIATION_PENDING,
    },
  });

  const cust3 = await prisma.customer.create({
    data: {
      name: "Ramesh Sundar",
      phone: "9000010003",
      email: "ramesh@gmail.com",
      address: "88, West Mada Street",
      cityId: city.id,
      assignedUserId: user.id,
      channelPartnerId: cp1.id,
      source: "CHANNEL_PARTNER",
      currentStage: PipelineStage.RECONCILIATION_PENDING,
    },
  });

  const cust4 = await prisma.customer.create({
    data: {
      name: "Aravind Swamy",
      phone: "9000010004",
      email: "aravind@gmail.com",
      address: "101, Harrington Road",
      cityId: city.id,
      assignedUserId: user.id,
      channelPartnerId: cp3.id,
      source: "CHANNEL_PARTNER",
      currentStage: PipelineStage.INVOICE_GENERATED,
    },
  });

  // 3. Create Projects
  const proj1 = await prisma.project.create({
    data: {
      customerId: cust1.id,
      projectCode: "PROJ-SHARMA-001",
      projectName: "Sharma 5kW Residential Standard",
      systemKw: 5.0,
      status: "ACTIVE",
    },
  });

  const proj2 = await prisma.project.create({
    data: {
      customerId: cust2.id,
      projectCode: "PROJ-KRISHNAN-002",
      projectName: "Krishnan 10kW Premium Solar",
      systemKw: 10.0,
      status: "ACTIVE",
    },
  });

  const proj3 = await prisma.project.create({
    data: {
      customerId: cust3.id,
      projectCode: "PROJ-SUNDAR-003",
      projectName: "Sundar 3kW Urban Compact",
      systemKw: 3.0,
      status: "ACTIVE",
    },
  });

  const proj4 = await prisma.project.create({
    data: {
      customerId: cust4.id,
      projectCode: "PROJ-SWAMY-004",
      projectName: "Swamy 25kW Commercial Warehouse",
      systemKw: 25.0,
      status: "ACTIVE",
    },
  });

  // 4. Create Invoices
  // We offset dates backward so some are overdue
  const inv1 = await prisma.invoice.create({
    data: {
      projectId: proj1.id,
      invoiceNumber: "INV-2026-001",
      amount: 225000.0,
      status: InvoiceStatus.PENDING,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago (overdue if 14 day limit)
    },
  });

  const inv2 = await prisma.invoice.create({
    data: {
      projectId: proj2.id,
      invoiceNumber: "INV-2026-002",
      amount: 450000.0,
      status: InvoiceStatus.PARTIALLY_PAID,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (pending/partial)
    },
  });

  const inv3 = await prisma.invoice.create({
    data: {
      projectId: proj3.id,
      invoiceNumber: "INV-2026-003",
      amount: 135000.0,
      status: InvoiceStatus.PAID,
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago (paid)
    },
  });

  const inv4 = await prisma.invoice.create({
    data: {
      projectId: proj4.id,
      invoiceNumber: "INV-2026-004",
      amount: 1125000.0,
      status: InvoiceStatus.PENDING,
      createdAt: new Date(), // issued today (pending, not overdue)
    },
  });

  // 5. Create Payments
  // Partial payment on invoice 2
  await prisma.payment.create({
    data: {
      invoiceId: inv2.id,
      amount: 200000.0,
      paymentMode: PaymentMode.BANK_TRANSFER,
      transactionId: "TXN98817265",
      paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  });

  // Full payments on invoice 3
  await prisma.payment.create({
    data: {
      invoiceId: inv3.id,
      amount: 135000.0,
      paymentMode: PaymentMode.UPI,
      transactionId: "UPI90228371",
      paidAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("🎉 Seeding payments module sample data completed!");
}

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    await ensureSeedData();

    // Query Invoices with customer, project, partner, and payments
    const invoices = await prisma.invoice.findMany({
      include: {
        project: {
          include: {
            customer: {
              include: {
                channelPartner: true,
              },
            },
          },
        },
        payments: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Query all Channel Partners with customers, projects, invoices, and payments
    const channelPartners = await prisma.channelPartner.findMany({
      include: {
        customers: {
          include: {
            projects: {
              include: {
                invoices: {
                  include: {
                    payments: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    // Extract list of all individual payment transactions
    const payments = await prisma.payment.findMany({
      include: {
        invoice: {
          include: {
            project: {
              include: {
                customer: {
                  include: {
                    channelPartner: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        paidAt: "desc",
      },
    });

    return NextResponse.json(
      serialize({
        invoices,
        channelPartners,
        payments,
      })
    );
  } catch (error: any) {
    console.error("❌ Error fetching payments module data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch payments data" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const body = await request.json();
    const { invoiceId, amount, paymentMode, transactionId, paidAt, notes } = body;

    // Validate inputs
    if (!invoiceId) {
      return NextResponse.json({ error: "Invoice is required" }, { status: 400 });
    }
    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "Payment amount must be greater than zero" }, { status: 400 });
    }
    if (!paymentMode) {
      return NextResponse.json({ error: "Payment mode is required" }, { status: 400 });
    }
    if (!paidAt) {
      return NextResponse.json({ error: "Payment date is required" }, { status: 400 });
    }

    // Retrieve the Invoice
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: true },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const previousPaidSum = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const totalNewPaidSum = previousPaidSum + Number(amount);
    const balance = Number(invoice.amount) - totalNewPaidSum;

    // Determine status
    let nextStatus: InvoiceStatus = InvoiceStatus.PENDING;
    if (balance <= 0.01) {
      nextStatus = InvoiceStatus.PAID;
    } else if (totalNewPaidSum > 0) {
      nextStatus = InvoiceStatus.PARTIALLY_PAID;
    }

    // Database transaction: Create payment & Update Invoice Status
    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          invoiceId,
          amount: Number(amount),
          paymentMode: paymentMode as PaymentMode,
          transactionId: transactionId ? transactionId.trim() : null,
          paidAt: new Date(paidAt),
        },
        include: {
          invoice: {
            include: {
              project: {
                include: {
                  customer: true,
                },
              },
            },
          },
        },
      });

      await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: nextStatus },
      });

      // Log action in ActivityLog
      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Payment",
          entityId: payment.id,
          action: "CREATE",
          newData: {
            amount: Number(amount),
            paymentMode,
            invoiceNumber: invoice.invoiceNumber,
            invoiceId,
            paidAt,
            status: nextStatus,
          },
          metadata: notes ? { notes: notes.trim() } : undefined,
        },
      });

      return payment;
    });

    return NextResponse.json(serialize(result));
  } catch (error: any) {
    console.error("❌ Error registering payment:", error);
    return NextResponse.json(
      { error: error.message || "Failed to register payment" },
      { status: 500 }
    );
  }
}
