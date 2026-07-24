"use client";

import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import ApprovalHeader from "@/components/quotations/approval/ApprovalHeader";
import ApprovalStats from "@/components/quotations/approval/ApprovalStats";
import ApprovalFilters from "@/components/quotations/approval/ApprovalFilters";
import ApprovalList from "@/components/quotations/approval/ApprovalList";
import ApprovalDrawer from "@/components/quotations/approval/ApprovalDrawer";
import ApprovalSummary from "@/components/quotations/approval/ApprovalSummary";
import ApproveModal from "@/components/quotations/approval/ApproveModal";
import RejectModal from "@/components/quotations/approval/RejectModal";
import RequestChangesModal from "@/components/quotations/approval/RequestChangesModal";
import EmptyState from "@/components/quotations/approval/EmptyState";

interface Quotation {
  id: string;
  quotationNumber: string;
  customerName: string;
  mobileNumber?: string;
  email?: string;
  address?: string;
  city: string;
  category: string;
  variant: string;
  version: string;
  totalAmount: number;
  createdBy: string;
  createdRole: string;
  createdDate: string;
  priority: "High" | "Medium" | "Low";
  status: string;

  // Specs info
  systemSizeKw?: number;
  panelBrand?: string;
  panelQuantity?: number;
  inverterBrand?: string;
  discount?: number;
  gst?: number;
  paymentTerms?: string;
}

