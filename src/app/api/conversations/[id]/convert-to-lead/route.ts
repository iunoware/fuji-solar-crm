import { NextResponse } from "next/server";
import prisma from "@/db/prisma";
import {
  LeadSource,
  PipelineStage,
  ConversationStatus,
} from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await params;
    const body = await request.json();
    const { name, phone, email, cityId, address, channelPartnerId } = body;

    // 1. Validate inputs
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!phone || !phone.trim()) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }
    if (!cityId) {
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    }

    // CITY_ADMIN cannot create leads outside their city
    if (user.role === "CITY_ADMIN" && cityId !== user.cityId) {
      return NextResponse.json(
        { error: "You can only create leads in your assigned city" },
        { status: 403 },
      );
    }

    const assignedUserId = user.id;

    // 2. Validate conversation exists
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // 3. Check if already converted
    if (conversation.customerId) {
      return NextResponse.json(
        { error: "Customer already exists for this conversation." },
        { status: 400 }
      );
    }

    // 4. Map platform to LeadSource
    let source: LeadSource = LeadSource.OTHER;
    if (conversation.platform === "INSTAGRAM") {
      source = LeadSource.INSTAGRAM;
    } else if (conversation.platform === "FACEBOOK") {
      source = LeadSource.FACEBOOK;
    } else if (conversation.platform === "WHATSAPP") {
      source = LeadSource.WHATSAPP;
    }

    // 5. Prevent duplicate lead creation by phone
    let lead = await prisma.customer.findUnique({
      where: { phone },
    });

    if (!lead) {
      // Create new Lead (Customer)
      lead = await prisma.customer.create({
        data: {
          name: name.trim(),
          phone: phone.trim(),
          email: email ? email.trim() : null,
          cityId,
          assignedUserId,
          source,
          currentStage: PipelineStage.LEAD_REGISTRATION,
          address: address ? address.trim() : null,
          channelPartnerId: channelPartnerId || null,
        },
      });

      // Log pipeline entry
      await prisma.pipelineHistory.create({
        data: {
          customerId: lead.id,
          fromStage: null,
          toStage: PipelineStage.LEAD_REGISTRATION,
          changedById: assignedUserId,
        },
      });

      // Create 2-hour follow-up reminder
      const dueAt = new Date();
      dueAt.setHours(dueAt.getHours() + 2);

      await prisma.reminder.create({
        data: {
          customerId: lead.id,
          createdById: assignedUserId,
          assignedToId: assignedUserId,
          title: `Call ${lead.name} — new ${conversation.platform}`,
          dueAt,
          status: "PENDING",
        },
      });
    }

    // 6. Link lead to Conversation and set status to CONVERTED
    await prisma.conversation.update({
      where: { id },
      data: {
        customerId: lead.id,
        status: ConversationStatus.CONVERTED,
      },
    });

    return NextResponse.json({
      success: true,
      lead,
    });
  } catch (error) {
    console.error("❌ Error converting conversation to lead:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to convert to lead";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
} 
