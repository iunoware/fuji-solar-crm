// src\app\(client)\(crm)\projects\(components)\project-pipeline-overview.tsx

import React from "react";
import { ChevronRight } from "lucide-react";
import { ProjectItem } from "../page";

// Helper to resolve stage key
export function getProjectStageKey(project: ProjectItem): string {
  if (project.status === "COMPLETED") return "COMPLETED";
  const stage = project.customer.currentStage;

  if (stage === "SERVICE_MAINTENANCE") return "COMPLETED";
  if (stage === "MATERIAL_RECONCILIATION") {
    // If they have Net Metering Form uploaded/filled, it counts as Net Metering stage
    const hasNetMeterDoc = project.customer.customerDocuments?.some(
      (d) => d.document.name.includes("Net Metering") && d.documentValue !== "Pending",
    );
    return hasNetMeterDoc ? "NET_METERING" : "MATERIAL_RECONCILIATION";
  }
  if (stage === "INSTALLATION_COMPLETED") return "INSTALLATION_COMPLETED";
  if (stage === "INSTALLATION_STARTED") {
    const inst = project.installations?.[0];
    if (inst?.status === "SCHEDULED") return "INSTALLATION_SCHEDULED";
    return "INSTALLATION_STARTED";
  }
  if (stage === "PAYMENT_RECEIVED") return "PAYMENT_RECEIVED";
  if (stage === "INVOICE_ISSUED") return "INVOICE_ISSUED";
  if (stage === "QUOTATION_APPROVED") return "QUOTATION_APPROVED";

  // Default early pipeline fallbacks
  return "QUOTATION_APPROVED";
}

export const STAGES_LIST = [
  { key: "QUOTATION_APPROVED", label: "Approved", desc: "Project Initiated" },
  { key: "INVOICE_ISSUED", label: "Invoiced", desc: "Billing Raised" },
  { key: "PAYMENT_RECEIVED", label: "Paid", desc: "Deposit Paid" },
  { key: "INSTALLATION_SCHEDULED", label: "Scheduled", desc: "Date Confirmed" },
  { key: "INSTALLATION_STARTED", label: "Installing", desc: "On-site Work" },
  { key: "INSTALLATION_COMPLETED", label: "Installed", desc: "Physical Finish" },
  { key: "MATERIAL_RECONCILIATION", label: "Reconcile", desc: "Stock Auditing" },
  { key: "NET_METERING", label: "Net Metering", desc: "Grid Application" },
  { key: "COMPLETED", label: "Handover", desc: "Final Handover" },
];

interface PipelineOverviewProps {
  projects: ProjectItem[];
  selectedStage: string | null;
  onSelectStage: (stage: string | null) => void;
}

export default function ProjectPipelineOverview({
  projects,
  selectedStage,
  onSelectStage,
}: PipelineOverviewProps) {
  // Compute counts per stage
  const counts = React.useMemo(() => {
    const result: Record<string, number> = {};
    STAGES_LIST.forEach((s) => {
      result[s.key] = 0;
    });

    projects.forEach((p) => {
      const key = getProjectStageKey(p);
      if (result[key] !== undefined) {
        result[key]++;
      } else {
        // Safe fallback to first stage if not in checklist
        result["QUOTATION_APPROVED"]++;
      }
    });

    return result;
  }, [projects]);

  const handleStageClick = (key: string) => {
    if (selectedStage === key) {
      onSelectStage(null); // Clear filter if clicked again
    } else {
      onSelectStage(key);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm ">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
          Project Pipeline Stepper
        </span>
        {selectedStage && (
          <button
            onClick={() => onSelectStage(null)}
            className="text-[10px] font-bold text-[#1d6fa4] hover:underline cursor-pointer border-none bg-transparent"
          >
            Clear Pipeline Filter
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-h-1.5 scroll-smooth">
        {STAGES_LIST.map((stage, idx) => {
          const isActive = selectedStage === stage.key;
          const count = counts[stage.key] || 0;

          return (
            <React.Fragment key={stage.key}>
              <button
                onClick={() => handleStageClick(stage.key)}
                className={`flex-1 min-w-32.5 p-3 rounded-xl border text-left cursor-pointer transition-all duration-150 outline-none flex flex-col justify-between h-20 ${
                  isActive
                    ? "border-[#1d6fa4] bg-blue-50/20 shadow-sm"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] text-gray-400 font-bold">0{idx + 1}</span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      count > 0
                        ? isActive
                          ? "bg-[#1d6fa4] text-white"
                          : "bg-gray-100 text-gray-700"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div className="mt-1">
                  <h4 className="text-[11px] font-bold text-gray-800 leading-tight truncate">
                    {stage.label}
                  </h4>
                  <p className="text-[9px] text-gray-400 font-medium truncate mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </button>

              {idx < STAGES_LIST.length - 1 && (
                <ChevronRight size={14} className="text-gray-350 shrink-0  mx-0.5" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
