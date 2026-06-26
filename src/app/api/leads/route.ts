import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { LeadSource, PipelineStage } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: any) => JSON.parse(JSON.stringify(data));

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

export async function GET() {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        // CITY_ADMIN: scoped to their city | SUPER_ADMIN: no filter (undefined is ignored by Prisma)
        ...(user.role === "CITY_ADMIN" && { cityId: user.cityId ?? undefined }),
      },
      include: {
        city: true,
        assignedUser: true,
        conversations: { orderBy: { lastMessageAt: "desc" } },
        projects: { select: { systemKw: true } },
        reminders: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Map reminders to include legacy fields expected by frontend
    const mappedCustomers = customers.map((c) => ({
      ...c,
      reminders: c.reminders.map((r) => ({
        ...r,
        reminderDate: r.dueAt,
        isCompleted: r.status === "COMPLETED",
      })),
    }));

    return NextResponse.json(serialize(mappedCustomers));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to fetch leads" },
      { status },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");

    const body = await request.json();
    const { name, phone, email, cityId, assignedUserId, source, currentStage } =
      body;

    // CITY_ADMIN cannot create leads outside their city
    if (user.role === "CITY_ADMIN" && cityId !== user.cityId) {
      return NextResponse.json(
        { error: "You can only create leads in your assigned city" },
        { status: 403 },
      );
    }

    if (!name?.trim())
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!phone?.trim())
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    if (!cityId)
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    if (!assignedUserId)
      return NextResponse.json(
        { error: "Assigned agent is required" },
        { status: 400 },
      );
    if (!source)
      return NextResponse.json(
        { error: "Source is required" },
        { status: 400 },
      );

    const existing = await prisma.customer.findFirst({
      where: { phone: phone.trim(), deletedAt: null },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Customer with this phone number already exists" },
        { status: 400 },
      );
    }

    const stage = mapLegacyStageToDbStage(currentStage);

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

    await prisma.pipelineHistory.create({
      data: {
        customerId: lead.id,
        fromStage: null,
        toStage: stage,
        changedById: user.id,
      },
    });

    const dueAt = new Date();
    dueAt.setHours(dueAt.getHours() + 2);

    const createdReminder = await prisma.reminder.create({
      data: {
        customerId: lead.id,
        createdById: user.id,
        assignedToId: assignedUserId,
        title: `Follow up with new lead ${lead.name}`,
        dueAt,
        status: "PENDING",
      },
    });

    // Map reminders in lead response
    const mappedLead = {
      ...lead,
      reminders: [
        {
          ...createdReminder,
          reminderDate: createdReminder.dueAt,
          isCompleted: createdReminder.status === "COMPLETED",
        },
      ],
    };

    return NextResponse.json(serialize(mappedLead));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(
      { error: error.message || "Failed to create lead" },
      { status },
    );
  }
}
