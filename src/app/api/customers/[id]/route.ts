/* eslint-disable @typescript-eslint/no-explicit-any */
// import { NextResponse } from "next/server";
// import { prisma } from "@/db/prisma";
// import { LeadSource, UserRole } from "@prisma/client";
// import { requireRole } from "@/lib/auth-guard";
// import { logLeadActivity } from "@/lib/lead-activity";

// const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// type RouteParams = {
//   params: Promise<{
//     id: string;
//   }>;
// };

// export async function PATCH(request: Request, { params }: RouteParams) {
//   try {
//     const currentUser = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
//     const { id } = await params;

//     const existing = await prisma.customer.findUnique({
//       where: { id },
//       include: {
//         projects: {
//           where: { deletedAt: null },
//           select: {
//             id: true,
//             assignedEngineerId: true,
//           },
//         },
//       },
//     });

//     if (!existing || existing.deletedAt) {
//       return NextResponse.json({ error: "Customer not found" }, { status: 404 });
//     }

//     // RBAC: CITY_ADMIN cannot modify customers outside their assigned city
//     if (currentUser.role === "CITY_ADMIN" && currentUser.cityId && existing.cityId !== currentUser.cityId) {
//       return NextResponse.json({ error: "Customer not found or unauthorized" }, { status: 403 });
//     }

//     const body = await request.json();
//     const {
//       name,
//       phone,
//       email,
//       address,
//       cityId,
//       source,
//       assignedUserId,
//       siteAssessorId,
//       siteEngineerId,
//       channelPartnerId,
//       schemeId,
//     } = body;

//     const updateData: Record<string, any> = {};
//     const changedFields: string[] = [];

//     // 1. Validate & sanitize Customer Name
//     if (name !== undefined) {
//       if (!name || typeof name !== "string" || !name.trim()) {
//         return NextResponse.json({ error: "Customer Name is required" }, { status: 400 });
//       }
//       const trimmedName = name.trim();
//       if (trimmedName.length > 150) {
//         return NextResponse.json({ error: "Customer Name must not exceed 150 characters" }, { status: 400 });
//       }
//       if (trimmedName !== existing.name) {
//         updateData.name = trimmedName;
//         changedFields.push("Customer Name");
//       }
//     }

//     // 2. Validate & sanitize Phone
//     if (phone !== undefined) {
//       if (!phone || typeof phone !== "string" || !phone.trim()) {
//         return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
//       }
//       const trimmedPhone = phone.trim();
//       if (trimmedPhone.length > 20) {
//         return NextResponse.json({ error: "Phone number must not exceed 20 characters" }, { status: 400 });
//       }
//       if (trimmedPhone !== existing.phone) {
//         const phoneDuplicate = await prisma.customer.findFirst({
//           where: {
//             phone: trimmedPhone,
//             id: { not: id },
//             deletedAt: null,
//           },
//         });
//         if (phoneDuplicate) {
//           return NextResponse.json(
//             { error: "Another customer already exists with this phone number" },
//             { status: 400 }
//           );
//         }
//         updateData.phone = trimmedPhone;
//         changedFields.push("Phone");
//       }
//     }

//     // 3. Email
//     if (email !== undefined) {
//       const trimmedEmail = email ? email.trim() : null;
//       if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
//         return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
//       }
//       if (trimmedEmail !== existing.email) {
//         updateData.email = trimmedEmail;
//         changedFields.push("Email");
//       }
//     }

//     // 4. Address
//     if (address !== undefined) {
//       const trimmedAddress = address ? address.trim() : null;
//       if (trimmedAddress !== existing.address) {
//         updateData.address = trimmedAddress;
//         changedFields.push("Address");
//       }
//     }

