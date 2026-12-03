// src/app/api/project-photos/[photoId]/route.ts

import { NextResponse } from "next/server";
import { readFile, unlink } from "fs/promises";
import path from "path";
// import { getEditAccess } from "@/lib/completion-window";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { canDeletePhoto, canViewPhotos } from "@/lib/photo-rules";
import { getEditAccess } from "@/lib/completion-window";

export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".heic": "image/heic",
};

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (message === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  console.error("Project photo error:", error);

  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

async function getPhoto(photoId: string) {
  return prisma.projectStagePhoto.findUnique({
    where: { id: photoId },
    include: {
      // project: { select: { status: true, assignedEngineerId: true } },
      project: { select: { id: true, status: true, assignedEngineerId: true } },
    },
  });
}

//  SHOW PHOTO
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ photoId: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { photoId } = await params;

    const photo = await getPhoto(photoId);

    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    if (!canViewPhotos(user, photo.project.assignedEngineerId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const file = await readFile(
      path.join(process.cwd(), "public", photo.filePath),
    );
    const extension = path.extname(photo.filePath).toLowerCase();

    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": CONTENT_TYPES[extension] ?? "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

//  DELETE PHOTO
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ photoId: string }> },
) {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );
    const { photoId } = await params;

    const photo = await getPhoto(photoId);

    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    if (!canViewPhotos(user, photo.project.assignedEngineerId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // if (!canDeletePhoto(user.role, photo.project.status, photo.createdAt)) {
    //   return NextResponse.json(
    //     { error: "This photo is locked and cannot be deleted" },
    //     { status: 403 },
    //   );
    // }
    const access = await getEditAccess(user, photo.project);

    if (!canDeletePhoto(user.role, access.canEdit)) {
      return NextResponse.json(
        { error: "This photo is locked and cannot be deleted" },
        { status: 403 },
      );
    }

    await prisma.projectStagePhoto.delete({ where: { id: photoId } });

    // remove the file too (ignore if it is already missing)
    await unlink(path.join(process.cwd(), "public", photo.filePath)).catch(
      () => {},
    );

    return NextResponse.json({ message: "Photo deleted" });
  } catch (error) {
    return errorResponse(error);
  }
}
