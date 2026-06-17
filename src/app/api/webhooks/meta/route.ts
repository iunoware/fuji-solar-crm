// app/api/webhooks/meta/route.ts
import { NextResponse } from "next/server";
import crypto from "crypto";
import { getOrCreateConversation, saveMessage } from "@/lib/saveMessage";
import { MessageDirection } from "@prisma/client";

// console.log("EVENT KEYS:", Object.keys(event));

// ── GET: one-time webhook verification by Meta
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
    console.log("Webhook verified by Meta");
    return new Response(challenge, { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

// ── POST: receive every incoming DM
export async function POST(request: Request) {
  console.log("========== WEBHOOK HIT ==========");

  const rawBody = await request.text();

  console.log("RAW BODY:");
  console.log(rawBody);

  // 1. Verify the request is genuinely from a registered Meta App
  const signature = request.headers.get("x-hub-signature-256");

  const verifySignature = (secret: string | undefined) => {
    if (!secret) return false;
    const expected =
      "sha256=" +
      crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    return signature === expected;
  };

  // Support verifying signature against both app secrets if present, fallback to META_APP_SECRET
  const isFBVerified = verifySignature(process.env.META_APP_SECRET);
  const isInstaVerified = verifySignature(process.env.INST_APP_SECRET);

  if (!isFBVerified && !isInstaVerified) {
    console.error("❌ Signature mismatch — not from a verified Meta App");
    return new Response("Unauthorized", { status: 403 });
  }

  // 2. Parse payload and process message events
  const body = JSON.parse(rawBody);
  console.log("OBJECT TYPE:", body.object);
  console.log(JSON.stringify(body, null, 2));

  // Determine dynamic source based on the webhook object type (page vs instagram)
  const source = body.object === "instagram" ? "Instagram DM" : "Facebook DM";
  console.log(
    `ℹ️ Webhook event received for object type: "${body.object}" -> Mapping to CRM Source: "${source}"`,
  );

  // 3. Loop through every message event
  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      // console.log("EVENT KEYS:", Object.keys(event));
      // console.log("FULL EVENT:");
      // console.log(JSON.stringify(event, null, 2));

      const text = event.message?.text; // their message text
      const isEcho = !!event.message?.is_echo; // true = YOUR OWN sent messages
      const customerPlatformId = isEcho
        ? event.recipient?.id
        : event.sender?.id;
      const senderId = event.sender?.id;
      const metaMessageId = event.message?.mid || null;

      // Also handle postback button payloads if text is not directly present
      let messageText = text;
      if (!messageText && event.postback?.payload) {
        messageText = event.postback.payload;
        console.log(`Received Postback payload: "${messageText}"`);
      }

      if (!messageText || !customerPlatformId || !senderId) continue;

      if (isEcho) {
        console.log("📤 OUTBOUND MESSAGE");
      } else {
        console.log("📩 INBOUND MESSAGE");
      }
      console.log(`Sender ID: ${senderId}`);
      console.log(`Meta Message ID: ${metaMessageId}`);

      try {
        // Find or create conversation using the customer's platform ID
        const conversation = await getOrCreateConversation(
          source,
          customerPlatformId,
        );

        console.log(`Conversation ID: ${conversation.id}`);

        // Save DM as a Message record (INBOUND or OUTBOUND)
        await saveMessage({
          conversationId: conversation.id,
          senderId: senderId,
          text: messageText,
          metaMessageId: metaMessageId,
          direction: isEcho
            ? MessageDirection.OUTBOUND
            : MessageDirection.INBOUND,
        });

        console.log(`✅ Message stored in conversation ${conversation.id}`);
      } catch (error) {
        console.error(
          `❌ Failed to process message for customer ${customerPlatformId}:`,
          error,
        );
      }
    }
  }

  return NextResponse.json({ status: "ok" });
}
