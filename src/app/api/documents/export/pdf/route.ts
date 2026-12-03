/* eslint-disable @typescript-eslint/no-explicit-any */
// src\app\api\documents\export\pdf\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  generateSiteAssessmentPdfBuffer,
  generateCompletionReportPdfBuffer,
  generateStockOutPdfBuffer,
} from "@/lib/pdf/customer-documents-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireRole(
      "SUPER_ADMIN",
      "MANAGER",
      "CITY_ADMIN",
      "SITE_ENGINEER",
      "SITE_ASSESSOR",
    );

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json(
        { error: "Both 'type' and 'id' query parameters are required." },
        { status: 400 },
      );
    }

    if (type === "site-assessment") {
      const assessment = await prisma.siteAssessment.findUnique({
        where: { id },
        include: {
          customer: { include: { city: true } },
          project: true,
          assessedBy: { select: { id: true, name: true, role: true } },
        },
      });

      if (!assessment) {
        return NextResponse.json(
          { error: "Site Assessment Report not found." },
          { status: 404 },
        );
      }

      const pdfBuffer = await generateSiteAssessmentPdfBuffer(assessment);
      const safeProjectCode = assessment.project?.projectCode || "SURVEY";
      const fileName = `Site_Assessment_${safeProjectCode}.pdf`;

      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    if (type === "completion-report") {
      const report = await prisma.projectCompletionReport.findUnique({
        where: { id },
        include: {
          customer: { include: { city: true } },
          project: true,
          submittedBy: { select: { id: true, name: true, role: true } },
          siteEngineer: { select: { id: true, name: true, role: true } },
        },
      });

      if (!report) {
        return NextResponse.json(
          { error: "Project Completion Report not found." },
          { status: 404 },
        );
      }

      const pdfBuffer = await generateCompletionReportPdfBuffer(report);
      const safeProjectCode = report.project?.projectCode || "COMMISSIONING";
      const fileName = `Completion_Report_${safeProjectCode}.pdf`;

      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    if (type === "stock-out") {
      const issue = await prisma.materialIssue.findUnique({
        where: { id },
        include: {
          project: {
            include: {
              customer: { include: { city: true } },
            },
          },
          issuedBy: { select: { id: true, name: true, role: true } },
          items: {
            include: {
              inventory: {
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
          },
        },
      });

      if (!issue) {
        return NextResponse.json(
          { error: "Stock Out Slip / Delivery Challan not found." },
          { status: 404 },
        );
      }

      const pdfBuffer = await generateStockOutPdfBuffer(issue);
      const safeIssueNumber = issue.issueNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
      const fileName = `Delivery_Challan_${safeIssueNumber}.pdf`;

      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    return NextResponse.json(
      {
        error: `Unsupported document type '${type}'. Supported types: site-assessment, completion-report, stock-out.`,
      },
      { status: 400 },
    );
  } catch (error: any) {
    console.error("Error generating document PDF:", error);
    const isAuth = error?.message === "UNAUTHORIZED";
    const isForbidden = error?.message === "FORBIDDEN";
    return NextResponse.json(
      { error: error?.message || "Failed to generate document PDF." },
      { status: isAuth ? 401 : isForbidden ? 403 : 500 },
    );
  }
}
