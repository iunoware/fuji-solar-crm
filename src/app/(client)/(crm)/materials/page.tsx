// "use client";

// import { useState, useMemo, useEffect } from "react";
// import {
//   Search,
//   Plus,
//   X,
//   Edit,
//   Trash2,
//   Eye,
//   MoreVertical,
//   Layers,
//   Boxes,
//   Sun,
//   Clock,
//   Sparkles,
//   AlertCircle,
//   Check,
//   RefreshCw,
//   FileText,
//   Copy,
//   Link as LinkIcon,
//   DownloadCloud,
//   Info,
//   Calendar,
//   User,
//   FileSpreadsheet,
//   IndianRupee,
// } from "lucide-react";
// import { toast } from "sonner";

// interface MaterialConfigItem {
//   id: string;
//   materialName: string;
//   category: string;
//   unit: string;
//   quantity: number;
// }

// interface MaterialConfig {
//   id: string;
//   name: string;
//   capacity: number;
//   unit: "KW" | "MW";
//   type: "Residential" | "Commercial" | "Industrial";
//   description: string;
//   materialsCount: number;
//   lastUpdated: string;
//   status: "Active" | "Inactive";
//   createdBy: string;
//   createdDate: string;
//   materials: MaterialConfigItem[];
// }

// const MASTER_MATERIALS = [
//   { name: "550W Mono Panel", category: "Solar Panel", unit: "Nos" },
//   { name: "540W Bifacial Panel", category: "Solar Panel", unit: "Nos" },
//   { name: "5KW Inverter", category: "Inverter", unit: "Nos" },
//   { name: "10KW Inverter", category: "Inverter", unit: "Nos" },
//   { name: "15KW Inverter", category: "Inverter", unit: "Nos" },
//   { name: "20KW Inverter", category: "Inverter", unit: "Nos" },
//   { name: "50KW Inverter", category: "Inverter", unit: "Nos" },
//   { name: "ACDB", category: "Protection", unit: "Set" },
//   { name: "DCDB", category: "Protection", unit: "Set" },
//   { name: "Earth Kit", category: "Earthing & Accessories", unit: "Set" },
//   {
//     name: "Lightning Arrestor",
//     category: "Earthing & Accessories",
//     unit: "Nos",
//   },
//   { name: "Structure (Aluminum/HDG)", category: "Structure", unit: "Set" },
//   { name: "DC Cable 4sqmm", category: "Cables", unit: "Meters" },
//   { name: "AC Cable 6sqmm", category: "Cables", unit: "Meters" },
//   { name: "MC4 Connectors", category: "Earthing & Accessories", unit: "Pairs" },
// ];

// const INITIAL_CONFIGURATIONS: MaterialConfig[] = [
//   {
//     id: "cfg-1",
//     name: "5KW Residential",
//     capacity: 5,
//     unit: "KW",
//     type: "Residential",
//     description:
//       "Standard 5KW solar system bundle for residential properties with single-phase connection.",
//     materialsCount: 10,
//     lastUpdated: "Today",
//     status: "Active",
//     createdBy: "Rajesh Kumar",
//     createdDate: "Jun 10, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 9,
//       },
//       {
//         id: "m-2",
//         materialName: "5KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-4",
//         materialName: "DCDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-5",
//         materialName: "Earth Kit",
//         category: "Earthing & Accessories",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-6",
//         materialName: "Lightning Arrestor",
//         category: "Earthing & Accessories",
//         unit: "Nos",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-2",
//     name: "10KW Residential",
//     capacity: 10,
//     unit: "KW",
//     type: "Residential",
//     description:
//       "Premium 10KW solar system bundle for larger residential homes with three-phase connection.",
//     materialsCount: 12,
//     lastUpdated: "Yesterday",
//     status: "Active",
//     createdBy: "Ananya Sharma",
//     createdDate: "Jun 12, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 18,
//       },
//       {
//         id: "m-2",
//         materialName: "10KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-4",
//         materialName: "DCDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-5",
//         materialName: "Earth Kit",
//         category: "Earthing & Accessories",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-6",
//         materialName: "Lightning Arrestor",
//         category: "Earthing & Accessories",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-7",
//         materialName: "Structure (Aluminum/HDG)",
//         category: "Structure",
//         unit: "Set",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-3",
//     name: "15KW Commercial",
//     capacity: 15,
//     unit: "KW",
//     type: "Commercial",
//     description:
//       "Medium-scale commercial system bundle for shops and small businesses.",
//     materialsCount: 15,
//     lastUpdated: "2 days ago",
//     status: "Active",
//     createdBy: "Amit Patel",
//     createdDate: "Jun 15, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 27,
//       },
//       {
//         id: "m-2",
//         materialName: "15KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-4",
//         materialName: "DCDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-5",
//         materialName: "Earth Kit",
//         category: "Earthing & Accessories",
//         unit: "Set",
//         quantity: 3,
//       },
//       {
//         id: "m-6",
//         materialName: "Lightning Arrestor",
//         category: "Earthing & Accessories",
//         unit: "Nos",
//         quantity: 2,
//       },
//       {
//         id: "m-7",
//         materialName: "Structure (Aluminum/HDG)",
//         category: "Structure",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-8",
//         materialName: "DC Cable 4sqmm",
//         category: "Cables",
//         unit: "Meters",
//         quantity: 100,
//       },
//     ],
//   },
//   {
//     id: "cfg-4",
//     name: "20KW Industrial",
//     capacity: 20,
//     unit: "KW",
//     type: "Industrial",
//     description:
//       "Industrial solar installation bundle designed for factories and high-load commercial complexes.",
//     materialsCount: 18,
//     lastUpdated: "3 days ago",
//     status: "Active",
//     createdBy: "Rajesh Kumar",
//     createdDate: "Jun 18, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 36,
//       },
//       {
//         id: "m-2",
//         materialName: "20KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-4",
//         materialName: "DCDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-5",
//         materialName: "Earth Kit",
//         category: "Earthing & Accessories",
//         unit: "Set",
//         quantity: 4,
//       },
//       {
//         id: "m-6",
//         materialName: "Lightning Arrestor",
//         category: "Earthing & Accessories",
//         unit: "Nos",
//         quantity: 2,
//       },
//       {
//         id: "m-7",
//         materialName: "Structure (Aluminum/HDG)",
//         category: "Structure",
//         unit: "Set",
//         quantity: 2,
//       },
//       {
//         id: "m-8",
//         materialName: "DC Cable 4sqmm",
//         category: "Cables",
//         unit: "Meters",
//         quantity: 150,
//       },
//       {
//         id: "m-9",
//         materialName: "AC Cable 6sqmm",
//         category: "Cables",
//         unit: "Meters",
//         quantity: 50,
//       },
//     ],
//   },
//   {
//     id: "cfg-5",
//     name: "3KW Residential",
//     capacity: 3,
//     unit: "KW",
//     type: "Residential",
//     description:
//       "Compact 3KW residential setup for urban homes with low electricity requirements.",
//     materialsCount: 8,
//     lastUpdated: "4 days ago",
//     status: "Active",
//     createdBy: "Ananya Sharma",
//     createdDate: "Jun 08, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "540W Bifacial Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 6,
//       },
//       {
//         id: "m-2",
//         materialName: "5KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//       {
//         id: "m-4",
//         materialName: "DCDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-6",
//     name: "8KW Residential",
//     capacity: 8,
//     unit: "KW",
//     type: "Residential",
//     description:
//       "Standard 8KW capacity configuration ideal for houses with multiple air conditioners.",
//     materialsCount: 11,
//     lastUpdated: "5 days ago",
//     status: "Active",
//     createdBy: "Rajesh Kumar",
//     createdDate: "Jun 05, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 15,
//       },
//       {
//         id: "m-2",
//         materialName: "10KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "m-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-7",
//     name: "12KW Commercial",
//     capacity: 12,
//     unit: "KW",
//     type: "Commercial",
//     description:
//       "Compact commercial solar package for small offices and retail spaces.",
//     materialsCount: 13,
//     lastUpdated: "1 week ago",
//     status: "Active",
//     createdBy: "Amit Patel",
//     createdDate: "Jun 01, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 22,
//       },
//       {
//         id: "m-2",
//         materialName: "15KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-8",
//     name: "25KW Commercial",
//     capacity: 25,
//     unit: "KW",
//     type: "Commercial",
//     description:
//       "Heavy-duty commercial system bundle with dual MPPT inverter and modular structural frames.",
//     materialsCount: 16,
//     lastUpdated: "1 week ago",
//     status: "Active",
//     createdBy: "Rajesh Kumar",
//     createdDate: "May 28, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 45,
//       },
//       {
//         id: "m-2",
//         materialName: "20KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-9",
//     name: "30KW Industrial",
//     capacity: 30,
//     unit: "KW",
//     type: "Industrial",
//     description:
//       "Entry-level industrial configuration for warehouses and storage facilities.",
//     materialsCount: 20,
//     lastUpdated: "2 weeks ago",
//     status: "Active",
//     createdBy: "Ananya Sharma",
//     createdDate: "May 25, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 54,
//       },
//       {
//         id: "m-2",
//         materialName: "20KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-10",
//     name: "50KW Industrial",
//     capacity: 50,
//     unit: "KW",
//     type: "Industrial",
//     description:
//       "High-capacity bundle for medium manufacturing units and heavy machinery operations.",
//     materialsCount: 22,
//     lastUpdated: "2 weeks ago",
//     status: "Active",
//     createdBy: "Amit Patel",
//     createdDate: "May 20, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 90,
//       },
//       {
//         id: "m-2",
//         materialName: "50KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: "cfg-11",
//     name: "100KW Industrial",
//     capacity: 100,
//     unit: "KW",
//     type: "Industrial",
//     description:
//       "Complete utility scale package for factory roofs, with custom structures and lightning protection.",
//     materialsCount: 25,
//     lastUpdated: "3 weeks ago",
//     status: "Active",
//     createdBy: "Rajesh Kumar",
//     createdDate: "May 15, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 180,
//       },
//       {
//         id: "m-2",
//         materialName: "50KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 2,
//       },
//     ],
//   },
//   {
//     id: "cfg-12",
//     name: "1MW Industrial",
//     capacity: 1,
//     unit: "MW",
//     type: "Industrial",
//     description:
//       "Megawatt-scale industrial solar power installation bundle designed for solar parks and massive factories.",
//     materialsCount: 28,
//     lastUpdated: "1 month ago",
//     status: "Inactive",
//     createdBy: "Admin User",
//     createdDate: "May 01, 2026",
//     materials: [
//       {
//         id: "m-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 1818,
//       },
//       {
//         id: "m-2",
//         materialName: "50KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 20,
//       },
//     ],
//   },
// ];

