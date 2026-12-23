/**
 * Normalizes text into PascalCase or word-joined format using alphanumeric characters.
 */
function toPascalWords(text: string): string {
  if (!text) return "";
  const words = text
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  return words.join("");
}

/**
 * Generates human-readable PDF filename according to standard:
 * <QuotationType>_<CustomerName>.pdf
 *
 * Examples:
 * SolarSystem_UmarAbdullah.pdf
 * OnGrid_UmarAbdullah.pdf
 *
 * Requirements:
 * - Use the actual quotation type and customer name stored in the quotation.
 * - Normalize the filename by removing or replacing invalid filesystem characters, extra spaces, and unsupported symbols.
 * - Use underscores between words / sections.
 * - Avoid duplicate extensions and empty filenames.
 */
// export function generateReadablePdfFilename(
//   category?: string | null,
//   variant?: string | null,
//   customerName?: string | null,
// ): string {
//   let typePart = "SolarSystem";

//   const rawCat = String(category || "SOLAR_SYSTEM").toUpperCase();
//   const rawVar = variant ? String(variant).toUpperCase() : "";

//   if (rawVar && rawVar !== "—" && rawVar !== "N/A") {
//     if (rawVar.includes("OFF")) typePart = "OffGrid";
//     else if (rawVar.includes("HYBRID")) typePart = "Hybrid";
//     else if (rawVar.includes("ON")) typePart = "OnGrid";
//     else typePart = toPascalWords(variant || "");
//   } else if (rawCat.includes("HEATER")) {
//     typePart = "SolarWaterHeater";
//   } else if (rawCat.includes("PUMP")) {
//     typePart = "SolarWaterPump";
//   } else if (rawCat.includes("LIGHT")) {
//     typePart = "SolarStreetLight";
//   } else {
//     typePart = "SolarSystem";
//   }

//   // Clean customer name: remove any .pdf extension if present, format words
//   let cleanCust = String(customerName || "Customer").trim();
//   cleanCust = cleanCust.replace(/\.pdf$/i, "").trim();
//   const custWords = toPascalWords(cleanCust);
//   const custPart = custWords || "Customer";

//   // Sanitize any invalid filesystem characters just in case
//   const safeType = typePart.replace(/[^a-zA-Z0-9_-]/g, "");
//   const safeCust = custPart.replace(/[^a-zA-Z0-9_-]/g, "");

//   return `${safeType || "Quotation"}_${safeCust || "Customer"}.pdf`;
// }
export function generateReadablePdfFilename(
  category?: string | null,
  variant?: string | null,
  customerName?: string | null,
  capacity?: string | number | null,
): string {
  const cat = String(category || "").toUpperCase();
  const v = String(variant || "").toUpperCase();

  let type = "solarsystem";
  if (cat.includes("HEATER")) type = "waterheater";
  else if (cat.includes("PUMP")) type = "waterpump";
  else if (cat.includes("LIGHT")) type = "streetlight";
  else if (v.includes("OFF")) type = "offgrid";
  else if (v.includes("HYBRID")) type = "hybrid";
  else if (v.includes("ON")) type = "ongrid";

  const name = toPascalWords(customerName || "") || "customer";
  const kw = parseFloat(String(capacity || ""));
  const size = kw ? `${kw}kw` : "";

  return [name, type, size].filter(Boolean).join("_").toLowerCase() + ".pdf";
}
