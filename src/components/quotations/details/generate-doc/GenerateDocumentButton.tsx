"use client";

import { FileOutput, Loader2 } from "lucide-react";

interface GenerateDocumentButtonProps {
  /** Only Super Admins may generate documents — renders null for other roles */
  isSuperAdmin: boolean;
  /** Called when the button is clicked to open the template selection dialog */
  onClick: () => void;
  /** Whether a generation is currently in progress */
  isGenerating?: boolean;
  /** Visual size variant */
  size?: "sm" | "md";
  /** Optional extra className overrides */
  className?: string;
}

export default function GenerateDocumentButton({
  isSuperAdmin,
  onClick,
  isGenerating = false,
  size = "sm",
  className = "",
}: GenerateDocumentButtonProps) {
  // Non-super-admins never see this button
  if (!isSuperAdmin) return null;

  const sizeClass =
    size === "md"
      ? "px-4 py-2.5 text-sm gap-2"
      : "px-3 py-2 text-xs gap-1.5";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isGenerating}
      className={`inline-flex items-center font-bold rounded-xl border transition-all active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed
        ${isGenerating
          ? "bg-[#1d6fa4]/10 border-[#1d6fa4]/30 text-[#1d6fa4]"
          : "bg-[#1d6fa4] border-[#1d6fa4] text-white hover:bg-[#15537c] hover:border-[#15537c] shadow-sm hover:shadow-md"
        } ${sizeClass} ${className}`}
    >
      {isGenerating ? (
        <Loader2 size={size === "md" ? 15 : 13} className="animate-spin flex-shrink-0" />
      ) : (
        <FileOutput size={size === "md" ? 15 : 13} className="flex-shrink-0" />
      )}
      {isGenerating ? "Generating…" : "Generate Document"}
    </button>
  );
}
