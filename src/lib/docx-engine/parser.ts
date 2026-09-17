import PizZip from "pizzip";
import { PLACEHOLDER_REGISTRY, PlaceholderInfo } from "./registry";

/**
 * Calculates Levenshtein distance between two strings for fuzzy matching suggestions.
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  const lenA = a.length;
  const lenB = b.length;

  for (let i = 0; i <= lenA; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= lenB; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return matrix[lenA][lenB];
}

/**
 * Finds closest valid placeholder key from PLACEHOLDER_REGISTRY for an unknown tag.
 */
export function findClosestPlaceholder(tag: string): string | null {
  const validKeys = Object.keys(PLACEHOLDER_REGISTRY);
  let bestMatch: string | null = null;
  let minDistance = Infinity;

  const cleanTag = tag.toLowerCase().replace(/[^a-z0-9_]/g, "");

  for (const key of validKeys) {
    const cleanKey = key.toLowerCase();
    const dist = levenshteinDistance(cleanTag, cleanKey);

    // Keep closest match if distance is within threshold of 5
    if (dist < minDistance && dist <= 5) {
      minDistance = dist;
      bestMatch = key;
    }
  }

  return bestMatch;
}

/**
 * Extracts all placeholders from a DOCX file buffer.
 */
export function extractPlaceholdersFromDocx(buffer: Buffer): { tags: string[]; rawOccurrences: string[] } {
  const zip = new PizZip(buffer);
  const rawOccurrences: string[] = [];

  Object.keys(zip.files).forEach((filename) => {
    if (filename.startsWith("word/") && filename.endsWith(".xml")) {
      const content = zip.files[filename].asText();
      
      // Strip XML tags to merge text splits done by MS Word
      const cleanText = content.replace(/<[^>]+>/g, "");
      
      // Regex to find placeholders like {{placeholder_name}} or {{#section}}
      const regex = /\{\{\s*([a-zA-Z0-9_\.\#\/\^]+)\s*\}\}/g;
      let match;
      
      while ((match = regex.exec(cleanText)) !== null) {
        const rawTag = match[1].trim();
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

export function validatePlaceholders(tags: string[], rawOccurrences: string[]): ValidationResult {
  const found: string[] = [];
  const unknown: string[] = [];
  const duplicate: string[] = [];
  
  const counts: Record<string, number> = {};
  rawOccurrences.forEach((tag) => {
    counts[tag] = (counts[tag] || 0) + 1;
  });

  Object.keys(counts).forEach((tag) => {
    if (counts[tag] > 1) {
      duplicate.push(tag);
    }
  });

  tags.forEach((tag) => {
    if (PLACEHOLDER_REGISTRY[tag]) {
      found.push(tag);
    } else {
      unknown.push(tag);
    }
  });

  const missing: string[] = [];
  Object.keys(PLACEHOLDER_REGISTRY).forEach((key) => {
    const item = PLACEHOLDER_REGISTRY[key];
    if ((item.category as string) !== "dynamic" && !tags.includes(key)) {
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

export interface HealthScoreResult {
  score: number; // 0 - 100
  status: "EXCELLENT" | "GOOD" | "NEEDS_ATTENTION" | "CRITICAL";
  validCount: number;
  unknownCount: number;
  missingCount: number;
  totalDetected: number;
  validTags: string[];
  unknownTags: string[];
  suggestions: Record<string, string | null>; // unknownTag -> closest match
  recommendedMissing: string[];
}

/**
 * Calculates a comprehensive Template Health Score for an uploaded document.
 */
export function calculateTemplateHealth(extractedTags: string[], category: string): HealthScoreResult {
  const validTags: string[] = [];
  const unknownTags: string[] = [];
  const suggestions: Record<string, string | null> = {};

  extractedTags.forEach((tag) => {
    if (PLACEHOLDER_REGISTRY[tag]) {
      validTags.push(tag);
    } else {
      unknownTags.push(tag);
      suggestions[tag] = findClosestPlaceholder(tag);
    }
  });

  // Recommended base placeholders for each category
  const baseRecommended = [
    "customer_name",
    "customer_phone",
    "customer_address",
    "quotation_number",
    "quotation_date",
    "grand_total",
    "amount_in_words",
    "prepared_by",
    "company_name",
  ];

  if (category === "Solar System") {
    baseRecommended.push("system_kw", "variant", "rate_per_kw", "components", "timelines");
  } else if (category === "Solar Water Pump") {
    baseRecommended.push("pump_type", "pump_motor", "components");
  } else if (category === "Solar Water Heater") {
    baseRecommended.push("heater_capacity", "tank_type");
  } else if (category === "Solar Street Light") {
    baseRecommended.push("light_pole", "light_led_wattage");
  }

  const recommendedMissing = baseRecommended.filter((key) => !extractedTags.includes(key));

  const validCount = validTags.length;
  const unknownCount = unknownTags.length;
  const missingCount = recommendedMissing.length;

  const totalWeighted = validCount + unknownCount + missingCount;
  let score = 100;

  if (totalWeighted > 0) {
    // Penalty deductions for unknown and missing tags
    const unknownPenalty = unknownCount * 15;
    const missingPenalty = missingCount * 10;
    score = Math.max(0, Math.min(100, Math.round(100 - unknownPenalty - missingPenalty)));
  }

  let status: "EXCELLENT" | "GOOD" | "NEEDS_ATTENTION" | "CRITICAL" = "EXCELLENT";
  if (score >= 85) {
    status = "EXCELLENT";
  } else if (score >= 70) {
    status = "GOOD";
  } else if (score >= 50) {
    status = "NEEDS_ATTENTION";
  } else {
    status = "CRITICAL";
  }

  return {
    score,
    status,
    validCount,
    unknownCount,
    missingCount,
    totalDetected: extractedTags.length,
    validTags,
    unknownTags,
    suggestions,
    recommendedMissing,
  };
}
