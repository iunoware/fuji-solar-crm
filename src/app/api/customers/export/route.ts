import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/db/prisma";
import { LeadSource, PipelineStage, Prisma, UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";

const SOURCE_LABELS: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
  INDIAMART: "IndiaMART",
  JUSTDIAL: "Justdial",
  WALK_IN: "Walk-In",
  OTHER: "Other",
};

const STAGE_LABELS: Record<string, string> = {
  LEAD_REGISTRATION: "Lead Registration",
  QUALIFIED: "Qualified",
  SITE_VISIT_SCHEDULED: "Site Visit Scheduled",
  SITE_VISIT_COMPLETED: "Site Visit Completed",
  QUOTATION_DRAFTED: "Quotation Drafted",
  QUOTATION_APPROVED: "Quotation Approved",
  INVOICE_GENERATED: "Invoice Generated",
  PAYMENT_RECEIVED: "Payment Received",
  INSTALLATION_IN_PROGRESS: "Installation In Progress",
  INSTALLATION_COMPLETED: "Installation Completed",
  RECONCILIATION_PENDING: "Reconciliation Pending",
  SERVICE_MAINTENANCE: "Service & Maintenance",
  LOST: "Lost",
};

function formatDate(dateInput: Date | string): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

export async function GET(request: NextRequest) {
  try {
    const currentUser = await requireRole("SUPER_ADMIN", "MANAGER", "CITY_ADMIN");

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "all";
    const stage = searchParams.get("stage") || "all";
    const source = searchParams.get("source") || "all";
    const cityAdmin = searchParams.get("cityAdmin") || "all";
    const siteAssessor = searchParams.get("siteAssessor") || "all";
    const siteEngineer = searchParams.get("siteEngineer") || "all";
    const channelPartner = searchParams.get("channelPartner") || "all";
    const scheme = searchParams.get("scheme") || "all";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";

    const whereClause: Prisma.CustomerWhereInput = {
      deletedAt: null,
      ...(currentUser.role === "CITY_ADMIN" && {
        cityId: currentUser.cityId ?? undefined,
      }),
    };

    // 1. Search Query
    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      whereClause.OR = [
        { name: { contains: trimmedSearch, mode: "insensitive" } },
        { phone: { contains: trimmedSearch, mode: "insensitive" } },
        { email: { contains: trimmedSearch, mode: "insensitive" } },
        { address: { contains: trimmedSearch, mode: "insensitive" } },
        { state: { contains: trimmedSearch, mode: "insensitive" } },
        { pincode: { contains: trimmedSearch, mode: "insensitive" } },
        { city: { name: { contains: trimmedSearch, mode: "insensitive" } } },
      ];
    }

    // 2. City Filter
    if (city && city !== "all") {
      whereClause.cityId = city;
    }

    // 3. Stage Filter
    if (stage && stage !== "all" && Object.values(PipelineStage).includes(stage as PipelineStage)) {
      whereClause.currentStage = stage as PipelineStage;
    }

    // 4. Source Filter
    if (source && source !== "all" && Object.values(LeadSource).includes(source as LeadSource)) {
      whereClause.source = source as LeadSource;
    }

    // 5. City Admin Filter
    if (cityAdmin && cityAdmin !== "all") {
      if (cityAdmin === "unassigned") {
        whereClause.assignedUser = { isNot: { role: UserRole.CITY_ADMIN } };
      } else {
        whereClause.assignedUserId = cityAdmin;
      }
    }

    // 6. Site Assessor Filter
    if (siteAssessor && siteAssessor !== "all") {
      if (siteAssessor === "unassigned") {
        whereClause.siteAssessorId = null;
      } else {
        whereClause.siteAssessorId = siteAssessor;
      }
    }

    // 7. Site Engineer Filter
    if (siteEngineer && siteEngineer !== "all") {
      if (siteEngineer === "unassigned") {
        whereClause.projects = { none: { deletedAt: null, assignedEngineerId: { not: null } } };
      } else {
        whereClause.projects = { some: { deletedAt: null, assignedEngineerId: siteEngineer } };
      }
    }

    // 8. Channel Partner Filter
    if (channelPartner && channelPartner !== "all") {
      if (channelPartner === "unassigned") {
        whereClause.channelPartnerId = null;
      } else {
        whereClause.channelPartnerId = channelPartner;
      }
    }

    // 9. Scheme Filter
    if (scheme && scheme !== "all") {
      if (scheme === "unassigned") {
        whereClause.schemeId = null;
      } else {
        whereClause.schemeId = scheme;
      }
    }

    // 10. Date Range Filter
    if (dateFrom || dateTo) {
      const createdAtFilter: Prisma.DateTimeFilter = {};
      if (dateFrom) {
        createdAtFilter.gte = new Date(`${dateFrom}T00:00:00.000Z`);
      }
      if (dateTo) {
        createdAtFilter.lte = new Date(`${dateTo}T23:59:59.999Z`);
      }
      whereClause.createdAt = createdAtFilter;
    }

    // Query ALL matching customer records without pagination limits
    const customers = await prisma.customer.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        customerType: true,
        ebNumber: true,
        companyName: true,
        gstNumber: true,
        source: true,
        currentStage: true,
        createdAt: true,
        city: {
          select: {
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
            assignedEngineer: {
              select: {
                id: true,
                name: true,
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

    if (customers.length === 0) {
      return NextResponse.json(
        { message: "No customers found for the selected filters." },
        { status: 404 }
      );
    }

    // Generate Excel File using ExcelJS
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Fuji Solar CRM";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Customers");

    worksheet.columns = [
      { header: "Customer Name", key: "name", width: 22 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "Email", key: "email", width: 26 },
      { header: "Customer Type", key: "customerType", width: 16 },
      { header: "EB Number", key: "ebNumber", width: 18 },
      { header: "Company Name", key: "companyName", width: 24 },
      { header: "GST Number", key: "gstNumber", width: 18 },
      { header: "City", key: "city", width: 18 },
      { header: "Lead Source", key: "source", width: 18 },
      { header: "Pipeline Stage", key: "stage", width: 24 },
      { header: "City Admin", key: "cityAdmin", width: 20 },
      { header: "Site Assessor", key: "siteAssessor", width: 20 },
      { header: "Site Engineer", key: "siteEngineer", width: 20 },
      { header: "Channel Partner", key: "channelPartner", width: 20 },
      { header: "Scheme", key: "scheme", width: 18 },
      { header: "Created Date", key: "createdAt", width: 16 },
    ];

    // Style header row
    const headerRow = worksheet.getRow(1);
    headerRow.height = 26;
    headerRow.eachCell((cell) => {
      cell.font = {
        name: "Segoe UI",
        size: 10,
        bold: true,
        color: { argb: "FFFFFF" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "1D6FA4" },
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: "left",
        indent: 1,
      };
    });

    // Populate data rows
    customers.forEach((customer) => {
      const cityAdminName =
        customer.assignedUser?.role === UserRole.CITY_ADMIN
          ? customer.assignedUser.name
          : "-";

      const siteAssessorName = customer.siteAssessor?.name || "-";

      const siteEngineerName =
        customer.projects.find((p) => p.assignedEngineer)?.assignedEngineer?.name || "-";

      const channelPartnerName = customer.channelPartner?.name || "-";
      const schemeName = customer.scheme?.name || "-";

      const row = worksheet.addRow({
        name: customer.name || "-",
        phone: customer.phone || "-",
        email: customer.email || "-",
        customerType: customer.customerType || "RESIDENTIAL",
        ebNumber: customer.ebNumber || "-",
        companyName: customer.companyName || "-",
        gstNumber: customer.gstNumber || "-",
        city: customer.city?.name || "-",
        source: SOURCE_LABELS[customer.source] || customer.source || "-",
        stage: STAGE_LABELS[customer.currentStage] || customer.currentStage || "-",
        cityAdmin: cityAdminName,
        siteAssessor: siteAssessorName,
        siteEngineer: siteEngineerName,
        channelPartner: channelPartnerName,
        scheme: schemeName,
        createdAt: formatDate(customer.createdAt),
      });

      row.height = 20;
      row.eachCell((cell) => {
        cell.font = {
          name: "Segoe UI",
          size: 10,
        };
        cell.alignment = {
          vertical: "middle",
          horizontal: "left",
          indent: 1,
        };
      });
    });

    // Adjust column widths dynamically for best readability
    worksheet.columns.forEach((col) => {
      let maxLen = 0;
      col.eachCell?.({ includeEmpty: true }, (cell) => {
        const str = String(cell.value || "");
        if (str.length > maxLen) maxLen = str.length;
      });
      col.width = Math.max(maxLen + 4, 15);
    });

    const buffer = await workbook.xlsx.writeBuffer();

    // Determine clean, meaningful filename
    const todayStr = new Date().toISOString().slice(0, 10);
    const isOnlyCityFiltered =
      city !== "all" &&
      !search &&
      stage === "all" &&
      source === "all" &&
      cityAdmin === "all" &&
      siteAssessor === "all" &&
      siteEngineer === "all" &&
      channelPartner === "all" &&
      scheme === "all" &&
      !dateFrom &&
      !dateTo;

    const hasAnyFilter =
      Boolean(search) ||
      city !== "all" ||
      stage !== "all" ||
      source !== "all" ||
      cityAdmin !== "all" ||
      siteAssessor !== "all" ||
      siteEngineer !== "all" ||
      channelPartner !== "all" ||
      scheme !== "all" ||
      Boolean(dateFrom) ||
      Boolean(dateTo);

    let filename = `Fuji_Solar_All_Customers_${todayStr}.xlsx`;
    if (isOnlyCityFiltered && customers[0]?.city?.name) {
      const sanitizedCity = customers[0].city.name.replace(/[^a-zA-Z0-9]/g, "_");
      filename = `Fuji_Solar_Customers_${sanitizedCity}_${todayStr}.xlsx`;
    } else if (hasAnyFilter) {
      filename = `Fuji_Solar_Customers_Filtered_${todayStr}.xlsx`;
    }

    return new NextResponse(buffer as ArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("Error exporting customers:", error);
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
        ? 403
        : 500;

    return NextResponse.json(
      { error: error.message || "Failed to export customer data" },
      { status }
    );
  }
}
