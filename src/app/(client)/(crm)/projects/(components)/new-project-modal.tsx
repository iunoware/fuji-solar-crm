// src\app\(client)\(crm)\projects\(components)\new-project-modal.tsx

/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Briefcase, PackageCheck, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface SiteAssessmentItem {
  id: string;
  buildingOwnerName: string;
  area: string;
  entranceFacing: string;
  numberOfFloors: number;
  mainBoxLocation: string;
  inverterPlacement: string;
  roofAreaSqFt: number;
  shadowIssue: string;
  structureRequirement: string;
  structureDirection: string;
  earthPitSpace: string;
  panelUploadingFeasibility: string;
  recommendedSystemCapacity: string;
  customerInstructions: string | null;
  transitionNote: string;
  completedAt: string;
}

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  cityId: string;
  currentStage?: string;
  city?: {
    id: string;
    name: string;
  };
  latestSiteAssessment: SiteAssessmentItem | null;
}

interface InventoryItem {
  id: string;
  cityId: string;
  materialId: string;
  quantity: number;
  purchaseCost: number | null;
  minimumStock: number | null;
  material: {
    id: string;
    name: string;
    unit: string;
    category: {
      id: string;
      name: string;
    };
    brand: {
      id: string;
      name: string;
    };
  };
}

interface SelectedMaterial {
  inventoryId: string;
  issuedQty: string;
}

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  engineers: Array<{ id: string; name: string }>;
  cities: Array<{ id: string; name: string }>;
}

const selectArrowStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' strokeLinejoin='round' strokeWidth='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
  backgroundSize: "12px",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const selectClass =
  "w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

