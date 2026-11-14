// src\app\(client)\(crm)\inventory\(components)\DispatchSlipModal.tsx

"use client";

import React, { useRef } from "react";
import { Printer, X, CheckCircle2 } from "lucide-react";

export interface DispatchSlipItem {
  id: string;
  materialName: string;
  categoryName?: string;
  brandName?: string;
  unit: string;
  issuedQty: string;
  usedQty?: string;
  returnedQty?: string;
}

export interface DispatchSlipData {
  issueNumber: string;
  issuedAt: string;
  projectCode?: string;
  projectName?: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  deliveryVehicleNo: string;
  deliveryPersonName: string;
  deliveryPersonPhone: string;
  receivedByName: string;
  receivedByPhone: string;
  remarks?: string | null;
  issuedByName?: string;
  project?: {
    projectCode?: string;
    projectName?: string;
    customer?: {
      name?: string;
      phone?: string;
      address?: string;
    };
  };
  items: DispatchSlipItem[];
}

interface DispatchSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  slipData: DispatchSlipData | null;
}

export default function DispatchSlipModal({
  isOpen,
  onClose,
  slipData,
}: DispatchSlipModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !slipData) return null;

  // Resolve values with fallback to nested structures or defaults
  const projectCode = slipData.projectCode || slipData.project?.projectCode || "—";
  const projectName = slipData.projectName || slipData.project?.projectName || "—";
  const customerName = slipData.customerName || slipData.project?.customer?.name || "—";
  const customerPhone = slipData.customerPhone || slipData.project?.customer?.phone || "";
  const siteAddress =
    slipData.deliveryAddress || slipData.project?.customer?.address || "—";

  const formattedDate = new Date(slipData.issuedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const formattedTime = new Date(slipData.issuedAt).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow pop-ups to print the dispatch slip.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Material Dispatch Slip - ${slipData.issueNumber}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            * {
              box-sizing: border-box;
            }
            body {
              font-family: Arial, Helvetica, sans-serif;
              color: #000000;
              margin: 0;
              padding: 0;
              background: #ffffff;
              font-size: 10pt;
              line-height: 1.3;
            }
            .slip-outer {
              width: 100%;
              max-width: 780px;
              margin: 0 auto;
              border: 2px solid #000000;
              padding: 14px;
              background: #ffffff;
            }
            .header-table {
              width: 100%;
              border-collapse: collapse;
              border-bottom: 2px solid #000000;
              padding-bottom: 8px;
              margin-bottom: 12px;
            }
            .brand-h1 {
              font-size: 16pt;
              font-weight: 900;
              color: #000000;
              letter-spacing: -0.3px;
              margin: 0;
              text-transform: uppercase;
            }
            .brand-h2 {
              font-size: 12pt;
              font-weight: 800;
              color: #A32D2D;
              margin: 2px 0 0 0;
              text-transform: uppercase;
            }
            .brand-sub {
              font-size: 8pt;
              font-weight: 700;
              color: #333333;
              margin-top: 2px;
            }
            .brand-address {
              font-size: 7.5pt;
              color: #555555;
              margin-top: 2px;
            }
            .memo-box {
              text-align: right;
              vertical-align: top;
            }
            .memo-title {
              font-size: 13pt;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 1px;
              border: 1px solid #000000;
              padding: 4px 10px;
              display: inline-block;
              background: #f8fafc;
              margin-bottom: 6px;
            }
            .memo-meta {
              font-size: 9pt;
              font-weight: 700;
              line-height: 1.4;
            }
            .recipient-table {
              width: 100%;
              border-collapse: collapse;
              border: 1px solid #000000;
              margin-bottom: 12px;
            }
            .recipient-table td {
              padding: 6px 10px;
              border: 1px solid #000000;
              font-size: 9.5pt;
              vertical-align: top;
            }
            .field-label {
              font-weight: 800;
              color: #000000;
              text-transform: uppercase;
              font-size: 8.5pt;
              display: inline-block;
              width: 110px;
            }
            .field-val {
              font-weight: 700;
              color: #000000;
            }
            .customer-phone {
              margin-left: 6px;
              font-weight: 400;
              color: #555555;
            }
            .material-table {
              width: 100%;
              border-collapse: collapse;
              border: 1.5px solid #000000;
              margin-bottom: 12px;
            }
            .material-table th {
              border: 1px solid #000000;
              padding: 6px 6px;
              font-size: 8.5pt;
              font-weight: 800;
              text-transform: uppercase;
              background: #f1f5f9;
              color: #000000;
            }
            .material-table td {
              border: 1px solid #000000;
              padding: 6px 8px;
              font-size: 9.5pt;
            }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .dispatch-box {
              border: 1px solid #000000;
              padding: 8px 10px;
              margin-bottom: 16px;
              font-size: 9pt;
              background: #fafafa;
            }

            .dispatch-line:last-child {
              margin-bottom: 0;
            }
            .dispatch-label {
              display: inline-block;
              width: 165px;
              white-space: nowrap;
              font-size: 9pt;
              font-weight: 800;
              text-transform: uppercase;
            }
            .dispatch-mono {
              font-family: "Courier New", monospace;
              font-size: 11pt;
              font-weight: 800;
              letter-spacing: 0.5px;
              border: 1px solid #94a3b8;
              border-radius: 3px;
              padding: 1px 6px;
              background: #ffffff;
            }
            .dispatch-value {
              font-weight: 700;
            }
            .dispatch-remarks {
              margin-top: 6px;
              padding-top: 5px;
              border-top: 1px solid #cbd5e1;
            }

            .dispatch-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 4px;
            }
            .dispatch-row:last-child {
              margin-bottom: 0;
            }
            .signature-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 10px;
              margin-top: 40px;
              page-break-inside: avoid;
            }
            .sig-cell {
              border-top: 1px solid #000000;
              padding-top: 6px;
              text-align: center;
            }
            .sig-title {
              font-size: 8.5pt;
              font-weight: 800;
              text-transform: uppercase;
            }
            .sig-subtitle {
              font-size: 7.5pt;
              color: #555555;
            }
            .doc-footer {
              margin-top: 14px;
              text-align: center;
              font-size: 7.5pt;
              color: #666666;
              border-top: 1px dashed #cccccc;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Ensure table has at least 4 rows for physical slip appearance
  const displayItems = [...slipData.items];
  const minRows = 4;
  const dummyRowCount = Math.max(0, minRows - displayItems.length);

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-3 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-4xl max-h-[94vh] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
        {/* MODAL HEADER BAR */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white m-0">
                Material Issue / Dispatch Slip
              </h3>
              <p className="text-xs text-slate-300 m-0">
                Issue No:{" "}
                <span className="font-mono font-bold text-amber-400">
                  {slipData.issueNumber}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center gap-2 transition-all cursor-pointer border-none shadow-md"
            >
              <Printer size={15} />
              Print Physical Copy
            </button>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border-none cursor-pointer transition-all"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PRINTABLE SLIP PREVIEW AREA */}
        <div className="flex-1 overflow-auto p-4 md:p-6 bg-slate-100">
          <div
            ref={printRef}
            className="slip-outer bg-white p-6 rounded-lg shadow-sm border-2 border-black max-w-3xl mx-auto"
          >
            {/* BRANDING HEADER TABLE */}
            <table className="header-table w-full border-b-2 border-black pb-2 mb-3">
              <tbody>
                <tr>
                  <td className="vertical-top">
                    <h1 className="brand-h1 text-xl font-black text-black tracking-tight m-0">
                      FUJI HI-TECH ECO LAB
                    </h1>
                    {/* <h2 className="brand-h2 text-base font-extrabold text-[#A32D2D] m-0">
                      FUJI SOLAR
                    </h2> */}
                    <div className="brand-sub text-[11px] font-bold text-slate-800 mt-0.5">
                      (Solar Products, UPS-Inverter, Servo Stabilizer & CVT)
                    </div>
                    <div className="brand-address text-[10px] text-slate-600">
                      HQ: 47, Bharathiyar 7th Street, S.S. Colony, Madurai - 625 016.
                    </div>
                    <div className="brand-address text-[10px] text-slate-600">
                      Email: info@fujisolar.in | Website: fujisolar.in
                    </div>
                    <div className="brand-address text-[10px] text-slate-600">
                      GSTIN : 33AAZPG8624M1Z0 | Ph: +91 98421 05949 | 0452 4240857.
                    </div>
                  </td>
                  <td className="memo-box text-right align-top">
                    <div className="memo-title text-xs text-black font-black uppercase tracking-wider border border-black px-3 py-1 bg-slate-100 inline-block mb-1">
                      INTERNAL MEMO
                    </div>
                    <div className="memo-meta text-xs font-bold leading-tight">
                      <div>
                        <span className="text-slate-600">No:</span>{" "}
                        <span className="font-mono text-black">
                          {slipData.issueNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600">Date:</span>{" "}
                        <span className="text-black">{formattedDate}</span>{" "}
                        <span className="text-slate-500 text-[10px]">
                          ({formattedTime})
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* CUSTOMER / RECIPIENT BOX */}
            <table className="recipient-table w-full border border-black mb-3 text-xs">
              <tbody>
                <tr>
                  <td className="w-1/2 p-2 border border-black align-top">
                    <div className="mb-1">
                      <span className="field-label font-bold text-slate-700 uppercase inline-block w-24">
                        TO:
                      </span>
                      <span className="field-val font-extrabold text-black text-sm">
                        {customerName}
                      </span>
                      {customerPhone && (
                        <span className="customer-phone text-slate-600 text-xs ml-1">
                          ({customerPhone})
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="field-label font-bold text-slate-700 uppercase inline-block w-24">
                        SITE ADDRESS:
                      </span>
                      <span className="field-val font-bold text-black">
                        {siteAddress}
                      </span>
                    </div>
                  </td>
                  <td className="w-1/2 p-2 border border-black align-top">
                    <div className="mb-1">
                      <span className="field-label font-bold text-slate-700 uppercase inline-block w-24">
                        PROJECT:
                      </span>
                      <span className="field-val font-extrabold text-black">
                        {projectName}
                      </span>
                    </div>
                    <div>
                      <span className="field-label font-bold text-slate-700 uppercase inline-block w-24">
                        PROJECT CODE:
                      </span>
                      <span className="field-val font-extrabold font-mono text-slate-900">
                        {projectCode}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* MATERIAL TABLE WITH PHYSICAL SUB-HEADERS */}
            <table className="material-table w-full border-1.5 border-black mb-3 text-xs">
              <thead>
                <tr className="bg-slate-100 text-black border-b border-black">
                  <th
                    rowSpan={2}
                    className="border border-black p-1.5 text-center w-10 font-extrabold"
                  >
                    No.
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black p-1.5 text-left font-extrabold"
                  >
                    Description of Materials
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black p-1.5 text-left w-36 font-extrabold"
                  >
                    Category / Brand
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black p-1.5 text-center w-20 font-extrabold"
                  >
                    Unit Price
                  </th>
                  <th
                    colSpan={3}
                    className="border border-black p-1 text-center font-extrabold bg-slate-200"
                  >
                    QUANTITY
                  </th>
                </tr>
                <tr className="bg-slate-100 text-black border-b border-black">
                  <th className="border border-black p-1 text-center w-18 font-extrabold">
                    ISSUE <span className="font-normal">(quantity / kg)</span>
                  </th>
                  <th className="border border-black p-1 text-center w-18 font-extrabold">
                    RETURN
                  </th>
                  <th className="border border-black p-1 text-center w-18 font-extrabold">
                    USAGE
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayItems.map((item, idx) => (
                  <tr key={item.id || idx} className="border-b border-black">
                    <td className="border border-black p-1.5 text-center font-bold text-slate-800">
                      {idx + 1}
                    </td>
                    <td className="border border-black p-1.5 font-bold text-black">
                      {item.materialName}
                    </td>
                    <td className="border border-black p-1.5 text-slate-700 font-medium">
                      {item.categoryName || "General"}{" "}
                      {item.brandName ? `(${item.brandName})` : ""}
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-500 font-mono">
                      —
                    </td>
                    <td className="border border-black p-1.5 text-center font-extrabold text-black font-mono bg-amber-50/50">
                      {item.issuedQty} {item.unit}
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-400 font-mono">
                      {item.returnedQty && Number(item.returnedQty) > 0
                        ? `${item.returnedQty} ${item.unit}`
                        : "—"}
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-400 font-mono">
                      {item.usedQty && Number(item.usedQty) > 0
                        ? `${item.usedQty} ${item.unit}`
                        : "—"}
                    </td>
                  </tr>
                ))}

                {/* DUMMY PADDING ROWS FOR PHYSICAL SLIP FORM APPEARANCE */}
                {Array.from({ length: dummyRowCount }).map((_, idx) => (
                  <tr key={`dummy-${idx}`} className="border-b border-black h-7">
                    <td className="border border-black p-1.5 text-center text-slate-300">
                      {displayItems.length + idx + 1}
                    </td>
                    <td className="border border-black p-1.5"></td>
                    <td className="border border-black p-1.5"></td>
                    <td className="border border-black p-1.5 text-center text-slate-300">
                      —
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-300">
                      —
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-300">
                      —
                    </td>
                    <td className="border border-black p-1.5 text-center text-slate-300">
                      —
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* DISPATCH THROUGH LOGISTICS SECTION */}
            {/* <div className="dispatch-box border border-black p-2.5 bg-slate-50 mb-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-black uppercase mr-1">
                    DISPATCH THROUGH:
                  </span>
                  <span className="font-mono font-extrabold text-black text-sm bg-white px-2 py-0.5 border border-slate-400 rounded">
                    {slipData.deliveryVehicleNo}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 uppercase mr-1">DRIVER:</span>
                  <span className="font-bold text-black">
                    {slipData.deliveryPersonName} ({slipData.deliveryPersonPhone})
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 uppercase mr-1">
                    RECEIVER:
                  </span>
                  <span className="font-bold text-black">
                    {slipData.receivedByName} ({slipData.receivedByPhone})
                  </span>
                </div>
              </div>

              {slipData.remarks && (
                <div className="mt-1.5 pt-1 border-t border-slate-300 text-[11px]">
                  <span className="font-bold text-slate-600 uppercase mr-1">
                    REMARKS:
                  </span>
                  <span className="font-medium text-slate-900">{slipData.remarks}</span>
                </div>
              )}
            </div> */}
            <div className="dispatch-box border border-black p-2.5 bg-slate-50 mb-3 text-xs">
              <div className="dispatch-line mb-1">
                <span className="dispatch-label inline-block w-36 font-extrabold uppercase text-black">
                  Dispatch Through:
                </span>
                <span className="dispatch-value dispatch-mono font-mono font-extrabold text-black text-sm bg-white px-2 py-0.5 border border-slate-400 rounded">
                  {slipData.deliveryVehicleNo}
                </span>
              </div>

              <div className="dispatch-line mb-1">
                <span className="dispatch-label inline-block w-36 font-bold uppercase text-slate-700">
                  Driver:
                </span>
                <span className="dispatch-value font-bold text-black">
                  {slipData.deliveryPersonName} ({slipData.deliveryPersonPhone})
                </span>
              </div>

              <div className="dispatch-line mb-1">
                <span className="dispatch-label inline-block w-36 font-bold uppercase text-slate-700">
                  Receiver:
                </span>
                <span className="dispatch-value font-bold text-black">
                  {slipData.receivedByName} ({slipData.receivedByPhone})
                </span>
              </div>

              {slipData.remarks && (
                <div className="dispatch-line dispatch-remarks mt-1.5 pt-1 border-t border-slate-300 text-[11px]">
                  <span className="dispatch-label inline-block w-36 font-bold uppercase text-slate-600">
                    Remarks:
                  </span>
                  <span className="dispatch-value font-medium text-slate-900">
                    {slipData.remarks}
                  </span>
                </div>
              )}
            </div>

            {/* SIGNATURE SECTION */}
            <div className="signature-grid grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10 pt-2">
              <div className="sig-cell border-t border-black pt-1.5 text-center">
                <div className="sig-title font-extrabold text-xs text-black">
                  Prepared By
                </div>
                <div className="sig-subtitle text-[10px] text-slate-600">
                  {slipData.issuedByName || "Warehouse Manager"}
                </div>
              </div>
              <div className="sig-cell border-t border-black pt-1.5 text-center">
                <div className="sig-title font-extrabold text-xs text-black">
                  Driver Signature
                </div>
                <div className="sig-subtitle text-[10px] text-slate-600">
                  Transport Representative
                </div>
              </div>
              <div className="sig-cell border-t border-black pt-1.5 text-center">
                <div className="sig-title font-extrabold text-xs text-black">
                  Party signature
                </div>
                <div className="sig-subtitle text-[10px] text-slate-600">
                  Person at site
                  {/* {slipData.issuedByName || "Warehouse Manager"} */}
                </div>
              </div>
              <div className="sig-cell border-t border-black pt-1.5 text-center">
                <div className="sig-title font-extrabold text-xs text-black">
                  Authorized Signature
                </div>
                <div className="sig-subtitle text-[10px] text-slate-600">
                  Fuji Solar Official
                </div>
              </div>
            </div>

            <div className="doc-footer text-center text-[9px] text-slate-500 border-t border-slate-300 mt-4 pt-1">
              Official Physical Material Dispatch Slip — Fuji Solar / Fuji Hi-Tech Eco Lab
              Internal Document
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 font-medium">
            Print physical copy to hand to delivery driver upon material dispatch.
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all cursor-pointer bg-white"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border-none shadow-md"
            >
              <Printer size={14} />
              Print Slip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
