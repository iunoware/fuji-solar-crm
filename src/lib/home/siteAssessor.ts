// import { prisma } from "@/db/prisma";
// import { serialize } from "./common";

// export async function getSiteAssessorDashboardData(user: any) {
//   const assessorId = user.id;

//   const [customers, cities, tasks] = await Promise.all([
//     prisma.customer.findMany({
//       where: {
//         OR: [
//           {
//             siteAssessorId: assessorId,
//           },
//           {
//             siteAssessments: {
//               some: {
//                 assessedById: assessorId,
//               },
//             },
//           },
//         ],
//         deletedAt: null,
//       },
//       include: {
//         city: true,

//         siteAssessor: {
//           select: {
//             id: true,
//             name: true,
//             email: true,
//             phone: true,
//             role: true,
//           },
//         },

//         siteAssessments: {
//           where: {
//             assessedById: assessorId,
//           },
//           include: {
//             assessedBy: {
//               select: {
//                 id: true,
//                 name: true,
//                 email: true,
//                 phone: true,
//                 role: true,
//               },
//             },
//           },
//           orderBy: {
//             completedAt: "desc",
//           },
//         },

//         projects: {
//           where: {
//             deletedAt: null,
//           },
//           include: {
//             assignedEngineer: {
//               select: {
//                 id: true,
//                 name: true,
//                 phone: true,
//               },
//             },

//             siteVisits: {
//               where: {
//                 status: {
//                   in: ["SCHEDULED", "RESCHEDULED"],
//                 },
//               },
//               orderBy: {
//                 visitDate: "asc",
//               },
//             },
//           },
//           orderBy: {
//             createdAt: "desc",
//           },
//         },

//         remarks: {
//           include: {
//             createdBy: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },
//           },
//           orderBy: {
//             createdAt: "desc",
//           },
//         },
//       },
//       orderBy: {
//         updatedAt: "desc",
//       },
//     }),

//     prisma.city.findMany({
//       where: {
//         id: user.cityId || undefined,
//         isActive: true,
//       },
//       orderBy: {
//         name: "asc",
//       },
//     }),

//     prisma.task.findMany({
//       where: {
//         assignedToId: assessorId,
//         deletedAt: null,
//       },
//       include: {
//         city: true,

//         project: {
//           include: {
//             customer: {
//               include: {
//                 city: true,
//               },
//             },
//           },
//         },

//         createdBy: {
//           select: {
//             id: true,
//             name: true,
//             email: true,
//             role: true,
//             cityId: true,
//           },
//         },

//         assignedTo: {
//           select: {
//             id: true,
//             name: true,
//             email: true,
//             role: true,
//             cityId: true,
//           },
//         },

//         completedBy: {
//           select: {
//             id: true,
//             name: true,
//             email: true,
//             role: true,
//             cityId: true,
//           },
//         },
//       },
//       orderBy: [
//         {
//           status: "asc",
//         },
//         {
//           dueAt: "asc",
//         },
//       ],
//     }),
//   ]);

//   const projects = customers.flatMap((customer) => {
//     if (customer.projects.length === 0) {
//       return [
//         {
//           id: customer.id,
//           projectCode: "LEAD",
//           projectName: customer.name,
//           systemKw: null,
//           status: "ACTIVE",
//           createdAt: customer.createdAt,
//           updatedAt: customer.updatedAt,
//           siteVisits: [],
//           assignedEngineer: null,

//           customer: {
//             id: customer.id,
//             name: customer.name,
//             phone: customer.phone,
//             email: customer.email,
//             address: customer.address,
//             city: customer.city,
//             currentStage: customer.currentStage,
//             remarks: customer.remarks,
//             siteAssessorId: customer.siteAssessorId,
//             siteAssessorAssignedAt: customer.siteAssessorAssignedAt,
//           },

//           siteAssessments: customer.siteAssessments.map((assessment) => ({
//             ...assessment,
//             status: "COMPLETED",
//           })),
//         },
//       ];
//     }

//     return customer.projects.map((project) => ({
//       ...project,

//       customer: {
//         id: customer.id,
//         name: customer.name,
//         phone: customer.phone,
//         email: customer.email,
//         address: customer.address,
//         city: customer.city,
//         currentStage: customer.currentStage,
//         remarks: customer.remarks,
//         siteAssessorId: customer.siteAssessorId,
//         siteAssessorAssignedAt: customer.siteAssessorAssignedAt,
//       },

//       siteAssessments: customer.siteAssessments.map((assessment) => ({
//         ...assessment,
//         status: "COMPLETED",
//       })),
//     }));
//   });

//   const siteAssessments = customers.flatMap((customer) =>
//     customer.siteAssessments.map((assessment) => ({
//       ...assessment,
//       status: "COMPLETED",

