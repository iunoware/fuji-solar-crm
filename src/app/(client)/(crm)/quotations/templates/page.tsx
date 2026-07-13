"use client";

import { useState } from "react";
import {
  LayoutTemplate,
  Upload,
  RefreshCw,
  Eye,
  FileCode,
  AlertCircle,
  FileSpreadsheet,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { toast } from "sonner";

interface TemplateItem {
  id: string;
  name: string;
  version: string;
  uploadedBy: string;
  uploadedDate: string;
  status: "Active" | "Inactive";
}

const INITIAL_TEMPLATES: TemplateItem[] = [
  {
    id: "temp-1",
    name: "Residential Solar Proposal Template",
    version: "v1.4",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-06-15",
    status: "Active",
  },
  {
    id: "temp-2",
    name: "Commercial Roof-mount Template",
    version: "v2.1",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-06-28",
    status: "Active",
  },
  {
    id: "temp-3",
    name: "Industrial Elevated structure Template",
    version: "v1.0",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-07-02",
    status: "Active",
  },
  {
    id: "temp-4",
    name: "PM Surya Ghar Subsidy Scheme Template",
    version: "v3.0",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-07-09",
    status: "Active",
  },
];

export default function QuotationTemplatesPage() {
  const [templates, setTemplates] = useState<TemplateItem[]>(INITIAL_TEMPLATES);
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Templates list refreshed.");
    }, 300);
  };

  const handleUploadClick = () => {
    toast.info("Upload Template interface is a placeholder (Client-only mode).");
  };

  const handleToggleStatus = (id: string) => {
    const updated = templates.map((temp) => {
      if (temp.id === id) {
        const nextStatus: "Active" | "Inactive" = temp.status === "Active" ? "Inactive" : "Active";
        toast.success(`Template ${temp.name} is now ${nextStatus.toLowerCase()}.`);
        return { ...temp, status: nextStatus };
      }
      return temp;
    });
    setTemplates(updated);
  };

  const handleActionPlaceholder = (actionName: string) => {
    toast.info(`${actionName} action is under development.`);
  };

  return (
    <div className="forced-light bg-[#f9fafb] text-gray-900 min-h-screen w-full flex flex-col font-sans select-none pb-16">
      {/* Header Panel */}
      <header className="border-b border-gray-250/20 bg-white px-6 py-6 shadow-[0_1px_2px_rgba(0,0,0,0.01)] shrink-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-100 bg-[#1d6fa4]/5 text-[#1d6fa4]">
              <LayoutTemplate size={20} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 m-0">
                Quotation Templates
              </h1>
              <p className="mt-1 text-xs text-gray-455 m-0 leading-relaxed font-medium">
                Upload and configure DOCX/PDF blueprint layouts for automated document rendering.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-650 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-gray-50 transition cursor-pointer"
            >
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleUploadClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4 py-2 text-xs font-bold shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition border-none cursor-pointer"
            >
              <Upload size={14} />
              Upload Template
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Space with Spacious Whitespace */}
      <main className="mx-auto max-w-7xl w-full px-6 mt-8 flex flex-col gap-6">
        
        {/* Info Box Card */}
        <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.01)] flex items-start gap-3.5">
          <AlertCircle size={18} className="text-[#1d6fa4] mt-0.5 shrink-0" />
          <div className="flex flex-col gap-1 text-xs text-blue-900 font-medium">
            <span className="font-bold text-gray-900 text-[13px] tracking-tight">Template Binding Engine</span>
            <p className="m-0 text-gray-500 leading-relaxed mt-1">
              These templates define document formatting slots, corporate banners, and structural layouts.
              When generating a proposal document, the fields entered in the quotation form are automatically
              placed inside these placeholders.
            </p>
          </div>
        </div>

        {/* Templates Table Card */}
        <div className="bg-white border border-gray-200/50 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/70 border-b border-gray-100">
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Template Name
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none text-center">
                    Version
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Uploaded By
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Uploaded Date
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none">
                    Status
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-wider font-bold text-gray-400 select-none text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {templates.map((temp) => (
                  <tr key={temp.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10 rounded-lg shrink-0">
                          <FileCode size={16} />
                        </div>
                        <span className="font-semibold text-gray-900 text-[13px] tracking-tight">{temp.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-center">
                      <span className="px-2 py-0.5 bg-gray-100 border border-gray-200/40 rounded font-bold text-gray-600 text-[10.5px]">
                        {temp.version}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-semibold text-gray-700">
                      {temp.uploadedBy}
                    </td>
                    <td className="py-4 px-5 text-gray-500 font-medium">
                      {new Date(temp.uploadedDate).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-4 px-5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border border-transparent uppercase tracking-wider select-none ${
                        temp.status === "Active"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-gray-150/40 text-gray-500"
                      }`}>
                        {temp.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleActionPlaceholder("View")}
                          title="View layout"
                          className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleActionPlaceholder("Replace")}
                          title="Replace template configuration"
                          className="p-1.5 text-gray-400 hover:text-blue-700 hover:bg-blue-50/50 rounded-lg transition-colors border-none bg-transparent cursor-pointer inline-flex"
                        >
                          <FileSpreadsheet size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(temp.id)}
                          title={temp.status === "Active" ? "Disable blueprint" : "Enable blueprint"}
                          className={`p-1.5 rounded-lg border-none bg-transparent cursor-pointer inline-flex transition-colors ${
                            temp.status === "Active" ? "text-emerald-700 hover:bg-emerald-50" : "text-gray-400 hover:bg-gray-100"
                          }`}
                        >
                          {temp.status === "Active" ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
