import prisma from "@/db/prisma";
import { ConversationPlatform } from "@prisma/client";

export async function getOrCreateConversation(
  platformStr: string,
  platformUserId: string,
) {
  const platform =
    platformStr === "Instagram DM"
      ? ConversationPlatform.INSTAGRAM
      : ConversationPlatform.FACEBOOK;

  let conversation = await prisma.conversation.findUnique({
    where: {
      platform_platformUserId: {
        platform,
        platformUserId,
      },
    },
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        platform,
        platformUserId,
      },
    });
  }

  return conversation;
}
