import { Card } from "@/components/ui/card";
import type { RiverStatus } from "@/lib/types";

export function SourceConfidenceCard({ status }: { status: RiverStatus }) {
  const fill = {
    low: "34%",
    medium: "66%",
    high: "92%"
  }[status.confidence];

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Data confidence</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">How much trust to place in this read</h3>
      </div>
      <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-4xl font-semibold capitalize text-white">{status.confidence}</p>
            <p className="mt-2 text-sm text-slate-400">{status.sourceCount} active source streams</p>
          </div>
          <p className="text-sm text-slate-300">{status.dataFreshnessHours} hours since latest ingestion</p>
        </div>
        <div className="mt-5 rounded-full bg-white/8 p-1">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-amber-300 via-cyan-300 to-emerald-300"
            style={{ width: fill }}
          />
        </div>
      </div>
      <div className="space-y-3">
        {status.confidenceReasons.map((reason) => (
          <div key={reason} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/80">
            {reason}
          </div>
        ))}
      </div>
    </Card>
  );
}
