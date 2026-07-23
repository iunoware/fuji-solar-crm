"use client";

import { useState, useEffect } from "react";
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

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  variant: string;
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

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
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

  const handleToggleStatus = (id: string) => {
    setTemplates(prev => prev.map(t => {
      if (t.id !== id) return t;
      const nextStatus = t.status === "Active" ? "Inactive" : "Active";
      toast.success(`Template ${t.name} set to ${nextStatus}.`);
      return { ...t, status: nextStatus };
    }));

    // Update selected template drawer if open
    if (selectedDrawerTemplate && selectedDrawerTemplate.id === id) {
      setSelectedDrawerTemplate(prev => {
        if (!prev) return null;
        return { ...prev, status: prev.status === "Active" ? "Inactive" : "Active" };
      });
    }
  };

  const handleDelete = (id: string) => {
    const target = templates.find(t => t.id === id);
    if (!target) return;

    if (confirm(`Are you sure you want to delete template ${target.name}?`)) {
      setTemplates(prev => prev.filter(t => t.id !== id));
      toast.error(`Deleted template ${target.name}.`);
      if (selectedDrawerTemplate && selectedDrawerTemplate.id === id) {
        setSelectedDrawerTemplate(null);
      }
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

  const handleDownload = (temp: TemplateItem) => {
    toast.success(`Downloading raw configuration layout: ${temp.name}.docx`);
  };

  const handleReplace = (temp: TemplateItem) => {
    const newFile = prompt("Enter new filename/link for layout sheet replace configuration:", `${temp.name}_v2.docx`);
    if (newFile) {
      setTemplates(prev => prev.map(t => {
        if (t.id !== temp.id) return t;
        return {
          ...t,
          name: newFile.replace(/\.docx$/i, ""),
          lastUpdated: "Just now"
        };
      }));
      toast.success("Quotation template blueprint sheet updated successfully.");
    }
  };

  const handleUpload = (newTemplate: {
    name: string;
    category: string;
    variant: string;
    version: string;
    description: string;
  }) => {
    const created: TemplateItem = {
      id: `temp-${Date.now()}`,
      name: newTemplate.name,
      category: newTemplate.category,
      variant: newTemplate.variant,
      version: newTemplate.version,
      status: "Active",
      uploadedBy: "Super Admin",
      uploadedDate: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0],
      usageCount: 0,
      description: newTemplate.description
    };

    setTemplates(prev => [created, ...prev]);
  };

  // Filter & Search Logic
  const filteredTemplates = templates
    .filter(t => {
      const matchSearch = 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchCategory = !categoryFilter || t.category === categoryFilter;
      const matchVariant = !variantFilter || t.variant === variantFilter;
      const matchStatus = !statusFilter || t.status === statusFilter;
      const matchVersion = !versionFilter || t.version === versionFilter;
      const matchUploader = !uploadedByFilter || t.uploadedBy.toLowerCase().includes(uploadedByFilter.toLowerCase());

      return matchSearch && matchCategory && matchVariant && matchStatus && matchVersion && matchUploader;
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
          latestVersion={latestVersion}
          mostUsedName={mostUsedName}
        />

        {/* Filter Toolbar Panel */}
        <TemplateFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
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
        />
      )}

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
