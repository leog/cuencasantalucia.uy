"use client";

import { useEffect, useRef, useState } from "react";
import { Animals } from "@/components/river/animals";
import { WaterScene } from "@/components/river/water-scene";
import type { HistorySeriesPoint, RiverStatus, SourceHealth } from "@/lib/types";

type HydrologyRiverMonitorProps = {
  status: RiverStatus;
  historyPoint: HistorySeriesPoint | undefined;
  sources: SourceHealth[];
};

function levelToFlow(level: number) {
  if (level <= 0) return 0;
  return Number((Math.pow(level / 100, 1.6) * 450 + level * 0.4).toFixed(1));
}

function getVisualStatus(level: number) {
  if (level < 18) {
    return {
      label: "Crítico",
      accent: "#fb7185"
    };
  }
  if (level < 36) {
    return {
      label: "Bajo",
      accent: "#fbbf24"
    };
  }
  if (level < 62) {
    return {
      label: "Recuperando",
      accent: "#6ee7b7"
    };
  }
  return {
    label: "Normal",
    accent: "#7dd3fc"
  };
}

function getUnavailableVisualStatus() {
  return {
    label: "Sin datos confiables",
    accent: "#cbd5e1"
  };
}

function formatValue(value: number | null | undefined, suffix: string) {
  if (value === null || value === undefined) return "—";
  return `${value}${suffix}`;
}

function formatTrend(trend: RiverStatus["trend"]) {
  if (trend === "improving") return "Mejorando";
  if (trend === "worsening") return "Empeorando";
  return "Estable";
}

function formatConfidence(confidence: RiverStatus["confidence"]) {
  if (confidence === "high") return "Alta";
  if (confidence === "medium") return "Media";
  return "Baja";
}

function formatBasinSignal(signal: RiverStatus["basinSignal"]) {
  if (signal === "basin-wide") return "Extendida";
  if (signal === "mixed") return "Mixta";
  return "Local";
}

