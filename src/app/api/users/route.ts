// // import { NextResponse } from "next/server";
// // import { prisma } from "@/db/prisma";
// // // import { getCurrentUser } from "@/lib/current-user";
// // import { requireRole } from "@/lib/auth-guard";

// // export async function GET() {
// //   try {
// //     await requireRole("SUPER_ADMIN");

// //     const users = await prisma.user.findMany({
// //       where: {
// //         isActive: true,
// //         role: {
// //           // in: ["SUPER_ADMIN", "CITY_ADMIN"], // this may need to be removed in the future
// //           in: ["SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER"],
// //         },
// //       },
// //       select: {
// //         id: true,
// //         name: true,
// //         email: true,
// //         role: true,
// //         cityId: true,
// //       },
// //       orderBy: { name: "asc" },
// //     });

// //     return NextResponse.json(users);
// //   } catch (error: unknown) {
// //     if (error instanceof Error) {
// //       if (error.message === "UNAUTHORIZED") {
// //         return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
// //       }

// //       if (error.message === "FORBIDDEN") {
// //         return NextResponse.json({ error: "Forbidden" }, { status: 403 });
// //       }
// //     }

// //     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
// //   }
// // }

// import { Prisma, UserRole } from "@prisma/client";
// import bcrypt from "bcryptjs";
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const DISPLAY_ROLES = [
//   UserRole.SUPER_ADMIN,
//   UserRole.CITY_ADMIN,
//   UserRole.SITE_ENGINEER,
// ] as const;

// const MANAGED_ROLES = [
//   UserRole.SUPER_ADMIN,
//   UserRole.CITY_ADMIN,
//   UserRole.SITE_ENGINEER,
// ] as const;

// type ManagedRole = (typeof MANAGED_ROLES)[number];

// function isManagedRole(role: unknown): role is ManagedRole {
//   return typeof role === "string" && MANAGED_ROLES.includes(role as ManagedRole);
// }

// // error block code
// function authErrorResponse(error: unknown) {
//   if (error instanceof Error) {
//     if (error.message === "UNAUTHORIZED") {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     if (error.message === "FORBIDDEN") {
//       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//     }
//   }

//   return null;
// }

// function prismaErrorResponse(error: unknown) {
//   if (error instanceof Prisma.PrismaClientKnownRequestError) {
//     if (error.code === "P2002") {
//       const target = Array.isArray(error.meta?.target)
//         ? error.meta.target.join(", ")
//         : "field";

//       return NextResponse.json(
//         { error: `A user with this ${target} already exists` },
//         { status: 409 },
//       );
//     }
//   }

//   return null;
// }

// export async function GET(request: Request) {
//   try {
//     await requireRole("SUPER_ADMIN");

//     const { searchParams } = new URL(request.url);

//     const search = searchParams.get("search")?.trim() || "";
//     const status = searchParams.get("status") || "all";
//     const role = searchParams.get("role") || "all";

//     const where: Prisma.UserWhereInput = {
//       deletedAt: null,
//       role: {
//         in: [...DISPLAY_ROLES],
//       },
//     };

//     if (status === "active") {
//       where.isActive = true;
//     } else if (status === "inactive") {
//       where.isActive = false;
//     } else if (status !== "all") {
//       return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
//     }

//     if (role !== "all") {
//       if (!isManagedRole(role)) {
//         return NextResponse.json({ error: "Invalid role filter" }, { status: 400 });
//       }

//       where.role = role;
//     }

//     if (search) {
//       where.OR = [
//         {
//           name: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },
//         {
//           email: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },
//         {
//           phone: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },
//       ];
//     }

//     const users = await prisma.user.findMany({
//       where,
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         phone: true,
//         role: true,
//         cityId: true,
//         isActive: true,
//         createdAt: true,
//         updatedAt: true,
//         city: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },
//       },
//       orderBy: {
//         createdAt: "desc",
//       },
//     });

//     return NextResponse.json(users);
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function POST(request: Request) {
//   try {
//     await requireRole("SUPER_ADMIN");

//     const body = await request.json();

//     const name = typeof body.name === "string" ? body.name.trim() : "";
//     const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
//     const phone = typeof body.phone === "string" ? body.phone.trim() : "";
//     const password = typeof body.password === "string" ? body.password : "";
//     const role = body.role;
//     const cityId = typeof body.cityId === "string" ? body.cityId.trim() : "";
//     const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

//     if (!name) {
//       return NextResponse.json({ error: "Name is required" }, { status: 400 });
//     }

//     const emailError = validateEmail(email);

//     if (emailError) {
//       return NextResponse.json({ error: emailError }, { status: 400 });
//     }

//     const phoneError = validatePhone(phone);

//     if (phoneError) {
//       return NextResponse.json({ error: phoneError }, { status: 400 });
//     }

//     const passwordError = validatePassword(password);

//     if (passwordError) {
//       return NextResponse.json({ error: passwordError }, { status: 400 });
//     }

//     if (!isManagedRole(role)) {
//       return NextResponse.json(
//         { error: "Only City Admin and Site Engineer users can be created here" },
//         { status: 400 },
//       );
//     }

//     if (!cityId) {
//       return NextResponse.json(
//         { error: "City is required for this user role" },
//         { status: 400 },
//       );
//     }

//     const cityExists = await prisma.city.findFirst({
//       where: {
//         id: cityId,
//         isActive: true,
//       },
//       select: {
//         id: true,
//       },
//     });

//     if (!cityExists) {
//       return NextResponse.json({ error: "Invalid city selected" }, { status: 400 });
//     }

//     // const existingUser = await prisma.user.findFirst({
//     //   where: {
//     //     OR: [{ email }, ...(phone ? [{ phone }] : [])],
//     //   },
//     //   select: {
//     //     email: true,
//     //     phone: true,
//     //   },
//     // });

//     // if (existingUser?.email === email) {
//     //   return NextResponse.json(
//     //     { error: "A user with this email already exists" },
//     //     { status: 409 },
//     //   );
//     // }

//     // if (phone && existingUser?.phone === phone) {
//     //   return NextResponse.json(
//     //     { error: "A user with this phone number already exists" },
//     //     { status: 409 },
//     //   );
//     // }

//     const passwordHash = await bcrypt.hash(password, 10);

//     const user = await prisma.user.create({
//       data: {
//         name,
//         email,
//         phone: phone || null,
//         passwordHash,
//         role,
//         cityId,
//         isActive,
//       },
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         phone: true,
//         role: true,
//         cityId: true,
//         isActive: true,
//         createdAt: true,
//         city: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },
//       },
//     });

//     return NextResponse.json(user, { status: 201 });
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     const prismaResponse = prismaErrorResponse(error);
//     if (prismaResponse) return prismaResponse;

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// function validatePassword(password: string) {
//   if (password.length < 8) {
//     return "Password must be at least 8 characters";
//   }

//   if (!/\d/.test(password)) {
//     return "Password must contain at least one number";
//   }

//   if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]`;']/.test(password)) {
//     return "Password must contain at least one special character";
//   }

//   return null;
// }

// function validateEmail(email: string) {
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//   if (!emailRegex.test(email)) {
//     return "Invalid email address";
//   }

//   return null;
// }

// function validatePhone(phone: string) {
//   if (!phone) {
//     return null;
//   }

//   const phoneRegex = /^[6-9]\d{9}$/;

//   if (!phoneRegex.test(phone)) {
//     return "Phone number must be a valid 10-digit Indian mobile number";
//   }

//   return null;
// }

import { Prisma, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const DISPLAY_ROLES = [
  UserRole.SUPER_ADMIN,
  UserRole.CITY_ADMIN,
  UserRole.SITE_ENGINEER,
] as const;

const MANAGED_ROLES = [UserRole.CITY_ADMIN, UserRole.SITE_ENGINEER] as const;

type DisplayRole = (typeof DISPLAY_ROLES)[number];
type ManagedRole = (typeof MANAGED_ROLES)[number];

function isDisplayRole(role: unknown): role is DisplayRole {
  return typeof role === "string" && DISPLAY_ROLES.includes(role as DisplayRole);
}

function isManagedRole(role: unknown): role is ManagedRole {
  return typeof role === "string" && MANAGED_ROLES.includes(role as ManagedRole);
}

function authErrorResponse(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return null;
}

function prismaErrorResponse(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A user with this field already exists" },
        { status: 409 },
      );
    }
  }

  return null;
}

