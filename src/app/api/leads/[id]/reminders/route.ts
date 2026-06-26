import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{ id: string }>;
}

function mapReminder(r: any) {
  return {
    ...r,
    reminderDate: r.dueAt,
    isCompleted: r.status === "COMPLETED",
  };
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { title, reminderDate } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!reminderDate) {
      return NextResponse.json(
        { error: "Reminder date is required" },
        { status: 400 },
      );
    }

    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN can only create reminders for leads in their city
    if (user.role === "CITY_ADMIN" && customer.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const reminder = await prisma.reminder.create({
      data: {
        customerId: id,
        createdById: user.id,
        assignedToId: customer.assignedUserId,
        title: title.trim(),
        dueAt: new Date(reminderDate),
        status: "PENDING",
      },
    });

    return NextResponse.json(serialize(mapReminder(reminder)));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to create reminder" },
      { status },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { reminderId, isCompleted, reminderDate, title } = body;

    if (!reminderId) {
      return NextResponse.json(
        { error: "Reminder ID is required" },
        { status: 400 },
      );
    }

    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN can only update reminders for leads in their city
    if (user.role === "CITY_ADMIN" && customer.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const existingReminder = await prisma.reminder.findUnique({
      where: { id: reminderId },
    });

    // Also ensure the reminder actually belongs to this lead
    if (!existingReminder || existingReminder.customerId !== id) {
      return NextResponse.json(
        { error: "Reminder not found" },
        { status: 404 },
      );
    }

    const updateData: any = {};
    if (isCompleted !== undefined) {
      updateData.status = isCompleted ? "COMPLETED" : "PENDING";
      updateData.completedAt = isCompleted ? new Date() : null;
      updateData.completedById = isCompleted ? user.id : null;
    }
    if (reminderDate !== undefined)
      updateData.dueAt = new Date(reminderDate);
    if (title !== undefined) updateData.title = title.trim();

    const updated = await prisma.reminder.update({
      where: { id: reminderId },
      data: updateData,
    });

    return NextResponse.json(serialize(mapReminder(updated)));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to update reminder" },
      { status },
    );
  }
}
