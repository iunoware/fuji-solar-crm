// src\app\(client)\(crm)\inventory\(components)\StockOutModal.tsx

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { X, Plus, Trash2, Truck, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DispatchSlipData } from "./DispatchSlipModal";
import axios from "axios";

export interface StockOutProjectOption {
  id: string;
  projectCode: string;
  projectName: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    address?: string | null;
    // city?: {
    //   name: string;
    // } | null;
    cityName?: string | null;
    currentStage?: string;
  };
}

export interface InventoryItemForStockOut {
  id: string;
  quantity: number;
  material: {
    id: string;
    name: string;
    unit: string;
    category?: { name: string } | null;
    brand?: { name: string } | null;
    requiresSerialNumber?: boolean;
  };
}

interface StockOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (issueData: DispatchSlipData) => void;
  inventoryItems: InventoryItemForStockOut[];
  projects: StockOutProjectOption[];
}

interface StockOutItemRow {
  inventoryId: string;
  quantity: string;
  serials: string;
}

function parseSerials(text: string) {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

function getCurrentDateTimeLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default function StockOutModal({
  isOpen,
  onClose,
  onSuccess,
  inventoryItems,
  projects,
}: StockOutModalProps) {
  const [projectId, setProjectId] = useState("");
  const [issuedAt, setIssuedAt] = useState(getCurrentDateTimeLocal());
  const [deliveryVehicleNo, setDeliveryVehicleNo] = useState("");
  const [deliveryPersonName, setDeliveryPersonName] = useState("");
  const [deliveryPersonPhone, setDeliveryPersonPhone] = useState("");
  const [receivedByName, setReceivedByName] = useState("");
  const [receivedByPhone, setReceivedByPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [remarks, setRemarks] = useState("");
  const [projectSearch, setProjectSearch] = useState("");

  const [items, setItems] = useState<StockOutItemRow[]>([
    { inventoryId: "", quantity: "", serials: "" },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter projects eligible for Stock Out (INVOICE_GENERATED or later valid operational stages)
  const ELIGIBLE_STAGES = [
    "INVOICE_GENERATED",
    "PAYMENT_RECEIVED",
    "INSTALLATION_IN_PROGRESS",
    "INSTALLATION_COMPLETED",
    "RECONCILIATION_PENDING",
    "SERVICE_MAINTENANCE",
  ];

  const eligibleProjects = useMemo(() => {
    return projects.filter((p) => {
      const stage = p.customer?.currentStage || "";
      console.log(p);
      const isStageEligible = ELIGIBLE_STAGES.includes(stage) || stage === "";
      if (!isStageEligible) return false;

      if (!projectSearch.trim()) return true;

      const query = projectSearch.toLowerCase().trim();

      return (
        p.projectCode.toLowerCase().includes(query) ||
        p.projectName.toLowerCase().includes(query) ||
        p.customer.name.toLowerCase().includes(query) ||
        (p.customer.cityName && p.customer.cityName.includes(query)) ||
        (p.customer.phone && p.customer.phone.includes(query)) ||
        (p.customer.address && p.customer.address.toLowerCase().includes(query))
      );
    });
  }, [projects, projectSearch]);

  const selectedProject = useMemo(() => {
    return projects.find((p) => p.id === projectId) || null;
  }, [projects, projectId]);

  // When project is selected, auto-fill address if not manually modified
  useEffect(() => {
    if (selectedProject) {
      if (selectedProject.customer.address) {
        setDeliveryAddress(selectedProject.customer.address);
      }
    }
  }, [projectId, selectedProject]);

  if (!isOpen) return null;

  const addItemRow = () => {
    setItems((prev) => [...prev, { inventoryId: "", quantity: "", serials: "" }]);
  };

  const removeItemRow = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateItemRow = (index: number, field: keyof StockOutItemRow, value: string) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  };

  const getAvailableStock = (inventoryId: string): number => {
    const inv = inventoryItems.find((i) => i.id === inventoryId);
    return inv ? Number(inv.quantity) : 0;
  };

  const requiresSerial = (inventoryId: string) =>
    inventoryItems.find((i) => i.id === inventoryId)?.material.requiresSerialNumber ===
    true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectId) {
      toast.error("Please select a Project.");
      return;
    }
    if (!deliveryVehicleNo.trim()) {
      toast.error("Vehicle Number is required.");
      return;
    }
    if (!deliveryPersonName.trim()) {
      toast.error("Driver Name is required.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(deliveryPersonPhone.trim())) {
      toast.error("Please enter a valid 10-digit Indian phone number for Driver.");
      return;
    }
    if (!receivedByName.trim()) {
      toast.error("Receiver Name is required.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(receivedByPhone.trim())) {
      toast.error("Please enter a valid 10-digit Indian phone number for Receiver.");
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error("Delivery Address is required.");
      return;
    }

    const validItems = items.filter(
      (item) => item.inventoryId.trim() !== "" && Number(item.quantity) > 0,
    );

    if (validItems.length === 0) {
      toast.error("Please add at least one material with a valid quantity to dispatch.");
      return;
    }

    // Check duplicate material selections
    const invIds = validItems.map((i) => i.inventoryId);
    if (new Set(invIds).size !== invIds.length) {
      toast.error(
        "Duplicate materials selected. Please combine quantities into one row.",
      );
      return;
    }

    // Frontend stock check
    for (const item of validItems) {
      const inv = inventoryItems.find((i) => i.id === item.inventoryId);
      const requested = Number(item.quantity);
      const available = inv ? Number(inv.quantity) : 0;

      if (requested > available) {
        toast.error(
          `Insufficient stock for ${inv?.material.name || "selected material"}. Available: ${available}, Requested: ${requested}.`,
        );
        return;
      }
    }

    // Serial number check
    for (const item of validItems) {
      const inv = inventoryItems.find((i) => i.id === item.inventoryId);
      if (!inv?.material.requiresSerialNumber) continue;

      const qty = Number(item.quantity);

      if (!Number.isInteger(qty)) {
        toast.error(`${inv.material.name}: quantity must be a whole number.`);
        return;
      }

      const serials = parseSerials(item.serials);

      if (serials.length !== qty) {
        toast.error(
          `${inv.material.name}: enter ${qty} serial numbers (you entered ${serials.length}).`,
        );
        return;
      }

      if (new Set(serials).size !== serials.length) {
        toast.error(`${inv.material.name}: duplicate serial numbers in the list.`);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload = {
        projectId,
        issuedAt: issuedAt ? new Date(issuedAt).toISOString() : undefined,
        deliveryVehicleNo: deliveryVehicleNo.trim().toUpperCase(),
        deliveryPersonName: deliveryPersonName.trim(),
        deliveryPersonPhone: deliveryPersonPhone.trim(),
        receivedByName: receivedByName.trim(),
        receivedByPhone: receivedByPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        remarks: remarks.trim() || null,
        items: validItems.map((item) => ({
          inventoryId: item.inventoryId,
          quantity: item.quantity,
          serialNumbers: requiresSerial(item.inventoryId)
            ? parseSerials(item.serials)
            : [],
        })),
      };

      // const res = await fetch("/api/material-issues", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      // const data = await res.json();

      const res = await axios.post("/api/material-issues", payload);
      const data = res.data;

      // if (!res.ok) {
      //   throw new Error(data.error || "Failed to confirm Stock Out");
      // }

      toast.success("Stock Out confirmed successfully!");

      // Reset form
      setProjectId("");
      setIssuedAt(getCurrentDateTimeLocal());
      setDeliveryVehicleNo("");
      setDeliveryPersonName("");
      setDeliveryPersonPhone("");
      setReceivedByName("");
      setReceivedByPhone("");
      setDeliveryAddress("");
      setRemarks("");
      setItems([{ inventoryId: "", quantity: "", serials: "" }]);

      onClose();

      if (data.issue) {
        const issue = data.issue;
        const slipData: DispatchSlipData = {
          issueNumber: issue.issueNumber,
          issuedAt: issue.issuedAt,
          projectCode:
            issue.projectCode ||
            issue.project?.projectCode ||
            selectedProject?.projectCode ||
            "—",
          projectName:
            issue.projectName ||
            issue.project?.projectName ||
            selectedProject?.projectName ||
            "—",
          customerName:
            issue.customerName ||
            issue.project?.customer?.name ||
            selectedProject?.customer?.name ||
            "—",
          customerPhone:
            issue.customerPhone ||
            issue.project?.customer?.phone ||
            selectedProject?.customer?.phone ||
            "—",
          deliveryAddress:
            issue.deliveryAddress || selectedProject?.customer?.address || "—",
          deliveryVehicleNo: issue.deliveryVehicleNo,
          deliveryPersonName: issue.deliveryPersonName,
          deliveryPersonPhone: issue.deliveryPersonPhone,
          receivedByName: issue.receivedByName,
          receivedByPhone: issue.receivedByPhone,
          remarks: issue.remarks,
          issuedByName: issue.issuedBy?.name,
          items: issue.items,
        };
        onSuccess(slipData);
      }
    } catch (err: any) {
      console.error("Stock Out submission error:", err);
      // toast.error(err.message || "Failed to process Stock Out");
      toast.error(
        err.response?.data?.error || err.message || "Failed to process Stock Out",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-3 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
        {/* MODAL HEADER */}
        {/* <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0"> */}
        <div className="px-6 py-4 text-black flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gray-500/20 text-gray-600 flex items-center justify-center">
              <Truck size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black m-0">
                Inventory Stock Out / Material Dispatch
              </h3>
              <p className="text-xs text-black m-0">
                Dispatch materials to active site project & generate printable dispatch
                slip
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            // className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border-none cursor-pointer transition-all disabled:opacity-50"
            className="h-8 w-8 rounded-lg bg-gray-200 hover:bg-gray-300 text-slate-900 flex items-center justify-center border-none cursor-pointer transition-all disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        {/* MODAL BODY */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 flex flex-col gap-5"
        >
          {/* SECTION 1: PROJECT SELECTION */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Select Project <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Search project or customer..."
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                className="px-2.5 py-1 text-xs text-black border border-slate-300 rounded-md outline-none focus:border-blue-600 bg-white"
              />
            </div>

            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 bg-white outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="">-- Choose Project --</option>
              {eligibleProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectCode} — {p.projectName} ({p.customer.name} -{" "}
                  {/* {p.customer.city?.name || "Madurai"}) */}
                  {p.customer.cityName})
                </option>
              ))}
            </select>

            {selectedProject && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    Customer:
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedProject.customer.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    Phone:
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedProject.customer.phone}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">
                    City:
                  </span>
                  <span className="font-bold text-slate-900">
                    {/* {selectedProject.customer.cityName || "HQ Madurai"} */}
                    {selectedProject.customer.cityName || "-"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: LOGISTICS & RECEIVER DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Stock Out Date & Time <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={issuedAt}
                onChange={(e) => setIssuedAt(e.target.value)}
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Vehicle Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Example: TN 58 AB 1234"
                value={deliveryVehicleNo}
                onChange={(e) => setDeliveryVehicleNo(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Driver Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Enter driver's name"
                value={deliveryPersonName}
                onChange={(e) => setDeliveryPersonName(e.target.value)}
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Driver Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                placeholder="10-digit Indian mobile number"
                value={deliveryPersonPhone}
                onChange={(e) =>
                  setDeliveryPersonPhone(e.target.value.replace(/\D/g, ""))
                }
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Receiver Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Site supervisor or recipient name"
                value={receivedByName}
                onChange={(e) => setReceivedByName(e.target.value)}
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Receiver Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                placeholder="10-digit Indian mobile number"
                value={receivedByPhone}
                onChange={(e) => setReceivedByPhone(e.target.value.replace(/\D/g, ""))}
                className="w-full px-3 py-2 text-black border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                placeholder="Enter site delivery address..."
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full px-3 py-2 text-gray-800 border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600 resize-none"
              />
            </div>
          </div>

          {/* SECTION 3: MULTI-MATERIAL DISPATCH SELECTOR */}
          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Dispatch Materials <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={addItemRow}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={14} />
                Add Material
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {items.map((row, idx) => {
                const available = getAvailableStock(row.inventoryId);
                const requested = Number(row.quantity || 0);
                const isInsufficient = row.inventoryId !== "" && requested > available;

                return (
                  <div
                    key={idx}
                    className={`grid grid-cols-12 gap-2.5 items-center p-3 rounded-xl border transition-all ${
                      isInsufficient
                        ? "border-red-300 bg-red-50/40"
                        : "border-slate-200 bg-slate-50/50"
                    }`}
                  >
                    <div className="col-span-6 md:col-span-6">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Material #{idx + 1}
                      </label>
                      <select
                        value={row.inventoryId}
                        // onChange={(e) =>
                        //   updateItemRow(idx, "inventoryId", e.target.value)
                        // }
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, inventoryId: e.target.value, serials: "" }
                                : item,
                            ),
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 bg-white outline-none focus:border-blue-600 cursor-pointer"
                      >
                        <option value="">-- Select Material --</option>
                        {inventoryItems.map((inv) => (
                          <option key={inv.id} value={inv.id}>
                            {inv.material.name} (
                            {inv.material.category?.name || "General"}) — Stock:{" "}
                            {inv.quantity} {inv.material.unit}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-2 md:col-span-2 text-center">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Available
                      </label>
                      <span className="text-xs font-mono font-bold text-slate-700">
                        {row.inventoryId ? `${available}` : "-"}
                      </span>
                    </div>

                    <div className="col-span-3 md:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Dispatch Qty
                      </label>
                      <input
                        type="number"
                        step="1"
                        min={1}
                        placeholder="Qty"
                        value={row.quantity}
                        onChange={(e) => updateItemRow(idx, "quantity", e.target.value)}
                        className={`w-full px-2.5 py-1.5 border rounded-lg text-xs font-semibold outline-none focus:border-blue-600 ${
                          isInsufficient
                            ? "border-red-500 text-red-700 bg-red-50"
                            : "border-slate-300 bg-white text-slate-900"
                        }`}
                      />
                    </div>

                    <div className="col-span-1 flex justify-end">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center border-none cursor-pointer transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    {isInsufficient && (
                      <div className="col-span-12 flex items-center gap-1.5 text-[11px] font-bold text-red-600 mt-1">
                        <AlertCircle size={13} />
                        <span>
                          Insufficient stock! Available: {available}, Requested:{" "}
                          {requested}.
                        </span>
                      </div>
                    )}

                    {requiresSerial(row.inventoryId) && (
                      <div className="col-span-12 mt-1">
                        <div className="mb-0.5 flex items-center justify-between">
                          <label className="text-[10px] font-bold uppercase text-slate-500">
                            Serial Numbers (one per line){" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <span
                            className={`text-[10px] font-bold ${
                              parseSerials(row.serials).length === requested
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }`}
                          >
                            {parseSerials(row.serials).length} / {requested || 0} entered
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          value={row.serials}
                          onChange={(e) => updateItemRow(idx, "serials", e.target.value)}
                          placeholder="Type or paste serial numbers, one per line"
                          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-blue-600"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 4: REMARKS */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
              Remarks / Dispatch Notes
            </label>
            <textarea
              rows={2}
              placeholder="Enter optional dispatch notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3 py-2 text-gray-800 border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-blue-600 resize-none"
            />
          </div>

          {/* FOOTER ACTIONS */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all cursor-pointer bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-none shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Processing Stock Out...
                </>
              ) : (
                <>
                  <Truck size={15} />
                  Confirm Stock Out
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
