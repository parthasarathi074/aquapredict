'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navigation, MapPin, Droplets, Zap, CheckCircle2, Loader2, Radio, Target, ArrowRight, Waves } from 'lucide-react';
import { useRealtimeActions, type DbAction } from '@/lib/useRealtimeSensors';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface Hotspot {
  id: string;
  label: string;
  lat: number;
  lng: number;
  riskLevel: 1 | 2 | 3 | 4;
  waterDepthCm: number;
  wardId: string;
  distanceM?: number;
}

const WARD_05_HOTSPOTS: Hotspot[] = [
  { id: 'hs-w05-001', label: 'Sector 4 Junction — Complete Blockage', lat: 19.058, lng: 72.855, riskLevel: 4, waterDepthCm: 82, wardId: 'ward-05' },
  { id: 'hs-w05-002', label: 'Sector 1 Main Nala — Overflow', lat: 19.057, lng: 72.861, riskLevel: 3, waterDepthCm: 54, wardId: 'ward-05' },
  { id: 'hs-w05-003', label: 'Market Drain — Partial Blockage', lat: 19.054, lng: 72.857, riskLevel: 3, waterDepthCm: 41, wardId: 'ward-05' },
  { id: 'hs-w05-004', label: 'Industrial Belt — Sensor Offline', lat: 19.051, lng: 72.852, riskLevel: 2, waterDepthCm: 28, wardId: 'ward-05' },
  { id: 'hs-w05-005', label: 'School Zone — Rising Water', lat: 19.053, lng: 72.860, riskLevel: 2, waterDepthCm: 19, wardId: 'ward-05' },
  { id: 'hs-w05-006', label: 'Eastern Outfall — Partial Flow', lat: 19.056, lng: 72.867, riskLevel: 2, waterDepthCm: 22, wardId: 'ward-05' },
  { id: 'hs-w05-007', label: 'Pump Station 2 — Degraded', lat: 19.059, lng: 72.858, riskLevel: 3, waterDepthCm: 35, wardId: 'ward-05' },
];

