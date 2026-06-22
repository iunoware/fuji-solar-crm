// import { getCurrentUser } from "./current-user";

// export function requireRole(...roles: string[]) {
//   const user = getCurrentUser();
//   if (!roles.includes(user.role)) {
//     throw new Error("FORBIDDEN");
//   }
//   return user;
// }

import "server-only";

import { getCurrentUser } from "./current-user";

export async function requireRole(
  ...roles: Array<"SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER">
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
