// export type CurrentUser = {
//   id: string;
//   name: string;
//   role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
//   cityId: string | null;
// };

// export function getCurrentUser(): CurrentUser {
//   return {
//     id: "c61d3983-13b7-45d3-9dab-0636cb8d9740",
//     name: "Super Admin",
//     role: "SUPER_ADMIN",
//     cityId: null,
//   };
// }

// this import server-only is for the code to check if this file only imported in server side code, not in any client side code
import "server-only";

import { prisma } from "@/db/prisma";
import { getSession } from "@/lib/auth/session";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "CITY_ADMIN" | "SITE_ENGINEER";
  cityId: string | null;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();

  if (!session?.userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      cityId: true,
      isActive: true,
    },
  });

  if (!user) {
    return null;
  }

  if (!user.isActive) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    cityId: user.cityId,
  };
}

export async function getRequiredCurrentUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}
