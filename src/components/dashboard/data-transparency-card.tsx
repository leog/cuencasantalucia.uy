import { Card } from "@/components/ui/card";
import type { SourceHealth } from "@/lib/types";

export function DataTransparencyCard({ sources }: { sources: SourceHealth[] }) {
  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Source transparency</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">What the app is actually using</h3>
      </div>
      <div className="space-y-3">
        {sources.map((source) => (
          <div key={source.adapter} className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium text-white">{source.adapter}</p>
              <div className="rounded-full border border-white/10 bg-slate-950/35 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300">
                {source.kind}
              </div>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-300 md:grid-cols-3">
              <p>Last success: {source.lastSuccessAt ?? "none"}</p>
              <p>Freshness: {source.freshnessHours === null ? "unknown" : `${source.freshnessHours}h`}</p>
              <p>Value handling: {source.derivations.join(", ")}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
