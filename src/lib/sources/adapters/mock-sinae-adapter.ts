import { basinSeries } from "@/lib/sample-data";
import type { NormalizedObservation, SourceAdapter } from "@/lib/types";

export const mockSinaeAdapter: SourceAdapter = {
  name: "SINAE: reportes de situación",
  description: "Simula alertas e impactos extraídos desde reportes de respuesta.",
  kind: "manual",
  async fetch(): Promise<NormalizedObservation[]> {
    return basinSeries.map((point) => ({
      timestamp: point.timestamp,
      source: "SINAE",
      metric: "alert",
      value:
        point.flowM3s < 55
          ? "low flow stress"
          : point.flowM3s < 68
            ? "monitoring"
            : "recovery underway",
      location: "Cuenca del Santa Lucía",
      confidence: "low",
      derivation: "inferred",
      raw: { reportExcerpt: point.bulletin }
    }));
  }
};
