"use client";

import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  ShieldCheck,
  X,
  AlertCircle,
  RefreshCw,
  Search,
  Check,
  Building,
  User,
  Phone,
  MapPin,
  Mail,
  Zap,
  Droplet,
  Sun,
  Lightbulb,
  Cpu,
  Layers,
  FileText,
  DollarSign,
  Calendar,
  Eye,
  Plus,
  Compass,
  Activity,
  Calculator,
  Info
} from "lucide-react";
import { toast } from "sonner";

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  pipelineStage: string;
  channelPartner: string;
  lastProject?: string;
}

function CreateQuotationWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  // State List
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Fetch real customers from DB API
  useEffect(() => {
    async function loadCustomers() {
      try {
        const res = await fetch("/api/leads");
        if (res.ok) {
          const data = await res.json();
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
          }));
          setCustomers(list);
        }
      } catch (err) {
        console.error("Failed to load customers:", err);
      }
    }
    loadCustomers();
  }, []);
  
  // Modal for New Customer
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustCity, setNewCustCity] = useState("Chennai");
  const [newCustAddress, setNewCustAddress] = useState("");
  const [newCustPartner, setNewCustPartner] = useState("Direct");

  // Stepper Active Step: 1 = Customer, 2 = Quotation Type, 3 = Commercial, 4 = Technical, 5 = Review
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // STEP 1: Selected Customer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [customerSearch, setCustomerSearch] = useState("");

  // STEP 2: Quotation Type Selection
  const [category, setCategory] = useState<"Solar System" | "Solar Water Heater" | "Solar Water Pump" | "Solar Street Light" | "">("Solar System");
  const [variant, setVariant] = useState<"On Grid" | "Off Grid" | "Hybrid" | "N/A" | "">("On Grid");

  // STEP 3: Commercial Info
  const [quotationDate, setQuotationDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [validity, setValidity] = useState("15 Days");
  const [expectedInstallation, setExpectedInstallation] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  
  // Pricing states (India Solar Defaults)
  const [subtotal, setSubtotal] = useState(300000);
  const [discount, setDiscount] = useState(15000);
  const [gst, setGst] = useState(13.8); // standard solar GST in India
  const [additionalCharges, setAdditionalCharges] = useState(5000);

  // Terms Details
  const [paymentTerms, setPaymentTerms] = useState("40% Advance, 50% Delivery, 10% Installation");
  const [warrantySummary, setWarrantySummary] = useState("5 Years System, 10 Years Inverter, 25 Years Panels");
  const [notes, setNotes] = useState("Price includes net-metering application coordination with local DISCOM.");

  // STEP 4: Technical specs
  // Solar System Specifications
  const [systemSizeKw, setSystemSizeKw] = useState(5.0);
  const [panelBrand, setPanelBrand] = useState("Waaree");
  const [panelWattage, setPanelWattage] = useState(540);
  const [panelQuantity, setPanelQuantity] = useState(10);
  const [inverterBrand, setInverterBrand] = useState("Growatt");
  const [inverterModel, setInverterModel] = useState("MIN 5000TL-X");
  const [structureType, setStructureType] = useState("Roof Mount (Standard Aluminium)");
  const [batteryIncluded, setBatteryIncluded] = useState(false);
  const [batteryCapacity, setBatteryCapacity] = useState("10 kWh");
  
  // Estimated ROI Projections for Solar System
  const [annualGeneration, setAnnualGeneration] = useState(7200);
  const [monthlySavings, setMonthlySavings] = useState(4500);
  const [paybackPeriod, setPaybackPeriod] = useState(5.5);
  const [plantLife, setPlantLife] = useState(25);

  // Water Heater Specs
  const [heaterCapacity, setHeaterCapacity] = useState("200 Liters");
  const [tankType, setTankType] = useState("Stainless Steel (SS-304)");
  const [tubeType, setTubeType] = useState("Three-Target Evacuated Vacuum Tubes");
  const [standMaterial, setStandMaterial] = useState("Galvanized HDG Steel");
  const [heaterWarranty, setHeaterWarranty] = useState("5 Years");

  // Water Pump Specs
  const [pumpType, setPumpType] = useState("Submersible");
  const [pumpMotor, setPumpMotor] = useState("5 HP DC Brushless");
  const [pipeDetails, setPipeDetails] = useState("2 inch HDPE Pipe - 80 meters");
  const [pumpWarranty, setPumpWarranty] = useState("3 Years");

  // Street Light Specs
  const [lightPole, setLightPole] = useState("6 Meters Octagonal G.I. Pole");
  const [lightBattery, setLightBattery] = useState("LiFePO4 12.8V 36Ah");
  const [lightPanel, setLightPanel] = useState("75W Monocrystalline");
  const [lightLedWattage, setLightLedWattage] = useState("30W High Brightness");
  const [lightBackup, setLightBackup] = useState("3 Days Overcast Autonomy");

  // Auto skip/adjust details based on Category selection
  useEffect(() => {
    if (category !== "Solar System") {
      setVariant("" as any);
    } else if (!variant || variant === "N/A" || (variant as string) === "—") {
      setVariant("On Grid");
    }

    // Default pricing settings based on Category to make form entries feel realistic
    if (category === "Solar System") {
      setSubtotal(systemSizeKw * 58000);
    } else if (category === "Solar Water Heater") {
      setSubtotal(42000);
      setDiscount(2000);
      setAdditionalCharges(2500);
    } else if (category === "Solar Water Pump") {
      setSubtotal(240000);
      setDiscount(10000);
      setAdditionalCharges(8000);
    } else if (category === "Solar Street Light") {
      setSubtotal(22000);
      setDiscount(1500);
      setAdditionalCharges(1200);
    }
  }, [category, variant, systemSizeKw]);

  // Sync Panel Quantity when system size and panel wattage changes
  useEffect(() => {
    if (systemSizeKw && panelWattage) {
      const qty = Math.ceil((systemSizeKw * 1000) / panelWattage);
      setPanelQuantity(qty || 0);
    }
  }, [systemSizeKw, panelWattage]);

  // Dynamic calculations for pricing
  const grandTotal = useMemo(() => {
    const base = subtotal - discount;
    const tax = base * (gst / 100);
    return Math.round(base + tax + additionalCharges);
  }, [subtotal, discount, gst, additionalCharges]);

  // Load selected customer details
  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustomerId) || null;
  }, [selectedCustomerId, customers]);

  // Search filtered customers list
  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.city.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  }, [customerSearch, customers]);

  // Edit load mockup data
  useEffect(() => {
    if (editId) {
      // Simulate reading a quotation to edit
      toast.success("Loaded Quotation specs for editing", {
        description: `Editing Quotation No: QT-2026-${editId.slice(-3)}`
      });
      // Pick customer-1
      setSelectedCustomerId("cust-1");
      setCategory("Solar System");
      setVariant("Hybrid");
      setSystemSizeKw(6.5);
      setPanelBrand("Waaree");
      setPanelWattage(540);
      setInverterBrand("Solis");
      setBatteryIncluded(true);
      setSubtotal(390000);
      setDiscount(20000);
      setGrandTotal(426140);
    }
  }, [editId]);

  // Set initial grandTotal based on calculated value
  const setGrandTotal = (value: number) => {
    // Used in mock editing initialization
  };

  // Add new customer local mock form handler
  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) {
      toast.error("Name and Phone Number are required.");
      return;
    }

    const newCust: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustName,
      phone: newCustPhone,
      email: newCustEmail || "no-email@example.com",
      city: newCustCity,
      address: newCustAddress || "Not Provided",
      pipelineStage: "Lead",
      channelPartner: newCustPartner
    };

    setCustomers(prev => [...prev, newCust]);
    setSelectedCustomerId(newCust.id);
    
    // Reset Form
    setNewCustName("");
    setNewCustPhone("");
    setNewCustEmail("");
    setNewCustAddress("");
    setShowNewCustomerModal(false);

    toast.success(`Customer ${newCust.name} created!`, {
      description: "Auto-selected for this quotation."
    });
  };

  // Step wizard navigation handlers
  const handleNextStep = () => {
    if (currentStep === 1 && !selectedCustomerId) {
      toast.error("Please select a customer before proceeding.");
      return;
    }
    if (currentStep === 2 && !category) {
      toast.error("Please select a quotation category.");
      return;
    }
    
    setCurrentStep(prev => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Build payload for quotation creation
  const buildQuotationPayload = (status: "Draft" | "Pending Approval" | "Approved") => {
    return {
      customerId: selectedCustomerId,
      customerName: selectedCustomer?.name || "",
      mobileNumber: selectedCustomer?.phone || "",
      city: selectedCustomer?.city || "Chennai",
      address: selectedCustomer?.address || "",
      category,
      variant: category === "Solar System" ? variant : null,
      quotationDate,
      validity,
      expectedInstallation,
      subtotal,
      discount,
      gst,
      additionalCharges,
      grandTotal,
      paymentTerms,
      warrantySummary,
      notes,
      systemSizeKw,
      panelBrand,
      panelWattage,
      panelQuantity,
      inverterBrand,
      inverterModel,
      structureType,
      batteryIncluded,
      batteryCapacity,
      annualGeneration,
      monthlySavings,
      paybackPeriod,
      plantLife,
      heaterCapacity,
      tankType,
      tubeType,
      standMaterial,
      heaterWarranty,
      pumpType,
      pumpMotor,
      pipeDetails,
      pumpWarranty,
      lightPole,
      lightBattery,
      lightPanel,
      lightLedWattage,
      lightBackup,
      status,
    };
  };

  // Real Save Draft API Submission
  const handleSaveDraft = async () => {
    if (!selectedCustomerId) {
      toast.error("Please select a customer to save draft.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = buildQuotationPayload("Draft");
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save quotation draft.");
      }

      toast.success("Draft saved successfully!", {
        description: `Saved Quotation ${data.quotationNumber || ""} for ${selectedCustomer?.name || "Customer"}.`
      });
      router.push("/quotations");
    } catch (err: any) {
      toast.error(err.message || "Failed to save draft.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Real Submission Workflow
  const handleSubmitQuotation = async (status: "Draft" | "Pending Approval" | "Approved") => {
    if (!selectedCustomerId) {
      toast.error("Please select a customer before submitting.");
      return;
    }
    if (!category) {
      toast.error("Please select a quotation category.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildQuotationPayload(status);
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save quotation.");
      }

      toast.success(status === "Pending Approval" ? "Approval requested successfully!" : "Quotation saved successfully!", {
        description: `Created Quotation ${data.quotationNumber || ""} for ${selectedCustomer?.name || "Customer"}.`
      });
      router.push("/quotations");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit quotation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Stepper step completion configuration checks
  const stepProgress = useMemo(() => {
    let completed = 0;
    if (selectedCustomerId) completed += 20;
    if (category) completed += 20;
    if (subtotal > 0) completed += 20;
    if (currentStep >= 4) completed += 20;
    if (currentStep === 5) completed += 20;
    return completed;
  }, [selectedCustomerId, category, subtotal, currentStep]);

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-24">
      
      {/* Page Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 py-3.5 shadow-sm shrink-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/quotations"
              className="p-2 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition text-slate-650 cursor-pointer inline-flex"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950 m-0">
                {editId ? "Edit Quotation" : "Create New Quotation"}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 m-0 font-medium">
                Create a professional quotation for your customer.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition active:scale-95 shadow-sm"
            >
              Save Draft
            </button>
            <Link
              href="/quotations"
              className="px-3.5 py-2 border border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100 font-semibold text-xs rounded-xl transition decoration-transparent text-center"
            >
              Cancel
            </Link>
          </div>
        </div>
      </header>

      {/* Main Form Grid Layout */}
      <div className="mx-auto max-w-7xl w-full px-6 mt-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Left Progress Sidebar Stepper (Desktop only) */}
        <aside className="hidden lg:flex w-64 flex-col gap-4 sticky top-24 shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            
            {/* Progress Bar indicator */}
            <div className="flex flex-col gap-1.5 border-b border-slate-100 pb-4">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                <span>WIZARD PROGRESS</span>
                <span className="text-[#1d6fa4]">{stepProgress}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1d6fa4] transition-all duration-350 ease-out"
                  style={{ width: `${stepProgress}%` }}
                />
              </div>
            </div>

            {/* Stepper Options */}
            <nav className="flex flex-col gap-1.5">
              {[
                { step: 1, title: "Customer", subtitle: "Select registered target" },
                { step: 2, title: "Quotation Type", subtitle: "Define system/product type" },
                { step: 3, title: "Commercial Details", subtitle: "Dates, terms, and offer amounts" },
                { step: 4, title: "Technical Details", subtitle: "Detailed hardware config" },
                { step: 5, title: "Review & Save", subtitle: "Final quotation specs check" }
              ].map((s) => {
                const isActive = currentStep === s.step;
                const isCompleted = currentStep > s.step || (s.step === 1 && selectedCustomerId) || (s.step === 2 && category && (category !== "Solar System" || variant));
                
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      if (isCompleted || s.step <= currentStep) {
                        setCurrentStep(s.step);
                      }
                    }}
                    className={`flex items-center gap-3.5 p-2 rounded-xl text-left border border-transparent transition-all duration-200 select-none ${
                      isActive 
                        ? "bg-[#1d6fa4]/5 text-[#1d6fa4] border-[#1d6fa4]/10 font-bold" 
                        : isCompleted
                        ? "text-slate-700 cursor-pointer hover:bg-slate-50"
                        : "text-slate-400 cursor-not-allowed opacity-60"
                    }`}
                  >
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs border shrink-0 transition-colors ${
                      isActive
                        ? "bg-[#1d6fa4] border-[#1d6fa4] text-white"
                        : isCompleted
                        ? "bg-sky-50 border-sky-100 text-[#1d6fa4]"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}>
                      {isCompleted ? <Check size={12} className="stroke-[3]" /> : s.step}
                    </div>

                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold leading-tight truncate">{s.title}</span>
                      <span className={`text-[10px] leading-tight mt-0.5 truncate font-medium ${isActive ? "text-[#1d6fa4]/70" : "text-slate-450"}`}>
                        {s.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile Stepper Header (Tablet/Mobile only) */}
        <div className="lg:hidden w-full bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm flex flex-col gap-2 shrink-0">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500">
            <span>STEP {currentStep} OF 5: {
              currentStep === 1 ? "Customer" :
              currentStep === 2 ? "Quotation Type" :
              currentStep === 3 ? "Commercial Details" :
              currentStep === 4 ? "Technical Details" :
              "Review"
            }</span>
            <span className="text-[#1d6fa4]">{stepProgress}% Completed</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1d6fa4] transition-all duration-300"
              style={{ width: `${stepProgress}%` }}
            />
          </div>
        </div>

        {/* Center Main Wizard Panel */}
        <main className="flex-1 w-full flex flex-col gap-6">

          {/* STEP 1: SELECT CUSTOMER */}
          {currentStep === 1 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-5">
              {/* Target Customer Header */}
              <div className="pb-1 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 m-0">Select Target Customer</h2>
                  <p className="text-xs text-slate-450 mt-1 m-0 font-medium">Choose a registered customer or create a new client record.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewCustomerModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#1d6fa4] hover:bg-sky-50 border border-sky-100 rounded-xl transition duration-150 cursor-pointer active:scale-95"
                >
                  <Plus size={14} className="stroke-[2.5]" />
                  Create Customer
                </button>
              </div>

              {/* Large Search Box */}
              <div className="relative">
                <Search className="absolute left-3.5 top-3 text-slate-400 shrink-0" size={15} />
                <input
                  type="text"
                  placeholder="Search registered clients by Name, Phone number, Email, or City..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#1d6fa4]/15 focus:border-[#1d6fa4] text-slate-800 placeholder-slate-400 transition-all duration-200 font-medium"
                />
                {customerSearch && (
                  <button onClick={() => setCustomerSearch("")} className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-650">
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Customer Cards Grid */}
              {filteredCustomers.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
                  <User size={28} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-bold m-0">No registered customers match</p>
                  <button
                    type="button"
                    onClick={() => setShowNewCustomerModal(true)}
                    className="mt-3 px-3 py-1.5 text-xs font-bold bg-[#1d6fa4] text-white hover:bg-[#15537c] rounded-xl border-none transition cursor-pointer"
                  >
                    Register New Customer
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[360px] overflow-y-auto pr-1">
                  {filteredCustomers.map((c) => {
                    const isSelected = selectedCustomerId === c.id;
                    const avatarStyle = c.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCustomerId(c.id)}
                        className={`border rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-200 flex items-start gap-3.5 relative group ${
                          isSelected
                            ? "border-[#1d6fa4] bg-[#1d6fa4]/5 shadow-sm"
                            : "border-slate-200 hover:border-slate-350 bg-white"
                        }`}
                      >
                        {/* Avatar */}
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs border shrink-0 ${
                          isSelected ? "bg-[#1d6fa4] text-white border-transparent" : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}>
                          {avatarStyle}
                        </div>

                        {/* Customer Information */}
                        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                          <h4 className="text-xs font-bold text-slate-900 truncate leading-tight group-hover:text-[#1d6fa4] transition-colors">{c.name}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold truncate leading-none mt-0.5">{c.email}</span>
                          
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2.5">
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-500">
                              <Phone size={10} />
                              {c.phone}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-500">
                              <MapPin size={10} />
                              {c.city}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 mt-2">
                            <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold text-[#1d6fa4] bg-sky-50 border border-sky-100 rounded-md">
                              {c.pipelineStage}
                            </span>
                            <span className="inline-flex px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 bg-slate-50 border border-slate-100 rounded-md">
                              Partner: {c.channelPartner}
                            </span>
                          </div>
                        </div>

                        {/* Active select mark */}
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-[#1d6fa4] text-white rounded-full p-0.5 shadow-sm">
                            <Check size={10} className="stroke-[3]" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: QUOTATION TYPE */}
          {currentStep === 2 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 m-0">Quotation Category</h2>
                <p className="text-xs text-slate-450 mt-1 m-0 font-medium">Select the target solar product category for this proposal.</p>
              </div>

              {/* Product Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: "Solar System" as const,
                    title: "Solar Power System",
                    desc: "Rooftop or ground-mount panels with grid options and ROI.",
                    icon: <Sun className="text-amber-500" size={24} />
                  },
                  {
                    id: "Solar Water Heater" as const,
                    title: "Solar Water Heater",
                    desc: "Pressurised or non-pressurised solar vacuum tube thermal heaters.",
                    icon: <Droplet className="text-sky-500" size={24} />
                  },
                  {
                    id: "Solar Water Pump" as const,
                    title: "Solar Water Pump",
                    desc: "Submersible or surface pumps with dynamic solar controller panels.",
                    icon: <Compass className="text-teal-500" size={24} />
                  },
                  {
                    id: "Solar Street Light" as const,
                    title: "Solar Street Light",
                    desc: "All-in-one or split street light setups with integrated lithium backup.",
                    icon: <Lightbulb className="text-indigo-500" size={24} />
                  }
                ].map((p) => {
                  const isSelected = category === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setCategory(p.id)}
                      className={`border rounded-xl p-4.5 cursor-pointer hover:shadow-md transition-all duration-200 flex items-start gap-4 relative group ${
                        isSelected
                          ? "border-[#1d6fa4] bg-[#1d6fa4]/5 shadow-sm"
                          : "border-slate-200 hover:border-slate-350 bg-white"
                      }`}
                    >
                      <div className={`p-2.5 rounded-xl border shrink-0 transition-colors ${
                        isSelected ? "bg-white border-[#1d6fa4]/20" : "bg-slate-50 border-slate-200/80"
                      }`}>
                        {p.icon}
                      </div>

                      <div className="flex-1 flex flex-col gap-0.5">
                        <h4 className="text-sm font-bold text-slate-850 m-0 group-hover:text-[#1d6fa4] transition-colors">{p.title}</h4>
                        <p className="text-[11px] text-slate-450 mt-1 m-0 leading-relaxed font-medium">{p.desc}</p>
                      </div>

                      {isSelected && (
                        <div className="absolute top-4 right-4 bg-[#1d6fa4] text-white rounded-full p-0.5 shadow-sm">
                          <Check size={10} className="stroke-[3]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Conditional Sub-selection for Variant when Solar System */}
              {category === "Solar System" && (
                <div className="border-t border-slate-100 pt-5 mt-2 flex flex-col gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div>
                    <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wide m-0">Choose Grid Variant</h3>
                    <p className="text-[11px] text-slate-450 mt-0.5 m-0 font-medium">Choose how the solar system links with the utility power grid.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {[
                      { id: "On Grid" as const, title: "On-Grid (Net Metering)", desc: "Synchronized with DISCOM grid to export excess production." },
                      { id: "Off Grid" as const, title: "Off-Grid (Standalone)", desc: "Fully battery-backed setup isolated from utility grid supply." },
                      { id: "Hybrid" as const, title: "Hybrid (Grid + Battery)", desc: "Grid connectivity combined with battery storage security." }
                    ].map((v) => {
                      const isSelected = variant === v.id;
                      return (
                        <div
                          key={v.id}
                          onClick={() => setVariant(v.id)}
                          className={`border rounded-xl p-4 cursor-pointer hover:shadow-sm transition-all duration-150 flex flex-col gap-1 relative ${
                            isSelected
                              ? "border-violet-500 bg-violet-50/20 shadow-xs"
                              : "border-slate-200 hover:border-slate-350 bg-white"
                          }`}
                        >
                          <h4 className={`text-xs font-bold m-0 ${isSelected ? "text-violet-700" : "text-slate-800"}`}>
                            {v.title}
                          </h4>
                          <p className="text-[10px] text-slate-450 mt-1 m-0 leading-relaxed font-medium">{v.desc}</p>
                          
                          {isSelected && (
                            <div className="absolute top-3 right-3 bg-violet-600 text-white rounded-full p-0.5 shadow-sm">
                              <Check size={8} className="stroke-[3.5]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* STEP 3: COMMERCIAL DETAILS */}
          {currentStep === 3 && (
            <div className="flex flex-col gap-6">
              
              {/* Section 3.1: Quotation Information */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                  <Calendar size={15} className="text-[#1d6fa4]" />
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Quotation Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Quotation Date *</label>
                    <input
                      type="date"
                      value={quotationDate}
                      onChange={(e) => setQuotationDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-semibold cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Offer Validity *</label>
                    <input
                      type="text"
                      placeholder="e.g. 15 Days"
                      value={validity}
                      onChange={(e) => setValidity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-semibold"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Expected Installation Date</label>
                    <input
                      type="date"
                      value={expectedInstallation}
                      onChange={(e) => setExpectedInstallation(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-semibold cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3.2: Pricing Calculation Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calculator size={15} className="text-[#1d6fa4]" />
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Pricing & Calculations</h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase italic">Interactive Calculator</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Subtotal */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Subtotal Amount (₹) *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-slate-400 text-xs font-semibold select-none">₹</span>
                      <input
                        type="number"
                        value={subtotal}
                        onChange={(e) => setSubtotal(parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>
                  </div>

                  {/* Discount */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Discount Discount (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-slate-400 text-xs font-semibold select-none">₹</span>
                      <input
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>
                  </div>

                  {/* GST */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">GST rate (%) *</label>
                    <div className="relative">
                      <span className="absolute right-3.5 top-2 text-slate-400 text-xs font-semibold select-none">%</span>
                      <input
                        type="number"
                        step={0.1}
                        value={gst}
                        onChange={(e) => setGst(parseFloat(e.target.value) || 0)}
                        className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>
                  </div>

                  {/* Additional */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Additional Charges (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-slate-400 text-xs font-semibold select-none">₹</span>
                      <input
                        type="number"
                        value={additionalCharges}
                        onChange={(e) => setAdditionalCharges(parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Grand Total Highlight Callout Banner */}
                <div className="bg-[#1d6fa4]/5 border border-[#1d6fa4]/10 rounded-xl p-4.5 mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-[#1d6fa4]/10 text-[#1d6fa4] flex items-center justify-center shadow-inner">
                      <DollarSign size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated Grand Total</span>
                      <span className="text-[10px] text-slate-500 font-semibold mt-0.5">Calculated base: (Subtotal - Discount) + Tax + Extra</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 3.3: Terms, Notes, and Remarks */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                  <FileText size={15} className="text-[#1d6fa4]" />
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Payment Terms & Warranty</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Payment Terms</label>
                    <input
                      type="text"
                      placeholder="e.g. 40% Advance, 50% Delivery, 10% Installation"
                      value={paymentTerms}
                      onChange={(e) => setPaymentTerms(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Warranty Summary</label>
                    <input
                      type="text"
                      placeholder="e.g. 5 Years System, 10 Years Inverter, 25 Years Panels"
                      value={warrantySummary}
                      onChange={(e) => setWarrantySummary(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Customer Notes (Printed on Proposal)</label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Write standard annotations, conditions, and special remarks..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 resize-none"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* STEP 4: TECHNICAL DETAILS */}
          {currentStep === 4 && (
            <div className="flex flex-col gap-6">
              
              {/* Category 4.1: Solar Power System Form */}
              {category === "Solar System" && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  
                  {/* Card spec blocks */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                    <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                      <Cpu size={15} className="text-[#1d6fa4]" />
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">System Capacity & Hardware</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Capacity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">System Capacity (kW) *</label>
                        <input
                          type="number"
                          step={0.1}
                          value={systemSizeKw}
                          onChange={(e) => setSystemSizeKw(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                        />
                      </div>

                      {/* Panel Brand */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Solar Panel Brand</label>
                        <input
                          type="text"
                          value={panelBrand}
                          onChange={(e) => setPanelBrand(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Panel Wattage */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Panel Wattage (W)</label>
                        <input
                          type="number"
                          value={panelWattage}
                          onChange={(e) => setPanelWattage(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Calculated Quantity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Panel Quantity (Calculated)</label>
                        <input
                          type="number"
                          readOnly
                          value={panelQuantity}
                          className="w-full px-3 py-2 border border-slate-150 bg-slate-50 text-slate-500 rounded-lg text-xs font-bold outline-none cursor-not-allowed"
                        />
                      </div>

                      {/* Inverter Brand */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Inverter Brand</label>
                        <input
                          type="text"
                          value={inverterBrand}
                          onChange={(e) => setInverterBrand(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Inverter Model */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Inverter Model</label>
                        <input
                          type="text"
                          value={inverterModel}
                          onChange={(e) => setInverterModel(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Structure Type */}
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Structure Type</label>
                        <input
                          type="text"
                          value={structureType}
                          onChange={(e) => setStructureType(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Battery Option */}
                      <div className="flex flex-col justify-end pb-1.5">
                        <label className="flex items-center gap-2 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={batteryIncluded}
                            onChange={(e) => setBatteryIncluded(e.target.checked)}
                            className="w-4.5 h-4.5 text-[#1d6fa4] border-slate-300 rounded cursor-pointer"
                          />
                          <span className="text-xs font-bold text-slate-700">Include Battery Storage?</span>
                        </label>
                      </div>

                      {/* Battery Capacity */}
                      {batteryIncluded && (
                        <div className="flex flex-col gap-1.5 animate-in fade-in slide-in-from-left-4 duration-200">
                          <label className="text-[10px] font-bold uppercase text-slate-500">Battery capacity (kWh)</label>
                          <input
                            type="text"
                            value={batteryCapacity}
                            onChange={(e) => setBatteryCapacity(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Estimation / ROI Cards */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                    <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                      <Activity size={15} className="text-[#1d6fa4]" />
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Expected ROI & Projections</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Generation */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Annual Gen. (kWh)</label>
                        <input
                          type="number"
                          value={annualGeneration}
                          onChange={(e) => setAnnualGeneration(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-bold"
                        />
                      </div>

                      {/* Savings */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Monthly Savings (₹)</label>
                        <input
                          type="number"
                          value={monthlySavings}
                          onChange={(e) => setMonthlySavings(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-bold"
                        />
                      </div>

                      {/* Payback */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Payback Period (Yrs)</label>
                        <input
                          type="number"
                          step={0.1}
                          value={paybackPeriod}
                          onChange={(e) => setPaybackPeriod(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                        />
                      </div>

                      {/* Life */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold uppercase text-slate-500">Plant Life (Years)</label>
                        <input
                          type="number"
                          value={plantLife}
                          onChange={(e) => setPlantLife(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-750 font-bold"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Category 4.2: Solar Water Heater Form */}
              {category === "Solar Water Heater" && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
                  <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                    <Droplet size={15} className="text-[#1d6fa4]" />
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Water Heater Specifications</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Capacity */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Heater Capacity *</label>
                      <input
                        type="text"
                        placeholder="e.g. 200 Liters"
                        value={heaterCapacity}
                        onChange={(e) => setHeaterCapacity(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>

                    {/* Tank Type */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Inner Tank Type</label>
                      <input
                        type="text"
                        placeholder="e.g. Stainless Steel (SS-304)"
                        value={tankType}
                        onChange={(e) => setTankType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* Tube Type */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Vacuum Glass Tube Type</label>
                      <input
                        type="text"
                        value={tubeType}
                        onChange={(e) => setTubeType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* Stand Material */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Stand Assembly Structure</label>
                      <input
                        type="text"
                        value={standMaterial}
                        onChange={(e) => setStandMaterial(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* Warranty */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Product Warranty</label>
                      <input
                        type="text"
                        value={heaterWarranty}
                        onChange={(e) => setHeaterWarranty(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Category 4.3: Solar Water Pump Form */}
              {category === "Solar Water Pump" && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
                  <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                    <Compass size={15} className="text-[#1d6fa4]" />
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Water Pump Specifications</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Pump Type */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Pump Type *</label>
                      <input
                        type="text"
                        placeholder="Submersible or Surface"
                        value={pumpType}
                        onChange={(e) => setPumpType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>

                    {/* Motor details */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Pump Motor Details *</label>
                      <input
                        type="text"
                        placeholder="e.g. 5 HP DC Brushless"
                        value={pumpMotor}
                        onChange={(e) => setPumpMotor(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-750 font-bold"
                      />
                    </div>

                    {/* Pipes */}
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Delivery Pipe Specifications</label>
                      <input
                        type="text"
                        value={pipeDetails}
                        onChange={(e) => setPipeDetails(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* Warranty */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Pump Warranty</label>
                      <input
                        type="text"
                        value={pumpWarranty}
                        onChange={(e) => setPumpWarranty(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700 font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Category 4.4: Solar Street Light Form */}
              {category === "Solar Street Light" && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
                  <div className="border-b border-slate-100 pb-2.5 flex items-center gap-2">
                    <Lightbulb size={15} className="text-[#1d6fa4]" />
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Street Light Specifications</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Pole Details */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Pole Assembly details</label>
                      <input
                        type="text"
                        value={lightPole}
                        onChange={(e) => setLightPole(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* Battery details */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Battery Specs</label>
                      <input
                        type="text"
                        value={lightBattery}
                        onChange={(e) => setLightBattery(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>

                    {/* Panel details */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">PV Panel Wattage</label>
                      <input
                        type="text"
                        value={lightPanel}
                        onChange={(e) => setLightPanel(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>

                    {/* LED details */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">LED Luminaire Wattage</label>
                      <input
                        type="text"
                        value={lightLedWattage}
                        onChange={(e) => setLightLedWattage(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-800 font-bold"
                      />
                    </div>

                    {/* Backup days */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Autonomy Backup Duration</label>
                      <input
                        type="text"
                        value={lightBackup}
                        onChange={(e) => setLightBackup(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* STEP 5: REVIEW */}
          {currentStep === 5 && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-200">
              
              {/* Grand amount banner */}
              <div className="bg-[#1d6fa4] text-white border border-[#1d6fa4]/20 rounded-xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-white/10 text-white flex items-center justify-center border border-white/20 shadow-inner">
                    <FileText size={24} className="stroke-[1.5]" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight m-0 text-white leading-tight">Ready for Submission</h3>
                    <p className="text-[11px] text-white/80 m-0 leading-relaxed font-semibold mt-0.5">Please review the details of the quotation proposal below.</p>
                  </div>
                </div>
                <div className="text-left md:text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/70 block leading-none select-none">Total Proposal Value</span>
                  <span className="text-3xl font-extrabold tracking-tight mt-1.5 block leading-none">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Split summaries in cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                
                {/* Customer summary */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
                    <User size={13.5} className="text-[#1d6fa4]" />
                    Customer Summary
                  </h4>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Client Name</span>
                      <span className="text-slate-800 font-bold">{selectedCustomer?.name}</span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Phone Number</span>
                      <span className="text-slate-800 font-semibold">{selectedCustomer?.phone}</span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Location City</span>
                      <span className="text-slate-800 font-semibold">{selectedCustomer?.city}</span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Installation Address</span>
                      <span className="text-slate-800 font-semibold text-right leading-tight max-w-[200px] truncate" title={selectedCustomer?.address}>
                        {selectedCustomer?.address}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quotation summary type */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
                    <Zap size={13.5} className="text-[#1d6fa4]" />
                    Quotation Specifications
                  </h4>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Product Category</span>
                      <span className="text-slate-800 font-bold">{category}</span>
                    </div>
                    {category === "Solar System" && (
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-slate-400 font-bold">System Connection</span>
                        <span className="text-slate-800 font-bold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded border border-violet-100/50 text-[10px]">
                          {variant}
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Quotation Date</span>
                      <span className="text-slate-800 font-semibold">
                        {new Date(quotationDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400 font-bold">Offer Validity</span>
                      <span className="text-slate-800 font-semibold">{validity}</span>
                    </div>
                  </div>
                </div>

                {/* Commercial specs */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5 md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
                    <Calculator size={13.5} className="text-[#1d6fa4]" />
                    Commercial breakdown
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-1">
                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Subtotal</span>
                      <span className="text-sm font-bold text-slate-800 block mt-1">₹{subtotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Discount Given</span>
                      <span className="text-sm font-bold text-red-600 block mt-1">- ₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Taxes (GST)</span>
                      <span className="text-sm font-bold text-slate-800 block mt-1">
                        ₹{Math.round((subtotal - discount) * (gst / 100)).toLocaleString("en-IN")} <span className="text-[10px] text-slate-400 font-medium">({gst}%)</span>
                      </span>
                    </div>
                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Additional</span>
                      <span className="text-sm font-bold text-slate-800 block mt-1">₹{additionalCharges.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* Technical specs summary */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3.5 md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
                    <Cpu size={13.5} className="text-[#1d6fa4]" />
                    Technical specifications
                  </h4>
                  
                  {category === "Solar System" && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-xs text-slate-700">
                      <div><span className="text-slate-400 font-bold block">Capacity</span> <span className="font-semibold text-slate-900">{systemSizeKw} kW</span></div>
                      <div><span className="text-slate-400 font-bold block">Panel Spec</span> <span className="font-semibold text-slate-900">{panelBrand} {panelWattage}W</span></div>
                      <div><span className="text-slate-400 font-bold block">Panel Quantity</span> <span className="font-semibold text-slate-900">{panelQuantity} Nos</span></div>
                      <div><span className="text-slate-400 font-bold block">Inverter Details</span> <span className="font-semibold text-slate-900">{inverterBrand} ({inverterModel})</span></div>
                      <div><span className="text-slate-400 font-bold block">Structure Mounting</span> <span className="font-semibold text-slate-900 leading-tight block">{structureType}</span></div>
                      <div><span className="text-slate-400 font-bold block">Battery Included?</span> <span className="font-semibold text-slate-900">{batteryIncluded ? `Yes (${batteryCapacity})` : "No"}</span></div>
                      <div><span className="text-slate-400 font-bold block">Annual Generation</span> <span className="font-semibold text-slate-900">{annualGeneration} kWh</span></div>
                      <div><span className="text-slate-400 font-bold block">Warranty Terms</span> <span className="font-semibold text-slate-900 leading-tight block">{warrantySummary}</span></div>
                    </div>
                  )}

                  {category === "Solar Water Heater" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs text-slate-700">
                      <div><span className="text-slate-400 font-bold block">Capacity</span> <span className="font-semibold text-slate-900">{heaterCapacity}</span></div>
                      <div><span className="text-slate-400 font-bold block">Tank Type</span> <span className="font-semibold text-slate-900">{tankType}</span></div>
                      <div><span className="text-slate-400 font-bold block">Tube Details</span> <span className="font-semibold text-slate-900">{tubeType}</span></div>
                      <div><span className="text-slate-400 font-bold block">Mounting Stand</span> <span className="font-semibold text-slate-900">{standMaterial}</span></div>
                      <div><span className="text-slate-400 font-bold block">Product Warranty</span> <span className="font-semibold text-slate-900">{heaterWarranty}</span></div>
                    </div>
                  )}

                  {category === "Solar Water Pump" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs text-slate-700">
                      <div><span className="text-slate-400 font-bold block">Pump Type</span> <span className="font-semibold text-slate-900">{pumpType}</span></div>
                      <div><span className="text-slate-400 font-bold block">Motor Capacity</span> <span className="font-semibold text-slate-900">{pumpMotor}</span></div>
                      <div><span className="text-slate-400 font-bold block">Pipe Details</span> <span className="font-semibold text-slate-900">{pipeDetails}</span></div>
                      <div><span className="text-slate-400 font-bold block">Pump Warranty</span> <span className="font-semibold text-slate-900">{pumpWarranty}</span></div>
                    </div>
                  )}

                  {category === "Solar Street Light" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs text-slate-700">
                      <div><span className="text-slate-400 font-bold block">Pole Detail</span> <span className="font-semibold text-slate-900">{lightPole}</span></div>
                      <div><span className="text-slate-400 font-bold block">Battery Cell</span> <span className="font-semibold text-slate-900">{lightBattery}</span></div>
                      <div><span className="text-slate-400 font-bold block">Street Panel</span> <span className="font-semibold text-slate-900">{lightPanel}</span></div>
                      <div><span className="text-slate-400 font-bold block">LED Wattage</span> <span className="font-semibold text-slate-900">{lightLedWattage}</span></div>
                      <div><span className="text-slate-400 font-bold block">Autonomy Backup</span> <span className="font-semibold text-slate-900">{lightBackup}</span></div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

        </main>

        {/* Right Side Summary Panel (Desktop sticky panel) */}
        <aside className="hidden lg:block w-80 sticky top-24 shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            
            {/* Heading */}
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide m-0">Quotation Summary</h3>
              <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">Updates live as you configure</span>
            </div>

            {/* Config details list */}
            <div className="flex flex-col gap-3 py-1 text-xs">
              {/* Selected Customer */}
              <div className="flex justify-between items-start">
                <span className="text-slate-400 font-bold">Selected Customer</span>
                {selectedCustomer ? (
                  <span className="text-slate-850 font-bold text-right leading-tight truncate max-w-[150px]" title={selectedCustomer.name}>
                    {selectedCustomer.name}
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium italic">None Selected</span>
                )}
              </div>

              {/* Category */}
              <div className="flex justify-between items-baseline">
                <span className="text-slate-400 font-bold">Category</span>
                <span className="text-slate-800 font-bold">{category || "Unselected"}</span>
              </div>

              {/* Variant */}
              {category === "Solar System" && (
                <div className="flex justify-between items-baseline">
                  <span className="text-slate-400 font-bold">Grid Variant</span>
                  <span className="text-slate-800 font-bold">{variant || "Unselected"}</span>
                </div>
              )}

              {/* Active Step Indicator */}
              <div className="flex justify-between items-baseline">
                <span className="text-slate-400 font-bold">Current Step</span>
                <span className="text-[#1d6fa4] font-bold">Step {currentStep} of 5</span>
              </div>
            </div>

            {/* Estimated Pricing Value Box */}
            <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 mt-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Estimated Total</span>
              <span className="text-2xl font-extrabold text-[#1d6fa4] block tracking-tight mt-1 leading-none">
                ₹{grandTotal.toLocaleString("en-IN")}
              </span>
              <span className="text-[9px] text-slate-450 font-semibold block mt-1.5">Includes taxes & charges</span>
            </div>

            {/* Progress indicators in Summary panel */}
            <div className="flex flex-col gap-1.5 mt-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-450">
                <span>COMPLETION STATUS</span>
                <span>{stepProgress}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-350"
                  style={{ width: `${stepProgress}%` }}
                />
              </div>
            </div>

          </div>
        </aside>

      </div>

      {/* Bottom Sticky Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur-xs py-3.5 px-6 shadow-md z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Previous Button */}
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={currentStep === 1}
            className="inline-flex items-center gap-1.5 px-4.5 py-2 border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition active:scale-95 shadow-sm"
          >
            Previous Step
          </button>

          {/* Stepper Center Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              disabled={!selectedCustomerId || !category}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition active:scale-95"
            >
              <Eye size={13.5} />
              Generate Preview
            </button>
            
            <button
              type="button"
              onClick={handleSaveDraft}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl cursor-pointer transition active:scale-95"
            >
              <Save size={13.5} />
              Save Draft
            </button>
          </div>

          {/* Next / Submit Button */}
          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-md hover:shadow-lg active:scale-95 transition"
            >
              Next Step
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSubmitQuotation("Approved")}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-md hover:shadow-lg active:scale-95 transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw size={13.5} className="animate-spin" />
                ) : (
                  <Check size={13.5} className="stroke-[2.5]" />
                )}
                Save Quotation
              </button>

              <button
                type="button"
                onClick={() => handleSubmitQuotation("Pending Approval")}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-md hover:shadow-lg active:scale-95 transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw size={13.5} className="animate-spin" />
                ) : (
                  <ShieldCheck size={13.5} />
                )}
                Request Approval
              </button>
            </div>
          )}

        </div>
      </footer>

      {/* MODAL 1: CREATE NEW CUSTOMER (Inline micro-interaction popup) */}
      {showNewCustomerModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md p-5 flex flex-col gap-4 animate-in zoom-in-95 duration-150">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 m-0">Register New Customer</h3>
              <button
                onClick={() => setShowNewCustomerModal(false)}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-150 rounded-lg transition"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="flex flex-col gap-3.5">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-500">Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Krishnan"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                />
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-500">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="e.g. 9845012345"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-500">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. anand@outlook.com"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                />
              </div>

              {/* City & Channel Partner */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">City</label>
                  <select
                    value={newCustCity}
                    onChange={(e) => setNewCustCity(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Trichy">Trichy</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Channel Partner</label>
                  <input
                    type="text"
                    placeholder="Direct or agency"
                    value={newCustPartner}
                    onChange={(e) => setNewCustPartner(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-500">Installation Address</label>
                <input
                  type="text"
                  placeholder="e.g. 5, Anna Nagar 1st Main Rd"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] text-slate-700"
                />
              </div>

              {/* Button */}
              <button
                type="submit"
                className="w-full py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-lg text-xs font-bold shadow-sm transition active:scale-95 mt-2 cursor-pointer"
              >
                Register & Select Customer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: GENERATE PREVIEW (Glassmorphic document modal preview) */}
      {showPreviewModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 md:p-8 animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-3xl my-auto animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="border-b border-slate-100 py-3.5 px-6 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <FileText size={17} className="text-[#1d6fa4]" />
                <h3 className="text-sm font-bold text-slate-900 m-0">Quotation Preview Sheet</h3>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-150 rounded-lg transition"
              >
                <X size={15} />
              </button>
            </div>

            {/* Document sheet body content */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6 font-sans">
              
              {/* Proposal header branding */}
              <div className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-100 pb-6 gap-4">
                <div className="flex flex-col">
                  <h2 className="text-xl font-black text-slate-800 m-0 flex items-center gap-1.5 tracking-tight uppercase">
                    <Sun className="text-amber-500 fill-amber-500" size={24} />
                    Fuji Solar
                  </h2>
                  <span className="text-[10px] text-slate-450 font-bold uppercase mt-1 leading-none tracking-wider">Premium Green Energy Systems</span>
                  <span className="text-[10px] text-slate-400 font-semibold mt-1">11, OMR Highway, Chennai - 600096</span>
                </div>
                <div className="text-left sm:text-right">
                  <h3 className="text-lg font-black text-[#1d6fa4] uppercase tracking-wide m-0">PROPOSAL QUOTATION</h3>
                  <span className="text-[10px] text-slate-500 font-semibold mt-1.5 block">Quote No: QT-2026-TEMP-XXX</span>
                  <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">
                    Date: {new Date(quotationDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>

              {/* Billing Customer & Summary metadata blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/50 p-4.5 rounded-xl border border-slate-150 text-xs">
                {/* Client info */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Prepared For:</span>
                  <span className="text-sm font-extrabold text-slate-850 block">{selectedCustomer?.name}</span>
                  <span className="text-slate-500 font-medium">{selectedCustomer?.phone}</span>
                  <span className="text-slate-500 font-medium">{selectedCustomer?.email}</span>
                  <span className="text-slate-550 font-semibold mt-1 leading-tight">{selectedCustomer?.address}, {selectedCustomer?.city}</span>
                </div>
                
                {/* Product spec summary */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Project Specification:</span>
                  <span className="text-sm font-extrabold text-[#1d6fa4] block">{category}</span>
                  {category === "Solar System" && (
                    <span className="text-xs text-slate-700 font-semibold">Variant: {variant}</span>
                  )}
                  <span className="text-slate-500 font-medium mt-1">Est. Installation: {new Date(expectedInstallation).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <span className="text-slate-500 font-medium">Proposal Validity: {validity}</span>
                </div>
              </div>

              {/* Hardware specifications details */}
              <div className="flex flex-col gap-2.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">System Bill of Materials & Specs</span>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                        <th className="py-2.5 px-4">Component Spec details</th>
                        <th className="py-2.5 px-4 text-right">Value details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {category === "Solar System" && (
                        <>
                          <tr><td className="py-2 px-4 font-semibold">Capacity Size</td><td className="py-2 px-4 text-right font-bold">{systemSizeKw} kW</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Solar Panels Type</td><td className="py-2 px-4 text-right">{panelBrand} {panelWattage}W ({panelQuantity} Panels)</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Solar Inverter spec</td><td className="py-2 px-4 text-right">{inverterBrand} - {inverterModel}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Structure Bracket</td><td className="py-2 px-4 text-right">{structureType}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Battery Storage</td><td className="py-2 px-4 text-right">{batteryIncluded ? `Included (${batteryCapacity})` : "Not Included"}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Annual Generation Est.</td><td className="py-2 px-4 text-right font-bold text-emerald-700">{annualGeneration} kWh</td></tr>
                        </>
                      )}

                      {category === "Solar Water Heater" && (
                        <>
                          <tr><td className="py-2 px-4 font-semibold">Heater Capacity</td><td className="py-2 px-4 text-right font-bold">{heaterCapacity}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Inner Tank Material</td><td className="py-2 px-4 text-right">{tankType}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Vacuum Tube Design</td><td className="py-2 px-4 text-right">{tubeType}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Supporting Frame Stand</td><td className="py-2 px-4 text-right">{standMaterial}</td></tr>
                        </>
                      )}

                      {category === "Solar Water Pump" && (
                        <>
                          <tr><td className="py-2 px-4 font-semibold">Pump Variant Type</td><td className="py-2 px-4 text-right font-bold">{pumpType}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Motor specification</td><td className="py-2 px-4 text-right">{pumpMotor}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Pipes Layout</td><td className="py-2 px-4 text-right">{pipeDetails}</td></tr>
                        </>
                      )}

                      {category === "Solar Street Light" && (
                        <>
                          <tr><td className="py-2 px-4 font-semibold">Steel Pole Height</td><td className="py-2 px-4 text-right">{lightPole}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">Storage Battery Cell</td><td className="py-2 px-4 text-right font-bold">{lightBattery}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">PV Panel Watts</td><td className="py-2 px-4 text-right">{lightPanel}</td></tr>
                          <tr><td className="py-2 px-4 font-semibold">LED Light Capacity</td><td className="py-2 px-4 text-right font-bold">{lightLedWattage}</td></tr>
                        </>
                      )}

                      <tr>
                        <td className="py-2 px-4 font-semibold">Warranties</td>
                        <td className="py-2 px-4 text-right font-semibold text-sky-700">
                          {category === "Solar System" ? warrantySummary :
                           category === "Solar Water Heater" ? heaterWarranty :
                           category === "Solar Water Pump" ? pumpWarranty :
                           "3 Years Overall"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quotation pricing totals list */}
              <div className="flex flex-col items-end gap-2.5 pt-3.5 border-t border-slate-100 text-xs">
                <div className="w-full sm:w-80 flex flex-col gap-2">
                  <div className="flex justify-between items-baseline text-slate-500">
                    <span className="font-semibold">Subtotal Items Value</span>
                    <span className="font-semibold">₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between items-baseline text-red-600">
                      <span className="font-semibold">Discount Deduction</span>
                      <span className="font-bold">- ₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline text-slate-500">
                    <span className="font-semibold">GST Tax amount ({gst}%)</span>
                    <span className="font-semibold">₹{Math.round((subtotal - discount) * (gst / 100)).toLocaleString("en-IN")}</span>
                  </div>
                  {additionalCharges > 0 && (
                    <div className="flex justify-between items-baseline text-slate-500">
                      <span className="font-semibold">Delivery & Extra Charges</span>
                      <span className="font-semibold">₹{additionalCharges.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline text-slate-900 border-t border-slate-200 pt-2 text-sm">
                    <span className="font-extrabold">Estimated Grand Total</span>
                    <span className="font-black text-[#1d6fa4]">₹{grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Annotations / Notes */}
              <div className="flex flex-col gap-1.5 text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Terms & Notes:</span>
                <p className="m-0 font-medium italic">Payment: {paymentTerms}</p>
                <p className="m-0 font-medium mt-1 leading-relaxed">{notes}</p>
              </div>

            </div>

            {/* Footer buttons */}
            <div className="border-t border-slate-100 py-3.5 px-6 flex items-center justify-end gap-2.5 bg-slate-50/50 rounded-b-2xl">
              <button
                type="button"
                onClick={() => {
                  setShowPreviewModal(false);
                  toast.success("Opening system print dialog", { description: "Simulating document download." });
                }}
                className="px-4 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl cursor-pointer active:scale-95 transition"
              >
                Print PDF
              </button>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-4.5 py-1.5 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer active:scale-95 transition shadow-sm"
              >
                Close Preview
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
        <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-900 forced-light">
          <div className="text-center p-8 bg-white border border-slate-150 rounded-xl shadow-xs">
            <RefreshCw size={24} className="animate-spin mx-auto text-[#1d6fa4] mb-2" />
            <h2 className="text-xs font-bold text-slate-800 m-0">
              Loading quotation wizard...
            </h2>
          </div>
        </div>
      }
    >
      <CreateQuotationWizardInner />
    </Suspense>
  );
}
