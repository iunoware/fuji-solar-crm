"use client";

import { useEffect } from "react";
import { Layers, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { STANDARD_QUOTATION_DEFAULTS } from "@/lib/quotation-defaults";

export interface QuotationComponentItem {
  id?: string;
  componentName: string;
  make: string;
  description: string;
  quantity: string;
  displayOrder: number;
}

interface QuotationComponentsEditorProps {
  category:
    | "Solar System"
    | "Solar Water Heater"
    | "Solar Water Pump"
    | "Solar Street Light";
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
 * Generate default component rows for each Category and Variant according to standard defaults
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
  } = {},
): QuotationComponentItem[] {
  if (category === "Solar System") {
    const isHybridOrOffGrid = variant === "Off Grid" || variant === "Hybrid";

    const baseComponents: QuotationComponentItem[] =
      STANDARD_QUOTATION_DEFAULTS.components.map((c) => {
        let make = c.make;
        let description = c.description;
        let quantity = c.quantity;

        if (c.componentName === "Solar PV Modules") {
          make = params.panelBrand || c.make;
          description = params.panelWattage
            ? `${params.panelWattage} wp`
            : c.description;
          quantity = params.panelQuantity
            ? String(params.panelQuantity).padStart(2, "0")
            : c.quantity;
        } else if (c.componentName === "Solar Inverter") {
          make = params.inverterBrand || c.make;
          description = params.inverterModel || c.description;
        } else if (c.componentName === "Structures") {
          make = "Reputed";
          description = params.structureType || c.description;
          quantity = params.systemCapacity
            ? (params.systemCapacity.toLowerCase().includes("kw")
                ? params.systemCapacity
                : `${params.systemCapacity} kw`)
            : c.quantity;
        }

        return {
          componentName: c.componentName,
          make,
          description,
          quantity,
          displayOrder: c.displayOrder,
        };
      });

    if (isHybridOrOffGrid) {
      baseComponents.push({
        componentName: "Lithium Battery",
        make: params.batteryMake || "Exide / Luminous",
        description: params.batteryDescription || "48V 150Ah LFP Storage Pack",
        quantity: params.batteryQuantity
          ? String(params.batteryQuantity).padStart(2, "0")
          : "01",
        displayOrder: baseComponents.length + 1,
      });
    }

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
        description:
          params.giStructureHeight || "10 Feet Ground Array Structure",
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
  // Generic components table is used ONLY for Solar System (Rooftop). Disabled for Solar Water Pump, Water Heater, Street Light.
  const isSupported = category === "Solar System";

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
    return null;
  }

  const handleFieldChange = (
    index: number,
    field: "componentName" | "make" | "description" | "quantity",
    value: string,
  ) => {
    const updated = [...components];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    onChange(updated);
  };

  const handleAddComponent = () => {
    const newRow: QuotationComponentItem = {
      componentName: "",
      make: "",
      description: "",
      quantity: "1",
      displayOrder: components.length + 1,
    };
    onChange([...components, newRow]);
  };

  const handleDeleteRow = (index: number) => {
    const updated = components
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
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
            9.0 General Technical Specification and Make
          </h4>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAddComponent}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1d6fa4] bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-lg hover:bg-sky-100 transition cursor-pointer"
          >
            <Plus size={13} /> Add Component
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-[11px] font-bold text-slate-500 hover:text-slate-700 underline cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Editable Components Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-700 font-extrabold border-b border-slate-200 text-[11px] uppercase tracking-wider select-none">
              <th className="py-2.5 px-3 w-[7%] text-center">S.NO.</th>
              <th className="py-2.5 px-3 w-[22%]">Components</th>
              <th className="py-2.5 px-3 w-[22%]">Make</th>
              <th className="py-2.5 px-3 w-[33%]">Description</th>
              <th className="py-2.5 px-3 w-[11%]">Quantity</th>
              <th className="py-2.5 px-2 w-[5%] text-center">Action</th>
            </tr>
          </thead>
          <tbody className="font-medium">
            {components.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                {/* Auto Generated S.NO. */}
                <td className="py-2.5 px-3 font-black text-[#1d6fa4] text-center select-none align-middle">
                  {idx + 1}
                </td>

                {/* Editable Component Name */}
                <td className="py-2.5 px-2 align-middle">
                  <input
                    type="text"
                    value={row.componentName || ""}
                    onChange={(e) =>
                      handleFieldChange(idx, "componentName", e.target.value)
                    }
                    placeholder="e.g. Solar PV Modules"
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-bold text-slate-900 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Editable Make */}
                <td className="py-2.5 px-2 align-middle">
                  <input
                    type="text"
                    value={row.make || ""}
                    onChange={(e) =>
                      handleFieldChange(idx, "make", e.target.value)
                    }
                    placeholder="e.g. Reputed"
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Editable Description */}
                <td className="py-2.5 px-2 align-middle">
                  <input
                    type="text"
                    value={row.description || ""}
                    onChange={(e) =>
                      handleFieldChange(idx, "description", e.target.value)
                    }
                    placeholder="e.g. 550 wp"
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Editable Quantity */}
                <td className="py-2.5 px-2 align-middle">
                  <input
                    type="text"
                    value={row.quantity || ""}
                    onChange={(e) =>
                      handleFieldChange(idx, "quantity", e.target.value)
                    }
                    placeholder="e.g. 09 / As need"
                    className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </td>

                {/* Delete Row Action */}
                <td className="py-2.5 px-2 text-center align-middle">
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(idx)}
                    title="Delete row"
                    className="p-1 text-slate-400 hover:text-red-600 transition rounded-md hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-semibold select-none pt-1">
        <span className="flex items-center gap-1">
          <CheckCircle2 size={13} className="text-emerald-600" />
          S.NO. is automatically generated from row order and updates when rows
          are added, removed, or reordered.
        </span>
        <span>Total Components: {components.length}</span>
      </div>
    </div>
  );
}
