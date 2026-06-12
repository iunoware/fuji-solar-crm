// app/api/webhooks/meta/route.ts
import { NextResponse } from "next/server";
import crypto from "crypto";
import { parseLeadMessage } from "@/lib/parseLeadMessage";
import { saveLeadToCRM } from "@/lib/saveLead";
import { saveMessage } from "@/lib/saveMessage";

// ── GET: one-time webhook verification by Meta
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
    console.log(" Webhook verified by Meta");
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

  // Log incoming raw request body for debugging
  console.log("Incoming Meta webhook POST request body:", rawBody);

  // 1. Verify the request is genuinely from a registered Meta App
  const signature = request.headers.get("x-hub-signature-256");

  const verifySignature = (secret: string | undefined) => {
    if (!secret) return false;
    const expected =
      "sha256=" +
      crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    return signature === expected;
  };

  // const isFBVerified = verifySignature(process.env.META_APP_SECRET);
  // const isInstaVerified = verifySignature(process.env.INST_APP_SECRET);

  // if (!isFBVerified && !isInstaVerified) {
  //   console.error("❌ Signature mismatch — not from a verified Meta App");
  //   return new Response("Unauthorized", { status: 403 });
  // }

  const isVerified = verifySignature(process.env.META_APP_SECRET);

  if (!isVerified) {
    console.error("❌ Signature mismatch");
    return new Response("Unauthorized", { status: 403 });
  }

  // 2. Parse payload and process message events
  const body = JSON.parse(rawBody);

  // Determine dynamic source based on the webhook object type (page vs instagram)
  const source = body.object === "instagram" ? "Instagram DM" : "Facebook DM";
  console.log(
    `ℹ️ Webhook event received for object type: "${body.object}" -> Mapping to CRM Source: "${source}"`,
  );

  // 3. Loop through every message event
  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      const psid = event.sender?.id; // sender's Meta ID
      const text = event.message?.text; // their message text
      const isEcho = event.message?.is_echo; // true = YOUR OWN sent messages

      // Skip echoes — these are the messages YOUR page sends
      if (isEcho) continue;

      // Also handle postback button payloads if text is not directly present
      let messageText = text;
      if (!messageText && event.postback?.payload) {
        messageText = event.postback.payload;
        console.log(`📩 Received Postback payload: "${messageText}"`);
      }

      if (!messageText || !psid) continue;

      console.log(`📩 Message from ${psid}: ${messageText}`);

      // new code to save all the messages
      const conversation = await getOrCreateConversation(source, psid);

      await saveMessage({
        conversationId: conversation.id,
        senderId: psid,
        text: messageText,
        metaMessageId: event.message?.mid,
      });

      // 4. Try to parse Name / Mobile / City from the reply
      const parsed = parseLeadMessage(messageText);
      console.log("Parsed lead data:", parsed);

      // 5. Only save if we got at least a phone number
      if (parsed.phone) {
        await saveLeadToCRM({
          name: parsed.name,
          phone: parsed.phone,
          city: parsed.city,
          source: source, // Use dynamic source instead of hardcoded
          psid: psid,
        });
      } else {
        // Couldn't parse — log it for manual review
        console.log(
          `⚠️ Could not extract phone from message: "${messageText}"`,
        );
      }
    }
  }

  return NextResponse.json({ status: "ok" });
}

// export async function POST(request: Request) {
//   console.log("========== WEBHOOK HIT ==========");

//   const body = await request.text();

//   console.log(body);

//   return Response.json({ ok: true });
// }
