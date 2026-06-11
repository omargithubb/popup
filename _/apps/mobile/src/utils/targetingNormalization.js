import { interestsData } from "@/utils/interestsData";

export function normalizeStringArray(raw, supported, { upper = false } = {}) {
  const safe = Array.isArray(raw) ? raw : [];
  const cleaned = safe
    .filter((v) => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean);

  if (!supported) {
    return cleaned;
  }

  const supportedSet = new Set(supported);
  const normalized = cleaned
    .map((v) => (upper ? v.toUpperCase() : v))
    .filter((v) => supportedSet.has(v));

  // De-dupe while preserving order
  const seen = new Set();
  const uniq = [];
  normalized.forEach((v) => {
    const key = upper ? v : v.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    uniq.push(v);
  });

  return uniq;
}

export function normalizeInterestFilters(rawInterests) {
  const flat = [];
  interestsData.forEach((cat) => {
    cat.subcategories.forEach((s) => flat.push(s));
  });

  const supportedSet = new Set(flat);
  const safe = Array.isArray(rawInterests) ? rawInterests : [];
  const cleaned = safe
    .filter((v) => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean);

  const matched = cleaned.filter((v) => supportedSet.has(v));

  // De-dupe
  const seen = new Set();
  const uniq = [];
  matched.forEach((v) => {
    const key = v.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    uniq.push(v);
  });

  return uniq;
}
