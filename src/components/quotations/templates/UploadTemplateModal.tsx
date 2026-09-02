"use client";

import { useState, useRef } from "react";
import { X, FileCode, Upload, CheckCircle2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "./ConfirmModal";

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
  const [customerType, setCustomerType] = useState<"Residential" | "Commercial">("Residential");
  const [productModel, setProductModel] = useState("");
  const [version, setVersion] = useState("V1");
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; date: string } | null>(null);
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Replace Confirmation Modal State
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = (file: File) => {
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

  const buildFormData = (replaceExisting = false) => {
    if (!selectedFileObj) return null;
    const formData = new FormData();
    formData.append("file", selectedFileObj);
    formData.append("name", name.trim());
    formData.append("category", category);
    formData.append("variant", category === "Solar System" ? variant : "N/A");
    formData.append("customerType", customerType);
    formData.append("productModel", productModel.trim());
    formData.append("version", version);
    formData.append("description", description.trim());
    if (replaceExisting) {
      formData.append("replaceExisting", "true");
    }
    return formData;
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Please enter a template configuration name.");
      return;
    }
    if (!selectedFileObj) {
      toast.error("Please attach a DOCX template file.");
      return;
    }

    const formData = buildFormData(false);
    if (!formData) return;

    setIsUploading(true);
    try {
      const res = await fetch("/api/quotations/templates", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.status === 409 && data.requiresConfirmation) {
        setShowReplaceModal(true);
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
      toast.success("Template uploaded successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload template.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleExecuteReplace = async () => {
    const formData = buildFormData(true);
    if (!formData) return;

    setIsReplacing(true);
    try {
      const res = await fetch("/api/quotations/templates", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to replace template.");
      }

      onUpload({
        name: data.template?.name || name.trim(),
        category: data.template?.category || category,
        variant: data.template?.variant || (category === "Solar System" ? variant : "N/A"),
        version: data.template?.version || version,
        description: description.trim(),
      });

      setShowReplaceModal(false);
      onClose();
      toast.success("Template replaced successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to replace template.");
    } finally {
      setIsReplacing(false);
    }
  };

  return (
    <>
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
                    placeholder="e.g. Commercial 3-Phase HT Solar Layout"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium focus:ring-1 focus:ring-[#1d6fa4] transition"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="font-bold text-slate-750">Quotation / Customer Type</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setCustomerType("Residential")}
                      className={`py-2 px-3 rounded-lg font-bold text-xs transition cursor-pointer ${
                        customerType === "Residential"
                          ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Residential Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerType("Commercial")}
                      className={`py-2 px-3 rounded-lg font-bold text-xs transition cursor-pointer ${
                        customerType === "Commercial"
                          ? "bg-[#1d6fa4] text-white shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Commercial Template
                    </button>
                  </div>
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
                  <span className="font-bold text-slate-750">Click to choose or drag document here</span>
                  <span className="text-[10px] text-slate-400 font-semibold mt-0.5">MS Word formats (.docx) only</span>
                </div>
              </div>
            </div>

            {/* Section 3: File Attachment Preview */}
            {selectedFile && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-2 duration-150 select-none">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#1d6fa4] border border-blue-100 flex items-center justify-center shadow-inner">
                    <FileCode size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 truncate max-w-[250px]" title={selectedFile.name}>
                      {selectedFile.name}
                    </span>
                    <span className="text-[9.5px] text-slate-400 font-semibold mt-0.5">
                      Size: {selectedFile.size} • Uploaded: {selectedFile.date}
                    </span>
                  </div>
                </div>
                
                <div className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 size={16} className="stroke-[2.5]" />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">Attached</span>
                </div>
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
                  Uploading...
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

      {/* Replace Confirmation Modal */}
      <ConfirmModal
        isOpen={showReplaceModal}
        title="Replace Existing Template?"
        message="A template already exists for this quotation type. Replacing it will mark the old template as inactive."
        confirmText="Replace"
        cancelText="Cancel"
        variant="primary"
        isLoading={isReplacing}
        onConfirm={handleExecuteReplace}
        onClose={() => setShowReplaceModal(false)}
      />
    </>
  );
}
