type SamplePoint = {
  timestamp: string;
  rainfallMm: number;
  flowM3s: number;
  reservoirPercent: number;
  bulletin: string;
};

const now = new Date("2025-03-29T12:00:00Z");

function daysAgo(days: number) {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString();
}

export const basinSeries: SamplePoint[] = [
  { timestamp: daysAgo(13), rainfallMm: 4, flowM3s: 56, reservoirPercent: 31, bulletin: "Entradas limitadas." },
  { timestamp: daysAgo(12), rainfallMm: 0, flowM3s: 54, reservoirPercent: 31, bulletin: "Caudal por debajo de referencia." },
  { timestamp: daysAgo(11), rainfallMm: 3, flowM3s: 52, reservoirPercent: 30, bulletin: "Sin recuperación visible." },
  { timestamp: daysAgo(10), rainfallMm: 6, flowM3s: 50, reservoirPercent: 30, bulletin: "Aporte local." },
  { timestamp: daysAgo(9), rainfallMm: 8, flowM3s: 49, reservoirPercent: 29, bulletin: "Lluvia concentrada al sur." },
  { timestamp: daysAgo(8), rainfallMm: 10, flowM3s: 48, reservoirPercent: 29, bulletin: "Recarga menor." },
  { timestamp: daysAgo(7), rainfallMm: 14, flowM3s: 50, reservoirPercent: 30, bulletin: "Mejora leve." },
  { timestamp: daysAgo(6), rainfallMm: 26, flowM3s: 54, reservoirPercent: 31, bulletin: "Precipitación extendida." },
  { timestamp: daysAgo(5), rainfallMm: 32, flowM3s: 59, reservoirPercent: 33, bulletin: "Recuperación inicial en afluentes." },
  { timestamp: daysAgo(4), rainfallMm: 18, flowM3s: 63, reservoirPercent: 35, bulletin: "Mayor escurrimiento." },
  { timestamp: daysAgo(3), rainfallMm: 11, flowM3s: 67, reservoirPercent: 36, bulletin: "Se sostiene la mejora." },
  { timestamp: daysAgo(2), rainfallMm: 5, flowM3s: 69, reservoirPercent: 37, bulletin: "Recuperación moderada." },
  { timestamp: daysAgo(1), rainfallMm: 9, flowM3s: 71, reservoirPercent: 38, bulletin: "Aportes todavía presentes." },
  { timestamp: daysAgo(0), rainfallMm: 12, flowM3s: 73, reservoirPercent: 39, bulletin: "Sistema en recuperación." }
];

export const basinLocations = [
  { name: "Paso Severino", rainfall24h: 14, rainfall7d: 76, spread: "basin-wide" as const },
  { name: "Florida", rainfall24h: 9, rainfall7d: 63, spread: "mixed" as const },
  { name: "Santa Lucía Chico", rainfall24h: 17, rainfall7d: 88, spread: "basin-wide" as const },
  { name: "Montevideo intake", rainfall24h: 11, rainfall7d: 47, spread: "local-only" as const }
];
