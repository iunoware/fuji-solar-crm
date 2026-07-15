const fs = require("fs");
const path = require("path");
const Pizzip = require("pizzip");
const Docxtemplater = require("docxtemplater");
const { exec } = require("child_process");
const { promisify } = require("util");

const execAsync = promisify(exec);

async function main() {
  const templatePath = path.join(process.cwd(), "public", "uploads", "templates", "test-template.docx");
  const tempDocxPath = path.join(process.cwd(), "public", "uploads", "templates", "test-output.docx");
  const tempPdfPath = path.join(process.cwd(), "public", "uploads", "templates", "test-output.pdf");

  console.log("Reading template...");
  const content = fs.readFileSync(templatePath, "binary");

  console.log("Initializing zip and docxtemplater...");
  const zip = new Pizzip(content);
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    delimiters: {
      start: "{{",
      end: "}}",
    },
  });

  console.log("Setting variables...");
  doc.setData({
    customer_name: "Praveen Kumar",
    customer_phone: "9876543210",
    quotation_number: "Q-2026-001",
    final_amount: "301570",
  });

  console.log("Rendering...");
  doc.render();

  console.log("Generating buffer...");
  const buf = doc.getZip().generate({
    type: "nodebuffer",
    compression: "DEFLATE",
  });

  console.log("Writing to temporary docx...");
  fs.writeFileSync(tempDocxPath, buf);

  console.log("Creating PowerShell script file...");
  const psScriptPath = path.join(process.cwd(), "public", "uploads", "templates", "convert.ps1");
  const psScript = `
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    $doc = $word.Documents.Open('${tempDocxPath.replace(/'/g, "''")}')
    $doc.SaveAs('${tempPdfPath.replace(/'/g, "''")}', 17)
    $doc.Close()
    Write-Host "Success"
} catch {
    Write-Error $_.Exception.Message
} finally {
    $word.Quit()
}
`;
  fs.writeFileSync(psScriptPath, psScript, "utf8");

  console.log("Running powershell script file...");
  const { stdout, stderr } = await execAsync(`powershell -ExecutionPolicy Bypass -File "${psScriptPath}"`);
  console.log("PowerShell stdout:", stdout.trim());
  console.log("PowerShell stderr:", stderr.trim());

  // Clean up the ps1 script
  if (fs.existsSync(psScriptPath)) {
    fs.unlinkSync(psScriptPath);
  }

  if (fs.existsSync(tempPdfPath)) {
    console.log("PDF generated successfully! File size:", fs.statSync(tempPdfPath).size);
  } else {
    console.log("PDF generation failed.");
  }
}

main().catch(console.error);
