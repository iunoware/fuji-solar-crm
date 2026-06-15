import { NextRequest, NextResponse } from "next/server";
import prisma from "@/db/prisma";

export async function POST(req: NextRequest) {
  try {
    const { conversationId, text } = await req.json();

    if (!conversationId || !text?.trim()) {
      return NextResponse.json(
        { error: "conversationId and text are required" },
        { status: 400 },
      );
    }

    const conversation = await prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    const recipientId = conversation.platformUserId;

    const response = await fetch(
      `https://graph.facebook.com/v23.0/me/messages?access_token=${process.env.META_PAGE_ACCESS_TOKEN}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipient: {
            id: recipientId,
          },
          messaging_type: "RESPONSE",
          message: {
            text,
          },
        }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Meta Error:", result);

      return NextResponse.json(
        {
          error: result.error?.message || "Failed to send message",
        },
        { status: 500 },
      );
    }

    const savedMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: "FUJI_CRM",
        metaMessageId: result.message_id,
        direction: "OUTBOUND",
        text,
      },
    });

    await prisma.conversation.update({
      where: {
        id: conversation.id,
      },
      data: {
        lastMessageAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}
