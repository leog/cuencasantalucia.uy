import type { NormalizedObservation } from "@/lib/types";

export function sortObservations(observations: NormalizedObservation[]) {
  return [...observations].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}

export function dedupeObservations(observations: NormalizedObservation[]) {
  const seen = new Set<string>();

  return sortObservations(observations).filter((observation) => {
    const key = [
      observation.timestamp,
      observation.source,
      observation.metric,
      observation.location,
      observation.value
    ].join("|");

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
