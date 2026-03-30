import { basinLocations, basinSeries } from "@/lib/sample-data";
import type { NormalizedObservation, SourceAdapter } from "@/lib/types";

export const mockInumetAdapter: SourceAdapter = {
  name: "INUMET: boletín de lluvia",
  description: "Simula valores de precipitación a partir de boletines de estaciones y tablas públicas.",
  kind: "html",
  async fetch(): Promise<NormalizedObservation[]> {
    return basinSeries.flatMap((point) =>
      basinLocations.map((station) => ({
        timestamp: point.timestamp,
        source: "INUMET",
        metric: "rainfall" as const,
        value: Math.max(0, point.rainfallMm + (station.rainfall24h - 12) * 0.35),
        unit: "mm",
        location: station.name,
        confidence: "medium" as const,
        derivation: "parsed" as const,
        raw: {
          station: station.name,
          htmlTable: true
        }
      }))
    );
  }
};