function formatQty(value: number) {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

export default function NewProjectModal({
  isOpen,
  onClose,
  onSuccess,
  engineers,
  cities,
}: NewProjectModalProps) {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoadingInventory, setIsLoadingInventory] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState<
    Record<string, SelectedMaterial>
  >({});

  const [systemKw, setSystemKw] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [cityId, setCityId] = useState("");
  // const [installationType, setInstallationType] = useState("Roof Mounted Grid-Tie");
  const [priority, setPriority] = useState("NORMAL");
  const [expectedStartDate, setExpectedStartDate] = useState("");
  const [expectedCompletionDate, setExpectedCompletionDate] = useState("");
  const [assignedEngineerId, setAssignedEngineerId] = useState("");
  const [notes, setNotes] = useState("");
  const [siteAssessmentId, setSiteAssessmentId] = useState("");

  const [siteAssessmentForm, setSiteAssessmentForm] = useState({
    buildingOwnerName: "",
    area: "",
    entranceFacing: "",
    numberOfFloors: "",
    mainBoxLocation: "",
    inverterPlacement: "",
    roofAreaSqFt: "",
    shadowIssue: "No",
    structureRequirement: "Normal (3'-5')",
    structureDirection: "",
    earthPitSpace: "Suitable",
    panelUploadingFeasibility: "OK",
    recommendedSystemCapacity: "",
    customerInstructions: "",
    transitionNote: "",
  });

  const [isSaving, setIsSaving] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedMaterialRows = useMemo(() => {
    return Object.values(selectedMaterials).filter((item) => Number(item.issuedQty) > 0);
  }, [selectedMaterials]);

  const totalIssuedItems = selectedMaterialRows.length;

  const resetForm = () => {
    setCustomers([]);
    setSearchQuery("");
    setSelectedCustomer(null);
    setIsDropdownOpen(false);

    setInventory([]);
    setSelectedMaterials({});

    setSystemKw("");
    setProjectLocation("");
    setCityId("");
    // setInstallationType("Roof Mounted Grid-Tie");
    setPriority("NORMAL");
    setExpectedStartDate("");
    setExpectedCompletionDate("");
    setAssignedEngineerId("");
    setNotes("");

    setSiteAssessmentId("");

    setSiteAssessmentForm({
      buildingOwnerName: "",
      area: "",
      entranceFacing: "",
      numberOfFloors: "",
      mainBoxLocation: "",
      inverterPlacement: "",
      roofAreaSqFt: "",
      shadowIssue: "No",
      structureRequirement: "Normal (3'-5')",
      structureDirection: "",
      earthPitSpace: "Suitable",
      panelUploadingFeasibility: "OK",
      recommendedSystemCapacity: "",
      customerInstructions: "",
      transitionNote: "",
    });
  };

  const handleClose = () => {
    if (isSaving) return;
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (!isOpen || selectedCustomer) return;

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        setIsLoadingCustomers(true);

        const params = new URLSearchParams();

        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

        const res = await fetch(`/api/projects/eligible-customers?${params.toString()}`, {
          signal: controller.signal,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load invoice-stage customers");
        }

        setCustomers(data.customers || []);
      } catch (error: any) {
        if (error.name === "AbortError") return;

        console.error("Error fetching eligible customers:", error);
        toast.error(getErrorMessage(error));
      } finally {
        setIsLoadingCustomers(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [isOpen, searchQuery, selectedCustomer]);

  useEffect(() => {
    if (!isOpen || !cityId) {
      setInventory([]);
      setSelectedMaterials({});
      return;
    }

    const controller = new AbortController();

    const fetchInventory = async () => {
      try {
        setIsLoadingInventory(true);

        const res = await fetch(
          `/api/projects/available-inventory?cityId=${encodeURIComponent(cityId)}`,
          {
            signal: controller.signal,
          },
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load available inventory");
        }

        setInventory(data.inventory || []);
        setSelectedMaterials({});
      } catch (error: any) {
        if (error.name === "AbortError") return;

        console.error("Error fetching available inventory:", error);
        toast.error(getErrorMessage(error));
      } finally {
        setIsLoadingInventory(false);
      }
    };

    fetchInventory();

    return () => controller.abort();
  }, [isOpen, cityId]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectCustomer = (customer: CustomerItem) => {
    setSelectedCustomer(customer);
    setSearchQuery(`${customer.name} (${customer.phone})`);
    setIsDropdownOpen(false);

    setProjectLocation(customer.address || "");
    setCityId(customer.cityId || "");

    if (customer.latestSiteAssessment) {
      const assessment = customer.latestSiteAssessment;

      setSiteAssessmentId(assessment.id);

      setSiteAssessmentForm({
        buildingOwnerName: assessment.buildingOwnerName,
        area: assessment.area,
        entranceFacing: assessment.entranceFacing,
        numberOfFloors: String(assessment.numberOfFloors),
        mainBoxLocation: assessment.mainBoxLocation,
        inverterPlacement: assessment.inverterPlacement,
        roofAreaSqFt: String(assessment.roofAreaSqFt),
        shadowIssue: assessment.shadowIssue,
        structureRequirement: assessment.structureRequirement,
        structureDirection: assessment.structureDirection,
        earthPitSpace: assessment.earthPitSpace,
        panelUploadingFeasibility: assessment.panelUploadingFeasibility,
        recommendedSystemCapacity: assessment.recommendedSystemCapacity,
        customerInstructions: assessment.customerInstructions || "",
        transitionNote: assessment.transitionNote,
      });

      const capacity = assessment.recommendedSystemCapacity.replace("kW", "").trim();

      setSystemKw(capacity);
    }
  };

  const handleClearCustomer = () => {
    setSelectedCustomer(null);
    setSearchQuery("");
    setProjectLocation("");
    setCityId("");
    setInventory([]);
    setSelectedMaterials({});

    setSiteAssessmentId("");

    setSiteAssessmentForm({
      buildingOwnerName: "",
      area: "",
      entranceFacing: "",
      numberOfFloors: "",
      mainBoxLocation: "",
      inverterPlacement: "",
      roofAreaSqFt: "",
      shadowIssue: "No",
      structureRequirement: "Normal (3'-5')",
      structureDirection: "",
      earthPitSpace: "Suitable",
      panelUploadingFeasibility: "OK",
      recommendedSystemCapacity: "",
      customerInstructions: "",
      transitionNote: "",
    });
  };

  const updateMaterialQty = (inventoryItem: InventoryItem, value: string) => {
    const cleanValue = value.replace(/[^\d.]/g, "");
    const numericValue = Number(cleanValue);

    if (cleanValue && numericValue > inventoryItem.quantity) {
      toast.error(
        `${inventoryItem.material.name} has only ${formatQty(
          inventoryItem.quantity,
        )} ${inventoryItem.material.unit} available.`,
      );
      return;
    }

    setSelectedMaterials((prev) => {
      const copy = { ...prev };

      if (!cleanValue || numericValue <= 0) {
        delete copy[inventoryItem.id];
        return copy;
      }

      copy[inventoryItem.id] = {
        inventoryId: inventoryItem.id,
        issuedQty: cleanValue,
      };

      return copy;
    });
  };

  const removeMaterial = (inventoryId: string) => {
    setSelectedMaterials((prev) => {
      const copy = { ...prev };
      delete copy[inventoryId];
      return copy;
    });
  };

  const validateMaterialQuantities = () => {
    if (selectedMaterialRows.length === 0) {
      toast.error("Please enter quantity for at least one inventory material.");
      return false;
    }

    for (const selected of selectedMaterialRows) {
      const inventoryItem = inventory.find((item) => item.id === selected.inventoryId);

      if (!inventoryItem) {
        toast.error("Selected inventory material was not found.");
        return false;
      }

      const issuedQty = Number(selected.issuedQty);

      if (!Number.isFinite(issuedQty) || issuedQty <= 0) {
        toast.error("Issued quantity must be greater than 0.");
        return false;
      }

      if (issuedQty > inventoryItem.quantity) {
        toast.error(
          `${inventoryItem.material.name} has only ${formatQty(
            inventoryItem.quantity,
          )} ${inventoryItem.material.unit} available.`,
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error("Please select an invoice-stage customer.");
      return;
    }

    if (!siteAssessmentId) {
      toast.error("Site assessment is required.");
      return;
    }

    if (!validateMaterialQuantities()) {
      return;
    }

    try {
      setIsSaving(true);

      const materials = selectedMaterialRows.map((item) => ({
        inventoryId: item.inventoryId,
        issuedQty: Number(item.issuedQty),
        requiredQty: Number(item.issuedQty),
      }));

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer.id,

          siteAssessmentId,

          siteAssessmentData: {
            buildingOwnerName: siteAssessmentForm.buildingOwnerName,
            area: siteAssessmentForm.area,
            entranceFacing: siteAssessmentForm.entranceFacing,
            numberOfFloors: Number(siteAssessmentForm.numberOfFloors),
            mainBoxLocation: siteAssessmentForm.mainBoxLocation,
            inverterPlacement: siteAssessmentForm.inverterPlacement,
            roofAreaSqFt: Number(siteAssessmentForm.roofAreaSqFt),
            shadowIssue: siteAssessmentForm.shadowIssue,
            structureRequirement: siteAssessmentForm.structureRequirement,
            structureDirection: siteAssessmentForm.structureDirection,
            earthPitSpace: siteAssessmentForm.earthPitSpace,
            panelUploadingFeasibility: siteAssessmentForm.panelUploadingFeasibility,
            recommendedSystemCapacity: siteAssessmentForm.recommendedSystemCapacity,
            customerInstructions: siteAssessmentForm.customerInstructions || null,
            transitionNote: siteAssessmentForm.transitionNote,
          },

          structureType: siteAssessmentForm.structureRequirement.startsWith("Tall")
            ? "TALL"
            : "NORMAL",

          systemKw: Number(systemKw),
          projectLocation,
          cityId,
          // installationType,
          priority,
          expectedStartDate,
          expectedCompletionDate,
          assignedEngineerId: assignedEngineerId || null,
          notes,
          materials,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create project");
      }

      toast.success("Project created and materials issued successfully.");
      onSuccess();
      resetForm();
      onClose();
    } catch (error: unknown) {
      console.error(error);
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-999999 flex items-center justify-center scheme:light">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out_forwards]"
        onClick={handleClose}
      />

      <div className="z-10 mx-4 flex max-h-[92vh] w-full max-w-5xl flex-col rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl animate-[zoomIn_0.2s_ease-out_forwards]">
        <div className="mb-4 flex shrink-0 items-center justify-between border-b border-slate-200 pb-3.5">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-950">
              <Briefcase size={16} className="text-[#1d6fa4]" />
              Create New Project
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Only invoice-generated customers are available here.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="flex cursor-pointer border-none bg-transparent text-slate-400 transition-all hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            title="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto pr-1 text-xs font-semibold text-slate-700"
        >
          <div className="relative flex flex-col gap-1.5" ref={dropdownRef}>
            <label className="font-bold text-slate-700">
              Select Invoice Customer <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);

                  if (selectedCustomer) {
                    setSelectedCustomer(null);
                    setProjectLocation("");
                    setCityId("");
                    setInventory([]);
                    setSelectedMaterials({});
                  }
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Search invoice-stage customer by name, mobile or email..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-xs font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10"
                required
              />

              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              {selectedCustomer && (
                <button
                  type="button"
                  onClick={handleClearCustomer}
                  className="absolute right-3 top-1/2 flex -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-slate-400 hover:text-slate-700"
                  title="Clear customer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {isDropdownOpen && !selectedCustomer && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white text-slate-900 shadow-lg">
                {isLoadingCustomers ? (
                  <div className="p-3 text-center text-xs font-semibold text-slate-500">
                    Loading invoice-stage customers...
                  </div>
                ) : customers.length === 0 ? (
                  <div className="p-3 text-center text-xs font-semibold text-slate-500">
                    No invoice-stage customers found
                  </div>
                ) : (
                  customers.map((customer) => (
                    <button
                      key={customer.id}
                      type="button"
                      onClick={() => handleSelectCustomer(customer)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 border-none bg-white p-2.5 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {customer.name}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-slate-500">
                          {customer.phone}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        {customer.email && (
                          <div className="max-w-45 truncate text-[10px] font-bold text-slate-500">
                            {customer.email}
                          </div>
                        )}
                        {customer.city?.name && (
                          <div className="mt-0.5 text-[10px] font-bold text-slate-400">
                            {customer.city.name}
                          </div>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {selectedCustomer && (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <div className="font-bold">Selected customer</div>
              <div className="mt-1 font-semibold">
                {selectedCustomer.name} · {selectedCustomer.phone}
                {selectedCustomer.city?.name ? ` · ${selectedCustomer.city.name}` : ""}
              </div>
            </div>
          )}

          {selectedCustomer && siteAssessmentId && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
              <div className="mb-4">
                <h4 className="text-xs font-bold text-slate-950">
                  Site Assessment Review
                </h4>
                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                  Review and correct the assessment details before creating the project.
                  These details will be locked after the project is created.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Building Owner Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.buildingOwnerName}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        buildingOwnerName: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Situated At / Area <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.area}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        area: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Entrance Facing <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.entranceFacing}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        entranceFacing: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Number of Floors <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={siteAssessmentForm.numberOfFloors}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        numberOfFloors: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Main Box Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.mainBoxLocation}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        mainBoxLocation: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Inverter / AC-DC Box Placement <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.inverterPlacement}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        inverterPlacement: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Roof Area (Sq. Ft.) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={siteAssessmentForm.roofAreaSqFt}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        roofAreaSqFt: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Shadow Issue <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={siteAssessmentForm.shadowIssue}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        shadowIssue: e.target.value,
                      }))
                    }
                    className={selectClass}
                    style={selectArrowStyle}
                    required
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Structure Requirement <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={siteAssessmentForm.structureRequirement}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        structureRequirement: e.target.value,
                      }))
                    }
                    className={selectClass}
                    style={selectArrowStyle}
                    required
                  >
                    <option value="Normal (3'-5')">Normal (3&apos;-5&apos;)</option>
                    <option value="Tall (6'-8')">Tall (6&apos;-8&apos;)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Structure Direction <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.structureDirection}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        structureDirection: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Earth Pit Space <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={siteAssessmentForm.earthPitSpace}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        earthPitSpace: e.target.value,
                      }))
                    }
                    className={selectClass}
                    style={selectArrowStyle}
                    required
                  >
                    <option value="Suitable">Suitable</option>
                    <option value="Difficult">Difficult</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Panel Uploading Feasibility <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={siteAssessmentForm.panelUploadingFeasibility}
                    onChange={(e) =>
                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        panelUploadingFeasibility: e.target.value,
                      }))
                    }
                    className={selectClass}
                    style={selectArrowStyle}
                    required
                  >
                    <option value="OK">OK</option>
                    <option value="Difficult">Difficult</option>
                    <option value="Not Possible">Not Possible</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">
                    Recommended System Capacity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={siteAssessmentForm.recommendedSystemCapacity}
                    onChange={(e) => {
                      const value = e.target.value;

                      setSiteAssessmentForm((prev) => ({
                        ...prev,
                        recommendedSystemCapacity: value,
                      }));

                      const capacity = value.replace("kW", "").trim();

                      if (!Number.isNaN(Number(capacity))) {
                        setSystemKw(capacity);
                      }
                    }}
                    placeholder="e.g. 5 kW"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-1.5">
                <label className="font-bold text-slate-700">
                  Customer Instructions / Requests
                </label>
                <textarea
                  value={siteAssessmentForm.customerInstructions}
                  onChange={(e) =>
                    setSiteAssessmentForm((prev) => ({
                      ...prev,
                      customerInstructions: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                />
              </div>

              <div className="mt-4 flex flex-col gap-1.5">
                <label className="font-bold text-slate-700">
                  Assessment Note <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={siteAssessmentForm.transitionNote}
                  onChange={(e) =>
                    setSiteAssessmentForm((prev) => ({
                      ...prev,
                      transitionNote: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#1d6fa4]"
                  required
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                Installation Capacity (kW) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={systemKw}
                onChange={(e) => setSystemKw(e.target.value)}
                placeholder="e.g. 5.0"
                className={inputClass}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                City <span className="text-red-500">*</span>
              </label>
              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className={selectClass}
                style={selectArrowStyle}
                disabled={!!selectedCustomer || isSaving}
                required
              >
                <option value="">-- Select City --</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
              {selectedCustomer && (
                <p className="text-[10px] font-semibold text-slate-500">
                  City is locked from the selected customer.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-slate-700">
              Project Location / Site Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="Full installation address..."
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                Installation Type <span className="text-red-500">*</span>
              </label>
              <select
                value={installationType}
                onChange={(e) => setInstallationType(e.target.value)}
                className={selectClass}
                style={selectArrowStyle}
                required
              >
                <option value="Roof Mounted Grid-Tie">Roof Mounted Grid-Tie</option>
                <option value="Ground Mounted">Ground Mounted</option>
                <option value="Elevated Roof Structure">Elevated Roof Structure</option>
                <option value="Others">Others</option>
              </select>
            </div> */}

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                Priority <span className="text-red-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={selectClass}
                style={selectArrowStyle}
                required
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                Expected Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={expectedStartDate}
                onChange={(e) => setExpectedStartDate(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-slate-700">
                Expected Completion Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={expectedCompletionDate}
                min={expectedStartDate || undefined}
                onChange={(e) => setExpectedCompletionDate(e.target.value)}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-slate-700">
              Assigned Engineer (Optional)
            </label>
            <select
              value={assignedEngineerId}
              onChange={(e) => setAssignedEngineerId(e.target.value)}
              className={selectClass}
              style={selectArrowStyle}
            >
              <option value="">-- Select Engineer --</option>
              {engineers.map((engineer) => (
                <option key={engineer.id} value={engineer.id}>
                  {engineer.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-slate-950">
                  <PackageCheck size={15} className="text-[#1d6fa4]" />
                  Project Materials
                </h4>
                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                  Enter the quantity to issue for this project. Inventory will reduce only
                  after saving the project.
                </p>
              </div>

              <div className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                {totalIssuedItems} selected
              </div>
            </div>

            {!selectedCustomer ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-xs font-semibold text-slate-500">
                Select an invoice-stage customer first to load city inventory.
              </div>
            ) : isLoadingInventory ? (
              <div className="rounded-lg border border-slate-200 bg-white p-4 text-center text-xs font-semibold text-slate-500">
                Loading available inventory...
              </div>
            ) : inventory.length === 0 ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-4 text-xs font-semibold text-amber-800">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                No available inventory found for this customer&apos;s city.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="max-h-72 overflow-auto">
                  <table className="w-full min-w-190 border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-100 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-3 py-2 font-bold">Material</th>
                        <th className="px-3 py-2 font-bold">Category</th>
                        <th className="px-3 py-2 font-bold">Brand</th>
                        <th className="px-3 py-2 text-right font-bold">Available</th>
                        <th className="px-3 py-2 text-right font-bold">Issue Qty</th>
                        <th className="px-3 py-2 text-center font-bold">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {inventory.map((item) => {
                        const selected = selectedMaterials[item.id];
                        const issuedQty = selected?.issuedQty || "";

                        return (
                          <tr key={item.id} className="bg-white">
                            <td className="px-3 py-2">
                              <div className="font-bold text-slate-900">
                                {item.material.name}
                              </div>
                              <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                                Unit: {item.material.unit}
                              </div>
                            </td>

                            <td className="px-3 py-2 font-semibold text-slate-600">
                              {item.material.category.name}
                            </td>

                            <td className="px-3 py-2 font-semibold text-slate-600">
                              {item.material.brand.name}
                            </td>

                            <td className="px-3 py-2 text-right font-bold text-slate-900">
                              {formatQty(item.quantity)}{" "}
                              <span className="text-[10px] text-slate-500">
                                {item.material.unit}
                              </span>
                            </td>

                            <td className="px-3 py-2">
                              <input
                                type="number"
                                min="0"
                                // step="0.01"
                                max={item.quantity}
                                value={issuedQty}
                                onChange={(e) => updateMaterialQty(item, e.target.value)}
                                placeholder="0"
                                className="ml-auto w-28 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-xs font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10"
                              />
                            </td>

                            <td className="px-3 py-2 text-center">
                              {issuedQty ? (
                                <button
                                  type="button"
                                  onClick={() => removeMaterial(item.id)}
                                  className="inline-flex cursor-pointer items-center justify-center rounded-md border border-red-100 bg-red-50 p-1.5 text-red-600 transition hover:bg-red-100"
                                  title="Remove quantity"
                                >
                                  <Trash2 size={13} />
                                </button>
                              ) : (
                                <span className="text-[10px] font-semibold text-slate-400">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-slate-700">Notes / Remarks</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any operational comments, site specifics..."
              rows={3}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10"
            />
          </div>

          <div className="sticky bottom-0 flex shrink-0 items-center justify-between gap-3.5 border-t border-slate-200 bg-white pt-4">
            <div className="text-[11px] font-semibold text-slate-500">
              {totalIssuedItems > 0
                ? `${totalIssuedItems} material item${
                    totalIssuedItems > 1 ? "s" : ""
                  } will be issued.`
                : "No material quantity entered yet."}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSaving}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-[#1d6fa4] px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#15537c] hover:shadow active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isSaving ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving...
                  </>
                ) : (
                  "Save Project"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
