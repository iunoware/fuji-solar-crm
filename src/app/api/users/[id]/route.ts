// // import { Prisma, UserRole } from "@prisma/client";
// // import bcrypt from "bcryptjs";
// // import { NextResponse } from "next/server";
// // import { prisma } from "@/db/prisma";
// // import { requireRole } from "@/lib/auth-guard";

// // const MANAGED_ROLES = [UserRole.CITY_ADMIN, UserRole.SITE_ENGINEER] as const;

// // type ManagedRole = (typeof MANAGED_ROLES)[number];

// // function isManagedRole(role: unknown): role is ManagedRole {
// //   return typeof role === "string" && MANAGED_ROLES.includes(role as ManagedRole);
// // }

// // function authErrorResponse(error: unknown) {
// //   if (error instanceof Error) {
// //     if (error.message === "UNAUTHORIZED") {
// //       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
// //     }

// //     if (error.message === "FORBIDDEN") {
// //       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
// //     }
// //   }

// //   return null;
// // }

// // function prismaErrorResponse(error: unknown) {
// //   if (error instanceof Prisma.PrismaClientKnownRequestError) {
// //     if (error.code === "P2002") {
// //       return NextResponse.json(
// //         { error: "Email or phone number already exists" },
// //         { status: 409 },
// //       );
// //     }
// //   }

// //   return null;
// // }

// // function validatePassword(password: string) {
// //   if (password.length < 8) {
// //     return "Password must be at least 8 characters";
// //   }

// //   if (!/\d/.test(password)) {
// //     return "Password must contain at least one number";
// //   }

// //   if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]`;']/.test(password)) {
// //     return "Password must contain at least one special character";
// //   }

// //   return null;
// // }

// // export async function PATCH(
// //   request: Request,
// //   { params }: { params: Promise<{ id: string }> },
// // ) {
// //   try {
// //     await requireRole("SUPER_ADMIN");

// //     const { id } = await params;
// //     const body = await request.json();

// //     const existingUser = await prisma.user.findFirst({
// //       where: {
// //         id,
// //         deletedAt: null,
// //       },
// //       select: {
// //         id: true,
// //         role: true,
// //       },
// //     });

// //     if (!existingUser) {
// //       return NextResponse.json({ error: "User not found" }, { status: 404 });
// //     }

// //     if (!MANAGED_ROLES.includes(existingUser.role as ManagedRole)) {
// //       return NextResponse.json(
// //         { error: "This user cannot be managed from this section" },
// //         { status: 403 },
// //       );
// //     }

// //     const name = typeof body.name === "string" ? body.name.trim() : "";
// //     const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
// //     const phone = typeof body.phone === "string" ? body.phone.trim() : "";
// //     const password = typeof body.password === "string" ? body.password : "";
// //     const role = body.role;
// //     const cityId = typeof body.cityId === "string" ? body.cityId.trim() : "";
// //     const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

// //     if (!name) {
// //       return NextResponse.json({ error: "Name is required" }, { status: 400 });
// //     }

// //     if (!email) {
// //       return NextResponse.json({ error: "Email is required" }, { status: 400 });
// //     }

// //     if (!isManagedRole(role)) {
// //       return NextResponse.json(
// //         { error: "Only City Admin and Site Engineer users can be managed here" },
// //         { status: 400 },
// //       );
// //     }

// //     if (!cityId) {
// //       return NextResponse.json({ error: "City is required" }, { status: 400 });
// //     }

// //     const cityExists = await prisma.city.findFirst({
// //       where: {
// //         id: cityId,
// //         isActive: true,
// //       },
// //       select: {
// //         id: true,
// //       },
// //     });

// //     if (!cityExists) {
// //       return NextResponse.json({ error: "Invalid city selected" }, { status: 400 });
// //     }

// //     const data: Prisma.UserUpdateInput = {
// //       name,
// //       email,
// //       phone: phone || null,
// //       role,
// //       city: {
// //         connect: {
// //           id: cityId,
// //         },
// //       },
// //       isActive,
// //     };

// //     if (password) {
// //       const passwordError = validatePassword(password);

// //       if (passwordError) {
// //         return NextResponse.json({ error: passwordError }, { status: 400 });
// //       }

// //       data.passwordHash = await bcrypt.hash(password, 10);
// //     }

// //     const updatedUser = await prisma.user.update({
// //       where: {
// //         id,
// //       },
// //       data,
// //       select: {
// //         id: true,
// //         name: true,
// //         email: true,
// //         phone: true,
// //         role: true,
// //         cityId: true,
// //         isActive: true,
// //         createdAt: true,
// //         updatedAt: true,
// //         city: {
// //           select: {
// //             id: true,
// //             name: true,
// //           },
// //         },
// //       },
// //     });

// //     return NextResponse.json(updatedUser);
// //   } catch (error: unknown) {
// //     const authResponse = authErrorResponse(error);
// //     if (authResponse) return authResponse;

// //     const prismaResponse = prismaErrorResponse(error);
// //     if (prismaResponse) return prismaResponse;

// //     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
// //   }
// // }

// // export async function DELETE(
// //   _request: Request,
// //   { params }: { params: Promise<{ id: string }> },
// // ) {
// //   try {
// //     const currentUser = await requireRole("SUPER_ADMIN");

// //     const { id } = await params;

// //     if (currentUser.id === id) {
// //       return NextResponse.json(
// //         { error: "You cannot delete your own account" },
// //         { status: 400 },
// //       );
// //     }

// //     const existingUser = await prisma.user.findFirst({
// //       where: {
// //         id,
// //         deletedAt: null,
// //       },
// //       select: {
// //         id: true,
// //         role: true,
// //       },
// //     });

