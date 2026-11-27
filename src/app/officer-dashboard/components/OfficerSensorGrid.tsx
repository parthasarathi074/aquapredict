'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Droplets,
  Laptop,
  Smartphone,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useRealtimeSensors } from '@/lib/useRealtimeSensors';
import WebcamWaterLevelCapture from './WebcamWaterLevelCapture';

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
} as const;

const MAX_FLOW = 10;
const PHONESYNC_ID = 'AQUA-04';

function getBottleRisk(level: number) {
  if (level >= 67) {
    return {
      status: 'blocked',
      label: 'FULL',
      text: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      barColor: 'bg-red-500',
      badge: 'RED • FULL',
      signal: 'Bottle is full and synced to laptop sensor grid.',
    } as const;
  }

  if (level >= 34) {
    return {
      status: 'partial',
      label: 'MIDDLE',
      text: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      barColor: 'bg-amber-500',
      badge: 'ORANGE • MIDDLE',
      signal: 'Warn: phone camera bottle is at middle level.',
    } as const;
  }

  return {
    status: 'clear',
    label: 'LOW',
    text: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    barColor: 'bg-green-500',
    badge: 'GREEN • LOW',
    signal: 'Bottle is low and within safe threshold.',
  } as const;
}

export default function OfficerSensorGrid() {
  const { sensors, loading } = useRealtimeSensors('ward-05');
  const [cameraLevel, setCameraLevel] = useState(26);
  const [cameraOpen, setCameraOpen] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState('just now');
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const storageKey = `aquapredict-sensor-sync:${PHONESYNC_ID}`;
    const saved = window.localStorage.getItem(storageKey);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { level?: number; updatedAt?: string };
        if (typeof parsed.level === 'number') {
          setCameraLevel(parsed.level);
        }
      } catch {
        // ignore malformed local saved state
      }
    }

    if (!('BroadcastChannel' in window)) {
      return undefined;
    }

    const channel = new BroadcastChannel(`aquapredict-sync-${PHONESYNC_ID}`);
    channelRef.current = channel;

    const handleUpdate = (event: MessageEvent) => {
      const message = event.data as { syncId?: string; level?: number; updatedAt?: string } | undefined;
      if (!message || message.syncId !== PHONESYNC_ID || typeof message.level !== 'number') {
        return;
      }

      setCameraLevel(message.level);
      setLastSyncedAt(
        message.updatedAt
          ? new Date(message.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : 'just now'
      );
    };

    channel.addEventListener('message', handleUpdate);

    return () => {
      channel.removeEventListener('message', handleUpdate);
      channel.close();
    };
  }, []);

  const publishLevel = (nextLevel: number) => {
    const safeLevel = Math.max(0, Math.min(100, nextLevel));
    const timestamp = new Date().toISOString();
    setCameraLevel(safeLevel);
    setLastSyncedAt(new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

    if (typeof window !== 'undefined') {
      const storageKey = `aquapredict-sensor-sync:${PHONESYNC_ID}`;
      const payload = { syncId: PHONESYNC_ID, level: safeLevel, updatedAt: timestamp };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    }

    if (channelRef.current) {
      channelRef.current.postMessage({ syncId: PHONESYNC_ID, level: safeLevel, updatedAt: timestamp });
    }
  };

  const bottleStatus = getBottleRisk(cameraLevel);
  const bottleConfig = STATUS_CONFIG[bottleStatus.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.clear;
  const BottleIcon = bottleConfig.icon;

  const sensorCards = useMemo<any[]>(() => {
    const bottleSensor = {
      id: 'OPT-BOTTLE-01',
      sensor_code: 'OPT-BOTTLE-01',
      sector_label: 'Phone Camera Sensor — Bottle Level',
      status: bottleStatus.status,
      flow_rate: cameraLevel,
      last_reading: lastSyncedAt,
      isBottle: true,
    };

    return [bottleSensor, ...(sensors ?? [])];
  }, [bottleStatus.status, cameraLevel, lastSyncedAt, sensors]);

  const blockedCount = sensors?.filter((s) => s?.status === 'blocked')?.length ?? 0;
  const partialCount = sensors?.filter((s) => s?.status === 'partial')?.length ?? 0;
  const clearCount = sensors?.filter((s) => s?.status === 'clear')?.length ?? 0;
  const offlineCount = sensors?.filter((s) => s?.status === 'offline')?.length ?? 0;

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center justify-between mb-3 gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Drain Sensor Status</h3>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[hsl(215,15%,40%)]">
            <span className="inline-flex items-center gap-1">
              <Smartphone className="w-3 h-3" /> Phone
            </span>
            <span className="inline-flex items-center gap-1">
              <Laptop className="w-3 h-3" /> Laptop
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-[hsl(215,15%,40%)]">
            <Wifi className="w-3 h-3" />
            <span className="font-mono">Sync ID {PHONESYNC_ID}</span>
          </div>
          <div className="text-[10px] text-[hsl(215,15%,40%)] font-mono">{lastSyncedAt}</div>
        </div>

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

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto scrollbar-thin" style={{ maxHeight: 520 }}>
        {loading ? (
          <div className="col-span-2 flex items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          </div>
        ) : (
          sensorCards.map((sensor) => {
            if (sensor.isBottle) {
              const bottlePct = Math.round(cameraLevel);
              const bottleStatusConfig = STATUS_CONFIG[sensor.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.clear;

              return (
                <div
                  key={`sensor-card-${sensor.id}`}
                  className={`rounded-xl border p-3.5 ${bottleStatusConfig.bg} ${bottleStatusConfig.border} transition-all duration-150`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white leading-tight truncate">OPT-BOTTLE-01</p>
                      <p className="text-xs text-[hsl(215,15%,40%)] truncate mt-0.5">Camera Water-Level Sensor</p>
                    </div>
                    <div className={`p-1.5 rounded-lg flex-shrink-0 ml-2 ${bottleStatusConfig.bg} border ${bottleStatusConfig.border}`}>
                      <BottleIcon className={`w-3 h-3 ${bottleStatusConfig.text}`} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${bottleStatusConfig.bg} ${bottleStatusConfig.border} ${bottleStatusConfig.text}`}>
                      {bottleStatus.label}
                    </span>
                    <span className="text-[10px] font-mono text-[hsl(215,15%,40%)]">{lastSyncedAt}</span>
                  </div>

                  <div className="mb-3 rounded-lg border border-white/5 bg-[hsl(222,26%,12%)] px-2.5 py-2">
                    <div className="flex items-center justify-between text-[10px] text-[hsl(215,15%,40%)] mb-1">
                      <span className="inline-flex items-center gap-1">
                        <Droplets className="w-3 h-3" /> Bottle level
                      </span>
                      <span className={`font-mono font-semibold ${bottleStatusConfig.text}`}>{bottlePct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${bottleStatusConfig.barColor}`}
                        style={{ width: `${bottlePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[hsl(215,15%,40%)]">{bottleStatus.badge}</span>
                    <button
                      type="button"
                      onClick={() => setCameraOpen((open) => !open)}
                      className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-[10px] font-medium text-sky-300 transition hover:bg-sky-500/20"
                    >
                      {cameraOpen ? 'Hide camera' : 'Open Camera Sensor'}
                    </button>
                  </div>

                  {cameraOpen && (
                    <div className="space-y-2">
                      <div className="text-[11px] text-[hsl(215,15%,40%)] font-mono">Laptop webcam · Sync ID {PHONESYNC_ID}</div>
                      <WebcamWaterLevelCapture onMeasured={publishLevel} />
                    </div>
                  )}

                  <p className="mt-2 text-[10px] text-[hsl(215,15%,40%)] font-mono">{bottleStatus.signal}</p>
                </div>
              );
            }

            const statusKey = (sensor?.status ?? 'offline') as keyof typeof STATUS_CONFIG;
            const cfg = STATUS_CONFIG?.[statusKey] ?? STATUS_CONFIG.offline;
            const StatusIcon = cfg?.icon;
            const flowPct = Math.min(((sensor?.flow_rate ?? 0) / MAX_FLOW) * 100, 100);

            return (
              <div
                key={`sensor-card-${sensor?.id}`}
                className={`rounded-xl border p-3.5 ${cfg?.bg} ${cfg?.border} transition-all duration-150 hover:scale-[1.01]`}
              >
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

                <div className="flex items-center gap-2 mb-2.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${cfg?.bg} ${cfg?.border} ${cfg?.text}`}>
                    {cfg?.label}
                  </span>
                  <span className="text-xs font-mono text-[hsl(215,15%,40%)]">{sensor?.last_reading} IST</span>
                </div>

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

                <p className="text-xs font-mono text-[hsl(215,15%,30%)] mt-2">{sensor?.sensor_code}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}