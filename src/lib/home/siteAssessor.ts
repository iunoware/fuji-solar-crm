import { prisma } from "@/db/prisma";
import { serialize } from "./common";

export async function getSiteAssessorDashboardData(user: any) {
  const assessorId = user.id;

  const [siteAssessments, cities] = await Promise.all([
    prisma.siteAssessment.findMany({
      where: {
        OR: [
          {
            primaryAssessorId: assessorId,
          },
          {
            assignees: {
              some: {
                userId: assessorId,
              },
            },
          },
        ],
      },
      include: {
        project: {
          include: {
            customer: {
              include: {
                city: true,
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
            },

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

        primaryAssessor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },

        assignees: {
          include: {
            user: {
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
            assignedAt: "asc",
          },
        },
      },
      orderBy: [
        {
          assessmentDate: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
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

  const projects = siteAssessments.map((assessment) => ({
    ...assessment.project,

    // Attach the assessment using the singular schema relation
    siteAssessment: {
      id: assessment.id,
      projectId: assessment.projectId,
      primaryAssessorId: assessment.primaryAssessorId,
      primaryAssessor: assessment.primaryAssessor,
      assessmentDate: assessment.assessmentDate,
      systemKw: assessment.systemKw,
      installationType: assessment.installationType,
      structureType: assessment.structureType,
      serviceConnectionNumber: assessment.serviceConnectionNumber,
      assessmentData: assessment.assessmentData,
      remarks: assessment.remarks,
      createdAt: assessment.createdAt,
      updatedAt: assessment.updatedAt,
      assignees: assessment.assignees,
    },
  }));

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

    // Site Assessor home does not need leads
    leads: [],

    engineers: [],

    conversations: [],

    cities,

    paymentsData: {
      invoices: [],
      channelPartners: [],
      payments: [],
    },

    // No tasks/reminders card on the Site Assessor home page
    allTasks: [],
  });
}
