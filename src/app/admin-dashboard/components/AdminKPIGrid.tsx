'use client';

import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Gauge, Droplets, MapPin, Activity, Minus, CloudRain, ShieldCheck, Grid3x3 } from 'lucide-react';
import { WARDS } from '@/lib/mockData';
import { useReadinessScore } from '@/lib/useReadinessScore';

function getRiskColor(level: number) {
  if (level <= 1) return { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' };
  if (level === 2) return { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
  if (level === 3) return { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
  return { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' };
}

// Aggregate all 50m x 50m grid data into a Pre-Monsoon Readiness Score
function computePreMonsoonReadiness() {
  const totalWards = WARDS.length;
  // Pump health: weight 30%
  const pumpScore = WARDS.reduce((s, w) => {
    const ps = w.pumpStatus === 'operational' ? 100 : w.pumpStatus === 'degraded' ? 55 : 10;
    return s + ps;
  }, 0) / totalWards;

  // Drain clearance: weight 30% (inverse of blockage rate)
  const drainScore = WARDS.reduce((s, w) => s + (100 - w.drainBlockageRate), 0) / totalWards;

  // Officer coverage: weight 20%
  const officerScore = WARDS.reduce((s, w) => {
    const os = w.assignedOfficer ? (w.officerStatus === 'responding' ? 100 : 80) : 20;
    return s + os;
  }, 0) / totalWards;

  // Alert load: weight 20% (inverse of alert density)
  const maxAlerts = Math.max(...WARDS.map((w) => w.activeAlerts), 1);
  const alertScore = WARDS.reduce((s, w) => s + (1 - w.activeAlerts / (maxAlerts * 1.5)) * 100, 0) / totalWards;

  const composite = pumpScore * 0.3 + drainScore * 0.3 + officerScore * 0.2 + alertScore * 0.2;
  return {
    score: Math.round(Math.max(0, Math.min(100, composite))),
    pumpScore: Math.round(pumpScore),
    drainScore: Math.round(drainScore),
    officerScore: Math.round(officerScore),
    alertScore: Math.round(alertScore),
    gridCells: WARDS.reduce((s, w) => s + w.hotspotCount, 0),
  };
}

export default function AdminKPIGrid() {
  const totalAlerts = WARDS.reduce((s, w) => s + w.activeAlerts, 0);
  const criticalWards = WARDS.filter((w) => w.riskLevel >= 3).length;
  const avgRainfall = (WARDS.reduce((s, w) => s + w.rainfallMmHr, 0) / WARDS.length).toFixed(1);
  const avgPumpUptime = (WARDS.reduce((s, w) => s + w.pumpUptime, 0) / WARDS.length).toFixed(1);
  const totalHotspots = WARDS.reduce((s, w) => s + w.hotspotCount, 0);
  const offlineWards = WARDS.filter((w) => w.pumpStatus === 'offline').length;
  const unassignedWards = WARDS.filter((w) => !w.assignedOfficer).length;

  const { data: readiness, loading: readinessLoading, refetch } = useReadinessScore('city');
  const preMonsoon = computePreMonsoonReadiness();

  const avgReadiness = readiness?.score ?? WARDS.reduce((s, w) => s + w.readinessScore, 0) / WARDS.length;
  const readinessColor = avgReadiness >= 75 ? 'text-green-400' : avgReadiness >= 50 ? 'text-amber-400' : 'text-red-400';
  const readinessBg = avgReadiness >= 75 ? 'bg-green-500/8 border-green-500/15' : avgReadiness >= 50 ? 'bg-amber-500/8 border-amber-500/15' : 'bg-red-500/8 border-red-500/15';

  const preMonsoonColor = preMonsoon.score >= 75 ? 'text-green-400' : preMonsoon.score >= 50 ? 'text-amber-400' : 'text-red-400';
  const preMonsoonBg = preMonsoon.score >= 75 ? 'bg-green-500/8 border-green-500/15' : preMonsoon.score >= 50 ? 'bg-amber-500/8 border-amber-500/15' : 'bg-red-500/8 border-red-500/15';

  const ratioLabel = readiness
    ? readiness.ratio > 1
      ? `${((readiness.ratio - 1) * 100).toFixed(0)}% above 5yr avg`
      : `${((1 - readiness.ratio) * 100).toFixed(0)}% below 5yr avg`
    : null;

  return (
    <div className="space-y-4">
      {/* Row 1: Hero KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
        {/* Hero: City Readiness Score — spans 2 cols */}
        <div className={`col-span-2 rounded-2xl border p-5 ${readinessBg} relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-sky-500/5 blur-2xl pointer-events-none" />
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-1">City Readiness Score</p>
              <p className="text-xs text-[hsl(215,20%,55%)]">
                {readiness ? `OWM forecast vs 5yr avg · ${readiness.location}` : 'Composite — pumps, drains, officers, alerts'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {readiness && (
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                  readiness.source === 'openweathermap' ? 'text-sky-400 bg-sky-500/10 border-sky-500/20' : 'text-[hsl(215,15%,40%)] bg-[hsl(222,30%,14%)] border-[hsl(222,25%,20%)]'
                }`}>
                  {readiness.source === 'openweathermap' ? 'Live OWM' : 'Est.'}
                </span>
              )}
              <button
                onClick={refetch}
                className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/20 hover:bg-sky-500/25 transition-colors"
                title="Refresh readiness score"
              >
                <Gauge className={`w-4 h-4 text-sky-400 ${readinessLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
          <div className="flex items-end gap-4">
            <div>
              {readinessLoading && !readiness ? (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
                  <span className="text-sm text-[hsl(215,20%,55%)]">Fetching forecast…</span>
                </div>
              ) : (
                <>
                  <span className={`text-5xl font-bold font-mono tabular-nums ${readinessColor}`}>{Math.round(avgReadiness)}</span>
                  <span className={`text-2xl font-bold ${readinessColor} ml-1`}>/100</span>
                </>
              )}
            </div>
            <div className="flex flex-col gap-1 mb-1">
              {readiness ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-xs text-sky-400 font-medium">
                      {readiness.forecastMmDay}mm forecast · {readiness.historicalAvgMmDay}mm avg
                    </span>
                  </div>
                  {ratioLabel && (
                    <div className="flex items-center gap-1.5">
                      {readiness.ratio > 1
                        ? <TrendingUp className="w-3 h-3 text-red-400" />
                        : <TrendingDown className="w-3 h-3 text-green-400" />
                      }
                      <span className={`text-xs font-medium ${readiness.ratio > 1 ? 'text-red-400' : 'text-green-400'}`}>
                        {ratioLabel}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5">
                    <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-xs text-red-400 font-medium">−8 from yesterday</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                    <span className="text-xs text-amber-400">{offlineWards} pump stations offline</span>
                  </div>
                </>
              )}
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-4 h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-500 to-green-500 transition-all duration-500"
              style={{ width: `${Math.round(avgReadiness)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-[hsl(215,15%,35%)]">0 — Critical</span>
            <span className="text-xs text-[hsl(215,15%,35%)]">100 — Optimal</span>
          </div>
        </div>

        {/* Pre-Monsoon Readiness Score — spans 2 cols */}
        <div className={`col-span-2 rounded-2xl border p-5 ${preMonsoonBg} relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-green-500/5 blur-2xl pointer-events-none" />
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-1">Pre-Monsoon Readiness</p>
              <p className="text-xs text-[hsl(215,20%,55%)]">
                Aggregated from {preMonsoon.gridCells.toLocaleString('en-IN')} grid cells · {WARDS.length} wards
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
                <Grid3x3 className="w-3 h-3" />
                50m × 50m grid
              </span>
              <div className="p-2 rounded-xl bg-green-500/15 border border-green-500/20">
                <ShieldCheck className="w-4 h-4 text-green-400" />
              </div>
            </div>
          </div>

          <div className="flex items-end gap-4 mb-3">
            <div>
              <span className={`text-5xl font-bold font-mono tabular-nums ${preMonsoonColor}`}>{preMonsoon.score}</span>
              <span className={`text-2xl font-bold ${preMonsoonColor} ml-1`}>/100</span>
            </div>
            <div className="flex flex-col gap-1 mb-1">
              <div className="flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-[hsl(215,20%,55%)]" />
                <span className="text-xs text-[hsl(215,20%,55%)]">
                  Pumps {preMonsoon.pumpScore}% · Drains {preMonsoon.drainScore}%
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[hsl(215,20%,55%)]" />
                <span className="text-xs text-[hsl(215,20%,55%)]">
                  Officers {preMonsoon.officerScore}% · Alerts {preMonsoon.alertScore}%
                </span>
              </div>
            </div>
          </div>

          {/* Sub-score bars */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Pump Health', value: preMonsoon.pumpScore, color: 'bg-sky-500' },
              { label: 'Drain Clearance', value: preMonsoon.drainScore, color: 'bg-green-500' },
              { label: 'Officer Coverage', value: preMonsoon.officerScore, color: 'bg-purple-500' },
              { label: 'Alert Load', value: preMonsoon.alertScore, color: 'bg-amber-500' },
            ].map((sub) => (
              <div key={sub.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-[hsl(215,15%,40%)]">{sub.label}</span>
                  <span className="text-xs font-mono text-white">{sub.value}%</span>
                </div>
                <div className="h-1 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
                  <div className={`h-full rounded-full ${sub.color} transition-all duration-500`} style={{ width: `${sub.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Alerts */}
        <div className="rounded-2xl border border-red-500/20 bg-red-500/8 p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Active Alerts</p>
            <div className="p-1.5 rounded-lg bg-red-500/15 border border-red-500/20">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            </div>
          </div>
          <div className="text-4xl font-bold font-mono tabular-nums text-red-400 mb-1">{totalAlerts}</div>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-red-400" />
            <span className="text-xs text-red-400">+12 in last hour</span>
          </div>
          <div className="mt-3 text-xs text-[hsl(215,15%,40%)]">
            {unassignedWards > 0 && (
              <span className="text-amber-400 font-medium">{unassignedWards} ward{unassignedWards > 1 ? 's' : ''} unassigned</span>
            )}
          </div>
        </div>

        {/* Critical Wards */}
        <div className="rounded-2xl border border-orange-500/20 bg-orange-500/8 p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Critical Wards</p>
            <div className="p-1.5 rounded-lg bg-orange-500/15 border border-orange-500/20">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
            </div>
          </div>
          <div className="text-4xl font-bold font-mono tabular-nums text-orange-400 mb-1">{criticalWards}</div>
          <div className="text-xs text-[hsl(215,15%,40%)]">
            <span className="text-orange-400 font-medium">L3–L4 risk</span>
            <span className="mx-1">·</span>
            {WARDS.filter((w) => w.riskLevel === 4).length} at Level 4
          </div>
          <div className="mt-3 flex gap-1">
            {WARDS.filter((w) => w.riskLevel >= 3).slice(0, 5).map((w) => (
              <span key={`crit-badge-${w.id}`} className={`px-1.5 py-0.5 rounded text-xs font-mono ${getRiskColor(w.riskLevel).text} bg-[hsl(222,30%,15%)]`}>
                {w.name.replace('Ward ', 'W')}
              </span>
            ))}
          </div>
        </div>

        {/* Rainfall Intensity */}
        <div className="rounded-2xl border border-sky-500/20 bg-sky-500/8 p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Avg Rainfall</p>
            <div className="p-1.5 rounded-lg bg-sky-500/15 border border-sky-500/20">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
            </div>
          </div>
          <div className="flex items-end gap-1 mb-1">
            <span className="text-4xl font-bold font-mono tabular-nums text-sky-400">{avgRainfall}</span>
            <span className="text-base text-sky-400/70 mb-1">mm/hr</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-sky-400" />
            <span className="text-xs text-sky-400">Rising — peak expected 19:00</span>
          </div>
          <div className="mt-2 text-xs text-[hsl(215,15%,40%)]">Max: 61.8mm/hr (Ward 11)</div>
        </div>

        {/* Pump Uptime */}
        <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Pump Uptime</p>
            <div className="p-1.5 rounded-lg bg-[hsl(222,30%,16%)] border border-[hsl(222,25%,22%)]">
              <Activity className="w-3.5 h-3.5 text-[hsl(215,20%,65%)]" />
            </div>
          </div>
          <div className="flex items-end gap-1 mb-1">
            <span className="text-4xl font-bold font-mono tabular-nums text-white">{avgPumpUptime}</span>
            <span className="text-base text-[hsl(215,20%,55%)] mb-1">%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingDown className="w-3 h-3 text-red-400" />
            <span className="text-xs text-red-400">{offlineWards} stations offline</span>
          </div>
          <div className="mt-2 text-xs text-[hsl(215,15%,40%)]">
            {WARDS.filter((w) => w.pumpStatus === 'degraded').length} degraded
          </div>
        </div>

        {/* Active Hotspots */}
        <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Active Hotspots</p>
            <div className="p-1.5 rounded-lg bg-[hsl(222,30%,16%)] border border-[hsl(222,25%,22%)]">
              <Minus className="w-3.5 h-3.5 text-[hsl(215,20%,65%)]" />
            </div>
          </div>
          <div className="text-4xl font-bold font-mono tabular-nums text-white mb-1">
            {totalHotspots.toLocaleString('en-IN')}
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span className="text-xs text-amber-400">+143 since 06:00</span>
          </div>
          <div className="mt-2 text-xs text-[hsl(215,15%,40%)]">Across {WARDS.length} wards</div>
        </div>
      </div>
    </div>
  );
}