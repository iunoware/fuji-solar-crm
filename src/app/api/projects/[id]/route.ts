// src\app\api\projects\[id]\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

const materialIssuesInclude = {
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
        serials: {
          include: {
            correctedBy: { select: { id: true, name: true } },
          },
        },
      },
    },
  },
  orderBy: {
    issuedAt: "desc" as const,
  },
};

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

        // materialIssues: {
        //   include: {
        //     issuedBy: {
        //       select: {
        //         id: true,
        //         name: true,
        //         email: true,
        //         role: true,
        //       },
        //     },
        //     items: {
        //       include: {
        //         inventory: {
        //           include: {
        //             material: {
        //               include: {
        //                 category: true,
        //                 brand: true,
        //               },
        //             },
        //           },
        //         },
        //       },
        //     },
        //   },
        //   orderBy: {
        //     issuedAt: "desc" as const,
        //   },
        // },

        materialIssues: materialIssuesInclude,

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

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id: projectId } = await context.params;

    const body = await request.json().catch(() => ({}));
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";

    if (!reason) {
      return NextResponse.json({ error: "Reason is required" }, { status: 400 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
      // include: {
      //   customer: { select: { currentStage: true } },
      //   materialIssues: {
      //     include: { items: { select: { issuedQty: true, returnedQty: true } } },
      //   },
      // },
      include: {
        customer: { select: { currentStage: true } },
        materialIssues: {
          include: {
            items: {
              select: {
                id: true,
                inventoryId: true,
                issuedQty: true,
                usedQty: true,
                returnedQty: true,
                serials: { select: { serialNumber: true, correctedSerialNumber: true } },
              },
            },
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // const hasStockOut = project.materialIssues.some((issue) =>
    //   issue.items.some((item) => Number(item.issuedQty) > Number(item.returnedQty)),
    // );

    // if (hasStockOut) {
    //   return NextResponse.json(
    //     {
    //       error:
    //         "Return the stock first. This project still has issued materials. Return them in Material Reconciliation, then delete the project.",
    //     },
    //     { status: 400 },
    //   );
    // }

    const allItems = project.materialIssues.flatMap((issue) => issue.items);

    if (allItems.some((item) => Number(item.usedQty) > 0)) {
      return NextResponse.json(
        {
          error:
            "Some materials are marked as used. Fix them in Material Reconciliation first, then delete the project.",
        },
        { status: 400 },
      );
    }

    const paymentCount = await prisma.payment.count({
      where: { OR: [{ projectId }, { invoice: { projectId } }] },
    });

    if (paymentCount > 0) {
      return NextResponse.json(
        { error: "This project has payments and cannot be deleted." },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      const returnedSerials: Array<{
        serialNumber: string;
        correctedSerialNumber: string | null;
      }> = [];

      for (const item of allItems) {
        const toReturn = Number(item.issuedQty) - Number(item.returnedQty);

        if (toReturn > 0) {
          await tx.inventory.update({
            where: { id: item.inventoryId },
            data: { quantity: { increment: toReturn } },
          });

          await tx.inventoryTransaction.create({
            data: {
              inventoryId: item.inventoryId,
              type: "RETURN",
              quantity: toReturn,
              createdById: user.id,
              remarks: `Returned on deletion of project ${project.projectCode}`,
            },
          });

          await tx.materialIssueItem.update({
            where: { id: item.id },
            data: { returnedQty: item.issuedQty },
          });
        }

        returnedSerials.push(...item.serials);
      }

      await tx.materialIssueSerial.deleteMany({
        where: { issueItem: { issue: { projectId } } },
      });

      await tx.project.update({
        where: { id: projectId },
        data: { deletedAt: new Date() },
      });

      await tx.customer.update({
        where: { id: project.customerId },
        data: { currentStage: "LOST", lostAt: new Date() },
      });

      await tx.pipelineHistory.create({
        data: {
          customerId: project.customerId,
          fromStage: project.customer.currentStage,
          toStage: "LOST",
          changedById: user.id,
          note: `Project ${project.projectCode} deleted: ${reason}`,
        },
      });

      await tx.leadActivity.create({
        data: {
          leadId: project.customerId,
          userId: user.id,
          action: "STAGE_CHANGED",
          fromStage: project.customer.currentStage,
          toStage: "LOST",
          notes: `Project ${project.projectCode} deleted: ${reason}`,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Project",
          entityId: projectId,
          action: "DELETE",
          oldData: {
            projectCode: project.projectCode,
            projectName: project.projectName,
            status: project.status,
          },
          // metadata: { reason },
          metadata: { reason, returnedSerials },
        },
      });
    });

    return NextResponse.json({ message: "Project deleted successfully" });
  } catch (error: any) {
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("DELETE /api/projects/[id] error:", error);

    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
