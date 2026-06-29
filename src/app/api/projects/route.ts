import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import {
  UserRole,
  PipelineStage,
  ProjectStatus,
  VisitStatus,
  InstallationStatus,
  QuotationStatus,
  InvoiceStatus,
  PaymentMode,
  LeadSource,
} from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";
import { getPeriodRange } from "@/lib/payments-date-utils";

function mapProjectToUI(project: any) {
  if (!project) return project;
  const mapped = { ...project };
  if (mapped.customer) {
    mapped.customer = { ...mapped.customer };
    const stage = mapped.customer.currentStage;
    if (stage === "INVOICE_GENERATED") {
      mapped.customer.currentStage = "INVOICE_ISSUED";
    } else if (stage === "INSTALLATION_IN_PROGRESS") {
      mapped.customer.currentStage = "INSTALLATION_STARTED";
    } else if (stage === "RECONCILIATION_PENDING") {
      mapped.customer.currentStage = "MATERIAL_RECONCILIATION";
    }
  }
  return mapped;
}

const serialize = (data: any) => {
  const json = JSON.parse(JSON.stringify(data));
  if (Array.isArray(json)) {
    return json.map(mapProjectToUI);
  }
  if (json && typeof json === "object") {
    if (json.projects && Array.isArray(json.projects)) {
      json.projects = json.projects.map(mapProjectToUI);
    } else if (json.projectCode) {
      return mapProjectToUI(json);
    }
  }
  return json;
};

// Seeding function to create realistic project and engineer data
// async function ensureSeedData() {
//   const projectCount = await prisma.project.count();
//   if (projectCount > 0) return;

//   console.log(
//     "🌱 Database is empty of projects. Auto-seeding projects and site engineers...",
//   );

//   // 1. Find or create a City
//   let city = await prisma.city.findFirst();
//   if (!city) {
//     city = await prisma.city.create({
//       data: { name: "Chennai", isActive: true },
//     });
//   }

//   let madurai = await prisma.city.findUnique({ where: { name: "Madurai" } });
//   if (!madurai) {
//     madurai = await prisma.city.create({
//       data: { name: "Madurai", isActive: true },
//     });
//   }

//   // 2. Find or create a City Admin or Super Admin
//   let admin = await prisma.user.findFirst({
//     where: { role: UserRole.SUPER_ADMIN },
//   });
//   if (!admin) {
//     admin = await prisma.user.create({
//       data: {
//         name: "Super Admin",
//         email: "admin@fujisolar.in",
//         passwordHash:
//           "$2a$10$Qj2wXq.kRzH63Jkly08B3eJ.jL2t4sQ4o9h4a.6oZ1O1o1o1o1o1o",
//         role: UserRole.SUPER_ADMIN,
//         isActive: true,
//       },
//     });
//   }

//   // 3. Create Site Engineers
//   const engineerEmails = [
//     "vijay.kumar@fujisolar.in",
//     "anand.selvam@fujisolar.in",
//     "sanjay.ram@fujisolar.in",
//   ];
//   const engineerNames = ["Vijay Kumar", "Anand Selvam", "Sanjay Ram"];

//   const engineers = [];
//   for (let i = 0; i < engineerEmails.length; i++) {
//     let eng = await prisma.user.findUnique({
//       where: { email: engineerEmails[i] },
//     });
//     if (!eng) {
//       eng = await prisma.user.create({
//         data: {
//           name: engineerNames[i],
//           email: engineerEmails[i],
//           phone: `900002000${i + 1}`,
//           passwordHash:
//             "$2a$10$Qj2wXq.kRzH63Jkly08B3eJ.jL2t4sQ4o9h4a.6oZ1O1o1o1o1o1o",
//           role: UserRole.SITE_ENGINEER,
//           cityId: city.id,
//           isActive: true,
//         },
//       });
//     }
//     engineers.push(eng);
//   }

//   // Find or create Channel Partners
//   let partner = await prisma.channelPartner.findFirst();
//   if (!partner) {
//     partner = await prisma.channelPartner.create({
//       data: {
//         name: "Apex Solar Solutions",
//         phone: "9876543210",
//         email: "contact@apexsolar.in",
//         address: "Anna Nagar, Chennai",
//         commissionPercentage: 5.0,
//         isActive: true,
//       },
//     });
//   }

