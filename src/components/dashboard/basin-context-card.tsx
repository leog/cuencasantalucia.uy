import { basinLocations } from "@/lib/sample-data";
import { Card } from "@/components/ui/card";
import type { RiverStatus } from "@/lib/types";

export function BasinContextCard({ status }: { status: RiverStatus }) {
  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Basin context</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">Where the rain is landing</h3>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
          Signal: <span className="capitalize text-white">{status.basinSignal.replace("-", " ")}</span>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {basinLocations.map((location) => (
          <div key={location.name} className="rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
            <p className="text-sm font-medium text-white">{location.name}</p>
            <p className="mt-4 text-3xl font-semibold text-cyan-100">{location.rainfall24h} mm</p>
            <p className="mt-1 text-sm text-slate-400">24h rainfall</p>
            <div className="mt-5 flex items-center justify-between text-sm">
              <span className="text-slate-300">7d total</span>
              <span className="text-white">{location.rainfall7d} mm</span>
            </div>
            <div className="mt-3 rounded-full bg-white/8 p-1">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300"
                style={{ width: `${Math.min(location.rainfall7d, 100)}%` }}
              />
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.22em] text-slate-400">
              {location.spread.replace("-", " ")}
            </p>
          </div>
        ))}
      </div>
      <div className="rounded-[24px] border border-cyan-200/10 bg-cyan-300/5 p-5 text-sm leading-6 text-slate-200">
        {status.outlook}
      </div>
    </Card>
  );
}
