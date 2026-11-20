// src\app\api\leads\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */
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
  return (
    (stage ? map[stage] : undefined) ||
    (stage as PipelineStage) ||
    PipelineStage.LEAD_REGISTRATION
  );
}

export async function GET() {
  try {
    // const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        OR: [
          {
            currentStage: {
              in: [
                PipelineStage.LEAD_REGISTRATION,
                PipelineStage.QUALIFIED,
                PipelineStage.SITE_VISIT_SCHEDULED,
                PipelineStage.SITE_VISIT_COMPLETED,
                PipelineStage.QUOTATION_DRAFTED,
              ],
            },
          },
          {
            currentStage: PipelineStage.LOST,
          },
        ],
      },
      include: {
        city: true,
        assignedUser: true,
        channelPartner: true,
        conversations: { orderBy: { lastMessageAt: "desc" } },
        invoices: {
          include: {
            payments: true,
          },
        },
        projects: {
          include: {
            invoices: {
              include: {
                payments: true,
              },
            },
            payments: true,
            materialIssues: {
              select: { id: true, issueNumber: true },
            },
          },
        },
        reminders: true,
        pipelineHistory: {
          orderBy: { changedAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const leadStages: PipelineStage[] = [
      PipelineStage.LEAD_REGISTRATION,
      PipelineStage.QUALIFIED,
      PipelineStage.SITE_VISIT_SCHEDULED,
      PipelineStage.SITE_VISIT_COMPLETED,
      PipelineStage.QUOTATION_DRAFTED,
    ];

    const filteredCustomers = customers.filter((c) => {
      if (c.currentStage !== PipelineStage.LOST) return true;
      const lostHistory = c.pipelineHistory?.find(
        (h: any) => h.toStage === PipelineStage.LOST,
      );
      if (!lostHistory) return true;
      return (
        !lostHistory.fromStage || leadStages.includes(lostHistory.fromStage)
      );
    });

    // Map reminders to include legacy fields expected by frontend
    const mappedCustomers = filteredCustomers.map((c) => ({
      ...c,
      reminders: c.reminders.map((r) => ({
        ...r,
        reminderDate: r.dueAt,
        isCompleted: r.status === "COMPLETED",
      })),
    }));

    // Query won leads stats
    const wonCustomers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        currentStage: {
          in: [
            PipelineStage.QUOTATION_APPROVED,
            PipelineStage.INVOICE_GENERATED,
            PipelineStage.INSTALLATION_IN_PROGRESS,
            PipelineStage.INSTALLATION_COMPLETED,
            PipelineStage.RECONCILIATION_PENDING,
            PipelineStage.SERVICE_MAINTENANCE,
          ],
        },
      },
      include: {
        projects: { select: { systemKw: true } },
      },
    });

    const wonCount = wonCustomers.length;
    const totalWonKw = wonCustomers.reduce((sum, c) => {
      const pKw =
        c.projects?.reduce((acc, p) => acc + Number(p.systemKw), 0) || 0;
      return sum + pKw;
    }, 0);
    const wonValueLakhs = (totalWonKw * 0.6).toFixed(1);

    return NextResponse.json(serialize(mappedCustomers), {
      headers: {
        "X-Won-Count": wonCount.toString(),
        "X-Won-Value": wonValueLakhs,
      },
    });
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
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const body = await request.json();
    const {
      name,
      phone,
      email,
      cityId,
      assignedUserId,
      source,
      currentStage,
      address,
      billingAddress,
      channelPartnerId,
      ebNumber,
      broughtByAgentName,
      referredByUserId,
      referredByName,
    } = body;

    if (!name?.trim())
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!phone?.trim())
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    if (!cityId)
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    if (!source)
      return NextResponse.json(
        { error: "Source is required" },
        { status: 400 },
      );
    // if (!ebNumber?.trim())
    //   return NextResponse.json({ error: "EB Number is required" }, { status: 400 });
    if (source === "IN_OFFICE" && !broughtByAgentName?.trim()) {
      return NextResponse.json(
        { error: "Agent name is required when source is In-Office" },
        { status: 400 },
      );
    }

    if (source === "REFERRAL") {
      if (!referredByUserId && !referredByName?.trim()) {
        return NextResponse.json(
          { error: "Referred By is required when source is Referral" },
          { status: 400 },
        );
      }

      if (referredByUserId) {
        const referrer = await prisma.user.findFirst({
          where: { id: referredByUserId, isActive: true, deletedAt: null },
          select: { id: true },
        });

        if (!referrer) {
          return NextResponse.json(
            { error: "Invalid referral user" },
            { status: 400 },
          );
        }
      }
    }

    const finalAssignedUserId = assignedUserId || user.id;

    const stage = mapLegacyStageToDbStage(currentStage);

    const lead = await prisma.customer.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        cityId,
        assignedUserId: finalAssignedUserId,
        source: source as LeadSource,
        currentStage: stage,
        address: address ? address.trim() : null,
        billingAddress: billingAddress ? billingAddress.trim() : null,
        channelPartnerId: channelPartnerId || null,
        ebNumber: ebNumber.trim(),
        broughtByAgentName:
          source === "IN_OFFICE" ? broughtByAgentName.trim() : null,
        referredByUserId:
          source === "REFERRAL" ? referredByUserId || null : null,
        referredByName:
          source === "REFERRAL" && !referredByUserId
            ? referredByName?.trim() || null
            : null,
      },
      include: {
        city: true,
        assignedUser: true,
        channelPartner: true,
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
        assignedToId: finalAssignedUserId,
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
