import { toast } from "sonner";

/**
 * Shared helper to download a quotation PDF from the server.
 * 
 * @param quotationId The ID of the quotation.
 * @param quotationNumber The number of the quotation (e.g. Q-2026-001).
 * @param customerName The name of the customer.
 * @returns Promise<boolean> True if download succeeded, false otherwise.
 */
export async function downloadQuotationPdf(
  quotationId: string,
  quotationNumber: string,
  customerName: string
): Promise<boolean> {
  try {
    const res = await fetch(`/api/quotations/${quotationId}/download-pdf`, {
      method: "GET",
    });

    if (!res.ok) {
      const errText = await res.text();
      let parsedErr = errText;
      try {
        const jsonErr = JSON.parse(errText);
        parsedErr = jsonErr.error || errText;
      } catch {}
      throw new Error(parsedErr);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    // Determine filename from content disposition headers or construct fallback
    const contentDisposition = res.headers.get("content-disposition");
    let fileName = `Q-${quotationNumber}-${customerName.replace(/\s+/g, "-")}.pdf`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      if (match) fileName = match[1];
    }

    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    return true;
  } catch (err: any) {
    console.error("PDF download helper error:", err);
    toast.error(err?.message || "Failed to download PDF.");
    return false;
  }
}
