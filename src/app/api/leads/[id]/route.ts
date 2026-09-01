/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { PipelineStage, UserRole } from "@prisma/client";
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
  return (
    (stage ? map[stage] : undefined) ||
    (stage as PipelineStage) ||
    PipelineStage.LEAD_REGISTRATION
  );
}

function mapReminder(r: any) {
  return {
    ...r,
    reminderDate: r.dueAt,
    isCompleted: r.status === "COMPLETED",
  };
}

const STAGES_ORDER: PipelineStage[] = [
  PipelineStage.LEAD_REGISTRATION,
  PipelineStage.QUALIFIED,
  PipelineStage.SITE_VISIT_SCHEDULED,
  PipelineStage.SITE_VISIT_COMPLETED,
  PipelineStage.QUOTATION_DRAFTED,
  PipelineStage.QUOTATION_APPROVED,
  PipelineStage.INVOICE_GENERATED,
  PipelineStage.INSTALLATION_IN_PROGRESS,
  PipelineStage.INSTALLATION_COMPLETED,
  PipelineStage.RECONCILIATION_PENDING,
  PipelineStage.SERVICE_MAINTENANCE,
  PipelineStage.LOST,
];

function checkTransitionPermission(
  user: any,
  customer: any,
  fromStage: PipelineStage,
  toStage: PipelineStage,
) {
  if (user.role === UserRole.SUPER_ADMIN) {
    return { allowed: true };
  }

  if (user.role === UserRole.CITY_ADMIN) {
    if (user.cityId && customer.cityId !== user.cityId) {
      return {
        allowed: false,
        reason: "You can only manage customers in your assigned city.",
      };
    }

    const isSalesperson = customer.assignedUserId === user.id;
    if (isSalesperson) {
      const allowedSalesStages: PipelineStage[] = [
        PipelineStage.LEAD_REGISTRATION,
        PipelineStage.QUALIFIED,
        PipelineStage.SITE_VISIT_SCHEDULED,
        PipelineStage.SITE_VISIT_COMPLETED,
        PipelineStage.QUOTATION_DRAFTED,
        PipelineStage.LOST,
      ];

      if (!allowedSalesStages.includes(fromStage)) {
        return {
          allowed: false,
          reason: "Sales Team can only manage leads up to Quotation Drafted.",
        };
      }

      const allowedToStages: PipelineStage[] = [
        PipelineStage.LEAD_REGISTRATION,
        PipelineStage.QUALIFIED,
        PipelineStage.SITE_VISIT_SCHEDULED,
        PipelineStage.SITE_VISIT_COMPLETED,
        PipelineStage.QUOTATION_DRAFTED,
        PipelineStage.QUOTATION_APPROVED,
        PipelineStage.LOST,
      ];

      if (!allowedToStages.includes(toStage)) {
        return {
          allowed: false,
          reason: "Sales Team can only transition up to Quotation Approved or Lost.",
        };
      }

      return { allowed: true };
    }

    return { allowed: true };
  }

  if (user.role === UserRole.SITE_ENGINEER) {
    if (user.cityId && customer.cityId !== user.cityId) {
      return {
        allowed: false,
        reason: "You can only manage customers in your assigned city.",
      };
    }

    const allowedOpsStages: PipelineStage[] = [
      PipelineStage.QUOTATION_APPROVED,
      PipelineStage.INVOICE_GENERATED,
      PipelineStage.INSTALLATION_IN_PROGRESS,
      PipelineStage.INSTALLATION_COMPLETED,
      PipelineStage.RECONCILIATION_PENDING,
      PipelineStage.SERVICE_MAINTENANCE,
      PipelineStage.LOST,
    ];

    if (!allowedOpsStages.includes(fromStage) || !allowedOpsStages.includes(toStage)) {
      return {
        allowed: false,
        reason:
          "Operations Team can only manage projects from Quotation Approved onward.",
      };
    }

    return { allowed: true };
  }

  return { allowed: false, reason: "Insufficient permissions to move stages." };
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const customer = (await prisma.customer.findUnique({
      where: { id },
      include: {
        city: true,
        assignedUser: true,
        channelPartner: true,
        siteAssessments: {
          select: {
            recommendedSystemCapacity: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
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
        projects: {
          include: {
            invoices: {
              include: {
                payments: {
                  orderBy: { paidAt: "desc" },
                },
              },
            },
          },
        },
        leadActivities: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    })) as any;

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
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: error.message || "Failed to fetch lead details" },
      { status },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const existing = await prisma.customer.findUnique({ where: { id } });

    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // CITY_ADMIN cannot modify leads outside their city
    if (user.role === "CITY_ADMIN" && existing.cityId !== user.cityId) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const body = await request.json();
    const {
      currentStage,
      assignedUserId,
      lostAt,
      followUpDate,
      address,
      billingAddress,
      channelPartnerId,
      ebNumber,
      broughtByAgentName,
    } = body;

    const updateData: any = {};
    let shouldLogPipeline = false;
    let targetStage: PipelineStage | undefined = undefined;

    if (currentStage !== undefined) {
      targetStage = mapLegacyStageToDbStage(currentStage);
      if (existing.currentStage !== targetStage) {
        const note = body.note;
        if (!note || note.trim().length < 10) {
          return NextResponse.json(
            { error: "A note of at least 10 characters is required to move stages." },
            { status: 400 },
          );
        }
        const perm = checkTransitionPermission(
          user,
          existing,
          existing.currentStage,
          targetStage,
        );
        if (!perm.allowed) {
          return NextResponse.json(
            { error: perm.reason || "Transition not allowed." },
            { status: 403 },
          );
        }

        updateData.currentStage = targetStage;
        if (targetStage === PipelineStage.LOST) {
          updateData.lostAt = new Date();
        } else {
          updateData.lostAt = null;
        }
        shouldLogPipeline = true;
      }
    }
    if (assignedUserId !== undefined) updateData.assignedUserId = assignedUserId;
    if (address !== undefined) updateData.address = address ? address.trim() : null;
    if (billingAddress !== undefined)
      updateData.billingAddress = billingAddress ? billingAddress.trim() : null;
    if (channelPartnerId !== undefined)
      updateData.channelPartnerId = channelPartnerId || null;

    if (ebNumber !== undefined) {
      if (!ebNumber?.trim()) {
        return NextResponse.json({ error: "EB Number cannot be empty" }, { status: 400 });
      }
      updateData.ebNumber = ebNumber.trim();
    }

    if (broughtByAgentName !== undefined) {
      if (existing.source !== "IN_OFFICE" && broughtByAgentName) {
        return NextResponse.json(
          { error: "Agent name can only be set when lead source is In-Office" },
          { status: 400 },
        );
      }
      updateData.broughtByAgentName = broughtByAgentName
        ? broughtByAgentName.trim()
        : null;
    }

    const finalCustomer = await prisma.$transaction(async (tx) => {
      const updated = await tx.customer.update({
        where: { id },
        data: updateData,
      });

      if (shouldLogPipeline && targetStage) {
        await tx.pipelineHistory.create({
          data: {
            customerId: id,
            fromStage: existing.currentStage,
            toStage: targetStage,
            changedById: user.id,
            note: (body.note || "").trim(),
          },
        });

        await tx.leadActivity.create({
          data: {
            leadId: id,
            userId: user.id,
            action: "STAGE_CHANGED",
            fromStage: existing.currentStage,
            toStage: targetStage,
            notes: (body.note || "").trim(),
          },
        });
      }

      if (followUpDate !== undefined) {
        if (followUpDate === null || followUpDate === "Done") {
          await tx.reminder.updateMany({
            where: { customerId: id, status: "PENDING" },
            data: {
              status: "COMPLETED",
              completedAt: new Date(),
              completedById: user.id,
            },
          });
        } else {
          const dueDate = new Date(followUpDate);
          const earliestActive = await tx.reminder.findFirst({
            where: { customerId: id, status: "PENDING" },
            orderBy: { dueAt: "asc" },
          });

          if (earliestActive) {
            await tx.reminder.update({
              where: { id: earliestActive.id },
              data: { dueAt: dueDate },
            });
          } else {
            await tx.reminder.create({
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

      // Refetch update with correct reminders and detailed relations
      return (await tx.customer.findUnique({
        where: { id },
        include: {
          city: true,
          assignedUser: true,
          channelPartner: true,
          siteAssessments: {
            select: {
              recommendedSystemCapacity: true,
              createdAt: true,
            },
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
          },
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
          projects: {
            include: {
              invoices: {
                include: {
                  payments: {
                    orderBy: { paidAt: "desc" },
                  },
                },
              },
            },
          },
          leadActivities: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      })) as any;
    });

    const mappedUpdated = finalCustomer
      ? {
          ...finalCustomer,
          reminders: finalCustomer.reminders.map(mapReminder),
        }
      : null;

    return NextResponse.json(serialize(mappedUpdated));
  } catch (error: any) {
    const status =
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: error.message || "Failed to update lead" },
      { status },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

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
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: error.message || "Failed to delete lead" },
      { status },
    );
  }
}
