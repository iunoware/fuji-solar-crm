"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";

// Component Imports
import TemplateHeader from "@/components/quotations/templates/TemplateHeader";
import KpiCards from "@/components/quotations/templates/KpiCards";
import TemplateFilters from "@/components/quotations/templates/TemplateFilters";
import ViewToggle from "@/components/quotations/templates/ViewToggle";
import TemplateGrid from "@/components/quotations/templates/TemplateGrid";
import TemplateTable from "@/components/quotations/templates/TemplateTable";
import EmptyState from "@/components/quotations/templates/EmptyState";
import UploadTemplateModal from "@/components/quotations/templates/UploadTemplateModal";
import TemplateDrawer from "@/components/quotations/templates/TemplateDrawer";
import ConfirmModal from "@/components/quotations/templates/ConfirmModal";

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  variant: string;
  customerType?: string;
  version: string;
  status: "Active" | "Inactive";
  uploadedBy: string;
  uploadedDate: string;
  lastUpdated: string;
  usageCount: number;
  description: string;
}

export default function QuotationTemplatesPage() {
  
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load templates from DB API
  const fetchTemplates = async () => {
    try {
      const res = await fetch("/api/quotations/templates");
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (err) {
      console.error("Failed to load templates from database:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);
  
  // Modals / Drawer toggles
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedDrawerTemplate, setSelectedDrawerTemplate] = useState<TemplateItem | null>(null);
  const [replacingTemplate, setReplacingTemplate] = useState<TemplateItem | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<TemplateItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [customerTypeFilter, setCustomerTypeFilter] = useState("");
  const [categoryFilter , setCategoryFilter] = useState("");
  const [variantFilter, setVariantFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [versionFilter, setVersionFilter] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [uploadedByFilter, setUploadedByFilter] = useState("");

  // Persistent Layout view preference
  useEffect(() => {
    const cachedView = localStorage.getItem("template_view_mode") as "grid" | "table";
    if (cachedView === "grid" || cachedView === "table") {
      setViewMode(cachedView);
    }
  }, []);

  const handleSetViewMode = (mode: "grid" | "table") => {
    setViewMode(mode);
    localStorage.setItem("template_view_mode", mode);
  };

  // KPIs calculations
  const total = templates.length;
  const active = templates.filter(t => t.status === "Active").length;
  const inactive = templates.filter(t => t.status === "Inactive").length;
  const latestVersion = templates.length > 0 ? templates[0].version : "V1";
  
  const mostUsedName = templates.length > 0 
    ? [...templates].sort((a,b) => b.usageCount - a.usageCount)[0].name
    : "None";

  // Database handlers
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchTemplates();
    toast.success("Templates list refreshed from database.");
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/quotations/templates/${id}/toggle`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to toggle template status (${res.status}).`);
      }
      toast.success(`Template status updated.`);
      fetchTemplates();
    } catch (err: any) {
      toast.error(err.message || "Failed to toggle template status.");
    }
  };

  const handleDelete = (id: string) => {
    const target = templates.find((t) => t.id === id);
    if (target) {
      setDeletingTemplate(target);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTemplate) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/quotations/templates/${deletingTemplate.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to delete template (${res.status}).`);
      }
      toast.success(`Template deleted successfully`);
      if (selectedDrawerTemplate && selectedDrawerTemplate.id === deletingTemplate.id) {
        setSelectedDrawerTemplate(null);
      }
      setDeletingTemplate(null);
      fetchTemplates();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete template.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDuplicate = (temp: TemplateItem) => {
    const vMatch = temp.version.match(/\d+/);
    const nextVer = vMatch ? `V${parseInt(vMatch[0]) + 1}` : "V2";
    
    const clone: TemplateItem = {
      ...temp,
      id: `temp-${Date.now()}`,
      name: `${temp.name} (Copy)`,
      version: nextVer,
      usageCount: 0,
      uploadedDate: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0]
    };

    setTemplates(prev => [clone, ...prev]);
    toast.success(`Duplicated layout clone created as version ${nextVer}`);
  };

  const handleDownload = async (temp: TemplateItem) => {
    try {
      toast.loading(`Downloading ${temp.name}.docx...`, { id: `dl-${temp.id}` });
      const res = await fetch(`/api/quotations/templates/${temp.id}/download`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "404 Template file not found");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const downloadName = temp.name.endsWith(".docx") ? temp.name : `${temp.name}.docx`;
      a.download = downloadName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded ${downloadName}`, { id: `dl-${temp.id}` });
    } catch (err: any) {
      console.error("❌ Download error:", err);
      toast.error(err.message || "Failed to download template file.", { id: `dl-${temp.id}` });
    }
  };

  const handleReplace = (temp: TemplateItem) => {
    setReplacingTemplate(temp);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingTemplate) return;

    if (!file.name.toLowerCase().endsWith(".docx")) {
      toast.error("Only DOCX files allowed");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      toast.loading("Replacing template file...", { id: "replace-toast" });
      let res = await fetch(`/api/quotations/templates/${replacingTemplate.id}/replace`, {
        method: "POST",
        body: formData,
      });

      if (res.status === 404) {
        // Fallback to PUT on the template base route
        res = await fetch(`/api/quotations/templates/${replacingTemplate.id}`, {
          method: "PUT",
          body: formData,
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to replace template file (${res.status}).`);
      }

      toast.success("Template file replaced successfully!", { id: "replace-toast" });

      await fetchTemplates();

      if (selectedDrawerTemplate && selectedDrawerTemplate.id === replacingTemplate.id) {
        setSelectedDrawerTemplate((prev) =>
          prev
            ? {
                ...prev,
                version: data.template?.version || prev.version,
                lastUpdated: data.template?.lastUpdated || "Just now",
              }
            : null
        );
      }
    } catch (err: any) {
      console.error("❌ Replace error:", err);
      toast.error(err.message || "Failed to replace template file.", { id: "replace-toast" });
    } finally {
      e.target.value = "";
      setReplacingTemplate(null);
    }
  };

  const handleUpload = () => {
    fetchTemplates();
  };

  // Filter & Search Logic
  const filteredTemplates = templates
    .filter(t => {
      const matchSearch = 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchCustomerType = !customerTypeFilter || (t.customerType || "Residential") === customerTypeFilter;
      const matchCategory = !categoryFilter || t.category === categoryFilter;
      const matchVariant = !variantFilter || t.variant === variantFilter;
      const matchStatus = !statusFilter || t.status === statusFilter;
      const matchVersion = !versionFilter || t.version === versionFilter;
      const matchUploader = !uploadedByFilter || t.uploadedBy.toLowerCase().includes(uploadedByFilter.toLowerCase());

      return matchSearch && matchCustomerType && matchCategory && matchVariant && matchStatus && matchVersion && matchUploader;
    })
    .sort((a, b) => {
      if (sortBy === "usage") return b.usageCount - a.usageCount;
      if (sortBy === "date") return new Date(b.uploadedDate).getTime() - new Date(a.uploadedDate).getTime();
      return a.name.localeCompare(b.name);
    });

  const isFilterEmpty = filteredTemplates.length === 0;

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-16">
      
      {/* Header Container */}
      <header className="border-b border-slate-200 bg-white px-6 py-5 shadow-xs shrink-0">
        <div className="mx-auto max-w-7xl">
          <TemplateHeader
            onUploadClick={() => setIsUploadModalOpen(true)}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        </div>
      </header>

      {/* Main Workspace Space */}
      <main className="mx-auto max-w-7xl w-full px-6 mt-6 flex flex-col gap-6 flex-1">
        
        {/* KPI Panel Row */}
        <KpiCards
          total={total}
          active={active}
          inactive={inactive}
          // latestVersion={latestVersion}
          mostUsedName={mostUsedName}
        />

        {/* Filter Toolbar Panel */}
        <TemplateFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          customerTypeFilter={customerTypeFilter}
          setCustomerTypeFilter={setCustomerTypeFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          variantFilter={variantFilter}
          setVariantFilter={setVariantFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          versionFilter={versionFilter}
          setVersionFilter={setVersionFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          uploadedByFilter={uploadedByFilter}
          setUploadedByFilter={setUploadedByFilter}
        />

        {/* Layout Preferences switch row */}
        <ViewToggle
          viewMode={viewMode}
          setViewMode={handleSetViewMode}
          resultCount={filteredTemplates.length}
        />

        {/* Empty State vs Views render */}
        {isFilterEmpty ? (
          <EmptyState
            onUploadClick={() => setIsUploadModalOpen(true)}
            onClearFilters={clearAllFilters}
            isFilterEmpty={templates.length > 0}
          />
        ) : viewMode === "grid" ? (
          <TemplateGrid
            templates={filteredTemplates as any}
            onSelect={(temp: any) => setSelectedDrawerTemplate(temp)}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate as any}
            onDownload={handleDownload as any}
            onReplace={handleReplace as any}
          />
        ) : (
          <TemplateTable
            templates={filteredTemplates as any}
            onSelect={(temp: any) => setSelectedDrawerTemplate(temp)}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate as any}
            onDownload={handleDownload as any}
            onReplace={handleReplace as any}
          />
        )}

      </main>

      {/* Hidden File Input for Replace Action */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".docx"
        className="hidden"
        onChange={handleFileSelected}
      />

      {/* Upload Dialog Modal Sheet */}
      {isUploadModalOpen && (
        <UploadTemplateModal
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handleUpload}
        />
      )}

      {/* Right Drawer Layout */}
      {selectedDrawerTemplate && (
        <TemplateDrawer
          template={selectedDrawerTemplate}
          onClose={() => setSelectedDrawerTemplate(null)}
          onDownload={handleDownload as any}
          onReplace={handleReplace as any}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingTemplate}
        title="Delete Template?"
        message={`Are you sure you want to delete template "${deletingTemplate?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingTemplate(null)}
      />

    </div>
  );

  function clearAllFilters() {
    setSearchQuery("");
    setCategoryFilter("");
    setVariantFilter("");
    setStatusFilter("");
    setVersionFilter("");
    setSortBy("name");
    setUploadedByFilter("");
  }
}