//   // Find or create Document Masters
//   let docMasters = await prisma.documentMaster.findMany();
//   if (docMasters.length === 0) {
//     const docs = [
//       { name: "Aadhaar Card", inputType: "TEXT", isRequired: true },
//       { name: "EB Bill", inputType: "TEXT", isRequired: true },
//       { name: "Site Photo", inputType: "TEXT", isRequired: true },
//       { name: "Net Metering Form", inputType: "TEXT", isRequired: false },
//       { name: "Subsidy Application", inputType: "TEXT", isRequired: false },
//     ];
//     for (const doc of docs) {
//       await prisma.documentMaster.create({ data: doc as any });
//     }
//     docMasters = await prisma.documentMaster.findMany();
//   }

//   // Create Materials if none exist
//   let materials = await prisma.material.findMany();
//   if (materials.length === 0) {
//     // We need MaterialCategory and Brand first
//     let category = await prisma.materialCategory.findFirst();
//     if (!category) {
//       category = await prisma.materialCategory.create({
//         data: { name: "Solar Modules" },
//       });
//     }
//     let inverterCategory = await prisma.materialCategory.findUnique({
//       where: { name: "Inverters" },
//     });
//     if (!inverterCategory) {
//       inverterCategory = await prisma.materialCategory.create({
//         data: { name: "Inverters" },
//       });
//     }
//     let cableCategory = await prisma.materialCategory.findUnique({
//       where: { name: "Cables" },
//     });
//     if (!cableCategory) {
//       cableCategory = await prisma.materialCategory.create({
//         data: { name: "Cables" },
//       });
//     }

//     let brand = await prisma.brand.findFirst();
//     if (!brand) {
//       brand = await prisma.brand.create({
//         data: { name: "Fuji Solar" },
//       });
//     }

//     const matData = [
//       {
//         name: "Fuji Monocrystalline Solar Panel 550W",
//         unit: "Nos",
//         categoryId: category.id,
//         brandId: brand.id,
//       },
//       {
//         name: "Fuji On-Grid Inverter 5kW",
//         unit: "Nos",
//         categoryId: inverterCategory.id,
//         brandId: brand.id,
//       },
//       {
//         name: "Fuji On-Grid Inverter 10kW",
//         unit: "Nos",
//         categoryId: inverterCategory.id,
//         brandId: brand.id,
//       },
//       {
//         name: "Solar DC Cable 4mm (Red)",
//         unit: "Metres",
//         categoryId: cableCategory.id,
//         brandId: brand.id,
//       },
//       {
//         name: "Solar DC Cable 4mm (Black)",
//         unit: "Metres",
//         categoryId: cableCategory.id,
//         brandId: brand.id,
//       },
//     ];

//     for (const m of matData) {
//       await prisma.material.create({ data: m });
//     }
//     materials = await prisma.material.findMany();
//   }

//   // 4. Create Customers and Projects
//   const customerData = [
//     {
//       name: "Vikram Sharma",
//       phone: "9000030001",
//       email: "vikram@gmail.com",
//       address: "12, Kasturi Rangan Road",
//       cityId: city.id,
//       assignedUserId: admin.id,
//       channelPartnerId: partner.id,
//       source: LeadSource.CHANNEL_PARTNER,
//       currentStage: PipelineStage.INSTALLATION_IN_PROGRESS,
//     },
//     {
//       name: "Meera Krishnan",
//       phone: "9000030002",
//       email: "meera@gmail.com",
//       address: "45, Luz Church Road",
//       cityId: city.id,
//       assignedUserId: admin.id,
//       channelPartnerId: partner.id,
//       source: LeadSource.CHANNEL_PARTNER,
//       currentStage: PipelineStage.INSTALLATION_COMPLETED,
//     },
//     {
//       name: "Ramesh Sundar",
//       phone: "9000030003",
//       email: "ramesh@gmail.com",
//       address: "88, West Mada Street",
//       cityId: city.id,
//       assignedUserId: admin.id,
//       channelPartnerId: partner.id,
//       source: LeadSource.CHANNEL_PARTNER,
//       currentStage: PipelineStage.QUOTATION_APPROVED,
//     },
//     {
//       name: "Aravind Swamy",
//       phone: "9000030004",
//       email: "aravind@gmail.com",
//       address: "101, Harrington Road",
//       cityId: madurai.id,
//       assignedUserId: admin.id,
//       channelPartnerId: partner.id,
//       source: LeadSource.CHANNEL_PARTNER,
//       currentStage: PipelineStage.RECONCILIATION_PENDING,
//     },
//     {
//       name: "Hari Prasad",
//       phone: "9000030005",
//       email: "prasad@gmail.com",
//       address: "32, Bypass Road",
//       cityId: madurai.id,
//       assignedUserId: admin.id,
//       channelPartnerId: partner.id,
//       source: LeadSource.CHANNEL_PARTNER,
//       currentStage: PipelineStage.INVOICE_GENERATED,
//       createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // Created 25 days ago
//     },
//   ];

