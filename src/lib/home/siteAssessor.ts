import { prisma } from "@/db/prisma";
import { serialize } from "./common";

export async function getSiteAssessorDashboardData(user: any) {
  const assessorId = user.id;

  // Fetch customers where user is assigned as assessor OR user completed a site assessment.
  const [customers, cities] = await Promise.all([
    prisma.customer.findMany({
      where: {
        OR: [
          { siteAssessorId: assessorId },
          { siteAssessments: { some: { assessedById: assessorId } } },
        ],
        deletedAt: null,
      },
      include: {
        city: true,
        siteAssessor: true,
        siteAssessments: {
          include: {
            assessedBy: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
              },
            },
          },
          orderBy: {
            completedAt: "desc",
          },
        },
        projects: {
          include: {
            assignedEngineer: {
              select: {
                id: true,
                name: true,
                phone: true,
              },
            },
            siteVisits: {
              orderBy: {
                visitDate: "asc",
              },
            },
          },
        },
        remarks: {
          include: {
            createdBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    }),

    prisma.city.findMany({
      where: {
        id: user.cityId || undefined,
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  // Construct projects mapping: each customer is mapped to a project-like structure for the dashboard
  const projects = customers.map((customer) => {
    const project = customer.projects[0] || {
      id: customer.id, // Use customer ID if no project exists
      projectCode: "LEAD",
      projectName: customer.name,
      systemKw: null,
      status: "ACTIVE",
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
      siteVisits: [],
      assignedEngineer: null,
    };

    return {
      ...project,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        city: customer.city,
        currentStage: customer.currentStage,
        remarks: customer.remarks,
        siteAssessorAssignedAt: customer.siteAssessorAssignedAt,
      },
      siteAssessments: customer.siteAssessments.map(sa => ({
        ...sa,
        assessedById: sa.assessedById,
        assessedBy: sa.assessedBy,
        status: "COMPLETED", // Pre-set status to make UI badges match correctly
      })),
      latestAssessment: customer.siteAssessments[0] ? {
        ...customer.siteAssessments[0],
        status: "COMPLETED",
      } : null,
    };
  });

  // Also construct singular list of assessments for compatibility
  const siteAssessments = customers.flatMap((c) =>
    c.siteAssessments.map((sa) => ({
      ...sa,
      assessedById: sa.assessedById,
      assessedBy: sa.assessedBy,
      status: "COMPLETED",
      project: c.projects[0] || {
        id: c.id,
        projectCode: "LEAD",
        projectName: c.name,
        customer: c,
      },
    }))
  );

  return serialize({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cityId: user.cityId,
    },
    projects,
    siteAssessments,
    leads: [],
    engineers: [],
    conversations: [],
    cities,
    paymentsData: {
      invoices: [],
      channelPartners: [],
      payments: [],
    },
    allTasks: [],
  });
}
