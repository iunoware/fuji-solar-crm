import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    // const user = getCurrentUser();
    // if (!["SUPER_ADMIN", "CITY_ADMIN"].includes(user.role)) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { title, reminderDate } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!reminderDate) {
      return NextResponse.json(
        { error: "Reminder date is required" },
        { status: 400 },
      );
    }

    // Verify lead exists
    const customer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const reminder = await prisma.reminder.create({
      data: {
        customerId: id,
        createdById: user.id,
        title: title.trim(),
        reminderDate: new Date(reminderDate),
      },
    });

    return NextResponse.json(serialize(reminder));
  } catch (error: any) {
    console.error("❌ Error creating reminder:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create reminder" },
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
    const { reminderId, isCompleted, reminderDate, title } = body;

    if (!reminderId) {
      return NextResponse.json(
        { error: "Reminder ID is required" },
        { status: 450 },
      );
    }

    const existingReminder = await prisma.reminder.findUnique({
      where: { id: reminderId },
    });

    if (!existingReminder || existingReminder.customerId !== id) {
      return NextResponse.json(
        { error: "Reminder not found" },
        { status: 404 },
      );
    }

    const updateData: any = {};
    if (isCompleted !== undefined) {
      updateData.isCompleted = isCompleted;
    }
    if (reminderDate !== undefined) {
      updateData.reminderDate = new Date(reminderDate);
    }
    if (title !== undefined) {
      updateData.title = title.trim();
    }

    const updated = await prisma.reminder.update({
      where: { id: reminderId },
      data: updateData,
    });

    return NextResponse.json(serialize(updated));
  } catch (error: any) {
    console.error("❌ Error updating reminder:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update reminder" },
      { status: 500 },
    );
  }
}
