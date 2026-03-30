import { unstable_cache } from "next/cache";
import { analyzeRiverStatus, buildHistory } from "@/lib/analysis/status";
import { analyzeSourceHealth } from "@/lib/analysis/sources";
import { dedupeObservations } from "@/lib/normalization";
import { sourceAdapters } from "@/lib/sources";
import type { AdapterRunResult } from "@/lib/types";

async function runAllAdapters(): Promise<AdapterRunResult[]> {
  const results = await Promise.all(
    sourceAdapters.map(async (adapter) => {
      const fetchedAt = new Date().toISOString();

      try {
        const observations = dedupeObservations(await adapter.fetch());
        const latestTimestamp = observations.at(-1)?.timestamp ?? null;

        return {
          adapter: adapter.name,
          kind: adapter.kind,
          success: true,
          fetchedAt,
          observationCount: observations.length,
          latestTimestamp,
          observations
        };
      } catch (error) {
        return {
          adapter: adapter.name,
          kind: adapter.kind,
          success: false,
          fetchedAt,
          observationCount: 0,
          latestTimestamp: null,
          error: error instanceof Error ? error.message : "Unknown adapter failure",
          observations: []
        };
      }
    })
  );

  return results;
}

const getCachedAdapterResults = unstable_cache(runAllAdapters, ["hydrology-adapters-v3"], {
  revalidate: 60 * 30
});

export async function getHydrologySnapshot() {
  const adapterResults = await getCachedAdapterResults();
  const observations = adapterResults.flatMap((result) => result.observations);
  const status = analyzeRiverStatus(observations);
  const history = buildHistory(observations);
  const sources = analyzeSourceHealth(adapterResults);

  return {
    status,
    history,
    sources,
    observations,
    adapterResults
  };
}
