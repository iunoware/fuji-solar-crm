// src\app\api\site-engineer\projects\[id]\completion-report\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { getEditAccess } from "@/lib/completion-window";
import {
  buildCompletionReportData,
  reportToForm,
  validateCompletionReport,
} from "@/lib/completion-report";

export const dynamic = "force-dynamic";

const ROLES = [
  "SUPER_ADMIN",
  "MANAGER",
  "CITY_ADMIN",
  "SITE_ENGINEER",
  "SITE_ASSESSOR",
] as const;

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  console.error("Completion report error:", error);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

function findProject(id: string) {
  return prisma.project.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true,
      status: true,
      customerId: true,
      assignedEngineerId: true,
      actualStartDate: true,
      actualCompletionDate: true,
    },
  });
}

// GET: load the report
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(...ROLES);
    const { id } = await params;

    const project = await findProject(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const access = await getEditAccess(user, project);
    if (!access.canView) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const report = await prisma.projectCompletionReport.findFirst({
      where: { projectId: id },
    });

    // return NextResponse.json({
    //   report: report ? reportToForm(report) : null,
    //   hasSignature: Boolean(report?.clientSignature),
    //   canEdit: access.canEdit,
    //   editableUntil: access.editableUntil,
    //   projectStatus: project.status,
    // });
    return NextResponse.json({
      report: report ? reportToForm(report) : null,
      defaults: {
        projectStartDate:
          project.actualStartDate?.toISOString().split("T")[0] ?? "",
        projectEndDate:
          project.actualCompletionDate?.toISOString().split("T")[0] ?? "",
      },
      hasSignature: Boolean(report?.clientSignature),
      canEdit: access.canEdit,
      editableUntil: access.editableUntil,
      projectStatus: project.status,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

// PUT: save the report (works as a draft while the project is running)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(...ROLES);
    const { id } = await params;

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const project = await findProject(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const access = await getEditAccess(user, project);
    if (!access.canView) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!access.canEdit) {
      return NextResponse.json(
        { error: "The 5-day edit period for this project is over." },
        { status: 403 },
      );
    }

    const validationError = validateCompletionReport(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const data = buildCompletionReportData(body);

    const existing = await prisma.projectCompletionReport.findFirst({
      where: { projectId: id },
    });

    if (existing) {
      await prisma.projectCompletionReport.update({
        where: { id: existing.id },
        data: {
          ...data,
          // keep the old signature if no new one was drawn
          clientSignature: data.clientSignature || existing.clientSignature,
        },
      });
    } else {
      await prisma.projectCompletionReport.create({
        data: {
          ...data,
          customerId: project.customerId,
          projectId: project.id,
          submittedById: user.id,
          siteEngineerId: project.assignedEngineerId,
        },
      });
    }

    return NextResponse.json({ message: "Completion report saved" });
  } catch (error) {
    return errorResponse(error);
  }
}
