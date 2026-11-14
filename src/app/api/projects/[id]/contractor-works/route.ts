// src\app\api\projects\[id]\contractor-works\route.ts

import { ContractorWorkType } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN", "SITE_ENGINEER");

    const { id: projectId } = await params;

    const contractorWorks = await prisma.projectContractorWork.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      contractorWorks: serialize(contractorWorks),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load contractor works";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id: projectId } = await params;
    const body = await request.json();

    const {
      workType,
      contractorName,
      companyName,
      phone,
      address,
      workDescription,
      startedAt,
      completedAt,
      remarks,
    } = body;

    if (
      !workType ||
      !Object.values(ContractorWorkType).includes(workType as ContractorWorkType)
    ) {
      return NextResponse.json({ error: "Valid work type is required" }, { status: 400 });
    }

    if (!contractorName?.trim()) {
      return NextResponse.json({ error: "Contractor name is required" }, { status: 400 });
    }

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const contractorWork = await prisma.projectContractorWork.create({
      data: {
        projectId,
        workType,
        contractorName: contractorName.trim(),
        companyName: companyName?.trim() || null,
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        workDescription: workDescription?.trim() || null,
        startedAt: startedAt ? new Date(startedAt) : null,
        completedAt: completedAt ? new Date(completedAt) : null,
        remarks: remarks?.trim() || null,
      },
    });

    return NextResponse.json(serialize(contractorWork), {
      status: 201,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to add contractor work";

    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