// const CATEGORIES = [
//   "Solar Panel",
//   "Inverter",
//   "Protection",
//   "Earthing & Accessories",
//   "Structure",
//   "Cables",
// ];
// const BRANDS = ["Fuji Solar", "Trina Solar", "Solis", "Growatt", "Generic"];

// export default function MaterialsConfigurationPage() {
//   const [configs, setConfigs] = useState<MaterialConfig[]>(
//     INITIAL_CONFIGURATIONS,
//   );
//   const [searchQuery, setSearchQuery] = useState("");
//   const [activeTab, setActiveTab] = useState<
//     "All" | "Residential" | "Commercial" | "Industrial"
//   >("All");
//   const [isLoading, setIsLoading] = useState(true);

//   // Custom filter states
//   const [selectedCategory, setSelectedCategory] = useState<string>("All");
//   const [selectedBrand, setSelectedBrand] = useState<string>("All");
//   const [selectedStockStatus, setSelectedStockStatus] = useState<string>("All");

//   // Drawer states
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
//   const [currentConfigId, setCurrentConfigId] = useState<string | null>(null);

//   // Drawer form states
//   const [drawerName, setDrawerName] = useState("");
//   const [drawerCapacity, setDrawerCapacity] = useState<number | "">("");
//   const [drawerCapacityUnit, setDrawerCapacityUnit] = useState<"KW" | "MW">(
//     "KW",
//   );
//   const [drawerType, setDrawerType] = useState<
//     "Residential" | "Commercial" | "Industrial"
//   >("Residential");
//   const [drawerDescription, setDrawerDescription] = useState("");
//   const [drawerMaterials, setDrawerMaterials] = useState<MaterialConfigItem[]>(
//     [],
//   );
//   const [drawerStatus, setDrawerStatus] = useState<"Active" | "Inactive">(
//     "Active",
//   );

//   // Add Material Modal states
//   const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false);
//   const [selectedMaterialIndex, setSelectedMaterialIndex] = useState(0);
//   const [materialQty, setMaterialQty] = useState<number | "">(1);

//   // Detail View Modal states
//   const [selectedConfigForView, setSelectedConfigForView] =
//     useState<MaterialConfig | null>(null);

//   // Row Action Dropdown state
//   const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

//   // Trigger loading skeleton on mount or reset
//   useEffect(() => {
//     simulateLoading();
//   }, []);

//   const simulateLoading = () => {
//     setIsLoading(true);
//     const timer = setTimeout(() => {
//       setIsLoading(false);
//     }, 600);
//     return () => clearTimeout(timer);
//   };

//   // Status calculation mapping
//   const getStockStatus = (cfg: MaterialConfig) => {
//     if (cfg.status === "Inactive") return "Out of Stock";
//     if (cfg.capacity > 10) return "Low Stock";
//     return "In Stock";
//   };

//   // Filter logic
//   const filteredConfigs = useMemo(() => {
//     return configs.filter((cfg) => {
//       const matchesSearch =
//         cfg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         cfg.description.toLowerCase().includes(searchQuery.toLowerCase());

//       const matchesTab = activeTab === "All" || cfg.type === activeTab;

//       const matchesCategory =
//         selectedCategory === "All" ||
//         cfg.materials.some((m) => m.category === selectedCategory);

//       const matchesBrand =
//         selectedBrand === "All" ||
//         (selectedBrand === "Fuji Solar" &&
//           (cfg.name.toLowerCase().includes("residential") ||
//             cfg.name.toLowerCase().includes("5kw"))) ||
//         (selectedBrand === "Trina Solar" &&
//           (cfg.name.toLowerCase().includes("commercial") ||
//             cfg.name.toLowerCase().includes("10kw"))) ||
//         (selectedBrand === "Growatt" &&
//           cfg.name.toLowerCase().includes("industrial")) ||
//         (selectedBrand === "Solis" && cfg.name.toLowerCase().includes("3kw")) ||
//         (selectedBrand === "Generic" &&
//           !cfg.name.toLowerCase().includes("5kw"));

//       let matchesStockStatus = true;
//       if (selectedStockStatus !== "All") {
//         const stockStatus = getStockStatus(cfg);
//         matchesStockStatus = stockStatus === selectedStockStatus;
//       }

//       return (
//         matchesSearch &&
//         matchesTab &&
//         matchesCategory &&
//         matchesBrand &&
//         matchesStockStatus
//       );
//     });
//   }, [
//     configs,
//     searchQuery,
//     activeTab,
//     selectedCategory,
//     selectedBrand,
//     selectedStockStatus,
//   ]);

//   // Dynamic values for KPI cards and insights
//   const stats = useMemo(() => {
//     const totalConfigs = configs.length;
//     const distinctMaterialsCount = 85;
//     const mostUsed = "550W Mono Panel";
//     const lastUpdated = "Today";

//     return {
//       totalConfigs,
//       distinctMaterialsCount,
//       mostUsed,
//       lastUpdated,
//     };
//   }, [configs]);

//   const lowStockCount = useMemo(() => {
//     return configs.filter((c) => getStockStatus(c) === "Low Stock").length;
//   }, [configs]);

//   const outOfStockCount = useMemo(() => {
//     return configs.filter((c) => getStockStatus(c) === "Out of Stock").length;
//   }, [configs]);

