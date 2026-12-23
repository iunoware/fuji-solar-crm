// src\lib\docx-engine\convertDocxToPdf.ts
import { execFile } from "child_process";
import { promisify } from "util";
import { promises as fs } from "fs";
import path from "path";
import os from "os";

const execFileAsync = promisify(execFile);

// Mutex queue to serialize Word COM conversion requests on Windows to prevent concurrent collision
let windowsWordConversionLock = Promise.resolve();

async function runWindowsWordConversion(
  absoluteDocxPath: string,
  targetPdfPath: string,
): Promise<void> {
  const scriptPath = path.join(
    process.cwd(),
    "src",
    "lib",
    "docx-engine",
    "convertDocxToPdf.ps1",
  );

  const targetDir = path.dirname(targetPdfPath);
  await fs.mkdir(targetDir, { recursive: true });

  try {
    await execFileAsync(
      "powershell",
      [
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        scriptPath,
        "-docxPath",
        absoluteDocxPath,
        "-pdfPath",
        targetPdfPath,
      ],
      { timeout: 90000 },
    );
  } catch (err: any) {
    console.error("❌ Word COM PDF conversion error:", err);
    throw new Error(
      `Failed to convert generated DOCX template to PDF via Word COM: ${
        err?.message || err
      }`,
    );
  }
}

/**
 * Converts a DOCX file to PDF using platform-native converters.
 * - Windows: Uses PowerShell + MS Word COM object
 * - Linux: Uses system-installed LibreOffice / soffice in headless mode
 *
 * @param absoluteDocxPath Absolute path to the source DOCX file
 * @param targetPdfPath Absolute path where the converted PDF should be saved
 */
export async function convertDocxToPdf(
  absoluteDocxPath: string,
  targetPdfPath: string,
): Promise<void> {
  const platform = process.platform;

  if (platform === "win32") {
    console.log("DOCX → PDF: using PowerShell/Word on Windows");
    // Acquire mutex to ensure sequential execution of Word COM operations
    const currentTask = windowsWordConversionLock.then(() =>
      runWindowsWordConversion(absoluteDocxPath, targetPdfPath),
    );
    // Chain lock so next request proceeds even if this one fails
    windowsWordConversionLock = currentTask.catch(() => {});
    await currentTask;
  } else if (platform === "linux") {
    console.log("DOCX → PDF: using LibreOffice on Linux");

    const targetDir = path.dirname(targetPdfPath);
    await fs.mkdir(targetDir, { recursive: true });

    // Create isolated temporary directory for LibreOffice user profile to prevent multi-process locks
    const tempProfileDir = await fs.mkdtemp(
      path.join(os.tmpdir(), "soffice_profile_"),
    );
    // Format profile directory URI for LibreOffice (file:///path/to/dir)
    const profileUri = `file://${tempProfileDir.replace(/\\/g, "/")}`;

    try {
      let command = "libreoffice";
      let execArgs = [
        "--headless",
        `-env:UserInstallation=${profileUri}`,
        "--convert-to",
        "pdf",
        "--outdir",
        targetDir,
        absoluteDocxPath,
      ];

      try {
        await execFileAsync(command, execArgs);
      } catch (err: any) {
        if (err?.code === "ENOENT") {
          // Fallback to soffice binary if libreoffice alias is absent
          command = "soffice";
          try {
            await execFileAsync(command, execArgs);
          } catch (sofficeErr: any) {
            if (sofficeErr?.code === "ENOENT") {
              throw new Error(
                "LibreOffice is not installed or could not be executed on this Linux server.",
              );
            }
            console.error(
              "❌ LibreOffice conversion process error (soffice):",
              sofficeErr.stderr || sofficeErr.stdout || sofficeErr.message,
            );
            throw new Error(
              `LibreOffice PDF conversion failed: ${
                sofficeErr.stderr || sofficeErr.message || sofficeErr
              }`,
            );
          }
        } else {
          console.error(
            "❌ LibreOffice conversion process error (libreoffice):",
            err.stderr || err.stdout || err.message,
          );
          throw new Error(
            `LibreOffice PDF conversion failed: ${
              err.stderr || err.message || err
            }`,
          );
        }
      }

      // LibreOffice generates PDF named `<basename_of_docx>.pdf` in targetDir
      const docxBasename = path.basename(
        absoluteDocxPath,
        path.extname(absoluteDocxPath),
      );
      const generatedPdfPath = path.join(targetDir, `${docxBasename}.pdf`);

      // Verify that the PDF was actually generated
      const generatedExists = await fs
        .access(generatedPdfPath)
        .then(() => true)
        .catch(() => false);

      if (!generatedExists) {
        throw new Error(
          `LibreOffice reported success, but output PDF was not found at expected path: ${generatedPdfPath}`,
        );
      }

      // If the target path differs from LibreOffice default naming, move/rename it
      if (path.resolve(generatedPdfPath) !== path.resolve(targetPdfPath)) {
        await fs.rename(generatedPdfPath, targetPdfPath);
      }

      // Final verification of target PDF existence and size
      const stats = await fs.stat(targetPdfPath);
      if (stats.size === 0) {
        throw new Error("LibreOffice generated an empty (0-byte) PDF file.");
      }
    } finally {
      // Clean up isolated LibreOffice temporary profile
      try {
        await fs.rm(tempProfileDir, { recursive: true, force: true });
      } catch (cleanupErr) {
        console.warn(
          "⚠️ Could not clean up temporary LibreOffice profile dir:",
          cleanupErr,
        );
      }
    }
  } else {
    throw new Error(
      `Unsupported platform for PDF conversion: ${platform}. Only Windows and Linux are supported.`,
    );
  }

  // Ensure target PDF exists and is readable before returning
  const pdfExists = await fs
    .access(targetPdfPath)
    .then(() => true)
    .catch(() => false);

  if (!pdfExists) {
    throw new Error(
      `PDF conversion completed, but destination file '${targetPdfPath}' was not created.`,
    );
  }

  const pdfStats = await fs.stat(targetPdfPath);
  if (pdfStats.size === 0) {
    throw new Error(
      `PDF conversion completed, but destination file '${targetPdfPath}' is empty (0 bytes).`,
    );
  }
}
