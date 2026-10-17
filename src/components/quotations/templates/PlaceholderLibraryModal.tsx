"use client";

import { useState, useMemo } from "react";
import {
  X,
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
  Info,
  Sparkles,
  ExternalLink,
  Folder,
  Zap,
  Box
} from "lucide-react";
import { toast } from "sonner";
import { PLACEHOLDER_REGISTRY, PlaceholderInfo } from "@/lib/docx-engine/registry";

interface PlaceholderLibraryModalProps {
  onClose: () => void;
}

interface SectionDefinition {
  id: string;
  title: string;
  description: string;
  icon: any;
  keys: string[];
  applicableTypes: string[]; // ["All"] or specific categories
}

const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    id: "customer",
    title: "Customer",
    description: "Customer contact, name, address, company, and GST snapshot fields",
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
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
  {
    id: "company",
    title: "Company",
    description: "Fuji Solar business address, phone, email, and GST numbers",
    icon: Building,
    keys: ["company_name", "company_phone", "company_email", "company_address"],
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
  {
    id: "quotation",
    title: "Quotation",
    description: "Document number, issuance date, validity, version, category, and status",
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
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
  {
    id: "solar_system",
    title: "Solar System",
    description: "KW capacity, EB consumer & sanction load, generation, and payback",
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
    description: "Battery make, capacity description, and quantity specifications",
    icon: Zap,
    keys: ["battery", "battery_make", "battery_description", "battery_quantity"],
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
    description: "Solar PV module brand, cell technology, wattage, and panel quantity",
    icon: Sun,
    keys: ["panel_brand", "module_technology", "panel_wattage", "panel_quantity", "structure_type"],
    applicableTypes: ["Solar System"],
  },
  {
    id: "commercial",
    title: "Commercial",
    description: "Calculated subtotal, GST percentage, GST amount, and Indian Rupee words",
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
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
  {
    id: "civil_scope",
    title: "Client & Civil Scope",
    description: "Civil work scope description and including civil work selection",
    icon: ShieldCheck,
    keys: ["civil_work", "including_civil_work"],
    applicableTypes: ["Solar System", "Water Pump"],
  },
  {
    id: "components",
    title: "Components",
    description: "System technical component breakdown table loop ({#components}) with auto-generated s_no",
    icon: Layers,
    keys: ["components", "s_no"],
    applicableTypes: ["Solar System", "Water Pump"],
  },
  {
    id: "timeline",
    title: "Timeline",
    description: "Individual stage duration placeholders for ONGRID quotation project milestones",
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
    id: "water_pump",
    title: "Water Pump",
    description: "Solar water pump motor HP, capacity, structure, and camera parameters",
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
    id: "water_heater",
    title: "Water Heater",
    description: "Solar water heater tank capacity LPD, evacuated vacuum tubes, and testing parameters",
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
      "transportation_charge",
      "installation_charge",
      "packing_and_forwarding_charge",
      "lifting_and_site_handling_labor_charges",
      "necessary_pluming_works",
      "water_heater_warranty",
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
  {
    id: "street_light",
    title: "Street Light",
    description: "Solar street light pole height, battery backup, lumens, and LED wattage",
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
    id: "warranty",
    title: "Warranty",
    description: "System and component warranty clauses",
    icon: ShieldCheck,
    keys: ["warranty", "module_product_warranty", "module_performance_warranty", "inverter_warranty", "pump_warranty", "heater_warranty", "light_warranty"],
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
  {
    id: "prepared_by",
    title: "Prepared By",
    description: "Sales preparer, creator, and admin approver details",
    icon: UserCheck,
    keys: ["prepared_by", "created_by", "approved_by"],
    applicableTypes: ["All", "Solar System", "Water Pump", "Water Heater", "Street Light"],
  },
];

export default function PlaceholderLibraryModal({ onClose }: PlaceholderLibraryModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedExample, setCopiedExample] = useState(false);
  const [selectedTagKey, setSelectedTagKey] = useState<string | null>("customer_name");

  // Track expanded sections
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    customer: true,
    quotation: true,
    commercial: true,
    solar_system: true,
    components: true,
    timeline: true,
    water_pump: true,
    water_heater: true,
    street_light: true,
    warranty: true,
    company: true,
    prepared_by: true,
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
    const formattedTag = key === "components" || key === "timelines"
      ? `{{#${key}}}\n  {{component_name}} | {{make}} | {{description}} | {{quantity}}\n{{/${key}}}`
      : `{{${key}}}`;

    navigator.clipboard.writeText(formattedTag);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopySection = (keys: string[], title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const formattedTags = keys.map((key) => `{{${key}}}`).join("\n");
    navigator.clipboard.writeText(formattedTags);
    toast.success(`Copied all ${keys.length} tags for "${title}"!`);
  };

  const handleCopyExample = () => {
    navigator.clipboard.writeText("{{customer_name}}");
    setCopiedExample(true);
    setTimeout(() => setCopiedExample(false), 2000);
  };

  // Filter sections and keys based on category & search query
  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return SECTION_DEFINITIONS.map((section) => {
      // Type filter
      if (selectedType !== "All" && !section.applicableTypes.includes(selectedType)) {
        return null;
      }

      // Key filter inside section
      const matchingKeys = section.keys.filter((key) => {
        const item = PLACEHOLDER_REGISTRY[key];
        if (!item) return false;
        if (!query) return true;

        const displayName = key.replace(/_/g, " ");
        return (
          key.toLowerCase().includes(query) ||
          displayName.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.exampleValue.toLowerCase().includes(query)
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

  // Selected tag metadata for the right documentation inspector panel
  const selectedTagInfo = useMemo(() => {
    if (!selectedTagKey || !PLACEHOLDER_REGISTRY[selectedTagKey]) {
      return null;
    }
    const info = PLACEHOLDER_REGISTRY[selectedTagKey];
    const section = SECTION_DEFINITIONS.find((s) => s.keys.includes(selectedTagKey));

    return {
      key: selectedTagKey,
      displayName: selectedTagKey.replace(/_/g, " "),
      tagString: `{{${selectedTagKey}}}`,
      info,
      sectionTitle: section?.title || "General",
      applicableTypes: section?.applicableTypes || ["All"],
    };
  }, [selectedTagKey]);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-9999 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full flex flex-col shadow-2xl overflow-hidden text-xs relative max-h-[86vh] animate-in zoom-in-95 duration-200 forced-light">
        
        {/* ── 1. STICKY HEADER ────────────────────────────────────────────── */}
        <div className="border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white shrink-0 select-none">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-sky-50 text-[#1d6fa4] border border-sky-100 flex items-center justify-center shadow-2xs">
              <BookOpen size={18} className="stroke-[2.2]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-950 m-0">Official Placeholder Library</h3>
                <span className="bg-sky-50 text-[#1d6fa4] border border-sky-200 font-black px-2 py-0.5 rounded-md text-[10px]">
                  {totalRegisteredCount} Registered Tags
                </span>
              </div>
              <p className="text-[11px] text-slate-500 m-0 font-medium mt-0.5">
                Authoritative reference documentation for Fuji Solar CRM DOCX template placeholders.
              </p>

              {/* Official Badges Row */}
              <div className="flex items-center gap-3 mt-1.5 text-[10px] font-extrabold text-slate-600">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 size={12} className="text-emerald-600" />
                  Official Registry
                </span>
                <span className="inline-flex items-center gap-1 text-sky-700">
                  <CheckCircle2 size={12} className="text-sky-600" />
                  Auto Validated
                </span>
                <span className="inline-flex items-center gap-1 text-blue-700">
                  <CheckCircle2 size={12} className="text-blue-600" />
                  DOCX Compatible
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-450 hover:text-slate-700 transition cursor-pointer self-start sm:self-center"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── 2. STICKY SEARCH & CATEGORY FILTERS BAR ───────────────────────── */}
        <div className="border-b border-slate-200 p-3.5 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 shrink-0">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search placeholders... (e.g. customer, battery, amount, timeline)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-white rounded-xl outline-none text-xs font-semibold text-slate-900 focus:ring-1 focus:ring-[#1d6fa4] transition placeholder:text-slate-400"
            />
          </div>

          {/* Quotation Type Category Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl select-none shrink-0 overflow-x-auto">
            {["All", "Solar System", "Water Pump", "Water Heater", "Street Light"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedType(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer whitespace-nowrap ${
                  selectedType === cat
                    ? "bg-[#1d6fa4] text-white shadow-2xs"
                    : "text-slate-650 hover:text-slate-950 hover:bg-white/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ── 3. MIDDLE SPLIT WORKSPACE: SCROLLABLE LIST & INSPECTOR ───────── */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Scrollable Placeholders List */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-slate-50/40">
            {filteredSections.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center justify-center gap-2.5 select-none">
                <div className="h-12 w-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <Search size={22} className="stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-black text-slate-900 m-0">No placeholders found</h4>
                <p className="text-xs text-slate-500 m-0 max-w-md leading-relaxed font-medium">
                  Try searching for <code className="bg-slate-100 px-1 py-0.5 rounded text-[#1d6fa4]">customer</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-[#1d6fa4]">amount</code>, or <code className="bg-slate-100 px-1 py-0.5 rounded text-[#1d6fa4]">battery</code>, or switch to the <strong>All</strong> category filter.
                </p>
              </div>
            ) : (
              filteredSections.map((section) => {
                const IconComp = section.icon;
                const isExpanded = isSearching || expandedSections[section.id] !== false;

                return (
                  <div key={section.id} className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
                    {/* Compact Section Header */}
                    <div
                      onClick={() => !isSearching && toggleSection(section.id)}
                      className="p-3 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between cursor-pointer select-none hover:bg-slate-100 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="text-slate-400">
                          {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                        </div>
                        <Folder size={16} className="text-[#1d6fa4] fill-sky-100" />
                        <div>
                          <h4 className="text-xs font-black text-slate-900 m-0 inline-flex items-center gap-1.5">
                            {section.title}
                            <span className="text-[10.5px] text-slate-500 font-bold">
                              ({section.matchingKeys.length} Placeholders)
                            </span>
                          </h4>
                          <p className="text-[10.5px] text-slate-500 font-medium m-0">
                            {section.description}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleCopySection(section.matchingKeys, section.title, e)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-250 hover:border-slate-350 text-[#1d6fa4] hover:text-[#16547e] rounded-lg font-bold text-[10.5px] shadow-2xs transition active:scale-95 cursor-pointer"
                      >
                        <Copy size={11} />
                        Copy Section
                      </button>
                    </div>

                    {/* Compact Placeholders Cards Grid */}
                    {isExpanded && (
                      <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                              className={`border rounded-xl p-3 cursor-pointer transition flex flex-col justify-between gap-2 select-none ${
                                isSelected
                                  ? "bg-sky-50/70 border-[#1d6fa4] ring-1 ring-[#1d6fa4]/30 shadow-xs"
                                  : "bg-white border-slate-200 hover:border-slate-350 hover:bg-slate-50/50"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-[11px] font-bold text-slate-900">
                                    📄 {key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                                  </span>
                                  <code className="font-mono text-[11px] font-black text-[#1d6fa4] bg-sky-100/60 px-1.5 py-0.5 rounded border border-sky-200/80 inline-block w-fit">
                                    {tagString}
                                  </code>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => handleCopyTag(key, e)}
                                  className={`px-2 py-1 rounded-lg border text-[10.5px] font-extrabold transition cursor-pointer inline-flex items-center gap-1 active:scale-95 ${
                                    isCopied
                                      ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-250"
                                  }`}
                                >
                                  {isCopied ? (
                                    <>
                                      <Check size={11} className="stroke-[3]" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={11} />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>

                              <p className="text-[10.5px] text-slate-600 font-medium m-0 leading-snug line-clamp-2">
                                {info.description}
                              </p>

                              <div className="bg-slate-100/70 border border-slate-200 rounded-lg px-2 py-1 text-[10px] flex items-center justify-between text-slate-500">
                                <span className="font-bold text-slate-400">Example:</span>
                                <span className="font-black text-slate-800 truncate max-w-[150px]" title={info.exampleValue}>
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

          {/* Right: Documentation Inspector Panel */}
          <div className="w-80 border-l border-slate-200 bg-white p-5 flex flex-col gap-4 overflow-y-auto shrink-0 select-none hidden lg:flex">
            <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
              <Sparkles size={16} className="text-[#1d6fa4]" />
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0">
                Documentation Inspector
              </h4>
            </div>

            {selectedTagInfo ? (
              <div className="flex flex-col gap-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Display Name</span>
                  <h3 className="text-sm font-black text-slate-950 m-0 mt-0.5">
                    {selectedTagInfo.displayName.replace(/\b\w/g, (l) => l.toUpperCase())}
                  </h3>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">DOCX Tag String</span>
                  <code className="font-mono text-xs font-black text-[#1d6fa4] bg-sky-50 px-2 py-1 rounded-md border border-sky-200 block mt-1">
                    {selectedTagInfo.tagString}
                  </code>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Description</span>
                  <p className="text-xs text-slate-700 font-medium m-0 mt-1 leading-relaxed">
                    {selectedTagInfo.info.description}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Sample Example Output</span>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 mt-1 font-extrabold text-slate-900 text-xs">
                    {selectedTagInfo.info.exampleValue}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Category & Module</span>
                  <span className="inline-block bg-slate-100 text-slate-800 border border-slate-200 px-2 py-0.5 rounded text-[10.5px] font-bold mt-1">
                    {selectedTagInfo.sectionTitle} ({selectedTagInfo.info.category})
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Supported Quotation Types</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedTagInfo.applicableTypes.map((type) => (
                      <span key={type} className="bg-sky-50 text-[#1d6fa4] border border-sky-200 px-2 py-0.5 rounded text-[10px] font-black">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-150">
                  <button
                    type="button"
                    onClick={() => handleCopyTag(selectedTagInfo.key)}
                    className="w-full py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Copy size={13} />
                    Copy Tag {selectedTagInfo.tagString}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs font-medium">
                Click any placeholder card on the left to inspect detailed template documentation.
              </div>
            )}
          </div>
        </div>

        {/* ── 4. STICKY FOOTER ────────────────────────────────────────────── */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-between select-none shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
            <span className="text-amber-600 font-black text-sm">💡</span>
            <span>
              Tip: All DOCX placeholders must be enclosed using double curly braces e.g.
            </span>
            <code className="font-mono font-black text-[#1d6fa4] bg-white px-2 py-0.5 rounded border border-slate-250">
              {"{{customer_name}}"}
            </code>
          </div>

          <button
            type="button"
            onClick={handleCopyExample}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center gap-1.5 active:scale-95 ${
              copiedExample
                ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-800 border-slate-250 shadow-2xs"
            }`}
          >
            {copiedExample ? (
              <>
                <Check size={12} className="stroke-[3]" />
                Copied Example
              </>
            ) : (
              <>
                <Copy size={12} />
                Copy Example
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
