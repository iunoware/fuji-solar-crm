import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { verifyPasswordResetToken } from "@/lib/auth/password-reset-token";

function validatePassword(password: string) {
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/\d/.test(password)) {
    return "Password must contain at least one number";
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]`;']/.test(password)) {
    return "Password must contain at least one special character";
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const resetToken = typeof body.resetToken === "string" ? body.resetToken : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!resetToken) {
      return NextResponse.json({ error: "Reset token is required" }, { status: 400 });
    }

    const passwordError = validatePassword(newPassword);

    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    const tokenData = await verifyPasswordResetToken(resetToken);

    const resetCode = await prisma.passwordResetCode.findFirst({
      where: {
        id: tokenData.resetCodeId,
        userId: tokenData.userId,
        usedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!resetCode) {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        id: tokenData.userId,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          passwordHash,
        },
      }),

      prisma.passwordResetCode.update({
        where: {
          id: resetCode.id,
        },
        data: {
          usedAt: new Date(),
        },
      }),
    ]);

    return NextResponse.json({
      message: "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    console.error("POST /api/auth/forgot-password/reset error:", error);

    return NextResponse.json(
      { error: "Invalid or expired reset token" },
      { status: 400 },
    );
  }
}
