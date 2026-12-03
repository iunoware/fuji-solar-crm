// src/lib/quotation-label.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

// Fields needed from the database to build the label
export const quotationLabelSelect = {
  category: true,
  variant: true,
  customerType: true,
  solarSystemQuotation: { select: { systemCapacity: true } },
  waterHeaterQuotation: { select: { capacityLpd: true } },
  waterPumpQuotation: { select: { pumpCapacity: true } },
  streetLightQuotation: { select: { wattage: true } },
} as const;

const VARIANT_NAMES: Record<string, string> = {
  ONGRID: "On-Grid",
  OFFGRID: "Off-Grid",
  HYBRID: "Hybrid",
};

function join(type: string, capacity?: string) {
  return capacity ? `${type} • ${capacity}` : type;
}

export function getQuotationLabel(q?: any) {
  if (!q) return "";

  if (q.category === "SOLAR_WATER_HEATER") {
    const lpd = q.waterHeaterQuotation?.capacityLpd;
    return join("Water Heater", lpd ? `${lpd} LPD` : "");
  }

  if (q.category === "SOLAR_WATER_PUMP") {
    return join("Water Pump", q.waterPumpQuotation?.pumpCapacity);
  }

  if (q.category === "SOLAR_STREET_LIGHT") {
    const watt = q.streetLightQuotation?.wattage;
    return join("Street Light", watt ? `${watt} W` : "");
  }

  let type = VARIANT_NAMES[q.variant] || "Solar System";
  if (q.customerType === "COMMERCIAL") type = `Commercial ${type}`;

  const kw = parseFloat(q.solarSystemQuotation?.systemCapacity);
  return join(type, kw ? `${kw} kW` : "");
}

export function getProjectLabel(project: any) {
  return getQuotationLabel(project.quotation) || `${Number(project.systemKw)} kW`;
}
