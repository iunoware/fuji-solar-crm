import "server-only";

import { SignJWT, jwtVerify } from "jose";

const RESET_PURPOSE = "SUPER_ADMIN_PASSWORD_RESET";

function getSecret() {
  const secret = process.env.PASSWORD_RESET_SECRET;

  if (!secret) {
    throw new Error("PASSWORD_RESET_SECRET is missing");
  }

  return new TextEncoder().encode(secret);
}

export async function createPasswordResetToken(data: {
  userId: string;
  resetCodeId: string;
}) {
  return new SignJWT({
    userId: data.userId,
    resetCodeId: data.resetCodeId,
    purpose: RESET_PURPOSE,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSecret());
}

export async function verifyPasswordResetToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret());

  if (payload.purpose !== RESET_PURPOSE) {
    throw new Error("INVALID_RESET_TOKEN");
  }

  if (typeof payload.userId !== "string") {
    throw new Error("INVALID_RESET_TOKEN");
  }

  if (typeof payload.resetCodeId !== "string") {
    throw new Error("INVALID_RESET_TOKEN");
  }

  return {
    userId: payload.userId,
    resetCodeId: payload.resetCodeId,
  };
}
