import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { createPasswordResetToken } from "@/lib/auth/password-reset-token";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";

    if (!email || !code) {
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 });
    }

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Invalid reset code" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        email,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid or expired reset code" },
        { status: 400 },
      );
    }

    const resetCode = await prisma.passwordResetCode.findFirst({
      where: {
        userId: user.id,
        email,
        usedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!resetCode) {
      return NextResponse.json(
        { error: "Invalid or expired reset code" },
        { status: 400 },
      );
    }

    if (resetCode.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Invalid or expired reset code" },
        { status: 400 },
      );
    }

    if (resetCode.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Please request a new code." },
        { status: 400 },
      );
    }

    const isCodeValid = await bcrypt.compare(code, resetCode.codeHash);

    if (!isCodeValid) {
      await prisma.passwordResetCode.update({
        where: {
          id: resetCode.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      return NextResponse.json(
        { error: "Invalid or expired reset code" },
        { status: 400 },
      );
    }

    const resetToken = await createPasswordResetToken({
      userId: user.id,
      resetCodeId: resetCode.id,
    });

    return NextResponse.json({
      message: "Code verified successfully",
      resetToken,
    });
  } catch (error) {
    console.error("POST /api/auth/forgot-password/verify-code error:", error);

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
