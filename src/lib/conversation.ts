import prisma from "@/db/prisma";

export async function getOrCreateConversation(
  platform: string,
  platformUserId: string,
) {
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
