import { getCurrentUser } from "./current-user";

export function requireRole(...roles: string[]) {
  const user = getCurrentUser();
  if (!roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
