import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{ id: string }>;
}

function mapLegacyStageToDbStage(stage: string | undefined): PipelineStage {
  const map: Record<string, PipelineStage> = {
    LEAD: PipelineStage.LEAD_REGISTRATION,
    LEAD_FOLLOWUP: PipelineStage.QUALIFIED,
    SITE_VISIT: PipelineStage.SITE_VISIT_SCHEDULED,
    QUOTATION_ISSUED: PipelineStage.QUOTATION_DRAFTED,
    QUOTATION_APPROVED: PipelineStage.QUOTATION_APPROVED,
  };
  return (stage ? map[stage] : undefined) || (stage as PipelineStage) || PipelineStage.LEAD_REGISTRATION;
}

function mapReminder(r: any) {
  return {
    ...r,
    reminderDate: r.dueAt,
    isCompleted: r.status === "COMPLETED",
  };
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
        reminders: { orderBy: { dueAt: "asc" } },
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

    const mappedCustomer = {
      ...customer,
      reminders: customer.reminders.map(mapReminder),
    };

    return NextResponse.json(serialize(mappedCustomer));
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
    let targetStage: PipelineStage | undefined = undefined;

    if (currentStage !== undefined) {
      targetStage = mapLegacyStageToDbStage(currentStage);
      updateData.currentStage = targetStage;
      if (existing.currentStage !== targetStage) {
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

    if (shouldLogPipeline && targetStage) {
      await prisma.pipelineHistory.create({
        data: {
          customerId: id,
          fromStage: existing.currentStage,
          toStage: targetStage,
          changedById: user.id,
        },
      });
    }

    if (followUpDate !== undefined) {
      if (followUpDate === null || followUpDate === "Done") {
        await prisma.reminder.updateMany({
          where: { customerId: id, status: "PENDING" },
          data: { 
            status: "COMPLETED",
            completedAt: new Date(),
            completedById: user.id
          },
        });
      } else {
        const dueDate = new Date(followUpDate);
        const earliestActive = await prisma.reminder.findFirst({
          where: { customerId: id, status: "PENDING" },
          orderBy: { dueAt: "asc" },
        });

        if (earliestActive) {
          await prisma.reminder.update({
            where: { id: earliestActive.id },
            data: { dueAt: dueDate },
          });
        } else {
          await prisma.reminder.create({
            data: {
              customerId: id,
              createdById: user.id,
              assignedToId: updated.assignedUserId,
              title: `Follow-up with customer`,
              dueAt: dueDate,
              status: "PENDING",
            },
          });
        }
      }
    }

    // Refetch update with correct reminders list
    const finalCustomer = await prisma.customer.findUnique({
      where: { id },
      include: {
        city: true,
        assignedUser: true,
        conversations: true,
        projects: true,
        reminders: { orderBy: { dueAt: "asc" } },
      },
    });

    const mappedUpdated = finalCustomer
      ? {
          ...finalCustomer,
          reminders: finalCustomer.reminders.map(mapReminder),
        }
      : updated;

    return NextResponse.json(serialize(mappedUpdated));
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
