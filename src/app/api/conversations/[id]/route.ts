import { NextResponse } from "next/server";
import prisma from "@/db/prisma";
import {
  MessageDirection,
  ConversationStatus,
  PipelineStage,
} from "@prisma/client";
import {
  hasQualifyingInstallationRecord,
  isInstallationOrSubsequentStage,
  INSTALLATION_VALIDATION_ERROR_MESSAGE,
} from "@/lib/installation-validation";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// Map frontend status to ConversationStatus enum
function mapFrontendStatusToConversationStatus(
  status: string,
): ConversationStatus {
  switch (status) {
    case "new":
      return ConversationStatus.NEW;
    case "contacted":
      return ConversationStatus.AWAITING_DETAILS;
    case "sitevisit":
    case "quoted":
    case "negotiation":
      return ConversationStatus.QUALIFIED;
    case "won":
      return ConversationStatus.CONVERTED;
    case "lost":
      return ConversationStatus.CLOSED;
    default:
      return ConversationStatus.NEW;
  }
}

// Map frontend status to Customer PipelineStage enum
function mapFrontendStatusToPipelineStage(
  status: string,
): PipelineStage | null {
  switch (status) {
    case "new":
      return PipelineStage.LEAD_REGISTRATION;
    case "contacted":
      return PipelineStage.QUALIFIED;
    case "sitevisit":
      return PipelineStage.SITE_VISIT_SCHEDULED;
    case "quoted":
      return PipelineStage.QUOTATION_DRAFTED;
    case "negotiation":
      return PipelineStage.QUOTATION_APPROVED;
    case "won":
      return PipelineStage.INSTALLATION_COMPLETED;
    case "lost":
      return PipelineStage.LOST;
    default:
      return null;
  }
}

// ── GET: Fetch conversation details and messages
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const conversation = await prisma.conversation.update({
      where: { id },
      data: { unreadCount: 0 },
      include: {
        customer: true,
        messages: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    }).catch(() => null);

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(conversation);
  } catch (error) {
    console.error("❌ Error fetching conversation:", error);
    return NextResponse.json(
      { error: "Failed to fetch conversation" },
      { status: 500 },
    );
  }
}

// ── POST: Create/Save a message in this conversation
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { text, senderId, direction } = body;

    if (!text) {
      return NextResponse.json(
        { error: "Message text is required" },
        { status: 400 },
      );
    }

    // Save outbound/inbound message to database
    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: senderId || "Agent",
        text,
        direction:
          direction === "INBOUND"
            ? MessageDirection.INBOUND
            : MessageDirection.OUTBOUND,
      },
    });

    // Update conversation lastMessageAt and unreadCount fields
    await prisma.conversation.update({
      where: { id },
      data: {
        lastMessageAt: new Date(),
        ...(direction === "INBOUND" ? { unreadCount: { increment: 1 } } : {}),
      },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error("❌ Error creating message:", error);
    return NextResponse.json(
      { error: "Failed to save message" },
      { status: 500 },
    );
  }
}

// ── PUT: Update conversation/lead details
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { leadStatus, location, assignedTo } = body;

    // 1. Fetch current conversation to find customerId 
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    // 2. Perform updates
    const dbStatus = leadStatus
      ? mapFrontendStatusToConversationStatus(leadStatus)
      : undefined;

    const updatedConversation = await prisma.conversation.update({
      where: { id },
      data: {
        ...(dbStatus ? { status: dbStatus } : {}),
      },
    });

    // 3. Update customer if associated
    if (conversation.customerId) {
      const dbStage = leadStatus
        ? mapFrontendStatusToPipelineStage(leadStatus)
        : null;

      if (dbStage && isInstallationOrSubsequentStage(dbStage)) {
        const qualifying = await hasQualifyingInstallationRecord(
          prisma,
          conversation.customerId,
        );
        if (!qualifying) {
          return NextResponse.json(
            { error: INSTALLATION_VALIDATION_ERROR_MESSAGE },
            { status: 400 },
          );
        }
      }

      await prisma.customer.update({
        where: { id: conversation.customerId },
        data: {
          ...(location ? { address: location } : {}),
          ...(dbStage ? { currentStage: dbStage } : {}),
        },
      });
    }

    return NextResponse.json({
      success: true,
      conversation: updatedConversation,
    });
  } catch (error) {
    console.error("❌ Error updating conversation/lead:", error);
    return NextResponse.json(
      { error: "Failed to update lead" },
      { status: 500 },
    );
  }
}
