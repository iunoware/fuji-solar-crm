/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { X } from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { useRef } from "react";

export type CompletionReportValues = Record<string, any>;

type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date";
  required?: boolean;
  options?: { value: string; label: string }[];
};

type Section = {
  title: string;
  fields: Field[];
  extra?: "panels" | "inverters" | "batteries" | "checklist";
  batteryOnly?: boolean;
};

const SECTIONS: Section[] = [
  {
    title: "Customer Details",
    fields: [
      { key: "customerName", label: "Customer Name", required: true },
      { key: "mobileNumber", label: "Mobile Number", required: true },
      {
        key: "installationDate",
        label: "Installation Date",
        type: "date",
        required: true,
      },
      {
        key: "projectStartDate",
        label: "Project Start Date",
        type: "date",
        required: true,
      },
      {
        key: "projectEndDate",
        label: "Project End Date",
        type: "date",
        required: true,
      },
      { key: "address", label: "Address" },
      { key: "capacity", label: "Capacity", required: true },
      { key: "serviceConnectionNo", label: "Service Connection Number & Type" },
      { key: "invoiceNumber", label: "Invoice Number" },
      { key: "serviceTariff", label: "Service Tariff" },
    ],
  },
  {
    title: "Solar System Details",
    extra: "panels",
    fields: [
      {
        key: "systemType",
        label: "System Type",
        required: true,
        options: [
          { value: "ONGRID", label: "ON GRID" },
          { value: "OFFGRID", label: "OFF GRID" },
          { value: "HYBRID", label: "HYBRID" },
          { value: "SOLAR_WATER_PUMP", label: "SOLAR WATER PUMP" },
        ],
      },
      { key: "systemMake", label: "System / Panel Make & Type" },
      { key: "systemCapacity", label: "System Capacity" },
      { key: "totalPanels", label: "Total Number of Panels", type: "number" },
      { key: "seriesConfiguration", label: "Series Configuration" },
      { key: "parallelConfiguration", label: "Parallel Configuration" },
    ],
  },
  {
    title: "Inverter Details",
    extra: "inverters",
    fields: [
      { key: "inverterMakeModel", label: "Inverter Make & Model" },
      { key: "inverterCapacity", label: "Inverter Capacity" },
      { key: "numberOfMppt", label: "Number of MPPT" },
      { key: "maxCurrentAc", label: "Max Current (AC)" },
      { key: "maxCurrentDc", label: "Max Current (DC)" },
      { key: "vac", label: "VAC (Voltage AC)" },
      { key: "dcCableSpec", label: "DC Cable Spec" },
      { key: "acCableSpec", label: "AC Cable Spec" },
      {
        key: "phase",
        label: "Phase",
        options: [
          { value: "1PH", label: "1 Phase (1PH)" },
          { value: "3PH", label: "3 Phase (3PH)" },
        ],
      },
      { key: "voc", label: "Voc (Open Circuit Voltage)" },
      { key: "vmp", label: "Vmp (Max Power Voltage)" },
    ],
  },
  {
    title: "Battery Details (Off Grid / Hybrid)",
    batteryOnly: true,
    extra: "batteries",
    fields: [
      { key: "batteryMake", label: "Battery Make" },
      { key: "batteryCapacity", label: "Battery Capacity" },
      {
        key: "numberOfBatteries",
        label: "Number of Batteries",
        type: "number",
      },
    ],
  },
  {
    title: "Installation Checklist",
    extra: "checklist",
    fields: [
      { key: "rmsDetails", label: "RMS Details" },
      { key: "structureDetails", label: "Structure Details" },
      { key: "earthDetails", label: "Earth Details" },
    ],
  },
  {
    title: "Monitoring Portal Credentials",
    fields: [
      { key: "portalName", label: "Portal Name" },
      { key: "portalUserId", label: "Portal User ID" },
      { key: "portalPassword", label: "Portal Password" },
    ],
  },
  {
    title: "Site Team Details",
    fields: [
      { key: "siteInChargeName", label: "Site In-Charge Name" },
      { key: "teamMember1", label: "Team Member 1" },
      { key: "teamMember2", label: "Team Member 2" },
      { key: "teamMember3", label: "Team Member 3" },
      { key: "vehicleDetails", label: "Vehicle Details" },
    ],
  },
];

const inputClass =
  "w-full min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-[#1d6fa4] bg-white text-slate-900 font-medium disabled:bg-slate-100 disabled:text-slate-500";
const labelClass =
  "text-[10px] font-bold text-slate-400 uppercase tracking-wider break-words";

// Starting values when the form opens (filled from the project)
export function makeInitialReport(p: {
  name: string;
  phone: string;
  address: string | null;
  systemKw: number;
}) {
  const kw = `${p.systemKw} kW`;

  return {
    customerName: p.name,
    mobileNumber: p.phone,
    address: p.address ?? "",
    capacity: kw,
    installationDate: new Date().toISOString().split("T")[0],
    projectStartDate: "",
    projectEndDate: "",
    serviceConnectionNo: "",
    invoiceNumber: "",
    serviceTariff: "Residential",
    systemType: "ONGRID",
    systemMake: "",
    systemCapacity: kw,
    totalPanels: "",
    seriesConfiguration: "",
    parallelConfiguration: "",
    inverterMakeModel: "",
    inverterCapacity: kw,
    dcCableSpec: "4 sq mm Twin Core Solar Cable",
    acCableSpec: "6 sq mm 4 Core Armoured Cable",
    numberOfMppt: "2",
    voc: "",
    vmp: "",
    maxCurrentAc: "",
    maxCurrentDc: "",
    phase: "1PH",
    vac: "230V",
    batteryMake: "",
    batteryCapacity: "",
    numberOfBatteries: "",
    photoWithCustomer: true,
    photoWithoutCustomer: true,
    rmsDetails: "Installed & RMS Active",
    structureDetails: "GI Structure Mounted & Anchored",
    earthDetails: "Dual Earth Pit & Lightning Arrester Done",
    portalName: "",
    portalUserId: "",
    portalPassword: "",
    siteInChargeName: "",
    teamMember1: "",
    teamMember2: "",
    teamMember3: "",
    vehicleDetails: "",
    panelSerialNumbers: [""] as string[],
    inverterSerialNumbers: [""] as string[],
    batterySerialNumbers: [""] as string[],
  };
}

