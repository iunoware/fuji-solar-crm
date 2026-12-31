export function generateReadablePdfFilename(
  category?: string | null,
  variant?: string | null,
  customerName?: string | null,
  size?: string,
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

  // dots, spaces and symbols become "-"
  const name =
    String(customerName || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "customer";

  return [name, type, size].filter(Boolean).join("-") + ".pdf";
}
