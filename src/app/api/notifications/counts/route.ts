import { NextResponse } from "next/server";
import prisma from "@/db/prisma";

export async function GET() {
  try {
    // 1. Calculate unread conversation messages count via DB aggregation
    const conversationAggregate = await prisma.conversation.aggregate({
      _sum: {
        unreadCount: true,
      },
    });

    const conversationUnread = conversationAggregate._sum.unreadCount || 0;

    // 2. Extensible response payload for future module notifications (Leads, Tasks, Payments, etc.)
    return NextResponse.json(
      {
        conversationUnread,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    console.error("❌ Error fetching notification counts:", error);
    return NextResponse.json(
      {
        conversationUnread: 0,
      },
      { status: 500 },
    );
  }
}
