import { prisma } from "@/db/prisma";
import { serialize } from "./common";
import { UserRole } from "@prisma/client";

export async function getCityAdminDashboardData(user: any) {
  const cityId = user.cityId;
  if (!cityId) {
    throw new Error("No city assigned to the logged-in City Admin user");
  }

  const [
    leads,
    projects,
    engineers,
    conversations,
    cities,
    allTasks,
    invoices,
    channelPartners,
    payments,
  ] = await Promise.all([
    // 1. Leads (only in City Admin's city)
    prisma.customer.findMany({
      where: {
        cityId,
        deletedAt: null,
      },
      include: {
        city: true,
        assignedUser: {
          select: { id: true, name: true },
        },
        reminders: {
          where: { deletedAt: null },
          orderBy: { dueAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),

    // 2. Projects (only in City Admin's city)
    prisma.project.findMany({
      where: {
        customer: { cityId },
        deletedAt: null,
      },
      include: {
        customer: {
          include: {
            city: true,
            remarks: {
              include: {
                createdBy: {
                  select: { id: true, name: true },
                },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        },
        assignedEngineer: {
          select: { id: true, name: true, phone: true },
        },
        siteVisits: {
          orderBy: { visitDate: "asc" },
        },
        installations: {
          orderBy: { installationDate: "asc" },
        },
        quotations: true,
        invoices: {
          include: { payments: true },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),

    // 3. Site Engineers (assigned to the same city)
    prisma.user.findMany({
      where: {
        role: UserRole.SITE_ENGINEER,
        cityId,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        cityId: true,
      },
      orderBy: { name: "asc" },
    }),

    // 4. Conversations (only conversations for customers in this city, or unassigned ones)
    prisma.conversation.findMany({
      where: {
        OR: [
          { customerId: null },
          { customer: { cityId } },
        ],
      },
      orderBy: { lastMessageAt: "desc" },
    }),

    // 5. Cities
    prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),

    // 6. Reminders (allTasks - filtered by City Admin's city or direct assignment)
    prisma.reminder.findMany({
      where: {
        deletedAt: null,
        OR: [
          { cityId },
          { customer: { cityId } },
          { project: { customer: { cityId } } },
        ],
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        project: { select: { id: true, projectCode: true, projectName: true } },
      },
      orderBy: { dueAt: "asc" },
    }),

    // 7. PaymentsData - Invoices (only in this city)
    prisma.invoice.findMany({
      where: {
        project: {
          customer: { cityId },
        },
      },
      include: {
        project: {
          include: {
            customer: {
              include: { channelPartner: true },
            },
          },
        },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    }),

    // 8. PaymentsData - Channel Partners
    prisma.channelPartner.findMany({
      include: {
        customers: {
          where: { cityId },
          include: {
            projects: {
              include: {
                invoices: {
                  include: { payments: true },
                },
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    }),

    // 9. PaymentsData - Payments (only in this city)
    prisma.payment.findMany({
      where: {
        invoice: {
          project: {
            customer: { cityId },
          },
        },
      },
      include: {
        invoice: {
          include: {
            project: {
              include: {
                customer: {
                  include: { channelPartner: true },
                },
              },
            },
          },
        },
      },
      orderBy: { paidAt: "desc" },
    }),
  ]);

  // Map reminders to match frontend expectations
  const mappedTasks = allTasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    reminderDate: t.dueAt.toISOString(),
    isCompleted: t.status === "COMPLETED",
    customerId: t.customerId,
    projectId: t.projectId,
    cityId: t.cityId,
    assignedToId: t.assignedToId,
    priority: t.priority,
    customerName: t.customer?.name || "Customer",
    projectCode: t.project?.projectCode || "",
  }));

  const paymentsData = {
    invoices,
    channelPartners,
    payments,
  };

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    leads,
    projects,
    engineers,
    conversations,
    cities,
    paymentsData,
    allTasks: mappedTasks,
  });
}
