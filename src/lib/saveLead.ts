// lib/saveLead.ts
import prisma from "@/db/prisma";
// import { parseLeadMessage } from "@/lib/parseLeadMessage";
import { LeadSource, PipelineStage } from "@prisma/client";

interface LeadInput {
  name: string | null;
  phone: string;
  city: string | null;
  source: string;
  psid?: string;
}

export async function saveLeadToCRM(lead: LeadInput) {
  try {
    // Dedup by phone
    const existing = await prisma.customer.findUnique({
      where: { phone: lead.phone },
    });

    if (existing) {
      console.log(`⚠️ Duplicate — ${lead.phone} already exists`);
      return existing;
    }

    // Map city name to city record
    const cityName = normaliseCityName(lead.city);
    const city = await prisma.city.findFirst({
      where: { name: cityName, isActive: true },
    });

    if (!city) {
      console.error(`❌ City not found: ${lead.city}`);
      return null;
    }

    // Get next available rep for this city
    const rep = await prisma.user.findFirst({
      where: { cityId: city.id, isActive: true, role: "CITY_ADMIN" },
    });

    if (!rep) {
      console.error(`❌ No rep found for city: ${cityName}`);
      return null;
    }

    // Map source string to enum
    const sourceMap: Record<string, LeadSource> = {
      "Facebook DM": LeadSource.FACEBOOK,
      "Instagram DM": LeadSource.INSTAGRAM,
      WhatsApp: LeadSource.WHATSAPP,
      Manual: LeadSource.OTHER,
    };
    const source = sourceMap[lead.source] || LeadSource.FACEBOOK;

    // Save customer (your schema calls leads "customers")
    const saved = await prisma.customer.create({
      data: {
        name: lead.name || "Unknown",
        phone: lead.phone,
        source: source,
        cityId: city.id,
        assignedUserId: rep.id,
        currentStage: PipelineStage.LEAD_REGISTRATION,
      },
    });

    console.log(`Customer saved — ID ${saved.id}`);

    // Log pipeline entry
    await prisma.pipelineHistory.create({
      data: {
        customerId: saved.id,
        fromStage: null,
        toStage: PipelineStage.LEAD_REGISTRATION,
        changedById: rep.id,
      },
    });

    // Create LeadActivity for LEAD_CREATED
    await prisma.leadActivity.create({
      data: {
        leadId: saved.id,
        userId: rep.id,
        action: "LEAD_CREATED",
        fromStage: null,
        toStage: PipelineStage.LEAD_REGISTRATION,
        notes: `Lead created from ${lead.source}`,
      },
    });

    // Create follow-up reminder
    const dueAt = new Date();
    dueAt.setHours(dueAt.getHours() + 2);

    await prisma.reminder.create({
      data: {
        customerId: saved.id,
        createdById: rep.id,
        assignedToId: rep.id,
        title: `Call ${lead.name || "new lead"} — new ${lead.source}`,
        dueAt,
        status: "PENDING",
      },
    });

    console.log(`✅ Automations complete for customer ${saved.id}`);
    return saved;
  } catch (error) {
    console.error("❌ Error saving lead:", error);
    throw error;
  }
}

function normaliseCityName(city: string | null): string {
  if (!city) return "Chennai"; // default
  const map: Record<string, string> = {
    chennai: "Chennai",
    madurai: "Madurai",
    trichy: "Madurai", // nearest branch
    coimbatore: "Chennai",
  };
  return map[city.toLowerCase()] || "Chennai";
}
