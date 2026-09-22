/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/db/prisma";
import {
  getMarketingCampaigns,
  getCampaignPerformanceStats,
} from "@/lib/marketing/marketing-service";
import { LeadSource, CampaignStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const cityId = searchParams.get("cityId") || undefined;
    const source = searchParams.get("source") || undefined;

    console.log(`[Campaigns API] Listing campaigns with query:`, {
      search,
      status,
      cityId,
      source,
    });

    const rawCampaigns = await getMarketingCampaigns({ search, status, cityId, source });
    const campaignsList = await getCampaignPerformanceStats(rawCampaigns);

    return NextResponse.json(campaignsList);
  } catch (error: any) {
    console.error("[Campaigns API] GET error:", error);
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

export async function POST(request: Request) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, source, amount, cityId, startDate, endDate, notes, status } = body;

    // VALIDATIONS
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Campaign name is required" }, { status: 400 });
    }

    if (!source || !Object.values(LeadSource).includes(source as LeadSource)) {
      return NextResponse.json(
        { error: "A valid Lead Source is required" },
        { status: 400 },
      );
    }

    if (
      amount === undefined ||
      amount === null ||
      isNaN(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return NextResponse.json(
        { error: "Amount must be a positive number greater than 0" },
        { status: 400 },
      );
    }

    if (!startDate) {
      return NextResponse.json({ error: "Start date is required" }, { status: 400 });
    }

    const startDateTime = new Date(startDate);
    let endDateTime: Date | null = null;

    if (endDate) {
      endDateTime = new Date(endDate);
      if (endDateTime < startDateTime) {
        return NextResponse.json(
          { error: "End Date cannot be before Start Date" },
          { status: 400 },
        );
      }
    }

    let resolvedCityId: string | null = null;
    if (cityId && cityId !== "All") {
      resolvedCityId = cityId;
    }

    console.log(
      `[Campaigns API] Creating marketing campaign "${name}" for source ${source} in city ${cityId}`,
    );

    const newCampaign = await prisma.marketingCampaign.create({
      data: {
        name: name.trim(),
        source: source as LeadSource,
        amount: Number(amount),
        cityId: resolvedCityId,
        startDate: startDateTime,
        endDate: endDateTime,
        notes: notes ? notes.trim() : null,
        status: status ? (status as CampaignStatus) : CampaignStatus.ACTIVE,
        createdById: user.id,
      },
      include: {
        city: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const [annotatedCampaign] = await getCampaignPerformanceStats([newCampaign]);

    return NextResponse.json(annotatedCampaign, { status: 201 });
  } catch (error: any) {
    console.error("[Campaigns API] POST error:", error);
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