//   const projectData = [
//     {
//       projectCode: "PROJ-SHARMA-001",
//       projectName: "Sharma 5kW Residential Standard",
//       systemKw: 5.0,
//       status: ProjectStatus.ACTIVE,
//       assignedEngineerId: engineers[0].id, // Vijay Kumar
//       createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
//     },
//     {
//       projectCode: "PROJ-KRISHNAN-002",
//       projectName: "Krishnan 10kW Premium Solar",
//       systemKw: 10.0,
//       status: ProjectStatus.COMPLETED,
//       assignedEngineerId: engineers[1].id, // Anand Selvam
//       createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
//     },
//     {
//       projectCode: "PROJ-SUNDAR-003",
//       projectName: "Sundar 3kW Urban Compact",
//       systemKw: 3.0,
//       status: ProjectStatus.ACTIVE,
//       assignedEngineerId: engineers[2].id, // Sanjay Ram
//       createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
//     },
//     {
//       projectCode: "PROJ-SWAMY-004",
//       projectName: "Swamy 25kW Commercial Warehouse",
//       systemKw: 25.0,
//       status: ProjectStatus.ACTIVE,
//       assignedEngineerId: engineers[0].id, // Vijay Kumar
//       createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
//     },
//     {
//       projectCode: "PROJ-PRASAD-005",
//       projectName: "Prasad 12kW Agricultural Off-Grid",
//       systemKw: 12.0,
//       status: ProjectStatus.ACTIVE, // active, but stage is INVOICE_ISSUED and createdAt is old => delayed!
//       assignedEngineerId: engineers[2].id, // Sanjay Ram
//       createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
//     },
//   ];

//   for (let i = 0; i < customerData.length; i++) {
//     // Find or create customer
//     let customer = await prisma.customer.findUnique({
//       where: { phone: customerData[i].phone },
//     });
//     if (!customer) {
//       customer = await prisma.customer.create({
//         data: customerData[i],
//       });
//     }

//     // Create project
//     const project = await prisma.project.create({
//       data: {
//         ...projectData[i],
//         customerId: customer.id,
//       },
//     });

//     // Seed child documents checklist
//     for (const doc of docMasters) {
//       let docVal = "Pending";
//       if (doc.name === "Aadhaar Card" || doc.name === "EB Bill") {
//         docVal = "Uploaded: Doc-ID-99281";
//       } else if (doc.name === "Site Photo" && i !== 2) {
//         docVal = "Uploaded: Survey-Photos-Complete";
//       } else if (doc.name === "Net Metering Form" && i === 1) {
//         docVal = "Submitted to TANGEDCO";
//       } else if (doc.name === "Subsidy Application" && i === 1) {
//         docVal = "Approved: Disbursed";
//       }

//       await prisma.customerDocument.create({
//         data: {
//           customerId: customer.id,
//           documentId: doc.id,
//           documentValue: docVal,
//           remarks: docVal.startsWith("Uploaded")
//             ? "Verified by city admin"
//             : undefined,
//         },
//       });
//     }

//     // Seed Quotations & Invoices & Payments
//     let quoteAmt = Number(project.systemKw) * 60000;
//     const quotation = await prisma.quotation.create({
//       data: {
//         projectId: project.id,
//         quotationNumber: `QT-2026-00${i + 1}`,
//         amount: quoteAmt,
//         discount: quoteAmt * 0.05,
//         gst: quoteAmt * 0.138,
//         finalAmount: quoteAmt * 1.088,
//         status: i === 2 ? QuotationStatus.APPROVED : QuotationStatus.APPROVED,
//       },
//     });

