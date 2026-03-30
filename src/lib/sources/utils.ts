import type { ConfidenceLevel, DerivationType, NormalizedObservation } from "@/lib/types";

export const BASIN_KEYWORDS = [
  "santa lucia",
  "santa lucía",
  "paso severino",
  "canelones",
  "florida",
  "san jose",
  "san josé",
  "montevideo",
  "lavalleja"
];

export async function fetchSourceText(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 SantaLuciaHydrology/1.0",
      accept: "text/html,application/xhtml+xml,application/xml,text/csv;q=0.9,*/*;q=0.8"
    },
    next: { revalidate: 60 * 30 }
  });

  if (!response.ok) {
    throw new Error(`Source fetch failed: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractPublishedDate(text: string) {
  const patterns = [
    /\b(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?/,
    /\b(\d{2}\/\d{2}\/\d{4})(?:\s+(\d{2}:\d{2}))?/,
    /\b(\d{2}-\d{2}-\d{4})(?:\s+(\d{2}:\d{2}))?/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) continue;

    const rawDate = match[1];
    if (rawDate.includes("-") && rawDate.startsWith("20")) {
      return new Date(match[2] ? `${rawDate}T${match[2]}` : `${rawDate}T00:00:00Z`).toISOString();
    }

    const [day, month, year] = rawDate.split(/[/-]/);
    return new Date(`${year}-${month}-${day}T${match[2] ?? "00:00"}:00Z`).toISOString();
  }

  return new Date().toISOString();
}

export function extractNumberNearLabel(text: string, label: string) {
  const normalized = normalizeText(text);
  const normalizedLabel = normalizeText(label);
  const index = normalized.indexOf(normalizedLabel);
  if (index === -1) return null;

  const window = normalized.slice(Math.max(0, index - 40), index + 220);
  const matches = [...window.matchAll(/(\d{1,4}(?:[.,]\d{1,2})?)/g)].map((match) =>
    Number(match[1].replace(",", "."))
  );

  return matches.find((value) => Number.isFinite(value)) ?? null;
}

export function parseCsv(text: string) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

function splitCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === "," && !insideQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

export function findColumn(headers: string[], candidates: string[]) {
  const normalizedHeaders = headers.map((header) => normalizeText(header));

  for (const candidate of candidates) {
    const foundIndex = normalizedHeaders.findIndex((header) => header.includes(candidate));
    if (foundIndex !== -1) return headers[foundIndex];
  }

  return null;
}

export function isBasinLocation(value: string) {
  const normalized = normalizeText(value);
  return BASIN_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function buildObservation(input: {
  timestamp: string;
  source: string;
  metric: NormalizedObservation["metric"];
  value: number | string | null;
  unit?: string;
  location?: string;
  confidence: ConfidenceLevel;
  derivation: DerivationType;
  raw?: unknown;
}): NormalizedObservation {
  return input;
}
