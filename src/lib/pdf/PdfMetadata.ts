export interface PdfMetadata {
  documentId: string;
  quotationId: string;
  quotationNumber: string;
  customerName: string;
  version: number;
  pageCount?: number;
  fileSizeBytes?: number;
  generatedAt: Date;
  generatedBy: string;
  engine: "DOCX_CONVERTER" | "PUPPETEER_HTML" | "PDFKIT";
  watermarkText?: string;
  isWatermarked?: boolean;
  securityHash?: string;
}

export interface PdfConversionOptions {
  includeWatermark?: boolean;
  watermarkText?: string;
  compress?: boolean;
  embedFonts?: boolean;
  headerFooter?: boolean;
}
