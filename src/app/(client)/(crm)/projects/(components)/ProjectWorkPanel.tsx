/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import CompletionReportForm, {
  makeInitialReport,
  type CompletionReportValues,
} from "@/components/CompletionReportForm";

interface Note {
  id: string;
  stageId: string;
  stageLabel: string;
  remarks: string;
  date: string;
  updatedBy: { name: string } | null;
}

interface Photo {
  id: string;
  stageId: string;
  fileName: string;
  url: string;
  canDelete: boolean;
}

interface Props {
  projectId: string;
  systemKw: string;
  invoiceNumber: string | null;
  customer: {
    name?: string;
    phone?: string;
    address?: string | null;
  };
}

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error;
    if (typeof message === "string" && message) return message;
  }
  return "Something went wrong";
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ProjectWorkPanel({
  projectId,
  systemKw,
  invoiceNumber,
  customer,
}: Props) {
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [access, setAccess] = useState({
    canEdit: false,
    editableUntil: null as string | null,
    projectStatus: "",
    hasReport: false,
  });

  // Notes
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Photos
  const [uploadingStage, setUploadingStage] = useState<string | null>(null);

  // Report popup
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [isReportSaving, setIsReportSaving] = useState(false);
  const [report, setReport] = useState<CompletionReportValues | null>(null);
  const [hasSignature, setHasSignature] = useState(false);

  const loadPhotos = useCallback(async () => {
    try {
      const response = await axios.get(`/api/projects/${projectId}/photos`);
      setPhotos(response.data.photos ?? []);
    } catch {
      setPhotos([]);
    }
  }, [projectId]);

  const loadAll = useCallback(async () => {
    try {
      const [reportRes, progressRes] = await Promise.all([
        axios.get(`/api/site-engineer/projects/${projectId}/completion-report`),
        axios.get(`/api/site-engineer/projects/${projectId}/progress`),
      ]);

      setAccess({
        canEdit: reportRes.data.canEdit,
        editableUntil: reportRes.data.editableUntil ?? null,
        projectStatus: reportRes.data.projectStatus,
        hasReport: Boolean(reportRes.data.report),
      });
      setNotes(progressRes.data.progress.timeline ?? []);
      await loadPhotos();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [projectId, loadPhotos]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  //  Report
  async function openReport() {
    setIsReportOpen(true);
    setIsReportLoading(true);

    try {
      const response = await axios.get(
        `/api/site-engineer/projects/${projectId}/completion-report`,
      );
      const { report: saved, defaults, hasSignature: signed } = response.data;

      setHasSignature(Boolean(signed));

      if (saved) {
        setReport({
          ...saved,
          projectStartDate: saved.projectStartDate || defaults.projectStartDate,
          projectEndDate: saved.projectEndDate || defaults.projectEndDate,
        });
      } else {
        const initial: CompletionReportValues = {
          ...makeInitialReport({
            name: customer.name ?? "",
            phone: customer.phone ?? "",
            address: customer.address ?? null,
            systemKw: Number(systemKw),
          }),
          invoiceNumber: invoiceNumber ?? "",
          projectStartDate: defaults.projectStartDate,
          projectEndDate: defaults.projectEndDate,
        };

        try {
          const serialRes = await axios.get<{ serials: string[] }>(
            `/api/projects/${projectId}/panel-serials`,
          );
          const list = serialRes.data.serials ?? [];
          if (list.length > 0) {
            initial.panelSerialNumbers = list;
            initial.totalPanels = String(list.length);
          }
        } catch {}

        setReport(initial);
      }
    } catch (error) {
      toast.error(errorMessage(error));
      setIsReportOpen(false);
    } finally {
      setIsReportLoading(false);
    }
  }

  async function saveReport() {
    if (!report) return;

    try {
      setIsReportSaving(true);
      await axios.put(
        `/api/site-engineer/projects/${projectId}/completion-report`,
        report,
      );
      toast.success("Completion report saved");
      setIsReportOpen(false);
      setReport(null);
      setAccess((previous) => ({ ...previous, hasReport: true }));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsReportSaving(false);
    }
  }

  //  Notes
  async function saveNote() {
    if (!editingNoteId) return;

    const text = editingText.trim();
    if (!text) {
      toast.error("Note cannot be empty");
      return;
    }

    try {
      setIsSavingNote(true);
      await axios.patch(
        `/api/site-engineer/projects/${projectId}/notes/${editingNoteId}`,
        { remarks: text },
      );
      setNotes((previous) =>
        previous.map((n) =>
          n.id === editingNoteId ? { ...n, remarks: text } : n,
        ),
      );
      setEditingNoteId(null);
      toast.success("Note updated");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsSavingNote(false);
    }
  }

  //  Photos
  async function uploadPhotos(stageId: string, files: FileList | null) {
    if (!files || files.length === 0) return;

    try {
      setUploadingStage(stageId);

      const formData = new FormData();
      formData.append("stageId", stageId);
      Array.from(files).forEach((file) => formData.append("files", file));

      await axios.post(`/api/projects/${projectId}/photos`, formData);
      await loadPhotos();
      toast.success("Photos added");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploadingStage(null);
    }
  }

  async function deletePhoto(photo: Photo) {
    toast.error("Delete this photo?", {
      description: "This cannot be undone.",
      duration: 10000,
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await axios.delete(`/api/project-photos/${photo.id}`);
            setPhotos((previous) => previous.filter((p) => p.id !== photo.id));
            toast.success("Photo deleted");
          } catch (error) {
            toast.error(errorMessage(error));
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    });
  }

  // Group the notes by stage
  const groups = new Map<string, { label: string; notes: Note[] }>();
  notes.forEach((note) => {
    const group = groups.get(note.stageId) ?? {
      label: note.stageLabel,
      notes: [],
    };
    group.notes.push(note);
    groups.set(note.stageId, group);
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="animate-spin text-[#1d6fa4]" size={18} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Edit status */}
      <p
        className={`rounded-lg border p-2.5 text-[11px] font-semibold ${
          access.canEdit
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-gray-200 bg-gray-50 text-gray-500"
        }`}
      >
        {access.canEdit
          ? "You can edit the report, notes and photos of this project."
          : "View only."}
      </p>

      {/* Report */}
      <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3">
        <div>
          <p className="text-xs font-bold text-gray-800">
            Project Completion Report
          </p>
          <p className="text-[11px] text-gray-400">
            {access.hasReport ? "Report saved" : "Not filled yet"}
          </p>
        </div>
        <button
          type="button"
          onClick={openReport}
          className="cursor-pointer rounded-lg bg-[#1d6fa4] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#15537c]"
        >
          {!access.canEdit
            ? "View Report"
            : access.hasReport
              ? "Edit Report"
              : "Fill Report"}
        </button>
      </div>

      {/* Stage notes and photos */}
      {groups.size === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-3 text-center text-[11px] text-gray-400">
          No progress updates recorded yet.
        </p>
      ) : (
        Array.from(groups.entries()).map(([stageId, group]) => {
          const stagePhotos = photos.filter((p) => p.stageId === stageId);

          return (
            <div
              key={stageId}
              className="rounded-lg border border-gray-200 bg-gray-50 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-gray-800">{group.label}</p>

                {access.canEdit && (
                  <label className="flex cursor-pointer items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-[10px] font-semibold text-gray-600 hover:border-[#1d6fa4] hover:text-[#1d6fa4]">
                    {uploadingStage === stageId ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <ImagePlus size={11} />
                    )}
                    Add photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        void uploadPhotos(stageId, e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              <div className="mt-2 flex flex-col gap-2">
                {group.notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-md border border-gray-200 bg-white p-2.5"
                  >
                    {editingNoteId === note.id ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          rows={3}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full resize-none rounded-md border border-gray-300 px-2 py-1.5 text-xs text-gray-800 outline-none focus:border-[#1d6fa4]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-1 text-[10px] font-semibold text-gray-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isSavingNote}
                            onClick={saveNote}
                            className="cursor-pointer rounded-md bg-[#1d6fa4] px-3 py-1 text-[10px] font-semibold text-white disabled:opacity-60"
                          >
                            {isSavingNote ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-700">{note.remarks}</p>
                    )}

                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-gray-400">
                      <span>
                        {formatDateTime(note.date)} ·{" "}
                        {note.updatedBy?.name ?? "-"}
                      </span>
                      {access.canEdit && editingNoteId !== note.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setEditingText(note.remarks);
                          }}
                          className="cursor-pointer text-[10px] font-semibold text-[#1d6fa4] hover:underline"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {stagePhotos.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {stagePhotos.map((photo) => (
                    <div key={photo.id} className="relative">
                      <a href={photo.url} target="_blank" rel="noreferrer">
                        <img
                          src={photo.url}
                          alt={photo.fileName}
                          className="h-20 w-full rounded-md border border-gray-200 object-cover"
                        />
                      </a>
                      {photo.canDelete && (
                        <button
                          type="button"
                          onClick={() => deletePhoto(photo)}
                          className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm"
                          aria-label="Delete photo"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Report popup */}
      {isReportOpen && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
              <h3 className="text-sm font-bold text-gray-900">
                Project Completion Report
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsReportOpen(false);
                  setReport(null);
                }}
                className="cursor-pointer text-gray-400 hover:text-gray-700"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {isReportLoading || !report ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-[#1d6fa4]" size={22} />
                </div>
              ) : (
                <CompletionReportForm
                  values={report}
                  onChange={setReport}
                  readOnly={!access.canEdit}
                  hasSignature={hasSignature}
                />
              )}
            </div>

            {access.canEdit && (
              <div className="flex justify-end gap-2 border-t border-gray-200 px-5 py-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsReportOpen(false);
                    setReport(null);
                  }}
                  className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isReportSaving || isReportLoading}
                  onClick={saveReport}
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#1d6fa4] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {isReportSaving && (
                    <Loader2 size={13} className="animate-spin" />
                  )}
                  Save Report
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
