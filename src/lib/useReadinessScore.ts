'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ReadinessData {
  score: number;
  forecastMmDay: number;
  historicalAvgMmDay: number;
  ratio: number;
  location: string;
  forecastHours: number;
  source: 'openweathermap' | 'mock' | 'fallback';
  timestamp: string;
}

export function useReadinessScore(scope: 'city' | 'ward05' = 'city') {
  const [data, setData] = useState<ReadinessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchScore = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/weather/readiness?scope=${scope}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: ReadinessData = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch readiness score');
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    fetchScore();
    // Refresh every 30 minutes
    const interval = setInterval(fetchScore, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchScore]);

  return { data, loading, error, refetch: fetchScore };
}
