export type MetricType =
  | "rainfall"
  | "flow"
  | "level"
  | "reservoir"
  | "alert";

export type ConfidenceLevel = "high" | "medium" | "low";
export type DerivationType = "direct" | "parsed" | "estimated" | "inferred";
export type SourceKind = "api" | "html" | "pdf" | "manual" | "derived";

export type NormalizedObservation = {
  timestamp: string;
  source: string;
  metric: MetricType;
  value: number | string | null;
  unit?: string;
  location?: string;
  confidence: ConfidenceLevel;
  derivation: DerivationType;
  raw?: unknown;
};

export interface SourceAdapter {
  name: string;
  description: string;
  kind: SourceKind;
  fetch(): Promise<NormalizedObservation[]>;
}

export type AdapterRunResult = {
  adapter: string;
  kind: SourceKind;
  success: boolean;
  fetchedAt: string;
  observationCount: number;
  latestTimestamp: string | null;
  error?: string;
  observations: NormalizedObservation[];
};

export type RiverStatus = {
  availability: "available" | "unavailable";
  timestamp: string;
  status: "critical" | "low" | "recovering" | "normal";
  trend: "improving" | "stable" | "worsening";
  summary: string;
  rainfallLast24h: number | null;
  rainfallLast7d: number | null;
  flow: number | null;
  soilSaturation: number | null;
  confidence: ConfidenceLevel;
  sourceCount: number;
  basinSignal: "local-only" | "mixed" | "basin-wide";
  outlook: string;
  dataFreshnessHours: number;
  confidenceReasons: string[];
  waterLevelPercent: number | null;
  waterLevelSource: string;
};

export type HistorySeriesPoint = {
  timestamp: string;
  rainfall24h: number | null;
  flowIndex: number | null;
  confidence: ConfidenceLevel;
  rolling7d: number | null;
  rolling30d: number | null;
  rolling90d: number | null;
};

export type SourceHealth = {
  adapter: string;
  kind: SourceKind;
  status: "healthy" | "degraded" | "failing";
  lastSuccessAt: string | null;
  lastFetchedAt: string;
  freshnessHours: number | null;
  observationCount: number;
  notes: string;
  derivations: DerivationType[];
};
