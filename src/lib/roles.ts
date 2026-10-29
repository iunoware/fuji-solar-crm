export type Role =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "CITY_ADMIN"
  | "SITE_ENGINEER"
  | "SITE_ASSESSOR";

export const ADMIN_ROLES = ["SUPER_ADMIN", "MANAGER"] as const;

export const ALL_CITY_VIEW_ROLES = [
  "SUPER_ADMIN",
  "MANAGER",
  "CITY_ADMIN",
  "SITE_ASSESSOR",
  "SITE_ENGINEER",
] as const;

export function isAdminRole(role: Role | null | undefined): boolean {
  return !!role && (ADMIN_ROLES as readonly string[]).includes(role);
}

export function canViewAllCities(role: Role | null | undefined): boolean {
  return !!role && (ALL_CITY_VIEW_ROLES as readonly string[]).includes(role);
}
