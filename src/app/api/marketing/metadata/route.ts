/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/db/prisma";
import { LeadSource, CampaignStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    // 1. Available Years
    // Derived dynamically from MarketingCampaign records startDates
    const campaigns = await prisma.marketingCampaign.findMany({
      select: { startDate: true },
    });

    const uniqueYears = Array.from(
      new Set(campaigns.map((c) => c.startDate.getFullYear().toString())),
    ).sort((a, b) => b.localeCompare(a));

    const years =
      uniqueYears.length > 0 ? uniqueYears : [new Date().getFullYear().toString()];

    // 2. Lead Sources
    const leadSourceLabels: Record<string, string> = {
      FACEBOOK: "Facebook",
      INSTAGRAM: "Instagram",
      WHATSAPP: "WhatsApp",
      REFERRAL: "Referral",
      CHANNEL_PARTNER: "Channel Partner",
      INDIAMART: "IndiaMART",
      JUSTDIAL: "Justdial",
      WALK_IN: "Walk-In",
      OTHER: "Other",
    };

    const leadSources = Object.values(LeadSource).map((val) => ({
      value: val,
      label: leadSourceLabels[val] || val,
    }));

    // 3. Campaign Statuses
    const statusLabels: Record<string, string> = {
      ACTIVE: "Running",
      PAUSED: "Paused",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
    };

    const statuses = Object.values(CampaignStatus).map((val) => ({
      value: val,
      label: statusLabels[val] || val,
    }));

    // 4. Cities
    const cities = await prisma.city.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      years,
      leadSources,
      statuses,
      cities,
    });
  } catch (error: any) {
    console.error("[Marketing Metadata API] GET error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
