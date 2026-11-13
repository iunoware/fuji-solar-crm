// src\app\(client)\(crm)\quotations\new\page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { formatQuotationDate } from "@/lib/quotation-utils";

import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  Suspense,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  User,
  Zap,
  Droplet,
  Sun,
  Lightbulb,
  FileText,
  DollarSign,
  Plus,
  ShieldCheck,
  Send,
  RefreshCw,
  Search,
  Layers,
  Clock,
  BatteryCharging,
  RotateCcw,
  Trash2,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import QuotationComponentsEditor, {
  QuotationComponentItem,
} from "@/components/quotations/editor/QuotationComponentsEditor";
import QuotationTimelineEditor, {
  QuotationTimelineItem,
} from "@/components/quotations/editor/QuotationTimelineEditor";
import {
  formatRupees,
  CommercialCalculationService,
} from "@/lib/commercial-engine";
import { STANDARD_QUOTATION_DEFAULTS } from "@/lib/quotation-defaults";
import { formatEbBillAfterSolar } from "@/lib/docx-engine/mapper";

const DEFAULT_DOCUMENTS_NEEDED = [
  "Aadhaar Card",
  "PAN Card",
  "Bank crossed cheque leaf (or) passbook",
  "Passport-size photo",
];

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  pipelineStage: string;
  channelPartner: string;
  ebNumber?: string;
  customerType?: string;
  companyName?: string;
  gstNumber?: string;
  contactPersonName?: string;
  // contactPersonDesignation?: string;
}

interface Template {
  id: string;
  name: string;
  category: string;
  variant?: string;
  productModel?: string;
  version: string;
  status: string;
}

function CreateQuotationWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editAndApproveId = searchParams.get("editAndApprove");
  const isEditAndApprove = Boolean(editAndApproveId);
  const revisionOfId =
    editAndApproveId ||
    searchParams.get("revisionOf") ||
    searchParams.get("edit");
  const [sourceRevisionInfo, setSourceRevisionInfo] = useState<any>(null);
  const [sourceQuotation, setSourceQuotation] = useState<any>(null);
  const [isLoadingQuotation, setIsLoadingQuotation] = useState<boolean>(
    Boolean(revisionOfId),
  );
  const [quotationLoadError, setQuotationLoadError] = useState<string | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);
  const appliedQuotationIdRef = useRef<string | null>(null);
  //   const pathname = usePathname();

  //   const [navigating, setNavigating] = useState<{
  //     id: string;
  //     action: "view" | "edit";
  //   } | null>(null);

  //   // reset if we come back to this page
  // useEffect(() => setNavigating(null), [pathname]);

  // const goTo = (item: Quotation, action: "view" | "edit", url: string) => {
  //   if (navigating) return; // ignore double clicks and other buttons
  //   setNavigating({ id: item.id, action });
  //   router.push(url);
  // };

  // const handleRowClick = (item: Quotation) => {
  //   if (navigating) return;
  //   onSelect(item);
  //   goTo(item, "view", `/quotations/${item.id}`);
  // };

  // const editAndApprove = (item: Quotation) =>
  //   goTo(item, "edit", `/quotations/new?editAndApprove=${item.id}`);

  // User session state
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    email: string;
    role:
      | "SUPER_ADMIN"
      | "MANAGER"
      | "CITY_ADMIN"
      | "SITE_ENGINEER"
      | "SITE_ASSESSOR";
    cityId: string | null;
  } | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState<boolean>(true);

  const canGenerateDirectly =
    currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "MANAGER";

  // Stepper Active Step: 1 = Customer, 2 = Quotation Type, 3 = Product Details, 4 = Commercial Details, 5 = Review & Generate
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const wizardTopRef = useRef<HTMLDivElement>(null);

  const scrollToWizardTop = useCallback(() => {
    if (typeof window !== "undefined") {
      if (wizardTopRef.current) {
        wizardTopRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        const scrollParent = wizardTopRef.current.closest("main");
        if (scrollParent) {
          scrollParent.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showDiscardModal) {
          setShowDiscardModal(false);
        } else if (selectedCustomerId || currentStep > 1) {
          setShowDiscardModal(true);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDiscardModal, selectedCustomerId, currentStep]);

  // Master Customers list & search
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);

  // Quick Register Customer modal inputs
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustCity, setNewCustCity] = useState("Chennai");
  const [newCustAddress, setNewCustAddress] = useState("");

  // Master Templates list
  const [templates, setTemplates] = useState<Template[]>([]);

  // ── STEP 1: Customer & Snapshot States
  const [submittedTo, setSubmittedTo] = useState("");
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Chennai");

  // Commercial Customer & Project States
  const [customerType, setCustomerType] = useState<
    "Residential" | "Commercial"
  >("Residential");
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  // const [contactPersonDesignation, setContactPersonDesignation] = useState("");
  const [sanctionedLoad, setSanctionedLoad] = useState<number | "">(50);
  const [sanctionedLoadUnit, setSanctionedLoadUnit] = useState<"kW" | "kVA">(
    "kW",
  );
  const [exportConfiguration, setExportConfiguration] = useState<
    "Z.E.D" | "NET FEED METERING"
  >("Z.E.D");
  const [zeroExportDevice, setZeroExportDevice] = useState<
    "Included" | "Not Included"
  >("Included");

  const [plantLife, setPlantLife] = useState<number | "">(20);
  const [monthlySavingsAfterSolar, setMonthlySavingsAfterSolar] = useState<
    number | ""
  >(55000);

  // EB Sanction Upgrade & Bill Frequency States
  const [ebSanctionUpgradeRequired, setEbSanctionUpgradeRequired] =
    useState<boolean>(false);
  const [currentEbSanctionedLoad, setCurrentEbSanctionedLoad] = useState<
    number | ""
  >(2);
  const [requiredEbSanctionedLoad, setRequiredEbSanctionedLoad] = useState<
    number | ""
  >(6);
  const [sanctionLoadUpgradeFee, setSanctionLoadUpgradeFee] = useState<
    number | ""
  >(15000);
  const [ebBillFrequency, setEbBillFrequency] = useState<
    "Monthly" | "Bi-Monthly"
  >("Monthly");

  const handleCustomerTypeChange = (newType: "Residential" | "Commercial") => {
    setCustomerType(newType);
    if (newType === "Commercial") {
      if (category !== "Solar System") {
        setCategory("Solar System");
      }
      if (variant === "Off Grid") {
        setVariant("On Grid");
      }
      if (projectType === "Residential Rooftop" || !projectType) {
        setProjectType("Commercial Rooftop");
      }
    } else {
      if (projectType === "Commercial Rooftop") {
        setProjectType("Residential Rooftop");
      }
    }
  };

  // ── STEP 2: Quotation Type States
  const [category, setCategory] = useState<
    | "Solar System"
    | "Solar Water Heater"
    | "Solar Water Pump"
    | "Solar Street Light"
  >("Solar System");
  const [variant, setVariant] = useState<"On Grid" | "Off Grid" | "Hybrid">(
    "On Grid",
  );
  const [productModel, setProductModel] = useState<string>("");

  // Matched Read-Only Template
  const [matchedTemplate, setMatchedTemplate] = useState<Template | null>(null);

  // ── STEP 3: Product Details States (Strongly-Typed Product Specs) ──────────
  // Solar System Specs
  const [systemCapacity, setSystemCapacity] = useState(
    STANDARD_QUOTATION_DEFAULTS.systemCapacity,
  );
  const [subsidyScheme, setSubsidyScheme] = useState(
    "PM Surya Ghar Muft Bijli Yojana",
  );

  const [ebNumber, setEbNumber] = useState("");
  const [tariff, setTariff] = useState("Domestic");
  const [plantCapacity, setPlantCapacity] = useState(
    STANDARD_QUOTATION_DEFAULTS.plantCapacity,
  );
  const [moduleTechnology, setModuleTechnology] = useState(
    STANDARD_QUOTATION_DEFAULTS.moduleTechnology,
  );
  const [mountingStructureTechnology, setMountingStructureTechnology] =
    useState(STANDARD_QUOTATION_DEFAULTS.mountingStructureTechnology);
  const [projectType, setProjectType] = useState(
    STANDARD_QUOTATION_DEFAULTS.projectType,
  );
  const [requiredSpace, setRequiredSpace] = useState(
    STANDARD_QUOTATION_DEFAULTS.requiredSpace,
  );
  const [isSpaceUserOverridden, setIsSpaceUserOverridden] =
    useState<boolean>(false);
  const [schemeType, setSchemeType] = useState(
    STANDARD_QUOTATION_DEFAULTS.schemeType,
  );
  const [reference, setReference] = useState("Direct Inquiry");
  const [forecastedSolarGeneration, setForecastedSolarGeneration] = useState<
    number | ""
  >(STANDARD_QUOTATION_DEFAULTS.forecastedSolarGeneration);
  const [dailyGenerationPerKw, setDailyGenerationPerKw] = useState<number | "">(
    STANDARD_QUOTATION_DEFAULTS.dailyGenerationPerKw ?? 5,
  );
  const [energyRatePerAnnum, setEnergyRatePerAnnum] = useState<number | "">(
    STANDARD_QUOTATION_DEFAULTS.energyRatePerAnnum,
  );
  const [forecastedPaybackMonths, setForecastedPaybackMonths] = useState<
    number | ""
  >(STANDARD_QUOTATION_DEFAULTS.forecastedPaybackMonths);
  const [ebBillBeforeSolar, setEbBillBeforeSolar] = useState<number | "">(
    STANDARD_QUOTATION_DEFAULTS.ebBillBeforeSolar,
  );
  const [ebBillAfterSolar, setEbBillAfterSolar] = useState<string | number>(
    STANDARD_QUOTATION_DEFAULTS.ebBillAfterSolar,
  );
  const [acCableScope, setAcCableScope] = useState<boolean>(false);
  const [govtApprovalScope, setGovtApprovalScope] = useState<boolean>(false);
  const [civilWorkScope, setCivilWorkScope] = useState<boolean>(false);
  const [wifiScope, setWifiScope] = useState<boolean>(false);
  const [unloadingScope, setUnloadingScope] = useState<boolean>(false);

  const [ebSanctionLeft, setEbSanctionLeft] = useState<string>(
    "EB sanction load 5kw",
  );
  const [ebSanctionRight, setEbSanctionRight] = useState<string>("NO");
  const [bankLoan, setBankLoan] = useState<boolean>(false);

  const [governmentApproval, setGovernmentApproval] = useState(
    "DISCOM Net-Metering Approval",
  );
  const [civilWork, setCivilWork] = useState(
    "Concrete footings and structure grouting included",
  );
  const [includingCivilWork, setIncludingCivilWork] = useState("Yes");
  const [moduleProductWarranty, setModuleProductWarranty] = useState(
    STANDARD_QUOTATION_DEFAULTS.moduleProductWarranty,
  );
  const [modulePerformanceWarranty, setModulePerformanceWarranty] = useState(
    STANDARD_QUOTATION_DEFAULTS.modulePerformanceWarranty,
  );
  const [inverterWarranty, setInverterWarranty] = useState(
    STANDARD_QUOTATION_DEFAULTS.inverterWarranty,
  );
  const [preparedBy, setPreparedBy] = useState("");

  // Battery Fields (Populated ONLY for Hybrid and Off Grid)
  const [batteryMake, setBatteryMake] = useState(
    "Exide / Luminous Solar Battery",
  );
  const [batteryDescription, setBatteryDescription] = useState(
    "48V 150Ah Tubular / Lithium LFP Storage Pack",
  );
  const [batteryQuantity, setBatteryQuantity] = useState(1);

  // Water Pump Specs
  const [pumpCapacity, setPumpCapacity] = useState("5 HP");
  const [pumpHead, setPumpHead] = useState("550 ft");
  const [pumpType, setPumpType] = useState("3 PH Solar Water Pumping");
  const [phaseConnection, setPhaseConnection] = useState("3 Phase");
  const [headInMeters, setHeadInMeters] = useState(80);
  const [dischargeLpd, setDischargeLpd] = useState(45000);
  const [motorRatingHp, setMotorRatingHp] = useState(5);
  const [panelWattage, setPanelWattage] = useState(615);
  const [panelQuantity, setPanelQuantity] = useState(9);
  const [pumpQuantity, setPumpQuantity] = useState(1);
  const [pvModuleCapacity, setPvModuleCapacity] = useState("5535 Wp");
  const [controllerType, setControllerType] = useState(
    "SYNCHRONIZE PCU (FUJI) with EB Option",
  );
  const [annexureText, setAnnexureText] = useState(
    "DC Cables, Separate Earth, Electrical Etc.",
  );
  const [unitConsists, setUnitConsists] = useState(
    "Solar Pump, Controller, PV Modules, Mounting Structure",
  );
  const [giStructureHeight, setGiStructureHeight] = useState("3–5 ft");
  const [giStructureSets, setGiStructureSets] = useState(4);
  const [civilPlumbingChoice, setCivilPlumbingChoice] = useState("Including");
  const [civilScope, setCivilScope] = useState("Including");
  const [plumbingScope, setPlumbingScope] = useState("Including");
  const [timeRequired, setTimeRequired] = useState(
    "3–5 Days from the date of Receipt of advance with confirmed Order",
  );
  const [spaceRequired, setSpaceRequired] = useState("300 sq. ft.");

  // Water Heater Specs
  const [capacityLpd, setCapacityLpd] = useState(500);
  const [collectorType, setCollectorType] = useState(
    "Evacuated Tube Collector (ETC)",
  );
  const [innerTankMaterial, setInnerTankMaterial] = useState("GLASS LINE");
  const [outerTankMaterial, setOuterTankMaterial] = useState(
    "Pure 316L & 304L Grade Stainless Steel",
  );
  const [insulation, setInsulation] = useState("PUF 40-50mm.");
  const [standFrame, setStandFrame] = useState(
    "Fabricated powder coated section with Mild steel",
  );
  const [backupHeater, setBackupHeater] = useState(
    "5 KW With thermostat control 230V AC Per 500 LPD",
  );
  const [heatingCoil, setHeatingCoil] = useState("Copper Heating Element");
  const [heatingCoilKw, setHeatingCoilKw] = useState(5);
  const [deliveryTerms, setDeliveryTerms] = useState(
    "Delivery within 5 business days",
  );

  // Extended Technical Water Heater Specs
  const [waterHeaterType, setWaterHeaterType] = useState(
    "Cylindrical – horizontally assembled.",
  );
  const [outerFinishColor, setOuterFinishColor] = useState("Powder coated");
  const [tankTesting, setTankTesting] = useState(
    "Factory pressure tested for normal systems is at 1 Kg/Cm²",
  );
  const [workingPressure, setWorkingPressure] = useState(
    "Less than 0.3 kg / Cm²",
  );
  const [numberOfTubes, setNumberOfTubes] = useState("38 Nos.");
  const [tubeDimensions, setTubeDimensions] = useState("58 X 1800 mm");
  const [tubeLength, setTubeLength] = useState("1800 ± 5 mm. / 2100 mm");
  const [selectiveCoating, setSelectiveCoating] = useState(
    "Graded AL-N with Copper under coating.",
  );
  const [glassTubeConstruction, setGlassTubeConstruction] = useState(
    "Two Concentric Borosilicate Glass Tubes.",
  );
  const [solarAbsorbance, setSolarAbsorbance] = useState(">0.93.");
  const [solarEmittance, setSolarEmittance] = useState("<0.06.");
  const [vacuumPressure, setVacuumPressure] = useState("5 X 10-3 Pa.");
  const [ratedPressure, setRatedPressure] = useState("0.1 Mpa. (1.kg / Cm²)");
  const [stagnationTemperature, setStagnationTemperature] =
    useState("< 300 Deg.C.");
  const [tankDiameter, setTankDiameter] = useState("480 mm. / 520 mm");
  const [spaceOccupied, setSpaceOccupied] = useState("6 ft × 4 ft");
  const [enableBackupHeater, setEnableBackupHeater] = useState<boolean>(true);

  // Solar Water Heater Specific Charges & Scope
  const [transportationCharge, setTransportationCharge] = useState<string>("");
  const [installationCharge, setInstallationCharge] = useState<string>("");
  const [packingAndForwardingCharge, setPackingAndForwardingCharge] =
    useState<string>("");
  const [
    liftingAndSiteHandlingLaborCharges,
    setLiftingAndSiteHandlingLaborCharges,
  ] = useState<string>("");
  const [necessaryPlumingWorks, setNecessaryPlumingWorks] =
    useState<string>("");
  const [waterHeaterWarranty, setWaterHeaterWarranty] = useState<string>("");

  // Street Light Specs
  const [unitPrice, setUnitPrice] = useState(22000);
  const [quantity, setQuantity] = useState(1);
  const [nos, setNos] = useState("01");
  const [lumens, setLumens] = useState(4500);
  const [wattage, setWattage] = useState(30);
  const [pvPanelWattage, setPvPanelWattage] = useState(75);
  const [pvPanelType, setPvPanelType] = useState("Mono");
  const [poleHeight, setPoleHeight] = useState("6 Meters Octagonal GI Pole");
  const [autonomyDays, setAutonomyDays] = useState(3);
  const [luminaireType, setLuminaireType] = useState(
    "All-in-One Integrated Solar Street Light",
  );
  const [batterySpecs, setBatterySpecs] = useState("LiFePO4 - 3.2V / 50Ah");
  const [batteryLife, setBatteryLife] = useState("8 - 12 Years");
  const [ledLife, setLedLife] = useState("50,000 Hours");
  const [transportAndInstallation, setTransportAndInstallation] = useState(
    "Transport and pole installation included",
  );

  // General Terms & Warranties
  // const [paymentTerms, setPaymentTerms] = useState(
  //   STANDARD_QUOTATION_DEFAULTS.paymentTerms,
  // );
  const [warranty, setWarranty] = useState("5 Years System Warranty");

  // ── STEP 4: Commercial Details States
  const [finalQuotedAmount, setFinalQuotedAmount] = useState<number>(
    STANDARD_QUOTATION_DEFAULTS.finalQuotedAmount,
  );
  const [ratePerKw, setRatePerKw] = useState<number>(
    STANDARD_QUOTATION_DEFAULTS.ratePerKw,
  );
  const [subtotal, setSubtotal] = useState<number>(
    STANDARD_QUOTATION_DEFAULTS.subtotal,
  );
  const [discount, setDiscount] = useState(0);
  const [gst, setGst] = useState<number>(STANDARD_QUOTATION_DEFAULTS.gst);
  const [additionalCharges, setAdditionalCharges] = useState(0);
  const [applySubsidy, setApplySubsidy] = useState<boolean>(
    STANDARD_QUOTATION_DEFAULTS.applySubsidy,
  );
  const [subsidyAmount, setSubsidyAmount] = useState<number>(
    STANDARD_QUOTATION_DEFAULTS.subsidyAmount,
  );
  const [plantCost, setPlantCost] = useState(
    STANDARD_QUOTATION_DEFAULTS.subtotal,
  );
  const [solarCameraCost, setSolarCameraCost] = useState(0);
  const [offerValidity, setOfferValidity] = useState(
    STANDARD_QUOTATION_DEFAULTS.offerValidity,
  );
  const [notes, setNotes] = useState(
    "Includes net-metering application submission and liaison.",
  );

  // List of Documents Needed State
  const [documentsNeeded, setDocumentsNeeded] = useState<string[]>(
    DEFAULT_DOCUMENTS_NEEDED,
  );

  const handleDocumentNameChange = (index: number, val: string) => {
    const updated = [...documentsNeeded];
    updated[index] = val;
    setDocumentsNeeded(updated);
  };

  const handleAddDocument = () => {
    setDocumentsNeeded([...documentsNeeded, ""]);
  };

  const handleRemoveDocument = (index: number) => {
    const updated = documentsNeeded.filter((_, i) => i !== index);
    setDocumentsNeeded(updated);
  };

  // ── Real-Time Commercial Calculations Engine (Phase 4 & Refactoring) ──────
  const activeCommercial = useMemo(() => {
    const kw = parseFloat(systemCapacity) || 5;
    const effectiveUnitPrice =
      category === "Solar Street Light" && quantity > 0
        ? finalQuotedAmount / quantity
        : unitPrice;

    return CommercialCalculationService.calculate({
      category: category,
      variant: variant,
      systemSizeKw: kw,
      finalQuotedAmount: finalQuotedAmount,
      ratePerKw: ratePerKw,
      plantCost: plantCost || subtotal,
      solarCameraCost: solarCameraCost,
      unitPrice: effectiveUnitPrice,
      quantity: quantity || 1,
      discount: 0,
      gstPercent: gst,
      additionalCharges: 0,
      applySubsidy: applySubsidy,
      subsidyScheme: subsidyScheme,
      subsidyAmount: subsidyAmount,
    });
  }, [
    category,
    variant,
    systemCapacity,
    finalQuotedAmount,
    ratePerKw,
    plantCost,
    solarCameraCost,
    unitPrice,
    quantity,
    subtotal,
    gst,
    applySubsidy,
    subsidyScheme,
    subsidyAmount,
  ]);

  // ── Real-Time ROI & Savings Projections Calculation Engine ──────────────────
  const activeRoi = useMemo(() => {
    const kw = parseFloat(String(systemCapacity).replace(/[^0-9.]/g, "")) || 0;
    const dailyGen =
      dailyGenerationPerKw !== "" &&
      dailyGenerationPerKw !== null &&
      dailyGenerationPerKw !== undefined &&
      !isNaN(Number(dailyGenerationPerKw)) &&
      Number(dailyGenerationPerKw) > 0
        ? Number(dailyGenerationPerKw)
        : 5;
    const rate =
      energyRatePerAnnum !== "" &&
      energyRatePerAnnum !== null &&
      energyRatePerAnnum !== undefined
        ? Number(energyRatePerAnnum)
        : 8.5;
    const amountBeforeGST = activeCommercial.subtotal;
    const finalQuotedAmount = activeCommercial.grandTotal;
    const subsidy = applySubsidy ? subsidyAmount : 0;

    return CommercialCalculationService.calculateRoi({
      systemSizeKw: kw,
      dailyGenerationPerKw: dailyGen,
      energyRate: rate,
      finalQuotedAmount: finalQuotedAmount,
      amountBeforeGST: amountBeforeGST,
      applySubsidy: applySubsidy,
      subsidyAmount: subsidy,
    });
  }, [
    systemCapacity,
    dailyGenerationPerKw,
    energyRatePerAnnum,
    activeCommercial.subtotal,
    activeCommercial.grandTotal,
    applySubsidy,
    subsidyAmount,
  ]);

  // Auto-calculate Required Space (1 kW = 50 sq.ft) unless manually overridden
  useEffect(() => {
    if (isSpaceUserOverridden) return;
    const kw = parseFloat(String(systemCapacity).replace(/[^0-9.]/g, "")) || 0;
    if (kw > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRequiredSpace(String(Math.round(kw * 50)));
    }
  }, [systemCapacity, isSpaceUserOverridden]);

  // ── STEP 3: Quotation Components & Timelines List State ────────────────────
  const [componentsList, setComponentsList] = useState<
    QuotationComponentItem[]
  >([]);
  const [timelinesList, setTimelinesList] = useState<QuotationTimelineItem[]>(
    [],
  );

  // Auto scroll to top of wizard container on step navigation
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToWizardTop();
    }, 10);
    return () => clearTimeout(timer);
  }, [currentStep, scrollToWizardTop]);

  // Fetch current user session & customers & templates
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoadingUser(true);
        const [userRes, leadsRes, templatesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/leads"),
          fetch("/api/quotations/templates"),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          const userObj = userData?.user || userData;
          if (userObj && userObj.role) {
            setCurrentUser(userObj);
            setPreparedBy(userObj.name || "");
          }
        }

        if (leadsRes.ok) {
          const data = await leadsRes.json();
          const raw = data.leads || data.items || data || [];
          const list = raw.map((c: any) => ({
            id: c.id,
            name: c.name,
            phone: c.phone || "",
            email: c.email || "",
            city: c.city?.name || c.city || "Chennai",
            address: c.address || "",
            pipelineStage: c.currentStage || "Lead",
            channelPartner: c.channelPartner?.name || "Direct",
            ebNumber: c.ebNumber || "",
            customerType: c.customerType || "RESIDENTIAL",
            companyName: c.companyName || "",
            gstNumber: c.gstNumber || "",
            contactPersonName: c.contactPersonName || "",
            // contactPersonDesignation: c.contactPersonDesignation || "",
          }));
          setCustomers(list);
        }

        if (templatesRes.ok) {
          const tplData = await templatesRes.json();
          setTemplates(tplData.templates || []);
        }
      } catch (err) {
        console.error("Failed to load wizard initial data:", err);
      } finally {
        setIsLoadingUser(false);
      }
    }
    loadData();
  }, []);

  // Customer Auto-Fill Snapshot Handler
  const handleSelectCustomer = (cust: any, isSilent: boolean = false) => {
    setSelectedCustomerId(cust.id);
    setSubmittedTo(cust.name);
    setAddress(cust.address || "");
    setContactNumber(cust.phone || "");
    setEmail(cust.email || "");
    setCity(cust.city || "Chennai");
    if (cust.ebNumber) setEbNumber(cust.ebNumber);
    if (cust.customerType) {
      const isComm =
        cust.customerType === "COMMERCIAL" ||
        cust.customerType === "Commercial";
      handleCustomerTypeChange(isComm ? "Commercial" : "Residential");
    }
    if (cust.companyName) setCompanyName(cust.companyName);
    if (cust.gstNumber) setGstNumber(cust.gstNumber);
    if (cust.contactPersonName) setContactPersonName(cust.contactPersonName);
    // if (cust.contactPersonDesignation)
    //   setContactPersonDesignation(cust.contactPersonDesignation);
    if (!isSilent) {
      toast.success(`Loaded customer snapshot for ${cust.name}`);
    }
  };

  // Load Source Quotation for Revision Mode
  // useEffect(() => {
  //   if (!revisionOfId) return;

  //   async function loadRevisionSource() {
  //     try {
  //       const res = await fetch(`/api/quotations/${revisionOfId}`);
  //       if (!res.ok) return;
  //       const q = await res.json();

  //       const currentVNum =
  //         parseInt(String(q.version || "1").replace(/\D/g, ""), 10) || 1;
  //       setSourceRevisionInfo({
  //         id: q.id,
  //         quotationNumber: q.quotationNumber,
  //         version: q.version,
  //         status: q.status,
  //         createdBy: q.createdBy,
  //         createdRole: q.createdRole,
  //         rejectedDate: q.rejectedDate,
  //         rejectionReason: q.rejectionReason,
  //         parentQuotationId: q.parentQuotationId,
  //         isEditAndApprove,
  //         nextVersion: `V${currentVNum + 1}`,
  //       });

  //       // 1. Step 1: Customer Snapshot & State - REUSE handleSelectCustomer
  //       const targetCustomerId = q.customerId || q.customer?.id || "";
  //       const matchedLead = customers.find(
  //         (c) =>
  //           (targetCustomerId && c.id === targetCustomerId) ||
  //           (q.mobileNumber && c.phone === q.mobileNumber) ||
  //           (q.customerName && c.name === q.customerName),
  //       );

  //       const custToSelect: Customer = matchedLead || {
  //         id: targetCustomerId || `cust-${q.id}`,
  //         name: q.customerName || q.submittedTo || "",
  //         phone: q.mobileNumber || q.contactNumber || "",
  //         email: q.email || "",
  //         city: q.city || "Chennai",
  //         address: q.address || "",
  //         pipelineStage: "Lead",
  //         channelPartner: q.channelPartner || "Direct",
  //       };

  //       handleSelectCustomer(custToSelect, true);

  //       // 2. Step 2: Category & Variant
  //       if (q.category) setCategory(q.category);
  //       if (q.variant && q.variant !== "-") setVariant(q.variant);

  //       // Commercial Fields Mode
  //       if (q.customerType) {
  //         const isComm =
  //           q.customerType === "COMMERCIAL" || q.customerType === "Commercial";
  //         handleCustomerTypeChange(isComm ? "Commercial" : "Residential");
  //       }
  //       if (q.companyName) setCompanyName(q.companyName);
  //       if (q.gstNumber) setGstNumber(q.gstNumber);
  //       if (q.contactPersonName) setContactPersonName(q.contactPersonName);
  //       // if (q.contactPersonDesignation)
  //       //   setContactPersonDesignation(q.contactPersonDesignation);
  //       if (q.sanctionedLoad) setSanctionedLoad(Number(q.sanctionedLoad));
  //       if (q.sanctionedLoadUnit)
  //         setSanctionedLoadUnit(q.sanctionedLoadUnit as any);
  //       if (q.exportConfiguration)
  //         setExportConfiguration(q.exportConfiguration as any);
  //       if (q.zeroExportDevice) setZeroExportDevice(q.zeroExportDevice as any);
  //       if (q.plantLife) setPlantLife(Number(q.plantLife));
  //       if (q.monthlySavings)
  //         setMonthlySavingsAfterSolar(Number(q.monthlySavings));
  //       if (q.ebBillBeforeSolar !== undefined && q.ebBillBeforeSolar !== null)
  //         setEbBillBeforeSolar(Number(q.ebBillBeforeSolar));
  //       if (q.ebBillAfterSolar !== undefined && q.ebBillAfterSolar !== null) {
  //         setEbBillAfterSolar(q.ebBillAfterSolar);
  //         if (!q.monthlySavings && !isNaN(Number(q.ebBillAfterSolar)))
  //           setMonthlySavingsAfterSolar(Number(q.ebBillAfterSolar));
  //       }
  //       if (q.dailyGenerationPerKw)
  //         setDailyGenerationPerKw(Number(q.dailyGenerationPerKw));
  //       else if (q.dailyGeneration)
  //         setDailyGenerationPerKw(Number(q.dailyGeneration));
  //       if (q.energyRate) setEnergyRatePerAnnum(Number(q.energyRate));
  //       if (q.ebSanctionUpgradeRequired !== undefined)
  //         setEbSanctionUpgradeRequired(Boolean(q.ebSanctionUpgradeRequired));
  //       if (q.currentEbSanctionedLoad)
  //         setCurrentEbSanctionedLoad(Number(q.currentEbSanctionedLoad));
  //       if (q.requiredEbSanctionedLoad)
  //         setRequiredEbSanctionedLoad(Number(q.requiredEbSanctionedLoad));
  //       if (q.sanctionLoadUpgradeFee)
  //         setSanctionLoadUpgradeFee(Number(q.sanctionLoadUpgradeFee));
  //       if (q.ebBillFrequency) setEbBillFrequency(q.ebBillFrequency as any);

  //       // 3. Step 3: Technical Specs
  //       if (q.systemSizeKw) {
  //         setSystemCapacity(`${q.systemSizeKw}`);
  //         setPlantCapacity(`${q.systemSizeKw}`);
  //       }
  //       if (q.subsidyScheme !== undefined)
  //         setSubsidyScheme(q.subsidyScheme ?? "");
  //       if (q.ebNumber !== undefined) setEbNumber(q.ebNumber ?? "");
  //       if (q.tariff !== undefined) setTariff(q.tariff ?? "");
  //       if (q.panelBrand !== undefined) setModuleTechnology(q.panelBrand ?? "");
  //       if (q.structureType !== undefined)
  //         setMountingStructureTechnology(q.structureType ?? "");
  //       if (q.projectType !== undefined) setProjectType(q.projectType ?? "");
  //       if (
  //         q.requiredSpace !== undefined &&
  //         q.requiredSpace !== null &&
  //         q.requiredSpace !== ""
  //       ) {
  //         setRequiredSpace(String(q.requiredSpace));
  //         setIsSpaceUserOverridden(true);
  //       }
  //       if (q.schemeType !== undefined) setSchemeType(q.schemeType ?? "");
  //       if (q.reference !== undefined) setReference(q.reference ?? "");

  //       if (q.acCableScope !== undefined)
  //         setAcCableScope(Boolean(q.acCableScope));
  //       else if (q.acCable !== undefined && typeof q.acCable === "boolean")
  //         setAcCableScope(Boolean(q.acCable));

  //       if (q.govtApprovalScope !== undefined)
  //         setGovtApprovalScope(Boolean(q.govtApprovalScope));
  //       else if (
  //         q.govtApproval !== undefined &&
  //         typeof q.govtApproval === "boolean"
  //       )
  //         setGovtApprovalScope(Boolean(q.govtApproval));

  //       if (q.civilWorkScope !== undefined)
  //         setCivilWorkScope(Boolean(q.civilWorkScope));
  //       else if (q.civilWork !== undefined && typeof q.civilWork === "boolean")
  //         setCivilWorkScope(Boolean(q.civilWork));

  //       if (q.wifiScope !== undefined) setWifiScope(Boolean(q.wifiScope));
  //       else if (q.wifi !== undefined && typeof q.wifi === "boolean")
  //         setWifiScope(Boolean(q.wifi));

  //       if (q.unloadingScope !== undefined)
  //         setUnloadingScope(Boolean(q.unloadingScope));
  //       else if (q.unloading !== undefined && typeof q.unloading === "boolean")
  //         setUnloadingScope(Boolean(q.unloading));

  //       if (q.ebSanctionNotes !== undefined || q.ebSanctionLeft !== undefined)
  //         setEbSanctionLeft(q.ebSanctionNotes ?? q.ebSanctionLeft ?? "EB sanction load 5kw");
  //       if (q.ebSanctionRight !== undefined)
  //         setEbSanctionRight(q.ebSanctionRight ?? "NO");
  //       if (q.bankLoan !== undefined) setBankLoan(Boolean(q.bankLoan));

  //       if (q.governmentApproval !== undefined)
  //         setGovernmentApproval(q.governmentApproval ?? "");
  //       if (q.civilWork !== undefined) setCivilWork(q.civilWork ?? "");
  //       if (q.includingCivilWork !== undefined)
  //         setIncludingCivilWork(q.includingCivilWork ?? "");
  //       if (q.nos) {
  //         setNos(q.nos);
  //         const parsed = parseInt(q.nos, 10);
  //         if (!isNaN(parsed) && parsed > 0) setQuantity(parsed);
  //       } else if (q.quantity) {
  //         setNos(String(q.quantity).padStart(2, "0"));
  //       }
  //       if (q.annualGeneration !== undefined)
  //         setForecastedSolarGeneration(q.annualGeneration ?? "");
  //       if (
  //         q.dailyGenerationPerKw !== undefined &&
  //         q.dailyGenerationPerKw !== null
  //       )
  //         setDailyGenerationPerKw(
  //           q.dailyGenerationPerKw ? Number(q.dailyGenerationPerKw) : 5,
  //         );
  //       else if (q.dailyGeneration !== undefined && q.dailyGeneration !== null)
  //         setDailyGenerationPerKw(
  //           q.dailyGeneration ? Number(q.dailyGeneration) : 5,
  //         );
  //       if (q.energyRatePerAnnum !== undefined)
  //         setEnergyRatePerAnnum(
  //           q.energyRatePerAnnum ? Number(q.energyRatePerAnnum) : "",
  //         );
  //       if (q.paybackPeriod !== undefined)
  //         setForecastedPaybackMonths(
  //           q.paybackPeriod ? Math.round(q.paybackPeriod * 12) : "",
  //         );
  //       if (q.moduleProductWarranty !== undefined)
  //         setModuleProductWarranty(q.moduleProductWarranty ?? "");
  //       if (q.modulePerformanceWarranty !== undefined)
  //         setModulePerformanceWarranty(q.modulePerformanceWarranty ?? "");
  //       if (q.inverterWarranty !== undefined)
  //         setInverterWarranty(q.inverterWarranty ?? "");

  //       // Battery Specs
  //       if (q.batteryMake) setBatteryMake(q.batteryMake);
  //       if (q.batteryDescription) setBatteryDescription(q.batteryDescription);
  //       if (q.batteryQuantity) setBatteryQuantity(q.batteryQuantity);

  //       // Water Pump Specs
  //       if (q.pumpCapacity) setPumpCapacity(q.pumpCapacity);
  //       if (q.pumpHead) setPumpHead(q.pumpHead);
  //       if (q.pumpType) setPumpType(q.pumpType);
  //       if (q.headInMeters) setHeadInMeters(Number(q.headInMeters));
  //       if (q.dischargeLpd) setDischargeLpd(Number(q.dischargeLpd));
  //       if (q.motorRatingHp) setMotorRatingHp(Number(q.motorRatingHp));
  //       if (q.pvModuleCapacity) setPvModuleCapacity(q.pvModuleCapacity);
  //       if (q.controllerType) setControllerType(q.controllerType);
  //       if (q.annexureText) setAnnexureText(q.annexureText);
  //       if (q.unitConsists) setUnitConsists(q.unitConsists);
  //       if (q.giStructureHeight) setGiStructureHeight(q.giStructureHeight);
  //       if (q.civilScope !== undefined && q.civilScope !== null) {
  //         setCivilScope(q.civilScope);
  //         setCivilPlumbingChoice(q.civilScope);
  //       }
  //       if (q.plumbingScope !== undefined && q.plumbingScope !== null) {
  //         setPlumbingScope(q.plumbingScope);
  //       }
  //       if (q.warranty) setWarranty(q.warranty);
  //       if (q.timeRequired) setTimeRequired(q.timeRequired);
  //       if (q.spaceRequired) setSpaceRequired(q.spaceRequired);
  //       if (q.plantCost) setPlantCost(q.plantCost);
  //       if (q.solarCameraCost) setSolarCameraCost(q.solarCameraCost);
  //       if (q.panelWattage) setPanelWattage(Number(q.panelWattage));
  //       if (q.panelQuantity) setPanelQuantity(Number(q.panelQuantity));
  //       if (q.pumpQuantity) setPumpQuantity(Number(q.pumpQuantity));
  //       if (q.phaseConnection) setPhaseConnection(q.phaseConnection);
  //       if (q.giStructureSets) setGiStructureSets(Number(q.giStructureSets));

  //       // Water Heater Specs
  //       if (q.capacityLpd) setCapacityLpd(Number(q.capacityLpd));
  //       if (q.collectorType) setCollectorType(q.collectorType);
  //       if (q.innerTankMaterial) setInnerTankMaterial(q.innerTankMaterial);
  //       if (q.outerTankMaterial) setOuterTankMaterial(q.outerTankMaterial);
  //       if (q.insulation) setInsulation(q.insulation);
  //       if (q.standFrame) setStandFrame(q.standFrame);
  //       if (q.backupHeater) setBackupHeater(q.backupHeater);
  //       if (q.heatingCoil) setHeatingCoil(q.heatingCoil);
  //       if (q.heatingCoilKw) setHeatingCoilKw(Number(q.heatingCoilKw));
  //       if (q.deliveryTerms) setDeliveryTerms(q.deliveryTerms);
  //       if (q.waterHeaterType) setWaterHeaterType(q.waterHeaterType);
  //       if (q.outerFinishColor) setOuterFinishColor(q.outerFinishColor);
  //       if (q.tankTesting) setTankTesting(q.tankTesting);
  //       if (q.workingPressure) setWorkingPressure(q.workingPressure);
  //       if (q.numberOfTubes) setNumberOfTubes(q.numberOfTubes);
  //       if (q.tubeDimensions) setTubeDimensions(q.tubeDimensions);
  //       if (q.tubeLength) setTubeLength(q.tubeLength);
  //       if (q.selectiveCoating) setSelectiveCoating(q.selectiveCoating);
  //       if (q.glassTubeConstruction)
  //         setGlassTubeConstruction(q.glassTubeConstruction);
  //       if (q.solarAbsorbance) setSolarAbsorbance(q.solarAbsorbance);
  //       if (q.solarEmittance) setSolarEmittance(q.solarEmittance);
  //       if (q.vacuumPressure) setVacuumPressure(q.vacuumPressure);
  //       if (q.ratedPressure) setRatedPressure(q.ratedPressure);
  //       if (q.stagnationTemperature)
  //         setStagnationTemperature(q.stagnationTemperature);
  //       if (q.tankDiameter) setTankDiameter(q.tankDiameter);
  //       if (q.spaceOccupied || q.waterHeaterQuotation?.spaceOccupied)
  //         setSpaceOccupied(
  //           q.spaceOccupied || q.waterHeaterQuotation?.spaceOccupied,
  //         );

  //       // Solar Water Heater Specific Charges & Scope
  //       if (q.transportationCharge !== undefined && q.transportationCharge !== null) {
  //         setTransportationCharge(String(q.transportationCharge));
  //       } else if (q.waterHeaterQuotation?.transportationCharge !== undefined && q.waterHeaterQuotation?.transportationCharge !== null) {
  //         setTransportationCharge(String(q.waterHeaterQuotation.transportationCharge));
  //       }

  //       if (q.installationCharge !== undefined && q.installationCharge !== null) {
  //         setInstallationCharge(String(q.installationCharge));
  //       } else if (q.installationCharges !== undefined && q.installationCharges !== null) {
  //         setInstallationCharge(String(q.installationCharges));
  //       } else if (q.waterHeaterQuotation?.installationCharge !== undefined && q.waterHeaterQuotation?.installationCharge !== null) {
  //         setInstallationCharge(String(q.waterHeaterQuotation.installationCharge));
  //       } else if (q.waterHeaterQuotation?.installationCharges !== undefined && q.waterHeaterQuotation?.installationCharges !== null) {
  //         setInstallationCharge(String(q.waterHeaterQuotation.installationCharges));
  //       }

  //       if (q.packingAndForwardingCharge !== undefined && q.packingAndForwardingCharge !== null) {
  //         setPackingAndForwardingCharge(String(q.packingAndForwardingCharge));
  //       } else if (q.waterHeaterQuotation?.packingAndForwardingCharge !== undefined && q.waterHeaterQuotation?.packingAndForwardingCharge !== null) {
  //         setPackingAndForwardingCharge(String(q.waterHeaterQuotation.packingAndForwardingCharge));
  //       }

  //       if (q.liftingAndSiteHandlingLaborCharges !== undefined && q.liftingAndSiteHandlingLaborCharges !== null) {
  //         setLiftingAndSiteHandlingLaborCharges(String(q.liftingAndSiteHandlingLaborCharges));
  //       } else if (q.waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges !== undefined && q.waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges !== null) {
  //         setLiftingAndSiteHandlingLaborCharges(String(q.waterHeaterQuotation.liftingAndSiteHandlingLaborCharges));
  //       }

  //       if (q.necessaryPlumingWorks) {
  //         setNecessaryPlumingWorks(String(q.necessaryPlumingWorks));
  //       } else if (q.waterHeaterQuotation?.necessaryPlumingWorks) {
  //         setNecessaryPlumingWorks(String(q.waterHeaterQuotation.necessaryPlumingWorks));
  //       }

  //       if (q.waterHeaterWarranty) {
  //         setWaterHeaterWarranty(q.waterHeaterWarranty);
  //       } else if (q.waterHeaterQuotation?.waterHeaterWarranty) {
  //         setWaterHeaterWarranty(q.waterHeaterQuotation.waterHeaterWarranty);
  //       } else if (q.warranty) {
  //         setWaterHeaterWarranty(q.warranty);
  //       } else if (q.waterHeaterQuotation?.warranty) {
  //         setWaterHeaterWarranty(q.waterHeaterQuotation.warranty);
  //       }

  //       // Street Light Specs
  //       if (q.lumens) setLumens(Number(q.lumens));
  //       if (q.wattage) setWattage(Number(q.wattage));
  //       if (q.pvPanelWattage) setPvPanelWattage(Number(q.pvPanelWattage));
  //       if (q.pvPanelType) setPvPanelType(q.pvPanelType);
  //       if (q.poleHeight) setPoleHeight(q.poleHeight);
  //       if (q.autonomyDays) setAutonomyDays(Number(q.autonomyDays));
  //       if (q.luminaireType) setLuminaireType(q.luminaireType);
  //       if (q.batterySpecs) setBatterySpecs(q.batterySpecs);
  //       if (q.batteryLife) setBatteryLife(q.batteryLife);
  //       if (q.ledLife) setLedLife(q.ledLife);
  //       if (q.transportAndInstallation)
  //         setTransportAndInstallation(q.transportAndInstallation);

  //       // 4. Step 4: Commercial Values & Financials
  //       if (q.finalAmount || q.totalProjectCost)
  //         setFinalQuotedAmount(Number(q.finalAmount || q.totalProjectCost));
  //       if (q.ratePerKw) setRatePerKw(Number(q.ratePerKw));
  //       if (q.subtotal || q.amount) setSubtotal(Number(q.subtotal || q.amount));
  //       if (q.discount !== undefined) setDiscount(Number(q.discount));
  //       if (q.gst !== undefined) setGst(Number(q.gst));
  //       if (q.additionalCharges !== undefined)
  //         setAdditionalCharges(Number(q.additionalCharges));
  //       if (q.applySubsidy !== undefined)
  //         setApplySubsidy(Boolean(q.applySubsidy));
  //       if (q.subsidyScheme) setSubsidyScheme(q.subsidyScheme);
  //       if (q.subsidyAmount !== undefined)
  //         setSubsidyAmount(Number(q.subsidyAmount));
  //       if (q.unitPrice) setUnitPrice(Number(q.unitPrice));
  //       if (q.quantity) setQuantity(Number(q.quantity));
  //       // if (q.paymentTerms) setPaymentTerms(q.paymentTerms);
  //       if (q.validity) setOfferValidity(q.validity);
  //       if (q.notes) setNotes(q.notes);

  //       if (q.documentsNeeded) {
  //         if (Array.isArray(q.documentsNeeded)) {
  //           setDocumentsNeeded(q.documentsNeeded);
  //         } else if (
  //           typeof q.documentsNeeded === "string" &&
  //           q.documentsNeeded.trim()
  //         ) {
  //           try {
  //             const parsed = JSON.parse(q.documentsNeeded);
  //             if (Array.isArray(parsed) && parsed.length > 0) {
  //               setDocumentsNeeded(parsed);
  //             }
  //           } catch (_e) {}
  //         }
  //       }

  //       // Components & Timelines Lists
  //       if (
  //         q.components &&
  //         Array.isArray(q.components) &&
  //         q.components.length > 0
  //       ) {
  //         setComponentsList(
  //           q.components.map((c: any, idx: number) => ({
  //             id: c.id || `comp-${idx}`,
  //             componentName: c.componentName,
  //             make: c.make || "",
  //             description: c.description || "",
  //             quantity: String(c.quantity || "1"),
  //             displayOrder: c.displayOrder || idx + 1,
  //           })),
  //         );
  //       }

  //       if (
  //         q.timelines &&
  //         Array.isArray(q.timelines) &&
  //         q.timelines.length > 0
  //       ) {
  //         setTimelinesList(
  //           q.timelines.map((t: any, idx: number) => ({
  //             id: t.id || `time-${idx}`,
  //             stageName: t.stageName,
  //             description: t.description || "",
  //             durationDays: Number(t.durationDays || 1),
  //             displayOrder: t.displayOrder || idx + 1,
  //           })),
  //         );
  //       }

  //       if (isEditAndApprove) {
  //         toast.info(
  //           `Edit & Approve: Pre-filled submitted quotation ${q.quotationNumber} (${q.version})`,
  //         );
  //       } else {
  //         toast.info(
  //           `Pre-filled revision data from ${q.quotationNumber} (${q.version})`,
  //         );
  //       }
  //     } catch (err) {
  //       console.error("Failed to load revision source quotation:", err);
  //     }
  //   }
  //   loadRevisionSource();
  // }, [revisionOfId, customers, isEditAndApprove]);
  // A. Fetch the source quotation (runs immediately, not tied to customers)
  useEffect(() => {
    if (!revisionOfId) return;
    const controller = new AbortController();

    setIsLoadingQuotation(true);
    setQuotationLoadError(null);

    (async () => {
      try {
        const res = await fetch(`/api/quotations/${revisionOfId}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "This quotation was not found."
              : res.status === 403
                ? "You do not have access to this quotation."
                : "Failed to load the quotation.",
          );
        }
        setSourceQuotation(await res.json());
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setQuotationLoadError(err?.message || "Failed to load the quotation.");
        setIsLoadingQuotation(false);
      }
    })();

    return () => controller.abort();
  }, [revisionOfId, reloadKey]);

  // B. Apply it to the form ONCE (after leads are loaded so customer matching works)
  useEffect(() => {
    if (!sourceQuotation || isLoadingUser) return;
    if (appliedQuotationIdRef.current === sourceQuotation.id) return;
    appliedQuotationIdRef.current = sourceQuotation.id;

    const q = sourceQuotation;
    try {
      const currentVNum =
        parseInt(String(q.version || "1").replace(/\D/g, ""), 10) || 1;
      setSourceRevisionInfo({
        id: q.id,
        quotationNumber: q.quotationNumber,
        version: q.version,
        status: q.status,
        createdBy: q.createdBy,
        createdRole: q.createdRole,
        rejectedDate: q.rejectedDate,
        rejectionReason: q.rejectionReason,
        parentQuotationId: q.parentQuotationId,
        isEditAndApprove,
        nextVersion: `V${currentVNum + 1}`,
      });

      // 1. Step 1: Customer Snapshot & State - REUSE handleSelectCustomer
      const targetCustomerId = q.customerId || q.customer?.id || "";
      const matchedLead = customers.find(
        (c) =>
          (targetCustomerId && c.id === targetCustomerId) ||
          (q.mobileNumber && c.phone === q.mobileNumber) ||
          (q.customerName && c.name === q.customerName),
      );

      const custToSelect: Customer = matchedLead || {
        id: targetCustomerId || `cust-${q.id}`,
        name: q.customerName || q.submittedTo || "",
        phone: q.mobileNumber || q.contactNumber || "",
        email: q.email || "",
        city: q.city || "Chennai",
        address: q.address || "",
        pipelineStage: "Lead",
        channelPartner: q.channelPartner || "Direct",
      };

      handleSelectCustomer(custToSelect, true);
      // Restore quotation-specific customer details.
      // These must take priority over the original lead details.
      setSubmittedTo(
        q.customerName || q.submittedTo || custToSelect.name || "",
      );
      setAddress(q.address ?? q.customerAddress ?? q.installationAddress ?? "");
      setContactNumber(
        q.mobileNumber || q.contactNumber || custToSelect.phone || "",
      );
      setEmail(q.email ?? custToSelect.email ?? "");
      setCity(q.city ?? custToSelect.city ?? "Chennai");

      // 2. Step 2: Category & Variant
      if (q.category) setCategory(q.category);
      if (q.variant && q.variant !== "-") setVariant(q.variant);

      // Commercial Fields Mode
      if (q.customerType) {
        const isComm =
          q.customerType === "COMMERCIAL" || q.customerType === "Commercial";
        handleCustomerTypeChange(isComm ? "Commercial" : "Residential");
      }
      if (q.companyName) setCompanyName(q.companyName);
      if (q.gstNumber) setGstNumber(q.gstNumber);
      if (q.contactPersonName) setContactPersonName(q.contactPersonName);
      // if (q.contactPersonDesignation)
      //   setContactPersonDesignation(q.contactPersonDesignation);
      if (q.sanctionedLoad) setSanctionedLoad(Number(q.sanctionedLoad));
      if (q.sanctionedLoadUnit)
        setSanctionedLoadUnit(q.sanctionedLoadUnit as any);
      if (q.exportConfiguration)
        setExportConfiguration(q.exportConfiguration as any);
      if (q.zeroExportDevice) setZeroExportDevice(q.zeroExportDevice as any);
      if (q.plantLife) setPlantLife(Number(q.plantLife));
      if (q.monthlySavings)
        setMonthlySavingsAfterSolar(Number(q.monthlySavings));
      if (q.ebBillBeforeSolar !== undefined && q.ebBillBeforeSolar !== null)
        setEbBillBeforeSolar(Number(q.ebBillBeforeSolar));
      if (q.ebBillAfterSolar !== undefined && q.ebBillAfterSolar !== null) {
        setEbBillAfterSolar(q.ebBillAfterSolar);
        if (!q.monthlySavings && !isNaN(Number(q.ebBillAfterSolar)))
          setMonthlySavingsAfterSolar(Number(q.ebBillAfterSolar));
      }
      if (q.dailyGenerationPerKw)
        setDailyGenerationPerKw(Number(q.dailyGenerationPerKw));
      else if (q.dailyGeneration)
        setDailyGenerationPerKw(Number(q.dailyGeneration));
      if (q.energyRate) setEnergyRatePerAnnum(Number(q.energyRate));
      if (q.ebSanctionUpgradeRequired !== undefined)
        setEbSanctionUpgradeRequired(Boolean(q.ebSanctionUpgradeRequired));
      if (q.currentEbSanctionedLoad)
        setCurrentEbSanctionedLoad(Number(q.currentEbSanctionedLoad));
      if (q.requiredEbSanctionedLoad)
        setRequiredEbSanctionedLoad(Number(q.requiredEbSanctionedLoad));
      if (q.sanctionLoadUpgradeFee)
        setSanctionLoadUpgradeFee(Number(q.sanctionLoadUpgradeFee));
      if (q.ebBillFrequency) setEbBillFrequency(q.ebBillFrequency as any);

      // 3. Step 3: Technical Specs
      if (q.systemSizeKw) {
        setSystemCapacity(`${q.systemSizeKw}`);
        setPlantCapacity(`${q.systemSizeKw}`);
      }
      if (q.subsidyScheme !== undefined)
        setSubsidyScheme(q.subsidyScheme ?? "");
      if (q.ebNumber !== undefined) setEbNumber(q.ebNumber ?? "");
      if (q.tariff !== undefined) setTariff(q.tariff ?? "");
      if (q.panelBrand !== undefined) setModuleTechnology(q.panelBrand ?? "");
      if (q.structureType !== undefined)
        setMountingStructureTechnology(q.structureType ?? "");
      if (q.projectType !== undefined) setProjectType(q.projectType ?? "");
      if (
        q.requiredSpace !== undefined &&
        q.requiredSpace !== null &&
        q.requiredSpace !== ""
      ) {
        setRequiredSpace(String(q.requiredSpace));
        setIsSpaceUserOverridden(true);
      }
      if (q.schemeType !== undefined) setSchemeType(q.schemeType ?? "");
      if (q.reference !== undefined) setReference(q.reference ?? "");

      if (q.acCableScope !== undefined)
        setAcCableScope(Boolean(q.acCableScope));
      else if (q.acCable !== undefined && typeof q.acCable === "boolean")
        setAcCableScope(Boolean(q.acCable));

      if (q.govtApprovalScope !== undefined)
        setGovtApprovalScope(Boolean(q.govtApprovalScope));
      else if (
        q.govtApproval !== undefined &&
        typeof q.govtApproval === "boolean"
      )
        setGovtApprovalScope(Boolean(q.govtApproval));

      if (q.civilWorkScope !== undefined)
        setCivilWorkScope(Boolean(q.civilWorkScope));
      else if (q.civilWork !== undefined && typeof q.civilWork === "boolean")
        setCivilWorkScope(Boolean(q.civilWork));

      if (q.wifiScope !== undefined) setWifiScope(Boolean(q.wifiScope));
      else if (q.wifi !== undefined && typeof q.wifi === "boolean")
        setWifiScope(Boolean(q.wifi));

      if (q.unloadingScope !== undefined)
        setUnloadingScope(Boolean(q.unloadingScope));
      else if (q.unloading !== undefined && typeof q.unloading === "boolean")
        setUnloadingScope(Boolean(q.unloading));

      if (q.ebSanctionNotes !== undefined || q.ebSanctionLeft !== undefined)
        setEbSanctionLeft(
          q.ebSanctionNotes ?? q.ebSanctionLeft ?? "EB sanction load 5kw",
        );
      if (q.ebSanctionRight !== undefined)
        setEbSanctionRight(q.ebSanctionRight ?? "NO");
      if (q.bankLoan !== undefined) setBankLoan(Boolean(q.bankLoan));

      if (q.governmentApproval !== undefined)
        setGovernmentApproval(q.governmentApproval ?? "");
      if (q.civilWork !== undefined) setCivilWork(q.civilWork ?? "");
      if (q.includingCivilWork !== undefined)
        setIncludingCivilWork(q.includingCivilWork ?? "");
      if (q.nos) {
        setNos(q.nos);
        const parsed = parseInt(q.nos, 10);
        if (!isNaN(parsed) && parsed > 0) setQuantity(parsed);
      } else if (q.quantity) {
        setNos(String(q.quantity).padStart(2, "0"));
      }
      if (q.annualGeneration !== undefined)
        setForecastedSolarGeneration(q.annualGeneration ?? "");
      if (
        q.dailyGenerationPerKw !== undefined &&
        q.dailyGenerationPerKw !== null
      )
        setDailyGenerationPerKw(
          q.dailyGenerationPerKw ? Number(q.dailyGenerationPerKw) : 5,
        );
      else if (q.dailyGeneration !== undefined && q.dailyGeneration !== null)
        setDailyGenerationPerKw(
          q.dailyGeneration ? Number(q.dailyGeneration) : 5,
        );
      if (q.energyRatePerAnnum !== undefined)
        setEnergyRatePerAnnum(
          q.energyRatePerAnnum ? Number(q.energyRatePerAnnum) : "",
        );
      if (q.paybackPeriod !== undefined)
        setForecastedPaybackMonths(
          q.paybackPeriod ? Math.round(q.paybackPeriod * 12) : "",
        );
      if (q.moduleProductWarranty !== undefined)
        setModuleProductWarranty(q.moduleProductWarranty ?? "");
      if (q.modulePerformanceWarranty !== undefined)
        setModulePerformanceWarranty(q.modulePerformanceWarranty ?? "");
      if (q.inverterWarranty !== undefined)
        setInverterWarranty(q.inverterWarranty ?? "");

      // Battery Specs
      if (q.batteryMake) setBatteryMake(q.batteryMake);
      if (q.batteryDescription) setBatteryDescription(q.batteryDescription);
      if (q.batteryQuantity) setBatteryQuantity(q.batteryQuantity);

      // Water Pump Specs
      if (q.pumpCapacity) setPumpCapacity(q.pumpCapacity);
      if (q.pumpHead) setPumpHead(q.pumpHead);
      if (q.pumpType) setPumpType(q.pumpType);
      if (q.headInMeters) setHeadInMeters(Number(q.headInMeters));
      if (q.dischargeLpd) setDischargeLpd(Number(q.dischargeLpd));
      if (q.motorRatingHp) setMotorRatingHp(Number(q.motorRatingHp));
      if (q.pvModuleCapacity) setPvModuleCapacity(q.pvModuleCapacity);
      if (q.controllerType) setControllerType(q.controllerType);
      if (q.annexureText) setAnnexureText(q.annexureText);
      if (q.unitConsists) setUnitConsists(q.unitConsists);
      if (q.giStructureHeight) setGiStructureHeight(q.giStructureHeight);
      if (q.civilScope !== undefined && q.civilScope !== null) {
        setCivilScope(q.civilScope);
        setCivilPlumbingChoice(q.civilScope);
      }
      if (q.plumbingScope !== undefined && q.plumbingScope !== null) {
        setPlumbingScope(q.plumbingScope);
      }
      if (q.warranty) setWarranty(q.warranty);
      if (q.timeRequired) setTimeRequired(q.timeRequired);
      if (q.spaceRequired) setSpaceRequired(q.spaceRequired);
      if (q.plantCost) setPlantCost(q.plantCost);
      if (q.solarCameraCost) setSolarCameraCost(q.solarCameraCost);
      if (q.panelWattage) setPanelWattage(Number(q.panelWattage));
      if (q.panelQuantity) setPanelQuantity(Number(q.panelQuantity));
      if (q.pumpQuantity) setPumpQuantity(Number(q.pumpQuantity));
      if (q.phaseConnection) setPhaseConnection(q.phaseConnection);
      if (q.giStructureSets) setGiStructureSets(Number(q.giStructureSets));

      // Water Heater Specs
      if (q.capacityLpd) setCapacityLpd(Number(q.capacityLpd));
      if (q.collectorType) setCollectorType(q.collectorType);
      if (q.innerTankMaterial) setInnerTankMaterial(q.innerTankMaterial);
      if (q.outerTankMaterial) setOuterTankMaterial(q.outerTankMaterial);
      if (q.insulation) setInsulation(q.insulation);
      if (q.standFrame) setStandFrame(q.standFrame);
      if (q.backupHeater) setBackupHeater(q.backupHeater);
      if (q.heatingCoil) setHeatingCoil(q.heatingCoil);
      if (q.heatingCoilKw) setHeatingCoilKw(Number(q.heatingCoilKw));
      if (q.deliveryTerms) setDeliveryTerms(q.deliveryTerms);
      if (q.waterHeaterType) setWaterHeaterType(q.waterHeaterType);
      if (q.outerFinishColor) setOuterFinishColor(q.outerFinishColor);
      if (q.tankTesting) setTankTesting(q.tankTesting);
      if (q.workingPressure) setWorkingPressure(q.workingPressure);
      if (q.numberOfTubes) setNumberOfTubes(q.numberOfTubes);
      if (q.tubeDimensions) setTubeDimensions(q.tubeDimensions);
      if (q.tubeLength) setTubeLength(q.tubeLength);
      if (q.selectiveCoating) setSelectiveCoating(q.selectiveCoating);
      if (q.glassTubeConstruction)
        setGlassTubeConstruction(q.glassTubeConstruction);
      if (q.solarAbsorbance) setSolarAbsorbance(q.solarAbsorbance);
      if (q.solarEmittance) setSolarEmittance(q.solarEmittance);
      if (q.vacuumPressure) setVacuumPressure(q.vacuumPressure);
      if (q.ratedPressure) setRatedPressure(q.ratedPressure);
      if (q.stagnationTemperature)
        setStagnationTemperature(q.stagnationTemperature);
      if (q.tankDiameter) setTankDiameter(q.tankDiameter);
      if (q.spaceOccupied || q.waterHeaterQuotation?.spaceOccupied)
        setSpaceOccupied(
          q.spaceOccupied || q.waterHeaterQuotation?.spaceOccupied,
        );

      // Solar Water Heater Specific Charges & Scope
      if (
        q.transportationCharge !== undefined &&
        q.transportationCharge !== null
      ) {
        setTransportationCharge(String(q.transportationCharge));
      } else if (
        q.waterHeaterQuotation?.transportationCharge !== undefined &&
        q.waterHeaterQuotation?.transportationCharge !== null
      ) {
        setTransportationCharge(
          String(q.waterHeaterQuotation.transportationCharge),
        );
      }

      if (q.installationCharge !== undefined && q.installationCharge !== null) {
        setInstallationCharge(String(q.installationCharge));
      } else if (
        q.installationCharges !== undefined &&
        q.installationCharges !== null
      ) {
        setInstallationCharge(String(q.installationCharges));
      } else if (
        q.waterHeaterQuotation?.installationCharge !== undefined &&
        q.waterHeaterQuotation?.installationCharge !== null
      ) {
        setInstallationCharge(
          String(q.waterHeaterQuotation.installationCharge),
        );
      } else if (
        q.waterHeaterQuotation?.installationCharges !== undefined &&
        q.waterHeaterQuotation?.installationCharges !== null
      ) {
        setInstallationCharge(
          String(q.waterHeaterQuotation.installationCharges),
        );
      }

      if (
        q.packingAndForwardingCharge !== undefined &&
        q.packingAndForwardingCharge !== null
      ) {
        setPackingAndForwardingCharge(String(q.packingAndForwardingCharge));
      } else if (
        q.waterHeaterQuotation?.packingAndForwardingCharge !== undefined &&
        q.waterHeaterQuotation?.packingAndForwardingCharge !== null
      ) {
        setPackingAndForwardingCharge(
          String(q.waterHeaterQuotation.packingAndForwardingCharge),
        );
      }

      if (
        q.liftingAndSiteHandlingLaborCharges !== undefined &&
        q.liftingAndSiteHandlingLaborCharges !== null
      ) {
        setLiftingAndSiteHandlingLaborCharges(
          String(q.liftingAndSiteHandlingLaborCharges),
        );
      } else if (
        q.waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges !==
          undefined &&
        q.waterHeaterQuotation?.liftingAndSiteHandlingLaborCharges !== null
      ) {
        setLiftingAndSiteHandlingLaborCharges(
          String(q.waterHeaterQuotation.liftingAndSiteHandlingLaborCharges),
        );
      }

      if (q.necessaryPlumingWorks) {
        setNecessaryPlumingWorks(String(q.necessaryPlumingWorks));
      } else if (q.waterHeaterQuotation?.necessaryPlumingWorks) {
        setNecessaryPlumingWorks(
          String(q.waterHeaterQuotation.necessaryPlumingWorks),
        );
      }

      if (q.waterHeaterWarranty) {
        setWaterHeaterWarranty(q.waterHeaterWarranty);
      } else if (q.waterHeaterQuotation?.waterHeaterWarranty) {
        setWaterHeaterWarranty(q.waterHeaterQuotation.waterHeaterWarranty);
      } else if (q.warranty) {
        setWaterHeaterWarranty(q.warranty);
      } else if (q.waterHeaterQuotation?.warranty) {
        setWaterHeaterWarranty(q.waterHeaterQuotation.warranty);
      }

      // Street Light Specs
      if (q.lumens) setLumens(Number(q.lumens));
      if (q.wattage) setWattage(Number(q.wattage));
      if (q.pvPanelWattage) setPvPanelWattage(Number(q.pvPanelWattage));
      if (q.pvPanelType) setPvPanelType(q.pvPanelType);
      if (q.poleHeight) setPoleHeight(q.poleHeight);
      if (q.autonomyDays) setAutonomyDays(Number(q.autonomyDays));
      if (q.luminaireType) setLuminaireType(q.luminaireType);
      if (q.batterySpecs) setBatterySpecs(q.batterySpecs);
      if (q.batteryLife) setBatteryLife(q.batteryLife);
      if (q.ledLife) setLedLife(q.ledLife);
      if (q.transportAndInstallation)
        setTransportAndInstallation(q.transportAndInstallation);

      // 4. Step 4: Commercial Values & Financials
      if (q.finalAmount || q.totalProjectCost)
        setFinalQuotedAmount(Number(q.finalAmount || q.totalProjectCost));
      if (q.ratePerKw) setRatePerKw(Number(q.ratePerKw));
      if (q.subtotal || q.amount) setSubtotal(Number(q.subtotal || q.amount));
      if (q.discount !== undefined) setDiscount(Number(q.discount));
      if (q.gst !== undefined) setGst(Number(q.gst));
      if (q.additionalCharges !== undefined)
        setAdditionalCharges(Number(q.additionalCharges));
      if (q.applySubsidy !== undefined)
        setApplySubsidy(Boolean(q.applySubsidy));
      if (q.subsidyScheme) setSubsidyScheme(q.subsidyScheme);
      if (q.subsidyAmount !== undefined)
        setSubsidyAmount(Number(q.subsidyAmount));
      if (q.unitPrice) setUnitPrice(Number(q.unitPrice));
      if (q.quantity) setQuantity(Number(q.quantity));
      // if (q.paymentTerms) setPaymentTerms(q.paymentTerms);
      if (q.validity) setOfferValidity(q.validity);
      if (q.notes) setNotes(q.notes);

      if (q.documentsNeeded) {
        if (Array.isArray(q.documentsNeeded)) {
          setDocumentsNeeded(q.documentsNeeded);
        } else if (
          typeof q.documentsNeeded === "string" &&
          q.documentsNeeded.trim()
        ) {
          try {
            const parsed = JSON.parse(q.documentsNeeded);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setDocumentsNeeded(parsed);
            }
          } catch (_e) {}
        }
      }

      // Components & Timelines Lists
      if (
        q.components &&
        Array.isArray(q.components) &&
        q.components.length > 0
      ) {
        setComponentsList(
          q.components.map((c: any, idx: number) => ({
            id: c.id || `comp-${idx}`,
            componentName: c.componentName,
            make: c.make || "",
            description: c.description || "",
            quantity: String(c.quantity || "1"),
            displayOrder: c.displayOrder || idx + 1,
          })),
        );
      }

      if (q.timelines && Array.isArray(q.timelines) && q.timelines.length > 0) {
        setTimelinesList(
          q.timelines.map((t: any, idx: number) => ({
            id: t.id || `time-${idx}`,
            stageName: t.stageName,
            description: t.description || "",
            durationDays: Number(t.durationDays || 1),
            displayOrder: t.displayOrder || idx + 1,
          })),
        );
      }

      if (isEditAndApprove) {
        toast.info(
          `Edit & Approve: Pre-filled submitted quotation ${q.quotationNumber} (${q.version})`,
        );
      } else {
        toast.info(
          `Pre-filled revision data from ${q.quotationNumber} (${q.version})`,
        );
      }
    } catch (err) {
      console.error("Failed to apply source quotation:", err);
      setQuotationLoadError(
        "Loaded the quotation, but could not fill the form.",
      );
    } finally {
      setIsLoadingQuotation(false);
    }
  }, [sourceQuotation, isLoadingUser]);

  // Ensure revision customer is present in master customers list for UI card display
  useEffect(() => {
    if (selectedCustomerId && submittedTo) {
      setCustomers((prev) => {
        if (prev.some((c) => c.id === selectedCustomerId)) return prev;
        return [
          {
            id: selectedCustomerId,
            name: submittedTo,
            phone: contactNumber,
            email: email,
            city: city,
            address: address,
            pipelineStage: "Lead",
            channelPartner: "Direct",
          },
          ...prev,
        ];
      });
    }
  }, [selectedCustomerId, submittedTo, contactNumber, email, city, address]);

  // Filtered customer list
  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phone.includes(query) ||
        c.city.toLowerCase().includes(query),
    );
  }, [customerSearch, customers]);

  // Automatic Read-Only Template Matching in Step 2
  useEffect(() => {
    if (!templates || templates.length === 0) return;

    const dbCategory =
      category === "Solar Water Heater"
        ? "SOLAR_WATER_HEATER"
        : category === "Solar Water Pump"
          ? "SOLAR_WATER_PUMP"
          : category === "Solar Street Light"
            ? "SOLAR_STREET_LIGHT"
            : "SOLAR_SYSTEM";

    const dbVariant =
      dbCategory === "SOLAR_SYSTEM"
        ? variant === "Off Grid"
          ? "OFFGRID"
          : variant === "Hybrid"
            ? "HYBRID"
            : "ONGRID"
        : null;

    const targetCustomerType =
      customerType === "Commercial" ? "Commercial" : "Residential";

    const isCategoryMatch = (tCat: string, tDbCat?: string) => {
      const normCat = (tCat || "").toLowerCase();
      const normDbCat = (tDbCat || "").toUpperCase();
      return (
        normCat === category.toLowerCase() ||
        normDbCat === dbCategory ||
        (dbCategory === "SOLAR_SYSTEM" && normCat.includes("system")) ||
        (dbCategory === "SOLAR_WATER_PUMP" && normCat.includes("pump")) ||
        (dbCategory === "SOLAR_WATER_HEATER" && normCat.includes("heater")) ||
        (dbCategory === "SOLAR_STREET_LIGHT" && normCat.includes("light"))
      );
    };

    const isVariantMatch = (tVar: string, tDbVar?: string) => {
      if (dbCategory !== "SOLAR_SYSTEM") return true;
      const normVar = (tVar || "").toLowerCase();
      const normDbVar = (tDbVar || "").toUpperCase();
      if (dbVariant === "OFFGRID")
        return normVar.includes("off") || normDbVar === "OFFGRID";
      if (dbVariant === "HYBRID")
        return normVar.includes("hybrid") || normDbVar === "HYBRID";
      return normVar.includes("on") || normDbVar === "ONGRID";
    };

    const isCustomerTypeMatch = (tCustType?: string) => {
      if (!tCustType) return true;
      return tCustType.toLowerCase() === targetCustomerType.toLowerCase();
    };

    const activeTemplatesForCategory = templates.filter(
      (t) =>
        t.status === "Active" &&
        isCategoryMatch(t.category, (t as any).dbCategory),
    );

    // 1. Strict match: Category + Variant + CustomerType + ProductModel
    let match = activeTemplatesForCategory.find(
      (t) =>
        isVariantMatch(t.variant || "", (t as any).dbVariant) &&
        isCustomerTypeMatch((t as any).customerType) &&
        (!productModel ||
          !t.productModel ||
          t.productModel.trim().toLowerCase() ===
            productModel.trim().toLowerCase()),
    );

    // 2. Category + Variant + CustomerType
    if (!match) {
      match = activeTemplatesForCategory.find(
        (t) =>
          isVariantMatch(t.variant || "", (t as any).dbVariant) &&
          isCustomerTypeMatch((t as any).customerType),
      );
    }

    // 3. Category + Variant
    if (!match) {
      match = activeTemplatesForCategory.find((t) =>
        isVariantMatch(t.variant || "", (t as any).dbVariant),
      );
    }

    // 4. Any active template strictly within the same Category
    if (!match) {
      match = activeTemplatesForCategory[0];
    }

    setMatchedTemplate(match || null);
  }, [category, variant, customerType, productModel, templates]);

  // Adjust Product Model choices and Pricing when Category/Variant changes
  useEffect(() => {
    if (category === "Solar System") {
      setProductModel(`${systemCapacity || ""}`);
      if (!ratePerKw || ratePerKw <= 0) {
        setRatePerKw(STANDARD_QUOTATION_DEFAULTS.ratePerKw);
      }
      const kw = parseFloat(systemCapacity) || 0;
      setSubtotal(
        Math.round((ratePerKw || STANDARD_QUOTATION_DEFAULTS.ratePerKw) * kw),
      );
    } else if (category === "Solar Water Heater") {
      setProductModel("500 LPD ETC");
      setSubtotal(45000);
      setAdditionalCharges(2500);
    } else if (category === "Solar Water Pump") {
      setProductModel("5 HP Submersible");
      setSubtotal(240000);
      setAdditionalCharges(8000);
    } else if (category === "Solar Street Light") {
      setProductModel("30W All-in-One");
      if (!finalQuotedAmount || finalQuotedAmount <= 0)
        setFinalQuotedAmount(22000);
      setGst(18);
      if (!quantity || quantity <= 0) setQuantity(1);
      setUnitPrice(finalQuotedAmount / (quantity || 1));
      setSubtotal(finalQuotedAmount);
      setAdditionalCharges(0);
    }
  }, [category, variant, systemCapacity, ratePerKw, unitPrice, quantity]);

  // Alias calculated Subtotal and Grand Total directly to activeCommercial
  const calculatedSubtotal = activeCommercial.subtotal;
  const calculatedGrandTotal = activeCommercial.grandTotal;

  // Quick Register Customer
  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) {
      toast.error("Name and Phone Number are required.");
      return;
    }
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCustName.trim(),
          phone: newCustPhone.trim(),
          email: newCustEmail.trim(),
          city: newCustCity,
          address: newCustAddress.trim(),
          source: "WALK_IN",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create lead.");

      const created: Customer = {
        id: data.lead?.id || data.id,
        name: newCustName.trim(),
        phone: newCustPhone.trim(),
        email: newCustEmail.trim(),
        city: newCustCity,
        address: newCustAddress.trim(),
        pipelineStage: "Lead",
        channelPartner: "Direct",
        ebNumber: "",
      };

      setCustomers((prev) => [created, ...prev]);
      handleSelectCustomer(created);
      setShowNewCustomerModal(false);
      toast.success(`Customer registered successfully!`);
    } catch (err: any) {
      toast.error(err.message || "Failed to register customer.");
    }
  };

  // Step Navigation Handlers (Category-Aware Validation)
  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedCustomerId) {
        toast.error("Please select a customer to proceed.");
        return;
      }
      if (!submittedTo || !submittedTo.trim()) {
        toast.error("Customer Name is required.");
        return;
      }
      if (!contactNumber || !contactNumber.trim()) {
        toast.error("Contact Number is required.");
        return;
      }
      if (!city || !city.trim()) {
        toast.error("City is required.");
        return;
      }
      if (!address || !address.trim()) {
        toast.error("Installation Address is required.");
        return;
      }
      if (gstNumber.trim() && gstNumber.trim().length !== 15) {
        toast.error("GSTIN must be exactly 15 characters.");
        return;
      }
      if (customerType === "Commercial") {
        if (!companyName.trim()) {
          toast.error(
            "Please enter Company / Business Name for Commercial customer.",
          );
          return;
        }
        if (!contactPersonName.trim()) {
          toast.error("Please enter Contact Person Name.");
          return;
        }
        // if (!contactPersonDesignation.trim()) {
        //   toast.error("Please enter Contact Person Designation.");
        //   return;
        // }
      }
    }
    if (currentStep === 2) {
      if (!category) {
        toast.error("Please select a quotation category.");
        return;
      }
      if (customerType === "Commercial" && category !== "Solar System") {
        toast.error(
          "Commercial customer type only supports Solar Power Plant (On Grid or Hybrid) quotations.",
        );
        return;
      }
      if (category === "Solar System") {
        if (!variant) {
          toast.error(
            "Please select a Solar Power Plant variant (On Grid or Hybrid).",
          );
          return;
        }
        if (customerType === "Commercial" && variant === "Off Grid") {
          toast.error(
            "Commercial Solar Power Plant quotations only support On Grid or Hybrid variants.",
          );
          return;
        }
      }
    }
    if (currentStep === 3) {
      if (category === "Solar System") {
        if (!systemCapacity) {
          toast.error("Please enter System Capacity to proceed.");
          return;
        }
        if (ebSanctionUpgradeRequired) {
          if (
            currentEbSanctionedLoad === "" ||
            currentEbSanctionedLoad === null ||
            isNaN(Number(currentEbSanctionedLoad)) ||
            Number(currentEbSanctionedLoad) < 0
          ) {
            toast.error("Please enter Current EB Sanctioned Load.");
            return;
          }
          if (
            requiredEbSanctionedLoad === "" ||
            requiredEbSanctionedLoad === null ||
            isNaN(Number(requiredEbSanctionedLoad)) ||
            Number(requiredEbSanctionedLoad) <= 0
          ) {
            toast.error("Please enter Required EB Sanctioned Load.");
            return;
          }
          if (
            sanctionLoadUpgradeFee === "" ||
            sanctionLoadUpgradeFee === null ||
            isNaN(Number(sanctionLoadUpgradeFee)) ||
            Number(sanctionLoadUpgradeFee) < 0
          ) {
            toast.error("Please enter Approximate Upgrade Fee.");
            return;
          }
        }
        if (customerType === "Commercial") {
          if (!exportConfiguration) {
            toast.error("Please select Export Configuration.");
            return;
          }
          if (exportConfiguration === "Z.E.D" && !zeroExportDevice) {
            toast.error("Please select Zero Export Device status.");
            return;
          }
        }
      }
      if (category === "Solar Water Pump" && !pumpCapacity) {
        toast.error("Please select Pump Capacity to proceed.");
        return;
      }
      if (
        category === "Solar Water Heater" &&
        (!capacityLpd || capacityLpd <= 0)
      ) {
        toast.error("Please enter Heater Capacity (LPD) to proceed.");
        return;
      }
      if (category === "Solar Street Light" && (!wattage || wattage <= 0)) {
        toast.error("Please enter LED Wattage to proceed.");
        return;
      }
    }
    if (currentStep === 4) {
      if (!activeCommercial || activeCommercial.grandTotal <= 0) {
        toast.error("Calculated Grand Total must be greater than ₹ 0.00.");
        return;
      }
    }
    setCurrentStep((prev) => Math.min(prev + 1, 5));
    scrollToWizardTop();
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    scrollToWizardTop();
  };

  // Build clean payload using strongly-typed product specific structures
  const buildQuotationPayload = (
    status: "Draft" | "Pending Approval" | "Approved",
  ) => {
    return {
      customerId: selectedCustomerId,
      customerType,
      companyName: customerType === "Commercial" ? companyName : "",
      gstNumber: gstNumber ? gstNumber.trim().toUpperCase() : "",
      contactPersonName: customerType === "Commercial" ? contactPersonName : "",
      // contactPersonDesignation:
      //   customerType === "Commercial" ? contactPersonDesignation : "",
      sanctionedLoad:
        customerType === "Commercial"
          ? sanctionedLoad !== ""
            ? Number(sanctionedLoad)
            : null
          : null,
      sanctionedLoadUnit:
        customerType === "Commercial" ? sanctionedLoadUnit : "kW",
      exportConfiguration: exportConfiguration || "Z.E.D",
      zeroExportDevice:
        exportConfiguration === "Z.E.D" ? zeroExportDevice : null,
      ebSanctionUpgradeRequired,
      currentEbSanctionedLoad: ebSanctionUpgradeRequired
        ? currentEbSanctionedLoad !== ""
          ? Number(currentEbSanctionedLoad)
          : null
        : null,
      requiredEbSanctionedLoad: ebSanctionUpgradeRequired
        ? requiredEbSanctionedLoad !== ""
          ? Number(requiredEbSanctionedLoad)
          : null
        : null,
      sanctionLoadUpgradeFee: ebSanctionUpgradeRequired
        ? sanctionLoadUpgradeFee !== ""
          ? Number(sanctionLoadUpgradeFee)
          : null
        : null,
      ebBillFrequency,
      submittedTo: submittedTo || customerSearch,
      address,
      contactNumber,
      email,
      city,
      category,
      variant: category === "Solar System" ? variant : null,
      productModel,
      templateId: matchedTemplate?.id || null,

      quotationDate: formatQuotationDate(new Date()),
      offerValidity,
      validity: offerValidity,

      // Commercial Engine Output (Phase 4 & Refactoring)
      amount: activeCommercial.subtotal,
      subtotal: activeCommercial.subtotal,
      discount: activeCommercial.discount,
      gst,
      gstAmount: activeCommercial.gstAmount,
      additionalCharges: activeCommercial.additionalCharges,
      applySubsidy,
      subsidyScheme: applySubsidy ? subsidyScheme : "",
      subsidyAmount: applySubsidy ? activeCommercial.subsidyAmount : 0,
      taxableAmount: activeCommercial.taxableAmount,
      totalProjectCost: activeCommercial.totalProjectCost,
      finalQuotedAmount: activeCommercial.grandTotal,
      finalAmount: activeCommercial.grandTotal,
      grandTotal: activeCommercial.grandTotal,
      amountInWords: activeCommercial.amountInWords,
      ratePerKw: activeCommercial.ratePerKw,
      plantCost,
      solarCameraCost,
      // paymentTerms,
      notes,

      acCableScope,
      acCable: acCableScope,
      govtApprovalScope,
      govtApproval: govtApprovalScope,
      civilWorkScope,
      wifiScope,
      wifi: wifiScope,
      unloadingScope,
      unloading: unloadingScope,
      ebSanctionNotes: ebSanctionLeft,
      ebSanctionLeft,
      ebSanctionRight,
      bankLoan,

      // Solar System Product Specifications
      systemCapacity,
      serialNumber: null,
      ebNumber,
      tariff,
      plantCapacity,
      moduleTechnology,
      mountingStructureTechnology,
      projectType,
      requiredSpace,
      schemeType,
      reference,
      dailyGenerationPerKw:
        dailyGenerationPerKw !== "" &&
        dailyGenerationPerKw !== null &&
        !isNaN(Number(dailyGenerationPerKw)) &&
        Number(dailyGenerationPerKw) > 0
          ? Number(dailyGenerationPerKw)
          : 5,
      forecastedSolarGeneration: activeRoi.annualSolarGeneration,
      energyRatePerAnnum: activeRoi.energyRate,
      energyRate: activeRoi.energyRate,
      forecastedPaybackMonths: activeRoi.paybackMonths,
      paybackPeriod: activeRoi.paybackMonths,
      annualSavings: activeRoi.annualSavings,
      lifeSavings: activeRoi.lifeSavings,
      effectiveInvestment: activeRoi.effectiveInvestment,
      plantLife:
        plantLife !== "" && plantLife !== null && plantLife !== undefined
          ? Number(plantLife)
          : null,
      monthlySavings:
        customerType === "Commercial"
          ? Number(monthlySavingsAfterSolar || 0)
          : ebBillBeforeSolar !== "" &&
              ebBillAfterSolar !== "" &&
              !isNaN(Number(ebBillAfterSolar))
            ? Number(ebBillBeforeSolar) - Number(ebBillAfterSolar)
            : 0,
      ebBillBeforeSolar:
        customerType !== "Commercial" &&
        ebBillBeforeSolar !== "" &&
        ebBillBeforeSolar !== null &&
        ebBillBeforeSolar !== undefined
          ? Number(ebBillBeforeSolar)
          : null,
      ebBillAfterSolar:
        ebBillAfterSolar !== "" &&
        ebBillAfterSolar !== null &&
        ebBillAfterSolar !== undefined
          ? String(ebBillAfterSolar)
          : customerType === "Commercial" &&
              monthlySavingsAfterSolar !== "" &&
              monthlySavingsAfterSolar !== null &&
              monthlySavingsAfterSolar !== undefined
            ? String(monthlySavingsAfterSolar)
            : null,
      governmentApprovalText: governmentApproval,
      civilWorkText: civilWork,
      includingCivilWork,
      nos: nos || String(quantity).padStart(2, "0"),
      moduleProductWarranty,
      modulePerformanceWarranty,
      inverterWarranty,
      preparedBy:
        preparedBy || currentUser?.name || "Fuji Solar Representative",

      // Battery Fields (NULL for On Grid, populated for Hybrid & Off Grid)
      ...(category === "Solar System" &&
      (variant === "Off Grid" || variant === "Hybrid")
        ? {
            batteryMake,
            batteryDescription,
            batteryQuantity,
          }
        : {
            batteryMake: null,
            batteryDescription: null,
            batteryQuantity: null,
          }),

      // Water Pump Specs
      pumpCapacity,
      pumpHead,
      pumpType,
      phaseConnection,
      headInMeters,
      dischargeLpd,
      motorRatingHp,
      panelWattage,
      panelQuantity,
      pumpQuantity,
      pvModuleCapacity: `${panelWattage * panelQuantity} Wp`,
      controllerType,
      annexureText,
      unitConsists,
      giStructureHeight,
      giStructureSets,
      civilScope,
      plumbingScope,
      warranty,
      timeRequired,
      spaceRequired: spaceRequired,

      // Water Heater Specs
      capacityLpd,
      collectorType,
      innerTankMaterial,
      outerTankMaterial,
      insulation,
      standFrame,
      backupHeater: enableBackupHeater
        ? backupHeater
        : "N/A (No Backup Heater)",
      heatingCoil: enableBackupHeater ? heatingCoil : "N/A",
      heatingCoilKw: enableBackupHeater ? heatingCoilKw : 0,
      waterHeaterType,
      outerFinishColor,
      tankTesting,
      workingPressure,
      numberOfTubes,
      tubeDimensions,
      tubeLength,
      selectiveCoating,
      glassTubeConstruction,
      solarAbsorbance,
      solarEmittance,
      vacuumPressure,
      ratedPressure,
      stagnationTemperature,
      tankDiameter,
      spaceOccupied,
      waterHeaterSpaceRequired:
        spaceRequired || "Length- 13 feet, width - 7 feet / 9 ft X 8 ft",
      deliveryTerms,
      transportationCharge: transportationCharge || null,
      installationCharge: installationCharge || null,
      packingAndForwardingCharge: packingAndForwardingCharge || null,
      liftingAndSiteHandlingLaborCharges:
        liftingAndSiteHandlingLaborCharges || null,
      necessaryPlumingWorks: necessaryPlumingWorks || null,
      waterHeaterWarranty: waterHeaterWarranty || null,

      // Street Light Specs
      unitPrice:
        category === "Solar Street Light" && quantity > 0
          ? Number((activeCommercial.subtotal / quantity).toFixed(2))
          : unitPrice,
      quantity,
      lumens,
      wattage,
      pvPanelWattage,
      pvPanelType,
      poleHeight,
      autonomyDays,
      luminaireType,
      batterySpecs,
      batteryLife,
      ledLife,
      streetLightWarranty: warranty,
      transportAndInstallation,

      // Quotation Components (Supported for Solar System and Solar Water Pump)
      components:
        (category === "Solar System" || category === "Solar Water Pump") &&
        componentsList.length > 0
          ? componentsList.map((c, i) => ({
              componentName: c.componentName,
              make: c.make || "",
              description: c.description || "",
              quantity: c.quantity || "1",
              displayOrder: c.displayOrder || i + 1,
            }))
          : [],
      // Quotation Timelines (Supported ONLY for Solar System)
      timelines:
        category === "Solar System" && timelinesList.length > 0
          ? timelinesList.map((t, i) => ({
              stageName: t.stageName,
              durationDays: Number(t.durationDays || 1),
              displayOrder: t.displayOrder || i + 1,
            }))
          : [],

      documentsNeeded: documentsNeeded
        .map((d) => (typeof d === "string" ? d.trim() : ""))
        .filter(Boolean),

      parentQuotationId: isEditAndApprove
        ? sourceRevisionInfo?.parentQuotationId || null
        : sourceRevisionInfo?.id || null,
      status,
    };
  };

  // Final Workflow Submit Handler
  const handleSubmitQuotation = async (
    targetStatus: "Pending Approval" | "Approved",
  ) => {
    if (!selectedCustomerId) {
      toast.error("Please select a customer before submitting.");
      return;
    }

    const payload = buildQuotationPayload(
      targetStatus === "Approved" ? "Approved" : "Pending Approval",
    );

    // REQUIREMENT 4: Pre-Submission Comparison between Review Screen & Payload
    if (
      activeCommercial.grandTotal !== payload.finalAmount ||
      activeCommercial.subtotal !== payload.subtotal
    ) {
      console.error("❌ COMMERCIAL MISMATCH DETECTED ON SUBMISSION:", {
        reviewGrandTotal: activeCommercial.grandTotal,
        payloadFinalAmount: payload.finalAmount,
        reviewSubtotal: activeCommercial.subtotal,
        payloadSubtotal: payload.subtotal,
      });
      toast.error(
        "Commercial mismatch detected between Review Screen and Submit Payload. Submission aborted.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      let targetId = "";
      if (isEditAndApprove && editAndApproveId) {
        const url = `/api/quotations/${editAndApproveId}`;
        const res = await fetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            status: "Approved",
            isEditAndApprove: true,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data.error || "Failed to save edits and approve quotation.",
          );
        }
        targetId = editAndApproveId;
      } else {
        const url = "/api/quotations";
        const method = "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok)
          throw new Error(data.error || "Failed to process quotation.");
        targetId = data.id;
      }

      // If Super Admin / Manager clicks Generate DOCX or Edit & Approve, also trigger document compilation
      if (canGenerateDirectly && targetId) {
        try {
          await fetch(`/api/quotations/${targetId}/generate-docx`, {
            method: "POST",
          });
        } catch (_docxErr) {}
      }

      toast.success(
        isEditAndApprove
          ? "Quotation updated, version incremented, and approved successfully!"
          : targetStatus === "Approved"
            ? "Quotation created and document generated successfully!"
            : "Quotation submitted for approval!",
      );
      router.push("/quotations");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit quotation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={wizardTopRef}
      className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-24"
    >
      {/* Loader */}
      {revisionOfId && (isLoadingQuotation || quotationLoadError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 backdrop-blur-sm">
          {quotationLoadError ? (
            <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-red-200 bg-white p-6 text-center shadow-lg">
              <AlertTriangle className="text-red-600" size={28} />
              <h4 className="m-0 text-sm font-black text-slate-900">
                Could not load quotation
              </h4>
              <p className="m-0 text-xs font-medium text-slate-500">
                {quotationLoadError}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => router.push("/quotations")}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Back to Queue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    appliedQuotationIdRef.current = null;
                    setSourceQuotation(null);
                    setReloadKey((k) => k + 1);
                  }}
                  className="cursor-pointer rounded-xl bg-[#1d6fa4] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#165680]"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-8 py-6 shadow-lg">
              <Loader2 className="animate-spin text-[#1d6fa4]" size={28} />
              <p className="m-0 text-xs font-extrabold text-slate-900">
                {isEditAndApprove
                  ? "Loading quotation for Edit & Approve..."
                  : "Loading quotation..."}
              </p>
              <p className="m-0 text-[11px] font-medium text-slate-500">
                Please wait, fetching the submitted details.
              </p>
            </div>
          )}
        </div>
      )}
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shadow-xs sticky top-0 z-30">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (selectedCustomerId || currentStep > 1) {
                  setShowDiscardModal(true);
                } else {
                  router.push("/quotations");
                }
              }}
              className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-100 transition cursor-pointer"
              title="Back to Quotations"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-base font-black text-slate-950 m-0 leading-tight">
                {sourceRevisionInfo?.isEditAndApprove
                  ? "Edit & Approve Quotation"
                  : sourceRevisionInfo
                    ? "Create Quotation Revision"
                    : "Create Quotation Specification"}
              </h1>
              <p className="text-[11px] text-slate-400 font-semibold m-0">
                {sourceRevisionInfo?.isEditAndApprove
                  ? `Reviewing submitted quotation ${sourceRevisionInfo.quotationNumber} (${sourceRevisionInfo.version}) for approval`
                  : sourceRevisionInfo
                    ? `Creating new revision based on ${sourceRevisionInfo.quotationNumber} (${sourceRevisionInfo.version})`
                    : "Strongly-typed 5-step quotation wizard engine"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1d6fa4] bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-lg">
              Role: {isLoadingUser ? "Loading..." : currentUser?.role || "User"}
            </span>
          </div>
        </div>
      </div>

      {/* Revision or Edit & Approve Context Banner */}
      {sourceRevisionInfo && (
        <div
          className={`${
            sourceRevisionInfo.isEditAndApprove
              ? "bg-sky-50/90 border-b border-sky-200"
              : "bg-amber-50/90 border-b border-amber-200"
          } px-6 py-3.5 shadow-xs`}
        >
          <div className="mx-auto max-w-6xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs select-none">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 ${
                  sourceRevisionInfo.isEditAndApprove
                    ? "bg-sky-100 text-[#1d6fa4] border border-sky-200"
                    : "bg-amber-100 text-amber-800 border border-amber-200"
                } rounded-xl shrink-0`}
              >
                {sourceRevisionInfo.isEditAndApprove ? (
                  <ShieldCheck size={18} />
                ) : (
                  <RotateCcw size={18} />
                )}
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-extrabold ${
                      sourceRevisionInfo.isEditAndApprove
                        ? "text-sky-950"
                        : "text-amber-950"
                    } text-xs uppercase tracking-wider`}
                  >
                    {sourceRevisionInfo.isEditAndApprove
                      ? "Edit & Approve Review Mode"
                      : "Creating Quotation Revision"}
                  </span>
                  <span
                    className={`${
                      sourceRevisionInfo.isEditAndApprove
                        ? "bg-sky-200 text-sky-900"
                        : "bg-amber-200 text-amber-900"
                    } px-2 py-0.5 rounded-full font-extrabold text-[10px] uppercase tracking-wider`}
                  >
                    {sourceRevisionInfo.isEditAndApprove
                      ? "Approval Mode"
                      : "Revision Mode"}
                  </span>
                </div>
                <p
                  className={`${
                    sourceRevisionInfo.isEditAndApprove
                      ? "text-sky-900"
                      : "text-amber-900"
                  } font-semibold m-0 flex flex-wrap items-center gap-1.5 text-[11.5px]`}
                >
                  <span>
                    {sourceRevisionInfo.isEditAndApprove
                      ? "Submitted quotation:"
                      : "Based on:"}
                  </span>
                  <strong className="text-slate-900 font-bold">
                    {sourceRevisionInfo.quotationNumber}
                  </strong>
                  <span
                    className={`${
                      sourceRevisionInfo.isEditAndApprove
                        ? "bg-sky-200/80 text-sky-950"
                        : "bg-amber-200/80 text-amber-950"
                    } px-1.5 py-0.2 rounded text-[10px] font-extrabold`}
                  >
                    {sourceRevisionInfo.version}
                  </span>
                  {sourceRevisionInfo.isEditAndApprove ? (
                    <>
                      <span className="text-sky-400">•</span>
                      <span>
                        Saving will increment to{" "}
                        <strong className="text-[#1d6fa4]">
                          {sourceRevisionInfo.nextVersion}
                        </strong>{" "}
                        and approve the quotation
                      </span>
                    </>
                  ) : (
                    sourceRevisionInfo.rejectedDate && (
                      <>
                        <span className="text-amber-400">•</span>
                        <span>
                          Rejected on{" "}
                          <strong>{sourceRevisionInfo.rejectedDate}</strong>
                        </span>
                      </>
                    )
                  )}
                </p>
                {!sourceRevisionInfo.isEditAndApprove &&
                  sourceRevisionInfo.rejectionReason && (
                    <p className="text-amber-900 font-medium italic mt-1 m-0 bg-white/90 p-2 rounded-lg border border-amber-200/80 text-[11px]">
                      Rejection Reason: "{sourceRevisionInfo.rejectionReason}"
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stepper Navigation Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 shadow-xs">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          {[
            { step: 1, title: "1. Customer Snapshot", icon: User },
            { step: 2, title: "2. Quotation Type", icon: Layers },
            { step: 3, title: "3. Product Specifications", icon: Zap },
            { step: 4, title: "4. Commercial Details", icon: DollarSign },
            { step: 5, title: "5. Review & Generate", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = currentStep === item.step;
            const isPassed = currentStep > item.step;

            return (
              <button
                key={item.step}
                onClick={() => {
                  if (
                    item.step < currentStep ||
                    (item.step === 2 && selectedCustomerId)
                  ) {
                    setCurrentStep(item.step);
                    scrollToWizardTop();
                  }
                }}
                className={`flex items-center gap-2 text-xs font-bold transition select-none cursor-pointer ${
                  isActive
                    ? "text-[#1d6fa4]"
                    : isPassed
                      ? "text-slate-700 hover:text-[#1d6fa4]"
                      : "text-slate-350 cursor-not-allowed"
                }`}
              >
                <div
                  className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-black border ${
                    isActive
                      ? "bg-[#1d6fa4] border-[#1d6fa4] text-white shadow-sm"
                      : isPassed
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                  }`}
                >
                  {isPassed ? (
                    <Check size={14} className="stroke-3" />
                  ) : (
                    item.step
                  )}
                </div>
                <span className="hidden sm:inline">{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Wizard Content Card */}
      <div className="mx-auto max-w-6xl w-full px-6 mt-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-6">
          {/* STEP 1: CUSTOMER SELECTION & SNAPSHOT */}

          {currentStep === 1 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-3 slide-in-from-right-3 duration-300 ease-out">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-black text-slate-900 m-0">
                    Step 1: Select Customer & Snapshot Details
                  </h3>
                  <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
                    Select a customer. Snapshot details auto-fill below and
                    remain editable.
                  </p>
                </div>

                {canGenerateDirectly && (
                  <button
                    onClick={() => router.push("/leads")}
                    className="px-3.5 py-2 bg-[#1d6fa4] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-[#165680] transition cursor-pointer"
                  >
                    <Plus size={15} /> Quick Register Customer
                  </button>
                )}
              </div>

              {/* Customer Search & Grid */}
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-3 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search by customer name, mobile number, or city..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-56 overflow-y-auto pr-1">
                  {filteredCustomers.map((cust) => {
                    const isSelected = selectedCustomerId === cust.id;
                    return (
                      <div
                        key={cust.id}
                        onClick={() => handleSelectCustomer(cust)}
                        className={`p-3.5 rounded-xl border transition cursor-pointer flex flex-col gap-1 select-none ${
                          isSelected
                            ? "bg-sky-50/70 border-[#1d6fa4] ring-1 ring-[#1d6fa4]"
                            : "bg-slate-50/50 border-slate-200 hover:border-slate-350 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-extrabold text-slate-900 text-xs truncate max-w-42.5"
                            title={cust.name}
                          >
                            {cust.name}
                          </span>
                          {isSelected && (
                            <Check
                              size={14}
                              className="text-[#1d6fa4] stroke-3"
                            />
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 font-semibold">
                          {cust.phone}
                        </span>
                        <span className="text-[10.5px] text-slate-400 font-medium truncate">
                          {cust.city} • {cust.address || "No address"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Editable Quotation Customer Snapshot Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0 flex items-center gap-1.5">
                    <User size={14} className="text-[#1d6fa4]" /> Editable
                    Quotation Snapshot Fields
                  </h4>

                  {/* Customer Type Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500 mr-1">
                      Customer Type:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCustomerTypeChange("Residential")}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                        customerType === "Residential"
                          ? "bg-[#1d6fa4] text-white shadow-xs"
                          : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      Residential
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCustomerTypeChange("Commercial")}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                        customerType === "Commercial"
                          ? "bg-[#1d6fa4] text-white shadow-xs"
                          : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      Commercial
                    </button>
                  </div>
                </div>

                {/* Additional Commercial Customer Fields */}
                {customerType === "Commercial" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-3.5 bg-sky-50/60 border border-sky-200/80 rounded-xl animate-in fade-in duration-150 mb-1">
                    <div className="flex flex-col gap-1 sm:col-span-2">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        Company / Business Name{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. M/s. HOTEL NORTH GATE"
                        className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={15}
                        value={gstNumber}
                        onChange={(e) =>
                          setGstNumber(e.target.value.toUpperCase())
                        }
                        placeholder="e.g. 33AAAAA0000A1Z5"
                        className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-mono font-bold uppercase outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        Contact Person Name{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={contactPersonName}
                        onChange={(e) => setContactPersonName(e.target.value)}
                        placeholder="e.g. Rajesh Kumar"
                        className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div>

                    {/* <div className="flex flex-col gap-1 sm:col-span-2">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        Designation <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={contactPersonDesignation}
                        onChange={(e) =>
                          setContactPersonDesignation(e.target.value)
                        }
                        placeholder="e.g. Purchase Manager / Managing Director"
                        className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div> */}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Quotation Number
                    </label>
                    <div className="px-3 py-2 border border-slate-200 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-between min-h-9.5">
                      <span>
                        {sourceRevisionInfo?.quotationNumber ||
                          "Generated on creation"}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
                        Automatic
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Submitted To (Customer Name)
                    </label>
                    <input
                      type="text"
                      value={submittedTo}
                      onChange={(e) => setSubmittedTo(e.target.value)}
                      placeholder="Customer / Business Name"
                      className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="customer@example.com"
                      className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Chennai"
                      className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                    />
                  </div>

                  {customerType !== "Commercial" && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={15}
                        value={gstNumber}
                        onChange={(e) =>
                          setGstNumber(e.target.value.toUpperCase())
                        }
                        placeholder="e.g. 33AAAAA0000A1Z5"
                        className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-mono font-bold uppercase outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700">
                      Full Installation Address
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Door No, Street Name, Landmark..."
                      className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4] resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 
              STEP 2: QUOTATION TYPE & AUTO TEMPLATE MATCHING
           */}
          {currentStep === 2 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-3 slide-in-from-right-3 duration-300 ease-out">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-sm font-black text-slate-900 m-0">
                  Step 2: Quotation Category, Variant & Product Model
                </h3>
                <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
                  Select the product architecture category. Assigned quotation
                  template is resolved automatically.
                </p>
              </div>

              {/* Category Options */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-extrabold text-slate-800">
                  Quotation Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      id: "Solar System",
                      title: "Solar Power Plant",
                      desc:
                        customerType === "Commercial"
                          ? "On Grid / Hybrid Commercial Power Plants"
                          : "On Grid / Off Grid / Hybrid",
                      icon: Sun,
                    },
                    ...(customerType === "Residential"
                      ? [
                          {
                            id: "Solar Water Pump",
                            title: "Solar Water Pump",
                            desc: "Submersible / Monoblock",
                            icon: Droplet,
                          },
                          {
                            id: "Solar Water Heater",
                            title: "Solar Water Heater",
                            desc: "ETC / FPC Solar Heaters",
                            icon: Zap,
                          },
                          {
                            id: "Solar Street Light",
                            title: "Solar Street Light",
                            desc: "All-in-One LED Poles",
                            icon: Lightbulb,
                          },
                        ]
                      : []),
                  ].map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = category === cat.id;
                    return (
                      <div
                        key={cat.id}
                        onClick={() => setCategory(cat.id as any)}
                        className={`p-4 rounded-xl border transition cursor-pointer flex flex-col gap-2 select-none ${
                          isSelected
                            ? "bg-sky-50/70 border-[#1d6fa4] ring-1 ring-[#1d6fa4]"
                            : "bg-slate-50/40 border-slate-200 hover:border-slate-350"
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center ${isSelected ? "bg-[#1d6fa4] text-white" : "bg-slate-100 text-slate-500"}`}
                        >
                          <Icon size={18} />
                        </div>
                        <span className="font-black text-xs text-slate-900">
                          {cat.title}
                        </span>
                        <span className="text-[10.5px] text-slate-400 font-semibold">
                          {cat.desc}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Grid Connection Variant (Only for Solar System) */}
              {category === "Solar System" && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-extrabold text-slate-800">
                    Grid Connection Variant
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "On Grid",
                        title: "Solar Power Plant - On Grid",
                        desc: "Net Metering grid-tied plant",
                      },
                      // ...(customerType === "Residential"
                      //   ? [
                      //       {
                      //         id: "Off Grid",
                      //         title: "Solar Power Plant - Off Grid",
                      //         desc: "Battery backup storage plant",
                      //       },
                      //     ]
                      //   : []),
                      {
                        id: "Hybrid",
                        title: "Solar Power Plant - Hybrid",
                        desc: "Grid-tied with battery backup",
                      },
                    ].map((v) => {
                      const isSelected = variant === v.id;

                      return (
                        <div
                          key={v.id}
                          onClick={() => setVariant(v.id as any)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer flex flex-col gap-1 select-none ${
                            isSelected
                              ? "bg-sky-50/70 border-[#1d6fa4] ring-1 ring-[#1d6fa4]"
                              : "bg-slate-50/40 border-slate-200 hover:border-slate-350"
                          }`}
                        >
                          <span className="font-black text-xs text-slate-900">
                            {v.title}
                          </span>
                          <span className="text-[10.5px] text-slate-400 font-semibold">
                            {v.desc}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Product Model Selector */}
              {/* <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-800">
                  Product Model Specification
                </label>
                <input
                  type="text"
                  value={productModel}
                  onChange={(e) => setProductModel(e.target.value)}
                  placeholder="e.g. 5.0 KW, 500 LPD ETC, 5 HP Submersible, 30W All-in-One"
                  className="px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                />
              </div> */}

              {/* Assigned Read-Only Template Card */}
              <div className="bg-sky-50/50 border border-sky-200 rounded-xl p-4 flex items-center justify-between select-none">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white border border-sky-200 text-[#1d6fa4] flex items-center justify-center shrink-0">
                    <FileText size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1d6fa4] block">
                      Auto-Assigned Quotation Template (Read-Only)
                    </span>
                    <span className="font-black text-xs text-slate-900 block mt-0.5">
                      {matchedTemplate
                        ? matchedTemplate.name
                        : "Default Fuji Solar Master Template"}
                    </span>
                    <span className="text-[10.5px] text-slate-400 font-semibold block mt-0.5">
                      {matchedTemplate
                        ? `${matchedTemplate.version} • Active Blueprint`
                        : "Standard category layout binding"}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-lg text-[10px] font-extrabold uppercase tracking-wider">
                  Assigned
                </span>
              </div>
            </div>
          )}

          {/* 
              STEP 3: DYNAMIC PRODUCT DETAILS (NEW PRISMA MODELS)
           */}
          {currentStep === 3 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-3 slide-in-from-right-3 duration-300 ease-out">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-sm font-black text-slate-900 m-0">
                  Step 3: {category} Product Specifications
                </h3>
                <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
                  Dynamically rendering fields mapped to strongly typed database
                  models.
                </p>
              </div>

              {/* ── Solar System Specific Form  */}
              {category === "Solar System" && (
                <div className="flex flex-col gap-5">
                  {/* Basic Details */}
                  <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                      Basic System Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          System Capacity{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={systemCapacity}
                          onChange={(e) => setSystemCapacity(e.target.value)}
                          placeholder="e.g. 50.0 KW"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      {customerType === "Residential" && (
                        <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Subsidy Scheme
                          </label>
                          <input
                            type="text"
                            value={subsidyScheme}
                            onChange={(e) => setSubsidyScheme(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                          />
                        </div>
                      )}
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Tariff
                        </label>
                        {/* <input
                          type="text"
                          value={tariff}
                          onChange={(e) => setTariff(e.target.value)}
                          placeholder="e.g. Domestic LT-1A / Commercial LT-2"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        /> */}
                        <select
                          value={tariff}
                          onChange={(e) => setTariff(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold outline-none cursor-pointer"
                        >
                          <option value="Domestic">Domestic</option>
                          <option value="Commercial">Commercial</option>
                          <option value="Industrial">Industrial</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          EB Consumer Number
                        </label>
                        <input
                          type="text"
                          value={ebNumber}
                          onChange={(e) => setEbNumber(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      {customerType === "Commercial" && (
                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Export Configuration{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={exportConfiguration}
                            onChange={(e) =>
                              setExportConfiguration(e.target.value as any)
                            }
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold outline-none cursor-pointer"
                          >
                            {/* <option value="Net Metering">Net Metering</option> */}
                            <option value="Z.E.D">Z.E.D</option>
                            <option value="NET FEED METERING">
                              NET FEED METERING
                            </option>
                          </select>
                        </div>
                      )}
                      {/* {customerType === "Commercial" &&
                        exportConfiguration === "Z.E.D" && (
                          <div>
                            <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                              Zero Export Device{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <select
                              value={zeroExportDevice}
                              onChange={(e) =>
                                setZeroExportDevice(e.target.value as any)
                              }
                              className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold outline-none cursor-pointer"
                            >
                              <option value="Included">Included</option>
                              <option value="Not Included">Not Included</option>
                            </select>
                          </div>
                        )} */}
                    </div>
                  </div>

                  {/* EB Sanction Load / Connection Upgrade Section */}
                  <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0 flex items-center gap-1.5">
                        <Zap size={14} className="text-[#1d6fa4]" /> EB Sanction
                        Load / Connection Upgrade
                      </h4>
                      {/* <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500">
                          Upgrade Required:
                        </span>
                        <button
                          type="button"
                          onClick={() => setEbSanctionUpgradeRequired(false)}
                          className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                            !ebSanctionUpgradeRequired
                              ? "bg-slate-700 text-white shadow-xs"
                              : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => setEbSanctionUpgradeRequired(true)}
                          className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                            ebSanctionUpgradeRequired
                              ? "bg-[#1d6fa4] text-white shadow-xs"
                              : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          Yes
                        </button>
                      </div> */}
                    </div>

                    {/* {ebSanctionUpgradeRequired && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/60 animate-in fade-in duration-150">
                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Current EB Sanctioned Load (kW){" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={currentEbSanctionedLoad}
                            onChange={(e) =>
                              setCurrentEbSanctionedLoad(
                                e.target.value
                                  ? parseFloat(e.target.value)
                                  : "",
                              )
                            }
                            placeholder="e.g. 2"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold mt-1"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Required EB Sanctioned Load (kW){" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={requiredEbSanctionedLoad}
                            onChange={(e) =>
                              setRequiredEbSanctionedLoad(
                                e.target.value
                                  ? parseFloat(e.target.value)
                                  : "",
                              )
                            }
                            placeholder="e.g. 6"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold mt-1"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Approximate Upgrade Fee (₹){" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={sanctionLoadUpgradeFee}
                            onChange={(e) =>
                              setSanctionLoadUpgradeFee(
                                e.target.value
                                  ? parseFloat(e.target.value)
                                  : "",
                              )
                            }
                            placeholder="e.g. 15000"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold mt-1"
                          />
                        </div>
                      </div>
                    )} */}

                    {/* EB Sanction Notes (Table 3.0 Footer Row) */}
                    <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0 flex items-center gap-1.5">
                        <Zap size={14} className="text-[#1d6fa4]" /> EB Sanction
                        Notes (Summary Table Row)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Left Column Notes (Note: ...)
                          </label>
                          <input
                            type="text"
                            value={ebSanctionLeft}
                            onChange={(e) => setEbSanctionLeft(e.target.value)}
                            placeholder="e.g. EB sanction load 5kw"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold mt-1"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                            Right Column Notes
                          </label>
                          <input
                            type="text"
                            value={ebSanctionRight}
                            onChange={(e) => setEbSanctionRight(e.target.value)}
                            placeholder="e.g. NO"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Project Summary */}
                  <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                      Project Technical Summary (3.0)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Module Technology
                        </label>
                        <input
                          type="text"
                          value={moduleTechnology}
                          onChange={(e) => setModuleTechnology(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Mounting Structure Technology
                        </label>
                        <input
                          type="text"
                          value={mountingStructureTechnology}
                          onChange={(e) =>
                            setMountingStructureTechnology(e.target.value)
                          }
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Project Type
                        </label>
                        <input
                          type="text"
                          value={projectType}
                          onChange={(e) => setProjectType(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Required Space (Sq. Ft.)
                        </label>
                        <input
                          type="text"
                          value={requiredSpace}
                          onChange={(e) => setRequiredSpace(e.target.value)}
                          placeholder="e.g. 300 Sq. Ft."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 ">
                          Scheme / Direct
                        </label>
                        {/* <select
                          value={schemeType}
                          onChange={(e) => setSchemeType(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-bold text-slate-900 outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                        >
                          <option value="Direct - Net Metering">
                            Direct - Net Metering
                          </option>
                          <option value="PM Surya Ghar Muft Bijli Yojana">
                            PM Surya Ghar Muft Bijli Yojana
                          </option>
                          <option value="Central Subsidy">
                            Central Subsidy
                          </option>
                          <option value="State Subsidy">State Subsidy</option>
                          <option value="Direct - Captive">
                            Direct - Captive
                          </option>
                          {schemeType &&
                            ![
                              "Direct - Net Metering",
                              "PM Surya Ghar Muft Bijli Yojana",
                              "Central Subsidy",
                              "State Subsidy",
                              "Direct - Captive",
                            ].includes(schemeType) && (
                              <option value={schemeType}>{schemeType}</option>
                            )}
                        </select> */}
                        <input
                          type="text"
                          value={schemeType}
                          onChange={(e) => setSchemeType(e.target.value)}
                          placeholder="e.g. Direct net metering."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Reference / Project Note (3.0)
                        </label>
                        <input
                          type="text"
                          value={reference}
                          onChange={(e) => setReference(e.target.value)}
                          placeholder="e.g. Need to raise EB sanction load from 2 KW to 6 KW Approx. Fees – Rs. 15,000/-"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BATTERY / BACKUP SYSTEM (ONLY for Off Grid & Hybrid) */}
                  {/* {(variant === "Off Grid" || variant === "Hybrid") && ( */}
                  {variant === "Off Grid" && (
                    <div className="bg-amber-50/50 border border-amber-250 rounded-xl p-4 flex flex-col gap-3">
                      <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider m-0 flex items-center gap-1.5">
                        <BatteryCharging size={14} className="text-amber-700" />{" "}
                        BATTERY / BACKUP SYSTEM ({variant})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Battery Make
                          </label>
                          <input
                            type="text"
                            value={batteryMake}
                            onChange={(e) => setBatteryMake(e.target.value)}
                            placeholder="e.g. DEYE / Exide / Luminous"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Battery Description / Capacity
                          </label>
                          <input
                            type="text"
                            value={batteryDescription}
                            onChange={(e) =>
                              setBatteryDescription(e.target.value)
                            }
                            placeholder="e.g. 5 KWH With Accessories"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Battery Quantity
                          </label>
                          <input
                            type="number"
                            value={batteryQuantity}
                            onChange={(e) =>
                              setBatteryQuantity(
                                parseInt(e.target.value, 10) || 1,
                              )
                            }
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Client Scope & Warranties */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                        COMPANY&apos;S SCOPE OF WORK
                      </h4>
                      <div className="flex flex-col gap-2.5">
                        {/* 1. AC Cables */}
                        <div className="flex items-center justify-between gap-3 p-2 bg-white rounded-lg border border-slate-200/80">
                          <span className="text-[11.5px] font-bold text-slate-700">
                            1. AC Cables from Power Room to Inverter Location
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setAcCableScope(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                acCableScope
                                  ? "bg-[#1d6fa4] text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setAcCableScope(false)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                !acCableScope
                                  ? "bg-slate-700 text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* 2. Government Approval */}
                        <div className="flex items-center justify-between gap-3 p-2 bg-white rounded-lg border border-slate-200/80">
                          <span className="text-[11.5px] font-bold text-slate-700">
                            2. Any other Government Approval / Clearance if
                            Required
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setGovtApprovalScope(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                govtApprovalScope
                                  ? "bg-[#1d6fa4] text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setGovtApprovalScope(false)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                !govtApprovalScope
                                  ? "bg-slate-700 text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* 3. Civil Works */}
                        <div className="flex items-center justify-between gap-3 p-2 bg-white rounded-lg border border-slate-200/80">
                          <span className="text-[11.5px] font-bold text-slate-700">
                            3. Any Civil Works
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setCivilWorkScope(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                civilWorkScope
                                  ? "bg-[#1d6fa4] text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setCivilWorkScope(false)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                !civilWorkScope
                                  ? "bg-slate-700 text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* 4. Wi-Fi Provisions */}
                        <div className="flex items-center justify-between gap-3 p-2 bg-white rounded-lg border border-slate-200/80">
                          <span className="text-[11.5px] font-bold text-slate-700">
                            4. Wi-Fi Provisions near Inverter
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setWifiScope(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                wifiScope
                                  ? "bg-[#1d6fa4] text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setWifiScope(false)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                !wifiScope
                                  ? "bg-slate-700 text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* 5. Unloading & Space Allocation */}
                        <div className="flex items-center justify-between gap-3 p-2 bg-white rounded-lg border border-slate-200/80">
                          <span className="text-[11.5px] font-bold text-slate-700">
                            5. Unloading &amp; Space Allocation
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setUnloadingScope(true)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                unloadingScope
                                  ? "bg-[#1d6fa4] text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setUnloadingScope(false)}
                              className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                                !unloadingScope
                                  ? "bg-slate-700 text-white shadow-xs"
                                  : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                        System Warranty Guarantees
                      </h4>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Module Product Warranty
                        </label>
                        <input
                          type="text"
                          value={moduleProductWarranty}
                          onChange={(e) =>
                            setModuleProductWarranty(e.target.value)
                          }
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Performance Warranty
                        </label>
                        <input
                          type="text"
                          value={modulePerformanceWarranty}
                          onChange={(e) =>
                            setModulePerformanceWarranty(e.target.value)
                          }
                          placeholder="e.g. 25 Years Linear Power Output Warranty"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Inverter Warranty
                        </label>
                        <input
                          type="text"
                          value={inverterWarranty}
                          onChange={(e) => setInverterWarranty(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Solar Water Pump Specific Form ────────────────────────── */}
              {category === "Solar Water Pump" && (
                <div className="flex flex-col gap-5">
                  <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                      Solar Water Pump Technical Specifications
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Pump Capacity & HP
                        </label>
                        <input
                          type="text"
                          value={pumpCapacity}
                          onChange={(e) => setPumpCapacity(e.target.value)}
                          placeholder="e.g. 5 HP"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Pump Head / Height
                        </label>
                        <input
                          type="text"
                          value={pumpHead}
                          onChange={(e) => setPumpHead(e.target.value)}
                          placeholder="e.g. 550 ft"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Phase Connection
                        </label>
                        <select
                          value={phaseConnection}
                          onChange={(e) => setPhaseConnection(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        >
                          <option value="3 Phase">3 Phase</option>
                          <option value="1 Phase">1 Phase</option>
                        </select>
                      </div>
                      {/* <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Water Pump Quantity
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={pumpQuantity}
                          onChange={(e) =>
                            setPumpQuantity(
                              Math.max(1, parseInt(e.target.value, 10) || 1),
                            )
                          }
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Solar Panel Rating (Wp)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={panelWattage}
                          onChange={(e) => {
                            const w = Math.max(
                              0,
                              parseInt(e.target.value, 10) || 0,
                            );
                            setPanelWattage(w);
                            setPvModuleCapacity(`${w * panelQuantity} Wp`);
                          }}
                          placeholder="e.g. 615"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Solar Panel Quantity (Nos)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={panelQuantity}
                          onChange={(e) => {
                            const q = Math.max(
                              1,
                              parseInt(e.target.value, 10) || 1,
                            );
                            setPanelQuantity(q);
                            setPvModuleCapacity(`${panelWattage * q} Wp`);
                          }}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Total Panel Capacity [Calculated]
                        </label>
                        <input
                          type="text"
                          value={`${panelWattage * panelQuantity} Wp (${panelWattage}Wp × ${panelQuantity} Nos)`}
                          readOnly
                          className="w-full px-3 py-1.5 border border-slate-200 bg-sky-50 rounded-lg text-xs font-black text-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Controller & PCU Type
                        </label>
                        <input
                          type="text"
                          value={controllerType}
                          onChange={(e) => setControllerType(e.target.value)}
                          placeholder="e.g. SYNCHRONIZE PCU (FUJI) with EB Option"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          G.I. Structure Height
                        </label>
                        <input
                          type="text"
                          value={giStructureHeight}
                          onChange={(e) => setGiStructureHeight(e.target.value)}
                          placeholder="e.g. 3–5 ft"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          G.I. Structure Sets (Quantity)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={giStructureSets}
                          onChange={(e) =>
                            setGiStructureSets(
                              Math.max(1, parseInt(e.target.value, 10) || 1),
                            )
                          }
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div> */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Civil Work & Plumbing Scope
                        </label>
                        {/* <select
                          value={civilPlumbingChoice}
                          onChange={(e) => {
                            const choice = e.target.value;
                            setCivilPlumbingChoice(choice);
                            setCivilScope(choice);
                            setPlumbingScope(choice);
                          }}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        >
                          <option value="Including">
                            Including (Foundation & Pipes Included)
                          </option>
                          <option value="Not Included">
                            Not Included (Customer Scope)
                          </option>
                        </select> */}
                        <input
                          type="text"
                          value={civilPlumbingChoice}
                          onChange={(e) => {
                            // const choice = e.target.value;
                            setCivilPlumbingChoice(e.target.value);
                            setCivilScope(e.target.value);
                            setPlumbingScope(e.target.value);
                          }}
                          placeholder="e.g. Including (Foundation & Pipes Included)"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Time Required
                        </label>
                        <input
                          type="text"
                          value={timeRequired}
                          onChange={(e) => setTimeRequired(e.target.value)}
                          placeholder="e.g. 3–5 Days from receipt of advance"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Space Required (Sq. Ft.)
                        </label>
                        <input
                          type="text"
                          value={spaceRequired}
                          onChange={(e) => setSpaceRequired(e.target.value)}
                          placeholder="e.g. 300 sq ft"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ── General Technical Specifications ── */}
                  <QuotationComponentsEditor
                    category={category}
                    variant={variant}
                    components={componentsList}
                    onChange={(updated) => setComponentsList(updated)}
                    panelBrand="Waaree / Vikram"
                    panelWattage={panelWattage}
                    panelQuantity={panelQuantity}
                    pvModuleCapacity={`${panelWattage * panelQuantity} Wp`}
                    pumpCapacity={pumpCapacity}
                    pumpType={pumpType}
                    giStructureHeight={giStructureHeight}
                  />
                </div>
              )}

              {/* ── Solar Water Heater Specific Form */}
              {/* ── Solar Water Heater Technical Specifications Form  */}
              {category === "Solar Water Heater" && (
                <div className="flex flex-col gap-5">
                  {/* 1. SYSTEM PARAMETERS */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                      1. System Parameters
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Capacity of Tanks (LPD)
                        </label>
                        <input
                          type="number"
                          value={capacityLpd}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            setCapacityLpd(val);
                            if (val === 500) {
                              setNumberOfTubes("38 Nos.");
                              setBackupHeater(
                                "5 KW With thermostat control 230V AC Per 500 LPD",
                              );
                              setTubeDimensions("58 X 1800 mm");
                              setTubeLength("1800 ± 5 mm. / 2100 mm");
                              setTankDiameter("480 mm. / 520 mm");
                              setSpaceRequired(
                                "Length- 13 feet, width - 7 feet / 9 ft X 8 ft",
                              );
                              setInnerTankMaterial("GLASS LINE");
                              setOuterTankMaterial(
                                "Pure 316L & 304L Grade Stainless Steel",
                              );
                              setOuterFinishColor("Powder coated");
                              setInsulation("PUF 40-50mm.");
                              setStandFrame(
                                "Fabricated powder coated section with Mild steel",
                              );
                            }
                          }}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Water Heater Type
                        </label>
                        <input
                          type="text"
                          value={waterHeaterType}
                          onChange={(e) => setWaterHeaterType(e.target.value)}
                          placeholder="e.g. Cylindrical – horizontally assembled."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      {/* <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Collector Type
                        </label>
                        <input
                          type="text"
                          value={collectorType}
                          onChange={(e) => setCollectorType(e.target.value)}
                          placeholder="e.g. Evacuated Tube Collector (ETC)"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div> */}
                    </div>
                  </div>

                  {/* 2. STORAGE TANK SPECIFICATIONS */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                      2. Storage Tank Specifications
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Inner Tank Material
                        </label>
                        <input
                          type="text"
                          value={innerTankMaterial}
                          onChange={(e) => setInnerTankMaterial(e.target.value)}
                          placeholder="e.g. GLASS LINE"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Outer Cladding Material
                        </label>
                        <input
                          type="text"
                          value={outerTankMaterial}
                          onChange={(e) => setOuterTankMaterial(e.target.value)}
                          placeholder="e.g. Pure 316L & 304L Grade Stainless Steel"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Outer Finish Color
                        </label>
                        <input
                          type="text"
                          value={outerFinishColor}
                          onChange={(e) => setOuterFinishColor(e.target.value)}
                          placeholder="e.g. Powder coated"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Tank Supports (Stand Frame)
                        </label>
                        <input
                          type="text"
                          value={standFrame}
                          onChange={(e) => setStandFrame(e.target.value)}
                          placeholder="e.g. Fabricated powder coated section with Mild steel"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Tank Diameter
                        </label>
                        <input
                          type="text"
                          value={tankDiameter}
                          onChange={(e) => setTankDiameter(e.target.value)}
                          placeholder="e.g. 480 mm. / 520 mm"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Insulation
                        </label>
                        <input
                          type="text"
                          value={insulation}
                          onChange={(e) => setInsulation(e.target.value)}
                          placeholder="e.g. PUF 40-50mm."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Tank Testing
                        </label>
                        <input
                          type="text"
                          value={tankTesting}
                          onChange={(e) => setTankTesting(e.target.value)}
                          placeholder="e.g. Factory pressure tested for normal systems is at 1 Kg/Cm²"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Normal Working Pressure
                        </label>
                        <input
                          type="text"
                          value={workingPressure}
                          onChange={(e) => setWorkingPressure(e.target.value)}
                          placeholder="e.g. Less than 0.3 kg / Cm²"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Rated Pressure
                        </label>
                        <input
                          type="text"
                          value={ratedPressure}
                          onChange={(e) => setRatedPressure(e.target.value)}
                          placeholder="e.g. 0.1 Mpa. (1.kg / Cm²)"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. EVACUATED TUBE SPECIFICATIONS */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                      3. Evacuated Tube Specifications
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Number of Tubes
                        </label>
                        <input
                          type="text"
                          value={numberOfTubes}
                          onChange={(e) => setNumberOfTubes(e.target.value)}
                          placeholder="e.g. 38 Nos."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Evacuated Tube Dimensions
                        </label>
                        <input
                          type="text"
                          value={tubeDimensions}
                          onChange={(e) => setTubeDimensions(e.target.value)}
                          placeholder="e.g. 58 X 1800 mm"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Total Tube Length
                        </label>
                        <input
                          type="text"
                          value={tubeLength}
                          onChange={(e) => setTubeLength(e.target.value)}
                          placeholder="e.g. 1800 ± 5 mm. / 2100 mm"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Tube Selective Coating
                        </label>
                        <input
                          type="text"
                          value={selectiveCoating}
                          onChange={(e) => setSelectiveCoating(e.target.value)}
                          placeholder="e.g. Graded AL-N with Copper under coating."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Glass Tube Construction
                        </label>
                        <input
                          type="text"
                          value={glassTubeConstruction}
                          onChange={(e) =>
                            setGlassTubeConstruction(e.target.value)
                          }
                          placeholder="e.g. Two Concentric Borosilicate Glass Tubes."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Solar Absorbance
                        </label>
                        <input
                          type="text"
                          value={solarAbsorbance}
                          onChange={(e) => setSolarAbsorbance(e.target.value)}
                          placeholder="e.g. >0.93."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Solar Emittance (at 80°C)
                        </label>
                        <input
                          type="text"
                          value={solarEmittance}
                          onChange={(e) => setSolarEmittance(e.target.value)}
                          placeholder="e.g. <0.06."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Vacuum Evacuation
                        </label>
                        <input
                          type="text"
                          value={vacuumPressure}
                          onChange={(e) => setVacuumPressure(e.target.value)}
                          placeholder="e.g. 5 X 10-3 Pa."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Stagnation Temperature
                        </label>
                        <input
                          type="text"
                          value={stagnationTemperature}
                          onChange={(e) =>
                            setStagnationTemperature(e.target.value)
                          }
                          placeholder="e.g. < 300 Deg.C."
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. BACK-UP HEATER SPECIFICATIONS (OPTIONAL) */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                        4. Back-up Heater
                      </h4>
                      {/* <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={enableBackupHeater}
                          onChange={(e) =>
                            setEnableBackupHeater(e.target.checked)
                          }
                          className="w-4 h-4 text-[#1d6fa4] rounded focus:ring-[#1d6fa4] border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-800">
                          Include Electrical Backup Heater
                        </span>
                      </label> */}
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 pt-2 border-t border-slate-200/80 animate-in fade-in duration-150">
                      {/* <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Backup Heater Specification
                          </label>
                          <input
                            type="text"
                            value={backupHeater}
                            onChange={(e) => setBackupHeater(e.target.value)}
                            placeholder="e.g. 5 KW With thermostat control 230V AC Per 500 LPD"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700">
                            Heating Coil Material
                          </label>
                          <input
                            type="text"
                            value={heatingCoil}
                            onChange={(e) => setHeatingCoil(e.target.value)}
                            placeholder="e.g. Copper Heating Element"
                            className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                          />
                        </div> */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Heating Coil Rating (KW)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={heatingCoilKw}
                          onChange={(e) =>
                            setHeatingCoilKw(parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. SPACE OCCUPANCY */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                      5. Space Occupancy & Site Installation
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Space Occupancy
                        </label>
                        <input
                          type="text"
                          value={spaceRequired}
                          onChange={(e) => setSpaceRequired(e.target.value)}
                          placeholder="e.g. Length- 13 feet, width - 7 feet / 9 ft X 8 ft"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Delivery & Logistics Scope
                        </label>
                        <input
                          type="text"
                          value={deliveryTerms}
                          onChange={(e) => setDeliveryTerms(e.target.value)}
                          placeholder="e.g. Delivery within 5 business days"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 6. CHARGES SCOPE, PLUMBING & WARRANTY TERMS */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#1d6fa4]"></span>
                      6. Client&apos;s Scope of Work, Delivery & Warranty Terms
                    </h4>
                    <p className="text-[11px] text-slate-500 m-0">
                      Specify terms, inclusions, or charge descriptions for
                      quotation document generation. (Descriptive fields;
                      excluded from commercial pricing calculations).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Transportation Charges
                        </label>
                        <input
                          type="text"
                          value={transportationCharge}
                          onChange={(e) =>
                            setTransportationCharge(e.target.value)
                          }
                          placeholder="e.g. ₹1,500 inclusive / Included in quoted price"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Installation Charges
                        </label>
                        <input
                          type="text"
                          value={installationCharge}
                          onChange={(e) =>
                            setInstallationCharge(e.target.value)
                          }
                          placeholder="e.g. ₹2,000 inclusive of labor / Included"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Packing and Forwarding Charges
                        </label>
                        <input
                          type="text"
                          value={packingAndForwardingCharge}
                          onChange={(e) =>
                            setPackingAndForwardingCharge(e.target.value)
                          }
                          placeholder="e.g. Included in the quoted price"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700">
                          Lifting and Site Handling Labor Charges
                        </label>
                        <input
                          type="text"
                          value={liftingAndSiteHandlingLaborCharges}
                          onChange={(e) =>
                            setLiftingAndSiteHandlingLaborCharges(
                              e.target.value,
                            )
                          }
                          placeholder="e.g. ₹750 inclusive / Customer Scope"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-slate-700">
                          Necessary Plumbing Works
                        </label>
                        <input
                          type="text"
                          value={necessaryPlumingWorks}
                          onChange={(e) =>
                            setNecessaryPlumingWorks(e.target.value)
                          }
                          placeholder="e.g. Necessary plumbing works included up to the specified connection point"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-slate-700">
                          Water Heater Warranty
                        </label>
                        <input
                          type="text"
                          value={waterHeaterWarranty}
                          onChange={(e) => {
                            setWaterHeaterWarranty(e.target.value);
                            setWarranty(e.target.value);
                          }}
                          placeholder="e.g. 5 Years System Warranty"
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1d6fa4]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Solar Street Light Specific Form  */}
              {category === "Solar Street Light" && (
                <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                    Street Light Technical Parameters
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Lumens Rating
                      </label>
                      <input
                        type="number"
                        value={lumens}
                        onChange={(e) =>
                          setLumens(parseInt(e.target.value, 10) || 0)
                        }
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        LED Wattage (W)
                      </label>
                      <input
                        type="number"
                        value={pvPanelWattage}
                        onChange={(e) =>
                          setPvPanelWattage(parseInt(e.target.value, 10) || 0)
                        }
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    {/* <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        PV Panel Wattage (W)
                      </label>
                      <input
                        type="number"
                        value={pvPanelWattage}
                        onChange={(e) =>
                          setPvPanelWattage(parseInt(e.target.value, 10) || 0)
                        }
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div> */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Solar Panel Type / Technology
                      </label>
                      <input
                        type="text"
                        value={pvPanelType}
                        onChange={(e) => setPvPanelType(e.target.value)}
                        placeholder="e.g. Mono, Polycrystalline, Mono PERC"
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Pole Height
                      </label>
                      <input
                        type="text"
                        value={poleHeight}
                        onChange={(e) => setPoleHeight(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Autonomy Days
                      </label>
                      <input
                        type="number"
                        value={autonomyDays}
                        onChange={(e) =>
                          setAutonomyDays(parseInt(e.target.value, 10) || 0)
                        }
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Battery Specs
                      </label>
                      <input
                        type="text"
                        value={batterySpecs}
                        onChange={(e) => setBatterySpecs(e.target.value)}
                        placeholder="e.g. LiFePO4 - 3.2V / 50Ah"
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Battery Life
                      </label>
                      <input
                        type="text"
                        value={batteryLife}
                        onChange={(e) => setBatteryLife(e.target.value)}
                        placeholder="e.g. 8 - 12 Years"
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        LED Life Span
                      </label>
                      <input
                        type="text"
                        value={ledLife}
                        onChange={(e) => setLedLife(e.target.value)}
                        placeholder="e.g. 50,000 Hours"
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700">
                        Warranty
                      </label>
                      <input
                        type="text"
                        value={warranty}
                        onChange={(e) => setWarranty(e.target.value)}
                        placeholder="e.g. 3 Years / 5 Years"
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Quotation Components Editor (Phase 2)  */}
              {category === "Solar System" && (
                <QuotationComponentsEditor
                  category={category}
                  variant={variant}
                  components={componentsList}
                  onChange={(updated) => setComponentsList(updated)}
                  panelBrand={moduleTechnology}
                  panelWattage={540}
                  panelQuantity={10}
                  inverterBrand="Growatt / Solis"
                  inverterModel="MIN 5000TL-X"
                  structureType={mountingStructureTechnology}
                  batteryMake={batteryMake}
                  batteryDescription={batteryDescription}
                  batteryQuantity={batteryQuantity}
                  systemCapacity={systemCapacity}
                  pumpCapacity={pumpCapacity}
                  pumpType={pumpType}
                  pvModuleCapacity={pvModuleCapacity}
                  giStructureHeight={giStructureHeight}
                />
              )}

              {/* ── Quotation Timeline Editor (Phase 3) */}
              {category === "Solar System" && (
                <QuotationTimelineEditor
                  category={category}
                  variant={variant}
                  timelines={timelinesList}
                  onChange={(updated) => setTimelinesList(updated)}
                />
              )}
            </div>
          )}

          {/* 
              STEP 4: COMMERCIAL DETAILS & AUTOMATIC TOTALS
           */}
          {currentStep === 4 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-3 slide-in-from-right-3 duration-300 ease-out">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-sm font-black text-slate-900 m-0">
                  Step 4: Commercial Details & Pricing Structure
                </h3>
                <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
                  Enter financial parameters. Total commercial amount calculates
                  automatically.
                </p>
              </div>

              {/* Pricing breakdown controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {category === "Solar System" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Final Quoted Amount (Including GST) (₹) *
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={finalQuotedAmount}
                        onChange={(e) =>
                          setFinalQuotedAmount(
                            Math.max(0, parseFloat(e.target.value) || 0),
                          )
                        }
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Nos. (Commercial Offer Quantity) *
                      </label>
                      <input
                        type="text"
                        value={nos}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNos(val);
                          const parsed = parseInt(val, 10);
                          if (!isNaN(parsed) && parsed > 0) {
                            setQuantity(parsed);
                          }
                        }}
                        placeholder="01"
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Taxable Amount / Amount Before GST (₹) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.subtotal}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Rate per KW (Ex-Tax) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.ratePerKw}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                  </>
                ) : category === "Solar Water Pump" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Final Quoted Amount (₹) [GST Incl.]
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={finalQuotedAmount}
                        onChange={(e) =>
                          setFinalQuotedAmount(
                            Math.max(0, parseFloat(e.target.value) || 0),
                          )
                        }
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Calculated Amount Excl. GST (₹) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.subtotal}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Installed Capacity Wp [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={pvModuleCapacity || "4.8 KW"}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                  </>
                ) : category === "Solar Street Light" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Final Quotation Amount (₹) [GST Incl.]
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={finalQuotedAmount}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            parseFloat(e.target.value) || 0,
                          );
                          setFinalQuotedAmount(val);
                          setUnitPrice(val / (quantity || 1));
                        }}
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Quantity (No. of Units)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={quantity}
                        onChange={(e) => {
                          const qVal = Math.max(
                            1,
                            parseInt(e.target.value, 10) || 1,
                          );
                          setQuantity(qVal);
                          setUnitPrice(finalQuotedAmount / qVal);
                        }}
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Derived Unit Rate (₹) [GST Excl.] [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={formatRupees(
                          quantity > 0
                            ? Math.round(activeCommercial.subtotal / quantity)
                            : 0,
                        )}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-sky-50 rounded-xl text-xs font-black text-[#1d6fa4] outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Calculated Base Amount Excl. GST (₹) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.subtotal}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                  </>
                ) : category === "Solar Water Heater" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Unit Price (₹) [GST Incl.]
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={unitPrice}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            parseFloat(e.target.value) || 0,
                          );
                          setUnitPrice(val);
                          setFinalQuotedAmount(val * (quantity || 1));
                        }}
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Quantity (No. of Units)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={quantity}
                        onChange={(e) => {
                          const qVal = Math.max(
                            1,
                            parseInt(e.target.value, 10) || 1,
                          );
                          setQuantity(qVal);
                          setFinalQuotedAmount(unitPrice * qVal);
                        }}
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Total Quotation Amount (₹) [GST Incl.]
                      </label>
                      <input
                        type="text"
                        value={formatRupees(unitPrice * (quantity || 1))}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-sky-50 rounded-xl text-xs font-black text-[#1d6fa4] outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Calculated Base Amount Excl. GST (₹) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.subtotal}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Final Quoted Amount (₹) [GST Incl.]
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={finalQuotedAmount}
                        onChange={(e) =>
                          setFinalQuotedAmount(
                            Math.max(0, parseFloat(e.target.value) || 0),
                          )
                        }
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(
                            Math.max(1, parseInt(e.target.value, 10) || 1),
                          )
                        }
                        className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Calculated Amount Excl. GST (₹) [Read-Only]
                      </label>
                      <input
                        type="text"
                        value={activeCommercial.formatted.subtotal}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none"
                      />
                    </div>
                  </>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">
                    GST Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={gst}
                    onChange={(e) =>
                      setGst(
                        Math.min(
                          100,
                          Math.max(0, parseFloat(e.target.value) || 0),
                        ),
                      )
                    }
                    className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">
                    Offer Validity
                  </label>
                  <input
                    type="text"
                    value={offerValidity}
                    onChange={(e) => setOfferValidity(e.target.value)}
                    placeholder="15 Days"
                    className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4]"
                  />
                </div>
              </div>

              {/* Optional Government Subsidy Section (Available for All Product Categories) */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={applySubsidy}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setApplySubsidy(checked);
                        if (!checked) {
                          setSubsidyScheme("");
                          setSubsidyAmount(0);
                        } else if (!subsidyScheme) {
                          setSubsidyScheme("PM Surya Ghar Muft Bijli Yojana");
                          setSubsidyAmount(78000);
                        }
                      }}
                      className="w-4 h-4 text-[#1d6fa4] rounded focus:ring-[#1d6fa4] border-slate-300"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Apply Government Subsidy
                    </span>
                  </label>
                  <span className="text-[10.5px] text-slate-500 font-medium">
                    (Informational benefit credited directly to customer&apos;s
                    bank account)
                  </span>
                </div>

                {applySubsidy && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 animate-in fade-in duration-150">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Subsidy Scheme Name
                      </label>
                      <input
                        type="text"
                        value={subsidyScheme}
                        onChange={(e) => setSubsidyScheme(e.target.value)}
                        placeholder="e.g. PM Surya Ghar Muft Bijli Yojana / State Agri Subsidy"
                        className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4] bg-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        Subsidy Amount (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={subsidyAmount}
                        onChange={(e) =>
                          setSubsidyAmount(
                            Math.max(0, parseFloat(e.target.value) || 0),
                          )
                        }
                        placeholder="78000"
                        className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-[#1d6fa4] bg-white text-emerald-700 font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Bank Loan Selection */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                    Bank Loan Facility
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium m-0">
                    Include Bank Loan indicator in Payment Terms section
                    (&quot;Bank loan: Yes&quot; or &quot;No&quot;).
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setBankLoan(false)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                      !bankLoan
                        ? "bg-slate-700 text-white shadow-xs"
                        : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => setBankLoan(true)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer select-none ${
                      bankLoan
                        ? "bg-[#1d6fa4] text-white shadow-xs"
                        : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Yes
                  </button>
                </div>
              </div>

              {/* ROI & SAVINGS PROJECTIONS (STEP 4) */}
              {category === "Solar System" && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider m-0">
                        ROI & Savings Projections
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium m-0">
                        Financial return on investment calculated from system
                        capacity and commercial terms.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {/* Daily Generation per kW (Units) (Agent Input / Editable) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Daily Generation per kW (Units) *
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={dailyGenerationPerKw}
                        onChange={(e) =>
                          setDailyGenerationPerKw(
                            e.target.value !== ""
                              ? parseFloat(e.target.value)
                              : "",
                          )
                        }
                        placeholder="5.0"
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>

                    {/* Annual Solar Generation (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Annual Solar Generation
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.annualSolarGeneration}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none select-none"
                      />
                    </div>

                    {/* Energy Rate per Unit (Agent Input / Editable) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Energy Rate per Unit (₹/Unit) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={energyRatePerAnnum}
                        onChange={(e) =>
                          setEnergyRatePerAnnum(
                            e.target.value !== ""
                              ? parseFloat(e.target.value)
                              : "",
                          )
                        }
                        placeholder="8.50"
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>

                    {/* Estimated Annual Savings (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Estimated Annual Savings
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.annualSavings}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-emerald-700 outline-none select-none"
                      />
                    </div>

                    {/* Life Savings (20 Years) (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Life Savings (20 Years)
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.lifeSavings}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-emerald-700 outline-none select-none"
                      />
                    </div>

                    {/* Amount Before GST (Calculated / Read-Only) */}
                    {/* <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Amount Before GST
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.amountBeforeGST}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none select-none"
                      />
                    </div> */}

                    {/* Government Subsidy (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Government Subsidy
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.subsidyAmount}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-emerald-700 outline-none select-none"
                      />
                    </div>

                    {/* Effective Investment (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Effective Investment
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.effectiveInvestment}
                        readOnly
                        className="px-3 py-2 border border-slate-200 bg-slate-100/80 rounded-xl text-xs font-black text-slate-900 outline-none select-none"
                      />
                    </div>

                    {/* Forecasted Payback (Calculated / Read-Only) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Forecasted Payback
                      </label>
                      <input
                        type="text"
                        value={activeRoi.formatted.paybackPeriod}
                        readOnly
                        className="px-3 py-2 border border-sky-300 bg-sky-50 rounded-xl text-xs font-black text-[#1d6fa4] outline-none select-none"
                      />
                    </div>

                    {/* Required Space (sq.ft) (Agent Input / Editable) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Required Space (sq.ft)
                      </label>
                      <input
                        type="text"
                        value={requiredSpace}
                        onChange={(e) => {
                          setRequiredSpace(e.target.value);
                          setIsSpaceUserOverridden(true);
                        }}
                        placeholder="150"
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>

                    {/* EB Bill Frequency */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        EB Bill Frequency
                      </label>
                      <select
                        value={ebBillFrequency}
                        onChange={(e) =>
                          setEbBillFrequency(e.target.value as any)
                        }
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-900"
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Bimonthly">Bimonthly</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Annually">Annually</option>
                      </select>
                    </div>

                    {/* EB Bill Before Solar (per bill) - Residential Only */}
                    {customerType !== "Commercial" && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          EB Bill Before Solar (per bill)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={ebBillBeforeSolar}
                          onChange={(e) =>
                            setEbBillBeforeSolar(
                              e.target.value !== ""
                                ? parseFloat(e.target.value)
                                : "",
                            )
                          }
                          placeholder="11000"
                          className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                        />
                      </div>
                    )}

                    {/* Forecasted EB Bill After Solar (per bill) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Forecasted EB Bill Savings After Solar (per bill)
                      </label>
                      <input
                        type="text"
                        value={ebBillAfterSolar}
                        onChange={(e) => setEbBillAfterSolar(e.target.value)}
                        placeholder="e.g. 900 or 10000 - 20000"
                        className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#1d6fa4] bg-white text-slate-950"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Automatic Commercial Calculations & Amount In Words Banner */}
              <div className="bg-[#1d6fa4] text-white rounded-xl p-5 shadow-sm flex flex-col gap-3 select-none">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-200 block">
                      Final Customer Quoted Amount (GST Incl.)
                    </span>
                    <span className="text-2xl font-black block mt-0.5">
                      {formatRupees(activeCommercial.grandTotal)}
                    </span>
                  </div>

                  <div className="text-right text-xs font-medium text-sky-100 space-y-0.5">
                    <div>
                      Taxable Amount / Amount Before GST:{" "}
                      <span className="font-bold text-white">
                        {activeCommercial.formatted.subtotal}
                      </span>
                    </div>
                    <div>
                      GST Amount ({gst}%):{" "}
                      <span className="font-bold text-white">
                        + {activeCommercial.formatted.gstAmount}
                      </span>
                    </div>
                    {category === "Solar System" && (
                      <div>
                        Rate/KW (Ex-Tax):{" "}
                        <span className="font-bold text-sky-200">
                          {activeCommercial.formatted.ratePerKw}
                        </span>
                      </div>
                    )}
                    <div>
                      Grand Total:{" "}
                      <span className="font-extrabold text-white text-sm">
                        {activeCommercial.formatted.grandTotal}
                      </span>
                    </div>
                  </div>
                </div>

                {applySubsidy && subsidyAmount > 0 && (
                  <div className="bg-white/10 border border-sky-300/30 rounded-lg px-3.5 py-2 flex items-center justify-between text-xs">
                    <span className="text-sky-100 font-medium flex items-center gap-1">
                      ℹ <strong>Government Subsidy (Customer Account):</strong>{" "}
                      {subsidyScheme || "Govt. Scheme"}
                    </span>
                    <span className="font-extrabold text-emerald-300 text-sm">
                      {activeCommercial.formatted.subsidyAmount} (Direct to
                      Bank)
                    </span>
                  </div>
                )}

                {/* Amount in Words Display */}
                <div className="border-t border-sky-300/40 pt-2.5 flex items-center justify-between text-xs">
                  <span className="text-sky-200 font-bold uppercase text-[10.5px] tracking-wider">
                    Amount in Words:
                  </span>
                  <span className="font-extrabold text-white italic">
                    {activeCommercial.amountInWords}
                  </span>
                </div>
              </div>

              {/* LIST OF DOCUMENTS NEEDED (STEP 4) */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 select-none">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider m-0 flex items-center gap-1.5">
                      <FileText size={15} className="text-[#1d6fa4]" />
                      List of Documents Needed
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium m-0 mt-0.5">
                      Specify required customer documents to include in the
                      generated quotation document.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDocument}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1d6fa4] bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-lg hover:bg-sky-100 transition cursor-pointer"
                  >
                    <Plus size={13} /> Add Document
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {documentsNeeded.map((doc, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                        <span>Document {idx + 1}:</span>
                        {documentsNeeded.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDocument(idx)}
                            title="Remove document"
                            className="text-[10px] font-bold text-slate-400 hover:text-red-600 transition cursor-pointer flex items-center gap-0.5"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </label>
                      <input
                        type="text"
                        value={doc}
                        onChange={(e) =>
                          handleDocumentNameChange(idx, e.target.value)
                        }
                        placeholder="Enter document name"
                        className="px-3 py-2 border border-slate-300 bg-white rounded-xl text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-[#1d6fa4] transition"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 
              STEP 5: REVIEW & WORKFLOW EXECUTION (7 STRUCTURED SECTIONS)
           */}
          {currentStep === 5 &&
            (() => {
              const renderVal = (
                val: any,
                suffix: string = "",
                fallbackText: string = "Not given",
              ) => {
                if (
                  val === undefined ||
                  val === null ||
                  val === "" ||
                  (typeof val === "string" && val.trim() === "")
                ) {
                  return (
                    <span className="text-amber-800/80 font-normal italic">
                      {fallbackText}
                    </span>
                  );
                }
                return `${val}${suffix}`;
              };

              return (
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-3 slide-in-from-right-3 duration-300 ease-out text-xs">
                  <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 m-0">
                        Step 5: Review & Workflow Execution
                      </h3>
                      <p className="text-xs text-slate-500 m-0 mt-0.5 font-medium">
                        Review complete quotation snapshot before submitting for
                        approval.
                      </p>
                    </div>

                    <span className="px-3 py-1 bg-sky-50 border border-sky-200 text-[#1d6fa4] rounded-lg text-xs font-bold">
                      {matchedTemplate
                        ? matchedTemplate.name
                        : "Master Template Assigned"}
                    </span>
                  </div>

                  {/* SECTION 1: CUSTOMER SNAPSHOT & SECTION 2: QUOTATION SUMMARY */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* SECTION 1 - CUSTOMER SNAPSHOT */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                        <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5">
                          <User size={13} />
                          Section 1 - Customer Snapshot
                        </h4>
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-extrabold uppercase">
                          {renderVal(customerType)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Quotation Number
                          </span>
                          <span className="font-bold text-[#1d6fa4]">
                            {sourceRevisionInfo?.quotationNumber ||
                              "Generated on creation"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Customer Name
                          </span>
                          <span className="font-bold text-slate-900">
                            {renderVal(submittedTo)}
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Email Address
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(email)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            City
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(city)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Mobile Number
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(contactNumber)}
                          </span>
                        </div>
                        {category === "Solar System" &&
                        ebNumber &&
                        ebNumber.trim() ? (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              EB Consumer No.
                            </span>
                            <span className="font-bold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/60 inline-block w-fit">
                              {ebNumber}
                            </span>
                          </div>
                        ) : null}
                        <div className="col-span-2">
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Installation Address
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(address)}
                          </span>
                        </div>

                        {/* Commercial Customer Fields */}
                        {customerType === "Commercial" && (
                          <>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Company Name
                              </span>
                              <span className="font-bold text-slate-900">
                                {renderVal(companyName)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                GSTIN Number
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(gstNumber)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Contact Person
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(contactPersonName)}
                              </span>
                            </div>
                            {/* <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Designation
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(contactPersonDesignation)}
                              </span>
                            </div> */}
                          </>
                        )}
                        {customerType !== "Commercial" && gstNumber.trim() && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              GSTIN Number
                            </span>
                            <span className="font-semibold text-slate-800 font-mono">
                              {renderVal(gstNumber)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SECTION 2 - QUOTATION SUMMARY */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                        <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5">
                          <FileText size={13} />
                          Section 2 - Quotation Summary
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Category
                          </span>
                          <span className="font-bold text-slate-900">
                            {renderVal(category)}
                          </span>
                        </div>
                        {category === "Solar System" && (
                          <>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Variant
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(variant)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                System Capacity
                              </span>
                              <span className="font-bold text-[#1d6fa4]">
                                {renderVal(
                                  systemCapacity
                                    ? `${systemCapacity} KW`
                                    : null,
                                )}
                              </span>
                            </div>
                          </>
                        )}
                        {category === "Solar Water Pump" && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Pump Rating
                            </span>
                            <span className="font-bold text-[#1d6fa4]">
                              {renderVal(pumpCapacity)}
                            </span>
                          </div>
                        )}
                        {category === "Solar Water Heater" && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Heater Capacity
                            </span>
                            <span className="font-bold text-[#1d6fa4]">
                              {renderVal(
                                capacityLpd ? `${capacityLpd} LPD` : null,
                              )}
                            </span>
                          </div>
                        )}
                        {category === "Solar Street Light" && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Light Rating
                            </span>
                            <span className="font-bold text-[#1d6fa4]">
                              {renderVal(wattage ? `${wattage}W LED` : null)}
                            </span>
                          </div>
                        )}
                        {productModel && productModel.trim() ? (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Product Model
                            </span>
                            <span className="font-semibold text-slate-800">
                              {productModel}
                            </span>
                          </div>
                        ) : null}
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Quotation Date
                          </span>
                          <span className="font-semibold text-slate-800">
                            {formatQuotationDate(new Date())}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Offer Validity
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(offerValidity)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Prepared By
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(preparedBy || currentUser?.name)}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Assigned Template
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(matchedTemplate?.name)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3 - TECHNICAL SUMMARY (Dynamic Per Product Category) */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5">
                        <Zap size={13} />
                        Section 3 - Technical Specifications ({category})
                      </h4>
                      <span className="px-2 py-0.5 bg-sky-100 text-[#1d6fa4] rounded text-[10px] font-bold uppercase tracking-wide">
                        {category === "Solar System"
                          ? renderVal(variant)
                          : category}
                      </span>
                    </div>

                    {/* 1. SOLAR SYSTEM CATEGORY RENDER */}
                    {category === "Solar System" && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            System Capacity
                          </span>
                          <span className="font-bold text-[#1d6fa4]">
                            {renderVal(
                              systemCapacity ? `${systemCapacity} KW` : null,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Module Technology
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(moduleTechnology)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Mounting Structure
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(mountingStructureTechnology)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Project Type
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(projectType)}
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Scheme Type
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(schemeType)}
                          </span>
                        </div>
                        {customerType === "Residential" &&
                        subsidyScheme &&
                        subsidyScheme.trim() ? (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Subsidy Scheme
                            </span>
                            <span className="font-semibold text-slate-800">
                              {subsidyScheme}
                            </span>
                          </div>
                        ) : null}
                        {ebNumber && ebNumber.trim() ? (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              EB Consumer No.
                            </span>
                            <span className="font-semibold text-slate-800">
                              {ebNumber}
                            </span>
                          </div>
                        ) : null}
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            EB Tariff
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(tariff)}
                          </span>
                        </div>
                        {category === "Solar System" && (
                          <>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Daily Generation per kW
                              </span>
                              <span className="font-semibold text-slate-800">
                                {dailyGenerationPerKw || 5} Units
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Annual Solar Generation
                              </span>
                              <span className="font-semibold text-slate-800">
                                {activeRoi.formatted.annualSolarGeneration}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Energy Rate
                              </span>
                              <span className="font-semibold text-slate-800">
                                {activeRoi.formatted.energyRate} / Unit
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Estimated Annual Savings
                              </span>
                              <span className="font-semibold text-emerald-700">
                                {activeRoi.formatted.annualSavings}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Life Savings (20 Years)
                              </span>
                              <span className="font-semibold text-emerald-700">
                                {activeRoi.formatted.lifeSavings}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Amount Before GST
                              </span>
                              <span className="font-semibold text-slate-800">
                                {activeRoi.formatted.amountBeforeGST}
                              </span>
                            </div>
                            {applySubsidy && subsidyAmount > 0 ? (
                              <div>
                                <span className="text-slate-400 font-medium block text-[10.5px]">
                                  Subsidy
                                </span>
                                <span className="font-semibold text-emerald-700">
                                  {activeRoi.formatted.subsidyAmount}
                                </span>
                              </div>
                            ) : null}
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Effective Investment
                              </span>
                              <span className="font-semibold text-slate-800">
                                {activeRoi.formatted.effectiveInvestment}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Forecasted Payback
                              </span>
                              <span className="font-extrabold text-[#1d6fa4]">
                                {activeRoi.formatted.paybackPeriod}
                              </span>
                            </div>
                          </>
                        )}
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Required Space
                          </span>
                          <span className="font-semibold text-slate-800">
                            {requiredSpace
                              ? String(requiredSpace)
                                  .toLowerCase()
                                  .includes("sq")
                                ? requiredSpace
                                : `${requiredSpace} sq.ft`
                              : "-"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            EB Bill Frequency
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(ebBillFrequency)}
                          </span>
                        </div>
                        {customerType !== "Commercial" && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              EB Bill Before Solar
                            </span>
                            <span className="font-semibold text-slate-800">
                              {ebBillBeforeSolar !== "" &&
                              ebBillBeforeSolar !== null &&
                              ebBillBeforeSolar !== undefined
                                ? formatRupees(Number(ebBillBeforeSolar))
                                : "-"}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Forecasted EB Bill After Solar
                          </span>
                          <span className="font-semibold text-slate-800">
                            {ebBillAfterSolar !== "" &&
                            ebBillAfterSolar !== null &&
                            ebBillAfterSolar !== undefined
                              ? formatEbBillAfterSolar(ebBillAfterSolar)
                              : "-"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Assessment Reference
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(reference)}
                          </span>
                        </div>

                        <div className="col-span-full mt-2 pt-3 border-t border-slate-200">
                          <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider block mb-2">
                            COMPANY&apos;S SCOPE OF WORK
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200/60 text-xs">
                              <span className="text-slate-600 font-medium">
                                AC Cables:
                              </span>
                              <span
                                className={`font-bold ${acCableScope ? "text-[#1d6fa4]" : "text-slate-500"}`}
                              >
                                {acCableScope ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200/60 text-xs">
                              <span className="text-slate-600 font-medium">
                                Government Approval:
                              </span>
                              <span
                                className={`font-bold ${govtApprovalScope ? "text-[#1d6fa4]" : "text-slate-500"}`}
                              >
                                {govtApprovalScope ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200/60 text-xs">
                              <span className="text-slate-600 font-medium">
                                Civil Work:
                              </span>
                              <span
                                className={`font-bold ${civilWorkScope ? "text-[#1d6fa4]" : "text-slate-500"}`}
                              >
                                {civilWorkScope ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200/60 text-xs">
                              <span className="text-slate-600 font-medium">
                                Wi-Fi Provision:
                              </span>
                              <span
                                className={`font-bold ${wifiScope ? "text-[#1d6fa4]" : "text-slate-500"}`}
                              >
                                {wifiScope ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200/60 text-xs">
                              <span className="text-slate-600 font-medium">
                                Unloading &amp; Space Allocation:
                              </span>
                              <span
                                className={`font-bold ${unloadingScope ? "text-[#1d6fa4]" : "text-slate-500"}`}
                              >
                                {unloadingScope ? "Yes" : "No"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Battery Specs - ONLY for Off-Grid variant */}
                        {variant === "Off Grid" && (
                          <>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Battery Brand
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(batteryMake)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Battery Specs
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(batteryDescription)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Battery Quantity
                              </span>
                              <span className="font-bold text-slate-900">
                                {renderVal(
                                  batteryQuantity
                                    ? `${batteryQuantity} Nos`
                                    : null,
                                )}
                              </span>
                            </div>
                          </>
                        )}

                        {/* Export Configuration - Commercial only */}
                        {customerType === "Commercial" && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Export Configuration
                            </span>
                            <span className="font-semibold text-slate-800">
                              {renderVal(exportConfiguration)}
                            </span>
                          </div>
                        )}
                        {/* {customerType === "Commercial" &&
                          exportConfiguration === "Zero Export" && (
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Zero Export Device
                              </span>
                              <span className="font-semibold text-slate-800">
                                {renderVal(zeroExportDevice)}
                              </span>
                            </div>
                          )} */}

                        {/* EB Sanction Notes - if entered in Step 3 */}
                        {(ebSanctionLeft || ebSanctionRight) && (
                          <div className="col-span-2 md:col-span-4 bg-white/60 p-2.5 rounded-lg border border-slate-200">
                            <span className="text-slate-500 font-bold block text-[10.5px] uppercase tracking-wide mb-1">
                              EB Sanction Notes
                            </span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                              {ebSanctionLeft && (
                                <p className="text-slate-700 whitespace-pre-line m-0">
                                  {ebSanctionLeft}
                                </p>
                              )}
                              {ebSanctionRight && (
                                <p className="text-slate-700 whitespace-pre-line m-0">
                                  {ebSanctionRight}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. SOLAR WATER PUMP CATEGORY RENDER */}
                    {category === "Solar Water Pump" && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Pump Capacity & HP
                          </span>
                          <span className="font-bold text-[#1d6fa4]">
                            {renderVal(pumpCapacity)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Pump Head / Height
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(pumpHead)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Phase Connection
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(phaseConnection)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Civil Work & Plumbing Scope
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(civilPlumbingChoice || civilScope)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Time Required
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(timeRequired)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Space Required (Sq. Ft.)
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(
                              spaceRequired ? `${spaceRequired}` : null,
                            )}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 3. SOLAR WATER HEATER CATEGORY RENDER */}
                    {category === "Solar Water Heater" && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Product / Collector Type
                          </span>
                          <span className="font-bold text-[#1d6fa4]">
                            {renderVal(collectorType)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Heater Capacity
                          </span>
                          <span className="font-bold text-slate-900">
                            {renderVal(
                              capacityLpd ? `${capacityLpd} LPD` : null,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Water Heater Assembly Type
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(waterHeaterType)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Inner Tank Material & Thickness
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(innerTankMaterial)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Outer Tank Material & Finish
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(outerTankMaterial)} (
                            {renderVal(outerFinishColor)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Thermal Insulation
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(insulation)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Stand Frame Material
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(standFrame)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Tank Pressure Testing & Working
                          </span>
                          <span className="font-semibold text-slate-800">
                            Tested {renderVal(tankTesting)} (Working{" "}
                            {renderVal(workingPressure)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Evacuated Glass Tubes
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(numberOfTubes)} (
                            {renderVal(tubeDimensions)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Tube Length
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(tubeLength)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Selective Coating & Glass
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(selectiveCoating)} (
                            {renderVal(glassTubeConstruction)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Solar Absorbance / Emittance
                          </span>
                          <span className="font-semibold text-slate-800">
                            Abs {renderVal(solarAbsorbance)} / Emit{" "}
                            {renderVal(solarEmittance)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Vacuum & Rated Pressure
                          </span>
                          <span className="font-semibold text-slate-800">
                            Vac {renderVal(vacuumPressure)} (Rated{" "}
                            {renderVal(ratedPressure)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Stagnation Temp & Tank Dia
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(stagnationTemperature)} (Dia{" "}
                            {renderVal(tankDiameter)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Space Occupancy & Delivery
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(spaceRequired)} (
                            {renderVal(deliveryTerms)})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Backup Heater
                          </span>
                          <span className="font-semibold text-slate-800">
                            {enableBackupHeater
                              ? renderVal(backupHeater)
                              : "Not Included"}
                          </span>
                        </div>
                        {enableBackupHeater && (
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Heating Coil & Rating
                            </span>
                            <span className="font-semibold text-slate-800">
                              {renderVal(heatingCoil)} (
                              {renderVal(
                                heatingCoilKw ? `${heatingCoilKw} kW` : null,
                              )}
                              )
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 4. SOLAR STREET LIGHT CATEGORY RENDER */}
                    {category === "Solar Street Light" && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            LED Wattage & Lumens
                          </span>
                          <span className="font-bold text-[#1d6fa4]">
                            {renderVal(
                              wattage
                                ? `${wattage}W LED${lumens ? ` (${lumens} Lumens)` : ""}`
                                : null,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Solar Panel Wattage & Type
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(
                              pvPanelWattage
                                ? `${pvPanelWattage}W Solar Panel${pvPanelType ? ` - ${pvPanelType}` : ""}`
                                : null,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Pole Height
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(poleHeight)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Autonomy Days
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(
                              autonomyDays
                                ? `${autonomyDays} Days Autonomy`
                                : null,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Battery Specs
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(batterySpecs)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Battery Life
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(batteryLife)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            LED Lifespan
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(ledLife)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Warranty
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(warranty)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 4 - COMMERCIAL SUMMARY */}
                  <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-sky-400 flex items-center gap-1.5">
                        <DollarSign size={13} />
                        Section 4 - Commercial Breakdown
                      </h4>
                      <span className="text-xs text-slate-400 font-semibold">
                        Single Source of Truth
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          {category === "Solar System"
                            ? "Rate per kW (Ex-Tax)"
                            : category === "Solar Water Pump"
                              ? "Installed Capacity"
                              : `Unit Price (${quantity || 1} Nos)`}
                        </span>
                        <span className="font-bold text-slate-200">
                          {category === "Solar System"
                            ? activeCommercial.formatted.ratePerKw ||
                              renderVal(
                                ratePerKw ? formatRupees(ratePerKw) : null,
                              )
                            : category === "Solar Water Pump"
                              ? pvModuleCapacity || "4.8 KW"
                              : formatRupees(unitPrice)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          Subtotal
                        </span>
                        <span className="font-bold text-slate-200">
                          {activeCommercial.formatted.subtotal}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          Discount
                        </span>
                        <span className="font-bold text-emerald-400">
                          {discount > 0 ? `- ${formatRupees(discount)}` : "₹0"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          Additional Charges
                        </span>
                        <span className="font-bold text-slate-200">
                          {additionalCharges > 0
                            ? `+ ${activeCommercial.formatted.additionalCharges}`
                            : "₹0"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          GST ({gst}%)
                        </span>
                        <span className="font-bold text-slate-200">
                          + {activeCommercial.formatted.gstAmount}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          Total Project Cost
                        </span>
                        <span className="font-bold text-slate-100">
                          {activeCommercial.formatted.totalProjectCost}
                        </span>
                      </div>
                    </div>
                    {category === "Solar System" &&
                      applySubsidy &&
                      subsidyAmount > 0 && (
                        <div className="bg-slate-800/90 border border-emerald-500/30 rounded-lg px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="text-emerald-400 font-extrabold uppercase text-[10.5px] tracking-wider block">
                              Government Subsidy to Customer Account
                              (Informational Only)
                            </span>
                            <span className="text-slate-300 text-[11px] font-medium block mt-0.5">
                              Scheme: {renderVal(subsidyScheme)} - Credited
                              directly by Govt. to customer bank account.
                              Quotation Total remains{" "}
                              {activeCommercial.formatted.grandTotal}.
                            </span>
                          </div>
                          <span className="text-emerald-400 font-black text-base whitespace-nowrap">
                            {activeCommercial.formatted.subsidyAmount}
                          </span>
                        </div>
                      )}

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-1">
                      <div>
                        <span className="text-[10.5px] font-bold uppercase text-sky-300 block tracking-wider">
                          Grand Total Payable
                        </span>
                        <span className="text-2xl font-black text-white">
                          {formatRupees(activeCommercial.grandTotal)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10.5px] font-bold uppercase text-slate-400 block tracking-wider">
                          Amount in Words
                        </span>
                        <span className="font-extrabold text-sky-200 italic">
                          {renderVal(activeCommercial.amountInWords)}
                        </span>
                      </div>
                    </div>

                    {notes && notes.trim() ? (
                      <div className="border-t border-slate-800 pt-2 text-xs">
                        <span className="text-slate-400 font-medium block text-[10.5px]">
                          Commercial Remarks & Notes
                        </span>
                        <span className="text-slate-300 font-medium block mt-0.5">
                          {notes}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* SECTION 5 - COMPONENT SUMMARY / GENERAL TECHNICAL SPECIFICATIONS & SECTION 6 - TIMELINE SUMMARY */}
                  {(category === "Solar System" ||
                    category === "Solar Water Pump") && (
                    <div
                      className={`grid grid-cols-1 ${category === "Solar System" ? "md:grid-cols-2" : ""} gap-4`}
                    >
                      {/* SECTION 5 - COMPONENT SUMMARY / GENERAL TECHNICAL SPECIFICATIONS */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                        <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                          <Layers size={13} />
                          {category === "Solar Water Pump"
                            ? `Section 5 - General Technical Specifications (${componentsList.length})`
                            : `Section 5 - Component Summary (${componentsList.length})`}
                        </h4>
                        {componentsList.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 text-slate-500 font-bold text-[10.5px]">
                                  <th className="py-2 px-1.5">Component</th>
                                  <th className="py-2 px-1.5">
                                    Make / Description
                                  </th>
                                  <th className="py-2 px-1.5 text-right">
                                    Qty
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {componentsList.map((c, i) => (
                                  <tr
                                    key={i}
                                    className="hover:bg-slate-100/70 transition-colors font-medium text-slate-800"
                                  >
                                    <td className="py-2 px-1.5 font-bold">
                                      {renderVal(c.componentName)}
                                    </td>
                                    <td className="py-2 px-1.5 text-slate-600">
                                      {renderVal(c.make)}{" "}
                                      {c.description
                                        ? `(${c.description})`
                                        : ""}
                                    </td>
                                    <td className="py-2 px-1.5 text-right font-bold">
                                      {renderVal(c.quantity)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <span className="text-amber-800/80 font-normal italic text-xs py-2">
                            No specifications configured (Not given).
                          </span>
                        )}
                      </div>

                      {/* SECTION 6 - TIMELINE SUMMARY (Solar System only) */}
                      {category === "Solar System" && (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2 h-fit">
                          <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                            <Clock size={13} />
                            Section 6 - Timeline Summary (6 Columns)
                          </h4>
                          {timelinesList.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
                              {timelinesList.slice(0, 6).map((t, i) => (
                                <div
                                  key={i}
                                  className="bg-white border border-slate-200 p-2 rounded-lg text-center flex flex-col gap-0.5"
                                >
                                  <span className="text-[10px] font-black text-[#1d6fa4] uppercase">
                                    Column {i + 1}
                                  </span>
                                  <span className="text-xs font-black text-slate-800">
                                    {renderVal(
                                      t.durationDays,
                                      t.durationDays === 1 ? " Day" : " Days",
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-amber-800/80 font-normal italic text-xs py-2">
                              No timeline stages configured (Not given).
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SECTION 7 - SUMMARY WARRANTY & TERMS CARD */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                    <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                      <ShieldCheck size={14} />
                      Section 7 - Warranty Clauses &amp; Terms
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {category === "Solar System" && (
                        <>
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              PV Module Warranties
                            </span>
                            <span className="font-semibold text-slate-800">
                              {renderVal(
                                moduleProductWarranty
                                  ? `${moduleProductWarranty} years Product warranty`
                                  : null,
                              )}
                              ,{" "}
                              {renderVal(
                                modulePerformanceWarranty
                                  ? `${modulePerformanceWarranty} years Performance warranty.`
                                  : null,
                              )}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Inverter &amp; System Warranty
                            </span>
                            <span className="font-semibold text-slate-800">
                              {inverterWarranty
                                ? `Inverter: ${inverterWarranty} warranty`
                                : renderVal(warranty)}
                            </span>
                          </div>
                        </>
                      )}

                      {/* {category === "Solar Water Pump" && (
                        <div>
                          <span className="text-slate-400 font-medium block text-[10.5px]">
                            Pump &amp; System Warranty
                          </span>
                          <span className="font-semibold text-slate-800">
                            {renderVal(warranty)}
                          </span>
                        </div>
                      )} */}

                      {category === "Solar Water Heater" && (
                        <>
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Water Heater System Warranty
                            </span>
                            <span className="font-semibold text-slate-800">
                              {renderVal(waterHeaterWarranty || warranty)}
                            </span>
                          </div>
                          {transportationCharge &&
                            transportationCharge.trim() && (
                              <div>
                                <span className="text-slate-400 font-medium block text-[10.5px]">
                                  Transportation Charges
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {transportationCharge}
                                </span>
                              </div>
                            )}
                          {installationCharge && installationCharge.trim() && (
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                Installation Charges
                              </span>
                              <span className="font-semibold text-slate-800">
                                {installationCharge}
                              </span>
                            </div>
                          )}
                          {packingAndForwardingCharge &&
                            packingAndForwardingCharge.trim() && (
                              <div>
                                <span className="text-slate-400 font-medium block text-[10.5px]">
                                  Packing & Forwarding Charges
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {packingAndForwardingCharge}
                                </span>
                              </div>
                            )}
                          {liftingAndSiteHandlingLaborCharges &&
                            liftingAndSiteHandlingLaborCharges.trim() && (
                              <div>
                                <span className="text-slate-400 font-medium block text-[10.5px]">
                                  Lifting & Site Handling Labor Charges
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {liftingAndSiteHandlingLaborCharges}
                                </span>
                              </div>
                            )}
                          {necessaryPlumingWorks &&
                            necessaryPlumingWorks.trim() && (
                              <div>
                                <span className="text-slate-400 font-medium block text-[10.5px]">
                                  Necessary Plumbing Works
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {necessaryPlumingWorks}
                                </span>
                              </div>
                            )}
                        </>
                      )}

                      {category === "Solar Street Light" && (
                        <>
                          <div>
                            <span className="text-slate-400 font-medium block text-[10.5px]">
                              Street Light Warranty
                            </span>
                            <span className="font-semibold text-slate-800">
                              {renderVal(warranty)}
                            </span>
                          </div>
                          {ledLife && ledLife.trim() ? (
                            <div>
                              <span className="text-slate-400 font-medium block text-[10.5px]">
                                LED Lifespan
                              </span>
                              <span className="font-semibold text-slate-800">
                                {ledLife}
                              </span>
                            </div>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>

                  {/* SECTION 7.5 - LIST OF DOCUMENTS NEEDED SUMMARY */}
                  {documentsNeeded.filter((d) => d && d.trim()).length > 0 && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                        <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5">
                          <FileText size={14} />
                          List of Documents Needed
                        </h4>
                        <span className="px-2 py-0.5 bg-sky-100 text-[#1d6fa4] rounded text-[10px] font-bold">
                          {documentsNeeded.filter((d) => d && d.trim()).length}{" "}
                          Document
                          {documentsNeeded.filter((d) => d && d.trim())
                            .length !== 1
                            ? "s"
                            : ""}{" "}
                          Required
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                        {documentsNeeded
                          .map((d) => d.trim())
                          .filter(Boolean)
                          .map((docName, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200/80 shadow-2xs"
                            >
                              <span className="font-black text-[#1d6fa4] w-5 text-center select-none">
                                {idx + 1}.
                              </span>
                              <span className="font-semibold text-slate-800">
                                {docName}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* SECTION 8 - APPROVAL READINESS & REVIEW STATUS */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                      <h4 className="font-black text-[11px] uppercase tracking-wider m-0 text-[#1d6fa4] flex items-center gap-1.5">
                        <ShieldCheck size={14} />
                        Section 8 - Approval Readiness & Review Status
                      </h4>
                      <span className="px-2.5 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full text-[10.5px] font-black flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                        Ready for Approval
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <Check
                          size={14}
                          className="text-emerald-600 font-bold"
                        />
                        Customer Information
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check
                          size={14}
                          className="text-emerald-600 font-bold"
                        />
                        Technical Details
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check
                          size={14}
                          className="text-emerald-600 font-bold"
                        />
                        Commercial Details
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check
                          size={14}
                          className="text-emerald-600 font-bold"
                        />
                        {category === "Solar System"
                          ? "Components & Timeline"
                          : category === "Solar Water Pump"
                            ? "Technical Specifications"
                            : "Warranty & Terms"}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check
                          size={14}
                          className="text-emerald-600 font-bold"
                        />
                        Template Selected (
                        {matchedTemplate ? matchedTemplate.name : "Default"})
                      </div>
                    </div>
                  </div>

                  {/* Workflow Action Bar */}
                  <div className="border-t border-slate-200 pt-5 flex items-center justify-between">
                    <button
                      onClick={handlePrevStep}
                      className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition cursor-pointer"
                    >
                      Back to Details
                    </button>

                    {isEditAndApprove ? (
                      <button
                        onClick={() => handleSubmitQuotation("Approved")}
                        disabled={isSubmitting}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <ShieldCheck size={15} />
                        )}
                        Save & Approve
                      </button>
                    ) : canGenerateDirectly ? (
                      <button
                        onClick={() => handleSubmitQuotation("Approved")}
                        disabled={isSubmitting}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <FileText size={15} />
                        )}
                        Generate DOCX
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          handleSubmitQuotation("Pending Approval")
                        }
                        disabled={isSubmitting}
                        className="px-5 py-2.5 bg-[#1d6fa4] hover:bg-[#165680] text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Send size={15} />
                        )}
                        Submit for Approval
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

          {/* Stepper Footer Controls for Steps 1 - 4 */}
          {currentStep < 5 && (
            <div className="border-t border-slate-100 pt-5 mt-6 flex items-center justify-between">
              <button
                onClick={handlePrevStep}
                disabled={currentStep === 1}
                className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous Step
              </button>

              <button
                onClick={handleNextStep}
                className="px-5 py-2 bg-[#1d6fa4] hover:bg-[#165680] text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                Next Step
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Discard Unsaved Quotation Confirmation Modal */}
      {showDiscardModal && (
        <div
          className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowDiscardModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="m-0 text-sm font-black text-slate-900">
              Discard quotation?
            </h4>
            <p className="mt-2 text-xs font-medium text-slate-500 leading-relaxed">
              You have unsaved changes in this quotation specification draft.
              Are you sure you want to discard your draft?
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDiscardModal(false)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Continue Editing
              </button>

              <button
                type="button"
                onClick={() => router.push("/quotations")}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700 transition shadow-sm"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateQuotationWizard() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs font-bold text-slate-500">
          Loading Wizard...
        </div>
      }
    >
      <CreateQuotationWizardInner />
    </Suspense>
  );
}
