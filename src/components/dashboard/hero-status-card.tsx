import { Card } from "@/components/ui/card";
import type { RiverStatus } from "@/lib/types";

const statusLabels = {
  critical: "Critical",
  low: "Low",
  recovering: "Recovering",
  normal: "Normal"
} as const;

const statusAccent = {
  critical: "from-rose-400/30 via-orange-400/10 to-transparent text-rose-300",
  low: "from-amber-300/30 via-orange-300/10 to-transparent text-amber-200",
  recovering: "from-emerald-300/30 via-cyan-300/10 to-transparent text-emerald-200",
  normal: "from-sky-300/30 via-cyan-300/10 to-transparent text-sky-200"
} as const;

export function HeroStatusCard({ status }: { status: RiverStatus }) {
  return (
    <Card strong className="relative overflow-hidden p-8 sm:p-10">
      <div
        className={`absolute inset-0 bg-gradient-to-br ${statusAccent[status.status]} opacity-90`}
        aria-hidden
      />
      <div className="absolute inset-0 grid-fade opacity-40" aria-hidden />
      <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-100/70">
            Santa Lucía Basin
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse-soft" />
            Live status model
          </div>
          <div className="space-y-4">
            <p className={`text-sm uppercase tracking-[0.34em] ${`status-${status.status}`}`}>
              {statusLabels[status.status]}
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Hydrological status for Uruguay’s primary metropolitan water basin.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-200/86 sm:text-lg">
              {status.summary}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-300/70">Trend</p>
              <p className="mt-2 text-xl font-medium capitalize text-white">{status.trend}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-300/70">Confidence</p>
              <p className="mt-2 text-xl font-medium capitalize text-white">{status.confidence}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-300/70">Freshness</p>
              <p className="mt-2 text-xl font-medium text-white">{status.dataFreshnessHours}h ago</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <div className="w-full max-w-[420px] rounded-[32px] border border-white/10 bg-slate-950/28 p-6 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.26em] text-slate-300/60">
              Monitor visual movido a la portada
            </p>
            <p className="mt-4 text-3xl font-semibold text-white">{status.waterLevelPercent ?? "—"}%</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">{status.waterLevelSource}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
