/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import {
  Activity,
  Banknote,
  Boxes,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  FolderArchive,
  Hammer,
  History,
  MessageSquare,
  Package,
  Phone,
  Receipt,
  ShieldCheck,
  Truck,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import CustomerDocumentRepository from "./CustomerDocumentRepository";
// import ProjectWorkPanel from "../../projects/(components)/ProjectWorkPanel";

//  TYPES (mirrors GET /api/customers/[id] response shape)

interface RefUser {
  id: string;
  name: string;
  role?: string;
  email?: string | null;
  phone?: string | null;
}

interface CustomerRemark {
  id: string;
  remark: string;
  createdAt: string;
  createdBy: RefUser;
}

interface Reminder {
  id: string;
  type: string;
  priority: string;
  status: string;
  title: string;
  description: string | null;
  dueAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  createdBy: RefUser;
  assignedTo: RefUser | null;
  completedBy: RefUser | null;
}

interface PipelineHistoryEntry {
  id: string;
  fromStage: string | null;
  toStage: string;
  changedAt: string;
  note: string;
  changedBy: RefUser;
}

export interface SiteAssessment {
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
  createdAt?: string;
  assessedBy: RefUser;
  project?: { id: string; projectCode: string; projectName: string } | null;
}

export interface CompletionReport {
  id: string;
  customerName: string;
  clientSignature?: string | null;
  address: string | null;
  mobileNumber: string;
  capacity: string;
  installationDate: string;
  projectStartDate: string | null;
  projectEndDate: string | null;
  portalName: string | null;
  portalUserId: string | null;
  portalPassword: string | null;
  createdAt?: string;
  serviceConnectionNo: string | null;
  invoiceNumber: string | null;
  serviceTariff: string | null;
  systemType: string;
  systemMake: string | null;
  systemCapacity: string;
  totalPanels: number | null;
  panelSerialNumbers: string[];
  seriesConfiguration: string | null;
  parallelConfiguration: string | null;
  inverterMakeModel: string | null;
  inverterCapacity: string | null;
  dcCableSpec: string | null;
  acCableSpec: string | null;
  numberOfMppt: string | null;
  voc: string | null;
  vmp: string | null;
  maxCurrentAc: string | null;
  maxCurrentDc: string | null;
  phase: string | null;
  vac: string | null;
  inverterSerialNumbers: string[];
  batteryMake: string | null;
  batteryCapacity: string | null;
  numberOfBatteries: number | null;
  batterySerialNumbers: string[];
  photoWithCustomer: boolean;
  photoWithoutCustomer: boolean;
  rmsDetails: string | null;
  structureDetails: string | null;
  earthDetails: string | null;
  siteInChargeName: string | null;
  teamMember1: string | null;
  teamMember2: string | null;
  teamMember3: string | null;
  vehicleDetails: string | null;
  transitionNote: string;
  completedAt: string;
  submittedBy: RefUser;
  siteEngineer: RefUser | null;
  project?: { id: string; projectCode: string; projectName: string } | null;
}

interface CustomerDocument {
  id: string;
  customDocumentName: string | null;
  documentValue: string | null;
  isRequired: boolean;
  isCompleted: boolean;
  remarks: string | null;
  createdAt: string;
  document: { id: string; name: string; inputType: string };
}

interface Message {
  id: string;
  direction: "INBOUND" | "OUTBOUND";
  text: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  platform: string;
  username: string | null;
  displayName: string | null;
  status: string;
  unreadCount: number;
  lastMessageAt: string | null;
  messages: Message[];
}

interface LeadActivity {
  id: string;
  action: string;
  fromStage: string | null;
  toStage: string | null;
  notes: string | null;
  createdAt: string;
  user: RefUser;
}

interface Quotation {
  id: string;
  quotationNumber: string;
  category: string;
  variant: string | null;
  version: number;
  isLatestVersion: boolean;
  status: string;
  documentStatus: string;
  quotationDate: string | null;
  amount: string;
  discount: string;
  gst: string;
  gstAmount: string;
  additionalCharges: string;
  subsidyAmount: string;
  totalProjectCost: string;
  finalAmount: string;
  isLocked: boolean;
  createdAt: string;
  createdBy: RefUser;
  approvedBy: RefUser | null;
}

interface Payment {
  id: string;
  amount: string;
  paymentMode: string;
  transactionId: string | null;
  receiptNumber: string | null;
  paidAt: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  version: number;
  isLatestVersion: boolean;
  amount: string;
  invoiceDate: string | null;
  status: string;
  pdfUrl: string | null;
  createdAt: string;
  payments: Payment[];
  project: { id: string; projectCode: string; projectName: string } | null;
  quotation: { id: string; quotationNumber: string } | null;
}

interface SiteVisit {
  id: string;
  visitDate: string;
  status: string;
  remarks: string | null;
  completedAt: string | null;
  assignedTo: RefUser;
}

interface Installation {
  id: string;
  installationDate: string;
  status: string;
  remarks: string | null;
  completedAt: string | null;
}

interface Material {
  id: string;
  name: string;
  unit: string;
}

interface MaterialReconciliation {
  id: string;
  requiredQty: string;
  issuedQty: string;
  usedQty: string;
  remainingQty: string;
  material: Material;
}

export interface MaterialIssueItem {
  id: string;
  issuedQty: string;
  usedQty: string;
  returnedQty: string;
  inventory: {
    material: Material;
    brand?: { id: string; name: string } | null;
    category?: { id: string; name: string } | null;
  };
}

export interface MaterialIssue {
  id: string;
  issueNumber: string;
  issuedAt: string;
  deliveryPersonName: string | null;
  deliveryPersonPhone: string | null;
  deliveryVehicleNo: string | null;
  receivedByName: string | null;
  receivedByPhone: string | null;
  remarks: string | null;
  issuedBy: RefUser;
  items: MaterialIssueItem[];
}

interface ServiceRequest {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  completedAt: string | null;
  assignedTo: RefUser | null;
}

interface ProjectTask {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueAt: string | null;
  completedAt: string | null;
  assignedTo: RefUser;
  createdBy: RefUser;
}

interface ContractorWork {
  id: string;
  workType: string;
  contractorName: string;
  companyName: string | null;
  phone: string | null;
  workDescription: string | null;
  startedAt: string | null;
  completedAt: string | null;
  remarks: string | null;
}

export interface ProjectDetail {
  id: string;
  projectCode: string;
  projectName: string;
  systemKw: string;
  status: string;
  installationType: string | null;
  structureType: string | null;
  expectedStartDate: string | null;
  expectedCompletionDate: string | null;
  actualStartDate: string | null;
  actualCompletionDate: string | null;
  notes: string | null;
  priority: string | null;
  createdAt: string;
  assignedEngineer: RefUser | null;
  siteAssessment: SiteAssessment | null;
  siteVisits: SiteVisit[];
  installations: Installation[];
  invoices: Invoice[];
  payments?: Payment[];
  quotation?: Quotation | null;
  materialReconciliations: MaterialReconciliation[];
  materialIssues: MaterialIssue[];
  serviceRequests: ServiceRequest[];
  tasks: ProjectTask[];
  contractorWorks: ContractorWork[];
  completionReports: CompletionReport[];
}

export interface CustomerDetail {
  id: string;
  name?: string;
  phone?: string;
  email?: string | null;
  address?: string | null;
  companyName?: string | null;
  remarks: CustomerRemark[];
  reminders: Reminder[];
  pipelineHistory: PipelineHistoryEntry[];
  siteAssessments: SiteAssessment[];
  completionReports: CompletionReport[];
  customerDocuments: CustomerDocument[];
  conversations: Conversation[];
  leadActivities: LeadActivity[];
  quotations: Quotation[];
  invoices: Invoice[];
  projects: ProjectDetail[];
}

//  HELPERS

import { formatQuotationDate } from "@/lib/quotation-utils";

function formatDate(date: string | null | undefined) {
  if (!date) return "-";
  return formatQuotationDate(date) || "-";
}

function formatDateTime(date: string | null | undefined) {
  if (!date) return "-";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrency(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "-";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "-";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

function titleCase(value: string | null | undefined) {
  if (!value) return "-";
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function genericBadgeClasses(status: string) {
  const positive = [
    "COMPLETED",
    "APPROVED",
    "PAID",
    "FULLY_PAID",
    "RELEASED",
    "VERIFIED",
    "ACTIVE",
    "SENT",
  ];
  const negative = [
    "CANCELLED",
    "REJECTED",
    "LOST",
    "OVERDUE",
    "CHANGES_REQUESTED",
  ];
  const warning = [
    "PENDING",
    "IN_PROGRESS",
    "SCHEDULED",
    "PARTIALLY_PAID",
    "ON_HOLD",
    "OPEN",
    "AWAITING_DETAILS",
    "PENDING_APPROVAL",
    "URGENT",
    "HIGH",
  ];

  if (positive.includes(status))
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (negative.includes(status)) return "border-red-200 bg-red-50 text-red-700";
  if (warning.includes(status))
    return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-gray-200 bg-gray-50 text-gray-700";
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="text-xs text-gray-400">-</span>;
  return (
    <span
      className={`inline-block text-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${genericBadgeClasses(
        status,
      )}`}
    >
      {titleCase(status)}
    </span>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-xs font-semibold text-gray-800">
        {value === null || value === undefined || value === "" ? "-" : value}
      </p>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  count,
}: {
  icon: LucideIcon;
  title: string;
  count?: number;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1d6fa4]/10 text-[#1d6fa4]">
        <Icon size={14} />
      </div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
        {title}
      </h4>
      {typeof count === "number" && (
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500">
          {count}
        </span>
      )}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-4 text-center text-[11px] text-gray-400">
      {label}
    </div>
  );
}

function Collapsible({
  title,
  subtitle,
  badge,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
      >
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-gray-800">{title}</p>
          {subtitle && (
            <p className="mt-0.5 truncate text-[11px] text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex shrink items-center gap-2">
          {badge}
          <span className="text-[10px] font-semibold text-gray-400">
            {open ? "Hide" : "View"}
          </span>
        </div>
      </button>

      {open && <div className="border-t border-gray-100 p-4">{children}</div>}
    </div>
  );
}

//  TABS

const TABS = [
  { key: "projects", label: "Projects", icon: Hammer },
  { key: "repository", label: "Document Repository", icon: FolderArchive },
  { key: "financials", label: "Financials", icon: Banknote },
  { key: "site", label: "Site & Documents", icon: ShieldCheck },
  { key: "activity", label: "Activity", icon: History },
  { key: "conversations", label: "Conversations", icon: MessageSquare },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function CustomerDetailTabs({
  customer,
}: {
  customer: CustomerDetail;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("projects");

  return (
    <div className="mt-6 border-t border-gray-200 pt-5">
      <div className="mb-4 flex flex-wrap gap-1.5 border-b border-gray-100 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#1d6fa4] text-white"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={13} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* {activeTab === "projects" && <ProjectsTab projects={customer.projects} />} */}

      {activeTab === "projects" && (
        <ProjectsTab projects={customer.projects} customer={customer} />
      )}
      {activeTab === "repository" && (
        <CustomerDocumentRepository customer={customer} />
      )}
      {activeTab === "financials" && (
        <FinancialsTab
          quotations={customer.quotations}
          invoices={customer.invoices}
          projects={customer.projects}
        />
      )}
      {activeTab === "site" && (
        <SiteAndDocumentsTab
          siteAssessments={customer.siteAssessments}
          completionReports={customer.completionReports}
          documents={customer.customerDocuments}
          remarks={customer.remarks}
        />
      )}
      {activeTab === "activity" && (
        <ActivityTab
          pipelineHistory={customer.pipelineHistory}
          leadActivities={customer.leadActivities}
          reminders={customer.reminders}
        />
      )}
      {activeTab === "conversations" && (
        <ConversationsTab conversations={customer.conversations} />
      )}
    </div>
  );
}

//  PROJECTS TAB

// function ProjectsTab({ projects }: { projects: ProjectDetail[] }) {
function ProjectsTab({
  projects,
  customer,
}: {
  projects: ProjectDetail[];
  customer: CustomerDetail;
}) {
  if (projects.length === 0)
    return <EmptyState label="No projects available" />;

  return (
    <div className="flex flex-col gap-4">
      {projects.map((project) => (
        <div
          key={project.id}
          className="rounded-xl border border-gray-200 bg-white p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <p className="text-sm font-bold text-gray-900">
                {project.projectCode} &middot; {project.projectName}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                {project.systemKw} kW &middot; Assigned to{" "}
                {project.assignedEngineer?.name || "Unassigned"}
              </p>
            </div>
            <StatusBadge status={project.status} />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label="Installation Type" value={project.installationType} />
            <Field
              label="Structure Type"
              value={
                project.structureType ? titleCase(project.structureType) : null
              }
            />
            <Field
              label="Expected Completion"
              value={formatDate(project.expectedCompletionDate)}
            />
            <Field
              label="Actual Completion"
              value={formatDate(project.actualCompletionDate)}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Collapsible
              title="Site Assessment"
              subtitle={
                project.siteAssessment
                  ? project.siteAssessment.recommendedSystemCapacity
                  : "Not yet completed"
              }
            >
              {project.siteAssessment ? (
                <SiteAssessmentDetail assessment={project.siteAssessment} />
              ) : (
                <EmptyState label="No site assessment on this project" />
              )}
            </Collapsible>

            <Collapsible
              title="Site Visits"
              subtitle={`${project.siteVisits.length} recorded`}
            >
              {project.siteVisits.length === 0 ? (
                <EmptyState label="No site visits" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.siteVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {formatDate(visit.visitDate)}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {visit.assignedTo.name}
                        </p>
                        {visit.remarks && (
                          <p className="mt-0.5 text-[11px] text-gray-500">
                            {visit.remarks}
                          </p>
                        )}
                      </div>
                      <StatusBadge status={visit.status} />
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Installations"
              subtitle={`${project.installations.length} recorded`}
            >
              {project.installations.length === 0 ? (
                <EmptyState label="No installation records" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.installations.map((installation) => (
                    <div
                      key={installation.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {formatDate(installation.installationDate)}
                        </p>
                        {installation.remarks && (
                          <p className="mt-0.5 text-[11px] text-gray-500">
                            {installation.remarks}
                          </p>
                        )}
                      </div>
                      <StatusBadge status={installation.status} />
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Material Reconciliation"
              subtitle={`${project.materialReconciliations.length} materials`}
            >
              {project.materialReconciliations.length === 0 ? (
                <EmptyState label="No reconciliation data" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-100 border-collapse text-left">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="py-1.5 text-[10px] font-bold uppercase text-gray-400">
                          Material
                        </th>
                        <th className="py-1.5 text-[10px] font-bold uppercase text-gray-400">
                          Required
                        </th>
                        <th className="py-1.5 text-[10px] font-bold uppercase text-gray-400">
                          Issued
                        </th>
                        <th className="py-1.5 text-[10px] font-bold uppercase text-gray-400">
                          Used
                        </th>
                        <th className="py-1.5 text-[10px] font-bold uppercase text-gray-400">
                          Remaining
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {project.materialReconciliations.map((rec) => (
                        <tr key={rec.id}>
                          <td className="py-1.5 text-xs font-semibold text-gray-700">
                            {rec.material.name} ({rec.material.unit})
                          </td>
                          <td className="py-1.5 text-xs text-gray-600">
                            {rec.requiredQty}
                          </td>
                          <td className="py-1.5 text-xs text-gray-600">
                            {rec.issuedQty}
                          </td>
                          <td className="py-1.5 text-xs text-gray-600">
                            {rec.usedQty}
                          </td>
                          <td className="py-1.5 text-xs text-gray-600">
                            {rec.remainingQty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Material Issues"
              subtitle={`${project.materialIssues.length} batches`}
            >
              {project.materialIssues.length === 0 ? (
                <EmptyState label="No material issued yet" />
              ) : (
                <div className="flex flex-col gap-3">
                  {project.materialIssues.map((issue) => (
                    <div key={issue.id} className="rounded-lg bg-gray-50 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-700">
                          {issue.issueNumber}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {formatDateTime(issue.issuedAt)}
                        </p>
                      </div>
                      <p className="mt-1 text-[11px] text-gray-500">
                        Issued by {issue.issuedBy.name}
                        {issue.deliveryPersonName
                          ? ` · Delivery: ${issue.deliveryPersonName}`
                          : ""}
                        {issue.deliveryVehicleNo
                          ? ` (${issue.deliveryVehicleNo})`
                          : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {issue.items.map((item) => (
                          <span
                            key={item.id}
                            className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[10px] font-semibold text-gray-600"
                          >
                            {item.inventory.material.name}: {item.issuedQty}{" "}
                            {item.inventory.material.unit}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Contractor Works"
              subtitle={`${project.contractorWorks.length} entries`}
            >
              {project.contractorWorks.length === 0 ? (
                <EmptyState label="No contractor work recorded" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.contractorWorks.map((work) => (
                    <div key={work.id} className="rounded-lg bg-gray-50 p-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-700">
                          {titleCase(work.workType)}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {work.startedAt ? formatDate(work.startedAt) : "-"}{" "}
                          &rarr;{" "}
                          {work.completedAt
                            ? formatDate(work.completedAt)
                            : "In progress"}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {work.contractorName}
                        {work.companyName ? ` (${work.companyName})` : ""}
                        {work.phone ? ` · ${work.phone}` : ""}
                      </p>
                      {work.workDescription && (
                        <p className="mt-1 text-[11px] text-gray-500">
                          {work.workDescription}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Service Requests"
              subtitle={`${project.serviceRequests.length} tickets`}
            >
              {project.serviceRequests.length === 0 ? (
                <EmptyState label="No service requests" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.serviceRequests.map((sr) => (
                    <div
                      key={sr.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {sr.title}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {sr.assignedTo?.name || "Unassigned"} &middot;{" "}
                          {formatDate(sr.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={sr.status} />
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Tasks"
              subtitle={`${project.tasks.length} tasks`}
            >
              {project.tasks.length === 0 ? (
                <EmptyState label="No tasks linked to this project" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {task.assignedTo.name} &middot; Due{" "}
                          {formatDate(task.dueAt)}
                        </p>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                  ))}
                </div>
              )}
            </Collapsible>

            {/* <Collapsible
              title="Work Progress, Notes & Photos"
              subtitle="Edit report, notes and photos"
            >
              <ProjectWorkPanel
                projectId={project.id}
                systemKw={project.systemKw}
                invoiceNumber={project.invoices[0]?.invoiceNumber ?? null}
                customer={customer}
              />
            </Collapsible> */}
            <Collapsible
              title="Completion Report"
              subtitle={`${project.completionReports.length} report(s)`}
            >
              {project.completionReports.length === 0 ? (
                <EmptyState label="Completion report not submitted" />
              ) : (
                <div className="flex flex-col gap-3">
                  {project.completionReports.map((report) => (
                    <CompletionReportDetail key={report.id} report={report} />
                  ))}
                </div>
              )}
            </Collapsible>

            <Collapsible
              title="Project Invoices"
              subtitle={`${project.invoices.length} invoices`}
            >
              {project.invoices.length === 0 ? (
                <EmptyState label="No invoices for this project" />
              ) : (
                <div className="flex flex-col gap-2">
                  {project.invoices.map((invoice) => (
                    <InvoiceRow key={invoice.id} invoice={invoice} />
                  ))}
                </div>
              )}
            </Collapsible>
          </div>
        </div>
      ))}
    </div>
  );
}

function SiteAssessmentDetail({ assessment }: { assessment: SiteAssessment }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <Field label="Building Owner" value={assessment.buildingOwnerName} />
      <Field label="Area" value={assessment.area} />
      <Field label="Entrance Facing" value={assessment.entranceFacing} />
      <Field label="Floors" value={assessment.numberOfFloors} />
      <Field label="Main Box Location" value={assessment.mainBoxLocation} />
      <Field label="Inverter Placement" value={assessment.inverterPlacement} />
      <Field label="Roof Area (sq ft)" value={assessment.roofAreaSqFt} />
      <Field label="Shadow Issue" value={assessment.shadowIssue} />
      <Field
        label="Structure Requirement"
        value={assessment.structureRequirement}
      />
      <Field
        label="Structure Direction"
        value={assessment.structureDirection}
      />
      <Field label="Earth Pit Space" value={assessment.earthPitSpace} />
      <Field
        label="Panel Uploading Feasibility"
        value={assessment.panelUploadingFeasibility}
      />
      <Field
        label="Recommended Capacity"
        value={assessment.recommendedSystemCapacity}
      />
      <Field label="Assessed By" value={assessment.assessedBy?.name} />
      <Field label="Completed At" value={formatDate(assessment.completedAt)} />
      {assessment.customerInstructions && (
        <div className="col-span-full rounded-lg border border-gray-200 bg-gray-50 p-3 sm:col-span-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Customer Instructions
          </p>
          <p className="mt-1 text-xs text-gray-700">
            {assessment.customerInstructions}
          </p>
        </div>
      )}
    </div>
  );
}

function CompletionReportDetail({ report }: { report: CompletionReport }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Field label="System Type" value={report.systemType} />
        <Field label="System Make" value={report.systemMake} />
        <Field label="System Capacity" value={report.systemCapacity} />
        <Field label="Total Panels" value={report.totalPanels} />
        <Field label="Inverter Make/Model" value={report.inverterMakeModel} />
        <Field label="Inverter Capacity" value={report.inverterCapacity} />
        <Field label="Phase" value={report.phase} />
        <Field label="Battery Make" value={report.batteryMake} />
        <Field label="Site In-charge" value={report.siteInChargeName} />
        <Field label="Site Engineer" value={report.siteEngineer?.name} />
        <Field label="Vehicle Details" value={report.vehicleDetails} />
        <Field label="Submitted By" value={report.submittedBy?.name} />
        <Field
          label="Photos Captured"
          value={
            [
              report.photoWithCustomer && "With customer",
              report.photoWithoutCustomer && "Without customer",
            ]
              .filter(Boolean)
              .join(", ") || "None"
          }
        />
        <Field label="RMS Details" value={report.rmsDetails} />
        <Field label="Structure Details" value={report.structureDetails} />
        <Field label="Earth Details" value={report.earthDetails} />
        <Field label="Completed At" value={formatDate(report.completedAt)} />
      </div>

      {report.panelSerialNumbers.length > 0 && (
        <div className="mt-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Panel Serials
          </p>
          <p className="mt-1 text-[11px] text-gray-600">
            {report.panelSerialNumbers.join(", ")}
          </p>
        </div>
      )}

      {report.inverterSerialNumbers.length > 0 && (
        <div className="mt-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Inverter Serials
          </p>
          <p className="mt-1 text-[11px] text-gray-600">
            {report.inverterSerialNumbers.join(", ")}
          </p>
        </div>
      )}

      {report.clientSignature ? (
        <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Customer Digital Signature
          </p>
          <div className="mt-2 flex items-center gap-3">
            <img
              src={report.clientSignature}
              alt="Customer Signature"
              className="h-14 w-auto max-w-[200px] object-contain rounded border border-gray-100 bg-white p-1"
            />
            <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Signed by Customer
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Customer Digital Signature
          </p>
          <p className="mt-1 text-xs text-gray-400 italic">Not Provided</p>
        </div>
      )}
    </div>
  );
}

//  FINANCIALS TAB

function FinancialsTab({
  quotations,
  invoices,
  projects,
}: {
  quotations: Quotation[];
  invoices: Invoice[];
  projects: ProjectDetail[];
}) {
  const project = projects[0] ?? null;

  // Single source of truth for payments:
  // Collect all payments belonging to the project(s) as well as any linked invoices, deduplicated by id
  const paymentMap = new Map<string, Payment>();
  projects.forEach((proj) => {
    (proj.payments ?? []).forEach((p) => paymentMap.set(p.id, p));
    (proj.invoices ?? [])
      .flatMap((inv) => inv.payments ?? [])
      .forEach((p) => paymentMap.set(p.id, p));
  });
  invoices
    .flatMap((inv) => inv.payments ?? [])
    .forEach((p) => paymentMap.set(p.id, p));

  const allPayments = Array.from(paymentMap.values()).sort(
    (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime(),
  );

  // Invoices deduplicated by id (removes duplicate customer-level vs project-level)
  const invoiceMap = new Map<string, Invoice & { projectLabel?: string }>();
  projects.forEach((proj) => {
    (proj.invoices ?? []).forEach((inv) => {
      invoiceMap.set(inv.id, { ...inv, projectLabel: proj.projectCode });
    });
  });
  invoices.forEach((inv) => {
    if (!invoiceMap.has(inv.id)) {
      invoiceMap.set(inv.id, {
        ...inv,
        projectLabel: inv.project?.projectCode,
      });
    }
  });
  const displayInvoices = Array.from(invoiceMap.values());
  const latestInvoice = displayInvoices[0] ?? null;

  const latestQuotation =
    project?.quotation ??
    quotations.find((q) => q.status === "APPROVED" && q.isLatestVersion) ??
    quotations[0] ??
    null;

  const quotationAmount = latestQuotation
    ? parseFloat(latestQuotation.finalAmount || "0")
    : 0;

  // Total Project Amount: Latest invoice amount. If no invoice exists, use the quotation's final amount.
  const totalProjectAmount = latestInvoice
    ? parseFloat(latestInvoice.amount || "0")
    : quotationAmount;

  // Total Paid: Sum of ALL payments belonging to the project
  const totalPaid = allPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount || "0"),
    0,
  );

  // Balance: Project Amount - Total Paid (minimum zero)
  const balanceAmount = Math.max(0, totalProjectAmount - totalPaid);

  const paymentStatus =
    totalProjectAmount > 0
      ? totalPaid >= totalProjectAmount - 1
        ? "Fully Paid"
        : totalPaid > 0
          ? "Partially Paid"
          : "Pending"
      : "Pending";

  return (
    <div className="flex flex-col gap-5">
      {/* Financial Overview / Snapshot */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <SectionHeader icon={Banknote} title="Financial Overview" />
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              paymentStatus === "Fully Paid"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : paymentStatus === "Partially Paid"
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-gray-200 bg-gray-50 text-gray-600"
            }`}
          >
            {paymentStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {latestInvoice ? "Total Invoice Amount" : "Quotation Amount"}
            </p>
            <p className="mt-1 text-sm font-extrabold text-gray-900">
              {formatCurrency(totalProjectAmount)}
            </p>
          </div>

          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Total Paid
            </p>
            <p className="mt-1 text-sm font-extrabold text-emerald-700">
              {formatCurrency(totalPaid)}
            </p>
          </div>

          <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
              Balance
            </p>
            <p className="mt-1 text-sm font-extrabold text-amber-700">
              {formatCurrency(balanceAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div>
        <SectionHeader
          icon={Banknote}
          title="Payment History"
          count={allPayments.length}
        />
        {allPayments.length === 0 ? (
          <EmptyState label="No payment records found for this project." />
        ) : (
          <div className="flex flex-col gap-2">
            {allPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Banknote size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800">
                      {formatCurrency(payment.amount)}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-gray-400">
                      {titleCase(payment.paymentMode)}
                      {payment.transactionId
                        ? ` · Txn: ${payment.transactionId}`
                        : payment.receiptNumber
                          ? ` · Receipt: ${payment.receiptNumber}`
                          : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-gray-600">
                    {formatDate(payment.paidAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invoices (Deduplicated project & customer invoices) */}
      <div>
        <SectionHeader
          icon={Receipt}
          title="Invoices"
          count={displayInvoices.length}
        />
        {displayInvoices.length === 0 ? (
          <EmptyState label="No invoices generated" />
        ) : (
          <div className="flex flex-col gap-2">
            {displayInvoices.map((invoice) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                projectLabel={invoice.projectLabel}
                totalPaidOverride={totalPaid}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quotations */}
      <div>
        <SectionHeader
          icon={FileText}
          title="Quotations"
          count={quotations.length}
        />
        {quotations.length === 0 ? (
          <EmptyState label="No quotations raised" />
        ) : (
          <div className="flex flex-col gap-2">
            {quotations.map((quotation) => (
              <Collapsible
                key={quotation.id}
                title={`${quotation.quotationNumber} (v${quotation.version})`}
                subtitle={`${titleCase(quotation.category)} · ${formatCurrency(quotation.finalAmount)}`}
                badge={<StatusBadge status={quotation.status} />}
              >
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Field
                    label="Amount"
                    value={formatCurrency(quotation.amount)}
                  />
                  <Field
                    label="Discount"
                    value={formatCurrency(quotation.discount)}
                  />
                  <Field
                    label="GST"
                    value={formatCurrency(quotation.gstAmount)}
                  />
                  <Field
                    label="Additional Charges"
                    value={formatCurrency(quotation.additionalCharges)}
                  />
                  <Field
                    label="Subsidy"
                    value={formatCurrency(quotation.subsidyAmount)}
                  />
                  <Field
                    label="Final Amount"
                    value={formatCurrency(quotation.finalAmount)}
                  />
                  <Field
                    label="Document Status"
                    value={titleCase(quotation.documentStatus)}
                  />
                  <Field label="Created By" value={quotation.createdBy?.name} />
                  <Field
                    label="Approved By"
                    value={quotation.approvedBy?.name}
                  />
                  <Field
                    label="Quotation Date"
                    value={formatDate(quotation.quotationDate)}
                  />
                  <Field
                    label="Locked"
                    value={quotation.isLocked ? "Yes" : "No"}
                  />
                  <Field
                    label="Latest Version"
                    value={quotation.isLatestVersion ? "Yes" : "No"}
                  />
                </div>
              </Collapsible>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InvoiceRow({
  invoice,
  projectLabel,
  totalPaidOverride,
}: {
  invoice: Invoice;
  projectLabel?: string;
  totalPaidOverride?: number;
}) {
  const invoicePaid =
    typeof totalPaidOverride === "number"
      ? totalPaidOverride
      : invoice.payments.reduce(
          (sum, payment) => sum + parseFloat(payment.amount || "0"),
          0,
        );
  const invoiceAmount = parseFloat(invoice.amount || "0");
  const balance = Math.max(0, invoiceAmount - invoicePaid);

  return (
    <Collapsible
      title={`${invoice.invoiceNumber} (v${invoice.version})`}
      subtitle={`${formatCurrency(invoice.amount)}${projectLabel ? ` · ${projectLabel}` : ""}`}
      badge={<StatusBadge status={invoice.status} />}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Field label="Invoice Date" value={formatDate(invoice.invoiceDate)} />
        <Field label="Amount" value={formatCurrency(invoice.amount)} />
        <Field label="Total Paid" value={formatCurrency(invoicePaid)} />
        <Field label="Balance" value={formatCurrency(balance)} />
      </div>

      {invoice.payments.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Payments on this Invoice
          </p>
          <div className="flex flex-col gap-1.5">
            {invoice.payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between rounded-md bg-white px-2.5 py-1.5 text-[11px]"
              >
                <span className="font-semibold text-gray-700">
                  {formatCurrency(payment.amount)}
                </span>
                <span className="text-gray-400">
                  {titleCase(payment.paymentMode)}
                </span>
                <span className="text-gray-400">
                  {formatDate(payment.paidAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Collapsible>
  );
}

//  SITE & DOCUMENTS TAB

function SiteAndDocumentsTab({
  siteAssessments,
  completionReports,
  documents,
  remarks,
}: {
  siteAssessments: SiteAssessment[];
  completionReports: CompletionReport[];
  documents: CustomerDocument[];
  remarks: CustomerRemark[];
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionHeader
          icon={ShieldCheck}
          title="Site Assessments"
          count={siteAssessments.length}
        />
        {siteAssessments.length === 0 ? (
          <EmptyState label="No site assessments recorded" />
        ) : (
          <div className="flex flex-col gap-2">
            {siteAssessments.map((assessment) => (
              <Collapsible
                key={assessment.id}
                title={assessment.buildingOwnerName}
                subtitle={`${assessment.recommendedSystemCapacity} · ${assessment.assessedBy?.name}`}
              >
                <SiteAssessmentDetail assessment={assessment} />
              </Collapsible>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          icon={FileText}
          title="Customer-Level Completion Reports"
          count={completionReports.length}
        />
        {completionReports.length === 0 ? (
          <EmptyState label="No customer-level completion reports" />
        ) : (
          <div className="flex flex-col gap-2">
            {completionReports.map((report) => (
              <Collapsible
                key={report.id}
                title={report.systemType}
                subtitle={report.systemCapacity}
              >
                <CompletionReportDetail report={report} />
              </Collapsible>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          icon={ClipboardList}
          title="Documents"
          count={documents.length}
        />
        {documents.length === 0 ? (
          <EmptyState label="No documents collected" />
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-gray-700">
                    {doc.customDocumentName || doc.document.name}
                  </p>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      doc.isCompleted
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {doc.isCompleted ? "Completed" : "Pending"}
                  </span>
                </div>
                {doc.documentValue && (
                  <p className="mt-1 text-[11px] text-gray-500">
                    {doc.documentValue}
                  </p>
                )}
                {doc.remarks && (
                  <p className="mt-1 text-[11px] italic text-gray-400">
                    {doc.remarks}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          icon={MessageSquare}
          title="Remarks"
          count={remarks.length}
        />
        {remarks.length === 0 ? (
          <EmptyState label="No remarks added" />
        ) : (
          <div className="flex flex-col gap-2">
            {remarks.map((remark) => (
              <div
                key={remark.id}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-gray-700">
                    {remark.createdBy.name}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {formatDateTime(remark.createdAt)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-gray-600">{remark.remark}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

//  ACTIVITY TAB

function ActivityTab({
  pipelineHistory,
  leadActivities,
  reminders,
}: {
  pipelineHistory: PipelineHistoryEntry[];
  leadActivities: LeadActivity[];
  reminders: Reminder[];
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionHeader
          icon={History}
          title="Pipeline History"
          count={pipelineHistory.length}
        />
        {pipelineHistory.length === 0 ? (
          <EmptyState label="No stage changes recorded" />
        ) : (
          <div className="flex flex-col gap-2">
            {pipelineHistory.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <Clock size={14} className="shrink text-gray-400" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-700">
                    {entry.fromStage ? titleCase(entry.fromStage) : "New Lead"}{" "}
                    &rarr;{" "}
                    <span className="font-bold">
                      {titleCase(entry.toStage)}
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {entry.changedBy.name} &middot;{" "}
                    {formatDateTime(entry.changedAt)}
                  </p>
                  {entry.note && (
                    <p className="mt-0.5 text-[11px] text-gray-500">
                      {entry.note}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          icon={Activity}
          title="Lead Activity Log"
          count={leadActivities.length}
        />
        {leadActivities.length === 0 ? (
          <EmptyState label="No activity logged" />
        ) : (
          <div className="flex flex-col gap-2">
            {leadActivities.map((activity) => (
              <div
                key={activity.id}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-gray-700">
                    {activity.action}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>
                <p className="mt-0.5 text-[11px] text-gray-400">
                  {activity.user.name}
                </p>
                {activity.notes && (
                  <p className="mt-1 text-[11px] text-gray-500">
                    {activity.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader
          icon={Calendar}
          title="Reminders"
          count={reminders.length}
        />
        {reminders.length === 0 ? (
          <EmptyState label="No reminders set" />
        ) : (
          <div className="flex flex-col gap-2">
            {reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-700">
                    {reminder.title}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {titleCase(reminder.type)} &middot; Due{" "}
                    {formatDateTime(reminder.dueAt)} &middot; Assigned to{" "}
                    {reminder.assignedTo?.name || "Unassigned"}
                  </p>
                  {reminder.description && (
                    <p className="mt-0.5 text-[11px] text-gray-500">
                      {reminder.description}
                    </p>
                  )}
                </div>
                <StatusBadge status={reminder.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

//  CONVERSATIONS TAB

function ConversationsTab({
  conversations,
}: {
  conversations: Conversation[];
}) {
  if (conversations.length === 0)
    return <EmptyState label="No conversations linked to this customer" />;

  return (
    <div className="flex flex-col gap-3">
      {conversations.map((conversation) => (
        <Collapsible
          key={conversation.id}
          title={
            conversation.displayName ||
            conversation.username ||
            conversation.platform
          }
          subtitle={`${titleCase(conversation.platform)} · ${conversation.messages.length} messages`}
          badge={<StatusBadge status={conversation.status} />}
        >
          <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
            {conversation.messages.length === 0 ? (
              <EmptyState label="No messages" />
            ) : (
              conversation.messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-xs ${
                    message.direction === "OUTBOUND"
                      ? "ml-auto bg-[#1d6fa4] text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  <p>{message.text}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      message.direction === "OUTBOUND"
                        ? "text-blue-100"
                        : "text-gray-400"
                    }`}
                  >
                    {formatDateTime(message.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </Collapsible>
      ))}
    </div>
  );
}
