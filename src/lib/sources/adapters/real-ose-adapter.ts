import {
  buildObservation,
  extractNumberNearLabel,
  extractPublishedDate,
  fetchSourceText,
  stripHtml
} from "@/lib/sources/utils";
import type { SourceAdapter } from "@/lib/types";

const OSE_URL = "https://www.ose.com.uy/agua/situacion-zona-metropolitana";

export const realOseAdapter: SourceAdapter = {
  name: "OSE: situación metropolitana",
  description: "Lee la página oficial de OSE para captar el estado operativo de Paso Severino.",
  kind: "html",
  async fetch() {
    const html = await fetchSourceText(OSE_URL);
    const text = stripHtml(html);
    const timestamp = extractPublishedDate(text);

    const reservoirPercent =
      extractNumberNearLabel(text, "Paso Severino") ??
      extractNumberNearLabel(text, "reserva") ??
      extractNumberNearLabel(text, "porcentaje");

    const observations = [
      buildObservation({
        timestamp,
        source: "OSE",
        metric: "alert",
        value: text.includes("Paso Severino")
          ? "estado operativo de Paso Severino disponible"
          : "sin mención clara de Paso Severino",
        location: "Paso Severino",
        confidence: reservoirPercent !== null ? "high" : "medium",
        derivation: "parsed",
        raw: { url: OSE_URL }
      })
    ];

    if (reservoirPercent !== null) {
      observations.push(
        buildObservation({
          timestamp,
          source: "OSE",
          metric: "reservoir",
          value: reservoirPercent,
          unit: "%",
          location: "Paso Severino",
          confidence: "medium",
          derivation: "parsed",
          raw: { url: OSE_URL }
        })
      );
    }

    return observations;
  }
};
