import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        city: true,
        assignedUser: true,
        conversations: {
          orderBy: { lastMessageAt: "desc" },
          include: {
            messages: { orderBy: { createdAt: "desc" }, take: 1 },
          },
        },
        remarks: {
          include: { createdBy: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
        pipelineHistory: {
          include: { changedBy: { select: { name: true } } },
          orderBy: { changedAt: "desc" },
        },
        reminders: { orderBy: { reminderDate: "asc" } },
        projects: { select: { systemKw: true } },
      },
    });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN cannot access leads outside their city
    if (user.role === "CITY_ADMIN" && customer.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 }); // 404 not 403, to avoid leaking existence
    }

    return NextResponse.json(serialize(customer));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to fetch lead details" },
      { status },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const existing = await prisma.customer.findUnique({ where: { id } });

    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN cannot modify leads outside their city
    if (user.role === "CITY_ADMIN" && existing.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const body = await request.json();
    const { currentStage, assignedUserId, lostAt, followUpDate } = body;

    const updateData: any = {};
    let shouldLogPipeline = false;

    if (currentStage !== undefined) {
      updateData.currentStage = currentStage as PipelineStage;
      if (existing.currentStage !== currentStage) {
        shouldLogPipeline = true;
      }
    }
    if (assignedUserId !== undefined)
      updateData.assignedUserId = assignedUserId;
    if (lostAt !== undefined)
      updateData.lostAt = lostAt ? new Date(lostAt) : null;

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

    if (followUpDate !== undefined) {
      if (followUpDate === null || followUpDate === "Done") {
        await prisma.reminder.updateMany({
          where: { customerId: id, isCompleted: false },
          data: { isCompleted: true },
        });
      } else {
        const reminderDate = new Date(followUpDate);
        const earliestActive = await prisma.reminder.findFirst({
          where: { customerId: id, isCompleted: false },
          orderBy: { reminderDate: "asc" },
        });

        if (earliestActive) {
          await prisma.reminder.update({
            where: { id: earliestActive.id },
            data: { reminderDate },
          });
        } else {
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
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to update lead" },
      { status },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN cannot delete leads outside their city
    if (user.role === "CITY_ADMIN" && customer.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const deletedCustomer = await prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      lead: serialize(deletedCustomer),
    });
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to delete lead" },
      { status },
    );
  }
}
