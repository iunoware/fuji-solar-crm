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
  customerName: string,
  status?: string
): Promise<boolean> {
  if (status) {
    const s = String(status).toUpperCase();
    if (s !== "APPROVED" && s !== "SENT" && status !== "Approved" && status !== "Sent") {
      let msg = "This quotation must be approved before the PDF can be downloaded.";
      if (s === "DRAFT" || status === "Draft") {
        msg = "This quotation must be submitted and approved before the PDF can be downloaded.";
      } else if (s === "PENDING_APPROVAL" || status === "Pending Approval") {
        msg = "Waiting for Super Admin approval.";
      } else if (s === "REJECTED" || status === "Rejected" || s === "CHANGES_REQUESTED" || status === "Changes Requested") {
        msg = "This quotation was rejected. Create a revision and submit it again.";
      }
      toast.error(msg);
      return false;
    }
  }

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