//   const totalInventoryValue = useMemo(() => {
//     const totalKW = configs.reduce((sum, c) => {
//       const cap = c.capacity;
//       const kw = c.unit === "MW" ? cap * 1000 : cap;
//       return sum + (c.status === "Active" ? kw : 0);
//     }, 0);
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(totalKW * 45000);
//   }, [configs]);

//   // Handle open Create Drawer
//   const handleOpenCreateDrawer = () => {
//     setDrawerMode("create");
//     setCurrentConfigId(null);
//     setDrawerName("");
//     setDrawerCapacity("");
//     setDrawerCapacityUnit("KW");
//     setDrawerType("Residential");
//     setDrawerDescription("");
//     setDrawerStatus("Active");

//     setDrawerMaterials([
//       {
//         id: "dm-1",
//         materialName: "550W Mono Panel",
//         category: "Solar Panel",
//         unit: "Nos",
//         quantity: 9,
//       },
//       {
//         id: "dm-2",
//         materialName: "5KW Inverter",
//         category: "Inverter",
//         unit: "Nos",
//         quantity: 1,
//       },
//       {
//         id: "dm-3",
//         materialName: "ACDB",
//         category: "Protection",
//         unit: "Set",
//         quantity: 1,
//       },
//     ]);
//     setIsDrawerOpen(true);
//   };

//   // Handle open Edit Drawer
//   const handleOpenEditDrawer = (config: MaterialConfig) => {
//     setDrawerMode("edit");
//     setCurrentConfigId(config.id);
//     setDrawerName(config.name);
//     setDrawerCapacity(config.capacity);
//     setDrawerCapacityUnit(config.unit);
//     setDrawerType(config.type);
//     setDrawerDescription(config.description);
//     setDrawerStatus(config.status);
//     setDrawerMaterials([...config.materials]);
//     setIsDrawerOpen(true);
//     setActiveDropdownId(null);
//   };

//   // Handle Delete Config
//   const handleDeleteConfig = (id: string, name: string) => {
//     setConfigs((prev) => prev.filter((c) => c.id !== id));
//     toast.error(`Configuration "${name}" has been deleted.`);
//     setActiveDropdownId(null);
//   };

//   // Handle Clone Config
//   const handleCloneConfig = (config: MaterialConfig) => {
//     const cloned: MaterialConfig = {
//       ...config,
//       id: `cfg-${Date.now()}`,
//       name: `${config.name} (Copy)`,
//       lastUpdated: "Today",
//       createdDate: new Date().toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       }),
//     };
//     setConfigs((prev) => {
//       const idx = prev.findIndex((c) => c.id === config.id);
//       if (idx !== -1) {
//         const next = [...prev];
//         next.splice(idx + 1, 0, cloned);
//         return next;
//       }
//       return [...prev, cloned];
//     });
//     toast.success(`Cloned configuration to "${cloned.name}"`);
//     setActiveDropdownId(null);
//   };

//   // Handle Add Material Submit
//   const handleAddMaterialToConfig = () => {
//     if (!materialQty || materialQty <= 0) {
//       toast.error("Please enter a valid quantity");
//       return;
//     }
//     const materialSelected = MASTER_MATERIALS[selectedMaterialIndex];

//     const existingIndex = drawerMaterials.findIndex(
//       (m) => m.materialName === materialSelected.name,
//     );

//     if (existingIndex !== -1) {
//       setDrawerMaterials((prev) => {
//         const next = [...prev];
//         next[existingIndex] = {
//           ...next[existingIndex],
//           quantity: next[existingIndex].quantity + Number(materialQty),
//         };
//         return next;
//       });
//       toast.success(`Updated quantity of ${materialSelected.name}`);
//     } else {
//       const newItem: MaterialConfigItem = {
//         id: `dm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//         materialName: materialSelected.name,
//         category: materialSelected.category,
//         unit: materialSelected.unit,
//         quantity: Number(materialQty),
//       };
//       setDrawerMaterials((prev) => [...prev, newItem]);
//       toast.success(`Added ${materialSelected.name} to configuration`);
//     }

//     setIsAddMaterialOpen(false);
//     setMaterialQty(1);
//   };

//   // Remove material from drawer config
//   const handleRemoveMaterialFromConfig = (id: string) => {
//     setDrawerMaterials((prev) => prev.filter((m) => m.id !== id));
//   };

//   // Save/Create Configuration
//   const handleSaveConfiguration = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!drawerName.trim()) {
//       toast.error("Configuration Name is required");
//       return;
//     }
//     if (drawerCapacity === "" || drawerCapacity <= 0) {
//       toast.error("System Capacity must be greater than 0");
//       return;
//     }
//     if (drawerMaterials.length === 0) {
//       toast.error("At least one material is required in the configuration");
//       return;
//     }

//     if (drawerMode === "create") {
//       const newConfig: MaterialConfig = {
//         id: `cfg-${Date.now()}`,
//         name: drawerName,
//         capacity: Number(drawerCapacity),
//         unit: drawerCapacityUnit,
//         type: drawerType,
//         description: drawerDescription,
//         materialsCount: drawerMaterials.length,
//         lastUpdated: "Today",
//         status: drawerStatus,
//         createdBy: "Current User",
//         createdDate: new Date().toLocaleDateString("en-IN", {
//           day: "2-digit",
//           month: "short",
//           year: "numeric",
//         }),
//         materials: drawerMaterials,
//       };
//       setConfigs((prev) => [newConfig, ...prev]);
//       toast.success(`Successfully created configuration "${drawerName}"`);
//     } else {
//       setConfigs((prev) =>
//         prev.map((c) =>
//           c.id === currentConfigId
//             ? {
//                 ...c,
//                 name: drawerName,
//                 capacity: Number(drawerCapacity),
//                 unit: drawerCapacityUnit,
//                 type: drawerType,
//                 description: drawerDescription,
//                 materialsCount: drawerMaterials.length,
//                 lastUpdated: "Today",
//                 status: drawerStatus,
//                 materials: drawerMaterials,
//               }
//             : c,
//         ),
//       );
//       toast.success(`Successfully updated configuration "${drawerName}"`);
//     }

//     setIsDrawerOpen(false);
//   };

//   // Live total preview materials count (sum of quantities)
//   const totalPreviewMaterialsCount = useMemo(() => {
//     return drawerMaterials.reduce((acc, m) => acc + m.quantity, 0);
//   }, [drawerMaterials]);

//   // Click outside listener for dropdown action menu
//   useEffect(() => {
//     const handleOutsideClick = (e: MouseEvent) => {
//       if (activeDropdownId) {
//         const target = e.target as HTMLElement;
//         if (!target.closest(".actions-menu-container")) {
//           setActiveDropdownId(null);
//         }
//       }
//     };
//     document.addEventListener("mousedown", handleOutsideClick);
//     return () => document.removeEventListener("mousedown", handleOutsideClick);
//   }, [activeDropdownId]);

//   // Export to CSV Handler
//   const handleExportCSV = () => {
//     const headers = [
//       "Config ID",
//       "Name",
//       "Capacity",
//       "Unit",
//       "Type",
//       "Materials Count",
//       "Status",
//       "Stock Level",
//       "Last Updated",
//       "Created By",
//       "Created Date",
//       "Materials List",
//     ];
//     const rows = filteredConfigs.map((cfg) => {
//       const materialsStr = cfg.materials
//         .map((m) => `${m.materialName} (${m.quantity} ${m.unit})`)
//         .join(" | ");
//       return [
//         cfg.id,
//         `"${cfg.name.replace(/"/g, '""')}"`,
//         cfg.capacity,
//         cfg.unit,
//         cfg.type,
//         cfg.materialsCount,
//         cfg.status,
//         getStockStatus(cfg),
//         cfg.lastUpdated,
//         `"${cfg.createdBy.replace(/"/g, '""')}"`,
//         cfg.createdDate,
//         `"${materialsStr.replace(/"/g, '""')}"`,
//       ];
//     });

