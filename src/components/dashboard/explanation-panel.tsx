import { Card } from "@/components/ui/card";
import type { RiverStatus } from "@/lib/types";

export function ExplanationPanel({ status }: { status: RiverStatus }) {
  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Plain-language interpretation</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">What it means right now</h3>
      </div>
      <p className="text-base leading-7 text-slate-200/85">{status.summary}</p>
      <p className="text-sm leading-6 text-slate-300">{status.outlook}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {status.confidenceReasons.map((reason) => (
          <div key={reason} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200/80">
            {reason}
          </div>
        ))}
      </div>
    </Card>
  );
}