//     // 5. City ID
//     if (cityId !== undefined && cityId !== existing.cityId) {
//       // CITY_ADMIN cannot change city to outside their city
//       if (currentUser.role === "CITY_ADMIN" && currentUser.cityId && cityId !== currentUser.cityId) {
//         return NextResponse.json(
//           { error: "You cannot assign a customer outside your permitted city" },
//           { status: 403 }
//         );
//       }
//       const validCity = await prisma.city.findUnique({ where: { id: cityId } });
//       if (!validCity || !validCity.isActive) {
//         return NextResponse.json({ error: "Selected City is invalid or inactive" }, { status: 400 });
//       }
//       updateData.cityId = cityId;
//       changedFields.push("City");
//     }

//     // 6. Lead Source
//     if (source !== undefined && source !== existing.source) {
//       if (!Object.values(LeadSource).includes(source as LeadSource)) {
//         return NextResponse.json({ error: "Invalid Lead Source selected" }, { status: 400 });
//       }
//       updateData.source = source as LeadSource;
//       changedFields.push("Lead Source");
//     }

//     // 7. City Admin (assignedUserId)
//     if (assignedUserId !== undefined && assignedUserId !== existing.assignedUserId) {
//       if (!assignedUserId) {
//         return NextResponse.json({ error: "City Admin assignment is required" }, { status: 400 });
//       }
//       const validUser = await prisma.user.findUnique({ where: { id: assignedUserId } });
//       if (!validUser || !validUser.isActive || validUser.deletedAt) {
//         return NextResponse.json({ error: "Selected City Admin is invalid or inactive" }, { status: 400 });
//       }
//       if (validUser.role !== UserRole.CITY_ADMIN && validUser.role !== UserRole.SUPER_ADMIN) {
//         return NextResponse.json({ error: "Assigned user must be a City Admin" }, { status: 400 });
//       }
//       updateData.assignedUserId = assignedUserId;
//       changedFields.push("City Admin");
//     }

//     // 8. Site Assessor (siteAssessorId)
//     if (siteAssessorId !== undefined && siteAssessorId !== existing.siteAssessorId) {
//       if (siteAssessorId) {
//         const validAssessor = await prisma.user.findUnique({ where: { id: siteAssessorId } });
//         if (!validAssessor || !validAssessor.isActive || validAssessor.deletedAt) {
//           return NextResponse.json({ error: "Selected Site Assessor is invalid or inactive" }, { status: 400 });
//         }
//         if (validAssessor.role !== UserRole.SITE_ASSESSOR) {
//           return NextResponse.json({ error: "Selected user is not a Site Assessor" }, { status: 400 });
//         }
//         updateData.siteAssessorId = siteAssessorId;
//         updateData.siteAssessorAssignedAt = new Date();
//       } else {
//         updateData.siteAssessorId = null;
//         updateData.siteAssessorAssignedAt = null;
//       }
//       changedFields.push("Site Assessor");
//     }

//     // 9. Channel Partner (channelPartnerId)
//     if (channelPartnerId !== undefined && channelPartnerId !== existing.channelPartnerId) {
//       if (channelPartnerId) {
//         const validPartner = await prisma.channelPartner.findUnique({ where: { id: channelPartnerId } });
//         if (!validPartner || !validPartner.isActive) {
//           return NextResponse.json({ error: "Selected Channel Partner is invalid or inactive" }, { status: 400 });
//         }
//         updateData.channelPartnerId = channelPartnerId;
//       } else {
//         updateData.channelPartnerId = null;
//       }
//       changedFields.push("Channel Partner");
//     }

//     // 10. Scheme (schemeId)
//     if (schemeId !== undefined && schemeId !== existing.schemeId) {
//       if (schemeId) {
//         const validScheme = await prisma.scheme.findUnique({ where: { id: schemeId } });
//         if (!validScheme || !validScheme.isActive) {
//           return NextResponse.json({ error: "Selected Scheme is invalid or inactive" }, { status: 400 });
//         }
//         updateData.schemeId = schemeId;
//       } else {
//         updateData.schemeId = null;
//       }
//       changedFields.push("Scheme");
//     }