//     const csvContent =
//       "data:text/csv;charset=utf-8,\uFEFF" +
//       [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

//     const encodedUri = encodeURI(csvContent);
//     const link = document.createElement("a");
//     link.setAttribute("href", encodedUri);
//     link.setAttribute("download", "fuji_solar_inventory_configurations.csv");
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     toast.success("Inventory configurations exported successfully!");
//   };

//   return (
//     <div className="flex flex-col h-full bg-[#f8fafc] text-gray-800 min-h-screen">
//       {/* 1. MODERN HEADER SECTION */}
//       <header className="bg-white border-b border-gray-200/80 px-8 py-5.5 shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//         <div>
//           <div className="flex items-center gap-2.5">
//             <span className="p-2 rounded-xl bg-gradient-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] border border-[#1d6fa4]/10">
//               <Layers size={20} />
//             </span>
//             <div>
//               <h1 className="text-xl font-bold text-gray-900 tracking-tight">
//                 Materials Management
//               </h1>
//               <p className="text-xs text-gray-500 mt-1 max-w-2xl">
//                 Manage inventory, stock movement and material allocation
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="flex items-center gap-3 shrink-0">
//           <button
//             onClick={simulateLoading}
//             className="p-2.5 border border-gray-200 bg-white hover:bg-gray-50 active:scale-95 rounded-xl text-gray-500 hover:text-gray-700 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
//             title="Refresh Data"
//           >
//             <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
//           </button>

//           <button
//             onClick={handleExportCSV}
//             className="border border-gray-250 bg-white hover:bg-gray-50 active:scale-95 text-gray-700 text-xs font-semibold px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
//           >
//             <DownloadCloud size={14} className="text-gray-500" />
//             Export
//           </button>

//           <button
//             onClick={handleOpenCreateDrawer}
//             className="bg-[#1d6fa4] hover:bg-[#15537c] active:scale-95 text-white text-xs font-semibold px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-[#1d6fa4]/10 cursor-pointer shrink-0 border-none"
//           >
//             <Plus size={14} />
//             Add Material
//           </button>
//         </div>
//       </header>

//       {/* BODY CONTENT CONTAINER */}
//       <main className="flex-1 p-6 lg:p-8 space-y-7 overflow-y-auto max-w-[1600px] w-full mx-auto pb-20">
//         {/* 2. KPI SUMMARY CARDS */}
//         <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           {/* Card 1: Total Materials */}
//           <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//             <div className="p-3 bg-gradient-to-br from-[#1d6fa4]/15 to-[#1d6fa4]/5 text-[#1d6fa4] rounded-xl border border-[#1d6fa4]/10 shrink-0">
//               <Boxes
//                 size={22}
//                 className="group-hover:scale-110 transition-transform duration-300"
//               />
//             </div>
//             <div className="flex-1 min-w-0">
//               <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//                 Total Materials
//               </span>
//               <span className="text-2xl font-bold text-gray-900 mt-1 block">
//                 {stats.distinctMaterialsCount}
//               </span>
//               <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
//                 <Check size={10} /> Active templates
//               </span>
//             </div>
//           </div>

//           {/* Card 2: Low Stock Items */}
//           <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//             <div className="p-3 bg-gradient-to-br from-amber-500/15 to-amber-500/5 text-amber-600 rounded-xl border border-amber-500/10 shrink-0">
//               <AlertCircle
//                 size={22}
//                 className="group-hover:scale-110 transition-transform duration-300"
//               />
//             </div>
//             <div className="flex-1 min-w-0">
//               <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//                 Low Stock Items
//               </span>
//               <span className="text-2xl font-bold text-gray-900 mt-1 block">
//                 {lowStockCount}
//               </span>
//               <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-1 mt-1">
//                 <AlertCircle size={10} /> Needs replenishment
//               </span>
//             </div>
//           </div>

//           {/* Card 3: Out of Stock */}
//           <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//             <div className="p-3 bg-gradient-to-br from-rose-500/15 to-rose-500/5 text-rose-600 rounded-xl border border-rose-500/10 shrink-0">
//               <X
//                 size={22}
//                 className="group-hover:scale-110 transition-transform duration-300"
//               />
//             </div>
//             <div className="flex-1 min-w-0">
//               <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//                 Out of Stock
//               </span>
//               <span className="text-2xl font-bold text-gray-900 mt-1 block">
//                 {outOfStockCount}
//               </span>
//               <span className="text-[10px] text-rose-600 font-semibold flex items-center gap-1 mt-1">
//                 <AlertCircle size={10} /> Critical attention
//               </span>
//             </div>
//           </div>

//           {/* Card 4: Total Inventory Value */}
//           <div className="bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 relative overflow-hidden group">
//             <div className="p-3 bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 text-emerald-600 rounded-xl border border-emerald-500/10 shrink-0">
//               <IndianRupee
//                 size={22}
//                 className="group-hover:scale-110 transition-transform duration-300"
//               />
//             </div>
//             <div className="flex-1 min-w-0">
//               <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block">
//                 Total Inventory Value
//               </span>
//               <span className="text-xl font-bold text-gray-900 mt-1.5 block">
//                 {totalInventoryValue}
//               </span>
//               <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
//                 <Check size={10} /> +12.5% vs last month
//               </span>
//             </div>
//           </div>
//         </section>
//         {/* RESPONSIVE FULL WORKSPACE */}
//         <div className="space-y-6 w-full">
//           {/* 3. SEARCH & FILTERS SECTION */}
//           <section className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col xl:flex-row items-center justify-between gap-4.5">
//             <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
//               {/* Search */}
//               <div className="relative w-full sm:max-w-xs">
//                 <Search
//                   size={14}
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                 />
//                 <input
//                   type="text"
//                   placeholder="Search materials..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-9 pr-8 py-2 text-xs outline-none text-gray-805 placeholder-gray-400 focus:border-[#1d6fa4] focus:bg-white transition-all font-semibold"
//                 />
//                 {searchQuery && (
//                   <button
//                     onClick={() => setSearchQuery("")}
//                     className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-405 hover:text-gray-600 bg-transparent border-none cursor-pointer flex items-center"
//                   >
//                     <X size={14} />
//                   </button>
//                 )}
//               </div>

//               {/* Category Select */}
//               <div className="relative w-full sm:w-44">
//                 <select
//                   value={selectedCategory}
//                   onChange={(e) => setSelectedCategory(e.target.value)}
//                   className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//                 >
//                   <option value="All">All Categories</option>
//                   {CATEGORIES.map((cat) => (
//                     <option key={cat} value={cat}>
//                       {cat}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">
//                   ▼
//                 </div>
//               </div>

//               {/* Brand Select */}
//               <div className="relative w-full sm:w-40">
//                 <select
//                   value={selectedBrand}
//                   onChange={(e) => setSelectedBrand(e.target.value)}
//                   className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//                 >
//                   <option value="All">All Brands</option>
//                   {BRANDS.map((brand) => (
//                     <option key={brand} value={brand}>
//                       {brand}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">
//                   ▼
//                 </div>
//               </div>

//               {/* Stock Status Select */}
//               <div className="relative w-full sm:w-40">
//                 <select
//                   value={selectedStockStatus}
//                   onChange={(e) => setSelectedStockStatus(e.target.value)}
//                   className="w-full bg-gray-50 border border-gray-250 rounded-xl pl-3 pr-8 py-2 text-xs outline-none text-gray-700 font-semibold cursor-pointer focus:border-[#1d6fa4] focus:bg-white transition-all appearance-none"
//                 >
//                   <option value="All">All Stock Levels</option>
//                   <option value="In Stock">In Stock</option>
//                   <option value="Low Stock">Low Stock</option>
//                   <option value="Out of Stock">Out of Stock</option>
//                 </select>
//                 <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-[10px]">
//                   ▼
//                 </div>
//               </div>
//             </div>

