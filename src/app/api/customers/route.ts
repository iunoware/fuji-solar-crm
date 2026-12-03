// src\app\api\customers\route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export async function GET() {
  try {
    const currentUser = await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
    );

    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
      },

      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        customerType: true,
        address: true,
        billingAddress: true,
        state: true,
        pincode: true,
        ebNumber: true,
        companyName: true,
        gstNumber: true,
        contactPersonName: true,
        // contactPersonDesignation: true,
        broughtByAgentName: true,
        latitude: true,
        longitude: true,
        source: true,
        currentStage: true,
        createdAt: true,
        updatedAt: true,
        convertedToProjectAt: true,
        lostAt: true,

        city: {
          select: {
            id: true,
            name: true,
          },
        },

        assignedUser: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },

        siteAssessor: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },

        channelPartner: {
          select: {
            id: true,
            name: true,
          },
        },

        scheme: {
          select: {
            id: true,
            name: true,
          },
        },

        projects: {
          where: {
            deletedAt: null,
          },

          select: {
            id: true,
            projectCode: true,
            projectName: true,
            status: true,
            createdAt: true,

            assignedEngineer: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },

          orderBy: {
            createdAt: "desc",
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    const mappedCustomers = customers.map((customer) => {
      const assignedCityAdmin =
        customer.assignedUser?.role === UserRole.CITY_ADMIN
          ? customer.assignedUser
          : null;

      const assignedSiteEngineer =
        customer.projects.find((project) => project.assignedEngineer)
          ?.assignedEngineer ?? null;

      return {
        ...customer,

        cityAdmin: assignedCityAdmin,

        siteAssessor: customer.siteAssessor ?? null,

        siteEngineer: assignedSiteEngineer,
      };
    });

    return NextResponse.json(serialize(mappedCustomers));
  } catch (error: any) {
    console.error("Error fetching customers:", error);

    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;

    return NextResponse.json(
      {
        error: error.message || "Failed to fetch customers",
      },
      {
        status,
      },
    );
  }
}
