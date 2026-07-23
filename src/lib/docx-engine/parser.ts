import PizZip from "pizzip";
import { PLACEHOLDER_REGISTRY } from "./registry";

/**
 * Extracts all placeholders from a DOCX file buffer.
 * It opens the zip archive, reads xml documents in the word folder,
 * strips XML tags, and finds all templates enclosed in double curly brackets.
 */
export function extractPlaceholdersFromDocx(buffer: Buffer): { tags: string[]; rawOccurrences: string[] } {
  const zip = new PizZip(buffer);
  const rawOccurrences: string[] = [];

  Object.keys(zip.files).forEach((filename) => {
    // Read files in the word/ subdirectory that contain text content
    if (filename.startsWith("word/") && filename.endsWith(".xml")) {
      const content = zip.files[filename].asText();
      
      // Strip XML tags to merge text splits done by MS Word
      const cleanText = content.replace(/<[^>]+>/g, "");
      
      // Regex to find placeholders like {{placeholder_name}} or {{#section}}
      const regex = /\{\{\s*([a-zA-Z0-9_\.\#\/\^]+)\s*\}\}/g;
      let match;
      
      while ((match = regex.exec(cleanText)) !== null) {
        const rawTag = match[1].trim();
        // Remove section characters like #, /, ^ to get the clean placeholder key
        const cleanTag = rawTag.replace(/^[#\/^]/, "").trim();
        if (cleanTag) {
          rawOccurrences.push(cleanTag);
        }
      }
    }
  });

  const uniqueTags = Array.from(new Set(rawOccurrences));
  return {
    tags: uniqueTags,
    rawOccurrences
  };
}

export interface ValidationResult {
  valid: boolean;
  found: string[];
  unknown: string[];
  missing: string[];
  duplicate: string[];
}

/**
 * Validates a list of extracted placeholders against the centralized registry.
 */
export function validatePlaceholders(tags: string[], rawOccurrences: string[]): ValidationResult {
  const found: string[] = [];
  const unknown: string[] = [];
  const duplicate: string[] = [];
  
  // Track counts to find duplicates
  const counts: Record<string, number> = {};
  rawOccurrences.forEach((tag) => {
    counts[tag] = (counts[tag] || 0) + 1;
  });

  Object.keys(counts).forEach((tag) => {
    if (counts[tag] > 1) {
      duplicate.push(tag);
    }
  });

  // Verify tags against registry
  tags.forEach((tag) => {
    if (PLACEHOLDER_REGISTRY[tag]) {
      found.push(tag);
    } else {
      // Don't report loops as unknown if they are standard lists/conditional logic (e.g. if blocks or list blocks)
      // but standard CRM placeholders should match the registry.
      unknown.push(tag);
    }
  });

  // Identify registry placeholders that are missing from the template
  const missing: string[] = [];
  Object.keys(PLACEHOLDER_REGISTRY).forEach((key) => {
    // Only expect general quotation/customer/commercial/technical placeholders to be present.
    // Some dynamic placeholders are category-specific, so they are naturally missing depending on the category.
    const item = PLACEHOLDER_REGISTRY[key];
    if (item.category !== "dynamic" && !tags.includes(key)) {
      missing.push(key);
    }
  });

  return {
    valid: unknown.length === 0,
    found,
    unknown,
    missing,
    duplicate,
  };
}
