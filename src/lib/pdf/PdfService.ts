import { PdfMetadata, PdfConversionOptions } from "./PdfMetadata";
import { StorageLocation } from "./PdfStorage";

export interface IPdfService {
  convertDocxToPdf(
    docxFilePath: string,
    options?: PdfConversionOptions
  ): Promise<{ success: boolean; storage: StorageLocation; metadata: PdfMetadata }>;
  
  isPdfEngineAvailable(): Promise<boolean>;
}

export class PdfService implements IPdfService {
  /**
   * Stub method for converting a DOCX document to PDF.
   * Note: PDF conversion engine implementation will be added in the next milestone.
   */
  public async convertDocxToPdf(
    _docxFilePath: string,
    _options?: PdfConversionOptions
  ): Promise<{ success: boolean; storage: StorageLocation; metadata: PdfMetadata }> {
    throw new Error(
      "PDF Conversion engine is currently locked for Phase 10 preparation. DOCX lifecycle operations are active."
    );
  }

  /**
   * Checks whether external PDF renderer/LibreOffice/headless Chrome is online.
   */
  public async isPdfEngineAvailable(): Promise<boolean> {
    return false;
  }
}
