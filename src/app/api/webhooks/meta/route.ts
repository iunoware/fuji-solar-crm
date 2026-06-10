// app/api/webhooks/meta/route.ts
import { NextResponse } from "next/server";
import crypto from "crypto";
import { parseLeadMessage } from "@/lib/parseLeadMessage";
import { saveLeadToCRM } from "@/lib/saveLead";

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
  const rawBody = await request.text();

  // 1. Verify the request is genuinely from Meta
  const signature = request.headers.get("x-hub-signature-256");
  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", process.env.META_APP_SECRET!)
      .update(rawBody)
      .digest("hex");

  if (signature !== expected) {
    console.error(" Signature mismatch — not from Meta");
    return new Response("Unauthorized", { status: 403 });
  }

  // 2. Always respond 200 immediately — Meta retries if you're slow
  const body = JSON.parse(rawBody);

  // 3. Loop through every message event
  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      const psid = event.sender?.id; // sender's Meta ID
      const text = event.message?.text; // their message text
      const isEcho = event.message?.is_echo; // true = YOUR OWN sent messages

      // Skip echoes — these are the messages YOUR page sends
      if (isEcho) continue;
      if (!text || !psid) continue;

      console.log(` Message from ${psid}: ${text}`);

      // 4. Try to parse Name / Mobile / City from the reply
      const parsed = parseLeadMessage(text);
      console.log("Parsed lead data:", parsed);

      // 5. Only save if we got at least a phone number
      if (parsed.phone) {
        await saveLeadToCRM({
          name: parsed.name,
          phone: parsed.phone,
          city: parsed.city,
          source: "Facebook DM",
          psid: psid,
        });
      } else {
        // Couldn't parse — log it for manual review
        console.log(` Could not extract phone from message: "${text}"`);
      }
    }
  }

  return NextResponse.json({ status: "ok" });
}
