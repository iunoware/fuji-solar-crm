import { NextResponse } from "next/server";
import prisma from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const conversations = await prisma.conversation.findMany({
      include: {
        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
        customer: true,
      },
      orderBy: {
        lastMessageAt: "desc",
      },
    });

    const formattedConversations = conversations.map((conversation) => ({
      id: conversation.id,
      platform: conversation.platform,
      platformUserId: conversation.platformUserId,
      status: conversation.status,
      username: conversation.username,
      displayName: conversation.displayName,
      customerId: conversation.customerId,

      customerName:
        conversation.displayName ||
        conversation.username ||
        conversation.customer?.name ||
        conversation.platformUserId,

      customerPhone: conversation.customer?.phone || null,

      lastMessage: conversation.messages[0]?.text || "",

      lastMessageDirection: conversation.messages[0]?.direction || null,

      lastMessageAt: conversation.lastMessageAt,

      unreadCount: conversation.unreadCount,

      createdAt: conversation.createdAt,

      messageCount: conversation.messages.length,
    }));

    return NextResponse.json(formattedConversations);
  } catch (error) {
    console.error("❌ Error fetching conversations:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch conversations",
      },
      {
        status: 500,
      },
    );
  }
}
