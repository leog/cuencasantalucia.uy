import {
  buildObservation,
  extractPublishedDate,
  fetchSourceText,
  normalizeText,
  stripHtml
} from "@/lib/sources/utils";
import type { SourceAdapter } from "@/lib/types";

const INUMET_BULLETIN_URL =
  "https://www.inumet.gub.uy/clima/recursos-hidricos/boletin-pluviometrico";

export const realInumetBulletinAdapter: SourceAdapter = {
  name: "INUMET: boletín pluviométrico",
  description: "Parsea el boletín pluviométrico oficial para señales de precipitación en Santa Lucía.",
  kind: "html",
  async fetch() {
    const html = await fetchSourceText(INUMET_BULLETIN_URL);
    const text = stripHtml(html);
    const normalizedText = normalizeText(text);
    const timestamp = extractPublishedDate(text);
    const santaLuciaIndex = normalizedText.indexOf("santa lucia");

    let rainfallValue: number | null = null;

    if (santaLuciaIndex !== -1) {
      const section = normalizedText.slice(Math.max(0, santaLuciaIndex - 40), santaLuciaIndex + 220);
      const match = section.match(/(\d{1,3}(?:[.,]\d{1,2})?)\s*mm/);
      rainfallValue = match ? Number(match[1].replace(",", ".")) : null;
    }

    const observations = [
      buildObservation({
        timestamp,
        source: "INUMET",
        metric: "alert",
        value: santaLuciaIndex !== -1 ? "boletín pluviométrico disponible" : "sin fila clara para Santa Lucía",
        location: "Cuenca del Santa Lucía",
        confidence: santaLuciaIndex !== -1 ? "medium" : "low",
        derivation: "parsed",
        raw: { url: INUMET_BULLETIN_URL }
      })
    ];

    if (rainfallValue !== null) {
      observations.push(
        buildObservation({
          timestamp,
          source: "INUMET",
          metric: "rainfall",
          value: rainfallValue,
          unit: "mm",
          location: "Cuenca del Santa Lucía",
          confidence: "medium",
          derivation: "parsed",
          raw: { url: INUMET_BULLETIN_URL }
        })
      );
    }

    return observations;
  }
};
