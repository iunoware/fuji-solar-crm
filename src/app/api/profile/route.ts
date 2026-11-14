import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

function authErrorResponse(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return null;
}

function prismaErrorResponse(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A user with this field already exists" },
        { status: 409 },
      );
    }
  }

  return null;
}

function validateEmail(email: string) {
  if (!email) {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Invalid email address";
  }

  return null;
}

function validatePhone(phone: string) {
  if (!phone) {
    return null;
  }

  const phoneRegex = /^[6-9]\d{9}$/;

  if (!phoneRegex.test(phone)) {
    return "Phone number must be a valid 10-digit Indian mobile number";
  }

  return null;
}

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

export async function GET() {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const user = await prisma.user.findUnique({
      where: {
        id: currentUser.id,
      },
      select: {
        id: true,
        name: true,
        profileImage: true,
        email: true,
        phone: true,
        role: true,
        cityId: true,
        city: { select: { id: true, name: true } },
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // return NextResponse.json(user);
    return NextResponse.json({ ...user, cityName: user.city?.name ?? null });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "MANAGER");

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const emailError = validateEmail(email);

    if (emailError) {
      return NextResponse.json({ error: emailError }, { status: 400 });
    }

    const phoneError = validatePhone(phone);

    if (phoneError) {
      return NextResponse.json({ error: phoneError }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        id: currentUser.id,
      },
      select: {
        id: true,
        profileImage: true,
        passwordHash: true,
        isActive: true,
        deletedAt: true,
      },
    });

    if (!existingUser || !existingUser.isActive || existingUser.deletedAt) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data: Prisma.UserUpdateInput = {
      name,
      email,
      phone: phone || null,
    };

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required" },
          { status: 400 },
        );
      }

      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        existingUser.passwordHash,
      );

      if (!isCurrentPasswordValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 },
        );
      }

      const passwordError = validatePassword(newPassword);

      if (passwordError) {
        return NextResponse.json({ error: passwordError }, { status: 400 });
      }

      data.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        cityId: true,
        city: { select: { id: true, name: true } },
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(updatedUser);
    // return NextResponse.json({ ...updatedUser, cityName: user.city?.name ?? null });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    const prismaResponse = prismaErrorResponse(error);
    if (prismaResponse) return prismaResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
