// "use client";

// import React, { useState, useEffect, useMemo } from "react";
// import { X, DollarSign, Calendar, FileText, CheckCircle, Info, Landmark } from "lucide-react";
// import { toast } from "sonner";

// import { InvoiceItem } from "../page";

// interface AddPaymentModalProps {
//   invoices: InvoiceItem[];
//   preselectedInvoice: InvoiceItem | null;
//   onClose: () => void;
//   onSuccess: () => void;
// }

// export default function AddPaymentModal({
//   invoices,
//   preselectedInvoice,
//   onClose,
//   onSuccess,
// }: AddPaymentModalProps) {
//   // Form states
//   const [selectedCustomerId, setSelectedCustomerId] = useState("");
//   const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
//   const [amount, setAmount] = useState<number | "">("");
//   const [paidAt, setPaidAt] = useState(() => new Date().toISOString().split("T")[0]);
//   const [paymentMode, setPaymentMode] = useState<"CASH" | "BANK_TRANSFER" | "UPI" | "CHEQUE">("UPI");
//   const [transactionId, setTransactionId] = useState("");
//   const [notes, setNotes] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // 1. Get list of unique customers with unpaid invoices
//   const customerList = useMemo(() => {
//     const customersMap = new Map<string, { id: string; name: string }>();
//     invoices.forEach((inv) => {
//       const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//       const pending = Number(inv.amount) - collected;
//       if (pending > 0.01) {
//         const cust = inv.project.customer;
//         customersMap.set(cust.id, { id: cust.id, name: cust.name });
//       }
//     });
//     return Array.from(customersMap.values()).sort((a, b) => a.name.localeCompare(b.name));
//   }, [invoices]);

//   // 2. Pre-fill state if preselected invoice is provided
//   useEffect(() => {
//     if (preselectedInvoice) {
//       setSelectedCustomerId(preselectedInvoice.project.customer.id);
//       setSelectedInvoiceId(preselectedInvoice.id);
      
//       // Suggest the full remaining balance as default input amount
//       const collected = preselectedInvoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//       const pending = Number(preselectedInvoice.amount) - collected;
//       setAmount(pending > 0 ? Number(pending.toFixed(2)) : "");
//     }
//   }, [preselectedInvoice]);

//   // 3. Dynamic invoices for selected customer
//   const customerInvoices = useMemo(() => {
//     if (!selectedCustomerId) return [];
//     return invoices.filter((inv) => {
//       const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//       const pending = Number(inv.amount) - collected;
//       return inv.project.customer.id === selectedCustomerId && pending > 0.01;
//     });
//   }, [selectedCustomerId, invoices]);

//   // 4. Selected Invoice Information
//   const activeInvoice = useMemo(() => {
//     if (!selectedInvoiceId) return null;
//     return invoices.find((inv) => inv.id === selectedInvoiceId) || null;
//   }, [selectedInvoiceId, invoices]);

//   const activeInvoicePendingBalance = useMemo(() => {
//     if (!activeInvoice) return 0;
//     const collected = activeInvoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//     return Math.max(0, Number(activeInvoice.amount) - collected);
//   }, [activeInvoice]);

//   // Reset invoice select if customer changes and previous invoice is not in customer list
//   const handleCustomerChange = (customerId: string) => {
//     setSelectedCustomerId(customerId);
//     const available = invoices.filter(
//       (inv) => {
//         const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//         const pending = Number(inv.amount) - collected;
//         return inv.project.customer.id === customerId && pending > 0.01;
//       }
//     );
//     if (available.length > 0) {
//       setSelectedInvoiceId(available[0].id);
//       const collected = available[0].payments.reduce((sum, p) => sum + Number(p.amount), 0);
//       const pending = Number(available[0].amount) - collected;
//       setAmount(pending > 0 ? Number(pending.toFixed(2)) : "");
//     } else {
//       setSelectedInvoiceId("");
//       setAmount("");
//     }
//   };

