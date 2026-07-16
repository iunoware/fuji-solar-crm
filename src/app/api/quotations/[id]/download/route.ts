import { NextResponse } from "next/server";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/lib/auth-guard";
import { promises as fs } from "fs";
import path from "path";
import Pizzip from "pizzip";
import Docxtemplater from "docxtemplater";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("SUPER_ADMIN", "CITY_ADMIN", "SITE_ENGINEER");
    const { id } = await props.params;

    // 1. Fetch Quotation & Creator
    const quotation = await prisma.quotation.findFirst({
      where: { id, deletedAt: null },
      include: {
        createdBy: { select: { role: true } },
      },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
    }

    // 2. Validate Customer
    const customer = await prisma.customer.findFirst({
      where: { id: quotation.customerId },
    });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 400 });
    }

    // 3. Validate Template
    const activeTemplate = await prisma.quotationTemplate.findFirst({
      where: { isActive: true },
    });
    if (!activeTemplate || path.extname(activeTemplate.filePath).toLowerCase() !== ".docx") {
      return NextResponse.json(
        { error: "No quotation template available." },
        { status: 400 }
      );
    }

    // 4. Role Security & Download Eligibility
    // Super Admins can download any quotation.
    // Non-Super Admins can download if quotation is APPROVED, OR if the quotation was created by a Super Admin.
    const isCreatedBySuperAdmin = quotation.createdBy?.role === "SUPER_ADMIN";
    if (user.role !== "SUPER_ADMIN" && quotation.status !== "APPROVED" && !isCreatedBySuperAdmin) {
      return NextResponse.json(
        { error: "Quotation must be approved before download." },
        { status: 400 }
      );
    }

    const safeCustomerName = quotation.customerName.trim().replace(/\s+/g, "-");
    const fileName = `${quotation.quotationNumber}-${safeCustomerName}.pdf`;
    const targetDir = path.join(process.cwd(), "public", "uploads", "quotations");
    const finalPdfPath = path.join(targetDir, fileName);

    // 5. Caching & Performance Check
    // Reuse existing PDF if it exists, is registered, and has not changed
    if (quotation.pdfUrl && quotation.pdfGeneratedAt) {
      const pdfPath = path.join(process.cwd(), "public", quotation.pdfUrl);
      const fileExists = await fs.access(pdfPath).then(() => true).catch(() => false);
      if (fileExists) {
        // Record download history
        await prisma.quotationApprovalHistory.create({
          data: {
            quotationId: id,
            performedById: user.id,
            action: "Quotation Downloaded",
            remarks: `Downloaded cached PDF version ${quotation.version} using template version v${activeTemplate.version}.`,
          },
        });

        const fileBuffer = await fs.readFile(pdfPath);
        return new NextResponse(new Uint8Array(fileBuffer), {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${fileName}"`,
          },
        });
      }
    }

    // 6. Generate Document
    const templatePath = path.join(process.cwd(), "public", activeTemplate.filePath);
    const templateExists = await fs.access(templatePath).then(() => true).catch(() => false);
    if (!templateExists) {
      return NextResponse.json(
        { error: "No quotation template available." },
        { status: 400 }
      );
    }

    // Load DOCX template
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

    // Map placeholders. If empty/null, use empty string.
    const data = {
      customer_name: quotation.customerName || "",
      customer_phone: quotation.mobileNumber || "",
      customer_address: quotation.address || "",
      quotation_number: quotation.quotationNumber || "",
      quotation_date: quotationDate,
      system_kw: quotation.systemKw ? Number(quotation.systemKw).toString() : "",
      panel_brand: quotation.panelBrand || "",
      panel_wattage: quotation.panelWattage ? quotation.panelWattage.toString() : "",
      panel_quantity: quotation.panelQuantity ? quotation.panelQuantity.toString() : "",
      inverter_brand: quotation.inverterBrand || "",
      inverter_model: quotation.inverterModel || "",
      structure_type: quotation.structureType || "",
      battery: quotation.batteryIncluded ? "Yes" : "No",
      rate_per_kw: quotation.ratePerKw ? Number(quotation.ratePerKw).toString() : "",
      discount: quotation.discount ? Number(quotation.discount).toString() : "",
      gst: quotation.gst ? Number(quotation.gst).toString() : "",
      final_amount: quotation.finalAmount ? Number(quotation.finalAmount).toString() : "",
      annual_generation: quotation.annualGeneration ? Number(quotation.annualGeneration).toString() : "",
      monthly_savings: quotation.monthlySavings ? Number(quotation.monthlySavings).toString() : "",
      payback_period: quotation.paybackPeriod ? Number(quotation.paybackPeriod).toString() : "",
      plant_life: quotation.plantLifeYears ? quotation.plantLifeYears.toString() : "",
      remarks: quotation.notes || "",
    };

    doc.render(data);

    const docxBuf = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    });

    // Write temporary files
    const tempDir = path.join(process.cwd(), "public", "uploads", "temp");
    await fs.mkdir(tempDir, { recursive: true });
    await fs.mkdir(targetDir, { recursive: true });

    const tempDocxPath = path.join(tempDir, `temp-${quotation.id}.docx`);
    await fs.writeFile(tempDocxPath, docxBuf);

    // Convert to PDF via Word COM Automation using a temporary ps1 script file
    const psScriptPath = path.join(tempDir, `convert-${quotation.id}.ps1`);
    const psScript = `
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    $doc = $word.Documents.Open('${tempDocxPath.replace(/'/g, "''")}')
    $doc.SaveAs('${finalPdfPath.replace(/'/g, "''")}', 17)
    $doc.Close()
    Write-Host "Success"
} catch {
    Write-Error $_.Exception.Message
} finally {
    $word.Quit()
}
`;
    await fs.writeFile(psScriptPath, psScript, "utf8");

    const { stdout, stderr } = await execAsync(`powershell -ExecutionPolicy Bypass -File "${psScriptPath}"`);
    
    // Clean up temporary files
    await fs.unlink(psScriptPath).catch(() => {});
    await fs.unlink(tempDocxPath).catch(() => {});

    // Check if the final PDF file exists on disk
    const pdfExists = await fs.access(finalPdfPath).then(() => true).catch(() => false);
    if (!pdfExists) {
      console.error("PDF Conversion error. Stdout:", stdout, "Stderr:", stderr);
      return NextResponse.json(
        { error: "Failed to convert generated quotation document to PDF." },
        { status: 500 }
      );
    }

    const pdfUrl = `/uploads/quotations/${fileName}`;

    // Update database
    await prisma.quotation.update({
      where: { id },
      data: {
        pdfUrl,
        pdfGeneratedAt: new Date(),
        generatedBy: user.name,
      },
    });

    // Log history
    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Quotation Generated",
        remarks: `Generated new PDF version ${quotation.version} using template version v${activeTemplate.version}.`,
      },
    });

    await prisma.quotationApprovalHistory.create({
      data: {
        quotationId: id,
        performedById: user.id,
        action: "Quotation Downloaded",
        remarks: `Downloaded newly generated PDF version ${quotation.version}.`,
      },
    });

    const pdfBuffer = await fs.readFile(finalPdfPath);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });

  } catch (error: any) {
    console.error("❌ Error in download route:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to download PDF." },
      { status: 500 }
    );
  }
}
