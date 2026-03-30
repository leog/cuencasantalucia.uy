import { basinSeries } from "@/lib/sample-data";
import type { NormalizedObservation, SourceAdapter } from "@/lib/types";

export const mockDinaguaAdapter: SourceAdapter = {
  name: "DINAGUA: estado hidrológico",
  description: "Simula observaciones de caudal y nivel a partir de páginas de reporte hidrológico.",
  kind: "api",
  async fetch(): Promise<NormalizedObservation[]> {
    return basinSeries.flatMap((point) => {
      const observations: NormalizedObservation[] = [
        {
          timestamp: point.timestamp,
          source: "DINAGUA",
          metric: "flow",
          value: point.flowM3s,
          unit: "m3/s",
          location: "Cuenca del Santa Lucía",
          confidence: "high",
          derivation: "direct",
          raw: { endpoint: "/hidrologia/caudales", station: "Santa Lucía" }
        },
        {
          timestamp: point.timestamp,
          source: "DINAGUA",
          metric: "level",
          value: Number((point.flowM3s / 12.5).toFixed(1)),
          unit: "m",
          location: "Paso Severino",
          confidence: "high",
          derivation: "direct",
          raw: { endpoint: "/hidrologia/niveles", station: "Paso Severino" }
        }
      ];

      return observations;
    });
  }
};