//     let finalAmount = Number(quotation.finalAmount);

//     if (i !== 2) {
//       // Invoice Generated
//       const invoice = await prisma.invoice.create({
//         data: {
//           projectId: project.id,
//           quotationId: quotation.id,
//           invoiceNumber: `INV-2026-00${i + 1}`,
//           amount: finalAmount,
//           status:
//             i === 1
//               ? InvoiceStatus.PAID
//               : i === 0 || i === 3
//                 ? InvoiceStatus.PARTIALLY_PAID
//                 : InvoiceStatus.PENDING,
//           createdAt: project.createdAt,
//         },
//       });

//       if (i === 1) {
//         // Fully Paid
//         await prisma.payment.create({
//           data: {
//             invoiceId: invoice.id,
//             amount: finalAmount,
//             paymentMode: PaymentMode.BANK_TRANSFER,
//             transactionId: `TXN-FULL-00${i}`,
//             paidAt: new Date(
//               project.createdAt.getTime() + 2 * 24 * 60 * 60 * 1000,
//             ),
//           },
//         });
//       } else if (i === 0 || i === 3) {
//         // Partially Paid
//         await prisma.payment.create({
//           data: {
//             invoiceId: invoice.id,
//             amount: finalAmount * 0.6,
//             paymentMode: PaymentMode.UPI,
//             transactionId: `TXN-PART-00${i}`,
//             paidAt: new Date(
//               project.createdAt.getTime() + 3 * 24 * 60 * 60 * 1000,
//             ),
//           },
//         });
//       }
//     }

//     // Seed Site Visits
//     await prisma.siteVisit.create({
//       data: {
//         projectId: project.id,
//         assignedToId: project.assignedEngineerId || admin.id,
//         visitDate: new Date(
//           project.createdAt.getTime() - 2 * 24 * 60 * 60 * 1000,
//         ),
//         status: VisitStatus.COMPLETED,
//         completedAt: new Date(
//           project.createdAt.getTime() - 2 * 24 * 60 * 60 * 1000,
//         ),
//         remarks: "Site clear, structural integrity checked.",
//       },
//     });

//     // Seed Installations
//     if (i === 0) {
//       // Sharma Scheduled Upcoming
//       await prisma.installation.create({
//         data: {
//           projectId: project.id,
//           installationDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
//           status: InstallationStatus.SCHEDULED,
//           remarks: "Roof mounting starts 9 AM.",
//         },
//       });
//     } else if (i === 1 || i === 3) {
//       // Krishnan / Swamy Completed
//       await prisma.installation.create({
//         data: {
//           projectId: project.id,
//           installationDate: new Date(
//             project.createdAt.getTime() + 7 * 24 * 60 * 60 * 1000,
//           ),
//           status: InstallationStatus.COMPLETED,
//           completedAt: new Date(
//             project.createdAt.getTime() + 9 * 24 * 60 * 60 * 1000,
//           ),
//           remarks: "Modules connected and commissioned successfully.",
//         },
//       });
//     }

//     // Seed Material Reconciliations
//     if (materials.length > 0) {
//       const panel = materials.find((m) => m.name.includes("Panel"));
//       const inv = materials.find((m) => m.name.includes("Inverter"));
//       const redCable = materials.find((m) => m.name.includes("Red"));

//       if (panel) {
//         let panelReq = i === 1 ? 20 : i === 3 ? 50 : 10;
//         let panelIssued = i === 2 || i === 4 ? 0 : panelReq;
//         let panelUsed = i === 1 ? 20 : i === 3 ? 50 : i === 0 ? 8 : 0;
//         await prisma.materialReconciliation.create({
//           data: {
//             projectId: project.id,
//             materialId: panel.id,
//             requiredQty: panelReq,
//             issuedQty: panelIssued,
//             usedQty: panelUsed,
//             remainingQty: panelIssued - panelUsed,
//           },
//         });
//       }

//       if (inv) {
//         let invReq = i === 3 ? 2 : 1;
//         let invIssued = i === 2 || i === 4 ? 0 : invReq;
//         let invUsed = i === 1 ? 1 : i === 3 ? 2 : i === 0 ? 1 : 0;
//         await prisma.materialReconciliation.create({
//           data: {
//             projectId: project.id,
//             materialId: inv.id,
//             requiredQty: invReq,
//             issuedQty: invIssued,
//             usedQty: invUsed,
//             remainingQty: invIssued - invUsed,
//           },
//         });
//       }