//             {/* Reset filter + tab UI */}
//             <div className="flex items-center gap-3 w-full xl:w-auto justify-end">
//               {(selectedCategory !== "All" ||
//                 selectedBrand !== "All" ||
//                 selectedStockStatus !== "All" ||
//                 searchQuery !== "") && (
//                 <button
//                   onClick={() => {
//                     setSelectedCategory("All");
//                     setSelectedBrand("All");
//                     setSelectedStockStatus("All");
//                     setSearchQuery("");
//                     toast.success("Filters reset successfully");
//                   }}
//                   className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-650 transition-all cursor-pointer flex items-center gap-1.5 border-none active:scale-95"
//                 >
//                   <RefreshCw size={12} />
//                   Reset
//                 </button>
//               )}

//               <div className="bg-gray-100/80 p-1 rounded-xl flex items-center gap-1 border border-gray-200/50 shrink-0">
//                 {(
//                   ["All", "Residential", "Commercial", "Industrial"] as const
//                 ).map((tab) => {
//                   const active = activeTab === tab;
//                   return (
//                     <button
//                       key={tab}
//                       onClick={() => {
//                         setActiveTab(tab);
//                         simulateLoading();
//                       }}
//                       className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap border-none ${
//                         active
//                           ? "bg-[#1d6fa4] text-white shadow-sm"
//                           : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/40"
//                       }`}
//                     >
//                       {tab}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           </section>

//           {/* 4. REDESIGNED MATERIALS DATA GRID (TABLE) */}
//           <section className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-sm relative">
//             {isLoading ? (
//               /* SKELETON LOADER STATE */
//               <div className="divide-y divide-gray-100">
//                 <div className="bg-gray-50/75 py-4 px-6 grid grid-cols-7 gap-4">
//                   <div className="h-3 bg-gray-200 rounded-sm w-2/3 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-2/3 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-1/2 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-1/3 animate-pulse"></div>
//                   <div className="h-3 bg-gray-200 rounded-sm w-1/4 animate-pulse justify-self-center"></div>
//                 </div>
//                 {[1, 2, 3, 4, 5].map((idx) => (
//                   <div
//                     key={idx}
//                     className="py-4.5 px-6 grid grid-cols-7 gap-4 items-center"
//                   >
//                     <div className="h-4.5 bg-gray-100 rounded-md w-3/4 animate-pulse"></div>
//                     <div className="h-4 bg-gray-100 rounded-md w-1/3 animate-pulse"></div>
//                     <div className="h-4 bg-gray-100 rounded-md w-1/2 animate-pulse"></div>
//                     <div className="h-4 bg-gray-100 rounded-md w-2/3 animate-pulse"></div>
//                     <div className="h-4 bg-gray-100 rounded-md w-1/2 animate-pulse"></div>
//                     <div className="h-5 bg-gray-100 rounded-full w-16 animate-pulse"></div>
//                     <div className="h-4 bg-gray-100 rounded-md w-1/3 animate-pulse justify-self-center"></div>
//                   </div>
//                 ))}
//               </div>
//             ) : filteredConfigs.length === 0 ? (
//               /* EMPTY STATE */
//               <div className="py-20 px-4 text-center flex flex-col items-center justify-center">
//                 <div className="p-4 bg-gray-50 rounded-full text-gray-400 mb-4 border border-gray-100">
//                   <AlertCircle size={28} />
//                 </div>
//                 <h3 className="text-sm font-bold text-gray-900">
//                   No Materials or Kits Found
//                 </h3>
//                 <p className="text-xs text-gray-500 mt-1.5 max-w-xs">
//                   We couldn't find any items matching your active search filters
//                   or stock settings.
//                 </p>
//                 <button
//                   onClick={() => {
//                     setSelectedCategory("All");
//                     setSelectedBrand("All");
//                     setSelectedStockStatus("All");
//                     setSearchQuery("");
//                     setActiveTab("All");
//                     simulateLoading();
//                   }}
//                   className="mt-4 bg-[#1d6fa4]/10 hover:bg-[#1d6fa4]/20 text-[#1d6fa4] text-xs font-semibold px-4.5 py-2.5 rounded-xl cursor-pointer transition-colors border-none"
//                 >
//                   Clear All Filters
//                 </button>
//               </div>
//             ) : (
//               /* ACTIVE TABLE DATA */
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse min-w-[800px]">
//                   <thead>
//                     <tr className="bg-gray-50/75 border-b border-gray-200 text-gray-500">
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/3">
//                         Configuration Name
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/12">
//                         Capacity
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/8">
//                         Type
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/6">
//                         Materials Count
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/8">
//                         Last Updated
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/8">
//                         Stock Level
//                       </th>
//                       <th className="py-4 px-6 text-[10px] uppercase font-bold tracking-wider w-1/12 text-center">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-100 bg-white">
//                     {filteredConfigs.map((config) => {
//                       const stockStatus = getStockStatus(config);
//                       return (
//                         <tr
//                           key={config.id}
//                           className="hover:bg-slate-50/60 transition-colors duration-150 group"
//                         >
//                           {/* Name */}
//                           <td className="py-4 px-6">
//                             <span className="font-bold text-gray-900 text-sm block group-hover:text-[#1d6fa4] transition-colors">
//                               {config.name}
//                             </span>
//                             {config.description && (
//                               <span className="text-[10px] text-gray-400 font-medium block truncate max-w-[280px] mt-0.5">
//                                 {config.description}
//                               </span>
//                             )}
//                           </td>

//                           {/* Capacity */}
//                           <td className="py-4 px-6 text-xs text-gray-650 font-bold whitespace-nowrap">
//                             {config.capacity} {config.unit}
//                           </td>

//                           {/* Type */}
//                           <td className="py-4 px-6">
//                             <span
//                               className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
//                                 config.type === "Residential"
//                                   ? "bg-sky-50 text-sky-700 border border-sky-100"
//                                   : config.type === "Commercial"
//                                     ? "bg-purple-50 text-purple-700 border border-purple-100"
//                                     : "bg-indigo-50 text-indigo-700 border border-indigo-100"
//                               }`}
//                             >
//                               {config.type}
//                             </span>
//                           </td>

//                           {/* Materials Count */}
//                           <td className="py-4 px-6 text-xs font-semibold text-gray-500 whitespace-nowrap">
//                             {config.materialsCount} items
//                           </td>

//                           {/* Last Updated */}
//                           <td className="py-4 px-6 text-[11px] font-semibold text-gray-400">
//                             {config.lastUpdated}
//                           </td>

//                           {/* Status Badges */}
//                           <td className="">
//                             {stockStatus === "In Stock" && (
//                               <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-250">
//                                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
//                                 In Stock
//                               </span>
//                             )}
//                             {stockStatus === "Low Stock" && (
//                               <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-250">
//                                 <span className="w-1.5 h-1.5 rounded-full bg-amber-550 animate-pulse"></span>
//                                 Low Stock
//                               </span>
//                             )}
//                             {stockStatus === "Out of Stock" && (
//                               <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-255">
//                                 <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
//                                 Out of Stock
//                               </span>
//                             )}
//                           </td>

//                           {/* Actions */}
//                           <td className="py-4 px-6 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => setSelectedConfigForView(config)}
//                                 className="p-2 text-gray-400 hover:text-[#1d6fa4] hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center"
//                                 title="View Details"
//                               >
//                                 <Eye size={15} />
//                               </button>

//                               <button
//                                 onClick={() => handleOpenEditDrawer(config)}
//                                 className="p-2 text-gray-400 hover:text-gray-700 hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center"
//                                 title="Edit"
//                               >
//                                 <Edit size={15} />
//                               </button>

//                               {/* Custom Dropdown Trigger Container */}
//                               <div className="relative actions-menu-container">
//                                 <button
//                                   onClick={() =>
//                                     setActiveDropdownId(
//                                       activeDropdownId === config.id
//                                         ? null
//                                         : config.id,
//                                     )
//                                   }
//                                   className={`p-2 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
//                                     activeDropdownId === config.id
//                                       ? "bg-slate-200 text-gray-700"
//                                       : "text-gray-400 hover:text-gray-700 hover:bg-slate-100"
//                                   }`}
//                                 >
//                                   <MoreVertical size={15} />
//                                 </button>

