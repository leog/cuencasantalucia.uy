import { basinSeries } from "@/lib/sample-data";
import type { NormalizedObservation, SourceAdapter } from "@/lib/types";

export const mockOsePdfAdapter: SourceAdapter = {
  name: "OSE: boletín operativo",
  description: "Simula el parseo de información de Paso Severino desde PDFs y comunicados públicos.",
  kind: "pdf",
  async fetch(): Promise<NormalizedObservation[]> {
    return basinSeries.flatMap((point) => [
      {
        timestamp: point.timestamp,
        source: "OSE",
        metric: "reservoir",
        value: point.reservoirPercent,
        unit: "%",
        location: "Paso Severino",
        confidence: "medium",
        derivation: "parsed",
        raw: { pdf: "ose-bulletin.pdf", note: point.bulletin }
      },
      {
        timestamp: point.timestamp,
        source: "OSE",
        metric: "alert",
        value:
          point.reservoirPercent < 32
            ? "reserve under pressure"
            : point.reservoirPercent < 40
              ? "recovery monitored"
              : "stable reserve",
        location: "Metropolitan supply system",
        confidence: "medium",
        derivation: "parsed",
        raw: { bulletin: point.bulletin }
      }
    ]);
  }
};
