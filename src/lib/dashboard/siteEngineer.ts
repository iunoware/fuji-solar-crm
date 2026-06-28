import { prisma } from "@/db/prisma";
import { serialize } from "./common";

export async function getSiteEngineerDashboardData(user: any) {
  const engineerId = user.id;

  const [myProjects, allTasks, cities] = await Promise.all([
    // 1. Projects assigned to this Site Engineer
    prisma.project.findMany({
      where: {
        assignedEngineerId: engineerId,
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

    // 2. Tasks/reminders assigned to this Site Engineer
    prisma.reminder.findMany({
      where: {
        assignedToId: engineerId,
        deletedAt: null,
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        project: { select: { id: true, projectCode: true, projectName: true } },
      },
      orderBy: { dueAt: "asc" },
    }),

    // 3. Current City of the Engineer
    prisma.city.findMany({
      where: {
        id: user.cityId || undefined,
        isActive: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  // Extract customer leads from assigned projects
  const leads = myProjects.map((p) => ({
    id: p.customer.id,
    name: p.customer.name,
    phone: p.customer.phone,
    email: p.customer.email,
    currentStage: p.customer.currentStage,
    createdAt: p.customer.createdAt.toISOString(),
    city: p.customer.city,
    remarks: p.customer.remarks,
  }));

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

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    leads,
    projects: myProjects,
    engineers: [
      {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        cityId: user.cityId,
      },
    ],
    conversations: [],
    cities,
    paymentsData: {
      invoices: [],
      channelPartners: [],
      payments: [],
    },
    allTasks: mappedTasks,
  });
}
