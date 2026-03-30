import type { HistorySeriesPoint } from "@/lib/types";

type LineChartProps = {
  data: HistorySeriesPoint[];
  valueKey: keyof Pick<
    HistorySeriesPoint,
    "rainfall24h" | "flowIndex" | "rolling7d" | "rolling30d" | "rolling90d"
  >;
  stroke: string;
  fill?: string;
};

export function LineChart({ data, valueKey, stroke, fill }: LineChartProps) {
  const values = data
    .map((point) => point[valueKey])
    .filter((value): value is number => typeof value === "number");

  if (!values.length) {
    return <div className="h-40 rounded-3xl bg-white/5" />;
  }

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(max - min, 1);

  const coordinates = data
    .map((point, index) => {
      const value = point[valueKey];
      if (typeof value !== "number") return null;
      const x = (index / Math.max(data.length - 1, 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .filter(Boolean)
    .join(" ");

  const area = coordinates ? `0,100 ${coordinates} 100,100` : "";

  return (
    <svg viewBox="0 0 100 100" className="h-40 w-full overflow-visible">
      <defs>
        <linearGradient id={`fill-${valueKey}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={fill ?? stroke} stopOpacity="0.4" />
          <stop offset="100%" stopColor={fill ?? stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <g>
        {[20, 40, 60, 80].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="100"
            y2={y}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.6"
          />
        ))}
      </g>
      {area ? <polygon points={area} fill={`url(#fill-${valueKey})`} /> : null}
      <polyline
        points={coordinates}
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
