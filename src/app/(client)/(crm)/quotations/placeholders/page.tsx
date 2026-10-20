"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Layers,
  User,
  FileText,
  DollarSign,
  Sun,
  Clock,
  Droplet,
  Lightbulb,
  ShieldCheck,
  Building,
  UserCheck,
  Sparkles,
  Download,
  Printer,
  FileSpreadsheet,
  Folder,
  Code2,
  AlertCircle,
  HelpCircle,
  Activity,
  Zap,
  CheckSquare,
  Box,
} from "lucide-react";
import { toast } from "sonner";
import {
  PLACEHOLDER_REGISTRY,
  PlaceholderInfo,
} from "@/lib/docx-engine/registry";

interface SectionDefinition {
  id: string;
  title: string;
  description: string;
  icon: any;
  keys: string[];
  applicableTypes: string[];
}

const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    id: "customer",
    title: "Customer",
    description:
      "Customer contact, name, address, company, and GST snapshot fields",
    icon: User,
    keys: [
      "customer_type",
      "customer_name",
      "company_name",
      "gst_number",
      "contact_person_name",
      // "contact_person_designation",
      "customer_phone",
      "customer_email",
      "customer_address",
      "customer_city",
      "installation_address",
      "lead_source",
      "channel_partner",
    ],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "company",
    title: "Company",
    description: "Fuji Solar business address, phone, email, and GST numbers",
    icon: Building,
    keys: ["company_name", "company_phone", "company_email", "company_address"],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "quotation",
    title: "Quotation",
    description:
      "Document number, issuance date, validity, version, category, and status",
    icon: FileText,
    keys: [
      "quotation_number",
      "serial_number",
      "quotation_date",
      "validity",
      "validity_days",
      "version",
      "quotation_version",
      "category",
      "status",
      "notes",
      "internal_remarks",
      "prepared_by",
      "created_by",
      "approved_by",
      "document_status",
      "revision_code",
      "revision_notes",
      "project_code",
      "project_name",
    ],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "solar_system",
    title: "Solar System",
    description:
      "KW capacity, EB consumer & sanction load, generation, and payback",
    icon: Sun,
    keys: [
      "system_kw",
      "system_capacity",
      "variant",
      "project_type",
      "annual_generation",
      "annual_savings",
      "life_savings",
      "ac_cable_yes_no",
      "govt_approval_yes_no",
      "civil_work_yes_no",
      "wifi_yes_or_no",
      "unloading_yes_no",
      "effective_investment",
      "monthly_savings",
      "payback_period",
      "plant_life",
      "eb_number",
      "tariff",
      "sanctioned_load",
      "sanctioned_load_unit",
      "export_configuration",
      "zero_export_device",
      "eb_sanction_upgrade_required",
      "current_eb_sanctioned_load",
      "required_eb_sanctioned_load",
      "sanction_load_upgrade_fee",
      "eb_bill_frequency",
      "plant_capacity",
      "required_space",
      "scheme_type",
      "reference",
      "serial_number",
      "government_approval",
      "civil_work",
      "energy_rate",
      "eb_bill_before_solar",
      "eb_bill_after_solar",
      "module_product_warranty",
      "module_performance_warranty",
      "inverter_warranty",
      "submitted_to",
    ],
    applicableTypes: ["Solar System"],
  },
  {
    id: "battery",
    title: "Battery",
    description:
      "Battery make, capacity description, and quantity specifications",
    icon: Zap,
    keys: [
      "battery",
      "battery_make",
      "battery_description",
      "battery_quantity",
    ],
    applicableTypes: ["Solar System"],
  },
  {
    id: "inverter",
    title: "Inverter",
    description: "Solar inverter brand make and model series",
    icon: Box,
    keys: ["inverter_brand", "inverter_model", "inverter_warranty"],
    applicableTypes: ["Solar System"],
  },
  {
    id: "panels",
    title: "Panels",
    description:
      "Solar PV module brand, cell technology, wattage, and panel quantity",
    icon: Sun,
    keys: [
      "panel_brand",
      "module_technology",
      "panel_wattage",
      "panel_quantity",
      "structure_type",
    ],
    applicableTypes: ["Solar System"],
  },
  {
    id: "pricing",
    title: "Pricing",
    description:
      "Calculated subtotal, GST percentage, GST amount, and Indian Rupee words",
    icon: DollarSign,
    keys: [
      "subtotal",
      "amount",
      "base_cost",
      "discount",
      "gst",
      "gst_percentage",
      "gst_amount",
      "additional_charges",
      "subsidy_amount",
      "subsidy_info_note",
      "taxable_amount",
      "total_project_cost",
      "total_cost",
      "net_investment",
      "final_amount",
      "payable_amount",
      "grand_total",
      "amount_in_words",
      "rate_per_kw",
      "unit_price",
      "quantity",
      "commercial_nos",
      "payment_terms",
    ],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "civil_scope",
    title: "Client & Civil Scope",
    description:
      "Civil work scope description and including civil work selection",
    icon: ShieldCheck,
    keys: ["civil_work", "including_civil_work"],
    applicableTypes: ["Solar System", "Water Pump"],
  },
  {
    id: "subsidy",
    title: "Subsidy",
    description:
      "Government subsidy scheme names, disclosures, and approved amounts",
    icon: DollarSign,
    keys: ["subsidy_scheme", "subsidy_amount", "subsidy_info_note"],
    applicableTypes: ["Solar System"],
  },
  {
    id: "timeline",
    title: "Timeline",
    description:
      "Individual stage duration placeholders for ONGRID quotation project milestones",
    icon: Clock,
    keys: [
      "stage_1_duration",
      "stage_2_duration",
      "stage_3_duration",
      "stage_4_duration",
      "stage_5_duration",
      "stage_6_duration",
      "stage_7_duration",
    ],
    applicableTypes: ["Solar System"],
  },
  {
    id: "components",
    title: "Components",
    description:
      "System technical component breakdown table loop ({#components}) with auto-generated s_no",
    icon: Layers,
    keys: ["components", "s_no"],
    applicableTypes: ["Solar System", "Water Pump"],
  },
  {
    id: "prepared_by",
    title: "Prepared By",
    description: "Quotation sales preparer and system creator user tags",
    icon: UserCheck,
    keys: ["prepared_by", "created_by"],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "approval",
    title: "Approval",
    description: "Authorized admin approver name and approval timestamp",
    icon: CheckSquare,
    keys: ["approved_by"],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "warranty",
    title: "Warranty",
    description: "Comprehensive system and panel warranty terms",
    icon: ShieldCheck,
    keys: [
      "warranty",
      "module_product_warranty",
      "module_performance_warranty",
      "inverter_warranty",
      "pump_warranty",
      "heater_warranty",
      "light_warranty",
    ],
    applicableTypes: [
      "All",
      "Solar System",
      "Water Pump",
      "Water Heater",
      "Street Light",
    ],
  },
  {
    id: "water_pump",
    title: "Water Pump",
    description:
      "Solar water pump motor HP, capacity, structure, and camera parameters",
    icon: Droplet,
    keys: [
      "pump_capacity",
      "pump_type",
      "head_in_meters",
      "discharge_lpd",
      "motor_rating_hp",
      "solar_panel_rating",
      "solar_panel_quantity",
      "total_panel_capacity",
      "pv_module_capacity",
      "controller_type",
      "phase_connection",
      "gi_structure_sets",
      "pump_quantity",
      "civil_plumbing_scope",
      "pump_warranty",
      "plant_cost",
      "solar_camera_cost",
      "total_installed_capacity_wp",
      "annexure_text",
      "unit_consists",
      "gi_structure_height",
      "civil_scope",
      "plumbing_scope",
      "time_required",
      "space_required",
    ],
    applicableTypes: ["Water Pump"],
  },
  {
    id: "street_light",
    title: "Street Light",
    description:
      "Solar street light pole height, battery backup, lumens, and LED wattage",
    icon: Lightbulb,
    keys: [
      "light_pole",
      "light_battery",
      "light_panel",
      "light_panel_type",
      "light_panel_wattage",
      "light_led_wattage",
      "light_backup",
      "lumens",
      "luminaire_type",
      "battery_specs",
      "battery_life",
      "led_life",
      "light_warranty",
      "transport_and_installation",
    ],
    applicableTypes: ["Street Light"],
  },
  {
    id: "water_heater",
    title: "Water Heater",
    description:
      "Solar water heater tank capacity LPD, evacuated vacuum tubes, and testing parameters",
    icon: Droplet,
    keys: [
      "heater_capacity",
      "tank_type",
      "tube_type",
      "inner_tank_thickness",
      "outer_tank_material",
      "insulation",
      "stand_material",
      "backup_heater",
      "heating_coil",
      "heating_coil_kw",
      "delivery_terms",
      "installation_charges",
      "heater_warranty",
      "water_heater_type",
      "outer_finish_color",
      "tank_testing",
      "working_pressure",
      "number_of_tubes",
      "tube_dimensions",
      "tube_length",
      "selective_coating",
      "glass_tube_construction",
      "solar_absorbance",
      "solar_emittance",
      "vacuum_pressure",
      "rated_pressure",
      "stagnation_temperature",
      "tank_diameter",
      "space_occupancy",
      "space_occupied",
    ],
    applicableTypes: ["Water Heater"],
  },
];

