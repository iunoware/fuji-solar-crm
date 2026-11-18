import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Role } from "../roles";

export type SessionPayload = {
  userId: string;
  // role: "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER" | "SITE_ASSESSOR";
  role: Role;
  cityId: string | null;
};

const SESSION_COOKIE_NAME = "fuji_crm_session";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

function getAuthSecret() {
  if (!process.env.AUTH_SECRET) {
    throw new Error("AUTH_SECRET is not set");
  }

  return secret;
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getAuthSecret());

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());

    return {
      userId: payload.userId as string,
      role: payload.role as SessionPayload["role"],
      cityId: (payload.cityId as string | null) ?? null,
    };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export { SESSION_COOKIE_NAME };
