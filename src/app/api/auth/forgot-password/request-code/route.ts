import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { sendPasswordResetCode } from "@/lib/mail";

function validateEmail(email: string) {
  if (!email) return "Email is required";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Invalid email address";
  }

  return null;
}

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const emailError = validateEmail(email);

    if (emailError) {
      return NextResponse.json({ error: emailError }, { status: 400 });
    }

    const successMessage =
      "If this email belongs to a Super Admin, a reset code has been sent.";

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
      return NextResponse.json({ message: successMessage });
    }

    const recentCode = await prisma.passwordResetCode.findFirst({
      where: {
        userId: user.id,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000),
        },
      },
      select: {
        id: true,
      },
    });

    if (recentCode) {
      return NextResponse.json({ message: successMessage });
    }

    await prisma.passwordResetCode.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    const code = generateCode();
    const codeHash = await bcrypt.hash(code, 10);

    await prisma.passwordResetCode.create({
      data: {
        userId: user.id,
        email: user.email,
        codeHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    console.log("Password reset code:", code);
    console.log("Sending reset code to:", user.email);

    await sendPasswordResetCode(user.email, code);

    return NextResponse.json({ message: successMessage });
  } catch (error) {
    console.error("POST /api/auth/forgot-password/request-code error:", error);

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
