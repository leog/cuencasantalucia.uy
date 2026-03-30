import { Card } from "@/components/ui/card";
import type { HistorySeriesPoint } from "@/lib/types";

function formatChange(current: number | null, previous: number | null) {
  if (current === null || previous === null) return "—";
  const delta = current - previous;
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)}`;
}

export function RollingTrendsCard({ history }: { history: HistorySeriesPoint[] }) {
  const latest = history.at(-1);
  const weekAgo = history.at(-8);
  const monthAgo = history.at(-31) ?? history.at(0);
  const quarterAgo = history.at(-91) ?? history.at(0);

  const items = [
    {
      label: "7-day rainfall",
      value: latest?.rolling7d ? `${latest.rolling7d.toFixed(1)} mm` : "—",
      delta: formatChange(latest?.rolling7d ?? null, weekAgo?.rolling7d ?? null)
    },
    {
      label: "30-day flow",
      value: latest?.rolling30d ? `${latest.rolling30d.toFixed(0)} idx` : "—",
      delta: formatChange(latest?.rolling30d ?? null, monthAgo?.rolling30d ?? null)
    },
    {
      label: "90-day flow",
      value: latest?.rolling90d ? `${latest.rolling90d.toFixed(0)} idx` : "—",
      delta: formatChange(latest?.rolling90d ?? null, quarterAgo?.rolling90d ?? null)
    }
  ];

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Rolling trend windows</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">Short, medium, and seasonal signals</h3>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-300">{item.label}</p>
            <p className="mt-4 text-3xl font-semibold text-white">{item.value}</p>
            <p className="mt-3 text-sm text-cyan-200">Change vs prior window: {item.delta}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
