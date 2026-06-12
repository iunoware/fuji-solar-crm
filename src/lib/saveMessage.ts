import prisma from "@/db/prisma";

export async function saveMessage({
  conversationId,
  senderId,
  text,
  metaMessageId,
}: {
  conversationId: string;
  senderId: string;
  text: string;
  metaMessageId?: string;
}) {
  return prisma.message.create({
    data: {
      conversationId,
      senderId,
      text,
      metaMessageId,
      direction: "INBOUND",
    },
  });
}