//     // 11. Site Engineer (updates project.assignedEngineerId)
//     let shouldUpdateProjectEngineer = false;
//     let targetEngineerId: string | null = null;
//     if (siteEngineerId !== undefined) {
//       if (siteEngineerId) {
//         const validEngineer = await prisma.user.findUnique({ where: { id: siteEngineerId } });
//         if (!validEngineer || !validEngineer.isActive || validEngineer.deletedAt) {
//           return NextResponse.json({ error: "Selected Site Engineer is invalid or inactive" }, { status: 400 });
//         }
//         if (validEngineer.role !== UserRole.SITE_ENGINEER) {
//           return NextResponse.json({ error: "Selected user is not a Site Engineer" }, { status: 400 });
//         }
//         targetEngineerId = siteEngineerId;
//       } else {
//         targetEngineerId = null;
//       }
//       shouldUpdateProjectEngineer = true;
//       changedFields.push("Site Engineer");
//     }

//     if (Object.keys(updateData).length === 0 && !shouldUpdateProjectEngineer) {
//       return NextResponse.json({ message: "No changes detected" }, { status: 200 });
//     }

//     // Execute update transaction
//     await prisma.$transaction(async (tx) => {
//       if (Object.keys(updateData).length > 0) {
//         await tx.customer.update({
//           where: { id },
//           data: updateData,
//         });
//       }

//       if (shouldUpdateProjectEngineer && existing.projects.length > 0) {
//         await tx.project.updateMany({
//           where: {
//             customerId: id,
//             deletedAt: null,
//           },
//           data: {
//             assignedEngineerId: targetEngineerId,
//           },
//         });
//       }

//       if (changedFields.length > 0) {
//         await logLeadActivity(tx, {
//           leadId: id,
//           userId: currentUser.id,
//           action: `Customer updated by ${currentUser.name}`,
//           notes: `Updated fields: ${changedFields.join(", ")}`,
//         });
//       }
//     });

//     // Fetch full updated customer for response
//     const updatedCustomer = await prisma.customer.findUnique({
//       where: { id },
//       select: {
//         id: true,
//         name: true,
//         phone: true,
//         email: true,
//         address: true,
//         state: true,
//         pincode: true,
//         source: true,
//         currentStage: true,
//         createdAt: true,
//         updatedAt: true,
//         convertedToProjectAt: true,
//         lostAt: true,

//         city: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },

//         assignedUser: {
//           select: {
//             id: true,
//             name: true,
//             role: true,
//           },
//         },

//         siteAssessor: {
//           select: {
//             id: true,
//             name: true,
//             role: true,
//           },
//         },

//         channelPartner: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },

//         scheme: {
//           select: {
//             id: true,
//             name: true,
//           },
//         },

//         projects: {
//           where: {
//             deletedAt: null,
//           },

//           select: {
//             id: true,
//             projectCode: true,
//             projectName: true,
//             status: true,
//             createdAt: true,

//             assignedEngineer: {
//               select: {
//                 id: true,
//                 name: true,
//                 role: true,
//               },
//             },
//           },

//           orderBy: {
//             createdAt: "desc",
//           },
//         },
//       },
//     });

//     if (!updatedCustomer) {
//       return NextResponse.json({ error: "Failed to load updated customer" }, { status: 500 });
//     }

//     const assignedCityAdmin =
//       updatedCustomer.assignedUser?.role === UserRole.CITY_ADMIN
//         ? updatedCustomer.assignedUser
//         : null;

//     const assignedSiteEngineer =
//       updatedCustomer.projects.find((project) => project.assignedEngineer)?.assignedEngineer ??
//       null;

//     const mappedResult = {
//       ...updatedCustomer,
//       cityAdmin: assignedCityAdmin,
//       siteAssessor: updatedCustomer.siteAssessor ?? null,
//       siteEngineer: assignedSiteEngineer,
//     };

