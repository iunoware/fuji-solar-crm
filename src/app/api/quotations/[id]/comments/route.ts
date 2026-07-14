import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

function dbRoleToFeRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN": return "Super Admin";
    case "CITY_ADMIN": return "City Admin";
    case "SITE_ENGINEER": return "Site Engineer";
    case "SITE_ASSESSOR": return "Site Assessor";
    default: return "User";
  }
}

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    const comments = await prisma.quotationComment.findMany({
      where: { quotationId: id },
      include: {
        user: { select: { name: true, role: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    const formatted = comments.map((c) => ({
      id: c.id,
      userName: c.user?.name || "System",
      role: dbRoleToFeRole(c.user?.role || "USER"),
      time: c.createdAt.toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      comment: c.comment,
    }));

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error("❌ Error fetching comments:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;
    const body = await request.json();
    const { comment } = body;

    if (!comment || !comment.trim()) {
      return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
    }

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
    });
    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
    }

    const created = await prisma.quotationComment.create({
      data: {
        quotationId: id,
        userId: user.id,
        comment: comment.trim(),
      },
      include: {
        user: { select: { name: true, role: true } },
      },
    });

    const formatted = {
      id: created.id,
      userName: created.user?.name || "System",
      role: dbRoleToFeRole(created.user?.role || "USER"),
      time: created.createdAt.toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      comment: created.comment,
    };

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error("❌ Error posting comment:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to post comment" },
      { status: 500 }
    );
  }
}
