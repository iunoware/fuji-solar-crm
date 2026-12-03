// src\app\api\quotations\[id]\approve-project\route.ts

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage } from "@prisma/client";
import { ensureProjectForApprovedQuotation } from "@/lib/project-service";

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: { customer: true },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    // Only a SENT quotation can be approved by the customer
    if (quotation.status !== "SENT") {
      return NextResponse.json(
        { error: "Mark the quotation as sent before approving the project." },
        { status: 400 },
      );
    }

    // Do not create the project twice
    const existingProject = await prisma.project.findFirst({
      where: { quotationId: id, deletedAt: null },
    });
    if (existingProject) {
      return NextResponse.json(
        { error: "Project is already created for this quotation." },
        { status: 400 },
      );
    }

    const project = await prisma.$transaction(async (tx) => {
      const fromStage = quotation.customer.currentStage;

      // 1. Move customer to Customer Approved stage
      if (fromStage !== PipelineStage.QUOTATION_APPROVED) {
        await tx.customer.update({
          where: { id: quotation.customerId },
          data: { currentStage: PipelineStage.QUOTATION_APPROVED },
        });

        const note = `Customer approved quotation ${quotation.quotationNumber}. Project created.`;

        await tx.pipelineHistory.create({
          data: {
            customerId: quotation.customerId,
            fromStage,
            toStage: PipelineStage.QUOTATION_APPROVED,
            changedById: user.id,
            note,
          },
        });

        await tx.leadActivity.create({
          data: {
            leadId: quotation.customerId,
            userId: user.id,
            action: "STAGE_CHANGED",
            fromStage,
            toStage: PipelineStage.QUOTATION_APPROVED,
            notes: note,
          },
        });
      }

      // 2. Create the project
      const newProject = await ensureProjectForApprovedQuotation(id, user.id, tx);

      // 3. Quotation history
      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: "Customer Approved - Project Created",
          remarks: `Project ${newProject.projectCode} created.`,
        },
      });

      return newProject;
    });

    return NextResponse.json({
      success: true,
      projectId: project.id,
      projectCode: project.projectCode,
    });
  } catch (error: any) {
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error?.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "You do not have permission to approve the project." },
        { status: 403 },
      );
    }
    console.error("❌ Error approving project:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to approve project" },
      { status: 500 },
    );
  }
}
