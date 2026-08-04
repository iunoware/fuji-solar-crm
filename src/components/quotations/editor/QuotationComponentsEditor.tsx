"use client";

import { useEffect } from "react";
import { Layers, Info, CheckCircle2 } from "lucide-react";

export interface QuotationComponentItem {
  id?: string;
  componentName: string;
  make: string;
  description: string;
  quantity: string;
  displayOrder: number;
}

interface QuotationComponentsEditorProps {
  category: "Solar System" | "Solar Water Heater" | "Solar Water Pump" | "Solar Street Light";
  variant: "On Grid" | "Off Grid" | "Hybrid" | "N/A" | "";
  components: QuotationComponentItem[];
  onChange: (updatedComponents: QuotationComponentItem[]) => void;
  // Parameters from Step 3 to sync default component specs
  panelBrand?: string;
  panelWattage?: number;
  panelQuantity?: number;
  inverterBrand?: string;
  inverterModel?: string;
  structureType?: string;
  batteryMake?: string;
  batteryDescription?: string;
  batteryQuantity?: number;
  systemCapacity?: string;
  pumpCapacity?: string;
  pumpType?: string;
  pvModuleCapacity?: string;
  giStructureHeight?: string;
}

/**
 * Generate default component rows for each Category and Variant according to Phase 2 spec
 */
export function getDefaultComponents(
  category: string,
  variant: string,
  params: {
    panelBrand?: string;
    panelWattage?: number;
    panelQuantity?: number;
    inverterBrand?: string;
    inverterModel?: string;
    structureType?: string;
    batteryMake?: string;
    batteryDescription?: string;
    batteryQuantity?: number;
    systemCapacity?: string;
    pumpCapacity?: string;
    pumpType?: string;
    pvModuleCapacity?: string;
    giStructureHeight?: string;
  } = {}
): QuotationComponentItem[] {
  if (category === "Solar System") {
    const isHybridOrOffGrid = variant === "Off Grid" || variant === "Hybrid";

    const baseComponents: QuotationComponentItem[] = [
      {
        componentName: "Solar PV Module",
        make: params.panelBrand || "Waaree / Adani",
        description: `${params.panelWattage || 540}W Mono PERC Half-Cut`,
        quantity: `${params.panelQuantity || 10} Nos`,
        displayOrder: 1,
      },
      {
        componentName: "Solar Inverter",
        make: params.inverterBrand || "Growatt / Solis",
        description: `Grid-Tied String Inverter ${params.inverterModel || ""}`.trim(),
        quantity: "1 Unit",
        displayOrder: 2,
      },
    ];

    if (isHybridOrOffGrid) {
      baseComponents.push({
        componentName: "Lithium Battery",
        make: params.batteryMake || "Exide / Luminous",
        description: params.batteryDescription || "48V 150Ah LFP Storage Pack",
        quantity: `${params.batteryQuantity || 1} Unit`,
        displayOrder: 3,
      });
    }

    const nextOrder = baseComponents.length + 1;

    baseComponents.push(
      {
        componentName: "DC/AC Cable",
        make: "Siechem / Polycab",
        description: "4 sq.mm Solar DC Cable & 3-Core AC Armoured Cable",
        quantity: "1 Lot",
        displayOrder: nextOrder,
      },
      {
        componentName: "AC/DC Box",
        make: "Hensel / Standard IP65",
        description: "IP65 Enclosure with SPD & MCB Protection",
        quantity: "1 Set",
        displayOrder: nextOrder + 1,
      },
      {
        componentName: "Structure",
        make: "Galvanized HDG",
        description: params.structureType || "HDG Steel High Rise Roof Mount",
        quantity: "1 Set",
        displayOrder: nextOrder + 2,
      },
      {
        componentName: "Earth Kit",
        make: "Ashlok / Maintenance-Free",
        description: "Chemical Gel Earthing Electrode with Compound",
        quantity: "3 Sets",
        displayOrder: nextOrder + 3,
      },
      {
        componentName: "Lightning Arrestor",
        make: "ESI / ESE Type",
        description: "Early Streamer Emission (ESE) Lightning Protection Rod",
        quantity: "1 Set",
        displayOrder: nextOrder + 4,
      }
    );

    return baseComponents;
  }

  if (category === "Solar Water Pump") {
    return [
      {
        componentName: "Solar Panel",
        make: params.panelBrand || "Waaree / Vikram",
        description: params.pvModuleCapacity || "High Efficiency PV Array",
        quantity: "1 Set",
        displayOrder: 1,
      },
      {
        componentName: "Solar Pump",
        make: "Kirloskar / Shakti",
        description: `${params.pumpCapacity || "5 HP"} ${params.pumpType || "Submersible"} Motor & MPPT Controller`,
        quantity: "1 Set",
        displayOrder: 2,
      },
      {
        componentName: "GI Structure",
        make: "Hot-Dip Galvanized",
        description: params.giStructureHeight || "10 Feet Ground Array Structure",
        quantity: "1 Set",
        displayOrder: 3,
      },
    ];
  }

  return [];
}

