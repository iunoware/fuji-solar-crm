import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { PipelineStage, QuotationStatus } from "@prisma/client";
import { dbStatusToFeStatus, feStatusToDbStatus, dbRoleToFeRole } from "@/lib/quotation-utils";

function mapDbQuotationToFe(q: any) {
  const customerName = q.customer?.name || q.project?.customer?.name || "N/A";
  const mobileNumber = q.customer?.phone || q.project?.customer?.phone || "N/A";
  const address = q.customer?.address || q.project?.customer?.address || "";
  const city = q.customer?.city?.name || q.project?.customer?.city?.name || "Chennai";
  const fd = (q.formData as Record<string, any>) || {};

  const rawCat = String(q.category || "SOLAR_SYSTEM").toUpperCase();
  const feCategory = rawCat.includes("HEATER")
    ? "Solar Water Heater"
    : rawCat.includes("PUMP")
    ? "Solar Water Pump"
    : rawCat.includes("LIGHT")
    ? "Solar Street Light"
    : "Solar System";

  let feVariant = "—";
  if (feCategory === "Solar System" && q.variant && q.variant !== "N/A" && q.variant !== "—") {
    const rawVar = String(q.variant).toUpperCase();
    if (rawVar.includes("OFF")) feVariant = "Off Grid";
    else if (rawVar.includes("HYBRID")) feVariant = "Hybrid";
    else feVariant = "On Grid";
  }

  const feVersion = q.version ? `V${q.version}` : "V1";

  return {
    id: q.id,
    quotationNumber: q.quotationNumber,
    customerName,
    mobileNumber,
    address,
    city,
    ebNumber: fd.ebNumber || "",
    gstNumber: fd.gstNumber || "",
    quotationDate: q.issuedAt ? q.issuedAt.toISOString().split("T")[0] : q.createdAt.toISOString().split("T")[0],
    projectType: fd.projectType || "Residential",
    subsidyScheme: fd.subsidyScheme || "",
    category: feCategory,
    variant: feVariant,
    version: feVersion,
    systemSizeKw: Number(fd.systemKw || 0),
    panelBrand: fd.panelBrand || "",
    panelWattage: fd.panelWattage || 0,
    panelQuantity: fd.panelQuantity || 0,
    inverterBrand: fd.inverterBrand || "",
    inverterModel: fd.inverterModel || "",
    structureType: fd.structureType || "",
    batteryIncluded: fd.batteryIncluded,
    ratePerKw: Number(fd.ratePerKw || 0),
    discount: Number(q.discount || 0),
    gst: Number(q.gst || 0),
    totalAmount: Number(q.finalAmount || 0),
    paymentTerms: fd.paymentTerms || "",
    validity: fd.validityDays ? `${fd.validityDays} Days` : (fd.validity || ""),
    annualGeneration: Number(fd.annualGeneration || 0),
    monthlySavings: Number(fd.monthlySavings || 0),
    paybackPeriod: Number(fd.paybackPeriod || 0),
    plantLife: fd.plantLifeYears || 0,
    notes: q.notes || "",
    internalRemarks: q.internalRemarks || "",
    template: q.templateId ? "Uploaded Template" : "Standard Template",
    createdBy: q.createdBy?.name || "System",
    createdRole: q.createdBy ? dbRoleToFeRole(q.createdBy.role) : "System",
    createdDate: q.createdAt.toISOString().split("T")[0],
    status: dbStatusToFeStatus(q.status),
    documentStatus: q.documentStatus || "NOT_GENERATED",
    approvedBy: q.approvedBy?.name || "",
    approvedDate: q.approvedAt ? q.approvedAt.toISOString().split("T")[0] : "",
    approvalNotes: q.approvalNotes || "",
    projectId: q.project?.id || "",
    projectName: q.project?.projectName || "",
    projectCode: q.project?.projectCode || "",
    documents: q.documents || [],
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
      comment: c.comment,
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
        customer: { include: { city: true } },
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
        documents: {
          orderBy: { version: "desc" },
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

    const existingFd = (existing.formData as Record<string, any>) || {};
    const systemKw = systemSizeKw !== undefined ? Number(systemSizeKw) : Number(existingFd.systemKw || 0);
    const rate = ratePerKw !== undefined ? Number(ratePerKw) : Number(existingFd.ratePerKw || 0);
    const disc = discount !== undefined ? Number(discount) : Number(existing.discount || 0);
    const gstRate = gst !== undefined ? Number(gst) : Number(existing.gst || 0);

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
          const currentCustName = customerName !== undefined ? customerName : (customerObj?.name || "");
          const currentMobNum = mobileNumber !== undefined ? mobileNumber : (customerObj?.phone || "");
          const currentSysKw = systemSizeKw !== undefined ? Number(systemSizeKw) : Number(existingFd.systemKw || 0);
          const currentRateKw = ratePerKw !== undefined ? Number(ratePerKw) : Number(existingFd.ratePerKw || 0);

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
          notes: body.notes !== undefined ? body.notes : undefined,
          internalRemarks: body.internalRemarks !== undefined ? body.internalRemarks : undefined,
          issuedAt: body.quotationDate ? new Date(body.quotationDate) : undefined,
          customerId: customerObj.id,
          formData: {
            ...existingFd,
            ...body,
            systemKw,
            ratePerKw: rate,
          },
          pdfUrl: hasFieldEdits ? null : undefined,
          pdfGeneratedAt: hasFieldEdits ? null : undefined,
          generatedById: hasFieldEdits ? null : undefined,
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

      // ── PART 9, 10, 11: Correct Pipeline Transitions ────────────────────
      // Admin Approval is internal release only. It does NOT move pipeline to QUOTATION_APPROVED.
      // Customer Pipeline moves to QUOTATION_APPROVED ONLY when customer accepts.
      if (body.customerDecision === "ACCEPTED" || body.status === "ACCEPTED" || body.status === "Customer Accepted") {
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
            note: `Quotation ${u.quotationNumber} accepted by customer.`,
          },
        });
      } else if (body.customerDecision === "REJECTED" || body.status === "REJECTED" || body.status === "Customer Rejected") {
        await tx.customer.update({
          where: { id: customerObj.id },
          data: { currentStage: PipelineStage.LOST },
        });

        await tx.pipelineHistory.create({
          data: {
            customerId: customerObj.id,
            fromStage: customerObj.currentStage,
            toStage: PipelineStage.LOST,
            changedById: user.id,
            note: `Quotation ${u.quotationNumber} rejected by customer.`,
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
