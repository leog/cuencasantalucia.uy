import { LineChart } from "@/components/charts/line-chart";
import { Card } from "@/components/ui/card";
import type { HistorySeriesPoint } from "@/lib/types";

export function TrendCard({ history }: { history: HistorySeriesPoint[] }) {
  const recent = history.slice(-14);

  return (
    <Card className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/65">Historical trend</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">Flow and rainfall relationship</h3>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-slate-300">
          Last 14 days
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-white">Rainfall</p>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">24h accumulation</p>
            </div>
            <p className="text-sm text-cyan-200">mm</p>
          </div>
          <LineChart data={recent} valueKey="rainfall24h" stroke="#8ce5ff" fill="#8ce5ff" />
        </div>
        <div className="rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-white">Flow</p>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Relative to recent baseline</p>
            </div>
            <p className="text-sm text-emerald-200">index</p>
          </div>
          <LineChart data={recent} valueKey="flowIndex" stroke="#70f0c5" fill="#70f0c5" />
        </div>
      </div>
    </Card>
  );
}
