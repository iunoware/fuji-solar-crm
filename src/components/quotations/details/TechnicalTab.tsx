"use client";

import {
  Cpu,
  Layers,
  Activity,
  Droplet,
  Compass,
  Lightbulb,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { formatEnergyRate, formatRupees } from "@/lib/commercial-engine";
import { formatEbBillAfterSolar } from "@/lib/docx-engine/mapper";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface TechnicalTabProps {
  quotation: any;
}

export default function TechnicalTab({ quotation }: TechnicalTabProps) {
  const category = quotation.category || "Solar System";

  return (
    <div className="flex flex-col gap-5">
      {/* 1. SOLAR SYSTEM SPECIFICATIONS */}
      {category === "Solar System" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-200">
          {/* Card A: PV System Components */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
              <Cpu size={13} className="text-[#1d6fa4]" />
              Solar PV System & Specs
            </h3>

            <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  System Size Capacity
                </span>
                <span className="font-extrabold text-[#1d6fa4] text-sm mt-1">
                  {quotation.systemSizeKw
                    ? `${quotation.systemSizeKw} kW`
                    : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Panel Brand / Watts
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.panelBrand && quotation.panelWattage
                    ? `${quotation.panelBrand} (${quotation.panelWattage}W)`
                    : quotation.panelBrand
                      ? quotation.panelBrand
                      : quotation.panelWattage
                        ? `${quotation.panelWattage}W`
                        : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  PV Panels Quantity
                </span>
                <span className="font-bold text-slate-850 mt-1">
                  {quotation.panelQuantity
                    ? `${quotation.panelQuantity} Panels`
                    : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Inverter Brand & Model
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.inverterBrand || quotation.inverterModel
                    ? `${quotation.inverterBrand || ""} ${quotation.inverterModel || ""}`.trim()
                    : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5 col-span-2">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Mounting Structure Bracket
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.structureType || "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Battery Backup
                </span>
                <span className="font-semibold text-slate-850 mt-1">
                  {quotation.variant === "On Grid"
                    ? "No Battery (On-Grid System)"
                    : quotation.batteryMake || quotation.batteryDescription
                      ? `${quotation.batteryMake || "Included"}${
                          quotation.batteryQuantity
                            ? ` (${quotation.batteryQuantity} Nos.)`
                            : ""
                        }`
                      : quotation.batteryIncluded
                        ? "Included"
                        : "No Battery"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Tariff Category
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.tariff || "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  EB Consumer Number
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.ebNumber || "—"}
                </span>
              </div>

              {/* {Boolean(
                (
                  quotation.ebSanctionNotes ||
                  quotation.ebSanctionLeft ||
                  (quotation.ebSanctionRight && quotation.ebSanctionRight !== "NO"
                    ? quotation.ebSanctionRight
                    : "")
                )?.trim()
              ) && ( */}
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  EB Sanction Notes
                </span>
                <span className="font-semibold text-slate-800 mt-1 whitespace-pre-line">
                  {/* {quotation.ebSanctionNotes ||
                      quotation.ebSanctionLeft || */}
                  {quotation.ebSanctionLeft} / {quotation.ebSanctionRight}
                </span>
              </div>
              {/* )} */}

              {/* {quotation.exportConfiguration && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                    Export Configuration
                  </span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {quotation.exportConfiguration}
                    {quotation.exportConfiguration === "Zero Export" &&
                      quotation.zeroExportDevice && (
                        <span className="text-[10.5px] font-bold text-amber-700 ml-1">
                          ({quotation.zeroExportDevice})
                        </span>
                      )}
                  </span>
                </div>
              )} */}
              {quotation.customerType === "Commercial" &&
                quotation.exportConfiguration && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                      Export Configuration
                    </span>
                    <span className="font-semibold text-slate-800 mt-1">
                      {quotation.exportConfiguration}
                      {quotation.exportConfiguration === "Zero Export" &&
                        quotation.zeroExportDevice && (
                          <span className="text-[10.5px] font-bold text-amber-700 ml-1">
                            ({quotation.zeroExportDevice})
                          </span>
                        )}
                    </span>
                  </div>
                )}

              {quotation.ebSanctionUpgradeRequired && (
                <div className="flex flex-col gap-0.5 col-span-2 bg-sky-50/70 p-2.5 rounded-lg border border-sky-200">
                  <span className="text-[10px] uppercase font-bold text-sky-800 leading-none">
                    EB Sanction Load Upgrade
                  </span>
                  <span className="font-bold text-slate-900 mt-1 text-xs">
                    Upgrade Required: {quotation.currentEbSanctionedLoad ?? "—"}{" "}
                    kW → {quotation.requiredEbSanctionedLoad ?? "—"} kW
                    {Number(quotation.sanctionLoadUpgradeFee) > 0 && (
                      <span className="text-sky-700 font-extrabold ml-2">
                        (Approx Fee:{" "}
                        {formatRupees(Number(quotation.sanctionLoadUpgradeFee))}
                        )
                      </span>
                    )}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Required Space
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.requiredSpace || "—"}
                </span>
              </div>

              {(quotation.schemeType || quotation.reference) && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                    Scheme & Reference
                  </span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {[quotation.schemeType, quotation.reference]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Card B: Generation & ROI estimates */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
              <Activity size={13} className="text-[#1d6fa4]" />
              Estimated Projections & Yield
            </h3>

            <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Forecasted Solar Generation per Annum
                </span>
                <span className="font-extrabold text-emerald-700 text-sm mt-1">
                  {quotation.annualGeneration
                    ? `${Number(quotation.annualGeneration).toLocaleString("en-IN")} kWh`
                    : "—"}
                </span>
              </div>

              {Number(quotation.dailyGenerationPerKw) > 0 && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                    Daily Generation per kW
                  </span>
                  <span className="font-extrabold text-slate-900 text-xs mt-1">
                    {quotation.dailyGenerationPerKw} Units/day
                  </span>
                </div>
              )}

              {Number(quotation.energyRatePerAnnum || quotation.energyRate) >
                0 && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                    Energy Rate for Generation
                  </span>
                  <span className="font-extrabold text-slate-900 text-xs mt-1">
                    {formatEnergyRate(
                      quotation.energyRatePerAnnum || quotation.energyRate,
                    )}{" "}
                    / Unit
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Forecasted Payback
                </span>
                <span className="font-bold text-slate-850 mt-1">
                  {quotation.forecastedPaybackMonths
                    ? `${quotation.forecastedPaybackMonths} Months`
                    : quotation.paybackPeriod
                      ? `${quotation.paybackPeriod} Months`
                      : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Forecasted Plant Life
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.plantLife ? `${quotation.plantLife} Years` : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  {quotation.customerType === "Commercial" ||
                  quotation.companyName
                    ? "Forecasted Monthly EB Savings"
                    : "Estimated Monthly Savings"}
                </span>
                <span className="font-bold text-slate-850 mt-1">
                  {formatRupees(Number(quotation.monthlySavings || 0))}
                </span>
              </div>

              {quotation.customerType !== "Commercial" &&
                !quotation.companyName &&
                quotation.ebBillBeforeSolar != null && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                      EB Bill Before Solar
                    </span>
                    <span className="font-semibold text-slate-800 mt-1">
                      {formatRupees(Number(quotation.ebBillBeforeSolar))}
                    </span>
                  </div>
                )}

              {quotation.ebBillAfterSolar && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                    EB Bill After Solar
                  </span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {formatEbBillAfterSolar(quotation.ebBillAfterSolar)}
                  </span>
                </div>
              )}

              {/* Client & Scope of Work */}
              <div className="flex flex-col gap-1.5 col-span-2 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  COMPANY&apos;S SCOPE of Work & Approvals
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    {quotation.acCableScope ? (
                      <CheckCircle2 size={13} className="text-amber-600" />
                    ) : (
                      <CheckCircle2 size={13} className="text-emerald-600" />
                    )}
                    <span>
                      AC Cabling:{" "}
                      <strong>
                        {quotation.acCableScope ? "Client Scope" : "Included"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>
                      Govt Approval:{" "}
                      <strong>
                        {quotation.governmentApproval ||
                          (quotation.govtApprovalScope
                            ? "Client Scope"
                            : "Included")}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>
                      Civil Works:{" "}
                      <strong>
                        {quotation.civilWork ||
                          quotation.includingCivilWork ||
                          "Included"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    {quotation.wifiScope ? (
                      <CheckCircle2 size={13} className="text-amber-600" />
                    ) : (
                      <CheckCircle2 size={13} className="text-emerald-600" />
                    )}
                    <span>
                      WiFi / Dongle:{" "}
                      <strong>
                        {quotation.wifiScope ? "Client Scope" : "Included"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    {quotation.unloadingScope ? (
                      <CheckCircle2 size={13} className="text-amber-600" />
                    ) : (
                      <CheckCircle2 size={13} className="text-emerald-600" />
                    )}
                    <span>
                      Site Unloading:{" "}
                      <strong>
                        {quotation.unloadingScope ? "Client Scope" : "Included"}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Warranties */}
              <div className="flex flex-col gap-0.5 col-span-2 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Warranty Coverage Details
                </span>
                <span className="font-semibold text-sky-700 mt-1">
                  {[
                    quotation.inverterWarranty &&
                      `Inverter: ${quotation.inverterWarranty}`,
                    quotation.moduleProductWarranty &&
                      `Module Product: ${quotation.moduleProductWarranty}`,
                    quotation.modulePerformanceWarranty &&
                      `Performance: ${quotation.modulePerformanceWarranty}`,
                  ]
                    .filter(Boolean)
                    .join(" • ") || "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SOLAR WATER HEATER SPECIFICATIONS */}
      {category === "Solar Water Heater" && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <Droplet size={13} className="text-[#1d6fa4]" />
            Solar Water Heater Assembly Specs
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-4 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Storage Tank Capacity
              </span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">
                {quotation.capacityLpd
                  ? `${quotation.capacityLpd} LPD`
                  : quotation.heaterCapacity || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Water Heater Type
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.waterHeaterType || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Inner Tank Material
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.innerTankMaterial || quotation.tankType || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Outer Tank Material & Finish
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {[quotation.outerTankMaterial, quotation.outerFinishColor]
                  .filter(Boolean)
                  .join(" - ") || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Insulation
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.insulation || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Supporting Stand Frame
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.standFrame || quotation.standMaterial || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Collector Type & Tubes
              </span>
              <span className="font-semibold text-slate-850 mt-1">
                {quotation.numberOfTubes
                  ? `${quotation.numberOfTubes} Tubes (${
                      quotation.tubeDimensions || "58/1800mm"
                    })`
                  : quotation.collectorType || quotation.tubeType || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Backup Heating Coil
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.heatingCoil && quotation.heatingCoil !== "N/A"
                  ? `${quotation.heatingCoil}${
                      quotation.heatingCoilKw
                        ? ` (${quotation.heatingCoilKw} kW)`
                        : ""
                    }`
                  : quotation.backupHeater &&
                      !quotation.backupHeater.includes("No Backup")
                    ? quotation.backupHeater
                    : "None (Standard Solar Heating)"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Overall Warranty
              </span>
              <span className="font-bold text-sky-700 mt-1">
                {quotation.waterHeaterWarranty ||
                  quotation.heaterWarranty ||
                  quotation.warranty ||
                  "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Space Occupied / Required
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.spaceOccupied || quotation.spaceRequired || "—"}
              </span>
            </div>

            {quotation.workingPressure && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Working / Rated Pressure
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.workingPressure}
                  {quotation.ratedPressure
                    ? ` (Rated: ${quotation.ratedPressure})`
                    : ""}
                </span>
              </div>
            )}

            {quotation.deliveryTerms && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Delivery Terms
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.deliveryTerms}
                </span>
              </div>
            )}

            {/* Scope / Plumbing */}
            {quotation.necessaryPlumingWorks && (
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Necessary Plumbing Works
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.necessaryPlumingWorks}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. SOLAR WATER PUMP SPECIFICATIONS */}
      {category === "Solar Water Pump" && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <Compass size={13} className="text-[#1d6fa4]" />
            Solar Water Pump Technical Specifications
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-4 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Pump Capacity & Phase
              </span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">
                {quotation.pumpCapacity || "—"}{" "}
                {quotation.phaseConnection
                  ? `— ${quotation.phaseConnection}`
                  : ""}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Pump Head / Height
              </span>
              <span className="font-bold text-slate-800 mt-1">
                {quotation.pumpHead ||
                  (quotation.headInMeters
                    ? `${quotation.headInMeters} Meters`
                    : "—")}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Pump Type & Motor
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {[
                  quotation.pumpType,
                  quotation.motorRatingHp && `${quotation.motorRatingHp} HP`,
                ]
                  .filter(Boolean)
                  .join(" - ") || "—"}
              </span>
            </div>

            {quotation.dischargeLpd && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Daily Discharge (LPD)
                </span>
                <span className="font-bold text-slate-850 mt-1">
                  {Number(quotation.dischargeLpd).toLocaleString("en-IN")} LPD
                </span>
              </div>
            )}

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Solar Panels (Wp × Qty)
              </span>
              <span className="font-bold text-slate-850 mt-1">
                {quotation.panelWattage && quotation.panelQuantity
                  ? `${quotation.panelWattage} Wp × ${quotation.panelQuantity} Nos.`
                  : quotation.panelWattage
                    ? `${quotation.panelWattage} Wp`
                    : "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Total Panel Capacity
              </span>
              <span className="font-extrabold text-sky-700 mt-1">
                {quotation.pvModuleCapacity ||
                  (quotation.panelWattage && quotation.panelQuantity
                    ? `${quotation.panelWattage * quotation.panelQuantity} Wp`
                    : "—")}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Controller Type
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.controllerType || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                G.I. Structure Specs
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.giStructureHeight || "—"}
                {quotation.giStructureSets
                  ? ` (${quotation.giStructureSets} Sets)`
                  : ""}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Civil & Plumbing Scope
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                Civil: {quotation.civilScope || "Included"}
                {quotation.plumbingScope
                  ? ` • Plumbing: ${quotation.plumbingScope}`
                  : ""}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Time Required
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.timeRequired || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Space Required
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.spaceRequired || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Pump Warranty
              </span>
              <span className="font-bold text-sky-700 mt-1">
                {quotation.pumpWarranty || quotation.warranty || "—"}
              </span>
            </div>

            {/* Scope / Notes Box */}
            {quotation.unitConsists && (
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Unit Consists / Package Description
                </span>
                <span className="font-medium text-slate-750 mt-1 whitespace-pre-line leading-relaxed">
                  {quotation.unitConsists}
                </span>
              </div>
            )}

            {quotation.annexureText && (
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Annexure Details
                </span>
                <span className="font-medium text-slate-750 mt-1 whitespace-pre-line leading-relaxed">
                  {quotation.annexureText}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. SOLAR STREET LIGHT SPECIFICATIONS */}
      {category === "Solar Street Light" && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <Lightbulb size={13} className="text-[#1d6fa4]" />
            Solar Street Light Assembly Specs
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-4 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Luminaire Output & Type
              </span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">
                {quotation.wattage
                  ? `${quotation.wattage}W LED`
                  : quotation.lightLedWattage || "—"}{" "}
                {quotation.luminaireType ? `(${quotation.luminaireType})` : ""}
              </span>
            </div>

            {quotation.lumens && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Total Luminous Flux
                </span>
                <span className="font-bold text-slate-850 mt-1">
                  {Number(quotation.lumens).toLocaleString("en-IN")} Lumens
                </span>
              </div>
            )}

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                PV Panel Watts & Type
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.pvPanelWattage
                  ? `${quotation.pvPanelWattage}W Panel (${
                      quotation.pvPanelType || "Solar"
                    })`
                  : quotation.lightPanel || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Battery Specs
              </span>
              <span className="font-bold text-slate-850 mt-1">
                {quotation.batterySpecs || quotation.lightBattery || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Battery Life
              </span>
              <span className="font-semibold text-slate-850 mt-1">
                {quotation.batteryLife || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                G.I. Light Pole Height
              </span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.poleHeight || quotation.lightPole || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                Autonomy Backup
              </span>
              <span className="font-semibold text-slate-850 mt-1">
                {quotation.autonomyDays
                  ? `${quotation.autonomyDays} Days Autonomy`
                  : quotation.lightBackup || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                LED Lifespan
              </span>
              <span className="font-semibold text-slate-850 mt-1">
                {quotation.ledLife || "—"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                System Warranty
              </span>
              <span className="font-bold text-emerald-700 mt-1">
                {quotation.streetLightWarranty || quotation.warranty || "—"}
              </span>
            </div>

            {quotation.transportAndInstallation && (
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  Transport & Installation Terms
                </span>
                <span className="font-semibold text-slate-800 mt-1">
                  {quotation.transportAndInstallation}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. REUSABLE SYSTEM COMPONENTS TABLE (QuotationComponent Model) */}
      {Array.isArray(quotation.components) &&
        quotation.components.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center justify-between select-none">
              <span className="flex items-center gap-1.5">
                <Layers size={13} className="text-[#1d6fa4]" />
                System Components Specification Table
              </span>
              <span className="text-[10px] text-[#1d6fa4] bg-sky-50 px-2 py-0.5 rounded font-extrabold border border-sky-200">
                {quotation.components.length} Components Listed
              </span>
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-extrabold border-b border-slate-200 text-[10.5px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Component</th>
                    <th className="py-2.5 px-3">Make / Brand</th>
                    <th className="py-2.5 px-3">Specification / Description</th>
                    <th className="py-2.5 px-3">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-800">
                  {quotation.components.map((comp: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-[#1d6fa4] text-[10.5px]">
                          {comp.componentName}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-800">
                        {comp.make || "—"}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-650">
                        {comp.description || "—"}
                      </td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-900">
                        {comp.quantity || "1"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
    </div>
  );
}
