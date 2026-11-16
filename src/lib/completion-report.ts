/* eslint-disable @typescript-eslint/no-explicit-any */

const text = (v: any) => (v && String(v).trim() ? String(v).trim() : null);
const list = (v: any) =>
  Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : [];
const int = (v: any) => {
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? null : n;
};

export function validateCompletionReport(d: any) {
  if (!d) return "Project completion report is required.";
  if (!String(d.customerName || "").trim()) return "Customer Name is required.";
  if (!String(d.mobileNumber || "").trim()) return "Mobile Number is required.";
  if (!String(d.capacity || "").trim()) return "Capacity is required.";
  if (!String(d.systemType || "").trim()) return "System Type is required.";
  if (!d.installationDate || isNaN(new Date(d.installationDate).getTime()))
    return "A valid Installation Date is required.";
  return null;
}

export function buildCompletionReportData(d: any, note: string) {
  return {
    customerName: String(d.customerName).trim(),
    address: text(d.address),
    mobileNumber: String(d.mobileNumber).trim(),
    clientSignature: text(d.clientSignature),
    capacity: String(d.capacity).trim(),
    installationDate: new Date(d.installationDate),
    serviceConnectionNo: text(d.serviceConnectionNo),
    invoiceNumber: text(d.invoiceNumber),
    serviceTariff: text(d.serviceTariff),

    systemType: text(d.systemType) || "ONGRID",
    systemMake: text(d.systemMake),
    systemCapacity: text(d.systemCapacity) || String(d.capacity).trim(),
    totalPanels: int(d.totalPanels),
    panelSerialNumbers: list(d.panelSerialNumbers),
    seriesConfiguration: text(d.seriesConfiguration),
    parallelConfiguration: text(d.parallelConfiguration),

    inverterMakeModel: text(d.inverterMakeModel),
    inverterCapacity: text(d.inverterCapacity),
    dcCableSpec: text(d.dcCableSpec),
    acCableSpec: text(d.acCableSpec),
    numberOfMppt: text(d.numberOfMppt),
    voc: text(d.voc),
    vmp: text(d.vmp),
    maxCurrentAc: text(d.maxCurrentAc),
    maxCurrentDc: text(d.maxCurrentDc),
    phase: text(d.phase),
    vac: text(d.vac),
    inverterSerialNumbers: list(d.inverterSerialNumbers),

    batteryMake: text(d.batteryMake),
    batteryCapacity: text(d.batteryCapacity),
    numberOfBatteries: int(d.numberOfBatteries),
    batterySerialNumbers: list(d.batterySerialNumbers),

    photoWithCustomer: Boolean(d.photoWithCustomer),
    photoWithoutCustomer: Boolean(d.photoWithoutCustomer),
    rmsDetails: text(d.rmsDetails),
    structureDetails: text(d.structureDetails),
    earthDetails: text(d.earthDetails),

    portalUserId: text(d.portalUserId),
    portalPassword: text(d.portalPassword),

    siteInChargeName: text(d.siteInChargeName),
    teamMember1: text(d.teamMember1),
    teamMember2: text(d.teamMember2),
    teamMember3: text(d.teamMember3),
    vehicleDetails: text(d.vehicleDetails),

    transitionNote: note,
  };
}
