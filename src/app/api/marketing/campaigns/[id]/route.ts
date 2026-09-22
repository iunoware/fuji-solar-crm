/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/db/prisma";
import { getCampaignPerformanceStats } from "@/lib/marketing/marketing-service";
import { LeadSource, CampaignStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Campaign ID is required" }, { status: 400 });
    }

    console.log(`[Campaign API] GET campaign ID: "${id}"`);

    const campaign = await prisma.marketingCampaign.findUnique({
      where: { id },
      include: {
        city: {
          select: {
            id: true,
            name: true
          }
        },
        createdBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    const [annotatedCampaign] = await getCampaignPerformanceStats([campaign]);
    return NextResponse.json(annotatedCampaign);
  } catch (error: any) {
    console.error("[Campaign API] GET error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Campaign ID is required" }, { status: 400 });
    }

    const body = await request.json();
    const { name, source, amount, cityId, startDate, endDate, notes, status } = body;

    // VALIDATIONS
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Campaign name is required" }, { status: 400 });
    }

    if (!source || !Object.values(LeadSource).includes(source as LeadSource)) {
      return NextResponse.json({ error: "A valid Lead Source is required" }, { status: 400 });
    }

    if (amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json({ error: "Amount must be a positive number greater than 0" }, { status: 400 });
    }

    if (!startDate) {
      return NextResponse.json({ error: "Start date is required" }, { status: 400 });
    }

    const startDateTime = new Date(startDate);
    let endDateTime: Date | null = null;
    
    if (endDate) {
      endDateTime = new Date(endDate);
      if (endDateTime < startDateTime) {
        return NextResponse.json({ error: "End Date cannot be before Start Date" }, { status: 400 });
      }
    }

    // Verify existence
    const existing = await prisma.marketingCampaign.findUnique({
      where: { id }
    });
    if (!existing) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    let resolvedCityId: string | null = null;
    if (cityId && cityId !== "All") {
      resolvedCityId = cityId;
    }

    console.log(`[Campaign API] Updating campaign ID: "${id}"`);

    const updatedCampaign = await prisma.marketingCampaign.update({
      where: { id },
      data: {
        name: name.trim(),
        source: source as LeadSource,
        amount: Number(amount),
        cityId: resolvedCityId,
        startDate: startDateTime,
        endDate: endDateTime,
        notes: notes ? notes.trim() : null,
        status: status ? (status as CampaignStatus) : CampaignStatus.ACTIVE
      },
      include: {
        city: {
          select: {
            id: true,
            name: true
          }
        },
        createdBy: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    const [annotatedCampaign] = await getCampaignPerformanceStats([updatedCampaign]);
    return NextResponse.json(annotatedCampaign);
  } catch (error: any) {
    console.error("[Campaign API] PUT error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require role SUPER_ADMIN or CITY_ADMIN
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Campaign ID is required" }, { status: 400 });
    }

    // Verify existence
    const existing = await prisma.marketingCampaign.findUnique({
      where: { id }
    });
    if (!existing) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    console.log(`[Campaign API] Deleting campaign ID: "${id}"`);

    await prisma.marketingCampaign.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Campaign deleted successfully" });
  } catch (error: any) {
    console.error("[Campaign API] DELETE error:", error);
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
