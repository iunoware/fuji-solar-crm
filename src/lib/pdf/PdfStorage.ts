import path from "path";

export interface StorageLocation {
  absolutePath: string;
  relativePath: string;
  urlPath: string;
}

export class PdfStorage {
  private static STORAGE_BASE_DIR = path.join(process.cwd(), "public", "uploads", "pdfs");

  /**
   * Resolves the disk and URL location for a quotation PDF version.
   */
  public static getPdfLocation(quotationNumber: string, version: number): StorageLocation {
    const safeQNum = quotationNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
    const fileName = `${safeQNum}_V${version}.pdf`;
    const absolutePath = path.join(this.STORAGE_BASE_DIR, fileName);
    const relativePath = `/uploads/pdfs/${fileName}`;
    
    return {
      absolutePath,
      relativePath,
      urlPath: relativePath,
    };
  }

  /**
   * Returns base folder path for PDF storage.
   */
  public static getBaseDir(): string {
    return this.STORAGE_BASE_DIR;
  }
}
