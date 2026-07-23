import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import Pizzip from "pizzip";
import Docxtemplater from "docxtemplater";
import { promises as fs } from "fs";
import path from "path";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: {
        createdBy: { select: { role: true } },
        customer: true,
      },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
    }

    const customer = quotation.customer;
    if (!customer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 400 });
    }

    const activeTemplate = await prisma.quotationTemplate.findFirst({
      where: { isActive: true },
    });
    if (!activeTemplate || path.extname(activeTemplate.filePath).toLowerCase() !== ".docx") {
      return NextResponse.json(
        { error: "No quotation template available." },
        { status: 400 }
      );
    }

    const isCreatedBySuperAdmin = quotation.createdBy?.role === "SUPER_ADMIN";
    if (user.role !== "SUPER_ADMIN" && quotation.status !== "APPROVED" && !isCreatedBySuperAdmin) {
      return NextResponse.json(
        { error: "Quotation must be approved before download." },
        { status: 400 }
      );
    }

    const safeCustomerName = (customer.name || "Customer").trim().replace(/\s+/g, "-");
    const fileName = `${quotation.quotationNumber}-${safeCustomerName}.docx`;
    const targetDir = path.join(process.cwd(), "public", "uploads", "quotations");
    const finalDocxPath = path.join(targetDir, fileName);

    const templatePath = path.join(process.cwd(), "public", activeTemplate.filePath);
    const templateExists = await fs.access(templatePath).then(() => true).catch(() => false);
    if (!templateExists) {
      return NextResponse.json(
        { error: "No quotation template file found on disk." },
        { status: 400 }
      );
    }

    const content = await fs.readFile(templatePath, "binary");
    const zip = new Pizzip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: "{{", end: "}}" },
    });

    const quotationDate = quotation.issuedAt
      ? quotation.issuedAt.toISOString().split("T")[0]
      : quotation.createdAt.toISOString().split("T")[0];

    const fd = (quotation.formData as Record<string, any>) || {};

    const data = {
      customer_name: customer.name || "",
      customer_phone: customer.phone || "",
      customer_address: customer.address || "",
      quotation_number: quotation.quotationNumber || "",
      quotation_date: quotationDate,
      system_kw: fd.systemKw ? String(fd.systemKw) : "",
      panel_brand: fd.panelBrand || "",
      panel_wattage: fd.panelWattage ? String(fd.panelWattage) : "",
      panel_quantity: fd.panelQuantity ? String(fd.panelQuantity) : "",
      inverter_brand: fd.inverterBrand || "",
      inverter_model: fd.inverterModel || "",
      structure_type: fd.structureType || "",
      battery: fd.batteryIncluded ? "Yes" : "No",
      rate_per_kw: fd.ratePerKw ? String(fd.ratePerKw) : "",
      discount: quotation.discount ? String(quotation.discount) : "",
      gst: quotation.gst ? String(quotation.gst) : "",
      final_amount: quotation.finalAmount ? String(quotation.finalAmount) : "",
    };

    doc.render(data);

    const docxBuf = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    });

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(finalDocxPath, docxBuf);

    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Download",
        remarks: `Downloaded document ${fileName}`,
      },
    });

    return new NextResponse(new Uint8Array(docxBuf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error: any) {
    console.error("❌ Error generating quotation document for download:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate document for download." },
      { status: 500 }
    );
  }
}
