import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { QuotationStatus, PipelineStage } from "@prisma/client";

function dbStatusToFeStatus(status: QuotationStatus): string {
  switch (status) {
    case "DRAFT": return "Draft";
    case "PENDING_APPROVAL": return "Pending Approval";
    case "CHANGES_REQUESTED": return "Changes Requested";
    case "APPROVED": return "Approved";
    case "SENT": return "Sent";
    case "CANCELLED": return "Cancelled";
    default: return "Draft";
  }
}

function feStatusToDbStatus(status: string): QuotationStatus {
  switch (status) {
    case "Draft": return "DRAFT";
    case "Pending Approval": return "PENDING_APPROVAL";
    case "Changes Requested": return "CHANGES_REQUESTED";
    case "Approved": return "APPROVED";
    case "Sent": return "SENT";
    case "Cancelled": return "CANCELLED";
    default: return "DRAFT";
  }
}

function dbRoleToFeRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN": return "Super Admin";
    case "CITY_ADMIN": return "City Admin";
    case "SITE_ENGINEER": return "Site Engineer";
    case "SITE_ASSESSOR": return "Site Assessor";
    default: return "User";
  }
}

function mapDbQuotationToFe(q: any) {
  return {
    id: q.id,
    quotationNumber: q.quotationNumber,
    customerName: q.customerName,
    mobileNumber: q.mobileNumber,
    address: q.address || "",
    city: q.city,
    ebNumber: q.ebNumber || "",
    gstNumber: q.gstNumber || "",
    quotationDate: q.issuedAt ? q.issuedAt.toISOString().split("T")[0] : q.createdAt.toISOString().split("T")[0],
    projectType: q.projectType,
    subsidyScheme: q.subsidyScheme || "",
    systemSizeKw: Number(q.systemKw),
    panelBrand: q.panelBrand || "",
    panelWattage: q.panelWattage || 0,
    panelQuantity: q.panelQuantity || 0,
    inverterBrand: q.inverterBrand || "",
    inverterModel: q.inverterModel || "",
    structureType: q.structureType || "",
    batteryIncluded: q.batteryIncluded,
    ratePerKw: Number(q.ratePerKw || 0),
    discount: Number(q.discount),
    gst: Number(q.gst),
    totalAmount: Number(q.finalAmount),
    paymentTerms: q.paymentTerms || "",
    validity: q.validityDays ? `${q.validityDays} Days` : "",
    annualGeneration: Number(q.annualGeneration || 0),
    monthlySavings: Number(q.monthlySavings || 0),
    paybackPeriod: Number(q.paybackPeriod || 0),
    plantLife: q.plantLifeYears || 0,
    notes: q.notes || "",
    internalRemarks: q.internalRemarks || "",
    template: q.templateId ? "Uploaded Template" : "Standard Template",
    createdBy: q.createdBy?.name || "System",
    createdRole: q.createdBy ? dbRoleToFeRole(q.createdBy.role) : "System",
    createdDate: q.createdAt.toISOString().split("T")[0],
    status: dbStatusToFeStatus(q.status),
    approvedBy: q.approvedBy?.name || "",
    approvedDate: q.approvedAt ? q.approvedAt.toISOString().split("T")[0] : "",
    approvalNotes: q.approvalNotes || "",
    projectId: q.project?.id || "",
    projectName: q.project?.projectName || "",
    projectCode: q.project?.projectCode || "",
    comments: q.comments ? q.comments.map((c: any) => ({
      id: c.id,
      userName: c.user?.name || "System",
      role: dbRoleToFeRole(c.user?.role || "USER"),
      time: c.createdAt.toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      comment: c.content,
    })) : [],
    history: q.approvalHistory ? q.approvalHistory.map((h: any) => ({
      id: h.id,
      action: h.action,
      user: h.performedBy?.name || "System",
      role: dbRoleToFeRole(h.performedBy?.role || "USER"),
      date: h.createdAt.toISOString().split("T")[0],
      time: h.createdAt.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      remarks: h.remarks || "",
    })) : [],
  };
}

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    const q = await prisma.quotation.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        createdBy: { select: { name: true, role: true } },
        approvedBy: { select: { name: true } },
        approvalHistory: {
          include: { performedBy: { select: { name: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
        comments: {
          include: { user: { select: { name: true, role: true } } },
          orderBy: { createdAt: "asc" },
        },
        project: {
          include: {
            customer: true,
          },
        },
      },
    });

    if (!q) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    return NextResponse.json(mapDbQuotationToFe(q));
  } catch (error: any) {
    console.error("❌ Error fetching quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch quotation" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const { id } = await props.params;
    const body = await request.json();

    const existing = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: {
        createdBy: { select: { role: true } }
      }
    });

    if (!existing) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    const {
      customerId,
      customerName,
      mobileNumber,
      systemSizeKw,
      ratePerKw,
      discount,
      gst,
      projectType,
    } = body;

    // Detect details edit
    const hasFieldEdits = Object.keys(body).some(
      (key) => key !== "status" && key !== "approvalNotes" && key !== "reason"
    );

    // Lockout logic: Prevent editing approved quotations unless user is SUPER_ADMIN
    if (hasFieldEdits) {
      if (existing.status === "APPROVED") {
        if (user.role !== "SUPER_ADMIN") {
          return NextResponse.json(
            { error: "Approved quotations are locked and cannot be edited." },
            { status: 403 }
          );
        }
        if (existing.pdfGeneratedAt) {
          return NextResponse.json(
            { error: "This quotation is already locked after download and cannot be edited." },
            { status: 403 }
          );
        }
      }
      if (existing.status === "PENDING_APPROVAL" && user.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { error: "Quotations pending approval are read-only." },
          { status: 403 }
        );
      }
    }

    // 1. Validation
    if (customerId !== undefined && (!customerId || !customerId.trim())) {
      return NextResponse.json({ error: "Customer is required" }, { status: 400 });
    }
    if (customerName !== undefined && (!customerName || !customerName.trim())) {
      return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
    }
    if (mobileNumber !== undefined && (!mobileNumber || !mobileNumber.trim())) {
      return NextResponse.json({ error: "Mobile number is required" }, { status: 400 });
    }
    if (body.city !== undefined && (!body.city || !body.city.trim())) {
      return NextResponse.json({ error: "City is required" }, { status: 400 });
    }

    if (systemSizeKw !== undefined) {
      const val = Number(systemSizeKw);
      if (isNaN(val) || val <= 0) {
        return NextResponse.json({ error: "System size (KW) must be a positive number" }, { status: 400 });
      }
    }
    if (ratePerKw !== undefined) {
      const val = Number(ratePerKw);
      if (isNaN(val) || val <= 0) {
        return NextResponse.json({ error: "Rate per KW must be a positive number" }, { status: 400 });
      }
    }
    if (discount !== undefined) {
      const val = Number(discount);
      if (isNaN(val) || val < 0) {
        return NextResponse.json({ error: "Discount must be a non-negative number" }, { status: 400 });
      }
    }
    if (gst !== undefined) {
      const val = Number(gst);
      if (isNaN(val) || val < 0) {
        return NextResponse.json({ error: "GST must be a non-negative number" }, { status: 400 });
      }
    }

    // 2. Validate Customer Exists
    const finalCustomerId = customerId !== undefined ? customerId : (existing as any).customerId;
    const customerObj = await prisma.customer.findFirst({
      where: {
        id: finalCustomerId,
      },
    });
    if (!customerObj) {
      return NextResponse.json({ error: "Customer not found. Please register the customer as a lead first." }, { status: 400 });
    }

    const systemKw = systemSizeKw !== undefined ? Number(systemSizeKw) : Number(existing.systemKw);
    const rate = ratePerKw !== undefined ? Number(ratePerKw) : Number(existing.ratePerKw || 0);
    const disc = discount !== undefined ? Number(discount) : Number(existing.discount);
    const gstRate = gst !== undefined ? Number(gst) : Number(existing.gst);

    const amount = body.amount !== undefined ? Number(body.amount) : (systemKw * rate);
    const finalAmount = body.finalAmount !== undefined ? Number(body.finalAmount) : Math.round(Math.max(0, amount - disc) * (1 + gstRate / 100));

    let nextStatus: QuotationStatus = existing.status;
    let approvalNotes = existing.approvalNotes;
    let approvedById = existing.approvedById;
    let approvedAt = existing.approvedAt;
    let isLocked = existing.isLocked;
    let lockedAt = existing.lockedAt;

    let actionLabel = "Quotation Updated";
    let remarks = "";

    if (body.status !== undefined) {
      const requestedDbStatus = feStatusToDbStatus(body.status);

      if (requestedDbStatus !== existing.status) {
        // Enforce transitions from APPROVED
        if (existing.status === "APPROVED") {
          return NextResponse.json({ error: "Approved quotations cannot be changed to another status." }, { status: 400 });
        }

        // Transition: -> APPROVED
        if (requestedDbStatus === "APPROVED") {
          if (user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Only Super Admins can approve quotations." }, { status: 403 });
          }
          if (existing.status !== "PENDING_APPROVAL" && existing.status !== "DRAFT") {
            return NextResponse.json({ error: "Invalid status transition to Approved." }, { status: 400 });
          }
          nextStatus = "APPROVED";
          approvedById = user.id;
          approvedAt = new Date();
          isLocked = true;
          lockedAt = new Date();
          actionLabel = "Approved";
        }
        // Transition: -> CHANGES_REQUESTED
        else if (requestedDbStatus === "CHANGES_REQUESTED") {
          if (user.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Only Super Admins can request changes." }, { status: 403 });
          }
          if (existing.status !== "PENDING_APPROVAL") {
            return NextResponse.json({ error: "Changes can only be requested for quotations pending approval." }, { status: 400 });
          }
          const reason = body.approvalNotes || body.reason;
          if (!reason || !reason.trim()) {
            return NextResponse.json({ error: "A reason is required when requesting changes." }, { status: 400 });
          }
          nextStatus = "CHANGES_REQUESTED";
          approvalNotes = reason.trim();
          isLocked = false;
          lockedAt = null;
          actionLabel = "Changes Requested";
          remarks = reason.trim();
        }
        // Transition: -> PENDING_APPROVAL
        else if (requestedDbStatus === "PENDING_APPROVAL") {
          if (existing.status !== "DRAFT" && existing.status !== "CHANGES_REQUESTED") {
            return NextResponse.json({ error: "Only draft or changes-requested quotations can be submitted for approval." }, { status: 400 });
          }
          const currentCustName = customerName !== undefined ? customerName : existing.customerName;
          const currentMobNum = mobileNumber !== undefined ? mobileNumber : existing.mobileNumber;
          const currentSysKw = systemSizeKw !== undefined ? Number(systemSizeKw) : Number(existing.systemKw);
          const currentRateKw = ratePerKw !== undefined ? Number(ratePerKw) : Number(existing.ratePerKw || 0);

          if (!currentCustName || !currentCustName.trim() || !currentMobNum || !currentMobNum.trim() || currentSysKw <= 0 || currentRateKw <= 0) {
            return NextResponse.json({ error: "Cannot submit incomplete quotation for approval." }, { status: 400 });
          }
          nextStatus = "PENDING_APPROVAL";
          actionLabel = "Submitted For Approval";
        }
        // Transition: -> DRAFT
        else if (requestedDbStatus === "DRAFT") {
          if (existing.status !== "CHANGES_REQUESTED" && existing.status !== "DRAFT") {
            return NextResponse.json({ error: "Invalid status transition to Draft." }, { status: 400 });
          }
          nextStatus = "DRAFT";
          actionLabel = "Moved to Draft";
        }
      }
    }

    let dbStructureType: any = undefined;
    if (body.structureType !== undefined) {
      if (body.structureType === null || body.structureType === "") {
        dbStructureType = null;
      } else {
        const norm = String(body.structureType).toUpperCase().trim();
        if (norm === "NORMAL" || norm === "TALL") {
          dbStructureType = norm;
        } else if (norm.includes("TALL")) {
          dbStructureType = "TALL";
        } else {
          dbStructureType = "NORMAL";
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.quotation.update({
        where: { id },
        data: {
          amount,
          discount: disc,
          gst: gstRate,
          finalAmount,
          status: nextStatus,
          approvalNotes,
          approvedById,
          approvedAt,
          isLocked,
          lockedAt,
          customerName: customerName ? customerName.trim() : undefined,
          mobileNumber: mobileNumber ? mobileNumber.trim() : undefined,
          address: body.address !== undefined ? body.address : undefined,
          city: body.city !== undefined ? body.city : undefined,
          ebNumber: body.ebNumber !== undefined ? body.ebNumber : undefined,
          gstNumber: body.gstNumber !== undefined ? body.gstNumber : undefined,
          projectType: projectType !== undefined ? projectType : undefined,
          subsidyScheme: body.subsidyScheme !== undefined ? body.subsidyScheme : undefined,
          systemKw,
          panelBrand: body.panelBrand !== undefined ? body.panelBrand : undefined,
          panelWattage: body.panelWattage !== undefined ? (body.panelWattage ? parseInt(body.panelWattage, 10) : null) : undefined,
          panelQuantity: body.panelQuantity !== undefined ? (body.panelQuantity ? parseInt(body.panelQuantity, 10) : null) : undefined,
          inverterBrand: body.inverterBrand !== undefined ? body.inverterBrand : undefined,
          inverterModel: body.inverterModel !== undefined ? body.inverterModel : undefined,
          structureType: dbStructureType,
          batteryIncluded: body.batteryIncluded !== undefined ? !!body.batteryIncluded : undefined,
          ratePerKw: rate,
          validityDays: body.validity !== undefined ? (body.validity ? parseInt(String(body.validity).replace(/\D/g, ""), 10) : null) : undefined,
          annualGeneration: body.annualGeneration !== undefined ? (body.annualGeneration ? Number(body.annualGeneration) : null) : undefined,
          monthlySavings: body.monthlySavings !== undefined ? (body.monthlySavings ? Number(body.monthlySavings) : null) : undefined,
          paybackPeriod: body.paybackPeriod !== undefined ? (body.paybackPeriod ? Number(body.paybackPeriod) : null) : undefined,
          plantLifeYears: body.plantLife !== undefined ? (body.plantLife ? parseInt(body.plantLife, 10) : null) : undefined,
          notes: body.notes !== undefined ? body.notes : undefined,
          internalRemarks: body.internalRemarks !== undefined ? body.internalRemarks : undefined,
          issuedAt: body.quotationDate ? new Date(body.quotationDate) : undefined,
          customerId: customerObj.id,
          pdfUrl: hasFieldEdits ? null : undefined,
          pdfGeneratedAt: hasFieldEdits ? null : undefined,
          generatedBy: hasFieldEdits ? null : undefined,
        },
      });

      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: actionLabel,
          remarks: remarks || null,
        },
      });

      // Audit Log log
      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Quotation",
          entityId: id,
          action: "UPDATE",
          metadata: { quotationNumber: u.quotationNumber, action: actionLabel },
        },
      });

      // Pipeline stage update on approval
      if (nextStatus === "APPROVED" && existing.status !== "APPROVED") {
        await tx.customer.update({
          where: { id: customerObj.id },
          data: { currentStage: PipelineStage.QUOTATION_APPROVED },
        });

        await tx.pipelineHistory.create({
          data: {
            customerId: customerObj.id,
            fromStage: customerObj.currentStage,
            toStage: PipelineStage.QUOTATION_APPROVED,
            changedById: user.id,
            note: `Quotation ${u.quotationNumber} approved.`,
          },
        });
      }

      return tx.quotation.findFirst({
        where: { id },
        include: {
          createdBy: { select: { name: true, role: true } },
          approvedBy: { select: { name: true } },
          approvalHistory: {
            include: { performedBy: { select: { name: true, role: true } } },
            orderBy: { createdAt: "desc" },
          },
          comments: {
            include: { user: { select: { name: true, role: true } } },
            orderBy: { createdAt: "asc" },
          },
          project: {
            include: {
              customer: true,
            },
          },
        },
      });
    });

    return NextResponse.json(mapDbQuotationToFe(updated));
  } catch (error: any) {
    console.error("❌ Error updating quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update quotation" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN");
    const { id } = await props.params;

    const existing = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    if (existing.status === "APPROVED") {
      return NextResponse.json(
        { error: "Approved quotations cannot be deleted." },
        { status: 403 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.quotation.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });

      await tx.quotationApprovalHistory.create({
        data: {
          quotationId: id,
          performedById: user.id,
          action: "Deleted",
          remarks: `Quotation soft deleted.`,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityType: "Quotation",
          entityId: id,
          action: "DELETE",
          metadata: { quotationNumber: existing.quotationNumber },
        },
      });
    });

    return NextResponse.json({ success: true, message: `Quotation ${existing.quotationNumber} deleted successfully` });
  } catch (error: any) {
    console.error("❌ Error deleting quotation:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete quotation" },
      { status: 500 }
    );
  }
}
