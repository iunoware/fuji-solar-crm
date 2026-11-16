// src\app\api\projects\[id]\contractor-works\[workId]\route.ts

import { ContractorWorkType } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Internal Server Error";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ error: message }, { status: 500 });
}

export async function PATCH(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string; workId: string }>;
  },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id: projectId, workId } = await params;
    const body = await request.json();

    const existingWork = await prisma.projectContractorWork.findFirst({
      where: {
        id: workId,
        projectId,
      },
    });

    if (!existingWork) {
      return NextResponse.json({ error: "Contractor work not found" }, { status: 404 });
    }

    if (
      body.workType &&
      !Object.values(ContractorWorkType).includes(body.workType as ContractorWorkType)
    ) {
      return NextResponse.json({ error: "Invalid work type" }, { status: 400 });
    }

    if (body.contractorName !== undefined && !body.contractorName?.trim()) {
      return NextResponse.json({ error: "Contractor name is required" }, { status: 400 });
    }

    const updatedWork = await prisma.projectContractorWork.update({
      where: {
        id: workId,
      },
      // data: {
      //   workType: body.workType,
      //   contractorName: body.contractorName?.trim(),
      //   companyName: body.companyName?.trim() || null,
      //   phone: body.phone?.trim() || null,
      //   address: body.address?.trim() || null,
      //   workDescription: body.workDescription?.trim() || null,
      //   startedAt: body.startedAt ? new Date(body.startedAt) : null,
      //   completedAt: body.completedAt ? new Date(body.completedAt) : null,
      //   remarks: body.remarks?.trim() || null,
      // },
      data: {
        ...(body.workType !== undefined && {
          workType: body.workType as ContractorWorkType,
        }),

        ...(body.contractorName !== undefined && {
          contractorName: body.contractorName.trim(),
        }),

        ...(body.companyName !== undefined && {
          companyName: body.companyName?.trim() || null,
        }),

        ...(body.phone !== undefined && {
          phone: body.phone?.trim() || null,
        }),

        ...(body.address !== undefined && {
          address: body.address?.trim() || null,
        }),

        ...(body.workDescription !== undefined && {
          workDescription: body.workDescription?.trim() || null,
        }),

        ...(body.startedAt !== undefined && {
          startedAt: body.startedAt ? new Date(body.startedAt) : null,
        }),

        ...(body.completedAt !== undefined && {
          completedAt: body.completedAt ? new Date(body.completedAt) : null,
        }),

        ...(body.remarks !== undefined && {
          remarks: body.remarks?.trim() || null,
        }),
      },
    });

    return NextResponse.json(serialize(updatedWork));
  } catch (error: unknown) {
    console.error("PATCH contractor work error:", error);
    return errorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string; workId: string }>;
  },
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const { id: projectId, workId } = await params;

    const existingWork = await prisma.projectContractorWork.findFirst({
      where: {
        id: workId,
        projectId,
      },
    });

    if (!existingWork) {
      return NextResponse.json({ error: "Contractor work not found" }, { status: 404 });
    }

    await prisma.projectContractorWork.delete({
      where: {
        id: workId,
      },
    });

    return NextResponse.json({
      message: "Contractor work deleted successfully",
    });
  } catch (error: unknown) {
    console.error("DELETE contractor work error:", error);
    return errorResponse(error);
  }
}
