import { Card } from "@/components/ui/card";
import type { AdapterRunResult } from "@/lib/types";

export function DiagnosticsTable({ results }: { results: AdapterRunResult[] }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/10 p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">Developer diagnostics</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">Adapter-level ingestion health</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.22em] text-slate-400">
            <tr>
              <th className="px-6 py-4">Adapter</th>
              <th className="px-6 py-4">Kind</th>
              <th className="px-6 py-4">Succeeded</th>
              <th className="px-6 py-4">Observations</th>
              <th className="px-6 py-4">Latest data</th>
              <th className="px-6 py-4">Fetched</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr key={result.adapter} className="border-t border-white/6">
                <td className="px-6 py-4 font-medium text-white">{result.adapter}</td>
                <td className="px-6 py-4 capitalize">{result.kind}</td>
                <td className="px-6 py-4">{result.success ? "Yes" : "No"}</td>
                <td className="px-6 py-4">{result.observationCount}</td>
                <td className="px-6 py-4">{result.latestTimestamp ?? "—"}</td>
                <td className="px-6 py-4">{result.fetchedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
