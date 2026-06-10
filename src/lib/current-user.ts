// TODO: Replace with real session/auth later
export type CurrentUser = {
  id: string;
  name: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
  cityId: string | null;
};

export function getCurrentUser(): CurrentUser {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    name: "Test Admin",
    role: "SUPER_ADMIN",
    cityId: null,
  };
}
