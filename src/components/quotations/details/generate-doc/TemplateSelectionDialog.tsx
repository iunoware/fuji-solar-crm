"use client";

import { useState, useEffect, useMemo } from "react";
import {
  X,
  FileOutput,
  Loader2,
  AlertCircle,
  RefreshCw,
  LayoutGrid,
  FileX,
} from "lucide-react";
import TemplateCard, { type TemplateItem } from "./TemplateCard";
import TemplatePreviewPanel from "./TemplatePreviewPanel";
import TemplateFilters, { type FilterState } from "./TemplateFilters";

interface TemplateSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  quotationId: string;
  quotationNumber?: string;
  customerName: string;
  /** Called after a successful generation with the downloaded filename */
  onSuccess: (fileName: string, templateName: string) => void;
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: "",
  variant: "",
  sortBy: "newest",
};

export default function TemplateSelectionDialog({
  isOpen,
  onClose,
  quotationId,
  quotationNumber,
  customerName,
  onSuccess,
}: TemplateSelectionDialogProps) {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateItem | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load templates from API whenever dialog opens
  useEffect(() => {
    if (!isOpen) return;
    setSelectedTemplate(null);
    setFilters(DEFAULT_FILTERS);
    loadTemplates();
  }, [isOpen]);

  const loadTemplates = async () => {
    setIsLoadingTemplates(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/quotations/templates");
      if (!res.ok) throw new Error("Failed to load templates.");
      const data = await res.json();
      // Only show active templates
      const activeOnly = (data.templates ?? []).filter(
        (t: TemplateItem) => t.status === "Active"
      );
      setTemplates(activeOnly);
    } catch (err: any) {
      setLoadError(err.message || "Could not load templates.");
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  // Filtered + sorted templates
  const filteredTemplates = useMemo(() => {
    let result = [...templates];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((t) => t.name.toLowerCase().includes(q));
    }
    if (filters.category) {
      result = result.filter((t) => t.category === filters.category);
    }
    if (filters.variant) {
      result = result.filter((t) => (t.variant ?? "N/A") === filters.variant);
    }

    if (filters.sortBy === "oldest") {
      result.sort((a, b) => a.uploadedDate.localeCompare(b.uploadedDate));
    } else if (filters.sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }
    // default: newest first (API already returns version desc)

    return result;
  }, [templates, filters]);

  const canGenerate = Boolean(selectedTemplate);

  const handleGenerate = async () => {
    if (!selectedTemplate) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`/api/quotations/${quotationId}/generate-docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: selectedTemplate.id }),
      });

      if (!res.ok) {
        const errText = await res.text();
        let message = errText;
        try {
          const json = JSON.parse(errText);
          message = json.error || errText;
        } catch {}
        throw new Error(message);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const disposition = res.headers.get("content-disposition");
      let fileName = `${quotationNumber ?? quotationId}-${(customerName || "Customer").replace(/\s+/g, "-")}.docx`;
      if (disposition) {
        const m = disposition.match(/filename="?([^"]+)"?/);
        if (m) fileName = m[1];
      }

      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onSuccess(fileName, selectedTemplate.name);
      onClose();
    } catch (err: any) {
      // Surface error inside dialog without closing
      setLoadError(err.message || "Failed to generate document.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] forced-light"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal shell */}
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1d6fa4] text-white flex-shrink-0">
              <FileOutput size={18} className="stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 m-0 leading-tight">
                Generate Quotation Document
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Select the template to use for{" "}
                <span className="font-semibold text-slate-700">
                  {quotationNumber ?? quotationId}
                </span>{" "}
                · {customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Body ───────────────────────────────────────────────────── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* Left pane — template list */}
          <div className="flex flex-col flex-1 min-w-0 border-r border-slate-200">

            {/* Filters */}
            <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex-shrink-0">
              <TemplateFilters
                filters={filters}
                onChange={setFilters}
                totalCount={templates.length}
                filteredCount={filteredTemplates.length}
              />
            </div>

            {/* List area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
              {/* Loading state */}
              {isLoadingTemplates && (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                  <Loader2 size={28} className="animate-spin" />
                  <p className="text-xs font-semibold">Loading templates…</p>
                </div>
              )}

              {/* Error state */}
              {!isLoadingTemplates && loadError && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                    <AlertCircle size={22} />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 text-center max-w-xs">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={loadTemplates}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    Retry
                  </button>
                </div>
              )}

              {/* Empty state */}
              {!isLoadingTemplates && !loadError && filteredTemplates.length === 0 && (
                <div className="flex flex-col items-center justify-center py-14 gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    {templates.length === 0 ? (
                      <FileX size={26} />
                    ) : (
                      <LayoutGrid size={26} />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-700">
                      {templates.length === 0 ? "No active templates" : "No matching templates"}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      {templates.length === 0
                        ? "Upload an active template in Template Management before generating a document."
                        : "Try adjusting your search or filter criteria."}
                    </p>
                  </div>
                  {templates.length === 0 && (
                    <a
                      href="/quotations/templates"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1d6fa4] text-[#1d6fa4] text-xs font-bold hover:bg-sky-50 transition-colors cursor-pointer"
                    >
                      Go to Template Management
                    </a>
                  )}
                </div>
              )}

              {/* Template cards */}
              {!isLoadingTemplates && !loadError &&
                filteredTemplates.map((t) => (
                  <TemplateCard
                    key={t.id}
                    template={t}
                    isSelected={selectedTemplate?.id === t.id}
                    onSelect={setSelectedTemplate}
                  />
                ))}
            </div>
          </div>

          {/* Right pane — detail panel */}
          <div className="hidden md:flex flex-col w-72 xl:w-80 flex-shrink-0 bg-slate-50/40">
            {selectedTemplate ? (
              <TemplatePreviewPanel template={selectedTemplate} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-300">
                  <FileOutput size={26} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-600">No template selected</p>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Select a template from the list to preview its details here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-4 px-6 py-3.5 border-t border-slate-200 bg-slate-50/60 flex-shrink-0">
          <div className="flex items-center gap-2">
            {selectedTemplate ? (
              <p className="text-xs text-slate-700 font-semibold">
                <span className="text-slate-400 font-medium">Using: </span>
                {selectedTemplate.name}
                <span className="ml-1.5 text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md">
                  {selectedTemplate.version}
                </span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                No template selected — select one to enable generation.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate || isGenerating}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                canGenerate && !isGenerating
                  ? "bg-[#1d6fa4] border border-[#1d6fa4] text-white hover:bg-[#15537c] shadow-sm hover:shadow-md"
                  : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              {isGenerating ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <FileOutput size={13} />
              )}
              {isGenerating ? "Generating…" : "Generate DOCX"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