export function HydrologyRiverMonitor({
  status,
  historyPoint,
  sources
}: HydrologyRiverMonitorProps) {
  const realLevel = status.waterLevelPercent ?? 42;
  const [manualLevel, setManualLevel] = useState<number | null>(null);
  const displayedLevel = manualLevel ?? realLevel;
  const previousFlow = useRef(levelToFlow(displayedLevel));
  const [animatedFlow, setAnimatedFlow] = useState(levelToFlow(displayedLevel));
  const visualStatus =
    status.availability === "unavailable"
      ? getUnavailableVisualStatus()
      : getVisualStatus(displayedLevel);
  const isManual = manualLevel !== null;
  const freshestSource = [...sources]
    .sort(
      (a, b) =>
        (a.freshnessHours ?? Number.POSITIVE_INFINITY) -
        (b.freshnessHours ?? Number.POSITIVE_INFINITY)
    )
    .at(0);

  useEffect(() => {
    if (manualLevel === null) {
      previousFlow.current = status.flow ?? levelToFlow(realLevel);
      setAnimatedFlow(status.flow ?? levelToFlow(realLevel));
    }
  }, [manualLevel, realLevel, status.flow]);

  useEffect(() => {
    const target = isManual
      ? levelToFlow(displayedLevel)
      : (status.flow ?? levelToFlow(displayedLevel));
    const difference = target - previousFlow.current;
    const totalSteps = 36;
    let step = 0;

    const interval = window.setInterval(() => {
      step += 1;
      previousFlow.current += difference / totalSteps;
      setAnimatedFlow(Number(previousFlow.current.toFixed(1)));
      if (step >= totalSteps) {
        previousFlow.current = target;
        setAnimatedFlow(target);
        window.clearInterval(interval);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [displayedLevel, isManual, status.flow]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950">
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background:
            displayedLevel < 25
              ? "linear-gradient(to bottom, #170c06, #4a220b)"
              : displayedLevel < 50
                ? "linear-gradient(to bottom, #07131f, #16354f)"
                : "linear-gradient(to bottom, #06121f, #0f2943)"
        }}
      />

      <WaterScene level={displayedLevel} />
      <Animals level={displayedLevel} />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(184,238,255,0.14),_transparent_26%),radial-gradient(circle_at_80%_18%,_rgba(135,230,255,0.08),_transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.06),transparent_36%,rgba(0,0,0,0.42)_100%)]" />

      <div className="absolute left-4 top-4 z-10 max-w-[22rem] space-y-3 sm:left-6 sm:top-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-white/50">
            Estado hidrológico del Santa Lucía
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Cuenca en observación continua
          </h1>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold backdrop-blur-sm"
          style={{
            color: visualStatus.accent,
            background: `${visualStatus.accent}1F`,
            borderColor: `${visualStatus.accent}45`
          }}
        >
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: visualStatus.accent }} />
          {visualStatus.label}
        </div>

        <p className="max-w-xs text-sm leading-6 text-slate-200/80">{status.summary}</p>
      </div>

      <div className="absolute right-4 top-4 z-10 w-[15rem] rounded-[24px] border border-white/10 bg-slate-950/24 p-4 backdrop-blur-md sm:right-6 sm:top-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/42">Caudal</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tracking-tight text-white">
                {animatedFlow.toFixed(1)}
              </span>
              <span className="text-xs uppercase tracking-[0.18em] text-white/50">m3/s</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/42">Confianza</p>
            <p className="mt-2 text-sm font-medium text-white">
              {status.availability === "unavailable" ? "Sin lectura" : formatConfidence(status.confidence)}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/8 pt-4 text-sm text-slate-200">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">Lluvia 24h</p>
            <p className="mt-1">{formatValue(status.rainfallLast24h, " mm")}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">Tendencia</p>
            <p className="mt-1">
              {status.availability === "unavailable" ? "No disponible" : formatTrend(status.trend)}
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-10 w-[17rem] rounded-[24px] border border-white/10 bg-slate-950/24 p-4 backdrop-blur-md sm:bottom-6 sm:left-6">
        <p className="text-[10px] uppercase tracking-[0.24em] text-white/42">Señales clave</p>
        <div className="mt-4 space-y-3 text-sm text-slate-200">
          <div className="flex items-center justify-between gap-3">
            <span className="text-white/56">Lluvia 7 días</span>
            <span>{formatValue(status.rainfallLast7d, " mm")}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-white/56">Cobertura</span>
            <span>
              {status.availability === "unavailable" ? "No disponible" : formatBasinSignal(status.basinSignal)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-white/56">Nivel visual</span>
            <span>{displayedLevel}%</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-white/56">Ventana 7d</span>
            <span>{formatValue(historyPoint?.rolling7d, " mm")}</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-10 w-[17rem] rounded-[24px] border border-white/10 bg-slate-950/24 p-4 backdrop-blur-md sm:bottom-6 sm:right-6">
        <p className="text-[10px] uppercase tracking-[0.24em] text-white/42">Fuente principal</p>
        <p className="mt-3 text-sm font-medium text-white">{freshestSource?.adapter ?? "Sin datos"}</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{status.waterLevelSource}</p>
        <div className="mt-4 flex items-center justify-between text-sm text-slate-200">
          <span className="text-white/56">Actualización</span>
            <span>{status.availability === "unavailable" ? "—" : `${status.dataFreshnessHours}h`}</span>
        </div>
        {isManual ? (
          <button
            type="button"
            onClick={() => setManualLevel(null)}
            className="mt-4 w-full rounded-full border border-white/16 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/14"
          >
            Volver a valores reales
          </button>
        ) : null}
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 w-[min(92vw,34rem)] -translate-x-1/2 rounded-[28px] border border-white/10 bg-slate-950/30 p-4 backdrop-blur-xl sm:bottom-6 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/42">
              Nivel de agua mostrado
            </p>
            <p className="mt-2 text-2xl font-semibold text-white">{displayedLevel}%</p>
          </div>
          <div className="text-right text-sm text-slate-300">
            <p>{status.availability === "unavailable" ? "Sin base confiable" : `Base real: ${realLevel}%`}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/45">
              {isManual ? "Simulación manual activa" : "Usando datos reales"}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-8 text-right text-xs font-mono text-white/38">0</span>
            <div className="relative h-2 flex-1 rounded-full bg-white/10">
              <div
                className="absolute left-0 top-0 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${displayedLevel}%`,
                  background: `linear-gradient(90deg, ${visualStatus.accent}66, ${visualStatus.accent})`,
                  boxShadow: `0 0 24px ${visualStatus.accent}55`
                }}
              />
            </div>
            <span className="w-8 text-xs font-mono text-white/38">100</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={displayedLevel}
            onChange={(event) => setManualLevel(Number(event.target.value))}
            aria-label="Ajuste manual del nivel de agua visual"
            className="water-level-slider w-full"
          />
        </div>

        {isManual ? (
          <div className="mt-4 rounded-[20px] border border-amber-300/18 bg-amber-300/10 p-3">
            <p className="text-sm leading-6 text-amber-100/90">
              El nivel fue ajustado manualmente. Esta vista ya no representa el valor real observado.
            </p>
          </div>
        ) : null}
      </div>

      <style jsx>{`
        .water-level-slider {
          -webkit-appearance: none;
          appearance: none;
          height: 6px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.1);
          outline: none;
        }
        .water-level-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          background: white;
          box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.16), 0 4px 18px rgba(0, 0, 0, 0.3);
          cursor: pointer;
        }
        .water-level-slider::-moz-range-thumb {
          width: 22px;
          height: 22px;
          border: 0;
          border-radius: 9999px;
          background: white;
          box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.16), 0 4px 18px rgba(0, 0, 0, 0.3);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