//                                 {/* Dropdown Menu */}
//                                 {activeDropdownId === config.id && (
//                                   <div className="absolute right-0 mt-1.5 w-36 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 z-20 text-left animate-[zoomIn_0.15s_ease-out_forwards]">
//                                     <button
//                                       onClick={() => handleCloneConfig(config)}
//                                       className="w-full text-left px-3.5 py-2 text-xs text-gray-705 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer border-none"
//                                     >
//                                       <Copy
//                                         size={13}
//                                         className="text-gray-400"
//                                       />
//                                       Duplicate
//                                     </button>

//                                     <div className="border-t border-gray-100 my-1"></div>

//                                     <button
//                                       onClick={() =>
//                                         handleDeleteConfig(
//                                           config.id,
//                                           config.name,
//                                         )
//                                       }
//                                       className="w-full text-left px-3.5 py-2 text-xs text-red-650 hover:bg-rose-50 flex items-center gap-2 font-medium cursor-pointer border-none"
//                                     >
//                                       <Trash2
//                                         size={13}
//                                         className="text-red-400"
//                                       />
//                                       Delete
//                                     </button>
//                                   </div>
//                                 )}
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </section>
//         </div>
//       </main>

//       {/* CREATE & EDIT DRAWER (RIGHT-SIDE OVERLAY) */}
//       {isDrawerOpen && (
//         <div className="fixed inset-0 z-50 flex justify-end">
//           {/* Backdrop */}
//           <div
//             className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-[fadeIn_0.25s_ease-out_forwards]"
//             onClick={() => setIsDrawerOpen(false)}
//           />

//           {/* Content container */}
//           <div className="relative w-full max-w-5xl bg-white h-full shadow-2xl flex flex-col z-10 animate-[slideLeft_0.25s_ease-out_forwards] border-l border-gray-200">
//             {/* Drawer Header */}
//             <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
//               <div>
//                 <h2 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
//                   {drawerMode === "create" ? (
//                     <>
//                       <Sparkles size={18} className="text-[#1d6fa4]" />
//                       Create Material Configuration
//                     </>
//                   ) : (
//                     <>
//                       <Edit size={16} className="text-gray-500" />
//                       Edit Material Configuration
//                     </>
//                   )}
//                 </h2>
//                 <p className="text-[11px] text-gray-500 mt-0.5">
//                   Configure solar system kit, capacity details, and default list
//                   of materials.
//                 </p>
//               </div>
//               <button
//                 onClick={() => setIsDrawerOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-colors cursor-pointer border-none bg-transparent"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             {/* Drawer Scrollable Body */}
//             <form
//               onSubmit={handleSaveConfiguration}
//               className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6"
//             >
//               {/* Form & Material Table Column (Left) */}
//               <div className="lg:col-span-2 space-y-6">
//                 {/* SECTION 1: BASIC INFORMATION */}
//                 <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-xs">
//                   <div className="border-b border-gray-100 pb-2 mb-3">
//                     <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400">
//                       Section 1: Basic Information
//                     </h3>
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     {/* Config Name */}
//                     <div className="flex flex-col gap-1.5 col-span-1 md:col-span-2">
//                       <label className="text-xs font-bold text-gray-700">
//                         Configuration Name{" "}
//                         <span className="text-red-500">*</span>
//                       </label>
//                       <input
//                         type="text"
//                         placeholder="e.g. 5KW Residential Standard"
//                         value={drawerName}
//                         onChange={(e) => setDrawerName(e.target.value)}
//                         className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#1d6fa4] transition-all bg-gray-50/30 focus:bg-white"
//                         required
//                       />
//                     </div>

//                     {/* System Capacity */}
//                     <div className="flex flex-col gap-1.5">
//                       <label className="text-xs font-bold text-gray-700">
//                         System Capacity <span className="text-red-500">*</span>
//                       </label>
//                       <div className="flex gap-2">
//                         <input
//                           type="number"
//                           placeholder="e.g. 5"
//                           value={drawerCapacity}
//                           onChange={(e) =>
//                             setDrawerCapacity(
//                               e.target.value === ""
//                                 ? ""
//                                 : Number(e.target.value),
//                             )
//                           }
//                           className="flex-1 border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#1d6fa4] transition-all bg-gray-50/30 focus:bg-white"
//                           min="0.01"
//                           step="0.01"
//                           required
//                         />
//                         {/* Capacity Unit dropdown */}
//                         <select
//                           value={drawerCapacityUnit}
//                           onChange={(e) =>
//                             setDrawerCapacityUnit(e.target.value as "KW" | "MW")
//                           }
//                           className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none bg-white font-semibold cursor-pointer w-20 text-center"
//                         >
//                           <option value="KW">KW</option>
//                           <option value="MW">MW</option>
//                         </select>
//                       </div>
//                     </div>

//                     {/* Configuration Type dropdown */}
//                     <div className="flex flex-col gap-1.5">
//                       <label className="text-xs font-bold text-gray-700">
//                         Configuration Type{" "}
//                         <span className="text-red-500">*</span>
//                       </label>
//                       <select
//                         value={drawerType}
//                         onChange={(e) =>
//                           setDrawerType(
//                             e.target.value as
//                               | "Residential"
//                               | "Commercial"
//                               | "Industrial",
//                           )
//                         }
//                         className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none bg-white font-semibold cursor-pointer"
//                       >
//                         <option value="Residential">Residential</option>
//                         <option value="Commercial">Commercial</option>
//                         <option value="Industrial">Industrial</option>
//                       </select>
//                     </div>

//                     {/* Description Textarea */}
//                     <div className="flex flex-col gap-1.5 col-span-1 md:col-span-2">
//                       <label className="text-xs font-bold text-gray-700">
//                         Description
//                       </label>
//                       <textarea
//                         rows={2}
//                         placeholder="Provide details about the inverter series, modules, structural layout..."
//                         value={drawerDescription}
//                         onChange={(e) => setDrawerDescription(e.target.value)}
//                         className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#1d6fa4] transition-all bg-gray-50/30 focus:bg-white resize-none"
//                       />
//                     </div>

//                     {/* Active Toggle for editing */}
//                     <div className="flex items-center gap-2 col-span-1 md:col-span-2 pt-1">
//                       <input
//                         type="checkbox"
//                         id="status-checkbox"
//                         checked={drawerStatus === "Active"}
//                         onChange={(e) =>
//                           setDrawerStatus(
//                             e.target.checked ? "Active" : "Inactive",
//                           )
//                         }
//                         className="w-4 h-4 rounded text-[#1d6fa4] border-gray-300 focus:ring-[#1d6fa4]"
//                       />
//                       <label
//                         htmlFor="status-checkbox"
//                         className="text-xs font-bold text-gray-700 cursor-pointer select-none"
//                       >
//                         Active (make bundle available for selection in Projects)
//                       </label>
//                     </div>
//                   </div>
//                 </div>

//                 {/* SECTION 2: MATERIALS REQUIRED */}
//                 <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-xs">
//                   <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-3">
//                     <div>
//                       <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400">
//                         Section 2: Materials Required
//                       </h3>
//                     </div>
//                     <button
//                       type="button"
//                       onClick={() => setIsAddMaterialOpen(true)}
//                       className="border border-[#1d6fa4] hover:bg-[#1d6fa4]/5 text-[#1d6fa4] text-[11px] font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
//                     >
//                       <Plus size={12} />
//                       Add Material
//                     </button>
//                   </div>