//   const handleInvoiceChange = (invoiceId: string) => {
//     setSelectedInvoiceId(invoiceId);
//     const inv = invoices.find((i) => i.id === invoiceId);
//     if (inv) {
//       const collected = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
//       const pending = Number(inv.amount) - collected;
//       setAmount(pending > 0 ? Number(pending.toFixed(2)) : "");
//     } else {
//       setAmount("");
//     }
//   };

//   // Submit Handler
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedInvoiceId) {
//       toast.error("Please select an invoice.");
//       return;
//     }
//     if (!amount || Number(amount) <= 0) {
//       toast.error("Please enter a valid payment amount.");
//       return;
//     }
//     if (Number(amount) > activeInvoicePendingBalance + 0.01) {
//       toast.error(`Payment cannot exceed the pending balance of ${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(activeInvoicePendingBalance)}`);
//       return;
//     }
//     if (!paidAt) {
//       toast.error("Please select a payment date.");
//       return;
//     }
//     if (paymentMode !== "CASH" && !transactionId.trim()) {
//       toast.error(`Reference number is required for ${paymentMode.replace("_", " ")} payments.`);
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const response = await fetch("/api/payments", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           invoiceId: selectedInvoiceId,
//           amount: Number(amount),
//           paymentMode,
//           transactionId: transactionId.trim() || null,
//           paidAt: new Date(paidAt).toISOString(),
//           notes: notes.trim() || null,
//         }),
//       });

//       if (response.ok) {
//         toast.success("Payment registered successfully!");
//         onSuccess();
//         onClose();
//       } else {
//         const errorData = await response.json();
//         toast.error(errorData.error || "Failed to register payment.");
//       }
//     } catch (error) {
//       console.error("Error registering payment:", error);
//       toast.error("Something went wrong. Please check your connection.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center">
//       {/* Backdrop overlay */}
//       <div
//         className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-[fadeIn_0.2s_ease-out_forwards]"
//         onClick={onClose}
//       />

//       {/* Modal content panel */}
//       <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10 mx-4 border border-gray-205 animate-[zoomIn_0.2s_ease-out_forwards]">
        
//         {/* Header */}
//         <div className="flex items-center justify-between border-b border-gray-150 pb-3.5 mb-4 shrink-0">
//           <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
//             <Landmark size={16} className="text-[#1d6fa4]" />
//             Register Payment
//           </h3>
//           <button
//             onClick={onClose}
//             className="text-gray-400 hover:text-gray-600 transition-all border-none bg-transparent cursor-pointer flex"
//             title="Close"
//           >
//             <X size={16} />
//           </button>
//         </div>

//         {/* Form */}
//         <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-gray-700">
          
//           {/* Customer Selection */}
//           <div className="flex flex-col gap-1.5">
//             <label className="font-bold text-gray-700">Select Customer <span className="text-red-500">*</span></label>
//             <select
//               value={selectedCustomerId}
//               onChange={(e) => handleCustomerChange(e.target.value)}
//               disabled={!!preselectedInvoice}
//               className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none bg-white cursor-pointer disabled:bg-gray-100 disabled:text-gray-500 font-semibold"
//               required
//             >
//               <option value="">-- Choose Customer --</option>
//               {customerList.map((cust) => (
//                 <option key={cust.id} value={cust.id}>
//                   {cust.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Invoice Selection */}
//           <div className="flex flex-col gap-1.5">
//             <label className="font-bold text-gray-700">Select Pending Invoice <span className="text-red-500">*</span></label>
//             <select
//               value={selectedInvoiceId}
//               onChange={(e) => handleInvoiceChange(e.target.value)}
//               disabled={!!preselectedInvoice || !selectedCustomerId}
//               className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none bg-white cursor-pointer disabled:bg-gray-100 disabled:text-gray-500 font-semibold"
//               required
//             >
//               <option value="">-- Choose Invoice --</option>
//               {customerInvoices.map((inv) => (
//                 <option key={inv.id} value={inv.id}>
//                   {inv.invoiceNumber} (Amt: {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(inv.amount))})
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Active Invoice Pending Balance Note */}
//           {activeInvoice && (
//             <div className="p-3 bg-slate-50 border border-gray-200 rounded-xl flex items-start gap-2 text-gray-500 font-medium">
//               <Info size={14} className="text-[#1d6fa4] shrink-0 mt-0.5" />
//               <div>
//                 <p>Selected Invoice: <span className="font-extrabold text-gray-800">{activeInvoice.invoiceNumber}</span></p>
//                 <p className="mt-0.5">Remaining Balance: <span className="font-extrabold text-[#1d6fa4]">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(activeInvoicePendingBalance)}</span></p>
//               </div>
//             </div>
//           )}

//           {/* Amount and Payment Date side-by-side */}
//           <div className="grid grid-cols-2 gap-4">
//             <div className="flex flex-col gap-1.5">
//               <label className="font-bold text-gray-700">Amount Received (₹) <span className="text-red-500">*</span></label>
//               <input
//                 type="number"
//                 min="0.01"
//                 step="0.01"
//                 placeholder="e.g. 50000"
//                 value={amount}
//                 onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
//                 className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] font-semibold"
//                 required
//               />
//             </div>

//             <div className="flex flex-col gap-1.5">
//               <label className="font-bold text-gray-700">Payment Date <span className="text-red-500">*</span></label>
//               <input
//                 type="date"
//                 value={paidAt}
//                 onChange={(e) => setPaidAt(e.target.value)}
//                 className="border border-gray-250 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#1d6fa4] font-semibold"
//                 required
//               />
//             </div>
//           </div>

//           {/* Payment Method and Reference Number */}
//           <div className="grid grid-cols-2 gap-4">
//             <div className="flex flex-col gap-1.5">
//               <label className="font-bold text-gray-700">Payment Method <span className="text-red-500">*</span></label>
//               <select
//                 value={paymentMode}
//                 onChange={(e) => setPaymentMode(e.target.value as any)}
//                 className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none bg-white cursor-pointer font-semibold"
//                 required
//               >
//                 <option value="UPI">UPI</option>
//                 <option value="BANK_TRANSFER">Bank Transfer</option>
//                 <option value="CASH">Cash</option>
//                 <option value="CHEQUE">Cheque</option>
//               </select>
//             </div>

//             <div className="flex flex-col gap-1.5">
//               <label className="font-bold text-gray-700">
//                 Reference / Txn ID {paymentMode !== "CASH" && <span className="text-red-500">*</span>}
//               </label>
//               <input
//                 type="text"
//                 placeholder="e.g. TXN100238"
//                 value={transactionId}
//                 onChange={(e) => setTransactionId(e.target.value)}
//                 disabled={paymentMode === "CASH"}
//                 className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] disabled:bg-gray-100 disabled:text-gray-400 font-semibold"
//                 required={paymentMode !== "CASH"}
//               />
//             </div>
//           </div>

//           {/* Notes */}
//           <div className="flex flex-col gap-1.5">
//             <label className="font-bold text-gray-700">Remarks / Notes</label>
//             <textarea
//               rows={2}
//               placeholder="Add payment verification codes, clearing dates, bank names..."
//               value={notes}
//               onChange={(e) => setNotes(e.target.value)}
//               className="border border-gray-250 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#1d6fa4] resize-none font-medium text-gray-800"
//             />
//           </div>

//           {/* Actions */}
//           <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100 mt-4">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-650 text-xs font-semibold rounded-xl cursor-pointer transition-colors bg-white active:scale-95"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={isSubmitting}
//               className="bg-[#1d6fa4] hover:bg-[#15537c] text-white text-xs font-semibold px-4.5 py-2.5 rounded-xl cursor-pointer transition-all border-none shadow-md shadow-[#1d6fa4]/10 active:scale-95 disabled:opacity-50"
//             >
//               {isSubmitting ? "Registering..." : "Submit Payment"}
//             </button>
//           </div>

//         </form>
//       </div>
//     </div>
//   );
// }