function validatePassword(password: string) {
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/\d/.test(password)) {
    return "Password must contain at least one number";
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]`;']/.test(password)) {
    return "Password must contain at least one special character";
  }

  return null;
}

function validateEmail(email: string) {
  if (!email) {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Invalid email address";
  }

  return null;
}

function validatePhone(phone: string) {
  if (!phone) {
    return null;
  }

  const phoneRegex = /^[6-9]\d{9}$/;

  if (!phoneRegex.test(phone)) {
    return "Phone number must be a valid 10-digit Indian mobile number";
  }

  return null;
}

export async function GET(request: Request) {
  try {
    await requireRole("SUPER_ADMIN");

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";
    const role = searchParams.get("role") || "all";

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      role: {
        in: [...DISPLAY_ROLES],
      },
    };

    if (status === "active") {
      where.isActive = true;
    } else if (status === "inactive") {
      where.isActive = false;
    } else if (status !== "all") {
      return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
    }

    if (role !== "all") {
      if (!isDisplayRole(role)) {
        return NextResponse.json({ error: "Invalid role filter" }, { status: 400 });
      }

      where.role = role;
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          phone: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        cityId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        city: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(users);
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireRole("SUPER_ADMIN");

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role;
    const cityId = typeof body.cityId === "string" ? body.cityId.trim() : "";
    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const emailError = validateEmail(email);

    if (emailError) {
      return NextResponse.json({ error: emailError }, { status: 400 });
    }

    const phoneError = validatePhone(phone);

    if (phoneError) {
      return NextResponse.json({ error: phoneError }, { status: 400 });
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    if (!isManagedRole(role)) {
      return NextResponse.json(
        { error: "Only City Admin and Site Engineer users can be created here" },
        { status: 400 },
      );
    }

    if (!cityId) {
      return NextResponse.json(
        { error: "City is required for this user role" },
        { status: 400 },
      );
    }

    const cityExists = await prisma.city.findFirst({
      where: {
        id: cityId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!cityExists) {
      return NextResponse.json({ error: "Invalid city selected" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role,
        cityId,
        isActive,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        cityId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        city: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    const prismaResponse = prismaErrorResponse(error);
    if (prismaResponse) return prismaResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