// //     if (!existingUser) {
// //       return NextResponse.json({ error: "User not found" }, { status: 404 });
// //     }

// //     await prisma.user.update({
// //       where: {
// //         id,
// //       },
// //       data: {
// //         isActive: false,
// //         deletedAt: new Date(),
// //         deletedBy: currentUser.id,
// //       },
// //     });

// //     return NextResponse.json({ message: "User deleted successfully" });
// //   } catch (error: unknown) {
// //     const authResponse = authErrorResponse(error);
// //     if (authResponse) return authResponse;

// //     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
// //   }
// // }

// // export const PUT = PATCH;

// import { Prisma, UserRole } from "@prisma/client";
// import bcrypt from "bcryptjs";
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { requireRole } from "@/lib/auth-guard";

// const MANAGED_ROLES: UserRole[] = [UserRole.CITY_ADMIN, UserRole.SITE_ENGINEER];

// function isManagedRole(role: unknown): role is UserRole {
//   return typeof role === "string" && MANAGED_ROLES.includes(role as UserRole);
// }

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

// export async function GET(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await requireRole("SUPER_ADMIN");

//     const { id } = await params;

//     const user = await prisma.user.findFirst({
//       where: {
//         id,
//         deletedAt: null,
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
//         updatedAt: true,
//         city: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },
//       },
//     });

//     if (!user) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 });
//     }

//     return NextResponse.json(user);
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// export async function PATCH(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await requireRole("SUPER_ADMIN");

//     const { id } = await params;
//     const body = await request.json();

//     const existingUser = await prisma.user.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//       select: {
//         id: true,
//         role: true,
//       },
//     });

//     if (!existingUser) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 });
//     }

//     if (!isManagedRole(existingUser.role)) {
//       return NextResponse.json(
//         { error: "This user cannot be edited from this section" },
//         { status: 403 },
//       );
//     }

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

//     if (!isManagedRole(role)) {
//       return NextResponse.json(
//         { error: "Only City Admin and Site Engineer users can be managed here" },
//         { status: 400 },
//       );
//     }

//     if (!cityId) {
//       return NextResponse.json({ error: "City is required" }, { status: 400 });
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

//     const data: Prisma.UserUpdateInput = {
//       name,
//       email,
//       phone: phone || null,
//       role,
//       city: {
//         connect: {
//           id: cityId,
//         },
//       },
//       isActive,
//     };

//     if (password) {
//       const passwordError = validatePassword(password);

//       if (passwordError) {
//         return NextResponse.json({ error: passwordError }, { status: 400 });
//       }

//       data.passwordHash = await bcrypt.hash(password, 10);
//     }

//     const updatedUser = await prisma.user.update({
//       where: {
//         id,
//       },
//       data,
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
//     });

//     return NextResponse.json(updatedUser);
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     const prismaResponse = prismaErrorResponse(error);
//     if (prismaResponse) return prismaResponse;

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// export const PUT = PATCH;

// export async function DELETE(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN");

//     const { id } = await params;

//     if (currentUser.id === id) {
//       return NextResponse.json(
//         { error: "You cannot delete your own account" },
//         { status: 400 },
//       );
//     }

//     const existingUser = await prisma.user.findFirst({
//       where: {
//         id,
//         deletedAt: null,
//       },
//       select: {
//         id: true,
//         role: true,
//       },
//     });

//     if (!existingUser) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 });
//     }

//     if (!isManagedRole(existingUser.role)) {
//       return NextResponse.json(
//         { error: "This user cannot be deleted from this section" },
//         { status: 403 },
//       );
//     }

//     await prisma.user.update({
//       where: {
//         id,
//       },
//       data: {
//         isActive: false,
//         deletedAt: new Date(),
//         deletedBy: currentUser.id,
//       },
//     });

//     return NextResponse.json({ message: "User deleted successfully" });
//   } catch (error: unknown) {
//     const authResponse = authErrorResponse(error);
//     if (authResponse) return authResponse;

//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

import { Prisma, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";

const MANAGED_ROLES = [UserRole.CITY_ADMIN, UserRole.SITE_ENGINEER] as const;

type ManagedRole = (typeof MANAGED_ROLES)[number];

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN");

    const { id } = await params;

    const user = await prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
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

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole("SUPER_ADMIN");

    const { id } = await params;
    const body = await request.json();

    const existingUser = await prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!isManagedRole(existingUser.role)) {
      return NextResponse.json(
        { error: "This user cannot be edited from this section" },
        { status: 403 },
      );
    }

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

    if (!isManagedRole(role)) {
      return NextResponse.json(
        { error: "Only City Admin and Site Engineer users can be managed here" },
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

    const data: Prisma.UserUpdateInput = {
      name,
      email,
      phone: phone || null,
      role,
      city: {
        connect: {
          id: cityId,
        },
      },
      isActive,
    };

    if (password) {
      const passwordError = validatePassword(password);

      if (passwordError) {
        return NextResponse.json({ error: passwordError }, { status: 400 });
      }

      data.passwordHash = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data,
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

    return NextResponse.json(updatedUser);
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    const prismaResponse = prismaErrorResponse(error);
    if (prismaResponse) return prismaResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const PUT = PATCH;

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN");

    const { id } = await params;

    if (currentUser.id === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!isManagedRole(existingUser.role)) {
      return NextResponse.json(
        { error: "This user cannot be deleted from this section" },
        { status: 403 },
      );
    }

    await prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletedBy: currentUser.id,
      },
    });

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error: unknown) {
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