//       if (redCable) {
//         let cableReq = i === 1 ? 120 : i === 3 ? 300 : 60;
//         let cableIssued = i === 2 || i === 4 ? 0 : i === 3 ? 280 : cableReq; // Shortage of 20 for Swamy!
//         let cableUsed = i === 1 ? 115 : i === 3 ? 280 : i === 0 ? 40 : 0;
//         await prisma.materialReconciliation.create({
//           data: {
//             projectId: project.id,
//             materialId: redCable.id,
//             requiredQty: cableReq,
//             issuedQty: cableIssued,
//             usedQty: cableUsed,
//             remainingQty: cableIssued - cableUsed,
//           },
//         });
//       }
//     }
//   }

//   console.log("🎉 Seeding projects and site engineers completed!");
// }

export async function GET(request: Request) {
  try {
    // Site engineers can also view projects to coordinate their work
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    // await ensureSeedData();

    const { searchParams } = new URL(request.url);

    // Extract query parameters
    const search = searchParams.get("search") || "";
    const stage = searchParams.get("stage") || "All";
    const status = searchParams.get("status") || "All";
    const engineer = searchParams.get("engineer") || "All";
    const capacity = searchParams.get("capacity") || "All";
    const city = searchParams.get("city") || "All";
    const datePeriod = searchParams.get("datePeriod") || "This Month";
    const from = searchParams.get("from") || undefined;
    const to = searchParams.get("to") || undefined;

    // KPI range filters
    const projectsPeriod = searchParams.get("projectsPeriod") || "This Month";
    const projectsFrom = searchParams.get("projectsFrom") || undefined;
    const projectsTo = searchParams.get("projectsTo") || undefined;

    // Pagination/sorting
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 8;
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || "desc";

    const hasParams =
      searchParams.has("backend") ||
      searchParams.has("page") ||
      searchParams.has("search") ||
      searchParams.has("status") ||
      searchParams.has("stage") ||
      searchParams.has("engineer") ||
      searchParams.has("capacity") ||
      searchParams.has("city");

    // Fetch site engineers for selectors
    const engineers = await prisma.user.findMany({
      where: {
        role: UserRole.SITE_ENGINEER,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        cityId: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    if (!hasParams) {
      // Fetch projects with complete relational layout without pagination
      const projects = await prisma.project.findMany({
        where: { deletedAt: null },
        include: {
          customer: {
            include: {
              city: true,
              channelPartner: true,
              customerDocuments: {
                include: {
                  document: true,
                },
              },
            },
          },
          assignedEngineer: true,
          siteVisits: true,
          installations: true,
          quotations: {
            include: {
              items: true,
            },
          },
          invoices: {
            include: {
              payments: true,
            },
          },
          materialReconciliations: {
            include: {
              material: {
                include: {
                  category: true,
                  brand: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return NextResponse.json(serialize({ projects, engineers }));
    }

    // 1. Build the dynamic where clause for filtered projects
    const conditions: any[] = [{ deletedAt: null }];

    if (search) {
      conditions.push({
        OR: [
          { projectCode: { contains: search, mode: "insensitive" } },
          { projectName: { contains: search, mode: "insensitive" } },
          { customer: { name: { contains: search, mode: "insensitive" } } },
          { customer: { phone: { contains: search } } },
        ],
      });
    }

    if (status !== "All") {
      if (status === "DELAYED") {
        conditions.push({
          status: { in: [ProjectStatus.ACTIVE, ProjectStatus.ON_HOLD] },
          expectedCompletionDate: { lt: new Date() },
        });
      } else {
        conditions.push({ status: status as ProjectStatus });
      }
    }

    if (stage !== "All") {
      if (stage === "SERVICE_MAINTENANCE") {
        conditions.push({
          OR: [
            { customer: { currentStage: "SERVICE_MAINTENANCE" } },
            { status: "COMPLETED" },
          ],
        });
      } else {
        let dbStages: string[] = [];
        if (stage === "QUOTATION_APPROVED") dbStages = ["QUOTATION_APPROVED"];
        else if (stage === "INVOICE_ISSUED") dbStages = ["INVOICE_GENERATED"];
        else if (
          stage === "PAYMENT_RECEIVED" ||
          stage === "INSTALLATION_SCHEDULED" ||
          stage === "INSTALLATION_STARTED"
        ) {
          dbStages = ["INSTALLATION_IN_PROGRESS"];
        } else if (stage === "INSTALLATION_COMPLETED") {
          dbStages = ["INSTALLATION_COMPLETED"];
        } else if (stage === "MATERIAL_RECONCILIATION" || stage === "NET_METERING") {
          dbStages = ["RECONCILIATION_PENDING"];
        } else {
          dbStages = [stage];
        }

        conditions.push({
          customer: { currentStage: { in: dbStages as any } },
          status: { not: "COMPLETED" },
        });
      }
    }

    if (engineer !== "All") {
      if (engineer === "Unassigned") {
        conditions.push({ assignedEngineerId: null });
      } else {
        conditions.push({ assignedEngineerId: engineer });
      }
    }

    if (capacity !== "All") {
      if (capacity === "Small") {
        conditions.push({ systemKw: { lt: 5 } });
      } else if (capacity === "Medium") {
        conditions.push({ systemKw: { gte: 5, lte: 10 } });
      } else if (capacity === "Large") {
        conditions.push({ systemKw: { gt: 10 } });
      }
    }

    if (city !== "All") {
      conditions.push({
        customer: { cityId: city },
      });
    }

    // Apply date period filter to projects list
    const dateRange = getPeriodRange(datePeriod, from && to ? { from, to } : undefined);
    conditions.push({
      createdAt: {
        gte: dateRange.from,
        lte: dateRange.to,
      },
    });

    const where = { AND: conditions };

    // 2. Fetch total count of matching projects
    const totalCount = await prisma.project.count({ where });

    // 3. Construct sorting logic
    let orderBy: any = {};
    if (sortBy === "createdAt" || sortBy === "systemKw" || sortBy === "projectCode") {
      orderBy[sortBy] = sortOrder;
    } else if (sortBy === "customerName") {
      orderBy = {
        customer: {
          name: sortOrder,
        },
      };
    } else {
      orderBy = {
        createdAt: "desc",
      };
    }

    // 4. Fetch the paginated projects page and all filtered projects
    const skip = (page - 1) * limit;
    const take = limit;

    const projects = await prisma.project.findMany({
      where,
      include: {
        customer: {
          include: {
            city: true,
            channelPartner: true,
            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },
        assignedEngineer: true,
        siteVisits: true,
        installations: true,
        quotations: {
          include: {
            items: true,
          },
        },
        invoices: {
          include: {
            payments: true,
          },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
      orderBy,
      skip,
      take,
    });

    const allProjects = await prisma.project.findMany({
      where,
      include: {
        customer: {
          include: {
            city: true,
            channelPartner: true,
            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },
        assignedEngineer: true,
        siteVisits: true,
        installations: true,
        quotations: {
          include: {
            items: true,
          },
        },
        invoices: {
          include: {
            payments: true,
          },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
      orderBy,
    });

    // 5. Calculate KPIs based on projectsPeriod
    const kpiDateRange = getPeriodRange(
      projectsPeriod,
      projectsFrom && projectsTo ? { from: projectsFrom, to: projectsTo } : undefined,
    );

    const kpiProjects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        OR: [
          {
            createdAt: {
              gte: kpiDateRange.from,
              lte: kpiDateRange.to,
            },
          },
          {
            updatedAt: {
              gte: kpiDateRange.from,
              lte: kpiDateRange.to,
            },
          },
        ],
      },
      include: {
        customer: true,
      },
    });

    const totalProjects = kpiProjects.length;

    const inProgressProjects = kpiProjects.filter(
      (p) =>
        p.status === "ACTIVE" &&
        [
          "QUOTATION_APPROVED",
          "INVOICE_GENERATED",
          "INSTALLATION_IN_PROGRESS",
          "INSTALLATION_COMPLETED",
          "RECONCILIATION_PENDING",
        ].includes(p.customer.currentStage),
    ).length;

    const completedProjects = kpiProjects.filter(
      (p) =>
        p.status === "COMPLETED" || p.customer.currentStage === "SERVICE_MAINTENANCE",
    ).length;

    const delayedProjects = kpiProjects.filter((p: any) => {
      if (p.status !== "ACTIVE" && p.status !== "ON_HOLD") return false;
      if (p.customer.currentStage === "SERVICE_MAINTENANCE") return false;
      if (!p.expectedCompletionDate) return false;
      return new Date(p.expectedCompletionDate).getTime() < Date.now();
    }).length;

    // Fetch active cities to populate city selection dropdown
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(
      serialize({
        projects,
        allProjects,
        kpiProjects,
        totalCount,
        engineers,
        cities,
        kpis: {
          total: totalProjects,
          inProgress: inProgressProjects,
          completed: completedProjects,
          delayed: delayedProjects,
        },
      }),
    );
  } catch (error: any) {
    console.error("❌ Error fetching projects data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch projects data" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const body = await request.json();
    const {
      customerId,
      systemKw,
      projectLocation,
      cityId,
      installationType,
      priority,
      expectedStartDate,
      expectedCompletionDate,
      assignedEngineerId,
      notes,
    } = body;

    // Validate required inputs
    if (!customerId) {
      return NextResponse.json({ error: "Customer is required" }, { status: 400 });
    }
    if (
      systemKw === undefined ||
      systemKw === null ||
      isNaN(Number(systemKw)) ||
      Number(systemKw) <= 0
    ) {
      return NextResponse.json(
        { error: "Valid Installation Capacity (kW) is required" },
        { status: 400 },
      );
    }
    if (!projectLocation || !projectLocation.trim()) {
      return NextResponse.json(
        { error: "Project Location is required" },
        { status: 400 },
      );
    }
    if (!cityId) {
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    }
    if (!expectedStartDate) {
      return NextResponse.json(
        { error: "Expected Start Date is required" },
        { status: 400 },
      );
    }
    if (!expectedCompletionDate) {
      return NextResponse.json(
        { error: "Expected Completion Date is required" },
        { status: 400 },
      );
    }

    // Verify customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 400 });
    }

    // Duplication Check: Check if customer already has an active project
    const activeProject = await prisma.project.findFirst({
      where: {
        customerId,
        status: "ACTIVE",
        deletedAt: null,
      },
    });
    if (activeProject) {
      return NextResponse.json(
        { error: "This customer already has an active project." },
        { status: 400 },
      );
    }

    // Auto-generate project code: PROJ-XXXX (e.g. PROJ-0001)
    const projects = await prisma.project.findMany({
      select: { projectCode: true },
    });
    let nextNum = projects.length + 1;
    let projectCode = `PROJ-${String(nextNum).padStart(4, "0")}`;
    const existingCodes = new Set(projects.map((p) => p.projectCode));
    while (existingCodes.has(projectCode)) {
      nextNum++;
      projectCode = `PROJ-${String(nextNum).padStart(4, "0")}`;
    }

    // Auto-generate project name
    const projectName = `${customer.name} ${systemKw}kW ${installationType || ""}`.trim();

    // Create project and perform updates inside a transaction
    const newProject = await prisma.$transaction(async (tx) => {
      // 1. Create the project record
      const proj = await tx.project.create({
        data: {
          projectCode,
          projectName,
          systemKw: Number(systemKw),
          status: "ACTIVE",
          customerId,
          assignedEngineerId: assignedEngineerId || null,
          expectedStartDate: new Date(expectedStartDate),
          expectedCompletionDate: new Date(expectedCompletionDate),
          priority: priority || "NORMAL",
          installationType: installationType || null,
          notes: notes || null,
        },
      });

      // 2. Update Customer stage, address and cityId
      await tx.customer.update({
        where: { id: customerId },
        data: {
          currentStage: PipelineStage.LEAD_REGISTRATION, // maps to "Initiated"
          address: projectLocation.trim(),
          cityId: cityId,
        },
      });

      // 3. Log pipeline changes in history
      if (customer.currentStage !== PipelineStage.LEAD_REGISTRATION) {
        await tx.pipelineHistory.create({
          data: {
            customerId: customerId,
            fromStage: customer.currentStage,
            toStage: PipelineStage.LEAD_REGISTRATION,
            changedById: user.id,
            note: `Project created. Stage automatically reset to Initiated.`,
          },
        });
      }

      // 4. Create ProjectStatusHistory entry
      await tx.projectStatusHistory.create({
        data: {
          projectId: proj.id,
          oldStatus: null,
          newStatus: "ACTIVE",
          changedById: user.id,
        },
      });

      // 5. Create ActivityLog entry
      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Project",
          entityId: proj.id,
          action: "CREATE",
          newData: {
            projectCode,
            projectName,
            systemKw,
            status: "ACTIVE",
            customerId,
            assignedEngineerId,
          },
        },
      });

      return proj;
    });

    // Query full project with relational data to return
    const fullProject = await prisma.project.findUnique({
      where: { id: newProject.id },
      include: {
        customer: {
          include: {
            city: true,
            channelPartner: true,
            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },
        assignedEngineer: true,
        siteVisits: true,
        installations: true,
        quotations: {
          include: {
            items: true,
          },
        },
        invoices: {
          include: {
            payments: true,
          },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(serialize(fullProject));
  } catch (error: any) {
    console.error("❌ Error creating project:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create project" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const body = await request.json();
    const { projectId, assignedEngineerId, status, currentStage } = body;

    if (!projectId) {
      return NextResponse.json({ error: "Project ID is required" }, { status: 400 });
    }

    // Load project to confirm existence
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { customer: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Prepare update parameters
    const updateData: any = {};
    if (status !== undefined) {
      updateData.status = status as ProjectStatus;
    }
    if (assignedEngineerId !== undefined) {
      updateData.assignedEngineerId = assignedEngineerId || null;
    }

    const updatedProject = await prisma.$transaction(async (tx) => {
      // 1. Update Project Status / Engineer
      const proj = await tx.project.update({
        where: { id: projectId },
        data: updateData,
        include: {
          assignedEngineer: true,
          customer: true,
        },
      });

      // 2. Synchronize Customer pipeline stage if provided
      if (currentStage) {
        // Map UI stage to database PipelineStage enum value
        let dbStage = currentStage;
        if (currentStage === "INVOICE_ISSUED") dbStage = "INVOICE_GENERATED";
        else if (currentStage === "INSTALLATION_STARTED")
          dbStage = "INSTALLATION_IN_PROGRESS";
        else if (currentStage === "PAYMENT_RECEIVED")
          dbStage = "INSTALLATION_IN_PROGRESS";
        else if (currentStage === "INSTALLATION_SCHEDULED")
          dbStage = "INSTALLATION_IN_PROGRESS";
        else if (currentStage === "MATERIAL_RECONCILIATION")
          dbStage = "RECONCILIATION_PENDING";
        else if (currentStage === "NET_METERING") dbStage = "RECONCILIATION_PENDING";

        await tx.customer.update({
          where: { id: project.customerId },
          data: { currentStage: dbStage as PipelineStage },
        });

        // 3. Log pipeline changes in history
        await tx.pipelineHistory.create({
          data: {
            customerId: project.customerId,
            fromStage: project.customer.currentStage,
            toStage: dbStage as PipelineStage,
            changedById: user.id,
          },
        });
      }

      // 4. Log status change in project status history if status changed
      if (status && status !== project.status) {
        await tx.projectStatusHistory.create({
          data: {
            projectId: project.id,
            oldStatus: project.status,
            newStatus: status as ProjectStatus,
            changedById: user.id,
          },
        });
      }

      // Log in general activity logs
      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Project",
          entityId: projectId,
          action: "UPDATE",
          newData: {
            status: status || project.status,
            assignedEngineerId: assignedEngineerId || project.assignedEngineerId,
            currentStage: currentStage || project.customer.currentStage,
          },
        },
      });

      return proj;
    });

    // Re-query the updated project with all relations to send back to client
    const fullProject = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        customer: {
          include: {
            city: true,
            channelPartner: true,
            customerDocuments: {
              include: {
                document: true,
              },
            },
          },
        },
        assignedEngineer: true,
        siteVisits: true,
        installations: true,
        quotations: {
          include: {
            items: true,
          },
        },
        invoices: {
          include: {
            payments: true,
          },
        },
        materialReconciliations: {
          include: {
            material: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(serialize(fullProject));
  } catch (error: any) {
    console.error("❌ Error updating project parameters:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update project" },
      { status: 500 },
    );
  }
}
