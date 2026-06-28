import React, { useState, useEffect, useMemo, useRef } from "react";
import { X, Briefcase, Info, Search } from "lucide-react";
import { toast } from "sonner";

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  cityId: string;
}

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  engineers: Array<{ id: string; name: string }>;
  cities: Array<{ id: string; name: string }>;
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

  // Form fields
  const [systemKw, setSystemKw] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [cityId, setCityId] = useState("");
  const [installationType, setInstallationType] = useState("Roof Mounted Grid-Tie");
  const [priority, setPriority] = useState("NORMAL");
  const [expectedStartDate, setExpectedStartDate] = useState("");
  const [expectedCompletionDate, setExpectedCompletionDate] = useState("");
  const [assignedEngineerId, setAssignedEngineerId] = useState("");
  const [notes, setNotes] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch customers on mount
  useEffect(() => {
    if (!isOpen) return;

    const fetchCustomers = async () => {
      try {
        setIsLoadingCustomers(true);
        const res = await fetch("/api/pipeline");
        if (!res.ok) throw new Error("Failed to load customers");
        const data = await res.json();
        setCustomers(data.customers || []);
      } catch (error: any) {
        console.error("Error fetching customers:", error);
        toast.error("Failed to load customer database");
      } finally {
        setIsLoadingCustomers(false);
      }
    };

    fetchCustomers();
  }, [isOpen]);

  // Click outside to close customer dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered customer list based on search query
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers.slice(0, 10); // Show first 10 by default
    const query = searchQuery.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phone.includes(query) ||
        (c.email && c.email.toLowerCase().includes(query))
    );
  }, [customers, searchQuery]);

  const handleSelectCustomer = (customer: CustomerItem) => {
    setSelectedCustomer(customer);
    setSearchQuery(`${customer.name} (${customer.phone})`);
    setIsDropdownOpen(false);

    // Auto-populate customer fields
    if (customer.address) {
      setProjectLocation(customer.address);
    }
    if (customer.cityId) {
      setCityId(customer.cityId);
    }
  };

  const handleClearCustomer = () => {
    setSelectedCustomer(null);
    setSearchQuery("");
    setProjectLocation("");
    setCityId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error("Please select a customer.");
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer.id,
          systemKw: Number(systemKw),
          projectLocation,
          cityId,
          installationType,
          priority,
          expectedStartDate,
          expectedCompletionDate,
          assignedEngineerId: assignedEngineerId || null,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create project");
      }

      toast.success("Project created successfully!");
      onSuccess();
      onClose();
      // Reset form
      handleClearCustomer();
      setSystemKw("");
      setInstallationType("Roof Mounted Grid-Tie");
      setPriority("NORMAL");
      setExpectedStartDate("");
      setExpectedCompletionDate("");
      setAssignedEngineerId("");
      setNotes("");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong while saving project.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center select-none">
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out_forwards]"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 z-10 mx-4 border border-gray-200 animate-[zoomIn_0.2s_ease-out_forwards] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-150 pb-3.5 mb-4 shrink-0">
          <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Briefcase size={16} className="text-[#1d6fa4]" />
            Create New Project
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-all border-none bg-transparent cursor-pointer flex"
            title="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs font-semibold text-gray-700">
          {/* Customer Selection */}
          <div className="flex flex-col gap-1.5 relative" ref={dropdownRef}>
            <label className="font-bold text-gray-700">
              Select Customer <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                  if (selectedCustomer) setSelectedCustomer(null);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Search by customer name, mobile or email..."
                className="w-full rounded-lg border border-gray-200 bg-white pl-9 pr-9 py-2 text-xs outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 font-semibold animate-none"
                required
              />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              {selectedCustomer && (
                <button
                  type="button"
                  onClick={handleClearCustomer}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none p-0 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Dropdown Results */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto divide-y divide-gray-100">
                {isLoadingCustomers ? (
                  <div className="p-3 text-center text-gray-450 font-medium">Loading customers...</div>
                ) : filteredCustomers.length === 0 ? (
                  <div className="p-3 text-center text-gray-450 font-medium">No customers found</div>
                ) : (
                  filteredCustomers.map((cust) => (
                    <div
                      key={cust.id}
                      onClick={() => handleSelectCustomer(cust)}
                      className="p-2.5 hover:bg-gray-50 cursor-pointer transition-colors flex justify-between items-center"
                    >
                      <div>
                        <div className="font-bold text-gray-800 text-left">{cust.name}</div>
                        <div className="text-[10px] text-gray-400 font-bold mt-0.5 text-left">{cust.phone}</div>
                      </div>
                      {cust.email && <div className="text-[10px] text-gray-400 truncate font-bold max-w-[150px]">{cust.email}</div>}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Installation Capacity */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                Installation Capacity (kW) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={systemKw}
                onChange={(e) => setSystemKw(e.target.value)}
                placeholder="e.g. 5.0"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 font-semibold"
                required
              />
            </div>

            {/* City */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                City <span className="text-red-500">*</span>
              </label>
              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] cursor-pointer font-semibold appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                required
              >
                <option value="">-- Select City --</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Project Location */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-gray-700">
              Project Location / Site Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="Full installation address..."
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 font-semibold"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Installation Type */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                Installation Type <span className="text-red-500">*</span>
              </label>
              <select
                value={installationType}
                onChange={(e) => setInstallationType(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] cursor-pointer font-semibold appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                required
              >
                <option value="Roof Mounted Grid-Tie">Roof Mounted Grid-Tie</option>
                <option value="Ground Mounted">Ground Mounted</option>
                <option value="Elevated Roof Structure">Elevated Roof Structure</option>
                <option value="Others">Others</option>
              </select>
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                Priority <span className="text-red-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] cursor-pointer font-semibold appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
                required
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Expected Start Date */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                Expected Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={expectedStartDate}
                onChange={(e) => setExpectedStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] font-semibold cursor-pointer"
                required
              />
            </div>

            {/* Expected Completion Date */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-gray-700">
                Expected Completion Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={expectedCompletionDate}
                onChange={(e) => setExpectedCompletionDate(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] font-semibold cursor-pointer"
                required
              />
            </div>
          </div>

          {/* Assigned Engineer */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-gray-700">Assigned Engineer (Optional)</label>
            <select
              value={assignedEngineerId}
              onChange={(e) => setAssignedEngineerId(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] cursor-pointer font-semibold appearance-none"
              style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' height='24' stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><polyline points='6 9 12 15 18 9'></polyline></svg>")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
            >
              <option value="">-- Select Engineer --</option>
              {engineers.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.name}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-gray-700">Notes / Remarks</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any operational comments, site specifics..."
              rows={3}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] focus:ring-1 focus:ring-[#1d6fa4]/10 font-semibold resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-150 pt-4 flex items-center justify-end gap-3.5 shrink-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg text-xs font-semibold cursor-pointer bg-white transition-all hover:border-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#1d6fa4] hover:bg-[#15537c] text-white px-5 py-2 text-xs font-bold rounded-lg shadow-sm hover:shadow transition-all active:scale-[0.98] border-none disabled:opacity-75 flex items-center gap-1.5"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Project"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
