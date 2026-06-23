import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    // const user = getCurrentUser();
    // if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        city: true,
        assignedUser: true,
        conversations: {
          orderBy: {
            lastMessageAt: "desc",
          },
          include: {
            messages: {
              orderBy: {
                createdAt: "desc",
              },
              take: 1,
            },
          },
        },
        remarks: {
          include: {
            createdBy: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        pipelineHistory: {
          include: {
            changedBy: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            changedAt: "desc",
          },
        },
        reminders: {
          orderBy: {
            reminderDate: "asc",
          },
        },
        projects: {
          select: {
            systemKw: true,
          },
        },
      },
    });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json(serialize(customer));
  } catch (error: any) {
    console.error("❌ Error fetching lead detail:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch lead details" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { currentStage, assignedUserId, lostAt, followUpDate } = body;

    // Fetch existing customer to check stage transitions
    const existing = await prisma.customer.findUnique({
      where: { id },
    });

    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const updateData: any = {};
    let shouldLogPipeline = false;

    if (currentStage !== undefined) {
      updateData.currentStage = currentStage as PipelineStage;
      if (existing.currentStage !== currentStage) {
        shouldLogPipeline = true;
      }
    }

    if (assignedUserId !== undefined) {
      updateData.assignedUserId = assignedUserId;
    }

    if (lostAt !== undefined) {
      updateData.lostAt = lostAt ? new Date(lostAt) : null;
    }

    // Perform customer update
    const updated = await prisma.customer.update({
      where: { id },
      data: updateData,
      include: {
        city: true,
        assignedUser: true,
        conversations: true,
        projects: true,
        reminders: true,
      },
    });

    // Create pipeline log if stage changed
    if (shouldLogPipeline) {
      await prisma.pipelineHistory.create({
        data: {
          customerId: id,
          fromStage: existing.currentStage,
          toStage: currentStage as PipelineStage,
          changedById: user.id,
        },
      });
    }

    // Sync followUpDate with Reminders
    if (followUpDate !== undefined) {
      if (followUpDate === null || followUpDate === "Done") {
        // Complete all active reminders
        await prisma.reminder.updateMany({
          where: {
            customerId: id,
            isCompleted: false,
          },
          data: {
            isCompleted: true,
          },
        });
      } else {
        const reminderDate = new Date(followUpDate);
        // Find earliest active reminder
        const earliestActive = await prisma.reminder.findFirst({
          where: {
            customerId: id,
            isCompleted: false,
          },
          orderBy: {
            reminderDate: "asc",
          },
        });

        if (earliestActive) {
          await prisma.reminder.update({
            where: { id: earliestActive.id },
            data: { reminderDate },
          });
        } else {
          // Create a new active reminder
          await prisma.reminder.create({
            data: {
              customerId: id,
              createdById: user.id,
              title: `Follow-up with customer`,
              reminderDate,
            },
          });
        }
      }
    }

    return NextResponse.json(serialize(updated));
  } catch (error: any) {
    console.error("❌ Error updating lead:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update lead" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = getCurrentUser();
    if (!["SUPER_ADMIN", "CITY_ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const customer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!customer) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Perform soft-delete by setting deletedAt
    const deletedCustomer = await prisma.customer.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      lead: serialize(deletedCustomer),
    });
  } catch (error: any) {
    console.error("❌ Error deleting lead:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete lead" },
      { status: 500 },
    );
  }
}