export default function PlaceholderLibraryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedTagKey, setSelectedTagKey] = useState<string | null>(
    "customer_name",
  );

  // Track expanded section states
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    customer: true,
    company: true,
    quotation: true,
    solar_system: true,
    battery: true,
    inverter: true,
    panels: true,
    pricing: true,
    subsidy: true,
    timeline: true,
    components: true,
    prepared_by: true,
    approval: true,
    warranty: true,
    water_pump: true,
    street_light: true,
    water_heater: true,
  });

  const isSearching = searchQuery.trim().length > 0;

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleCopyTag = (key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const formattedTag =
      key === "components" || key === "timelines"
        ? `{{#${key}}}\n  {{component_name}} | {{make}} | {{description}} | {{quantity}}\n{{/${key}}}`
        : `{{${key}}}`;

    navigator.clipboard.writeText(formattedTag);
    setCopiedKey(key);
    toast.success(`Copied {{${key}}} to clipboard!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopySection = (
    keys: string[],
    title: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    const formattedTags = keys.map((key) => `{{${key}}}`).join("\n");
    navigator.clipboard.writeText(formattedTags);
    toast.success(`Copied all ${keys.length} placeholders for "${title}"!`);
  };

  // Filter sections and keys based on category & search query
  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return SECTION_DEFINITIONS.map((section) => {
      if (
        selectedType !== "All" &&
        !section.applicableTypes.includes(selectedType)
      ) {
        return null;
      }

      const matchingKeys = section.keys.filter((key) => {
        const item = PLACEHOLDER_REGISTRY[key];
        if (!item) return false;
        if (!query) return true;

        const displayName = key.replace(/_/g, " ");
        return (
          key.toLowerCase().includes(query) ||
          displayName.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.exampleValue.toLowerCase().includes(query) ||
          section.title.toLowerCase().includes(query)
        );
      });

      if (matchingKeys.length === 0) return null;

      return {
        ...section,
        matchingKeys,
      };
    }).filter(Boolean) as (SectionDefinition & { matchingKeys: string[] })[];
  }, [searchQuery, selectedType]);

  const totalRegisteredCount = Object.keys(PLACEHOLDER_REGISTRY).length;

  // Compute statistics
  const coreRequiredKeys = [
    "customer_name",
    "customer_phone",
    "customer_address",
    "quotation_number",
    "quotation_date",
    "grand_total",
    "amount_in_words",
    "prepared_by",
    "company_name",
  ];
  const requiredCount = coreRequiredKeys.length;
  const optionalCount = Math.max(0, totalRegisteredCount - requiredCount);
  const totalCategoriesCount = SECTION_DEFINITIONS.length;

  // Selected tag metadata for sticky right documentation inspector panel
  const selectedTagInfo = useMemo(() => {
    if (!selectedTagKey || !PLACEHOLDER_REGISTRY[selectedTagKey]) {
      return null;
    }
    const info = PLACEHOLDER_REGISTRY[selectedTagKey];
    const section = SECTION_DEFINITIONS.find((s) =>
      s.keys.includes(selectedTagKey),
    );
    const isRequired = coreRequiredKeys.includes(selectedTagKey);

    return {
      key: selectedTagKey,
      displayName: selectedTagKey
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase()),
      tagString: `{{${selectedTagKey}}}`,
      info,
      sectionTitle: section?.title || "General",
      applicableTypes: section?.applicableTypes || ["All"],
      isRequired,
      dataType:
        selectedTagKey === "components" || selectedTagKey === "timelines"
          ? "Array Loop Block"
          : selectedTagKey.includes("amount") ||
              selectedTagKey.includes("cost") ||
              selectedTagKey === "subtotal" ||
              selectedTagKey === "grand_total"
            ? "Currency Amount"
            : selectedTagKey.includes("date")
              ? "Date Format"
              : selectedTagKey.includes("kw") ||
                  selectedTagKey.includes("quantity")
                ? "Numeric / System"
                : "Text String",
    };
  }, [selectedTagKey]);

  // Export Handlers
  const handleExportJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(PLACEHOLDER_REGISTRY, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `fuji_crm_placeholders_registry_${Date.now()}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Exported JSON placeholder registry!");
  };

  const handleExportCSV = () => {
    const headers = [
      "Placeholder Key",
      "Tag Format",
      "Category",
      "Description",
      "Example Value",
    ];
    const rows = Object.keys(PLACEHOLDER_REGISTRY).map((key) => {
      const info = PLACEHOLDER_REGISTRY[key];
      const section = SECTION_DEFINITIONS.find((s) => s.keys.includes(key));
      return [
        key,
        `"{{${key}}}"`,
        `"${section?.title || info.category}"`,
        `"${info.description.replace(/"/g, '""')}"`,
        `"${info.exampleValue.replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `fuji_crm_placeholders_registry_${Date.now()}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success("Exported CSV placeholder registry!");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-16">
      {/* 1. DOCUMENTATION HERO HEADER  */}
      <header className="border-b border-slate-200 bg-white px-6 py-6 shadow-xs shrink-0">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-2xl bg-sky-50 text-[#1d6fa4] border border-sky-100 flex items-center justify-center shadow-inner shrink-0">
              <BookOpen size={24} className="stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-950 m-0">
                  Official Placeholder Library
                </h1>
                <span className="bg-sky-100 text-[#1d6fa4] border border-sky-200 font-extrabold px-2.5 py-0.5 rounded-lg text-xs">
                  {totalRegisteredCount} Registered Placeholders
                </span>
              </div>
              <p className="mt-1 text-xs md:text-sm text-slate-500 m-0 font-medium leading-relaxed">
                Authoritative reference documentation & template variable
                registry for Fuji Solar CRM quotation engines.
              </p>

              {/* Official Badges Row */}
              <div className="flex items-center gap-4 mt-2.5 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/80">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  Official Registry
                </span>
                <span className="inline-flex items-center gap-1.5 text-sky-700 bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200/80">
                  <CheckCircle2 size={13} className="text-sky-600" />
                  Auto Validated
                </span>
                <span className="inline-flex items-center gap-1.5 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/80">
                  <CheckCircle2 size={13} className="text-blue-600" />
                  DOCX Compatible
                </span>
              </div>
            </div>
          </div>

          {/* Top Actions Buttons */}
          <div className="flex items-center gap-2 flex-wrap self-start md:self-center">
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
            >
              <Download size={13} className="text-[#1d6fa4]" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
            >
              <FileSpreadsheet size={13} className="text-[#1d6fa4]" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
            >
              <Printer size={13} className="text-slate-600" />
              Print Docs
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTAINER */}
      <main className="mx-auto max-w-7xl w-full px-6 mt-6 flex flex-col gap-6 flex-1">
        {/* STATISTICS CARDS BAR  */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 ">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Total Placeholders
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-950">
                {totalRegisteredCount}
              </span>
              <span className="text-[10px] font-bold text-[#1d6fa4] bg-sky-50 px-1.5 py-0.5 rounded">
                All Tags
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
              Required Fields
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-emerald-700">
                {requiredCount}
              </span>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Core Mandatory
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600">
              Optional Fields
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-sky-700">
                {optionalCount}
              </span>
              <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">
                Module Specific
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Categories
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-950">
                {totalCategoriesCount}
              </span>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                Modules
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col gap-1 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Last Updated
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-black text-slate-900 truncate">
                Live Engine
              </span>
              <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Synced
              </span>
            </div>
          </div>
        </div>

        {/* SEARCH & CATEGORY FILTERS  */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search placeholders... (e.g. customer, battery, amount, timeline)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-[#1d6fa4]/20 focus:border-[#1d6fa4] transition placeholder:text-slate-400"
            />
          </div>

          {/* Quotation Type Category Filters */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl  overflow-x-auto">
            {[
              "All",
              "Solar System",
              "Water Pump",
              "Water Heater",
              "Street Light",
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedType(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap ${
                  selectedType === cat
                    ? "bg-[#1d6fa4] text-white shadow-xs"
                    : "text-slate-650 hover:text-slate-950 hover:bg-white/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/*  3. TWO-COLUMN DOCUMENTATION LAYOUT (70% LEFT / 30% RIGHT)  */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-start">
          {/*  LEFT COLUMN (70%): PLACEHOLDER CATEGORY CARDS  */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {filteredSections.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
                <div className="h-12 w-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <Search size={22} className="stroke-[1.5]" />
                </div>
                <h3 className="text-base font-black text-slate-900 m-0">
                  No placeholders found
                </h3>
                <p className="text-xs text-slate-500 m-0 max-w-md leading-relaxed font-medium">
                  Try searching for{" "}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#1d6fa4] font-bold">
                    customer
                  </code>
                  ,{" "}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#1d6fa4] font-bold">
                    amount
                  </code>
                  , or{" "}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#1d6fa4] font-bold">
                    battery
                  </code>
                  , or switch to the <strong>All</strong> category filter.
                </p>
              </div>
            ) : (
              filteredSections.map((section) => {
                // const IconComp = section.icon;
                const isExpanded =
                  isSearching || expandedSections[section.id] !== false;

                return (
                  <div
                    key={section.id}
                    className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
                  >
                    {/* Category Header */}
                    <div
                      onClick={() => !isSearching && toggleSection(section.id)}
                      className="p-4 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between cursor-pointer  hover:bg-slate-100/80 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-slate-400">
                          {isExpanded ? (
                            <ChevronDown size={16} />
                          ) : (
                            <ChevronRight size={16} />
                          )}
                        </div>
                        <Folder
                          size={18}
                          className="text-[#1d6fa4] fill-sky-100"
                        />
                        <div>
                          <h3 className="text-xs md:text-sm font-black text-slate-950 m-0 inline-flex items-center gap-2">
                            {section.title}
                            <span className="text-[11px] text-slate-500 font-bold">
                              ({section.matchingKeys.length} Placeholders)
                            </span>
                          </h3>
                          <p className="text-xs text-slate-500 font-medium m-0 mt-0.5">
                            {section.description}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) =>
                          handleCopySection(
                            section.matchingKeys,
                            section.title,
                            e,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-250 hover:border-slate-350 text-[#1d6fa4] hover:text-[#16547e] rounded-xl font-bold text-xs shadow-2xs transition active:scale-95 cursor-pointer"
                      >
                        <Copy size={12} />
                        Copy Category
                      </button>
                    </div>

                    {/* Placeholder Cards Grid */}
                    {isExpanded && (
                      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {section.matchingKeys.map((key) => {
                          const info = PLACEHOLDER_REGISTRY[key];
                          if (!info) return null;

                          const tagString = `{{${key}}}`;
                          const isCopied = copiedKey === key;
                          const isSelected = selectedTagKey === key;

                          return (
                            <div
                              key={key}
                              onClick={() => setSelectedTagKey(key)}
                              className={`border rounded-2xl p-3.5 cursor-pointer transition flex flex-col justify-between gap-2.5  ${
                                isSelected
                                  ? "bg-sky-50/70 border-[#1d6fa4] ring-2 ring-[#1d6fa4]/20 shadow-xs"
                                  : "bg-white border-slate-200/90 hover:border-slate-350 hover:bg-slate-50/40"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-xs font-bold text-slate-950">
                                    📄{" "}
                                    {key
                                      .replace(/_/g, " ")
                                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                                  </span>
                                  <code className="font-mono text-xs font-black text-[#1d6fa4] bg-sky-100/70 px-2 py-0.5 rounded-md border border-sky-200/80 inline-block w-fit">
                                    {tagString}
                                  </code>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => handleCopyTag(key, e)}
                                  className={`px-2.5 py-1 rounded-xl border text-[11px] font-black transition cursor-pointer inline-flex items-center gap-1.5 active:scale-95 ${
                                    isCopied
                                      ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-250"
                                  }`}
                                >
                                  {isCopied ? (
                                    <>
                                      <Check size={12} className="stroke-[3]" />
                                      ✓ Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={12} />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>

                              <p className="text-xs text-slate-600 font-medium m-0 leading-relaxed line-clamp-2">
                                {info.description}
                              </p>

                              <div className="bg-slate-100/70 border border-slate-200/80 rounded-xl px-2.5 py-1 text-[11px] flex items-center justify-between text-slate-500">
                                <span className="font-bold text-slate-400">
                                  Sample:
                                </span>
                                <span
                                  className="font-black text-slate-900 truncate max-w-[170px]"
                                  title={info.exampleValue}
                                >
                                  {info.exampleValue}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* ── RIGHT COLUMN (30%): STICKY DOCUMENTATION INSPECTOR PANEL ──── */}
          <div className="lg:col-span-3 lg:sticky lg:top-6 flex flex-col gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col gap-4 ">
              <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
                <Sparkles size={18} className="text-[#1d6fa4]" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
                  Placeholder Inspector
                </h3>
              </div>

              {selectedTagInfo ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Display Name
                    </span>
                    <h2 className="text-base font-black text-slate-950 m-0 mt-0.5">
                      {selectedTagInfo.displayName}
                    </h2>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      DOCX Tag String
                    </span>
                    <code className="font-mono text-xs font-black text-[#1d6fa4] bg-sky-50 px-2.5 py-1.5 rounded-lg border border-sky-200 block mt-1">
                      {selectedTagInfo.tagString}
                    </code>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Description
                    </span>
                    <p className="text-xs text-slate-700 font-medium m-0 mt-1 leading-relaxed">
                      {selectedTagInfo.info.description}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Example Output
                    </span>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mt-1 font-black text-slate-900 text-xs">
                      {selectedTagInfo.info.exampleValue}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[9.5px] font-extrabold uppercase text-slate-400 block">
                        Data Type
                      </span>
                      <span className="font-bold text-slate-900 text-[11px]">
                        {selectedTagInfo.dataType}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[9.5px] font-extrabold uppercase text-slate-400 block">
                        Requirement
                      </span>
                      <span
                        className={`font-extrabold text-[11px] ${selectedTagInfo.isRequired ? "text-emerald-700" : "text-slate-600"}`}
                      >
                        {selectedTagInfo.isRequired
                          ? "Required Field"
                          : "Optional Field"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Category Module
                    </span>
                    <span className="inline-block bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold mt-1">
                      {selectedTagInfo.sectionTitle} (
                      {selectedTagInfo.info.category})
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                      Supported Templates
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedTagInfo.applicableTypes.map((type) => (
                        <span
                          key={type}
                          className="bg-sky-50 text-[#1d6fa4] border border-sky-200 px-2 py-0.5 rounded-md text-[10.5px] font-black"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-sky-50/60 border border-sky-200/80 rounded-xl p-3 text-[11px] text-slate-700 font-medium">
                    <span className="font-bold text-[#1d6fa4] block mb-0.5">
                      Validation Note:
                    </span>
                    Must match exact case sensitive placeholder string enclosed
                    in double curly brackets.
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyTag(selectedTagInfo.key)}
                    className="w-full py-2.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Copy size={14} />
                    Copy Tag {selectedTagInfo.tagString}
                  </button>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs font-medium">
                  Click any placeholder card on the left to inspect detailed
                  documentation.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── 4. DEVELOPER NOTES & FORMATTING GUIDE SECTION ─────────────── */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs  mt-2">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3 mb-4">
            <Code2 size={20} className="text-[#1d6fa4]" />
            <h3 className="text-sm font-black text-slate-950 m-0 uppercase tracking-wider">
              Developer Notes & Formatting Guide
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="flex flex-col gap-2">
              <h4 className="font-extrabold text-slate-900 m-0 text-xs flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Correct Syntax Rule
              </h4>
              <p className="text-slate-600 font-medium leading-relaxed m-0">
                Always enclose variables using double curly braces. Example:
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-emerald-700 font-bold text-xs">
                ✓ {"{{customer_name}}"}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="font-extrabold text-slate-900 m-0 text-xs flex items-center gap-1.5">
                <AlertCircle size={14} className="text-rose-600" />
                Incorrect Syntax Examples
              </h4>
              <p className="text-slate-600 font-medium leading-relaxed m-0">
                Do not omit brackets or use single curly braces:
              </p>
              <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-3 font-mono text-rose-800 font-bold text-xs space-y-1">
                <div>✗ customer_name</div>
                <div>✗ {"{customer_name}"}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="font-extrabold text-slate-900 m-0 text-xs flex items-center gap-1.5">
                <Layers size={14} className="text-[#1d6fa4]" />
                Relational Table Loops
              </h4>
              <p className="text-slate-600 font-medium leading-relaxed m-0">
                For components and timelines, wrap table rows with opening{" "}
                <code className="text-[#1d6fa4] font-bold">
                  {"{{#components}}"}
                </code>{" "}
                and closing{" "}
                <code className="text-[#1d6fa4] font-bold">
                  {"{{/components}}"}
                </code>{" "}
                tags.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
