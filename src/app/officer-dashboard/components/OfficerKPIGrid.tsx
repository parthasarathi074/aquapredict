'use client';

import React from 'react';
import { Gauge, CheckSquare, Bell, CloudRain, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { useRealtimeAlerts, useRealtimeActions } from '@/lib/useRealtimeSensors';
import { useReadinessScore } from '@/lib/useReadinessScore';

export default function OfficerKPIGrid() {
  const { alerts } = useRealtimeAlerts('ward-05');
  const { actions } = useRealtimeActions('ward-05');
  const { data: readiness, loading: readinessLoading } = useReadinessScore('ward05');

  const openTasks = actions?.filter((t) => t?.action_status !== 'resolved')?.length ?? 0;
  const criticalTasks = actions?.filter((t) => t?.priority === 'critical')?.length ?? 0;
  const inProgressTasks = actions?.filter((t) => t?.action_status === 'in-progress')?.length ?? 0;
  const unacknowledgedAlerts = alerts?.filter((a) => !a?.acknowledged)?.length ?? 0;
  const acknowledgedAlerts = alerts?.filter((a) => a?.acknowledged)?.length ?? 0;

  const readinessScore = readiness?.score ?? 38;
  const scoreColor = readinessScore >= 75 ? 'text-green-400' : readinessScore >= 50 ? 'text-amber-400' : 'text-red-400';
  const scoreBg = readinessScore >= 75 ? 'border-green-500/20 bg-green-500/8' : readinessScore >= 50 ? 'border-amber-500/20 bg-amber-500/8' : 'border-red-500/20 bg-red-500/8';
  const scoreBarColor = readinessScore >= 75 ? 'bg-green-500' : readinessScore >= 50 ? 'bg-amber-500' : 'bg-red-500';

  const ratioLabel = readiness
    ? readiness?.ratio > 1
      ? `${((readiness?.ratio - 1) * 100)?.toFixed(0)}% above 5yr avg`
      : `${((1 - readiness?.ratio) * 100)?.toFixed(0)}% below 5yr avg`
    : null;

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {/* Readiness Score */}
      <div className={`rounded-2xl border p-4 col-span-1 ${scoreBg}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Ward Readiness</p>
            <p className="text-xs text-[hsl(215,15%,35%)] mt-0.5">
              {readiness ? `OWM · ${readiness?.forecastMmDay}mm vs ${readiness?.historicalAvgMmDay}mm avg` : 'Ward 05 composite score'}
            </p>
          </div>
          <div className={`p-1.5 rounded-lg border ${readinessScore < 50 ? 'bg-red-500/15 border-red-500/20' : readinessScore < 75 ? 'bg-amber-500/15 border-amber-500/20' : 'bg-green-500/15 border-green-500/20'}`}>
            <Gauge className={`w-3.5 h-3.5 ${scoreColor}`} />
          </div>
        </div>
        <div className="flex items-end gap-2 mb-2">
          {readinessLoading && !readiness ? (
            <div className="w-4 h-4 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          ) : (
            <>
              <span className={`text-4xl font-bold font-mono tabular-nums ${scoreColor}`}>{readinessScore}</span>
              <span className={`text-lg font-bold mb-0.5 ${scoreColor}/70`}>/100</span>
            </>
          )}
        </div>
        <div className="h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
          <div className={`h-full rounded-full ${scoreBarColor} transition-all duration-500`} style={{ width: `${readinessScore}%` }} />
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          {readiness ? (
            readiness?.ratio > 1 ? (
              <>
                <TrendingUp className="w-3 h-3 text-red-400" />
                <span className="text-xs text-red-400">{ratioLabel}</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-3 h-3 text-green-400" />
                <span className="text-xs text-green-400">{ratioLabel}</span>
              </>
            )
          ) : (
            <>
              <TrendingUp className="w-3 h-3 text-red-400" />
              <span className="text-xs text-red-400">Below safe threshold (60)</span>
            </>
          )}
        </div>
      </div>
      {/* Open Tasks */}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Open Tasks</p>
            <p className="text-xs text-[hsl(215,15%,35%)] mt-0.5">Requires your action</p>
          </div>
          <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/20">
            <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
          </div>
        </div>
        <div className="text-4xl font-bold font-mono tabular-nums text-amber-400 mb-1">{openTasks}</div>
        <div className="flex items-center gap-1.5">
          {criticalTasks > 0 && (
            <>
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span className="text-xs text-red-400 font-medium">{criticalTasks} critical</span>
            </>
          )}
        </div>
        <div className="mt-1 text-xs text-[hsl(215,15%,40%)]">
          {inProgressTasks} in progress
        </div>
      </div>
      {/* Active Alerts */}
      <div className={`rounded-2xl border p-4 ${unacknowledgedAlerts >= 3 ? 'border-red-500/25 bg-red-500/8' : 'border-orange-500/20 bg-orange-500/8'}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Active Alerts</p>
            <p className="text-xs text-[hsl(215,15%,35%)] mt-0.5">Ward 05 unacknowledged</p>
          </div>
          <div className={`p-1.5 rounded-lg border ${unacknowledgedAlerts >= 3 ? 'bg-red-500/15 border-red-500/20' : 'bg-orange-500/15 border-orange-500/20'}`}>
            <Bell className={`w-3.5 h-3.5 ${unacknowledgedAlerts >= 3 ? 'text-red-400' : 'text-orange-400'}`} />
          </div>
        </div>
        <div className={`text-4xl font-bold font-mono tabular-nums mb-1 ${unacknowledgedAlerts >= 3 ? 'text-red-400' : 'text-orange-400'}`}>
          {unacknowledgedAlerts}
        </div>
        <div className="text-xs text-[hsl(215,15%,40%)]">
          {acknowledgedAlerts} acknowledged
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-xs text-red-400">Requires response</span>
        </div>
      </div>
      {/* Rainfall */}
      <div className="rounded-2xl border border-sky-500/20 bg-sky-500/8 p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Rainfall Now</p>
            <p className="text-xs text-[hsl(215,15%,35%)] mt-0.5">Ward 05 · Live sensor avg</p>
          </div>
          <div className="p-1.5 rounded-lg bg-sky-500/15 border border-sky-500/20">
            <CloudRain className="w-3.5 h-3.5 text-sky-400" />
          </div>
        </div>
        <div className="flex items-end gap-1 mb-1">
          <span className="text-4xl font-bold font-mono tabular-nums text-sky-400">41.2</span>
          <span className="text-sm text-sky-400/70 mb-1">mm/hr</span>
        </div>
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3 h-3 text-red-400" />
          <span className="text-xs text-red-400">Rising — peak 55mm/hr by 19:00</span>
        </div>
        <div className="mt-1 text-xs text-[hsl(215,15%,40%)]">IMD Heavy Rain warning active</div>
      </div>
    </div>
  );
}