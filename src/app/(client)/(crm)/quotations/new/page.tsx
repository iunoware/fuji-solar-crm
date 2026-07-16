"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  ShieldCheck,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface QuotationComment {
  id: string;
  userName: string;
  role: string;
  time: string;
  comment: string;
}

interface QuotationHistory {
  id: string;
  action: string;
  time: string;
}

interface Quotation {
  id: string;
  quotationNumber?: string;
  customerName: string;
  mobileNumber: string;
  address: string;
  city: string;
  ebNumber: string;
  gstNumber: string;
  quotationDate: string;
  projectType: "Residential" | "Commercial" | "Industrial";
  subsidyScheme: string;
  systemSizeKw: number;
  panelBrand: string;
  panelWattage: number;
  panelQuantity: number;
  inverterBrand: string;
  inverterModel: string;
  structureType: string;
  batteryIncluded: boolean;
  ratePerKw: number;
  discount: number;
  gst: number;
  totalAmount: number;
  paymentTerms: string;
  validity: string;
  annualGeneration: number;
  monthlySavings: number;
  paybackPeriod: number;
  plantLife: number;
  notes: string;
  internalRemarks: string;
  template: string;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  status:
    | "Draft"
    | "Pending Approval"
    | "Approved"
    | "Changes Requested"
    | "Sent";
  comments: QuotationComment[];
  history: QuotationHistory[];
}

function NewQuotationPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  // Relations State
  const [relations, setRelations] = useState<{
    customers: any[];
    projects: any[];
  }>({ customers: [], projects: [] });
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [loadedQuotation, setLoadedQuotation] = useState<any>(null);

  // Form Fields State
  const [quotationId, setQuotationId] = useState("");
  const [quotationNumber, setQuotationNumber] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [customerName, setCustomerName] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const u = await res.json();
          setCurrentUser(u);
        }
      } catch (e) {
        console.error("Error loading user profile", e);
      }
    };
    const fetchRelations = async () => {
      try {
        const res = await fetch("/api/quotations/relations");
        if (res.ok) {
          const data = await res.json();
          setRelations(data);
        }
      } catch (e) {
        console.error("Error loading relations", e);
      }
    };
    fetchUser();
    fetchRelations();
  }, []);

  const filteredProjects = useMemo(() => {
    if (!selectedCustomerId) return [];
    return relations.projects.filter(
      (p) => p.customerId === selectedCustomerId,
    );
  }, [selectedCustomerId, relations.projects]);

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setSelectedProjectId("");

    const cust = relations.customers.find((c) => c.id === customerId);
    if (cust) {
      setCustomerName(cust.name);
      setMobileNumber(cust.phone);
      setAddress(cust.address || "");
      setCity(cust.cityName || "Chennai");
    } else {
      setCustomerName("");
      setMobileNumber("");
      setAddress("");
      setCity("Chennai");
    }
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProjectId(projectId);

    const proj = relations.projects.find((p) => p.id === projectId);
    if (proj) {
      if (proj.systemKw) {
        setSystemSizeKw(Number(proj.systemKw));
      }
    }
  };

  useEffect(() => {
    if (loadedQuotation && relations.customers.length > 0) {
      const cleanMobile = loadedQuotation.mobileNumber.replace(/\D/g, "");
      const match = relations.customers.find(
        (c) =>
          c.phone.trim() === loadedQuotation.mobileNumber.trim() ||
          c.phone.replace(/\D/g, "").endsWith(cleanMobile.slice(-10)),
      );
      if (match) {
        setSelectedCustomerId(match.id);
      }
      if (loadedQuotation.projectId) {
        setSelectedProjectId(loadedQuotation.projectId);
      }
    }
  }, [loadedQuotation, relations]);

  const [mobileNumber, setMobileNumber] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Chennai");
  const [ebNumber, setEbNumber] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [quotationDate, setQuotationDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [projectType, setProjectType] =
    useState<Quotation["projectType"]>("Residential");
  const [subsidyScheme, setSubsidyScheme] = useState("PM Surya Ghar Yojana");

  // Solar System Specs State
  const [systemSizeKw, setSystemSizeKw] = useState(5.0);
  const [panelBrand, setPanelBrand] = useState("Waaree");
  const [panelWattage, setPanelWattage] = useState(540);
  const [panelQuantity, setPanelQuantity] = useState(10);
  const [inverterBrand, setInverterBrand] = useState("Growatt");
  const [inverterModel, setInverterModel] = useState("MIN 5000TL-X");
  const [structureType, setStructureType] = useState(
    "Roof Mount (Standard Aluminium)",
  );
  const [batteryIncluded, setBatteryIncluded] = useState(false);

  // Commercial Offer State
  const [ratePerKw, setRatePerKw] = useState(55000);
  const [discount, setDiscount] = useState(10000);
  const [gst, setGst] = useState(13.8); // standard solar GST in India
  const [paymentTerms, setPaymentTerms] = useState(
    "40% Advance, 50% Delivery, 10% Installation",
  );
  const [validity, setValidity] = useState("15 Days");

  // ROI State
  const [annualGeneration, setAnnualGeneration] = useState(7200);
  const [monthlySavings, setMonthlySavings] = useState(4500);
  const [paybackPeriod, setPaybackPeriod] = useState(5.5);
  const [plantLife, setPlantLife] = useState(25);

  // Notes
  const [notes, setNotes] = useState("");
  const [internalRemarks, setInternalRemarks] = useState("");
  const [template, setTemplate] = useState("Residential Template");

  // Keep track of existing comments and history if editing
  const [existingComments, setExistingComments] = useState<QuotationComment[]>(
    [],
  );
  const [existingHistory, setExistingHistory] = useState<QuotationHistory[]>(
    [],
  );
  const [originalStatus, setOriginalStatus] =
    useState<Quotation["status"]>("Draft");
  const [createdBy, setCreatedBy] = useState("Chennai Rep");
  const [createdRole, setCreatedRole] = useState("City Admin");

  const isEditable = useMemo(() => {
    if (!editId) return true;
    if (originalStatus === "Draft" || originalStatus === "Changes Requested")
      return true;
    if (currentUser?.role === "SUPER_ADMIN") return true;
    return false;
  }, [editId, originalStatus, currentUser]);

  // Calculate panel quantities and total amount on inputs changes
  useEffect(() => {
    // Basic calculation for panels quantity: (Size in Watts) / (Panel wattage)
    if (systemSizeKw && panelWattage) {
      const qty = Math.ceil((systemSizeKw * 1000) / panelWattage);
      setPanelQuantity(qty);
    }
  }, [systemSizeKw, panelWattage]);

  // Calculate default ROI parameters on system size changes
  useEffect(() => {
    if (systemSizeKw) {
      // rough solar estimation: 1440 units per kW per year
      const gen = Math.round(systemSizeKw * 1440);
      setAnnualGeneration(gen);
      // rough average cost per unit = ₹7.50
      const sav = Math.round((gen * 7.5) / 12);
      setMonthlySavings(sav);
    }
  }, [systemSizeKw]);

  // Auto calculate total commercial offer amount
  const computedTotalAmount = useMemo(() => {
    const rawVal = ratePerKw * systemSizeKw - discount;
    const base = rawVal > 0 ? rawVal : 0;
    const total = Math.round(base * (1 + gst / 100));
    return total;
  }, [ratePerKw, systemSizeKw, discount, gst]);

  // Calculate Payback Period dynamically
  useEffect(() => {
    if (monthlySavings && computedTotalAmount) {
      const annualSavings = monthlySavings * 12;
      const years = parseFloat(
        (computedTotalAmount / annualSavings).toFixed(1),
      );
      setPaybackPeriod(isNaN(years) || !isFinite(years) ? 0 : years);
    }
  }, [monthlySavings, computedTotalAmount]);

  useEffect(() => {
    if (editId) {
      const loadQuotation = async () => {
        try {
          const res = await fetch(`/api/quotations/${editId}`);
          if (!res.ok) throw new Error(await res.text());
          const found = await res.json();

          setQuotationId(found.id);
          setQuotationNumber(found.quotationNumber || "");
          setCustomerName(found.customerName);
          setMobileNumber(found.mobileNumber);
          setAddress(found.address);
          setCity(found.city);
          setEbNumber(found.ebNumber);
          setGstNumber(found.gstNumber);
          setQuotationDate(found.quotationDate);
          // setProjectType(found.projectType);
          setSubsidyScheme(found.subsidyScheme);
          setSystemSizeKw(found.systemSizeKw);
          setPanelBrand(found.panelBrand);
          setPanelWattage(found.panelWattage);
          setPanelQuantity(found.panelQuantity);
          setInverterBrand(found.inverterBrand);
          setInverterModel(found.inverterModel);
          setStructureType(found.structureType);
          setBatteryIncluded(found.batteryIncluded);
          setRatePerKw(found.ratePerKw);
          setDiscount(found.discount);
          setGst(found.gst);
          setPaymentTerms(found.paymentTerms);
          setValidity(found.validity);
          setAnnualGeneration(found.annualGeneration);
          setMonthlySavings(found.monthlySavings);
          setPaybackPeriod(found.paybackPeriod);
          setPlantLife(found.plantLife);
          setNotes(found.notes);
          setInternalRemarks(found.internalRemarks);
          setTemplate(found.template);
          setExistingComments(found.comments || []);
          setExistingHistory(found.history || []);
          setOriginalStatus(found.status);
          setCreatedBy(found.createdBy);
          setCreatedRole(found.createdRole);

          setLoadedQuotation(found);
        } catch (err: any) {
          console.error("Error loading quotation for edit", err);
          toast.error("Failed to load quotation for edit.");
        }
      };
      loadQuotation();
    } else {
      setQuotationId("");
      setQuotationNumber("Auto Generated");
    }
  }, [editId]);

  const handleSave = async (targetStatus: Quotation["status"]) => {
    if (!selectedCustomerId) {
      toast.error("Please select a registered customer.");
      return;
    }
    // if (!selectedProjectId) {
    //   toast.error("Please select a project.");
    //   return;
    // }
    if (!customerName.trim()) {
      toast.error("Customer name is required.");
      return;
    }
    if (!mobileNumber.trim()) {
      toast.error("Mobile number is required.");
      return;
    }
    if (!systemSizeKw || systemSizeKw <= 0) {
      toast.error("System size is required and must be positive.");
      return;
    }
    if (!ratePerKw || ratePerKw <= 0) {
      toast.error("Rate per KW is required and must be positive.");
      return;
    }

    const payload = {
      customerId: selectedCustomerId,
      customerName,
      mobileNumber,
      address,
      city,
      ebNumber,
      gstNumber,
      quotationDate,
      // projectType,
      subsidyScheme,
      systemSizeKw,
      panelBrand,
      panelWattage,
      panelQuantity,
      inverterBrand,
      inverterModel,
      structureType,
      batteryIncluded,
      ratePerKw,
      discount,
      gst,
      paymentTerms,
      validity,
      annualGeneration,
      monthlySavings,
      paybackPeriod,
      plantLife,
      notes,
      internalRemarks,
      template,
      status: targetStatus,
    };

    try {
      const isEdit = !!editId;
      const url = isEdit ? `/api/quotations/${editId}` : "/api/quotations";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        let parsedErr = errText;
        try {
          const jsonErr = JSON.parse(errText);
          parsedErr = jsonErr.error || errText;
        } catch {}
        throw new Error(parsedErr);
      }

      const result = await res.json();
      toast.success(`Quotation ${result.quotationNumber} saved successfully.`);
      router.push("/quotations");
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to save quotation.");
    }
  };

  return (
    <div className="forced-light bg-slate-50 text-slate-900 min-h-screen w-full flex flex-col font-sans select-none pb-24">
      {/* Top Navigation Strip */}
      <header className="border-b border-slate-200 bg-white px-5 py-4.5 shadow-xs lg:px-8 shrink-0">
        <div className="mx-auto flex max-w-5xl items-center gap-3.5">
          <Link
            href="/quotations"
            className="p-2 border border-slate-200 hover:bg-slate-55 rounded-xl transition text-slate-700 cursor-pointer inline-flex"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-950 m-0">
              {editId ? `Edit Quotation ${editId}` : "Create New Quotation"}
            </h1>
            <p className="mt-0.5 text-[11px] text-gray-500 m-0">
              Build a clean proposal with computed dynamic ROI calculations.
            </p>
          </div>
        </div>
      </header>

      {/* Forms Grid Area */}
      <main className="mx-auto max-w-5xl w-full px-5 mt-6 flex flex-col gap-5">
        {!isEditable && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl flex items-center gap-3 text-xs font-semibold shadow-3xs">
            <AlertCircle size={16} className="text-amber-600 shrink-0" />
            <span>
              This quotation is currently &quot;{originalStatus}&quot; and is
              locked for editing.
            </span>
          </div>
        )}
        <fieldset
          disabled={!isEditable}
          className="border-none p-0 m-0 contents"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {/* Section 1: Customer Details */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                Customer Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Select Customer *
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => handleCustomerChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-250 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 cursor-pointer font-bold"
                  >
                    <option value="">-- Choose Registered Customer --</option>
                    {relations.customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-[10px] font-bold uppercase text-slate-500">Select Project *</label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-250 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 cursor-pointer font-bold"
                >
                  <option value="">-- Choose Customer Project --</option>
                  {filteredProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectName} ({p.projectCode})
                    </option>
                  ))}
                </select>
              </div> */}

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Aditi Sharma"
                    readOnly={!!selectedCustomerId}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] ${!!selectedCustomerId ? "bg-slate-100 text-gray-500 cursor-not-allowed" : "bg-slate-50/20 text-slate-800"}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    readOnly={!!selectedCustomerId}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] ${!!selectedCustomerId ? "bg-slate-100 text-gray-500 cursor-not-allowed" : "bg-slate-50/20 text-slate-800"}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    City
                  </label>
                  <select
                    value={city}
                    disabled={!!selectedCustomerId}
                    onChange={(e) => setCity(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] cursor-pointer ${!!selectedCustomerId ? "bg-slate-100 text-gray-500 cursor-not-allowed" : "bg-slate-50/20 text-slate-800"}`}
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Madurai">Madurai</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Address
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 12, Gandhi Street, T. Nagar"
                    readOnly={!!selectedCustomerId}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] ${!!selectedCustomerId ? "bg-slate-100 text-gray-500 cursor-not-allowed" : "bg-slate-50/20 text-slate-800"}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    EB Connection Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. EB-CH-9988"
                    value={ebNumber}
                    onChange={(e) => setEbNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    GST Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 33AABCS1234F1Z0"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 uppercase"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Project Details */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                Project Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Quotation Number (Readonly)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={quotationNumber || "Auto Generated"}
                    className="w-full px-3 py-2 border border-gray-150 bg-slate-55 rounded-lg text-xs text-gray-500 font-bold outline-none cursor-not-allowed select-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Quotation Date
                  </label>
                  <input
                    type="date"
                    value={quotationDate}
                    onChange={(e) => setQuotationDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Project Type
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) =>
                      setProjectType(e.target.value as Quotation["projectType"])
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 cursor-pointer"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Subsidy Scheme
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. PM Surya Ghar Yojana"
                    value={subsidyScheme}
                    onChange={(e) => setSubsidyScheme(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Solar System Specifications */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                Solar System Specifications
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    System Size (KW) *
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    min={0.1}
                    value={systemSizeKw}
                    onChange={(e) =>
                      setSystemSizeKw(parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Panel Brand
                  </label>
                  <input
                    type="text"
                    value={panelBrand}
                    onChange={(e) => setPanelBrand(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Panel Wattage (W)
                  </label>
                  <input
                    type="number"
                    value={panelWattage}
                    onChange={(e) =>
                      setPanelWattage(parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Panel Quantity (Auto-calc)
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={panelQuantity}
                    className="w-full px-3 py-2 border border-gray-150 bg-slate-55 rounded-lg text-xs text-gray-500 font-bold outline-none cursor-not-allowed"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Inverter Brand
                  </label>
                  <input
                    type="text"
                    value={inverterBrand}
                    onChange={(e) => setInverterBrand(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Inverter Model
                  </label>
                  <input
                    type="text"
                    value={inverterModel}
                    onChange={(e) => setInverterModel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Structure Type
                  </label>
                  <input
                    type="text"
                    value={structureType}
                    onChange={(e) => setStructureType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex items-center gap-2 mt-5 select-none">
                  <input
                    type="checkbox"
                    id="battery"
                    checked={batteryIncluded}
                    onChange={(e) => setBatteryIncluded(e.target.checked)}
                    className="w-4 h-4 text-[#1d6fa4] border-gray-200 rounded cursor-pointer"
                  />
                  <label
                    htmlFor="battery"
                    className="text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Battery Backup Included?
                  </label>
                </div>
              </div>
            </section>

            {/* Section 4: Commercial Offer */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                Commercial Offer
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Rate per KW (₹) *
                  </label>
                  <input
                    type="number"
                    value={ratePerKw}
                    onChange={(e) =>
                      setRatePerKw(parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    GST (%)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={gst}
                    onChange={(e) => setGst(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Total Amount (₹, computed)
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-150 bg-slate-55 rounded-lg text-xs text-[#1d6fa4] font-extrabold cursor-not-allowed select-all">
                    ₹{computedTotalAmount.toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Payment Terms
                  </label>
                  <input
                    type="text"
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Offer Validity
                  </label>
                  <input
                    type="text"
                    value={validity}
                    onChange={(e) => setValidity(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>
              </div>
            </section>

            {/* Section 5: ROI Projection */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                ROI Projection (Estimated)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Annual Generation (KWH, Auto)
                  </label>
                  <input
                    type="number"
                    value={annualGeneration}
                    onChange={(e) =>
                      setAnnualGeneration(parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Monthly Savings (₹, Auto)
                  </label>
                  <input
                    type="number"
                    value={monthlySavings}
                    onChange={(e) =>
                      setMonthlySavings(parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Payback Period (Years)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={paybackPeriod}
                    onChange={(e) =>
                      setPaybackPeriod(parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Plant Life (Years)
                  </label>
                  <input
                    type="number"
                    value={plantLife}
                    onChange={(e) =>
                      setPlantLife(parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 font-bold"
                  />
                </div>
              </div>
            </section>

            {/* Section 6: Additional Information */}
            <section className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 m-0">
                Additional Information
              </h3>
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Template Selection
                  </label>
                  <select
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 cursor-pointer"
                  >
                    <option value="Residential Template">
                      Residential Template
                    </option>
                    <option value="Commercial Template">
                      Commercial Template
                    </option>
                    <option value="Industrial Template">
                      Industrial Template
                    </option>
                    <option value="Subsidy Template">Subsidy Template</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Customer Notes (Printed on Quotation)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Terms relating to site clearance and standard structural foundation layout specifications."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 resize-y"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500">
                    Internal Remarks (Sales/Admin only)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Customer is planning to install in 2 phases. Highly cost-sensitive."
                    value={internalRemarks}
                    onChange={(e) => setInternalRemarks(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs outline-none bg-slate-50/20 focus:bg-white focus:ring-1 focus:ring-[#1d6fa4] focus:border-[#1d6fa4] text-slate-800 resize-y"
                  />
                </div>
              </div>
            </section>
          </div>
        </fieldset>
      </main>

      {/* Sticky Bottom Action bar */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur-xs py-3.5 px-6 shadow-md flex items-center justify-end gap-3 z-9990">
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
          <Link
            href="/quotations"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-xs text-slate-650 decoration-transparent cursor-pointer bg-white"
          >
            <X size={14} />
            Cancel
          </Link>

          {isEditable && (
            <div className="flex items-center gap-3">
              {currentUser?.role === "SUPER_ADMIN" ? (
                <button
                  type="button"
                  onClick={() => handleSave("Approved")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-3xs"
                >
                  <Save size={14} />
                  Save Quotation
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleSave("Draft")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-250 bg-white hover:bg-slate-55 text-slate-800 rounded-xl font-bold text-xs cursor-pointer"
                  >
                    <Save size={14} />
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave("Pending Approval")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1d6fa4] hover:bg-[#15537c] text-white border-none rounded-xl font-bold text-xs cursor-pointer shadow-3xs"
                  >
                    <ShieldCheck size={14} />
                    Request Approval
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function NewQuotationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-900 forced-light">
          <div className="text-center p-8 bg-white border border-slate-150 rounded-xl shadow-xs">
            <RefreshCw
              size={24}
              className="animate-spin mx-auto text-[#1d6fa4] mb-2"
            />
            <h2 className="text-xs font-bold text-slate-800 m-0">
              Loading quotation editor...
            </h2>
          </div>
        </div>
      }
    >
      <NewQuotationPageInner />
    </Suspense>
  );
}
