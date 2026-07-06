/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "@/db/prisma";
import { PipelineStage } from "@prisma/client";

interface GetCustomersParams {
  search?: string;
  status?: string; // "All" | "Complete" | "Pending" | "Not Started"
  city?: string; // "All" | City ID / Name
}

const DOCUMENT_VISIBLE_STAGES: PipelineStage[] = [
  PipelineStage.INVOICE_GENERATED,
  PipelineStage.PAYMENT_RECEIVED,
  PipelineStage.INSTALLATION_IN_PROGRESS,
  PipelineStage.INSTALLATION_COMPLETED,
];

export async function getCustomers(params: GetCustomersParams = {}) {
  const { search, status, city } = params;

  // --- 1. COMPUTE GLOBAL UNFILTERED KPIS ---
  const allCustomers = await prisma.customer.findMany({
    where: {
      currentStage: {
        in: DOCUMENT_VISIBLE_STAGES,
      },
    },
    select: {
      id: true,
      customerDocuments: {
        select: {
          id: true,
          documentValue: true,
        },
      },
    },
  });

  const totalInDocs = allCustomers.length;
  let completeCount = 0;
  let pendingCount = 0;
  let notStartedCount = 0;
  let totalAssignedDocs = 0;

  allCustomers.forEach((cust) => {
    const docs = cust.customerDocuments || [];
    const total = docs.length;
    totalAssignedDocs += total;

    if (total === 0) {
      notStartedCount++;
    } else {
      const completed = docs.filter(
        (d) => d.documentValue && d.documentValue.trim() !== "",
      ).length;

      if (completed === total) {
        completeCount++;
      } else {
        pendingCount++;
      }
    }
  });

  const kpis = {
    totalInDocs,
    completeCount,
    pendingCount,
    notStartedCount,
    totalAssignedDocs,
  };

  // --- 2. QUERY FILTERED CUSTOMERS FOR TABLE ---
  const whereClause: any = {
    currentStage: {
      in: DOCUMENT_VISIBLE_STAGES,
    },
  };

  // Filter by City (ID or Name)
  if (city && city !== "All") {
    whereClause.OR = [{ cityId: city }, { city: { name: city } }];
  }

  // Filter by Search Query (Customer Name, Phone, or Project Code)
  if (search && search.trim() !== "") {
    const term = search.trim();

    whereClause.AND = [
      ...(whereClause.AND || []),
      {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { phone: { contains: term, mode: "insensitive" } },
          {
            projects: {
              some: {
                projectCode: { contains: term, mode: "insensitive" },
              },
            },
          },
        ],
      },
    ];
  }

  const dbCustomers = await prisma.customer.findMany({
    where: whereClause,
    include: {
      city: true,
      projects: {
        select: {
          id: true,
          projectCode: true,
        },
      },
      customerDocuments: {
        include: {
          document: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const mappedCustomers = dbCustomers.map((cust) => {
    const docs = cust.customerDocuments || [];
    const requiredDocuments = docs.length;

    const completedDocuments = docs.filter(
      (d) => d.documentValue && d.documentValue.trim() !== "",
    ).length;

    const completionPercentage =
      requiredDocuments > 0
        ? Math.round((completedDocuments / requiredDocuments) * 100)
        : 0;

    let docStatus: "Complete" | "Pending" | "Not Started" = "Not Started";

    if (requiredDocuments > 0) {
      docStatus = completedDocuments === requiredDocuments ? "Complete" : "Pending";
    }

    let lastUpdated = cust.updatedAt.toISOString();

    if (docs.length > 0) {
      const timestamps = docs.map((d) => new Date(d.updatedAt).getTime());
      const maxTimestamp = Math.max(...timestamps);
      lastUpdated = new Date(maxTimestamp).toISOString();
    }

    const mainProject = cust.projects?.[0] || null;

    return {
      id: cust.id,
      name: cust.name,
      phone: cust.phone,
      city: cust.city
        ? { id: cust.city.id, name: cust.city.name }
        : { id: "", name: cust.cityId },
      project: mainProject
        ? { id: mainProject.id, projectCode: mainProject.projectCode }
        : null,
      requiredDocuments,
      completedDocuments,
      completionPercentage,
      status: docStatus,
      lastUpdated,
    };
  });

  let finalCustomers = mappedCustomers;

  if (status && status !== "All") {
    finalCustomers = mappedCustomers.filter((c) => c.status === status);
  }

  return {
    customers: finalCustomers,
    kpis,
  };
}
