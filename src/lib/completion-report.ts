/* eslint-disable @typescript-eslint/no-explicit-any */

// const text = (v: any) => (v && String(v).trim() ? String(v).trim() : null);
// const list = (v: any) =>
//   Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : [];
// const int = (v: any) => {
//   const n = parseInt(String(v), 10);
//   return Number.isNaN(n) ? null : n;
// };

// export function validateCompletionReport(d: any) {
//   if (!d) return "Project completion report is required.";
//   if (!String(d.customerName || "").trim()) return "Customer Name is required.";
//   if (!String(d.mobileNumber || "").trim()) return "Mobile Number is required.";
//   if (!String(d.capacity || "").trim()) return "Capacity is required.";
//   if (!String(d.systemType || "").trim()) return "System Type is required.";
//   if (!d.installationDate || isNaN(new Date(d.installationDate).getTime()))
//     return "A valid Installation Date is required.";
//   return null;
// }

// export function buildCompletionReportData(d: any, note: string) {
//   return {
//     customerName: String(d.customerName).trim(),
//     address: text(d.address),
//     mobileNumber: String(d.mobileNumber).trim(),
//     clientSignature: text(d.clientSignature),
//     capacity: String(d.capacity).trim(),
//     installationDate: new Date(d.installationDate),
//     serviceConnectionNo: text(d.serviceConnectionNo),
//     invoiceNumber: text(d.invoiceNumber),
//     serviceTariff: text(d.serviceTariff),

//     systemType: text(d.systemType) || "ONGRID",
//     systemMake: text(d.systemMake),
//     systemCapacity: text(d.systemCapacity) || String(d.capacity).trim(),
//     totalPanels: int(d.totalPanels),
//     panelSerialNumbers: list(d.panelSerialNumbers),
//     seriesConfiguration: text(d.seriesConfiguration),
//     parallelConfiguration: text(d.parallelConfiguration),

//     inverterMakeModel: text(d.inverterMakeModel),
//     inverterCapacity: text(d.inverterCapacity),
//     dcCableSpec: text(d.dcCableSpec),
//     acCableSpec: text(d.acCableSpec),
//     numberOfMppt: text(d.numberOfMppt),
//     voc: text(d.voc),
//     vmp: text(d.vmp),
//     maxCurrentAc: text(d.maxCurrentAc),
//     maxCurrentDc: text(d.maxCurrentDc),
//     phase: text(d.phase),
//     vac: text(d.vac),
//     inverterSerialNumbers: list(d.inverterSerialNumbers),

//     batteryMake: text(d.batteryMake),
//     batteryCapacity: text(d.batteryCapacity),
//     numberOfBatteries: int(d.numberOfBatteries),
//     batterySerialNumbers: list(d.batterySerialNumbers),

//     photoWithCustomer: Boolean(d.photoWithCustomer),
//     photoWithoutCustomer: Boolean(d.photoWithoutCustomer),
//     rmsDetails: text(d.rmsDetails),
//     structureDetails: text(d.structureDetails),
//     earthDetails: text(d.earthDetails),

//     portalUserId: text(d.portalUserId),
//     portalPassword: text(d.portalPassword),

//     siteInChargeName: text(d.siteInChargeName),
//     teamMember1: text(d.teamMember1),
//     teamMember2: text(d.teamMember2),
//     teamMember3: text(d.teamMember3),
//     vehicleDetails: text(d.vehicleDetails),

//     transitionNote: note,
//   };
// }

/* eslint-disable @typescript-eslint/no-explicit-any */

const text = (v: any) => (v && String(v).trim() ? String(v).trim() : null);
const list = (v: any) =>
  Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : [];
const int = (v: any) => {
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? null : n;
};
const date = (v: any) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const ymd = (v: Date | null | undefined) =>
  v ? v.toISOString().split("T")[0] : "";

// Used when SAVING the report (draft or final)
export function validateCompletionReport(d: any) {
  if (!d) return "Project completion report is required.";
  if (!String(d.customerName || "").trim()) return "Customer Name is required.";
  if (!String(d.mobileNumber || "").trim()) return "Mobile Number is required.";
  if (!String(d.capacity || "").trim()) return "Capacity is required.";
  if (!String(d.systemType || "").trim()) return "System Type is required.";
  if (!date(d.installationDate))
    return "A valid Installation Date is required.";

  const start = date(d.projectStartDate);
  const end = date(d.projectEndDate);
  if (start && end && end < start) {
    return "Project End Date cannot be before Project Start Date.";
  }

  return null;
}

// Used when COMPLETING the project: the saved report must have both dates
export function getReportReadyError(report: any) {
  if (!report)
    return "Fill and save the Project Completion Report before completing.";
  if (!report.projectStartDate)
    return "Project Start Date is required in the report.";
  if (!report.projectEndDate)
    return "Project End Date is required in the report.";
  return null;
}

export function buildCompletionReportData(d: any, note?: string) {
  return {
    customerName: String(d.customerName).trim(),
    address: text(d.address),
    mobileNumber: String(d.mobileNumber).trim(),
    clientSignature: text(d.clientSignature),
    capacity: String(d.capacity).trim(),
    installationDate: new Date(d.installationDate),
    projectStartDate: date(d.projectStartDate),
    projectEndDate: date(d.projectEndDate),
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

    portalName: text(d.portalName),
    portalUserId: text(d.portalUserId),
    portalPassword: text(d.portalPassword),

    siteInChargeName: text(d.siteInChargeName),
    teamMember1: text(d.teamMember1),
    teamMember2: text(d.teamMember2),
    teamMember3: text(d.teamMember3),
    vehicleDetails: text(d.vehicleDetails),

    // only set when a note is given
    ...(note ? { transitionNote: note } : {}),
  };
}

// Database row -> form values (null becomes "")
export function reportToForm(r: any) {
  const form: Record<string, any> = {};

  for (const [key, value] of Object.entries(r)) {
    form[key] = value ?? "";
  }

  form.installationDate = ymd(r.installationDate);
  form.projectStartDate = ymd(r.projectStartDate);
  form.projectEndDate = ymd(r.projectEndDate);
  form.totalPanels = r.totalPanels === null ? "" : String(r.totalPanels);
  form.numberOfBatteries =
    r.numberOfBatteries === null ? "" : String(r.numberOfBatteries);

  // the form needs at least one empty box in each serial list
  form.panelSerialNumbers = r.panelSerialNumbers.length
    ? r.panelSerialNumbers
    : [""];
  form.inverterSerialNumbers = r.inverterSerialNumbers.length
    ? r.inverterSerialNumbers
    : [""];
  form.batterySerialNumbers = r.batterySerialNumbers.length
    ? r.batterySerialNumbers
    : [""];

  // the signature image is large and the canvas can't show it, so don't send it back
  form.clientSignature = "";

  return form;
}
