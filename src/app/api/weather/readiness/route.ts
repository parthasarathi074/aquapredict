import { NextResponse } from 'next/server';

// Mumbai coordinates
const LOCATIONS = {
  city: { lat: 19.076, lon: 72.877, name: 'Mumbai' },
  ward05: { lat: 19.055, lon: 72.859, name: 'Ward 05' },
};

// Historical 5-year average monthly rainfall for Mumbai (mm/day) — IMD approximation
const HISTORICAL_MONTHLY_AVG_MM_DAY: Record<number, number> = {
  1: 0.2, 2: 0.1, 3: 0.2, 4: 0.3, 5: 1.8,
  6: 22.5, 7: 28.4, 8: 24.1, 9: 18.7,
  10: 4.2, 11: 1.1, 12: 0.3,
};

function calculateReadinessScore(
  forecastMmDay: number,
  historicalAvgMmDay: number,
  currentMonth: number
): number {
  const isMonsoon = currentMonth >= 6 && currentMonth <= 9;
  const ratio = historicalAvgMmDay > 0 ? forecastMmDay / historicalAvgMmDay : 1;

  let score: number;
  if (ratio <= 0.5) {
    score = 90 + Math.min(10, (0.5 - ratio) * 20);
  } else if (ratio <= 1.0) {
    score = 70 + (1.0 - ratio) * 40;
  } else if (ratio <= 1.5) {
    score = 50 + (1.5 - ratio) * 40;
  } else if (ratio <= 2.0) {
    score = 30 + (2.0 - ratio) * 40;
  } else if (ratio <= 3.0) {
    score = 10 + (3.0 - ratio) * 20;
  } else {
    score = Math.max(0, 10 - (ratio - 3.0) * 5);
  }

  if (isMonsoon && forecastMmDay > historicalAvgMmDay) {
    score = score * 0.85;
  }

  return Math.round(Math.max(0, Math.min(100, score)));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope') ?? 'city';

  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHERMAP_API_KEY;
  const currentMonth = new Date().getMonth() + 1;
  const historicalAvg = HISTORICAL_MONTHLY_AVG_MM_DAY[currentMonth] ?? 5;

  if (!apiKey || apiKey === 'your-openweathermap-api-key-here') {
    const mockForecastMm = historicalAvg * 1.4;
    let score = calculateReadinessScore(mockForecastMm, historicalAvg, currentMonth);
    return NextResponse.json({
      score,
      forecastMmDay: parseFloat(mockForecastMm.toFixed(1)),
      historicalAvgMmDay: historicalAvg,
      ratio: parseFloat((mockForecastMm / historicalAvg).toFixed(2)),
      location: scope === 'ward05' ? LOCATIONS.ward05.name : LOCATIONS.city.name,
      forecastHours: 24,
      source: 'mock',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const loc = scope === 'ward05' ? LOCATIONS.ward05 : LOCATIONS.city;
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${loc.lat}&lon=${loc.lon}&appid=${apiKey}&units=metric&cnt=8`;
    const res = await fetch(url, { next: { revalidate: 1800 } });

    if (!res.ok) throw new Error(`OWM API ${res.status}`);

    const data = await res.json();
    const forecastMmDay: number = (data?.list ?? []).reduce(
      (sum: number, item: { rain?: { '3h'?: number } }) => sum + (item?.rain?.['3h'] ?? 0),
      0
    );

    let score = calculateReadinessScore(forecastMmDay, historicalAvg, currentMonth);

    return NextResponse.json({
      score,
      forecastMmDay: parseFloat(forecastMmDay.toFixed(1)),
      historicalAvgMmDay: historicalAvg,
      ratio: parseFloat((historicalAvg > 0 ? forecastMmDay / historicalAvg : 1).toFixed(2)),
      location: loc.name,
      forecastHours: 24,
      source: 'openweathermap',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[readiness] fetch error:', err);
    const mockForecastMm = historicalAvg * 1.4;
    let score = calculateReadinessScore(mockForecastMm, historicalAvg, currentMonth);
    return NextResponse.json({
      score,
      forecastMmDay: parseFloat(mockForecastMm.toFixed(1)),
      historicalAvgMmDay: historicalAvg,
      ratio: parseFloat((mockForecastMm / historicalAvg).toFixed(2)),
      location: scope === 'ward05' ? LOCATIONS.ward05.name : LOCATIONS.city.name,
      forecastHours: 24,
      source: 'fallback',
      timestamp: new Date().toISOString(),
    });
  }
}
