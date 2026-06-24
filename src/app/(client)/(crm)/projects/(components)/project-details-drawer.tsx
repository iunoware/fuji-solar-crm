import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Layers,
  CheckCircle2,
  FileText,
  DollarSign,
  Users,
  Compass,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectItem } from "../page";

interface DetailsDrawerProps {
  project: ProjectItem | null;
  engineers: Array<{ id: string; name: string }>;
  onClose: () => void;
  onProjectUpdated: (updatedProject: ProjectItem) => void;
}

type TabType = "overview" | "timeline" | "materials" | "payments" | "team" | "documents";

export default function ProjectDetailsDrawer({
  project,
  engineers,
  onClose,
  onProjectUpdated,
}: DetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isSaving, setIsSaving] = useState(false);

  // Sync tab selection when project changes
  useEffect(() => {
    if (project) {
      setActiveTab("overview");
    }
  }, [project]);

  if (!project) return null;

  // 1. Calculations & Specs derivation
  const quote = project.quotations?.[0];
  const projectValue = quote ? Number(quote.finalAmount) : Number(project.systemKw) * 65000;

  // Payments calculations
  const invoice = project.invoices?.[0];
  const totalPaid = invoice?.payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const pendingAmount = Math.max(0, projectValue - totalPaid);
  
  let paymentStatus = "Pending";
  if (totalPaid >= projectValue - 1) {
    paymentStatus = "Fully Paid";
  } else if (totalPaid > 0) {
    paymentStatus = "Partially Paid";
  }

  // Derive specs from system size or code
  const getSpecs = () => {
    const kw = Number(project.systemKw);
    if (kw >= 20) {
      return {
        plantType: "Commercial On-Grid",
        roofType: "Industrial Metal Sheet",
        installationType: "Roof Mounted Grid-Tie",
      };
    } else if (kw >= 10) {
      return {
        plantType: "Agricultural Hybrid",
        roofType: "Ground Mounted Structure",
        installationType: "Ground Mounted",
      };
    } else {
      return {
        plantType: "Residential On-Grid",
        roofType: "RCC Flat Slab Roof",
        installationType: "Elevated Roof Structure",
      };
    }
  };

  const specs = getSpecs();

  // Dynamic progress calculation based on pipeline stage
  const getProgressPercentage = () => {
    const stage = project.customer.currentStage;
    switch (stage) {
      case "LEAD":
      case "LEAD_FOLLOWUP":
      case "SITE_VISIT":
        return 10;
      case "SITE_VISIT_COMPLETED":
        return 20;
      case "QUOTATION_ISSUED":
        return 30;
      case "QUOTATION_APPROVED":
        return 40;
      case "INVOICE_ISSUED":
        return 50;
      case "PAYMENT_RECEIVED":
        return 65;
      case "INSTALLATION_STARTED":
        return 80;
      case "INSTALLATION_COMPLETED":
        return 90;
      case "MATERIAL_RECONCILIATION":
      case "SERVICE_MAINTENANCE":
        return 100;
      default:
        return 10;
    }
  };

  const progressPercent = getProgressPercentage();

  // 2. Net Metering & Subsidy steps
  const getNetMeterStep = () => {
    const stage = project.customer.currentStage;
    if (project.status === "COMPLETED" || stage === "SERVICE_MAINTENANCE") return 4; // Commissioned
    if (stage === "MATERIAL_RECONCILIATION") return 3; // Commissioning / Installation
    if (stage === "INSTALLATION_COMPLETED") return 2; // Installation
    if (stage === "INSTALLATION_STARTED") return 2; // Installation
    if (["INVOICE_ISSUED", "PAYMENT_RECEIVED"].includes(stage)) return 1; // Feasibility Study
    return 0; // Application
  };

  const getSubsidyStep = () => {
    const stage = project.customer.currentStage;
    if (project.status === "COMPLETED" || stage === "SERVICE_MAINTENANCE") return 4; // Disbursed
    if (stage === "MATERIAL_RECONCILIATION") return 3; // Approved
    if (stage === "INSTALLATION_COMPLETED" || stage === "INSTALLATION_STARTED") return 2; // Document Verification
    if (["QUOTATION_APPROVED", "INVOICE_ISSUED", "PAYMENT_RECEIVED"].includes(stage)) return 1; // Verification
    return 0; // Applied
  };

  const netMeterActiveStep = getNetMeterStep();
  const subsidyActiveStep = getSubsidyStep();

  // 3. API Updates Handler
  const handleUpdate = async (field: string, value: string) => {
    try {
      setIsSaving(true);
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          [field]: value,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update project settings");

      toast.success(`Successfully updated project ${field}`);
      onProjectUpdated(data);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  const getTimelineSteps = () => {
    const current = project.customer.currentStage;
    const stages = [
      { label: "Approved", key: "QUOTATION_APPROVED" },
      { label: "Invoiced", key: "INVOICE_ISSUED" },
      { label: "Deposit Paid", key: "PAYMENT_RECEIVED" },
      { label: "Installation Started", key: "INSTALLATION_STARTED" },
      { label: "Installation Completed", key: "INSTALLATION_COMPLETED" },
      { label: "Materials Reconciled", key: "MATERIAL_RECONCILIATION" },
      { label: "Service / Handover", key: "SERVICE_MAINTENANCE" },
    ];

    const currentIdx = stages.findIndex(s => s.key === current);
    return stages.map((s, idx) => ({
      ...s,
      completed: idx <= currentIdx || project.status === "COMPLETED",
      active: idx === currentIdx && project.status !== "COMPLETED",
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Slide-in Drawer Sheet */}
      <div className="relative w-full max-w-[500px] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-gray-200/60 flex items-center justify-between shrink-0 bg-white">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold text-[#1d6fa4] bg-[#1d6fa4]/10 border border-[#1d6fa4]/15 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {project.projectCode}
              </span>
              {isSaving && (
                <span className="text-[9px] text-gray-400 font-semibold animate-pulse">Saving changes...</span>
              )}
            </div>
            <h3 className="text-sm font-extrabold text-gray-800 truncate mt-1.5">{project.projectName}</h3>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Status Selector */}
            <select
              value={project.status}
              disabled={isSaving}
              onChange={(e) => handleUpdate("status", e.target.value)}
              className="h-8.5 rounded-lg border border-gray-200 bg-white hover:border-gray-305 px-2.5 pr-7 text-xs text-gray-700 font-bold outline-none focus:border-[#1d6fa4] transition-all cursor-pointer appearance-none shadow-xs"
              style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '11px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 7px center' }}
            >
              <option value="ACTIVE">Active</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-none bg-transparent"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 bg-gray-50/50 shrink-0 text-center select-none">
          {(["overview", "timeline", "materials", "payments", "team", "documents"] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer border-none bg-transparent ${
                activeTab === tab
                  ? "border-[#1d6fa4] text-[#1d6fa4] bg-white font-extrabold"
                  : "border-transparent text-gray-450 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-4.5 min-h-0 bg-gray-50/20">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
              
              {/* Customer Info Card */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <User size={12} className="text-[#1d6fa4]" /> Customer Information
                </h4>
                
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-semibold">Name</span>
                    <span className="text-gray-800 font-bold">{project.customer.name}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-semibold">Phone</span>
                    <span className="text-gray-800 font-bold flex items-center gap-1">
                      <Phone size={11} className="text-gray-400" /> {project.customer.phone}
                    </span>
                  </div>
                  {project.customer.email && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-semibold">Email</span>
                      <span className="text-gray-850 font-bold flex items-center gap-1">
                        <Mail size={11} className="text-gray-400" /> {project.customer.email}
                      </span>
                    </div>
                  )}
                  {project.customer.address && (
                    <div className="flex justify-between items-start text-xs pt-1.5 border-t border-gray-50">
                      <span className="text-gray-400 font-semibold shrink-0">Site Address</span>
                      <span className="text-gray-700 font-bold text-right pl-4 max-w-[280px]">
                        {project.customer.address}, {project.customer.city?.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Specs Card */}
              <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Layers size={12} className="text-[#1d6fa4]" /> Project Specifications
                </h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-450 uppercase">System Capacity</span>
                    <div className="text-sm font-extrabold text-gray-800 mt-0.5">{Number(project.systemKw)} kW</div>
                  </div>
                  <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-450 uppercase">Project Valuation</span>
                    <div className="text-sm font-extrabold text-emerald-650 mt-0.5">₹{projectValue.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-450 uppercase">Plant Type</span>
                    <div className="text-xs font-bold text-gray-700 mt-0.5">{specs.plantType}</div>
                  </div>
                  <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-450 uppercase">Roof Structural Type</span>
                    <div className="text-xs font-bold text-gray-700 mt-0.5">{specs.roofType}</div>
                  </div>
                  <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100 col-span-2">
                    <span className="text-[9px] font-bold text-gray-450 uppercase">Installation Method</span>
                    <div className="text-xs font-bold text-gray-700 mt-0.5">{specs.installationType}</div>
                  </div>
                </div>
              </div>

              {/* Solar Specific Steppers */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Compass size={12} className="text-[#1d6fa4]" /> Solar Specific Trackers
                </h4>
                
                {/* Stepper 1: Net Metering */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-bold text-gray-700 uppercase">Net Metering Status</span>
                    <span className="text-[9px] font-bold text-emerald-600">
                      {netMeterActiveStep === 4 ? "Commissioned" : `Step ${netMeterActiveStep + 1}/4`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1.5">
                    {["Application", "Feasibility", "Installation", "Grid Connect"].map((step, idx) => {
                      const completed = idx < netMeterActiveStep;
                      const active = idx === netMeterActiveStep;
                      return (
                        <div key={step} className="flex-1 flex flex-col items-center">
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
                            completed ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-blue-500 border-blue-500 text-white" : "bg-white border-gray-200 text-gray-400"
                          }`}>
                            {idx + 1}
                          </div>
                          <span className={`text-[8px] mt-0.5 truncate max-w-[50px] font-semibold ${active ? "text-blue-500 font-bold" : completed ? "text-emerald-500" : "text-gray-400"}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stepper 2: Subsidy Claim */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-bold text-gray-700 uppercase">Govt Subsidy tracker</span>
                    <span className="text-[9px] font-bold text-emerald-600">
                      {subsidyActiveStep === 4 ? "Disbursed" : `Step ${subsidyActiveStep + 1}/4`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1.5">
                    {["Applied", "Verify", "Approved", "Disbursed"].map((step, idx) => {
                      const completed = idx < subsidyActiveStep;
                      const active = idx === subsidyActiveStep;
                      return (
                        <div key={step} className="flex-1 flex flex-col items-center">
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
                            completed ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-[#1d6fa4] border-[#1d6fa4] text-white" : "bg-white border-gray-200 text-gray-400"
                          }`}>
                            {idx + 1}
                          </div>
                          <span className={`text-[8px] mt-0.5 truncate max-w-[50px] font-semibold ${active ? "text-[#1d6fa4] font-bold" : completed ? "text-emerald-500" : "text-gray-400"}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: TIMELINE */}
          {activeTab === "timeline" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
              
              {/* Progress Card */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-700 uppercase">Installation Milestones</span>
                  <span className="text-sm font-extrabold text-[#1d6fa4]">{progressPercent}%</span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden mb-4">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-[#1d6fa4] rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Progress Stepper List */}
                <div className="flex flex-col gap-4 pl-2 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                  {getTimelineSteps().map((step, idx) => (
                    <div key={step.label} className="flex items-center gap-3.5 relative">
                      <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center border-2 shrink-0 z-10 ${
                        step.completed
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : step.active
                            ? "bg-white border-[#1d6fa4] text-[#1d6fa4] animate-pulse"
                            : "bg-white border-gray-200 text-gray-400"
                      }`}>
                        {step.completed ? (
                          <CheckCircle2 size={10} className="fill-emerald-500 text-white" />
                        ) : (
                          <span className="text-[9px] font-bold">{idx + 1}</span>
                        )}
                      </div>
                      <div className="flex-1 flex justify-between items-center">
                        <span className={`text-xs font-bold ${step.active ? "text-gray-900 font-extrabold" : step.completed ? "text-gray-800" : "text-gray-400"}`}>
                          {step.label}
                        </span>
                        {step.active && (
                          <span className="text-[9px] bg-blue-50 text-blue-500 font-extrabold border border-blue-100 rounded px-1 py-0.2 animate-pulse uppercase">
                            Current Stage
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pipeline Stage Changer */}
              <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Advance Pipeline Stage
                </h4>
                <div className="flex gap-2 relative">
                  <select
                    value={project.customer.currentStage}
                    disabled={isSaving}
                    onChange={(e) => handleUpdate("currentStage", e.target.value)}
                    className="flex-1 h-9 rounded-lg border border-gray-200 bg-white hover:border-gray-300 px-3 pr-8.5 text-xs text-gray-700 font-semibold outline-none transition-all focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 cursor-pointer appearance-none shadow-xs"
                    style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                  >
                    <option value="QUOTATION_APPROVED">Approved</option>
                    <option value="INVOICE_ISSUED">Invoiced</option>
                    <option value="PAYMENT_RECEIVED">Paid</option>
                    <option value="INSTALLATION_STARTED">Installation Started</option>
                    <option value="INSTALLATION_COMPLETED">Installation Completed</option>
                    <option value="MATERIAL_RECONCILIATION">Reconciliation</option>
                    <option value="SERVICE_MAINTENANCE">Service / Handover</option>
                  </select>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: MATERIALS */}
          {activeTab === "materials" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
                           <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="p-3.5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Material Reconciliation</span>
                  <span className="text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-lg border border-amber-250/40 font-extrabold uppercase">
                    Audited Allocations
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50/20 border-b border-gray-100 text-[9px] text-gray-400 uppercase font-bold select-none">
                        <th className="px-3.5 py-2.5">Material</th>
                        <th className="px-3.5 py-2.5 text-center">Req.</th>
                        <th className="px-3.5 py-2.5 text-center">Issued</th>
                        <th className="px-3.5 py-2.5 text-center">Used</th>
                        <th className="px-3.5 py-2.5 text-center">Shortage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {project.materialReconciliations && project.materialReconciliations.length > 0 ? (
                        project.materialReconciliations.map((m) => {
                          const req = Number(m.requiredQty);
                          const issued = Number(m.issuedQty);
                          const shortage = Math.max(0, req - issued);

                          return (
                            <tr key={m.id} className="hover:bg-gray-55/30 transition-colors font-medium">
                              <td className="px-3.5 py-3">
                                <div className="text-[11px] font-bold text-gray-800 leading-tight">
                                  {m.material.name}
                                </div>
                                <div className="text-[9px] text-gray-400 mt-0.5 font-bold">
                                  {m.material.brand?.name} • {m.material.unit}
                                </div>
                              </td>
                              <td className="px-3.5 py-3 text-center font-bold text-gray-700">{req}</td>
                              <td className="px-3.5 py-3 text-center font-bold text-gray-700">{issued}</td>
                              <td className="px-3.5 py-3 text-center font-bold text-gray-600">{Number(m.usedQty)}</td>
                              <td className={`px-3.5 py-3 text-center font-extrabold ${shortage > 0 ? "text-rose-600 bg-rose-50/40 rounded" : "text-gray-400"}`}>
                                {shortage}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-3.5 py-8 text-center text-gray-400 font-semibold bg-white">
                            No material reconciliation data recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: PAYMENTS */}
          {activeTab === "payments" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
              
              {/* Payment Summary Metrics */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Payment Collection Status
                </h4>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Valuation</span>
                    <div className="text-xs font-extrabold text-gray-800 mt-0.5">₹{(projectValue/100000).toFixed(2)}L</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Collected</span>
                    <div className="text-xs font-extrabold text-emerald-600 mt-0.5">₹{(totalPaid/100000).toFixed(2)}L</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Outstanding</span>
                    <div className="text-xs font-extrabold text-rose-500 mt-0.5">₹{(pendingAmount/100000).toFixed(2)}L</div>
                  </div>
                </div>

                <div className="mt-3 flex justify-between items-center text-xs">
                  <span className="text-gray-400 font-semibold">Payment Status</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    paymentStatus === "Fully Paid" ? "bg-emerald-50 text-emerald-700" : paymentStatus === "Partially Paid" ? "bg-blue-50 text-blue-700" : "bg-rose-50 text-rose-700"
                  }`}>
                    {paymentStatus}
                  </span>
                </div>
              </div>

              {/* Transactions History */}
              <div className="bg-white rounded-2xl border border-gray-255 overflow-hidden shadow-xs">
                <div className="p-3.5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Payments Logs</span>
                  <DollarSign size={13} className="text-gray-450" />
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50/20 border-b border-gray-100 text-[9px] text-gray-400 uppercase font-bold select-none">
                        <th className="px-3.5 py-2.5">Date</th>
                        <th className="px-3.5 py-2.5">Txn ID / Mode</th>
                        <th className="px-3.5 py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {invoice && invoice.payments && invoice.payments.length > 0 ? (
                        invoice.payments.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50/50 transition-colors font-medium">
                            <td className="px-3.5 py-3 text-gray-400 font-semibold">
                              {new Date(p.paidAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                            </td>
                            <td className="px-3.5 py-3 text-gray-800">
                              <div className="font-extrabold">{p.paymentMode}</div>
                              <div className="text-[9px] text-gray-400 mt-0.5 truncate max-w-[120px] font-bold">{p.transactionId || "No Txn ID"}</div>
                            </td>
                            <td className="px-3.5 py-3 text-right font-extrabold text-emerald-600">
                              ₹{Number(p.amount).toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-3.5 py-8 text-center text-gray-400 font-semibold bg-white">
                            No transactions recorded for this invoice.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: TEAM */}
          {activeTab === "team" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
              
              {/* Assigned Site Engineer dropdown */}
              <div className="bg-white rounded-2xl border border-gray-200/80 p-4.5 shadow-xs">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Update Team Assignment
                </h4>
                <div className="flex flex-col gap-1.5 relative">
                  <span className="text-[10.5px] text-gray-400 font-bold">Site Engineer</span>
                  <select
                    value={project.assignedEngineerId || ""}
                    disabled={isSaving}
                    onChange={(e) => handleUpdate("assignedEngineerId", e.target.value)}
                    className="h-9 w-full rounded-lg border border-gray-200 bg-white hover:border-gray-300 px-3 pr-8 text-xs text-gray-750 font-semibold outline-none transition-all focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 cursor-pointer appearance-none shadow-xs"
                    style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                  >
                    <option value="">Unassigned</option>
                    {engineers.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Execution Team */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Users size={12} className="text-[#1d6fa4]" /> Execution Team
                </h4>
                
                <div className="flex flex-col gap-3">
                  
                  {/* Site Engineer Chip */}
                  <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                        {project.assignedEngineer ? project.assignedEngineer.name.split(" ").map((x: string) => x[0]).join("") : "?"}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-800 leading-tight">
                          {project.assignedEngineer?.name || "Unassigned"}
                        </div>
                        <div className="text-[9px] text-gray-400 mt-0.5">Site Engineer (Assigned)</div>
                      </div>
                    </div>
                    {project.assignedEngineer?.phone && (
                      <span className="text-[10px] font-bold text-gray-600">{project.assignedEngineer.phone}</span>
                    )}
                  </div>

                  {/* Supervisor Chip */}
                  <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">
                        AS
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-800 leading-tight">
                          Anand Selvam
                        </div>
                        <div className="text-[9px] text-gray-400 mt-0.5">Regional Supervisor (Operations)</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-600">9000020002</span>
                  </div>

                  {/* Installation Lead Chip */}
                  <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">
                        FS
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-800 leading-tight">
                          Fuji Crew Alpha
                        </div>
                        <div className="text-[9px] text-gray-400 mt-0.5">On-site Installation Labor Team</div>
                      </div>
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-600 font-extrabold border border-emerald-100 px-1.5 py-0.2 rounded uppercase">
                      Active
                    </span>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 6: DOCUMENTS */}
          {activeTab === "documents" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-150">
              
              <div className="bg-white rounded-xl border border-gray-150 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">
                  Required Document Checklist
                </h4>
                
                <div className="flex flex-col gap-2.5">
                  {/* Hardcoded system docs */}
                  <div className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2 pr-4">
                      <FileText size={14} className="text-[#1d6fa4] shrink-0" />
                      <div>
                        <div className="font-bold text-gray-800">Quotation Document</div>
                        <div className="text-[9px] text-gray-400">Auto-generated pdf summary</div>
                      </div>
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold border border-emerald-150 px-2 py-0.5 rounded uppercase">
                      Generated
                    </span>
                  </div>

                  {/* Customer specific documents checklist from DB */}
                  {project.customer.customerDocuments && project.customer.customerDocuments.length > 0 ? (
                    project.customer.customerDocuments.map((doc) => {
                      const uploaded = doc.documentValue !== "Pending";
                      return (
                        <div key={doc.id} className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100">
                          <div className="flex items-center gap-2 pr-4">
                            <FileText size={14} className="text-[#1d6fa4] shrink-0" />
                            <div>
                              <div className="font-bold text-gray-800">{doc.document.name}</div>
                              <div className="text-[9px] text-gray-400 truncate max-w-[200px]">
                                {uploaded ? doc.documentValue : "Required for grid-tie / physical mapping"}
                              </div>
                            </div>
                          </div>
                          <span className={`text-[9px] font-extrabold border px-2 py-0.5 rounded uppercase ${
                            uploaded ? "bg-emerald-50 text-emerald-700 border-emerald-150" : "bg-amber-50 text-amber-700 border-amber-150 animate-pulse"
                          }`}>
                            {uploaded ? "Uploaded" : "Pending"}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center p-4 text-xs text-gray-400 font-semibold">
                      No document checklist records synced for this customer.
                    </div>
                  )}

                  {/* Completion Certificate (simulated) */}
                  <div className="flex justify-between items-center text-xs p-2 rounded bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2 pr-4">
                      <FileText size={14} className="text-[#1d6fa4] shrink-0" />
                      <div>
                        <div className="font-bold text-gray-800">Completion Certificate</div>
                        <div className="text-[9px] text-gray-400">Final commissioned electrical NOC</div>
                      </div>
                    </div>
                    <span className={`text-[9px] font-extrabold border px-2 py-0.5 rounded uppercase ${
                      project.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-50 text-gray-400 border-gray-200"
                    }`}>
                      {project.status === "COMPLETED" ? "Generated" : "Pending"}
                    </span>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
