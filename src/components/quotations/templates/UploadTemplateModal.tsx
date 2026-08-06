"use client";

import { useState, useRef, useEffect } from "react";
import { X, FileCode, Upload, CheckCircle2, RefreshCw, AlertTriangle, HelpCircle, Check, Activity, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { extractPlaceholdersFromDocx, calculateTemplateHealth, HealthScoreResult } from "@/lib/docx-engine/parser";

interface UploadTemplateModalProps {
  onClose: () => void;
  onUpload: (newTemplate: {
    name: string;
    category: string;
    variant: string;
    version: string;
    description: string;
  }) => void;
}

export default function UploadTemplateModal({
  onClose,
  onUpload
}: UploadTemplateModalProps) {
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Solar System");
  const [variant, setVariant] = useState("On Grid");
  const [productModel, setProductModel] = useState("");
  const [version, setVersion] = useState("V1");
  
  // File upload & Health Score state
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; date: string } | null>(null);
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [healthResult, setHealthResult] = useState<HealthScoreResult | null>(null);
  const [extractedTagsList, setExtractedTagsList] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recalculate health score whenever category changes if file attached
  useEffect(() => {
    if (extractedTagsList.length > 0) {
      const health = calculateTemplateHealth(extractedTagsList, category);
      setHealthResult(health);
    }
  }, [category, extractedTagsList]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = async (file: File) => {
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (ext !== ".docx") {
      toast.error("Only .docx templates are supported. Please upload a Word Document.");
      return;
    }

    const sizeStr = (file.size / 1024).toFixed(1) + " KB";
    const dateStr = new Date().toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

    setSelectedFileObj(file);
    setSelectedFile({
      name: file.name,
      size: sizeStr,
      date: dateStr
    });
    
    // Auto-fill template name if empty
    if (!name) {
      setName(file.name.replace(/\.docx$/i, "").replace(/[-_]/g, " "));
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const extracted = extractPlaceholdersFromDocx(Buffer.from(arrayBuffer));
      setExtractedTagsList(extracted.tags);
      const health = calculateTemplateHealth(extracted.tags, category);
      setHealthResult(health);
      toast.success(`Scanned ${extracted.tags.length} template placeholders! Health Score: ${health.score}%`);
    } catch (err) {
      console.error("Failed to parse DOCX file client-side:", err);
      toast.success("File attached successfully!");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Please enter a template configuration name.");
      return;
    }
    if (!selectedFileObj) {
      toast.error("Please attach a DOCX template file blueprint.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFileObj);
      formData.append("name", name.trim());
      formData.append("category", category);
      formData.append("variant", category === "Solar System" ? variant : "N/A");
      formData.append("productModel", productModel.trim());
      formData.append("version", version);
      formData.append("description", description.trim());

      const res = await fetch("/api/quotations/templates", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.status === 409 && data.requiresConfirmation) {
        const confirmReplace = window.confirm(
          `A template already exists for this quotation type.\n\n"${data.message}"\n\nWould you like to replace it? The old template will become inactive.`
        );
        if (confirmReplace) {
          formData.append("replaceExisting", "true");
          const replaceRes = await fetch("/api/quotations/templates", {
            method: "POST",
            body: formData,
          });
          const replaceData = await replaceRes.json();
          if (!replaceRes.ok) {
            throw new Error(replaceData.error || "Failed to replace template.");
          }
          onUpload({
            name: replaceData.template?.name || name.trim(),
            category: replaceData.template?.category || category,
            variant: replaceData.template?.variant || (category === "Solar System" ? variant : "N/A"),
            version: replaceData.template?.version || version,
            description: description.trim(),
          });
          onClose();
          toast.success("Template replaced and activated successfully!");
          return;
        }
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to upload template.");
      }

      onUpload({
        name: data.template?.name || name.trim(),
        category: data.template?.category || category,
        variant: data.template?.variant || (category === "Solar System" ? variant : "N/A"),
        version: data.template?.version || version,
        description: description.trim(),
      });

      onClose();
      toast.success("Template uploaded and activated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload template.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-9999 animate-in fade-in duration-200">
      
      {/* Centered Modal Sheet Card */}
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full flex flex-col shadow-2xl overflow-hidden text-xs relative max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="border-b border-slate-150/80 px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <FileCode size={18} className="text-[#1d6fa4]" />
            <h3 className="text-sm font-black text-slate-950 m-0">Upload Quotation Template</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-50 rounded-lg text-slate-450 hover:text-slate-700 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable form details */}
        <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-4">
          
          {/* Section 1: Meta Infos */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Template Configurations</h4>
            
            {/* Grid fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="font-bold text-slate-750">Template Name</label>
                <input
                  type="text"
                  placeholder="e.g. Residential 3-Phase PM Surya Ghar layout"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium focus:ring-1 focus:ring-[#1d6fa4] transition"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-750">Product Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="px-3 py-2 border border-slate-200 bg-white rounded-xl outline-none text-slate-700 font-semibold cursor-pointer"
                >
                  <option value="Solar System">Solar System</option>
                  <option value="Solar Water Heater">Solar Water Heater</option>
                  <option value="Solar Water Pump">Solar Water Pump</option>
                  <option value="Solar Street Light">Solar Street Light</option>
                </select>
              </div>

              {category === "Solar System" && (
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-750">Grid Connection Variant</label>
                  <select
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    className="px-3 py-2 border border-slate-200 bg-white rounded-xl outline-none text-slate-700 font-semibold cursor-pointer"
                  >
                    <option value="On Grid">On Grid</option>
                    <option value="Off Grid">Off Grid</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-750">Product Model (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 500 LPD ETC, 25W, 5 HP"
                  value={productModel}
                  onChange={(e) => setProductModel(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-750">Active Version</label>
                <input
                  type="text"
                  placeholder="V1"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="font-bold text-slate-750">Template Description</label>
                <textarea
                  placeholder="Enter short details on layout binding parameters or version logs..."
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium resize-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Drag & Drop Zone */}
          <div className="flex flex-col gap-2">
            <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none leading-none">Document Upload</h4>
            
            <input
              type="file"
              ref={fileInputRef}
              accept=".docx"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition select-none ${
                isDragOver
                  ? "border-[#1d6fa4] bg-sky-50/30"
                  : "border-slate-200 hover:border-slate-350 hover:bg-slate-50/40"
              }`}
            >
              <div className="h-10 w-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 shadow-inner">
                <Upload size={18} className="stroke-[1.5]" />
              </div>
              
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-slate-700">Click to choose or drag document here</span>
                <span className="text-[10px] text-slate-400 font-semibold mt-0.5">MS Word formats (.docx) only</span>
              </div>
            </div>
          </div>

          {/* Section 3: File Attachment Preview & Health Score Analysis */}
          {selectedFile && (
            <div className="flex flex-col gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-2 duration-150 select-none">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#1d6fa4] border border-blue-100 flex items-center justify-center shadow-inner">
                    <FileCode size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 truncate max-w-[200px]" title={selectedFile.name}>
                      {selectedFile.name}
                    </span>
                    <span className="text-[9.5px] text-slate-400 font-semibold mt-0.5">
                      Size: {selectedFile.size} • Uploaded: {selectedFile.date}
                    </span>
                  </div>
                </div>
                
                <div className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 size={16} className="stroke-[2.5]" />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">Scanned</span>
                </div>
              </div>

              {/* Template Health Analysis Card */}
              {healthResult && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3.5 animate-in fade-in duration-200">
                  {/* Score Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 select-none">
                    <div className="flex items-center gap-2">
                      <Activity size={16} className="text-[#1d6fa4]" />
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
                        Template Health Score
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-black text-[10px] uppercase border ${
                        healthResult.status === "EXCELLENT"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : healthResult.status === "GOOD"
                          ? "bg-sky-50 text-sky-700 border-sky-200"
                          : healthResult.status === "NEEDS_ATTENTION"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}>
                        {healthResult.status.replace(/_/g, " ")}
                      </span>

                      <span className="text-sm font-black text-slate-900">
                        {healthResult.score}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden select-none">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        healthResult.score >= 85
                          ? "bg-emerald-500"
                          : healthResult.score >= 70
                          ? "bg-sky-500"
                          : healthResult.score >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${healthResult.score}%` }}
                    />
                  </div>

                  {/* Health Breakdown Metrics */}
                  <div className="grid grid-cols-4 gap-2 text-center text-[10.5px] select-none font-bold">
                    <div className="bg-white border border-slate-200 p-2 rounded-xl">
                      <span className="text-slate-400 block text-[9px] uppercase">Detected</span>
                      <span className="text-slate-800 text-xs font-black">{healthResult.totalDetected}</span>
                    </div>
                    <div className="bg-emerald-50/70 border border-emerald-200/80 p-2 rounded-xl text-emerald-800">
                      <span className="block text-[9px] uppercase">Valid</span>
                      <span className="text-xs font-black">{healthResult.validCount}</span>
                    </div>
                    <div className="bg-amber-50/70 border border-amber-200/80 p-2 rounded-xl text-amber-800">
                      <span className="block text-[9px] uppercase">Unknown</span>
                      <span className="text-xs font-black">{healthResult.unknownCount}</span>
                    </div>
                    <div className="bg-rose-50/70 border border-rose-200/80 p-2 rounded-xl text-rose-800">
                      <span className="block text-[9px] uppercase">Missing</span>
                      <span className="text-xs font-black">{healthResult.missingCount}</span>
                    </div>
                  </div>

                  {/* Highlights: Unknown Tags & Suggestions */}
                  {healthResult.unknownTags.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-amber-800 font-extrabold text-[11px]">
                        <AlertTriangle size={14} />
                        <span>Unknown Placeholders Detected ({healthResult.unknownTags.length}):</span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {healthResult.unknownTags.map((tag) => {
                          const suggestion = healthResult.suggestions[tag];
                          return (
                            <div key={tag} className="flex items-center justify-between text-[10.5px] bg-white border border-amber-200 rounded-lg px-2.5 py-1">
                              <code className="text-amber-900 font-bold font-mono">{"{{"}{tag}{"}}"}</code>
                              {suggestion ? (
                                <span className="text-slate-600 font-semibold flex items-center gap-1">
                                  <Sparkles size={11} className="text-[#1d6fa4]" />
                                  Suggest: <code className="text-[#1d6fa4] font-bold font-mono">{"{{"}{suggestion}{"}}"}</code>
                                </span>
                              ) : (
                                <span className="text-slate-400 font-medium">Unrecognized Tag</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Highlights: Missing Recommended Placeholders */}
                  {healthResult.recommendedMissing.length > 0 && (
                    <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-3 flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-rose-800 font-extrabold text-[11px]">
                        <HelpCircle size={14} />
                        <span>Recommended Placeholders Missing ({healthResult.recommendedMissing.length}):</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {healthResult.recommendedMissing.map((key) => (
                          <span key={key} className="bg-white border border-rose-200 text-rose-800 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                            {"{{"}{key}{"}}"}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal actions footer */}
        <div className="bg-slate-50 border-t border-slate-150/80 px-5 py-3.5 flex items-center justify-end gap-2.5 select-none">
          <button
            type="button"
            onClick={onClose}
            className="px-4.5 py-2 border border-slate-250 bg-white text-slate-650 hover:bg-slate-100 hover:text-slate-900 rounded-xl font-bold text-xs cursor-pointer transition active:scale-95 shadow-sm"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d6fa4] hover:bg-[#15537c] text-white px-4.5 py-2 text-xs font-bold shadow-md transition border-none cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Compiling Layout...
              </>
            ) : (
              <>
                Upload
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