export default function QuotationComponentsEditor({
  category,
  variant,
  components,
  onChange,
  panelBrand,
  panelWattage,
  panelQuantity,
  inverterBrand,
  inverterModel,
  structureType,
  batteryMake,
  batteryDescription,
  batteryQuantity,
  systemCapacity,
  pumpCapacity,
  pumpType,
  pvModuleCapacity,
  giStructureHeight,
}: QuotationComponentsEditorProps) {
  // If category is Water Heater or Street Light, generic components table is not used
  const isSupported = category === "Solar System" || category === "Solar Water Pump";

  // Auto-initialize components if empty
  useEffect(() => {
    if (isSupported && (!components || components.length === 0)) {
      const defaults = getDefaultComponents(category, variant, {
        panelBrand,
        panelWattage,
        panelQuantity,
        inverterBrand,
        inverterModel,
        structureType,
        batteryMake,
        batteryDescription,
        batteryQuantity,
        systemCapacity,
        pumpCapacity,
        pumpType,
        pvModuleCapacity,
        giStructureHeight,
      });
      onChange(defaults);
    }
  }, [category, variant, isSupported]);

  if (!isSupported) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-semibold text-slate-500 flex items-center gap-2 select-none">
        <Info size={16} className="text-slate-400" />
        <span>Generic components table is bypassed for {category} (uses dedicated product parameters).</span>
      </div>
    );
  }

  const handleFieldChange = (index: number, field: "make" | "description" | "quantity", value: string) => {
    const updated = [...components];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    onChange(updated);
  };

  const handleResetDefaults = () => {
    const defaults = getDefaultComponents(category, variant, {
      panelBrand,
      panelWattage,
      panelQuantity,
      inverterBrand,
      inverterModel,
      structureType,
      batteryMake,
      batteryDescription,
      batteryQuantity,
      systemCapacity,
      pumpCapacity,
      pumpType,
      pvModuleCapacity,
      giStructureHeight,
    });
    onChange(defaults);
  };

  return (
    <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      {/* Table Header Controls */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 select-none">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-[#1d6fa4]" />
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
            Quotation System Components (QuotationComponent Model)
          </h4>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="text-[11px] font-bold text-[#1d6fa4] hover:text-[#165680] underline cursor-pointer"
        >
          Reset Default Rows
        </button>
      </div>

      {/* Editable Components Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-700 font-extrabold border-b border-slate-200 text-[11px] uppercase tracking-wider select-none">
              <th className="py-2.5 px-3 w-[22%]">Component</th>
              <th className="py-2.5 px-3 w-[28%]">Make / Brand</th>
              <th className="py-2.5 px-3 w-[35%]">Description & Specifications</th>
              <th className="py-2.5 px-3 w-[15%]">Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 font-medium">
            {components.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                {/* Read-Only Component Name Badge */}
                <td className="py-2.5 px-3 font-extrabold text-slate-900 select-none align-middle">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#1d6fa4] text-[11px] font-extrabold">
                    {row.componentName}
                  </span>
                </td>

                {/* Editable Make */}
                <td className="py-2.5 px-3 align-middle">
                  <input
                    type="text"
                    value={row.make || ""}
                    onChange={(e) => handleFieldChange(idx, "make", e.target.value)}
                    placeholder="Enter brand / make..."
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Editable Description */}
                <td className="py-2.5 px-3 align-middle">
                  <input
                    type="text"
                    value={row.description || ""}
                    onChange={(e) => handleFieldChange(idx, "description", e.target.value)}
                    placeholder="Enter detailed technical specification..."
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Editable Quantity */}
                <td className="py-2.5 px-3 align-middle">
                  <input
                    type="text"
                    value={row.quantity || ""}
                    onChange={(e) => handleFieldChange(idx, "quantity", e.target.value)}
                    placeholder="e.g. 10 Nos / 1 Set"
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-semibold select-none pt-1">
        <span className="flex items-center gap-1">
          <CheckCircle2 size={13} className="text-emerald-600" />
          Component names are read-only. Make, Description, and Quantity persist to DB.
        </span>
        <span>Total Rows: {components.length}</span>
      </div>
    </div>
  );
}
