import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const uploadDirectory = path.join(
  process.cwd(),
  "public",
  "uploads",
  "profiles",
);

async function deleteOldImage(imageUrl: string | null) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/profiles/")) {
    return;
  }

  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadDirectory, filename);

  try {
    await unlink(filePath);
  } catch {
    // Ignore if the old image does not exist.
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const formData = await request.formData();
    const file = formData.get("photo");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select an image" },
        { status: 400 },
      );
    }

    if (!allowedTypes[file.type]) {
      return NextResponse.json(
        { error: "Only JPG, PNG and WEBP images are allowed" },
        { status: 400 },
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image size must be less than 5 MB" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const isValidImage =
      (file.type === "image/jpeg" &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8) ||
      (file.type === "image/png" &&
        buffer
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      (file.type === "image/webp" &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP");

    if (!isValidImage) {
      return NextResponse.json(
        { error: "Invalid image file" },
        { status: 400 },
      );
    }

    await mkdir(uploadDirectory, { recursive: true });

    const filename = `${currentUser.id}-${randomUUID()}${allowedTypes[file.type]}`;

    const imageUrl = `/uploads/profiles/${filename}`;

    // Get existing profile picture
    const oldUser = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { profileImage: true },
    });

    // Save new image
    await writeFile(path.join(uploadDirectory, filename), buffer);

    let updatedUser;

    try {
      updatedUser = await prisma.user.update({
        where: { id: currentUser.id },
        data: { profileImage: imageUrl },
        select: { profileImage: true },
      });
    } catch (error) {
      // Remove newly uploaded image if database update fails
      await unlink(path.join(uploadDirectory, filename)).catch(() => {});
      throw error;
    }

    // Delete previous image after successful update
    await deleteOldImage(oldUser?.profileImage ?? null);

    return NextResponse.json(updatedUser);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("Profile photo upload error:", error);

    return NextResponse.json(
      { error: "Failed to upload profile picture" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { profileImage: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { profileImage: null },
    });

    await deleteOldImage(user.profileImage);

    return NextResponse.json({ profileImage: null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.error("Profile photo removal error:", error);

    return NextResponse.json(
      { error: "Failed to remove profile picture" },
      { status: 500 },
    );
  }
}
