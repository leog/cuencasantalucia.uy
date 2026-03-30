import { dedupeObservations, sortObservations } from "@/lib/normalization";
import type {
  ConfidenceLevel,
  HistorySeriesPoint,
  NormalizedObservation,
  RiverStatus
} from "@/lib/types";

function average(values: Array<number | null>) {
  const filtered = values.filter((value): value is number => typeof value === "number");
  if (!filtered.length) return null;
  return filtered.reduce((sum, value) => sum + value, 0) / filtered.length;
}

function sum(values: Array<number | null>) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function latestMetric(
  observations: NormalizedObservation[],
  metric: NormalizedObservation["metric"]
) {
  return sortObservations(observations)
    .filter((observation) => observation.metric === metric)
    .at(-1);
}

function metricSeries(
  observations: NormalizedObservation[],
  metric: NormalizedObservation["metric"]
) {
  return sortObservations(observations).filter((observation) => observation.metric === metric);
}

function toConfidenceScore(level: ConfidenceLevel) {
  if (level === "high") return 3;
  if (level === "medium") return 2;
  return 1;
}

function fromConfidenceScore(score: number): ConfidenceLevel {
  if (score >= 2.5) return "high";
  if (score >= 1.7) return "medium";
  return "low";
}

export function buildHistory(observations: NormalizedObservation[]): HistorySeriesPoint[] {
  const deduped = dedupeObservations(observations);
  const rainfallSeries = metricSeries(deduped, "rainfall");
  const flowSeries = metricSeries(deduped, "flow");

  const byDay = new Map<string, HistorySeriesPoint>();

  for (const observation of deduped) {
    const key = observation.timestamp.slice(0, 10);

    if (!byDay.has(key)) {
      byDay.set(key, {
        timestamp: observation.timestamp,
        rainfall24h: null,
        flowIndex: null,
        confidence: observation.confidence,
        rolling7d: null,
        rolling30d: null,
        rolling90d: null
      });
    }

    const current = byDay.get(key)!;
    current.confidence =
      toConfidenceScore(observation.confidence) >= toConfidenceScore(current.confidence)
        ? observation.confidence
        : current.confidence;

    if (observation.metric === "rainfall" && typeof observation.value === "number") {
      current.rainfall24h = (current.rainfall24h ?? 0) + observation.value;
    }

    if (observation.metric === "flow" && typeof observation.value === "number") {
      current.flowIndex = observation.value;
    }
  }

  const history = [...byDay.values()].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  for (let index = 0; index < history.length; index += 1) {
    const sevenDay = history.slice(Math.max(0, index - 6), index + 1);
    const thirtyDay = history.slice(Math.max(0, index - 29), index + 1);
    const ninetyDay = history.slice(Math.max(0, index - 89), index + 1);

    history[index].rolling7d = sum(sevenDay.map((point) => point.rainfall24h));
    history[index].rolling30d = average(thirtyDay.map((point) => point.flowIndex));
    history[index].rolling90d = average(ninetyDay.map((point) => point.flowIndex));
  }

  const rainfallAvg = average(
    rainfallSeries
      .slice(-28)
      .map((point) => (typeof point.value === "number" ? point.value : null))
  );

  const flowAvg = average(
    flowSeries
      .slice(-28)
      .map((point) => (typeof point.value === "number" ? point.value : null))
  );

  return history.map((point) => ({
    ...point,
    rainfall24h:
      point.rainfall24h === null ? null : Number((point.rainfall24h / 4).toFixed(1)),
    flowIndex:
      point.flowIndex === null || !flowAvg
        ? point.flowIndex
        : Number(((point.flowIndex / flowAvg) * 100).toFixed(1)),
    rolling7d:
      point.rolling7d === null ? null : Number((point.rolling7d / 4).toFixed(1)),
    rolling30d:
      point.rolling30d === null || !flowAvg
        ? point.rolling30d
        : Number(((point.rolling30d / flowAvg) * 100).toFixed(1)),
    rolling90d:
      point.rolling90d === null || !flowAvg
        ? point.rolling90d
        : Number(((point.rolling90d / flowAvg) * 100).toFixed(1))
  }));
}