const RISK_COLORS: Record<number, { text: string; bg: string; border: string; label: string }> = {
  1: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', label: 'Low' },
  2: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Moderate' },
  3: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', label: 'High' },
  4: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Critical' },
};

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FieldActionButton({
  action,
  onConfirmClearing,
  onDeployPump,
}: {
  action: DbAction;
  onConfirmClearing: (id: string, title: string) => Promise<void>;
  onDeployPump: (id: string, title: string) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const isDrain = action.action_type === 'drain_clear';
  const isPump = action.action_type === 'pump_deploy';
  const isResolved = action.action_status === 'resolved';

  if (!isDrain && !isPump) return null;
  if (isResolved) return null;

  const handleClick = async () => {
    setLoading(true);
    if (isDrain) await onConfirmClearing(action.id, action.title);
    else await onDeployPump(action.id, action.title);
    setLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
        isDrain
          ? 'bg-green-500/15 border-green-500/25 text-green-400 hover:bg-green-500/25' :'bg-amber-500/15 border-amber-500/25 text-amber-400 hover:bg-amber-500/25'
      }`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isDrain ? (
        <CheckCircle2 className="w-4 h-4" />
      ) : (
        <Zap className="w-4 h-4" />
      )}
      {isDrain ? 'Confirm Clearing' : 'Deploy Pump'}
    </button>
  );
}

export default function OfficerFieldApp() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [closestHotspots, setClosestHotspots] = useState<Hotspot[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  const { actions, updateActionStatus } = useRealtimeActions('ward-05');

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation not supported on this device');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ lat: latitude, lng: longitude });
        setGeoLoading(false);

        // Calculate distances and sort
        const withDist = WARD_05_HOTSPOTS.map((hs) => ({
          ...hs,
          distanceM: Math.round(haversineDistance(latitude, longitude, hs.lat, hs.lng)),
        })).sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0));

        setClosestHotspots(withDist.slice(0, 3));
      },
      (err) => {
        setGeoLoading(false);
        // Fallback: use Ward 05 center as simulated position
        const simLat = 19.055;
        const simLng = 72.859;
        setLocation({ lat: simLat, lng: simLng });
        const withDist = WARD_05_HOTSPOTS.map((hs) => ({
          ...hs,
          distanceM: Math.round(haversineDistance(simLat, simLng, hs.lat, hs.lng)),
        })).sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0));
        setClosestHotspots(withDist.slice(0, 3));
        setGeoError(`GPS unavailable (${err.message}) — showing simulated position`);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  // Auto-request on mount
  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const handleConfirmClearing = useCallback(async (id: string, title: string) => {
    const err = await updateActionStatus(id, 'resolved');
    if (!err) {
      toast.success(`✅ Drain cleared: ${title.substring(0, 40)}`, {
        duration: 5000,
        description: 'Dashboard updated. Ward readiness score recalculated.',
      });
      // Also update Supabase directly to trigger admin notification
      const supabase = createClient();
      await supabase.from('actions').update({ action_status: 'resolved', updated_at: new Date().toISOString() }).eq('id', id);
    } else {
      toast.error('Failed to update. Please retry.');
    }
  }, [updateActionStatus]);

  const handleDeployPump = useCallback(async (id: string, title: string) => {
    const err = await updateActionStatus(id, 'in-progress');
    if (!err) {
      toast.success(`⚡ Pump deployed: ${title.substring(0, 40)}`, {
        duration: 5000,
        description: 'Pump deployment logged. Admin dashboard updated.',
      });
    } else {
      toast.error('Failed to update. Please retry.');
    }
  }, [updateActionStatus]);

  const drainActions = actions.filter((a) => a.action_type === 'drain_clear' && a.action_status !== 'resolved');
  const pumpActions = actions.filter((a) => a.action_type === 'pump_deploy' && a.action_status !== 'resolved');

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)] bg-gradient-to-r from-sky-500/5 to-transparent">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 rounded-lg bg-sky-500/15 border border-sky-500/20">
            <Navigation className="w-4 h-4 text-sky-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Officer Field App</h3>
          <span className="ml-auto flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20">
            <Radio className="w-2.5 h-2.5 text-sky-400 animate-pulse" />
            <span className="text-xs text-sky-400 font-medium">Mobile View</span>
          </span>
        </div>
        <p className="text-xs text-[hsl(215,15%,40%)]">Geolocation · 3 closest hotspots · Field actions</p>
      </div>

      <div className="p-5 space-y-5">
        {/* Geolocation status */}
        <div className={`flex items-center gap-3 p-3 rounded-xl border ${location ? 'bg-green-500/5 border-green-500/15' : 'bg-[hsl(222,40%,12%)] border-[hsl(222,25%,20%)]'}`}>
          <div className={`p-2 rounded-lg ${location ? 'bg-green-500/15' : 'bg-[hsl(222,35%,15%)]'}`}>
            {geoLoading ? (
              <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
            ) : location ? (
              <MapPin className="w-4 h-4 text-green-400" />
            ) : (
              <MapPin className="w-4 h-4 text-[hsl(215,15%,40%)]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            {geoLoading ? (
              <p className="text-sm text-sky-400 font-medium">Acquiring GPS position…</p>
            ) : location ? (
              <>
                <p className="text-sm font-semibold text-green-400">Position acquired</p>
                <p className="text-xs text-[hsl(215,15%,40%)] font-mono">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>
              </>
            ) : (
              <p className="text-sm text-[hsl(215,20%,55%)]">Location not available</p>
            )}
            {geoError && <p className="text-xs text-amber-400 mt-0.5">{geoError}</p>}
          </div>
          <button
            onClick={getLocation}
            disabled={geoLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/20 text-sky-400 text-xs font-medium hover:bg-sky-500/25 transition-all duration-150 disabled:opacity-50"
          >
            {geoLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
            {geoLoading ? 'Locating…' : 'Refresh'}
          </button>
        </div>

        {/* 3 Closest Hotspots */}
        {closestHotspots.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-orange-400" />
              <h4 className="text-sm font-semibold text-white">3 Closest Hotspots</h4>
              <span className="text-xs text-[hsl(215,15%,40%)]">from your position</span>
            </div>
            <div className="space-y-2">
              {closestHotspots.map((hs, idx) => {
                const rc = RISK_COLORS[hs.riskLevel];
                const isSelected = selectedHotspot === hs.id;
                return (
                  <button
                    key={hs.id}
                    onClick={() => setSelectedHotspot(isSelected ? null : hs.id)}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-150 text-left ${
                      isSelected
                        ? `${rc.bg} ${rc.border}`
                        : 'bg-[hsl(222,40%,12%)] border-[hsl(222,25%,18%)] hover:border-[hsl(222,25%,25%)]'
                    }`}
                  >
                    {/* Rank badge */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                      idx === 0 ? 'bg-red-500/20 text-red-400' : idx === 1 ? 'bg-orange-500/20 text-orange-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {idx + 1}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white leading-tight mb-1">{hs.label}</p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`text-xs font-medium ${rc.text}`}>L{hs.riskLevel} {rc.label}</span>
                        <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)]">
                          <Waves className="w-3 h-3" />
                          <span>{hs.waterDepthCm}cm depth</span>
                        </div>
                        {hs.distanceM !== undefined && (
                          <div className="flex items-center gap-1 text-xs text-sky-400 font-mono font-semibold">
                            <Navigation className="w-3 h-3" />
                            {hs.distanceM < 1000 ? `${hs.distanceM}m` : `${(hs.distanceM / 1000).toFixed(1)}km`}
                          </div>
                        )}
                      </div>
                    </div>

                    <ArrowRight className={`w-4 h-4 flex-shrink-0 mt-1 transition-transform duration-200 ${isSelected ? `${rc.text} rotate-90` : 'text-[hsl(215,15%,35%)]'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Field Action Buttons */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-semibold text-white">Field Actions</h4>
            <span className="text-xs text-[hsl(215,15%,40%)]">— updates live dashboard</span>
          </div>

          {/* Drain clearing actions */}
          {drainActions.length > 0 && (
            <div className="space-y-2 mb-3">
              <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Drain Tasks</p>
              {drainActions.slice(0, 3).map((action) => (
                <div key={action.id} className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(222,40%,12%)] border border-[hsl(222,25%,18%)]">
                  <Droplets className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">{action.title}</p>
                    {action.location && <p className="text-xs text-[hsl(215,15%,40%)] truncate">{action.location}</p>}
                  </div>
                  <FieldActionButton action={action} onConfirmClearing={handleConfirmClearing} onDeployPump={handleDeployPump} />
                </div>
              ))}
            </div>
          )}

          {/* Pump deploy actions */}
          {pumpActions.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider">Pump Tasks</p>
              {pumpActions.slice(0, 3).map((action) => (
                <div key={action.id} className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(222,40%,12%)] border border-[hsl(222,25%,18%)]">
                  <Zap className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">{action.title}</p>
                    {action.location && <p className="text-xs text-[hsl(215,15%,40%)] truncate">{action.location}</p>}
                  </div>
                  <FieldActionButton action={action} onConfirmClearing={handleConfirmClearing} onDeployPump={handleDeployPump} />
                </div>
              ))}
            </div>
          )}

          {drainActions.length === 0 && pumpActions.length === 0 && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/5 border border-green-500/15">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <p className="text-xs text-green-400">All drain and pump tasks completed for Ward 05</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
