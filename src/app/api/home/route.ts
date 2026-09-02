/* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { NextResponse } from "next/server";
// import { requireRole } from "@/lib/auth-guard";
// import { getSuperAdminDashboardData } from "@/lib/home/superAdmin";
// import { getCityAdminDashboardData } from "@/lib/home/cityAdmin";
// import { getSiteEngineerDashboardData } from "@/lib/home/siteEngineer";
// import { getSiteAssessorDashboardData } from "@/lib/home/siteAssessor";

// export async function GET() {
//   try {
//     // 1. Authenticate the logged-in user
//     const user = await requireRole(
//       "SUPER_ADMIN",
//       "CITY_ADMIN",
//       "SITE_ENGINEER",
//       "SITE_ASSESSOR",
//     );

//     // 2. Route request to appropriate dashboard service
//     if (user.role === "SUPER_ADMIN") {
//       const data = await getSuperAdminDashboardData(user);
//       return NextResponse.json(data);
//     }

//     if (user.role === "CITY_ADMIN") {
//       const data = await getCityAdminDashboardData(user);
//       return NextResponse.json(data);
//     }

//     if (user.role === "SITE_ENGINEER") {
//       const data = await getSiteEngineerDashboardData(user);
//       return NextResponse.json(data);
//     }

//     if (user.role === "SITE_ASSESSOR") {
//       const data = await getSiteAssessorDashboardData(user);
//       return NextResponse.json(data);
//     }

//     return NextResponse.json({ error: "Invalid user role" }, { status: 400 });
//   } catch (error: any) {
//     console.error("❌ Error loading home dashboard API:", error);

//     if (error?.message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (error?.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }

//     return NextResponse.json(
//       {
//         error: error?.message || "Failed to load dashboard payload",
//       },
//       { status: 500 },
//     );
//   }
// }

import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";
import { getSuperAdminDashboardData } from "@/lib/home/superAdmin";
import { getCityAdminDashboardData } from "@/lib/home/cityAdmin";
import { getSiteEngineerDashboardData } from "@/lib/home/siteEngineer";
import { getSiteAssessorDashboardData } from "@/lib/home/siteAssessor";

export async function GET() {
  try {
    const user = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") {
      return NextResponse.json(await getSuperAdminDashboardData(user));
    }

    if (user.role === "CITY_ADMIN") {
      return NextResponse.json(await getCityAdminDashboardData(user));
    }

    if (user.role === "SITE_ENGINEER") {
      return NextResponse.json(await getSiteEngineerDashboardData(user));
    }

    if (user.role === "SITE_ASSESSOR") {
      return NextResponse.json(await getSiteAssessorDashboardData(user));
    }

    return NextResponse.json({ error: "Invalid user role" }, { status: 400 });
  } catch (error: any) {
    console.error("❌ Error loading home dashboard API:", error);

    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error?.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      {
        error: error?.message || "Failed to load dashboard payload",
      },
      { status: 500 },
    );
  }
}
