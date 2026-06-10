// lib/parseLeadMessage.ts

interface ParsedLead {
  name: string | null;
  phone: string | null;
  city: string | null;
}

export function parseLeadMessage(text: string): ParsedLead {
  const result: ParsedLead = { name: null, phone: null, city: null };

  if (!text) return result;

  // ── Extract Name
  // Handles: "Name: Ramesh" or "Name:Ramesh" or "name : Ramesh"
  const nameMatch = text.match(/name\s*:\s*(.+?)(?:\n|mobile|mob|ph|city|$)/i);
  if (nameMatch) {
    result.name = nameMatch[1].trim();
  }

  // ── Extract Mobile
  // Handles: "Mobile: 9876543210" or "Mob:98765" or just a 10-digit number
  const mobileMatch = text.match(
    /(?:mobile|mob|phone|ph|number|no)\s*:\s*(\+?[\d\s\-]{10,13})/i,
  );
  if (mobileMatch) {
    result.phone = mobileMatch[1].replace(/\D/g, ""); // digits only
  } else {
    // Fallback: find any 10-digit number in the text
    const rawNumber = text.match(/\b(\d{10})\b/);
    if (rawNumber) result.phone = rawNumber[1];
  }

  // ── Extract City
  const cityMatch = text.match(/city\s*:\s*(.+?)(?:\n|$)/i);
  if (cityMatch) {
    result.city = cityMatch[1].trim();
  } else {
    // Fallback: check for known city names
    const CITIES = ["chennai", "madurai", "trichy", "coimbatore", "salem"];
    const lower = text.toLowerCase();
    const found = CITIES.find((c) => lower.includes(c));
    if (found) result.city = found.charAt(0).toUpperCase() + found.slice(1);
  }

  // Edge case: comma-separated "Ramesh, 9876543210, Chennai"
  if (!result.name && !result.phone) {
    const parts = text.split(/[,\n]+/).map((p) => p.trim());
    for (const part of parts) {
      const digits = part.replace(/\D/g, "");
      if (!result.phone && digits.length === 10) {
        result.phone = digits;
      } else if (!result.name && digits.length < 3 && part.length > 1) {
        result.name = part;
      } else if (!result.city && part.length > 2 && digits.length === 0) {
        const CITIES = ["chennai", "madurai", "trichy", "coimbatore"];
        if (CITIES.some((c) => part.toLowerCase().includes(c))) {
          result.city = part;
        }
      }
    }
  }

  return result;
}
