// @lib/saveMessage.tsx

import prisma from "@/db/prisma";
import { ConversationPlatform, MessageDirection } from "@prisma/client";

/**
 * Maps the source string to ConversationPlatform enum
 */
function mapSourceToPlatform(source: string): ConversationPlatform {
  if (source === "Instagram DM") {
    return ConversationPlatform.INSTAGRAM;
  }
  return ConversationPlatform.FACEBOOK;
}

/**
 * Finds or creates a Conversation for a platform user
 */
export async function getOrCreateConversation(
  source: string,
  platformUserId: string,
) {
  const platform = mapSourceToPlatform(source);

  const conversation = await prisma.conversation.upsert({
    where: {
      platform_platformUserId: {
        platform,
        platformUserId,
      },
    },
    update: {},
    create: {
      platform,
      platformUserId,
      status: "NEW",
    },
  });

  return conversation;
}

interface SaveMessageInput {
  conversationId: string;
  senderId: string;
  text: string;
  metaMessageId?: string | null;
  direction: MessageDirection;
}

/**
 * Saves an incoming or outgoing message record and links it to the conversation
 */
export async function saveMessage(input: SaveMessageInput) {
  try {
    // If a metaMessageId is provided, check for duplication to prevent unique constraint violations
    if (input.metaMessageId) {
      const existing = await prisma.message.findUnique({
        where: { metaMessageId: input.metaMessageId },
      });
      if (existing) {
        console.log(
          `⚠️ Message with metaMessageId "${input.metaMessageId}" already exists. Skipping database write.`,
        );
        return existing;
      }
    }

    const message = await prisma.message.create({
      data: {
        conversationId: input.conversationId,
        senderId: input.senderId,
        text: input.text,
        metaMessageId: input.metaMessageId || null,
        direction: input.direction,
      },
    });

    // Update conversation lastMessageAt field
    await prisma.conversation.update({
      where: { id: input.conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  } catch (error) {
    console.error("❌ Error in saveMessage helper:", error);
    throw error;
  }
}
