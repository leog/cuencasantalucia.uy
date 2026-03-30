import { buildObservation, extractPublishedDate, fetchSourceText, stripHtml } from "@/lib/sources/utils";
import type { SourceAdapter } from "@/lib/types";

const DINAGUA_URL =
  "https://www.gub.uy/ministerio-ambiente/politicas-y-gestion/informacion-hidrologica";

export const realDinaguaAdapter: SourceAdapter = {
  name: "DINAGUA: portal hidrológico oficial",
  description: "Lee la página oficial de información hidrológica y sus señales de actualización.",
  kind: "html",
  async fetch() {
    const html = await fetchSourceText(DINAGUA_URL);
    const text = stripHtml(html);
    const timestamp = extractPublishedDate(text);

    return [
      buildObservation({
        timestamp,
        source: "DINAGUA",
        metric: "alert",
        value: text.includes("Observatorio") || text.includes("observatorio")
          ? "portal hidrológico disponible"
          : "portal hidrológico sin señal clara",
        location: "Cuenca del Santa Lucía",
        confidence: "medium",
        derivation: "parsed",
        raw: { url: DINAGUA_URL }
      })
    ];
  }
};