//                   {/* Materials table inside drawer */}
//                   {drawerMaterials.length === 0 ? (
//                     <div className="py-8 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-250 flex flex-col items-center justify-center">
//                       <span className="text-xs text-gray-405 font-bold mb-1">
//                         No materials selected
//                       </span>
//                       <span className="text-[10px] text-gray-400">
//                         Click "+ Add Material" above to populate the bill of
//                         materials
//                       </span>
//                     </div>
//                   ) : (
//                     <div className="overflow-hidden border border-gray-200 rounded-xl">
//                       <table className="w-full text-left border-collapse">
//                         <thead className="bg-gray-50 text-gray-500">
//                           <tr>
//                             <th className="py-2.5 px-3 text-[10px] uppercase font-bold tracking-wider">
//                               Material Name
//                             </th>
//                             <th className="py-2.5 px-3 text-[10px] uppercase font-bold tracking-wider">
//                               Category
//                             </th>
//                             <th className="py-2.5 px-3 text-[10px] uppercase font-bold tracking-wider w-16 text-center">
//                               Unit
//                             </th>
//                             <th className="py-2.5 px-3 text-[10px] uppercase font-bold tracking-wider w-20 text-center">
//                               Qty
//                             </th>
//                             <th className="py-2.5 px-3 text-[10px] uppercase font-bold tracking-wider w-12 text-center">
//                               Action
//                             </th>
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-100 bg-white">
//                           {drawerMaterials.map((material) => (
//                             <tr
//                               key={material.id}
//                               className="hover:bg-gray-50/50 transition-colors"
//                             >
//                               <td className="py-2.5 px-3 text-xs font-bold text-gray-900">
//                                 {material.materialName}
//                               </td>
//                               <td className="py-2.5 px-3">
//                                 <span className="inline-block px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[10px] font-bold">
//                                   {material.category}
//                                 </span>
//                               </td>
//                               <td className="py-2.5 px-3 text-center text-xs text-gray-600 font-medium">
//                                 {material.unit}
//                               </td>
//                               <td className="py-2.5 px-3 text-center">
//                                 <input
//                                   type="number"
//                                   min="1"
//                                   value={material.quantity}
//                                   onChange={(e) => {
//                                     const val =
//                                       e.target.value === ""
//                                         ? ""
//                                         : Number(e.target.value);
//                                     if (val !== "") {
//                                       setDrawerMaterials((prev) =>
//                                         prev.map((item) =>
//                                           item.id === material.id
//                                             ? { ...item, quantity: Number(val) }
//                                             : item,
//                                         ),
//                                       );
//                                     }
//                                   }}
//                                   className="w-16 border border-gray-250 rounded-lg px-1.5 py-0.5 text-center text-xs outline-none focus:border-[#1d6fa4]"
//                                 />
//                               </td>
//                               <td className="py-2.5 px-3 text-center">
//                                 <button
//                                   type="button"
//                                   onClick={() =>
//                                     handleRemoveMaterialFromConfig(material.id)
//                                   }
//                                   className="p-1.5 text-gray-400 hover:text-red-650 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer border-none bg-transparent"
//                                   title="Remove item"
//                                 >
//                                   <Trash2 size={14} />
//                                 </button>
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* STICKY LIVE PREVIEW CARD (Right Column) */}
//               <div className="lg:col-span-1">
//                 <div className="sticky top-0 bg-white border border-gray-250 rounded-2xl p-5 shadow-xs space-y-4">
//                   <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2 mb-3">
//                     <span className="text-[#1d6fa4]">
//                       <FileSpreadsheet size={15} />
//                     </span>
//                     <h3 className="text-xs uppercase tracking-wider font-bold text-gray-900">
//                       Configuration Preview
//                     </h3>
//                   </div>

//                   {/* Summary Card Design */}
//                   <div className="bg-gradient-to-br from-[#1d6fa4]/5 to-[#1d6fa4]/0 border border-[#1d6fa4]/20 rounded-2xl p-4.5 space-y-4">
//                     <div>
//                       <span className="text-[9px] font-bold text-[#1d6fa4]/90 tracking-widest uppercase block leading-none">
//                         {drawerType} SYSTEM
//                       </span>
//                       <h4 className="text-sm font-bold text-gray-950 mt-1 block leading-tight">
//                         {drawerName || "Unnamed System"}{" "}
//                         {drawerCapacity &&
//                           `${drawerCapacity}${drawerCapacityUnit}`}
//                       </h4>
//                     </div>

//                     {/* Material List Items breakdown */}
//                     <div className="border-t border-[#1d6fa4]/10 pt-3.5 space-y-2">
//                       {drawerMaterials.length === 0 ? (
//                         <p className="text-[11px] text-gray-400 italic">
//                           No materials added yet...
//                         </p>
//                       ) : (
//                         <ul className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
//                           {drawerMaterials.map((m) => (
//                             <li
//                               key={m.id}
//                               className="text-xs font-semibold text-gray-805 flex items-start justify-between gap-1 leading-normal"
//                             >
//                               <span className="text-gray-500 w-12 text-right shrink-0">
//                                 {m.quantity} ×
//                               </span>
//                               <span className="flex-1 text-gray-950 truncate">
//                                 {m.materialName}
//                               </span>
//                               <span className="text-[10px] text-gray-400 uppercase font-bold shrink-0">
//                                 ({m.unit})
//                               </span>
//                             </li>
//                           ))}
//                         </ul>
//                       )}
//                     </div>

//                     {/* Preview Summary Totals */}
//                     <div className="border-t border-[#1d6fa4]/15 pt-3.5 flex items-center justify-between font-bold text-xs text-gray-950">
//                       <span>Total Materials:</span>
//                       <span className="text-sm text-[#1d6fa4] font-bold">
//                         {totalPreviewMaterialsCount} items
//                       </span>
//                     </div>
//                   </div>

//                   <div className="p-3.5 bg-slate-50 border border-gray-200 rounded-xl text-[11px] text-gray-500 leading-normal flex items-start gap-2">
//                     <Info
//                       size={14}
//                       className="text-[#1d6fa4] shrink-0 mt-0.5"
//                     />
//                     <p>
//                       Pre-populating the Bill of Materials helps project
//                       estimators load default configurations with one click,
//                       cutting down errors.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </form>

//             {/* Drawer Footer Actions */}
//             <div className="p-5 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50/50 shrink-0">
//               <button
//                 type="button"
//                 onClick={() => setIsDrawerOpen(false)}
//                 className="px-4.5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors bg-white active:scale-95"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={handleSaveConfiguration}
//                 className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition-all border-none shadow-md shadow-[#1d6fa4]/10 active:scale-95"
//               >
//                 {drawerMode === "create"
//                   ? "Create Configuration"
//                   : "Save Changes"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ADD MATERIAL MODAL (OVERLAY) */}
//       {isAddMaterialOpen && (
//         <div className="fixed inset-0 z-100 flex items-center justify-center">
//           {/* Backdrop */}
//           <div
//             className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out_forwards]"
//             onClick={() => setIsAddMaterialOpen(false)}
//           />

//           {/* Modal content container */}
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10 mx-4 border border-gray-205 animate-[zoomIn_0.2s_ease-out_forwards]">
//             {/* Modal Header */}
//             <div className="flex items-center justify-between border-b border-gray-150 pb-3 mb-4">
//               <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
//                 <Boxes size={16} className="text-[#1d6fa4]" />
//                 Add Material
//               </h3>
//               <button
//                 onClick={() => setIsAddMaterialOpen(false)}
//                 className="text-gray-400 hover:text-gray-600 transition-colors border-none bg-transparent cursor-pointer flex"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             {/* Modal Form */}
//             <div className="space-y-4">
//               {/* Material Dropdown selection */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-xs font-bold text-gray-700">
//                   Select Material
//                 </label>
//                 <select
//                   value={selectedMaterialIndex}
//                   onChange={(e) =>
//                     setSelectedMaterialIndex(Number(e.target.value))
//                   }
//                   className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none bg-white font-semibold cursor-pointer"
//                 >
//                   {MASTER_MATERIALS.map((mat, index) => (
//                     <option key={index} value={index}>
//                       {mat.name} ({mat.category})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Quantity Input */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-xs font-bold text-gray-700">
//                   Quantity
//                 </label>
//                 <input
//                   type="number"
//                   min="1"
//                   placeholder="e.g. 5"
//                   value={materialQty}
//                   onChange={(e) =>
//                     setMaterialQty(
//                       e.target.value === "" ? "" : Number(e.target.value),
//                     )
//                   }
//                   className="border border-gray-250 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#1d6fa4] transition-all"
//                 />
//               </div>

