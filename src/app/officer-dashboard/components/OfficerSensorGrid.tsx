'use client';

import React from 'react';
import { Activity, Wifi, WifiOff, AlertTriangle, CheckCircle } from 'lucide-react';
import { useRealtimeSensors } from '@/lib/useRealtimeSensors';

const STATUS_CONFIG = {
  clear: {
    text: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    icon: CheckCircle,
    label: 'Clear',
    barColor: 'bg-green-500',
  },
  partial: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: AlertTriangle,
    label: 'Partial',
    barColor: 'bg-amber-500',
  },
  blocked: {
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    icon: AlertTriangle,
    label: 'Blocked',
    barColor: 'bg-red-500',
  },
  offline: {
    text: 'text-[hsl(215,15%,40%)]',
    bg: 'bg-[hsl(222,30%,14%)]',
    border: 'border-[hsl(222,25%,20%)]',
    icon: WifiOff,
    label: 'Offline',
    barColor: 'bg-[hsl(215,15%,30%)]',
  },
};

const MAX_FLOW = 10;

export default function OfficerSensorGrid() {
  const { sensors, loading } = useRealtimeSensors('ward-05');

  const blockedCount = sensors?.filter((s) => s?.status === 'blocked')?.length ?? 0;
  const partialCount = sensors?.filter((s) => s?.status === 'partial')?.length ?? 0;
  const clearCount = sensors?.filter((s) => s?.status === 'clear')?.length ?? 0;
  const offlineCount = sensors?.filter((s) => s?.status === 'offline')?.length ?? 0;

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Drain Sensor Status</h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[hsl(215,15%,40%)]">
            <Wifi className="w-3 h-3" />
            <span className="font-mono">{(sensors?.length ?? 0) - offlineCount}/{sensors?.length ?? 0} online</span>
          </div>
        </div>

        {/* Summary pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { label: `${blockedCount} Blocked`, color: 'text-red-400 bg-red-500/10 border-red-500/20' },
            { label: `${partialCount} Partial`, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
            { label: `${clearCount} Clear`, color: 'text-green-400 bg-green-500/10 border-green-500/20' },
            { label: `${offlineCount} Offline`, color: 'text-[hsl(215,15%,40%)] bg-[hsl(222,30%,14%)] border-[hsl(222,25%,20%)]' },
          ]?.map((pill) => (
            <span
              key={`sensor-pill-${pill?.label}`}
              className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-medium ${pill?.color}`}
            >
              {pill?.label}
            </span>
          ))}
        </div>
      </div>

      {/* Sensor cards grid */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto scrollbar-thin" style={{ maxHeight: 480 }}>
        {loading ? (
          <div className="col-span-2 flex items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          </div>
        ) : (
          sensors?.map((sensor) => {
            const statusKey = (sensor?.status ?? 'offline') as keyof typeof STATUS_CONFIG;
            const cfg = STATUS_CONFIG?.[statusKey] ?? STATUS_CONFIG.offline;
            const StatusIcon = cfg?.icon;
            const flowPct = Math.min(((sensor?.flow_rate ?? 0) / MAX_FLOW) * 100, 100);

            return (
              <div
                key={`sensor-card-${sensor?.id}`}
                className={`rounded-xl border p-3.5 ${cfg?.bg} ${cfg?.border} transition-all duration-150 hover:scale-[1.01]`}
              >
                {/* Top row */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white leading-tight truncate">
                      {sensor?.sector_label?.split('—')?.[0]?.trim()}
                    </p>
                    <p className="text-xs text-[hsl(215,15%,40%)] truncate mt-0.5">
                      {sensor?.sector_label?.split('—')?.[1]?.trim() ?? ''}
                    </p>
                  </div>
                  <div className={`p-1.5 rounded-lg flex-shrink-0 ml-2 ${cfg?.bg} border ${cfg?.border}`}>
                    <StatusIcon className={`w-3 h-3 ${cfg?.text}`} />
                  </div>
                </div>
                {/* Status badge */}
                <div className="flex items-center gap-2 mb-2.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${cfg?.bg} ${cfg?.border} ${cfg?.text}`}>
                    {cfg?.label}
                  </span>
                  <span className="text-xs font-mono text-[hsl(215,15%,40%)]">{sensor?.last_reading} IST</span>
                </div>
                {/* Flow rate bar */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[hsl(215,15%,40%)]">Flow rate</span>
                    <span className={`text-xs font-mono font-semibold tabular-nums ${cfg?.text}`}>
                      {sensor?.status === 'offline' ? '—' : `${sensor?.flow_rate} L/s`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${cfg?.barColor}`}
                      style={{ width: sensor?.status === 'offline' ? '0%' : `${flowPct}%` }}
                    />
                  </div>
                </div>
                {/* Sensor code */}
                <p className="text-xs font-mono text-[hsl(215,15%,30%)] mt-2">{sensor?.sensor_code}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}