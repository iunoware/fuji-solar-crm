// TODO: Replace with real session/auth later
export type CurrentUser = {
  id: string;
  name: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
  cityId: string | null;
};

export function getCurrentUser(): CurrentUser {
  return {
    id: "c61d3983-13b7-45d3-9dab-0636cb8d9740",
    name: "Super Admin",
    role: "SUPER_ADMIN",
    cityId: null,
  };
}