//               {/* Read-only Unit field */}
//               <div className="flex flex-col gap-1.5">
//                 <label className="text-xs font-bold text-gray-400">
//                   Unit (Auto-matched)
//                 </label>
//                 <input
//                   type="text"
//                   readOnly
//                   value={MASTER_MATERIALS[selectedMaterialIndex].unit}
//                   className="border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-500 select-none outline-none font-semibold"
//                 />
//               </div>
//             </div>

//             {/* Modal Actions */}
//             <div className="flex items-center justify-end gap-2.5 mt-6 border-t border-gray-100 pt-4">
//               <button
//                 type="button"
//                 onClick={() => setIsAddMaterialOpen(false)}
//                 className="px-3.5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-650 text-xs font-semibold rounded-xl cursor-pointer transition-colors bg-white"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={handleAddMaterialToConfig}
//                 className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-4.5 py-2 rounded-xl cursor-pointer transition-colors border-none"
//               >
//                 Add Material
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* DETAIL VIEW MODAL (OVERLAY) */}
//       {selectedConfigForView && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           {/* Backdrop */}
//           <div
//             className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-[fadeIn_0.2s_ease-out_forwards]"
//             onClick={() => setSelectedConfigForView(null)}
//           />

//           {/* Modal Container */}
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 z-10 mx-4 border border-gray-200 animate-[zoomIn_0.2s_ease-out_forwards] flex flex-col max-h-[90vh]">
//             {/* Modal Header */}
//             <div className="flex items-start justify-between border-b border-gray-150 pb-4 mb-4 shrink-0">
//               <div>
//                 <div className="flex items-center gap-2">
//                   <h3 className="text-base font-bold text-gray-900 leading-none">
//                     {selectedConfigForView.name} Details
//                   </h3>
//                   <span
//                     className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border leading-none ${
//                       selectedConfigForView.status === "Active"
//                         ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//                         : "bg-red-50 text-red-700 border-red-200"
//                     }`}
//                   >
//                     {selectedConfigForView.status}
//                   </span>
//                 </div>
//                 <p className="text-xs text-gray-500 mt-1">
//                   Reference template code:{" "}
//                   <span className="font-mono text-gray-700 font-bold">
//                     {selectedConfigForView.id}
//                   </span>
//                 </p>
//               </div>
//               <button
//                 onClick={() => setSelectedConfigForView(null)}
//                 className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-105 rounded-lg transition-all cursor-pointer border-none bg-transparent"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             {/* Modal Body - Scrollable info grid */}
//             <div className="flex-1 overflow-y-auto space-y-5 pr-1">
//               {/* Configuration Attributes Grid */}
//               <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4.5 bg-slate-50 rounded-xl border border-gray-150">
//                 <div>
//                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
//                     Capacity
//                   </span>
//                   <p className="text-xs font-bold text-gray-950 mt-0.5">
//                     {selectedConfigForView.capacity}{" "}
//                     {selectedConfigForView.unit}
//                   </p>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
//                     System Type
//                   </span>
//                   <p className="text-xs font-bold text-gray-950 mt-0.5">
//                     {selectedConfigForView.type}
//                   </p>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
//                     Created By
//                   </span>
//                   <p className="text-xs font-bold text-gray-950 mt-0.5 flex items-center gap-1">
//                     <User size={12} className="text-gray-400" />
//                     {selectedConfigForView.createdBy}
//                   </p>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
//                     Created Date
//                   </span>
//                   <p className="text-xs font-bold text-gray-950 mt-0.5 flex items-center gap-1">
//                     <Calendar size={12} className="text-gray-400" />
//                     {selectedConfigForView.createdDate}
//                   </p>
//                 </div>
//               </div>

//               {/* Description */}
//               {selectedConfigForView.description && (
//                 <div className="space-y-1">
//                   <span className="text-[10px] font-bold text-gray-450 uppercase tracking-wide">
//                     Description
//                   </span>
//                   <p className="text-xs text-gray-650 leading-relaxed font-semibold">
//                     {selectedConfigForView.description}
//                   </p>
//                 </div>
//               )}

//               {/* MATERIAL LIST TABLE INSIDE MODAL */}
//               <div className="space-y-2">
//                 <div className="flex items-center justify-between">
//                   <span className="text-[10px] font-bold text-gray-455 uppercase tracking-wide">
//                     Bill of Materials list (
//                     {selectedConfigForView.materials.length} items)
//                   </span>
//                 </div>

//                 <div className="overflow-hidden border border-gray-150 rounded-xl">
//                   <table className="w-full text-left border-collapse">
//                     <thead className="bg-gray-50 text-gray-500 border-b border-gray-150">
//                       <tr>
//                         <th className="py-2 px-3.5 text-[9px] uppercase font-bold tracking-wider w-1/2">
//                           Material
//                         </th>
//                         <th className="py-2 px-3.5 text-[9px] uppercase font-bold tracking-wider w-1/4">
//                           Category
//                         </th>
//                         <th className="py-2 px-3.5 text-[9px] uppercase font-bold tracking-wider w-1/8 text-center">
//                           Quantity
//                         </th>
//                         <th className="py-2 px-3.5 text-[9px] uppercase font-bold tracking-wider w-1/8 text-center">
//                           Unit
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-100 bg-white">
//                       {selectedConfigForView.materials.map((m) => (
//                         <tr
//                           key={m.id}
//                           className="hover:bg-gray-50/30 transition-colors"
//                         >
//                           <td className="py-2.5 px-3.5 text-xs font-bold text-gray-900">
//                             {m.materialName}
//                           </td>
//                           <td className="py-2.5 px-3.5">
//                             <span className="inline-block px-1.5 py-0.5 rounded-md bg-gray-105 text-gray-600 text-[10px] font-bold border border-gray-150/30">
//                               {m.category}
//                             </span>
//                           </td>
//                           <td className="py-2.5 px-3.5 text-center text-xs font-bold text-gray-955">
//                             {m.quantity}
//                           </td>
//                           <td className="py-2.5 px-3.5 text-center text-xs text-gray-500 font-medium">
//                             {m.unit}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>

//             {/* FUTURE ACTIONS FOOTER */}
//             <div className="mt-6 border-t border-gray-150 pt-4 shrink-0 space-y-3.5">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-1.5">
//                   <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-250 text-[10px] font-bold uppercase tracking-wide">
//                     Coming Soon
//                   </span>
//                   <span className="text-[10px] text-gray-400 font-bold">
//                     Integrated BOM planning & quotation workflow
//                   </span>
//                 </div>
//               </div>

//               {/* Disabled Action Buttons */}
//               <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
//                 <button
//                   disabled
//                   className="px-3 py-2 bg-gray-55 text-gray-400 border border-gray-200 rounded-xl text-xs font-bold cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
//                 >
//                   <FileText size={13} />
//                   Generate BOM
//                 </button>
//                 <button
//                   disabled
//                   className="px-3 py-2 bg-gray-55 text-gray-400 border border-gray-200 rounded-xl text-xs font-bold cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
//                 >
//                   <Copy size={13} />
//                   Clone Config
//                 </button>
//                 <button
//                   disabled
//                   className="px-3 py-2 bg-gray-55 text-gray-400 border border-gray-200 rounded-xl text-xs font-bold cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
//                 >
//                   <LinkIcon size={13} />
//                   Assign Project
//                 </button>
//                 <button
//                   disabled
//                   className="px-3 py-2 bg-gray-55 text-gray-400 border border-gray-200 rounded-xl text-xs font-bold cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
//                 >
//                   <DownloadCloud size={13} />
//                   Export PDF
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

export default function MaterialsPage() {
  return <div>Materials Page (Deactivated)</div>;
}
