// src/app/api/projects/[id]/photos/route.ts

import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { getEditAccess } from "@/lib/completion-window";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { isWorkflowStageId } from "@/lib/site-engineer-projects";
import { canDeletePhoto, canViewPhotos } from "@/lib/photo-rules";

export const dynamic = "force-dynamic";

const MAX_PHOTOS_PER_STAGE = 20;
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".heic"];

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  console.error("Project photos error:", error);

  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

//  LIST PHOTOS
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await params;

    const project = await prisma.project.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, status: true, assignedEngineerId: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (!canViewPhotos(user, project.assignedEngineerId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const access = await getEditAccess(user, project);

    const photos = await prisma.projectStagePhoto.findMany({
      where: { projectId: id },
      include: { uploadedBy: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      photos: photos.map((photo) => ({
        id: photo.id,
        stageId: photo.stageId,
        fileName: photo.fileName,
        url: `/api/project-photos/${photo.id}`,
        createdAt: photo.createdAt,
        uploadedByName: photo.uploadedBy.name,
        // canDelete: canDeletePhoto(user.role, project.status, photo.createdAt),
        canDelete: canDeletePhoto(user.role, access.canEdit),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

//  UPLOAD PHOTOS
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // const user = await requireRole("SITE_ENGINEER", "SITE_ASSESSOR");
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { id } = await params;

    const formData = await request.formData();
    const stageId = String(formData.get("stageId") ?? "");
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File);

    if (!isWorkflowStageId(stageId)) {
      return NextResponse.json(
        { error: "Invalid work stage" },
        { status: 400 },
      );
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No photos selected" },
        { status: 400 },
      );
    }

    const isAdmin = user.role === "SUPER_ADMIN" || user.role === "MANAGER";

    const project = await prisma.project.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(isAdmin ? {} : { assignedEngineerId: user.id }),
      },
      select: { id: true, status: true, assignedEngineerId: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const access = await getEditAccess(user, project);

    if (!access.canEdit) {
      return NextResponse.json(
        { error: "The 5-day edit period for this project is over." },
        { status: 403 },
      );
    }

    // check every file type first
    for (const file of files) {
      const extension = path.extname(file.name).toLowerCase();

      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        return NextResponse.json(
          { error: `${file.name} is not a supported photo` },
          { status: 400 },
        );
      }
    }

    // hidden limit (not shown in the UI)
    const existingCount = await prisma.projectStagePhoto.count({
      where: { projectId: id, stageId },
    });

    if (existingCount + files.length > MAX_PHOTOS_PER_STAGE) {
      return NextResponse.json(
        { error: "Too many photos for this work stage" },
        { status: 400 },
      );
    }

    // save files in public/uploads/projects/<projectId>/
    const folder = path.join(
      process.cwd(),
      "public",
      "uploads",
      "projects",
      id,
    );
    await mkdir(folder, { recursive: true });

    for (const file of files) {
      const extension = path.extname(file.name).toLowerCase();
      const savedName = `${randomUUID()}${extension}`;

      await writeFile(
        path.join(folder, savedName),
        Buffer.from(await file.arrayBuffer()),
      );

      await prisma.projectStagePhoto.create({
        data: {
          projectId: id,
          stageId,
          fileName: file.name,
          filePath: `uploads/projects/${id}/${savedName}`,
          uploadedById: user.id,
        },
      });
    }

    return NextResponse.json({ uploaded: files.length }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