export function analyzeRiverStatus(observations: NormalizedObservation[]): RiverStatus {
  const deduped = dedupeObservations(observations);

  if (!deduped.length) {
    return {
      availability: "unavailable",
      timestamp: new Date().toISOString(),
      status: "low",
      trend: "stable",
      summary: "No hay datos confiables disponibles en este momento.",
      rainfallLast24h: null,
      rainfallLast7d: null,
      flow: null,
      soilSaturation: null,
      confidence: "low",
      sourceCount: 0,
      basinSignal: "local-only",
      outlook: "Las fuentes oficiales no entregaron observaciones utilizables para estimar el estado actual de la cuenca.",
      dataFreshnessHours: 0,
      confidenceReasons: [
        "No se pudieron obtener observaciones directas o parseadas con suficiente confiabilidad."
      ],
      waterLevelPercent: null,
      waterLevelSource: "Sin lectura oficial disponible en este momento."
    };
  }

  const history = buildHistory(deduped);
  const latestFlow = latestMetric(deduped, "flow");
  const latestReservoir = latestMetric(deduped, "reservoir");
  const latestTimestamp = sortObservations(deduped).at(-1)?.timestamp ?? new Date().toISOString();
  const rainfallLast24h = history.at(-1)?.rainfall24h ?? null;
  const rainfallLast7d = history.at(-1)?.rolling7d ?? null;
  const flow = typeof latestFlow?.value === "number" ? latestFlow.value : null;
  const reservoirPercent =
    typeof latestReservoir?.value === "number" ? latestReservoir.value : null;

  const flowIndex = history.at(-1)?.flowIndex ?? null;
  const flowIndexWeekAgo = history.at(-8)?.flowIndex ?? history.at(0)?.flowIndex ?? null;
  const trendDelta =
    typeof flowIndex === "number" && typeof flowIndexWeekAgo === "number"
      ? flowIndex - flowIndexWeekAgo
      : rainfallLast24h !== null && rainfallLast24h > 8
        ? 6
        : -4;

  const trend =
    trendDelta > 5 ? "improving" : trendDelta < -5 ? "worsening" : "stable";

  const sourceConfidence = average(deduped.map((observation) => toConfidenceScore(observation.confidence)));
  const newestAgeHours = Math.max(
    0,
    Math.round((Date.now() - new Date(latestTimestamp).getTime()) / (1000 * 60 * 60))
  );

  const sourceCount = new Set(deduped.map((observation) => observation.source)).size;
  const averageRainfallCoverage = average(
    deduped
      .filter((observation) => observation.metric === "rainfall")
      .slice(-8)
      .map((observation) => (typeof observation.value === "number" ? observation.value : null))
  );

  let status: RiverStatus["status"] = "normal";
  if ((reservoirPercent ?? 100) < 32 || (flowIndex ?? 100) < 72) status = "critical";
  else if ((reservoirPercent ?? 100) < 40 || (flowIndex ?? 100) < 88) status = "low";
  else if (trend === "improving" && (reservoirPercent ?? 0) < 48) status = "recovering";

  const basinSignal: RiverStatus["basinSignal"] =
    (rainfallLast24h ?? 0) > 12 && (averageRainfallCoverage ?? 0) > 10
      ? "basin-wide"
      : (rainfallLast24h ?? 0) > 8
        ? "mixed"
        : "local-only";

  const soilSaturation = Math.max(
    12,
    Math.min(96, Math.round(((rainfallLast7d ?? 0) / 90) * 100 + (flowIndex ?? 80) * 0.18))
  );
  const waterLevelPercent =
    reservoirPercent !== null
      ? Math.max(8, Math.min(96, Math.round(reservoirPercent)))
      : flowIndex !== null
        ? Math.max(8, Math.min(96, Math.round(flowIndex)))
        : null;
  const waterLevelSource =
    reservoirPercent !== null
      ? "Derivado del almacenamiento observado en Paso Severino."
      : flowIndex !== null
        ? "Estimado a partir del caudal normalizado de la cuenca."
        : "Estimado a partir de lluvia reciente y señales de recuperación.";

  const confidenceReasons = [
    flow !== null
      ? "Hay datos directos de caudal del río."
      : "El caudal del río está siendo inferido a partir de lluvia y reportes.",
    newestAgeHours <= 18
      ? "Al menos una fuente fue actualizada recientemente."
      : "Las fuentes principales están desactualizadas.",
    basinSignal === "basin-wide"
      ? "La lluvia reciente parece distribuida en buena parte de la cuenca."
      : "La cobertura reciente de lluvia es desigual."
  ];

  const confidence = fromConfidenceScore(
    (sourceConfidence ?? 1) +
      (newestAgeHours <= 18 ? 0.5 : -0.35) +
      (flow !== null ? 0.35 : -0.25)
  );

  const summaryMap: Record<RiverStatus["status"], string> = {
    critical:
      trend === "improving"
        ? "La lluvia reciente mejoró las condiciones de corto plazo, pero el caudal sigue por debajo de lo normal."
        : "La cuenca sigue bajo estrés y las señales disponibles todavía no muestran una recuperación sostenida.",
    low:
      trend === "improving"
        ? "La lluvia está ayudando, pero la cuenca todavía se está recuperando de un período de aguas bajas."
        : "Las condiciones siguen por debajo de lo normal y las señales de recuperación todavía son débiles.",
    recovering:
      "El sistema del río se está recuperando después de precipitaciones sostenidas en la cuenca.",
    normal:
      "La lluvia reciente y el patrón de caudales son consistentes con condiciones hídricas estables."
  };

  const outlook =
    basinSignal === "basin-wide"
      ? "La lluvia es lo bastante extendida como para sostener mejoras de aporte en los próximos días."
      : basinSignal === "mixed"
        ? "Es probable que haya algo de mejora en los aportes, aunque la recuperación puede ser desigual entre tributarios."
        : "La lluvia actual parece demasiado localizada como para mejorar por sí sola a toda la cuenca.";

  return {
    availability: "available",
    timestamp: latestTimestamp,
    status,
    trend,
    summary: summaryMap[status],
    rainfallLast24h,
    rainfallLast7d,
    flow,
    soilSaturation,
    confidence,
    sourceCount,
    basinSignal,
    outlook,
    dataFreshnessHours: newestAgeHours,
    confidenceReasons,
    waterLevelPercent,
    waterLevelSource
  };
}
