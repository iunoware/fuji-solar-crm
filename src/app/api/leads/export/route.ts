// src\app\api\leads\export\route.ts

/* eslint-disable @typescript-eslint/no-unused-vars */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { LeadSource, PipelineStage, Prisma, UserRole } from "@prisma/client";
import { requireRole } from "@/lib/auth-guard";
import { generateExcelResponse, formatDateForExport } from "@/lib/excel-export";

const SOURCE_LABELS: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  REFERRAL: "Referral",
  CHANNEL_PARTNER: "Channel Partner",
  INDIAMART: "IndiaMART",
  JUSTDIAL: "Justdial",
  WALK_IN: "Walk-In",
  IN_OFFICE: "In-Office",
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

function getLeadStatusLabel(stage: string, lostAt: Date | null): string {
  if (lostAt || stage === "LOST") return "Lost";
  switch (stage) {
    case "LEAD_REGISTRATION":
      return "New";
    case "QUALIFIED":
      return "Contacted";
    case "SITE_VISIT_SCHEDULED":
    case "SITE_VISIT_COMPLETED":
      return "Site Visit";
    case "QUOTATION_DRAFTED":
      return "Quoted";
    case "QUOTATION_APPROVED":
      return "Won";
    default:
      return "Won";
  }
}

export async function GET(request: NextRequest) {
  try {
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ASSESSOR",
      "SITE_ENGINEER",
    );

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const statusTab = searchParams.get("status") || "all";
    const partner = searchParams.get("partner") || "all";
    const source = searchParams.get("source") || "all";
    const city = searchParams.get("city") || "all";

    const whereClause: Prisma.CustomerWhereInput = {
      deletedAt: null,
    };

    // 1. Search Query
    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      whereClause.OR = [
        { name: { contains: trimmedSearch, mode: "insensitive" } },
        { phone: { contains: trimmedSearch, mode: "insensitive" } },
        { email: { contains: trimmedSearch, mode: "insensitive" } },
        { address: { contains: trimmedSearch, mode: "insensitive" } },
        { city: { name: { contains: trimmedSearch, mode: "insensitive" } } },
        { ebNumber: { contains: trimmedSearch, mode: "insensitive" } },
        { companyName: { contains: trimmedSearch, mode: "insensitive" } },
      ];
    }

    // 2. City Filter
    if (city && city !== "all") {
      whereClause.cityId = city;
    }

    // 3. Partner Filter
    if (partner && partner !== "all") {
      if (partner === "unassigned") {
        whereClause.channelPartnerId = null;
      } else {
        whereClause.channelPartnerId = partner;
      }
    }

    // 4. Source Filter
    if (
      source &&
      source !== "all" &&
      Object.values(LeadSource).includes(source as LeadSource)
    ) {
      whereClause.source = source as LeadSource;
    }

    // Lead stage filter / Status Tab logic matching Leads page
    const leadStages: PipelineStage[] = [
      PipelineStage.LEAD_REGISTRATION,
      PipelineStage.QUALIFIED,
      PipelineStage.SITE_VISIT_SCHEDULED,
      PipelineStage.SITE_VISIT_COMPLETED,
      PipelineStage.QUOTATION_DRAFTED,
    ];

    if (statusTab !== "all") {
      if (statusTab === "new") {
        whereClause.currentStage = PipelineStage.LEAD_REGISTRATION;
      } else if (statusTab === "contacted") {
        whereClause.currentStage = PipelineStage.QUALIFIED;
      } else if (statusTab === "sitevisit") {
        whereClause.currentStage = {
          in: [PipelineStage.SITE_VISIT_SCHEDULED, PipelineStage.SITE_VISIT_COMPLETED],
        };
      } else if (statusTab === "quoted") {
        whereClause.currentStage = PipelineStage.QUOTATION_DRAFTED;
      } else if (statusTab === "won") {
        whereClause.currentStage = PipelineStage.QUOTATION_APPROVED;
      } else if (statusTab === "lost") {
        whereClause.currentStage = PipelineStage.LOST;
      }
    } else {
      // By default on Leads page: show lead stages or LOST
      whereClause.OR = [
        ...(whereClause.OR ? [{ OR: whereClause.OR }] : []),
        {
          currentStage: {
            in: [...leadStages, PipelineStage.LOST],
          },
        },
      ];
    }

    const customers = await prisma.customer.findMany({
      where: whereClause,
      include: {
        city: true,
        assignedUser: true,
        channelPartner: true,
        scheme: true,
        siteAssessments: {
          select: {
            recommendedSystemCapacity: true,
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        projects: {
          select: { systemKw: true },
        },
        remarks: {
          include: {
            createdBy: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const columns = [
      { header: "Lead / Customer ID", key: "id", width: 36 },
      { header: "Customer Name", key: "name", width: 24 },
      { header: "Mobile Number", key: "phone", width: 16 },
      // { header: "Contact Person / Designation", key: "contactPerson", width: 24 },
      { header: "Email", key: "email", width: 26 },
      { header: "City", key: "city", width: 18 },
      { header: "Address", key: "address", width: 30 },
      { header: "Billing Address", key: "billingAddress", width: 30 },
      { header: "Lead Source", key: "source", width: 18 },
      { header: "Brought By Agent", key: "broughtByAgent", width: 20 },
      { header: "Pipeline Stage", key: "stage", width: 24 },
      { header: "Lead Status", key: "status", width: 16 },
      { header: "Customer Type", key: "customerType", width: 16 },
      { header: "Company Name", key: "companyName", width: 24 },
      { header: "GST Number", key: "gstNumber", width: 18 },
      { header: "EB Number", key: "ebNumber", width: 18 },
      { header: "Assigned Employee", key: "assignedUser", width: 22 },
      { header: "Channel Partner", key: "channelPartner", width: 22 },
      { header: "Scheme", key: "scheme", width: 20 },
      { header: "System / Capacity Info", key: "capacityInfo", width: 24 },
      { header: "Latest Notes / Remarks", key: "notes", width: 40 },
      { header: "Created Date", key: "createdAt", width: 16 },
      { header: "Updated Date", key: "updatedAt", width: 16 },
    ];

    const rows = customers.map((c) => {
      // System capacity from site assessment or project systemKw
      const assessmentCapacity = c.siteAssessments[0]?.recommendedSystemCapacity;
      const projectCapacity = c.projects?.length
        ? `${c.projects.reduce((acc, p) => acc + Number(p.systemKw || 0), 0)} kW`
        : null;
      const capacityInfo = assessmentCapacity || projectCapacity || "—";

      // Contact person info
      const contactPerson = c.contactPersonName || "—";

      // Latest notes formatted
      const notes = c.remarks?.length
        ? c.remarks
            .map(
              (r) =>
                `[${formatDateForExport(r.createdAt)} ${r.createdBy.name}]: ${r.remark}`,
            )
            .join(" | ")
        : "—";

      return {
        id: c.id,
        name: c.name || "—",
        phone: c.phone || "—",
        contactPerson,
        email: c.email || "—",
        city: c.city?.name || "—",
        address: c.address || "—",
        billingAddress: c.billingAddress || "—",
        source: SOURCE_LABELS[c.source] || c.source || "—",
        broughtByAgent: c.broughtByAgentName || "—",
        stage: STAGE_LABELS[c.currentStage] || c.currentStage || "—",
        status: getLeadStatusLabel(c.currentStage, c.lostAt),
        customerType: c.customerType || "RESIDENTIAL",
        companyName: c.companyName || "—",
        gstNumber: c.gstNumber || "—",
        ebNumber: c.ebNumber || "—",
        assignedUser: c.assignedUser?.name || "—",
        channelPartner: c.channelPartner?.name || "—",
        scheme: c.scheme?.name || "—",
        capacityInfo,
        notes,
        createdAt: formatDateForExport(c.createdAt),
        updatedAt: formatDateForExport(c.updatedAt),
      };
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `FUJI-SOLAR-Leads-${todayStr}.xlsx`;

    return generateExcelResponse("Leads", columns, rows, filename);
  } catch (error: unknown) {
    console.error("Error exporting leads:", error);
    const message = error instanceof Error ? error.message : "Failed to export lead data";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      { error: message || "Failed to export lead data" },
      { status },
    );
  }
}
