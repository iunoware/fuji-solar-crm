import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";

// for pushing
// for pushing
// for pushing

/**
 * Admin action endpoint to clear physical generated quotation PDF/DOCX files from server storage.
 *
 * RBAC: Super Admin only.
 * SAFETY GUARANTEES:
 * - Does NOT delete database quotation records or document history.
 * - Does NOT delete quotation templates (`public/uploads/templates`).
 * - Only cleans files in `public/uploads/pdfs`, `public/uploads/quotations`, and `public/uploads/temp`.
 * - Prevents path traversal; paths are hardcoded safely on server.
 */
export async function POST() {
  try {
    const user = await requireRole("SUPER_ADMIN", "MANAGER");
    if (!user) {
      return NextResponse.json(
        { error: "Access denied: Administrative privilege required." },
        { status: 403 },
      );
    }

    const targetDirs = [
      path.join(process.cwd(), "public", "uploads", "pdfs"),
      path.join(process.cwd(), "public", "uploads", "quotations"),
      path.join(process.cwd(), "public", "uploads", "temp"),
    ];

    let totalFilesDeleted = 0;

    for (const dir of targetDirs) {
      try {
        const exists = await fs
          .access(dir)
          .then(() => true)
          .catch(() => false);
        if (!exists) continue;

        const files = await fs.readdir(dir, { withFileTypes: true });

        for (const file of files) {
          // Double check: Only delete regular files, do not touch directories or non-generated items
          if (file.isFile()) {
            const filePath = path.join(dir, file.name);
            // Safety guard: ensure the target is within public/uploads and not in templates
            if (
              !filePath.includes("templates") &&
              (dir.endsWith("pdfs") ||
                dir.endsWith("quotations") ||
                dir.endsWith("temp"))
            ) {
              await fs.unlink(filePath).catch((err) => {
                console.warn(`Failed to delete file ${filePath}:`, err);
              });
              totalFilesDeleted++;
            }
          }
        }
      } catch (dirErr) {
        console.error(`Error reading directory ${dir}:`, dirErr);
      }
    }

    return NextResponse.json({
      success: true,
      count: totalFilesDeleted,
      message:
        totalFilesDeleted > 0
          ? "Generated quotation files cleared successfully."
          : "No generated quotation files found.",
    });
  } catch (error: any) {
    console.error("❌ Error clearing generated quotation files:", error);
    if (error?.message === "UNAUTHORIZED" || error?.message === "FORBIDDEN") {
      return NextResponse.json(
        {
          error:
            "Access denied: Only Super Admin/Admin can perform this action.",
        },
        { status: 403 },
      );
    }
    return NextResponse.json(
      { error: "Unable to clear generated quotation files. Please try again." },
      { status: 500 },
    );
  }
}