//       project: customer.projects[0]
//         ? {
//             ...customer.projects[0],
//             customer: {
//               id: customer.id,
//               name: customer.name,
//               phone: customer.phone,
//               email: customer.email,
//               address: customer.address,
//               city: customer.city,
//             },
//           }
//         : {
//             id: customer.id,
//             projectCode: "LEAD",
//             projectName: customer.name,
//             customer: {
//               id: customer.id,
//               name: customer.name,
//               phone: customer.phone,
//               email: customer.email,
//               address: customer.address,
//               city: customer.city,
//             },
//           },
//     })),
//   );

//   return serialize({
//     profile: {
//       id: user.id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       cityId: user.cityId,
//     },

//     projects,
//     siteAssessments,
//     allTasks: tasks,

//     leads: [],
//     engineers: [],
//     conversations: [],
//     cities,

//     paymentsData: {
//       invoices: [],
//       channelPartners: [],
//       payments: [],
//     },
//   });
// }

/* eslint-disable @typescript-eslint/no-explicit-any */

import { prisma } from "@/db/prisma";
import { serialize } from "./common";

export async function getSiteAssessorDashboardData(user: any) {
  const assessorId = user.id;

  const [customers, cities, tasks] = await Promise.all([
    prisma.customer.findMany({
      where: {
        OR: [
          {
            siteAssessorId: assessorId,
          },
          {
            siteAssessments: {
              some: {
                assessedById: assessorId,
              },
            },
          },
        ],
        deletedAt: null,
      },
      include: {
        city: true,

        siteAssessor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },

        siteAssessments: {
          where: {
            assessedById: assessorId,
          },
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
            updatedAt: "desc",
          },
        },

        projects: {
          where: {
            deletedAt: null,
          },
          include: {
            assignedEngineer: {
              select: {
                id: true,
                name: true,
                phone: true,
              },
            },

            siteVisits: {
              where: {
                status: {
                  in: ["SCHEDULED", "RESCHEDULED"],
                },
              },
              orderBy: {
                visitDate: "asc",
              },
            },
          },
          orderBy: {
            createdAt: "desc",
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
        // id: user.cityId || undefined,
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    }),

    prisma.task.findMany({
      where: {
        assignedToId: assessorId,
        deletedAt: null,
      },
      include: {
        city: true,

        project: {
          include: {
            customer: {
              include: {
                city: true,
              },
            },
          },
        },

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            cityId: true,
          },
        },

        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            cityId: true,
          },
        },

        completedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            cityId: true,
          },
        },
      },
      orderBy: [
        {
          status: "asc",
        },
        {
          dueAt: "asc",
        },
      ],
    }),
  ]);

  const projects = customers.flatMap((customer): any[] => {
    const mappedAssessments = customer.siteAssessments.map((assessment) => ({
      ...assessment,
      status: assessment.completedAt ? "COMPLETED" : "PENDING",
    }));

    const customerDetails = {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
      city: customer.city,
      currentStage: customer.currentStage,
      remarks: customer.remarks,
      siteAssessorId: customer.siteAssessorId,
      siteAssessorAssignedAt: customer.siteAssessorAssignedAt,
    };

    if (customer.projects.length === 0) {
      return [
        {
          id: customer.id,
          projectCode: "LEAD",
          projectName: customer.name,
          systemKw: null,
          status: "ACTIVE",
          createdAt: customer.createdAt,
          updatedAt: customer.updatedAt,

          siteAssessorId: customer.siteAssessorId,
          assignedAssessor: customer.siteAssessor,

          // siteVisits: [],
          siteVisits: customer.siteAssessorAssignedAt
            ? [
                {
                  id: `assessment-${customer.id}`,
                  visitDate: customer.siteAssessorAssignedAt,
                  status: "SCHEDULED",
                  remarks: null,
                },
              ]
            : [],
          assignedEngineer: null,

          customer: customerDetails,
          siteAssessments: mappedAssessments,
        },
      ];
    }

    return customer.projects.map((project) => ({
      ...project,

      siteAssessorId: customer.siteAssessorId,
      assignedAssessor: customer.siteAssessor,

      customer: customerDetails,
      siteAssessments: mappedAssessments,
    }));
  });

  const siteAssessments = customers.flatMap((customer) =>
    customer.siteAssessments.map((assessment) => ({
      ...assessment,

      status: assessment.completedAt ? "COMPLETED" : "PENDING",

      project: customer.projects[0]
        ? {
            ...customer.projects[0],
            customer: {
              id: customer.id,
              name: customer.name,
              phone: customer.phone,
              email: customer.email,
              address: customer.address,
              city: customer.city,
            },
          }
        : {
            id: customer.id,
            projectCode: "LEAD",
            projectName: customer.name,
            customer: {
              id: customer.id,
              name: customer.name,
              phone: customer.phone,
              email: customer.email,
              address: customer.address,
              city: customer.city,
            },
          },
    })),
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
    allTasks: tasks,

    leads: [],
    engineers: [],
    conversations: [],
    cities,

    paymentsData: {
      invoices: [],
      channelPartners: [],
      payments: [],
    },
  });
}
