import {
  BASIN_KEYWORDS,
  buildObservation,
  fetchSourceText,
  findColumn,
  isBasinLocation,
  normalizeText,
  parseCsv
} from "@/lib/sources/utils";
import type { SourceAdapter } from "@/lib/types";

const INUMET_CSV_URL =
  "https://catalogodatos.gub.uy/dataset/fd896b11-4c04-4807-bae4-5373d65beea2/resource/d4e222b4-cd88-430d-bedd-8b1042f416d5/download/inumet_precipitacion_acumulada_horaria.csv";

function parseTimestamp(value: string) {
  const normalized = value.trim();
  if (!normalized) return null;
  const parsed = new Date(normalized);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();

  const match = normalized.match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}:\d{2}))?/);
  if (!match) return null;
  return new Date(`${match[3]}-${match[2]}-${match[1]}T${match[4] ?? "00:00"}:00Z`).toISOString();
}

export const realInumetCsvAdapter: SourceAdapter = {
  name: "INUMET: precipitación horaria",
  description: "Consume el CSV oficial de precipitación horaria y filtra estaciones relevantes para Santa Lucía.",
  kind: "api",
  async fetch() {
    const csvText = await fetchSourceText(INUMET_CSV_URL);
    const rows = parseCsv(csvText);
    if (!rows.length) {
      throw new Error("Empty CSV dataset");
    }

    const headers = Object.keys(rows[0]);
    const timestampColumn = findColumn(headers, ["fecha", "hora", "timestamp"]);
    const valueColumn = findColumn(headers, ["precipit", "lluvia", "valor"]);
    const stationColumn = findColumn(headers, ["estacion", "nombre", "localidad", "sitio"]);
    const departmentColumn = findColumn(headers, ["departamento", "dpto"]);

    if (!timestampColumn || !valueColumn) {
      throw new Error("CSV columns not recognized");
    }

    const observations = rows
      .map((row) => {
        const station = stationColumn ? row[stationColumn] : "";
        const department = departmentColumn ? row[departmentColumn] : "";
        const location = [station, department].filter(Boolean).join(", ");
        const locationNormalized = normalizeText(location);

        const timestamp = parseTimestamp(row[timestampColumn]);
        const value = Number(String(row[valueColumn] ?? "").replace(",", "."));

        return {
          timestamp,
          value,
          location,
          basinMatch:
            isBasinLocation(location) ||
            BASIN_KEYWORDS.some((keyword) => locationNormalized.includes(normalizeText(keyword)))
        };
      })
      .filter(
        (row): row is { timestamp: string; value: number; location: string; basinMatch: boolean } =>
          Boolean(row.timestamp) && Number.isFinite(row.value) && row.basinMatch
      )
      .slice(-48)
      .map((row) =>
        buildObservation({
          timestamp: row.timestamp,
          source: "INUMET",
          metric: "rainfall",
          value: row.value,
          unit: "mm",
          location: row.location || "Cuenca del Santa Lucía",
          confidence: "high",
          derivation: "direct",
          raw: { url: INUMET_CSV_URL }
        })
      );

    if (!observations.length) {
      throw new Error("No basin rainfall rows matched in CSV");
    }

    return observations;
  }
};
