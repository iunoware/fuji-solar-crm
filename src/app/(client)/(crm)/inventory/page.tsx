"use client";

import { useState } from "react";
import { Badge, Package, Tags, Boxes } from "lucide-react";

import MaterialCategories from "./(components)/MaterialCategories";
import Brands from "./(components)/Brands";
import Inventory from "./(components)/Inventory";
import Materials from "./(components)/Materials";

type TabKey = "categories" | "brands" | "materials" | "inventory";

const TABS: Array<{
  key: TabKey;
  label: string;
  icon: typeof Tags;
}> = [
  { key: "categories", label: "Categories", icon: Tags },
  { key: "brands", label: "Brands", icon: Badge },
  { key: "materials", label: "Materials", icon: Package },
  { key: "inventory", label: "Inventory", icon: Boxes },
];

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("inventory");

  return (
    <div className="flex min-h-full flex-col gap-6 bg-gray-50 p-4 pb-10 pt-15 md:pt-4">
      {/* MAIN TABS */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-2">
        <div className="flex min-w-max items-center gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center cursor-pointer gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-[#1d6fa4] text-white"
                    : "bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "categories" && <MaterialCategories />}

      {activeTab === "brands" && <Brands />}

      {activeTab === "materials" && <Materials />}

      {/* {activeTab === "materials" && (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-center">
          <Package size={32} className="mb-3 text-gray-300" />
          <h2 className="text-sm font-semibold text-gray-800">
            {TABS.find((tab) => tab.key === activeTab)?.label} section
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            This section can be connected to its separate component later.
          </p>
        </div>
      )} */}

      {activeTab === "inventory" && <Inventory />}
    </div>
  );
}
