import { HydrologyRiverMonitor } from "@/components/river/hydrology-river-monitor";
import { getHydrologySnapshot } from "@/lib/server/hydrology";

export default async function HomePage() {
  const snapshot = await getHydrologySnapshot();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <HydrologyRiverMonitor
        status={snapshot.status}
        historyPoint={snapshot.history.at(-1)}
        sources={snapshot.sources}
      />
    </main>
  );
}
