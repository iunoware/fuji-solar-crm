// src\app\api\projects\[id]\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    // Authenticate user with permitted roles
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const resolvedParams = await context.params;
    const projectId = resolvedParams.id;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 },
      );
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        customer: {
          include: {
            city: true,
            channelPartner: true,

            siteAssessor: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                cityId: true,
              },
            },

            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },

        payments: { orderBy: { paidAt: "desc" as const } },

        assignedEngineer: true,

        contractorWorks: {
          orderBy: {
            createdAt: "desc",
          },
        },

        statusHistory: {
          include: {
            changedBy: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },

        quotation: {
          include: {
            items: true,
          },
        },

        invoices: {
          include: {
            payments: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },

        siteVisits: {
          include: {
            assignedTo: true,
          },
          orderBy: {
            visitDate: "desc",
          },
        },

        installations: {
          orderBy: {
            installationDate: "desc",
          },
        },

        siteAssessment: {
          include: {
            assessedBy: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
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

        materialIssues: {
          include: {
            issuedBy: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
            items: {
              include: {
                inventory: {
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
            },
          },
          orderBy: {
            issuedAt: "desc" as const,
          },
        },

        reminders: {
          include: {
            createdBy: true,
            assignedTo: true,
            completedBy: true,
          },
          orderBy: {
            dueAt: "desc",
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(serialize(project));
  } catch (error: any) {
    console.error(
      `❌ Error fetching project details (ID: ${context.params}):`,
      error,
    );
    return NextResponse.json(
      { error: error.message || "Failed to fetch project details" },
      { status: 500 },
    );
  }
}
