import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await props.params;

    const template = await prisma.quotationTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const nextActive = !template.isActive;

    if (!nextActive) {
      const activeCount = await prisma.quotationTemplate.count({
        where: { isActive: true },
      });
      if (activeCount <= 1) {
        return NextResponse.json(
          { error: "At least one active quotation template is required." },
          { status: 400 }
        );
      }
    } else {
      // Deactivate all templates first
      await prisma.quotationTemplate.updateMany({
        data: { isActive: false },
      });
    }

    const updated = await prisma.quotationTemplate.update({
      where: { id },
      data: { isActive: nextActive },
      include: {
        uploadedBy: { select: { name: true } },
      },
    });

    const formatted = {
      id: updated.id,
      name: updated.fileName,
      version: `v${updated.version}`,
      uploadedBy: updated.uploadedBy?.name || "System",
      uploadedDate: updated.createdAt.toISOString().split("T")[0],
      status: updated.isActive ? "Active" : "Inactive",
    };

    return NextResponse.json({ success: true, template: formatted });
  } catch (error: any) {
    console.error("❌ Error toggling template status:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to toggle template status" },
      { status: 500 }
    );
  }
}