function SerialList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className={labelClass}>{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="shrink-0 cursor-pointer border-none bg-transparent text-[10px] font-bold text-[#1d6fa4] hover:underline"
        >
          + Add
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <div key={i} className="flex min-w-0 items-center gap-1">
            <input
              value={item}
              placeholder={`#${i + 1}`}
              onChange={(e) =>
                onChange(items.map((x, j) => (j === i ? e.target.value : x)))
              }
              className={inputClass}
            />
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(items.filter((_, j) => j !== i))}
                className="shrink-0 cursor-pointer border-none bg-transparent p-1 text-slate-400 hover:text-red-500"
                aria-label="Remove item"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CompletionReportForm({
  values,
  onChange,
  readOnly = false,
  hasSignature = false,
}: {
  values: CompletionReportValues;
  onChange: (next: CompletionReportValues) => void;
  readOnly?: boolean;
  hasSignature?: boolean;
}) {
  const set = (key: string, value: any) =>
    onChange({ ...values, [key]: value });
  const isBatterySystem =
    values.systemType === "OFFGRID" || values.systemType === "HYBRID";
  const signatureRef = useRef<SignatureCanvas>(null);

  // Only the sections that are shown get a number
  const visibleSections = SECTIONS.filter(
    (s) => !s.batteryOnly || isBatterySystem,
  );

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
      <h4 className="m-0 text-sm font-bold text-slate-900 wrap-break-word">
        Project Completion Report
      </h4>

      <fieldset
        disabled={readOnly}
        className="m-0 min-w-0 space-y-5 border-none p-0"
      >
        {visibleSections.map((section, index) => (
          <div
            key={section.title}
            className="space-y-3 border-b border-slate-200 pb-4"
          >
            <h5 className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#1d6fa4] wrap-break-word">
              {index + 1}. {section.title}
            </h5>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.fields.map((f) => (
                <label key={f.key} className="flex min-w-0 flex-col gap-1">
                  <span className={labelClass}>
                    {f.label}{" "}
                    {f.required && <span className="text-red-500">*</span>}
                  </span>

                  {f.options ? (
                    <select
                      value={values[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      className={inputClass}
                    >
                      {f.options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type || "text"}
                      value={values[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      className={inputClass}
                    />
                  )}
                </label>
              ))}
            </div>

            {section.extra === "panels" && (
              <SerialList
                label="Panel Serial Numbers"
                items={values.panelSerialNumbers}
                onChange={(items) => set("panelSerialNumbers", items)}
              />
            )}

            {section.extra === "inverters" && (
              <SerialList
                label="Inverter Serial Numbers"
                items={values.inverterSerialNumbers}
                onChange={(items) => set("inverterSerialNumbers", items)}
              />
            )}

            {section.extra === "batteries" && (
              <SerialList
                label="Battery Serial Numbers"
                items={values.batterySerialNumbers}
                onChange={(items) => set("batterySerialNumbers", items)}
              />
            )}

            {section.extra === "checklist" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(values.photoWithCustomer)}
                    onChange={(e) => set("photoWithCustomer", e.target.checked)}
                    className="mt-0.5 shrink-0"
                  />
                  <span className="wrap-break-word">
                    System photo with customer verified
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(values.photoWithoutCustomer)}
                    onChange={(e) =>
                      set("photoWithoutCustomer", e.target.checked)
                    }
                    className="mt-0.5 shrink-0"
                  />
                  <span className="wrap-break-word">
                    System photo without customer
                  </span>
                </label>
              </div>
            )}
          </div>
        ))}
      </fieldset>

      {/* CLIENT DIGITAL SIGNATURE (hidden when the report is locked) */}
      {!readOnly && (
        <div className="space-y-3 border-b border-slate-200 pb-4">
          <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#1d6fa4]">
            {visibleSections.length + 1}. Client Acknowledgement & Digital
            Signature (Optional)
          </h5>

          <p className="text-xs text-slate-500">
            I acknowledge that the solar installation has been completed and the
            system has been handed over.
          </p>

          {hasSignature && (
            <p className="text-xs font-semibold text-emerald-700">
              A signature is already saved. Draw a new one only if you want to
              replace it.
            </p>
          )}

          <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white">
            <SignatureCanvas
              ref={signatureRef}
              penColor="black"
              canvasProps={{
                className: "block w-full",
                style: {
                  width: "100%",
                  height: "160px",
                  display: "block",
                  touchAction: "none",
                },
              }}
              onEnd={() => {
                if (signatureRef.current && !signatureRef.current.isEmpty()) {
                  set(
                    "clientSignature",
                    signatureRef.current.toDataURL("image/png"),
                  );
                }
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              signatureRef.current?.clear();
              set("clientSignature", "");
            }}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Clear Signature
          </button>
        </div>
      )}
    </div>
  );
}
