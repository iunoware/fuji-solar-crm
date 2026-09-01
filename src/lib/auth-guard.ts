import "server-only";

import { getCurrentUser } from "./current-user";

export async function requireRole(
  ...roles: Array<
    "SUPER_ADMIN" | "MANAGER" | "CITY_ADMIN" | "SITE_ENGINEER" | "SITE_ASSESSOR"
  >
) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  if (!roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }

  return user;
}
