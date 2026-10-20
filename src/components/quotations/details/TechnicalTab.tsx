"use client";

import {
  Cpu,
  Layers,
  Activity,
  Droplet,
  Compass,
  Lightbulb,
} from "lucide-react";
import { formatEnergyRate, formatRupees } from "@/lib/commercial-engine";
import { formatEbBillAfterSolar } from "@/lib/docx-engine/mapper";

interface TechnicalTabProps {
  quotation: {
    category: string;
    variant: string;
    systemSizeKw?: number;
    panelBrand?: string;
    panelWattage?: number;
    panelQuantity?: number;
    inverterBrand?: string;
    inverterModel?: string;
    structureType?: string;
    batteryIncluded?: boolean;
    batteryCapacity?: string;
    dailyGenerationPerKw?: number;
    annualGeneration?: number;
    monthlySavings?: number;
    paybackPeriod?: number;
    plantLife?: number;
    heaterCapacity?: string;
    tankType?: string;
    tubeType?: string;
    standMaterial?: string;
    heaterWarranty?: string;
    pumpType?: string;
    pumpCapacity?: string;
    pumpMotor?: string;
    pipeDetails?: string;
    pumpWarranty?: string;
    lightPole?: string;
    lightBattery?: string;
    lightPanel?: string;
    lightLedWattage?: string;
    lightBackup?: string;
    components?: {
      componentName: string;
      make?: string;
      description?: string;
      quantity?: string;
      displayOrder?: number;
    }[];
  };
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
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">System Size Capacity</span>
                <span className="font-extrabold text-[#1d6fa4] text-sm mt-1">{(quotation as any).systemSizeKw || 5} kW</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Panel Brand / Watts</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).panelBrand || "Waaree"} ({(quotation as any).panelWattage || 540}W)</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">PV Panels Quantity</span>
                <span className="font-bold text-slate-850 mt-1">{(quotation as any).panelQuantity || 10} Panels</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Inverter Brand & Model</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).inverterBrand || "Growatt"} {(quotation as any).inverterModel || "MIN 5000TL"}</span>
              </div>

              <div className="flex flex-col gap-0.5 col-span-2">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Mounting Structure Bracket</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).structureType || "Roof Mounted Rack"}</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Battery Backup</span>
                <span className="font-semibold text-slate-850 mt-1">
                  {(quotation as any).batteryIncluded || (quotation as any).batteryMake ? `Yes (${(quotation as any).batteryMake || "Included"})` : "No Battery"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Tariff Category</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).tariff || "LT-1A"}</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">EB Consumer Number</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).ebNumber || "N/A"}</span>
              </div>

              {(quotation as any).sanctionedLoad && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Sanctioned Connection Load</span>
                  <span className="font-extrabold text-slate-900 mt-1">
                    {(quotation as any).sanctionedLoad} {(quotation as any).sanctionedLoadUnit || "kW"}
                  </span>
                </div>
              )}

              {(quotation as any).exportConfiguration && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Export Configuration</span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {(quotation as any).exportConfiguration}
                    {(quotation as any).exportConfiguration === "Zero Export" && (quotation as any).zeroExportDevice && (
                      <span className="text-[10.5px] font-bold text-amber-700 ml-1">
                        ({(quotation as any).zeroExportDevice})
                      </span>
                    )}
                  </span>
                </div>
              )}

              {(quotation as any).ebSanctionUpgradeRequired && (
                <div className="flex flex-col gap-0.5 col-span-2 bg-sky-50/70 p-2.5 rounded-lg border border-sky-200">
                  <span className="text-[10px] uppercase font-bold text-sky-800 leading-none">EB Sanction Load Upgrade</span>
                  <span className="font-bold text-slate-900 mt-1 text-xs">
                    Upgrade Required: {(quotation as any).currentEbSanctionedLoad || 2} kW → {(quotation as any).requiredEbSanctionedLoad || 6} kW
                    {(quotation as any).sanctionLoadUpgradeFee > 0 && (
                      <span className="text-sky-700 font-extrabold ml-2">
                        (Approx Fee: {formatRupees(Number((quotation as any).sanctionLoadUpgradeFee))})
                      </span>
                    )}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Required Space</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).requiredSpace || "450 Sq. Ft."}</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Scheme & Reference</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).schemeType || "Central"} • {(quotation as any).reference || "Direct"}</span>
              </div>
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
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Forecasted Solar Generation per Annum</span>
                <span className="font-extrabold text-emerald-700 text-sm mt-1">{quotation.annualGeneration ? `${Number(quotation.annualGeneration).toLocaleString("en-IN")} kWh` : "N/A"}</span>
              </div>

              {((quotation as any).dailyGenerationPerKw > 0 || (quotation as any).dailyGeneration > 0) && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Daily Generation per kW</span>
                  <span className="font-extrabold text-slate-900 text-xs mt-1">{(quotation as any).dailyGenerationPerKw || (quotation as any).dailyGeneration} Units/day</span>
                </div>
              )}

              {((quotation as any).energyRate > 0 || (quotation as any).energyRatePerAnnum > 0) && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Energy Rate for Generation</span>
                  <span className="font-extrabold text-slate-900 text-xs mt-1">{formatEnergyRate((quotation as any).energyRatePerAnnum || (quotation as any).energyRate)} / Unit</span>
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Forecasted Payback</span>
                <span className="font-bold text-slate-850 mt-1">
                  {(quotation as any).forecastedPaybackMonths
                    ? `${(quotation as any).forecastedPaybackMonths} Months`
                    : quotation.paybackPeriod ? `${quotation.paybackPeriod} Months` : "N/A"}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Forecasted Plant Life</span>
                <span className="font-semibold text-slate-800 mt-1">{quotation.plantLife || 25} Years</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">
                  {(quotation as any).customerType === "Commercial" || (quotation as any).companyName
                    ? "Forecasted EB Savings After Solar per Bill (Monthly)"
                    : "Estimated Monthly Savings"}
                </span>
                <span className="font-bold text-slate-850 mt-1">{formatRupees(Number(quotation.monthlySavings || 0))}</span>
              </div>

              {(quotation as any).customerType !== "Commercial" && !(quotation as any).companyName && (quotation as any).ebBillBeforeSolar && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">EB Bill Before Solar</span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {formatRupees(Number((quotation as any).ebBillBeforeSolar))}
                  </span>
                </div>
              )}

              {(quotation as any).ebBillAfterSolar && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">EB Bill After Solar</span>
                  <span className="font-semibold text-slate-800 mt-1">
                    {formatEbBillAfterSolar((quotation as any).ebBillAfterSolar)}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-0.5 col-span-2">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Scope & Approvals</span>
                <span className="font-semibold text-slate-700 mt-1">
                  {(quotation as any).governmentApproval || "Net Metering Sanction Included"}. {(quotation as any).civilWork || "Concrete foundation included"}.
                </span>
              </div>

              <div className="flex flex-col gap-0.5 col-span-2">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Warranty Coverage Details</span>
                <span className="font-semibold text-sky-700 mt-1">
                  {(quotation as any).inverterWarranty || "5 Years Inverter"}, {(quotation as any).modulePerformanceWarranty || "25 Years Linear Performance Warranty"}.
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
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Storage Tank Capacity</span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">{quotation.heaterCapacity || "200 Liters"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Inner Tank Type</span>
              <span className="font-semibold text-slate-800 mt-1">{quotation.tankType || "Stainless Steel (SS-304)"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Vacuum Glass Tube specs</span>
              <span className="font-semibold text-slate-850 mt-1">{quotation.tubeType || "3-Layer Vacuum Glass Tubes"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Supporting Stand material</span>
              <span className="font-semibold text-slate-800 mt-1">{quotation.standMaterial || "Galvanized Steel Frame"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Overall Warranty</span>
              <span className="font-bold text-sky-700 mt-1">{(quotation as any).waterHeaterWarranty || quotation.heaterWarranty || (quotation as any).waterHeaterQuotation?.waterHeaterWarranty || "5 Years Brand Warranty"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Space Occupied</span>
              <span className="font-semibold text-slate-800 mt-1">{(quotation as any).spaceOccupied || (quotation as any).waterHeaterQuotation?.spaceOccupied || "N/A"}</span>
            </div>

            {((quotation as any).transportationCharge || (quotation as any).waterHeaterQuotation?.transportationCharge) && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Transportation Charges</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).transportationCharge || (quotation as any).waterHeaterQuotation?.transportationCharge}</span>
              </div>
            )}

            {((quotation as any).installationCharge || (quotation as any).waterHeaterQuotation?.installationCharge) && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Installation Charges</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).installationCharge || (quotation as any).waterHeaterQuotation?.installationCharge}</span>
              </div>
            )}

            {((quotation as any).packingAndForwardingCharge || (quotation as any).waterHeaterQuotation?.packingAndForwardingCharge) && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Packing & Forwarding Charges</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).packingAndForwardingCharge || (quotation as any).waterHeaterQuotation?.packingAndForwardingCharge}</span>
              </div>
            )}

            {((quotation as any).liftingAndSiteHandlingLaborCharges || (quotation as any).waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges) && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Lifting & Site Handling Charges</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).liftingAndSiteHandlingLaborCharges || (quotation as any).waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges}</span>
              </div>
            )}

            {((quotation as any).necessaryPlumingWorks || (quotation as any).waterHeaterQuotation?.necessaryPlumingWorks) && (
              <div className="flex flex-col gap-0.5 col-span-2 md:col-span-3">
                <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Necessary Plumbing Works</span>
                <span className="font-semibold text-slate-800 mt-1">{(quotation as any).necessaryPlumingWorks || (quotation as any).waterHeaterQuotation?.necessaryPlumingWorks}</span>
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
            Solar Water Pump Technical specifications
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-4 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Pump Capacity & Phase</span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">
                {quotation.pumpCapacity || "5 HP"} — {(quotation as any).phaseConnection || "3 Phase"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Pump Head / Height</span>
              <span className="font-bold text-slate-800 mt-1">
                {(quotation as any).pumpHead || "550 ft"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Solar Panels (Wp × Qty)</span>
              <span className="font-bold text-slate-850 mt-1">
                {(quotation as any).panelWattage && (quotation as any).panelQuantity
                  ? `${(quotation as any).panelWattage} Wp × ${(quotation as any).panelQuantity} Nos.`
                  : "615 Wp × 9 Nos."}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Total Panel Capacity</span>
              <span className="font-extrabold text-sky-700 mt-1">
                {(quotation as any).pvModuleCapacity || "5535 Wp"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">G.I. Structure Specs</span>
              <span className="font-semibold text-slate-800 mt-1">
                {(quotation as any).giStructureHeight || "3–5 ft"} ({(quotation as any).giStructureSets || 4} Set)
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Civil & Plumbing Work</span>
              <span className="font-semibold text-slate-800 mt-1">
                {(quotation as any).civilScope || "Including"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Time Required</span>
              <span className="font-semibold text-slate-800 mt-1">
                {(quotation as any).timeRequired || "3–5 Days from Receipt of advance"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Space Required</span>
              <span className="font-semibold text-slate-800 mt-1">
                {(quotation as any).spaceRequired || "300 Sq. Ft. Shadow less Area"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Pump Warranty</span>
              <span className="font-bold text-sky-700 mt-1">{quotation.pumpWarranty || "3 Years Pump & Controller"}</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. SOLAR STREET LIGHT SPECIFICATIONS */}
      {category === "Solar Street Light" && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0 flex items-center gap-1.5 select-none">
            <Lightbulb size={13} className="text-[#1d6fa4]" />
            Solar Street Light Assembly specs
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-4 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">G.I. Light Pole height</span>
              <span className="font-semibold text-slate-800 mt-1">{quotation.lightPole || "6m Octagonal GI Pole"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Battery Specs</span>
              <span className="font-bold text-slate-850 mt-1">{(quotation as any).batterySpecs || quotation.lightBattery || "LiFePO4 - 3.2V / 50Ah"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Battery Life</span>
              <span className="font-bold text-slate-850 mt-1">{(quotation as any).batteryLife || "8 - 12 Years"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">PV Panel Watts & Type</span>
              <span className="font-semibold text-slate-800 mt-1">
                {quotation.lightPanel || ((quotation as any).pvPanelWattage ? `${(quotation as any).pvPanelWattage}W Solar Panel - ${(quotation as any).pvPanelType || "Mono"}` : "30W Solar Panel - Mono")}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">LED Luminaire Output</span>
              <span className="font-bold text-[#1d6fa4] text-sm mt-1">{quotation.lightLedWattage || "30W LED Light"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Autonomy Backup</span>
              <span className="font-semibold text-slate-850 mt-1">{quotation.lightBackup || "3 Days Autonomy"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">LED Life Span</span>
              <span className="font-semibold text-slate-850 mt-1">{(quotation as any).ledLife || "50,000 Hours"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">System Warranty</span>
              <span className="font-bold text-emerald-700 mt-1">{(quotation as any).warranty || "5 Years Comprehensive System Warranty"}</span>
            </div>
          </div>
        </div>
      )}

      {/* 5. REUSABLE SYSTEM COMPONENTS TABLE (QuotationComponent Model) */}
      {Array.isArray(quotation.components) && quotation.components.length > 0 && (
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
                {quotation.components.map((comp, i) => (
                  <tr key={i} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-[#1d6fa4] text-[10.5px]">
                        {comp.componentName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{comp.make || "—"}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-650">{comp.description || "—"}</td>
                    <td className="py-2.5 px-3 font-extrabold text-slate-900">{comp.quantity || "1"}</td>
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
