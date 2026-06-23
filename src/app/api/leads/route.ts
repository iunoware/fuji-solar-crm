import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { LeadSource, PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";
// import { getCurrentUser } from "@/lib/current-user";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    // const user = getCurrentUser();

    // if (!["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"].includes(user.role)) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        city: true,
        assignedUser: true,
        conversations: {
          orderBy: {
            lastMessageAt: "desc",
          },
        },
        projects: {
          select: {
            systemKw: true,
          },
        },
        reminders: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(serialize(customers));
  } catch (error: any) {
    console.error("❌ Error fetching leads:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch leads" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    // const user = getCurrentUser();
    // if (!["SUPER_ADMIN", "CITY_ADMIN"].includes(user.role)) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }
    await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { name, phone, email, cityId, assignedUserId, source, currentStage } =
      body;

    // Validate inputs
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }
    if (!cityId) {
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    }
    if (!assignedUserId) {
      return NextResponse.json(
        { error: "Assigned agent is required" },
        { status: 400 },
      );
    }
    if (!source) {
      return NextResponse.json(
        { error: "Source is required" },
        { status: 400 },
      );
    }

    // Check if phone already exists (among non-deleted records)
    const existing = await prisma.customer.findFirst({
      where: {
        phone: phone.trim(),
        deletedAt: null,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Customer with this phone number already exists" },
        { status: 400 },
      );
    }

    // Create lead (Customer)
    const stage = (currentStage as PipelineStage) || PipelineStage.LEAD;
    const lead = await prisma.customer.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        cityId,
        assignedUserId,
        source: source as LeadSource,
        currentStage: stage,
      },
      include: {
        city: true,
        assignedUser: true,
        conversations: true,
        projects: true,
        reminders: true,
      },
    });

    // Create pipeline history
    await prisma.pipelineHistory.create({
      data: {
        customerId: lead.id,
        fromStage: null,
        toStage: stage,
        changedById: user.id,
      },
    });

    // Create initial 2-hour reminder
    const dueAt = new Date();
    dueAt.setHours(dueAt.getHours() + 2);

    await prisma.reminder.create({
      data: {
        customerId: lead.id,
        createdById: user.id,
        title: `Follow up with new lead ${lead.name}`,
        reminderDate: dueAt,
      },
    });

    return NextResponse.json(serialize(lead));
  } catch (error: any) {
    console.error("❌ Error creating lead:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create lead" },
      { status: 500 },
    );
  }
}