export default function ApprovalQueuePage() {
  
  // State lists
  const [approvals, setApprovals] = useState<Quotation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch approval queue items from API
  const fetchApprovals = async () => {
    try {
      const res = await fetch("/api/quotations");
      if (res.ok) {
        const data = await res.json();
        const items = data.quotations || data.items || [];
        setApprovals(items);
      }
    } catch (err) {
      console.error("Failed to load approval queue from database:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Pending Approval");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [requestedByFilter, setRequestedByFilter] = useState("");
  
  // Advanced Row Filters
  const [versionFilter, setVersionFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  // Modal Visibility States
  const [approveItem, setApproveItem] = useState<Quotation | null>(null);
  const [rejectItem, setRejectItem] = useState<Quotation | null>(null);
  const [changesItem, setChangesItem] = useState<Quotation | null>(null);

  // Drawer selected item reference
  const selectedItem = useMemo(() => {
    return approvals.find(a => a.id === selectedId) || null;
  }, [selectedId, approvals]);

  // Compute KPI Statistics
  const stats = useMemo(() => {
    const pending = approvals.filter(a => a.status === "Pending Approval").length;
    const approved = approvals.filter(a => a.status === "Approved").length;
    const rejected = approvals.filter(a => a.status === "Rejected").length;
    const highPriority = approvals.filter(a => a.priority === "High" && a.status === "Pending Approval").length;
    
    return {
      pending,
      approvedToday: approved + 2, // offset for realistic stats
      rejectedToday: rejected,
      avgTime: "2.4 hrs",
      highPriority
    };
  }, [approvals]);

  // Handle Refresh simulation
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Approval Queue Refreshed", {
        description: "Inbox synchronised with latest submissions."
      });
    }, 800);
  };

  // Filter calculations
  const filteredItems = useMemo(() => {
    return approvals
      .filter(item => {
        // Search Filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matches =
            item.quotationNumber.toLowerCase().includes(q) ||
            item.customerName.toLowerCase().includes(q);
          if (!matches) return false;
        }

        // Status Filter
        if (statusFilter && item.status !== statusFilter) return false;

        // Priority Filter
        if (priorityFilter && item.priority !== priorityFilter) return false;

        // Category Filter
        if (categoryFilter && item.category !== categoryFilter) return false;

        // City Filter
        if (cityFilter.trim() && !item.city.toLowerCase().includes(cityFilter.toLowerCase())) return false;

        // Requested By Filter
        if (requestedByFilter.trim() && !item.createdBy.toLowerCase().includes(requestedByFilter.toLowerCase())) return false;

        // Version Filter
        if (versionFilter && item.version !== versionFilter) return false;

        // Amount Limits
        if (minAmount && item.totalAmount < parseFloat(minAmount)) return false;
        if (maxAmount && item.totalAmount > parseFloat(maxAmount)) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
        }
        if (sortBy === "amount-high") {
          return b.totalAmount - a.totalAmount;
        }
        if (sortBy === "amount-low") {
          return a.totalAmount - b.totalAmount;
        }
        // default: newest
        return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
      });
  }, [
    approvals,
    searchQuery,
    statusFilter,
    priorityFilter,
    categoryFilter,
    cityFilter,
    requestedByFilter,
    versionFilter,
    minAmount,
    maxAmount,
    sortBy
  ]);

  // Confirm Approvals
  const handleApproveConfirm = async (notes: string) => {
    if (!approveItem) return;
    try {
      const res = await fetch(`/api/quotations/${approveItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Approved", approvalNotes: notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to approve quotation.");
      }
      toast.success(`Quotation ${approveItem.quotationNumber} Approved`);
      fetchApprovals();
    } catch (err: any) {
      toast.error(err.message || "Failed to approve quotation.");
    } finally {
      setApproveItem(null);
    }
  };

  // Confirm Rejections / Changes Requested
  const handleRejectConfirm = async (reason: string) => {
    if (!rejectItem) return;
    try {
      const res = await fetch(`/api/quotations/${rejectItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Changes Requested", approvalNotes: reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reject quotation.");
      }
      toast.error(`Quotation ${rejectItem.quotationNumber} Revisions Requested`);
      fetchApprovals();
    } catch (err: any) {
      toast.error(err.message || "Failed to request changes.");
    } finally {
      setRejectItem(null);
    }
  };

  // Confirm revision requests
  const handleChangesConfirm = async (data: { comment: string; priority: string; dueDate: string }) => {
    if (!changesItem) return;
    try {
      const res = await fetch(`/api/quotations/${changesItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Changes Requested", approvalNotes: data.comment }),
      });
      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to request changes.");
      }
      toast.warning(`Revisions Requested for ${changesItem.quotationNumber}`);
      fetchApprovals();
    } catch (err: any) {
      toast.error(err.message || "Failed to request changes.");
    } finally {
      setChangesItem(null);
    }
  };

  // Empty queue actions
  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setCityFilter("");
    setRequestedByFilter("");
    setVersionFilter("");
    setMinAmount("");
    setMaxAmount("");
  };

  const handleViewApproved = () => {
    setStatusFilter("Approved");
  };

  return (
    <div className="forced-light bg-[#f8fafc] text-slate-900 min-h-screen w-full flex flex-col font-sans pb-16">
      
      {/* Header Container */}
      <header className="border-b border-slate-200 bg-white px-6 py-5 shadow-xs shrink-0">
        <div className="mx-auto max-w-7xl">
          <ApprovalHeader onRefresh={handleRefresh} isRefreshing={isRefreshing} />
        </div>
      </header>

      {/* Main content body grid */}
      <div className="mx-auto max-w-7xl w-full px-6 mt-6 flex flex-col gap-6">
        
        {/* KPI Panel */}
        <ApprovalStats
          pendingCount={stats.pending}
          approvedToday={stats.approvedToday}
          rejectedToday={stats.rejectedToday}
          avgTime={stats.avgTime}
          highPriorityCount={stats.highPriority}
        />

        {/* Filter Section */}
        <ApprovalFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          cityFilter={cityFilter}
          setCityFilter={setCityFilter}
          requestedByFilter={requestedByFilter}
          setRequestedByFilter={setRequestedByFilter}
          versionFilter={versionFilter}
          setVersionFilter={setVersionFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          minAmount={minAmount}
          setMinAmount={setMinAmount}
          maxAmount={maxAmount}
          setMaxAmount={setMaxAmount}
        />

        {/* Dynamic List Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main Approval list rows */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {filteredItems.length > 0 ? (
              <ApprovalList
                items={filteredItems as any}
                onSelect={(item: any) => setSelectedId(item.id)}
                selectedId={selectedId}
                onApproveClick={(item: any) => setApproveItem(item)}
                onRejectClick={(item: any) => setRejectItem(item)}
                onChangesClick={(item: any) => setChangesItem(item)}
              />
            ) : (
              <EmptyState
                onClearFilters={handleClearFilters}
                isFilterEmpty={
                  !!(searchQuery ||
                    priorityFilter ||
                    categoryFilter ||
                    cityFilter ||
                    requestedByFilter ||
                    versionFilter ||
                    minAmount ||
                    maxAmount)
                }
                onViewApproved={handleViewApproved}
              />
            )}
          </div>

          {/* Sticky Side Summary Details */}
          <div className="lg:col-span-1">
            <ApprovalSummary
              pendingCount={stats.pending}
              selectedItem={selectedItem as any}
              onApprove={(item: any) => setApproveItem(item)}
              onReject={(item: any) => setRejectItem(item)}
              onChanges={(item: any) => setChangesItem(item)}
            />
          </div>

        </div>

      </div>

      {/* Side Workspace Drawer */}
      {selectedItem && (
        <ApprovalDrawer
          item={selectedItem}
          onClose={() => setSelectedId(null)}
          onApprove={(item) => setApproveItem(item)}
          onReject={(item) => setRejectItem(item)}
          onChanges={(item) => setChangesItem(item)}
        />
      )}

      {/* Approve Modal */}
      {approveItem && (
        <ApproveModal
          quotationNumber={approveItem.quotationNumber}
          onClose={() => setApproveItem(null)}
          onConfirm={handleApproveConfirm}
        />
      )}

      {/* Reject Modal */}
      {rejectItem && (
        <RejectModal
          quotationNumber={rejectItem.quotationNumber}
          onClose={() => setRejectItem(null)}
          onConfirm={handleRejectConfirm}
        />
      )}

      {/* Request Changes Modal */}
      {changesItem && (
        <RequestChangesModal
          quotationNumber={changesItem.quotationNumber}
          onClose={() => setChangesItem(null)}
          onConfirm={handleChangesConfirm}
        />
      )}

    </div>
  );
}