//     return NextResponse.json(serialize(mappedResult));
//   } catch (error: any) {
//     console.error("Error updating customer:", error);
//     const status =
//       error.message === "UNAUTHORIZED"
//         ? 401
//         : error.message === "FORBIDDEN"
//         ? 403
//         : 500;

//     return NextResponse.json(
//       { error: error.message || "Failed to update customer" },
//       { status }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { CustomerType, LeadSource, UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";
import { logLeadActivity } from "@/lib/lead-activity";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        city: true,

        assignedUser: {
          select: { id: true, name: true, role: true, email: true, phone: true },
        },

        siteAssessor: {
          select: { id: true, name: true, role: true, email: true, phone: true },
        },

        channelPartner: true,
        scheme: true,

        remarks: {
          include: {
            createdBy: { select: { id: true, name: true, role: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        reminders: {
          include: {
            createdBy: { select: { id: true, name: true } },
            assignedTo: { select: { id: true, name: true } },
            completedBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        pipelineHistory: {
          include: {
            changedBy: { select: { id: true, name: true } },
          },
          orderBy: { changedAt: "desc" },
        },

        siteAssessments: {
          include: {
            assessedBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        completionReports: {
          where: { projectId: null },
          include: {
            submittedBy: { select: { id: true, name: true } },
            siteEngineer: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        customerDocuments: {
          include: {
            document: { select: { id: true, name: true, inputType: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        conversations: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { lastMessageAt: "desc" },
        },

        leadActivities: {
          include: {
            user: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        quotations: {
          where: { deletedAt: null },
          include: {
            createdBy: { select: { id: true, name: true } },
            approvedBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        invoices: {
          include: {
            payments: { orderBy: { paidAt: "desc" } },
            project: { select: { id: true, projectCode: true, projectName: true } },
            quotation: { select: { id: true, quotationNumber: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        projects: {
          where: { deletedAt: null },
          include: {
            assignedEngineer: { select: { id: true, name: true, role: true } },

            siteAssessment: {
              include: {
                assessedBy: { select: { id: true, name: true } },
              },
            },

            siteVisits: {
              include: {
                assignedTo: { select: { id: true, name: true } },
              },
              orderBy: { visitDate: "desc" },
            },

            installations: {
              orderBy: { installationDate: "desc" },
            },

            invoices: {
              include: {
                payments: { orderBy: { paidAt: "desc" } },
              },
              orderBy: { createdAt: "desc" },
            },

            materialReconciliations: {
              include: {
                material: { select: { id: true, name: true, unit: true } },
              },
            },

            materialIssues: {
              include: {
                issuedBy: { select: { id: true, name: true } },
                items: {
                  include: {
                    inventory: {
                      include: {
                        material: { select: { id: true, name: true, unit: true } },
                      },
                    },
                  },
                },
              },
              orderBy: { issuedAt: "desc" },
            },

            serviceRequests: {
              include: {
                assignedTo: { select: { id: true, name: true } },
              },
              orderBy: { createdAt: "desc" },
            },

            tasks: {
              include: {
                assignedTo: { select: { id: true, name: true } },
                createdBy: { select: { id: true, name: true } },
              },
              orderBy: { createdAt: "desc" },
            },

            contractorWorks: {
              orderBy: { createdAt: "desc" },
            },

            completionReports: {
              include: {
                submittedBy: { select: { id: true, name: true } },
                siteEngineer: { select: { id: true, name: true } },
              },
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!customer || customer.deletedAt) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (
      currentUser.role === "CITY_ADMIN" &&
      currentUser.cityId &&
      customer.cityId !== currentUser.cityId
    ) {
      return NextResponse.json(
        { error: "Customer not found or unauthorized" },
        { status: 403 },
      );
    }

    return NextResponse.json(serialize(customer));
  } catch (error: any) {
    console.error("Error fetching customer detail:", error);
    const status =
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      { error: error.message || "Failed to fetch customer detail" },
      { status },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");
    const { id } = await params;

    const existing = await prisma.customer.findUnique({
      where: { id },
      include: {
        projects: {
          where: { deletedAt: null },
          select: {
            id: true,
            assignedEngineerId: true,
          },
        },
      },
    });

    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // RBAC: CITY_ADMIN cannot modify customers outside their assigned city
    if (
      currentUser.role === "CITY_ADMIN" &&
      currentUser.cityId &&
      existing.cityId !== currentUser.cityId
    ) {
      return NextResponse.json(
        { error: "Customer not found or unauthorized" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const {
      name,
      phone,
      email,
      customerType,
      address,
      billingAddress,
      state,
      pincode,
      ebNumber,
      companyName,
      gstNumber,
      contactPersonName,
      contactPersonDesignation,
      broughtByAgentName,
      latitude,
      longitude,
      cityId,
      source,
      assignedUserId,
      siteAssessorId,
      siteEngineerId,
      channelPartnerId,
      schemeId,
    } = body;

    const updateData: Record<string, any> = {};
    const changedFields: string[] = [];

    // 1. Validate & sanitize Customer Name
    if (name !== undefined) {
      if (!name || typeof name !== "string" || !name.trim()) {
        return NextResponse.json({ error: "Customer Name is required" }, { status: 400 });
      }
      const trimmedName = name.trim();
      if (trimmedName.length > 150) {
        return NextResponse.json(
          { error: "Customer Name must not exceed 150 characters" },
          { status: 400 },
        );
      }
      if (trimmedName !== existing.name) {
        updateData.name = trimmedName;
        changedFields.push("Customer Name");
      }
    }

    // 2. Validate & sanitize Phone
    if (phone !== undefined) {
      if (!phone || typeof phone !== "string" || !phone.trim()) {
        return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
      }
      const trimmedPhone = phone.trim();
      if (trimmedPhone.length > 20) {
        return NextResponse.json(
          { error: "Phone number must not exceed 20 characters" },
          { status: 400 },
        );
      }
      if (trimmedPhone !== existing.phone) {
        const phoneDuplicate = await prisma.customer.findFirst({
          where: {
            phone: trimmedPhone,
            id: { not: id },
            deletedAt: null,
          },
        });
        if (phoneDuplicate) {
          return NextResponse.json(
            { error: "Another customer already exists with this phone number" },
            { status: 400 },
          );
        }
        updateData.phone = trimmedPhone;
        changedFields.push("Phone");
      }
    }

    // 3. Email
    if (email !== undefined) {
      const trimmedEmail = email ? email.trim() : null;
      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
      }
      if (trimmedEmail !== existing.email) {
        updateData.email = trimmedEmail;
        changedFields.push("Email");
      }
    }

    // 4. Customer Type
    if (customerType !== undefined && customerType !== existing.customerType) {
      if (!Object.values(CustomerType).includes(customerType as CustomerType)) {
        return NextResponse.json({ error: "Invalid Customer Type selected" }, { status: 400 });
      }
      updateData.customerType = customerType as CustomerType;
      changedFields.push("Customer Type");
    }

    // 5. Address
    if (address !== undefined) {
      const trimmedAddress = address ? address.trim() : null;
      if (trimmedAddress !== existing.address) {
        updateData.address = trimmedAddress;
        changedFields.push("Address");
      }
    }

    // 6. Billing Address
    if (billingAddress !== undefined) {
      const trimmedBillingAddress = billingAddress ? billingAddress.trim() : null;
      if (trimmedBillingAddress !== existing.billingAddress) {
        updateData.billingAddress = trimmedBillingAddress;
        changedFields.push("Billing Address");
      }
    }

    // 7. State
    if (state !== undefined) {
      const trimmedState = state ? state.trim() : null;
      if (trimmedState && trimmedState.length > 100) {
        return NextResponse.json({ error: "State must not exceed 100 characters" }, { status: 400 });
      }
      if (trimmedState !== existing.state) {
        updateData.state = trimmedState;
        changedFields.push("State");
      }
    }

    // 8. Pincode
    if (pincode !== undefined) {
      const trimmedPincode = pincode ? pincode.trim() : null;
      if (trimmedPincode && trimmedPincode.length > 20) {
        return NextResponse.json({ error: "Pincode must not exceed 20 characters" }, { status: 400 });
      }
      if (trimmedPincode !== existing.pincode) {
        updateData.pincode = trimmedPincode;
        changedFields.push("Pincode");
      }
    }

    // 9. EB Number / Consumer Number
    if (ebNumber !== undefined) {
      const trimmedEbNumber = ebNumber ? ebNumber.trim() : null;
      if (trimmedEbNumber && trimmedEbNumber.length > 100) {
        return NextResponse.json({ error: "EB Number must not exceed 100 characters" }, { status: 400 });
      }
      if (trimmedEbNumber !== existing.ebNumber) {
        updateData.ebNumber = trimmedEbNumber;
        changedFields.push("EB Number");
      }
    }

    // 10. Commercial Fields (Company Name, GST Number, Contact Person Name, Contact Person Designation)
    if (companyName !== undefined) {
      const trimmedCompany = companyName ? companyName.trim() : null;
      if (trimmedCompany && trimmedCompany.length > 255) {
        return NextResponse.json({ error: "Company Name must not exceed 255 characters" }, { status: 400 });
      }
      if (trimmedCompany !== existing.companyName) {
        updateData.companyName = trimmedCompany;
        changedFields.push("Company Name");
      }
    }

    if (gstNumber !== undefined) {
      const trimmedGst = gstNumber ? gstNumber.trim().toUpperCase() : null;
      if (trimmedGst && trimmedGst.length > 50) {
        return NextResponse.json({ error: "GST Number must not exceed 50 characters" }, { status: 400 });
      }
      if (trimmedGst !== existing.gstNumber) {
        updateData.gstNumber = trimmedGst;
        changedFields.push("GST Number");
      }
    }

    if (contactPersonName !== undefined) {
      const trimmedContactPerson = contactPersonName ? contactPersonName.trim() : null;
      if (trimmedContactPerson && trimmedContactPerson.length > 150) {
        return NextResponse.json({ error: "Contact Person Name must not exceed 150 characters" }, { status: 400 });
      }
      if (trimmedContactPerson !== existing.contactPersonName) {
        updateData.contactPersonName = trimmedContactPerson;
        changedFields.push("Contact Person Name");
      }
    }

    if (contactPersonDesignation !== undefined) {
      const trimmedDesignation = contactPersonDesignation ? contactPersonDesignation.trim() : null;
      if (trimmedDesignation && trimmedDesignation.length > 150) {
        return NextResponse.json({ error: "Contact Person Designation must not exceed 150 characters" }, { status: 400 });
      }
      if (trimmedDesignation !== existing.contactPersonDesignation) {
        updateData.contactPersonDesignation = trimmedDesignation;
        changedFields.push("Contact Person Designation");
      }
    }

    // 11. Agent / Referral Name
    if (broughtByAgentName !== undefined) {
      const trimmedAgent = broughtByAgentName ? broughtByAgentName.trim() : null;
      if (trimmedAgent && trimmedAgent.length > 150) {
        return NextResponse.json({ error: "Agent Name must not exceed 150 characters" }, { status: 400 });
      }
      if (trimmedAgent !== existing.broughtByAgentName) {
        updateData.broughtByAgentName = trimmedAgent;
        changedFields.push("Agent / Referral Name");
      }
    }

    // 12. Coordinates (Latitude & Longitude)
    if (latitude !== undefined) {
      const latVal = latitude !== null && latitude !== "" ? Number(latitude) : null;
      if (latVal !== null && (isNaN(latVal) || latVal < -90 || latVal > 90)) {
        return NextResponse.json({ error: "Latitude must be a valid number between -90 and 90" }, { status: 400 });
      }
      const existingLat = existing.latitude !== null ? Number(existing.latitude) : null;
      if (latVal !== existingLat) {
        updateData.latitude = latVal;
        changedFields.push("Latitude");
      }
    }

    if (longitude !== undefined) {
      const lngVal = longitude !== null && longitude !== "" ? Number(longitude) : null;
      if (lngVal !== null && (isNaN(lngVal) || lngVal < -180 || lngVal > 180)) {
        return NextResponse.json({ error: "Longitude must be a valid number between -180 and 180" }, { status: 400 });
      }
      const existingLng = existing.longitude !== null ? Number(existing.longitude) : null;
      if (lngVal !== existingLng) {
        updateData.longitude = lngVal;
        changedFields.push("Longitude");
      }
    }

    // 13. City ID
    if (cityId !== undefined && cityId !== existing.cityId) {
      // CITY_ADMIN cannot change city to outside their city
      if (
        currentUser.role === "CITY_ADMIN" &&
        currentUser.cityId &&
        cityId !== currentUser.cityId
      ) {
        return NextResponse.json(
          { error: "You cannot assign a customer outside your permitted city" },
          { status: 403 },
        );
      }
      const validCity = await prisma.city.findUnique({ where: { id: cityId } });
      if (!validCity || !validCity.isActive) {
        return NextResponse.json(
          { error: "Selected City is invalid or inactive" },
          { status: 400 },
        );
      }
      updateData.cityId = cityId;
      changedFields.push("City");
    }

    // 14. Lead Source
    if (source !== undefined && source !== existing.source) {
      if (!Object.values(LeadSource).includes(source as LeadSource)) {
        return NextResponse.json(
          { error: "Invalid Lead Source selected" },
          { status: 400 },
        );
      }
      updateData.source = source as LeadSource;
      changedFields.push("Lead Source");
    }

    // 15. City Admin (assignedUserId)
    if (assignedUserId !== undefined && assignedUserId !== existing.assignedUserId) {
      if (!assignedUserId) {
        return NextResponse.json(
          { error: "City Admin assignment is required" },
          { status: 400 },
        );
      }
      const validUser = await prisma.user.findUnique({ where: { id: assignedUserId } });
      if (!validUser || !validUser.isActive || validUser.deletedAt) {
        return NextResponse.json(
          { error: "Selected City Admin is invalid or inactive" },
          { status: 400 },
        );
      }
      if (
        validUser.role !== UserRole.CITY_ADMIN &&
        validUser.role !== UserRole.SUPER_ADMIN
      ) {
        return NextResponse.json(
          { error: "Assigned user must be a City Admin" },
          { status: 400 },
        );
      }
      updateData.assignedUserId = assignedUserId;
      changedFields.push("City Admin");
    }

    // 16. Site Assessor (siteAssessorId)
    if (siteAssessorId !== undefined && siteAssessorId !== existing.siteAssessorId) {
      if (siteAssessorId) {
        const validAssessor = await prisma.user.findUnique({
          where: { id: siteAssessorId },
        });
        if (!validAssessor || !validAssessor.isActive || validAssessor.deletedAt) {
          return NextResponse.json(
            { error: "Selected Site Assessor is invalid or inactive" },
            { status: 400 },
          );
        }
        if (validAssessor.role !== UserRole.SITE_ASSESSOR) {
          return NextResponse.json(
            { error: "Selected user is not a Site Assessor" },
            { status: 400 },
          );
        }
        updateData.siteAssessorId = siteAssessorId;
        updateData.siteAssessorAssignedAt = new Date();
      } else {
        updateData.siteAssessorId = null;
        updateData.siteAssessorAssignedAt = null;
      }
      changedFields.push("Site Assessor");
    }

    // 17. Channel Partner (channelPartnerId)
    if (
      channelPartnerId !== undefined &&
      channelPartnerId !== existing.channelPartnerId
    ) {
      if (channelPartnerId) {
        const validPartner = await prisma.channelPartner.findUnique({
          where: { id: channelPartnerId },
        });
        if (!validPartner || !validPartner.isActive) {
          return NextResponse.json(
            { error: "Selected Channel Partner is invalid or inactive" },
            { status: 400 },
          );
        }
        updateData.channelPartnerId = channelPartnerId;
      } else {
        updateData.channelPartnerId = null;
      }
      changedFields.push("Channel Partner");
    }

    // 18. Scheme (schemeId)
    if (schemeId !== undefined && schemeId !== existing.schemeId) {
      if (schemeId) {
        const validScheme = await prisma.scheme.findUnique({ where: { id: schemeId } });
        if (!validScheme || !validScheme.isActive) {
          return NextResponse.json(
            { error: "Selected Scheme is invalid or inactive" },
            { status: 400 },
          );
        }
        updateData.schemeId = schemeId;
      } else {
        updateData.schemeId = null;
      }
      changedFields.push("Scheme");
    }

    // 19. Site Engineer (updates project.assignedEngineerId)
    let shouldUpdateProjectEngineer = false;
    let targetEngineerId: string | null = null;
    if (siteEngineerId !== undefined) {
      if (siteEngineerId) {
        const validEngineer = await prisma.user.findUnique({
          where: { id: siteEngineerId },
        });
        if (!validEngineer || !validEngineer.isActive || validEngineer.deletedAt) {
          return NextResponse.json(
            { error: "Selected Site Engineer is invalid or inactive" },
            { status: 400 },
          );
        }
        if (validEngineer.role !== UserRole.SITE_ENGINEER) {
          return NextResponse.json(
            { error: "Selected user is not a Site Engineer" },
            { status: 400 },
          );
        }
        targetEngineerId = siteEngineerId;
      } else {
        targetEngineerId = null;
      }
      shouldUpdateProjectEngineer = true;
      changedFields.push("Site Engineer");
    }

    if (Object.keys(updateData).length === 0 && !shouldUpdateProjectEngineer) {
      return NextResponse.json({ message: "No changes detected" }, { status: 200 });
    }

    // Execute update transaction
    await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        await tx.customer.update({
          where: { id },
          data: updateData,
        });
      }

      if (shouldUpdateProjectEngineer && existing.projects.length > 0) {
        await tx.project.updateMany({
          where: {
            customerId: id,
            deletedAt: null,
          },
          data: {
            assignedEngineerId: targetEngineerId,
          },
        });
      }

      if (changedFields.length > 0) {
        await logLeadActivity(tx, {
          leadId: id,
          userId: currentUser.id,
          action: `Customer updated by ${currentUser.name}`,
          notes: `Updated fields: ${changedFields.join(", ")}`,
        });
      }
    });

    // Fetch full updated customer for response
    const updatedCustomer = await prisma.customer.findUnique({
      where: { id },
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
        contactPersonDesignation: true,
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
    });

    if (!updatedCustomer) {
      return NextResponse.json(
        { error: "Failed to load updated customer" },
        { status: 500 },
      );
    }

    const assignedCityAdmin =
      updatedCustomer.assignedUser?.role === UserRole.CITY_ADMIN
        ? updatedCustomer.assignedUser
        : null;

    const assignedSiteEngineer =
      updatedCustomer.projects.find((project) => project.assignedEngineer)
        ?.assignedEngineer ?? null;

    const mappedResult = {
      ...updatedCustomer,
      cityAdmin: assignedCityAdmin,
      siteAssessor: updatedCustomer.siteAssessor ?? null,
      siteEngineer: assignedSiteEngineer,
    };

    return NextResponse.json(serialize(mappedResult));
  } catch (error: any) {
    console.error("Error updating customer:", error);
    const status =
      error.message === "UNAUTHORIZED" ? 401 : error.message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      { error: error.message || "Failed to update customer" },
      { status },
    );
  }
}
