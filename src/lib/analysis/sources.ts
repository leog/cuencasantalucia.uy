import type { AdapterRunResult, SourceHealth } from "@/lib/types";

export function analyzeSourceHealth(results: AdapterRunResult[]): SourceHealth[] {
  return results.map((result) => {
    const freshnessHours = result.latestTimestamp
      ? Math.max(
          0,
          Math.round((Date.now() - new Date(result.latestTimestamp).getTime()) / (1000 * 60 * 60))
        )
      : null;

    const status = !result.success
      ? "failing"
      : freshnessHours !== null && freshnessHours > 48
        ? "degraded"
        : "healthy";

    const derivations = [...new Set(result.observations.map((observation) => observation.derivation))];

    return {
      adapter: result.adapter,
      kind: result.kind,
      status,
      lastSuccessAt: result.success ? result.fetchedAt : null,
      lastFetchedAt: result.fetchedAt,
      freshnessHours,
      observationCount: result.observationCount,
      notes: !result.success
        ? result.error ?? "Adapter failed."
        : status === "degraded"
          ? "Source is available but stale."
          : "Source parsed successfully.",
      derivations
    };
  });
}
