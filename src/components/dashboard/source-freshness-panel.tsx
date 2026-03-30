import { Card } from "@/components/ui/card";
import type { SourceHealth } from "@/lib/types";

export function SourceFreshnessPanel({ sources }: { sources: SourceHealth[] }) {
  return (
    <Card className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Frescura de fuentes</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">Directo, parseado o inferido</h3>
        </div>
      </div>
      <div className="space-y-3">
        {sources.map((source) => (
          <div
            key={source.adapter}
            className="grid gap-3 rounded-[22px] border border-white/10 bg-slate-950/35 p-4 md:grid-cols-[1.2fr_0.7fr_0.7fr_1fr]"
          >
            <div>
              <p className="text-sm font-medium text-white">{source.adapter}</p>
              <p className="mt-1 text-sm text-slate-400">{source.notes}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Estado</p>
              <p className="mt-2 text-sm capitalize text-white">{source.status}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Actualización</p>
              <p className="mt-2 text-sm text-white">
                {source.freshnessHours === null ? "—" : `${source.freshnessHours}h`}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Derivación</p>
              <p className="mt-2 text-sm capitalize text-white">
                {source.derivations.join(", ")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
