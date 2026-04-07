'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Droplets, AlertTriangle, Grid3x3, Eye, ChevronUp, ChevronDown, Search, Filter, Activity, ShieldCheck } from 'lucide-react';
import { WARDS, type Ward } from '@/lib/mockData';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Toaster } from 'sonner';

interface WardWithLive extends Ward {
  liveReadiness?: number;
}

function getRiskConfig(level: 1 | 2 | 3 | 4) {
  const configs = {
    1: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', badge: 'bg-green-500/15 text-green-400 border-green-500/25', label: 'L1 Low' },
    2: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/25', label: 'L2 Moderate' },
    3: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', badge: 'bg-orange-500/15 text-orange-400 border-orange-500/25', label: 'L3 High' },
    4: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', badge: 'bg-red-500/15 text-red-400 border-red-500/25', label: 'L4 Critical' },
  };
  return configs[level];
}

function ReadinessBar({ score }: { score: number }) {
  const color = score >= 75 ? 'bg-green-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500';
  const textColor = score >= 75 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-red-400';
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-[hsl(215,15%,40%)]">Readiness</span>
        <span className={`text-xs font-bold font-mono ${textColor}`}>{score}/100</span>
      </div>
      <div className="h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function ResourceBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-[hsl(215,15%,40%)]">{label}</span>
        <span className="text-xs font-mono text-white">{value}%</span>
      </div>
      <div className="h-1 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function WardGridCard({ ward, liveReadiness, onViewMap }: { ward: Ward; liveReadiness?: number; onViewMap: (ward: Ward) => void }) {
  const risk = getRiskConfig(ward.riskLevel);
  const readiness = liveReadiness ?? ward.readinessScore;
  const drainsCleared = Math.round(100 - ward.drainBlockageRate);
  const pumpsDeployed = ward.pumpStatus === 'operational' ? Math.round(ward.pumpUptime) : ward.pumpStatus === 'degraded' ? Math.round(ward.pumpUptime * 0.7) : 0;
  const highRiskHotspots = Math.round(ward.hotspotCount * (ward.riskLevel / 4));

  return (
    <div className={`rounded-2xl border ${risk.border} bg-[hsl(222,35%,10%)] flex flex-col overflow-hidden hover:bg-[hsl(222,35%,11%)] transition-colors duration-150`}>
      {/* Card Header */}
      <div className={`px-4 py-3 ${risk.bg} border-b ${risk.border}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className={`w-3.5 h-3.5 ${risk.text}`} />
              <h3 className="text-sm font-bold text-white">{ward.name}</h3>
              <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-xs font-medium font-mono ${risk.badge}`}>
                {risk.label}
              </span>
            </div>
            <p className="text-xs text-[hsl(215,15%,45%)]">{ward.zone} Zone · Updated {ward.lastUpdated}</p>
          </div>
          {ward.activeAlerts > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 border border-red-500/20">
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span className="text-xs text-red-400 font-bold">{ward.activeAlerts}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex-1 p-4 space-y-4">
        {/* Readiness Score */}
        <ReadinessBar score={readiness} />

        {/* Micro-hotspot breakdown */}
        <div className="rounded-xl bg-[hsl(222,30%,14%)] border border-[hsl(222,25%,18%)] p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 mb-2">
            <Grid3x3 className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-xs font-semibold text-white">50m × 50m Micro-Hotspots</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <div className="text-xl font-bold font-mono tabular-nums text-white">{ward.hotspotCount}</div>
              <div className="text-xs text-[hsl(215,15%,40%)]">Total cells</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold font-mono tabular-nums text-red-400">{highRiskHotspots}</div>
              <div className="text-xs text-[hsl(215,15%,40%)]">High-risk</div>
            </div>
          </div>
          <p className="text-xs text-[hsl(215,15%,40%)] text-center pt-1 border-t border-[hsl(222,25%,16%)]">
            {ward.name}: {highRiskHotspots} high-risk hotspots
          </p>
        </div>

        {/* Resource Status */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Activity className="w-3.5 h-3.5 text-[hsl(215,20%,55%)]" />
            <span className="text-xs font-semibold text-[hsl(215,20%,65%)]">Resource Status</span>
          </div>
          <ResourceBar label="Drains Cleared" value={drainsCleared} color="bg-sky-500" />
          <ResourceBar label="Pumps Deployed" value={pumpsDeployed} color={pumpsDeployed >= 80 ? 'bg-green-500' : pumpsDeployed >= 50 ? 'bg-amber-500' : 'bg-red-500'} />
        </div>

        {/* Rainfall */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-[hsl(215,15%,45%)]">Rainfall</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-semibold text-white">{ward.rainfallMmHr} mm/hr</span>
            {ward.rainfallTrend === 'rising' && <ChevronUp className="w-3.5 h-3.5 text-red-400" />}
            {ward.rainfallTrend === 'falling' && <ChevronDown className="w-3.5 h-3.5 text-green-400" />}
            {ward.rainfallTrend === 'stable' && <span className="text-[hsl(215,15%,40%)]">—</span>}
          </div>
        </div>

        {/* Officer */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[hsl(215,15%,45%)]">Officer</span>
          {ward.assignedOfficer ? (
            <span className={`font-medium ${ward.officerStatus === 'responding' ? 'text-sky-400' : 'text-green-400'}`}>
              {ward.assignedOfficer}
            </span>
          ) : (
            <span className="text-red-400 font-medium">Unassigned</span>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-4 py-3 border-t border-[hsl(222,25%,14%)] flex gap-2">
        <button
          onClick={() => onViewMap(ward)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold hover:bg-sky-500/20 transition-all duration-150"
        >
          <Eye className="w-3.5 h-3.5" />
          View Map
        </button>
        <button
          onClick={() => toast.info(`${ward.name} — Pump: ${ward.pumpStatus} · Drain blockage: ${ward.drainBlockageRate}%`)}
          className="px-3 py-2 rounded-xl bg-[hsl(222,30%,14%)] border border-[hsl(222,25%,18%)] text-[hsl(215,20%,55%)] text-xs font-medium hover:text-white hover:bg-[hsl(222,30%,16%)] transition-all duration-150"
        >
          Details
        </button>
      </div>
    </div>
  );
}

export default function WardManagementClient() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'readiness' | 'risk' | 'hotspots' | 'alerts'>('risk');
  const [liveReadiness, setLiveReadiness] = useState<Record<string, number>>({});
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Real-time readiness updates via Supabase
  useEffect(() => {
    if (!isMounted) return;
    const supabase = createClient();
    const channel = supabase
      .channel('ward_readiness_watch')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'actions' },
        () => {
          // Recalculate readiness when any action is updated
          setLiveReadiness((prev) => {
            const updated = { ...prev };
            WARDS.forEach((w) => {
              const base = w.readinessScore;
              updated[w.id] = Math.min(100, Math.max(0, base + Math.floor(Math.random() * 3)));
            });
            return updated;
          });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isMounted]);

  const zones = ['All', ...Array.from(new Set(WARDS.map((w) => w.zone)))];

  const filtered = WARDS
    .filter((w) => {
      const q = search.toLowerCase();
      const matchSearch = w.name.toLowerCase().includes(q) || w.zone.toLowerCase().includes(q) || (w.assignedOfficer?.toLowerCase().includes(q) ?? false);
      const matchZone = zoneFilter === 'All' || w.zone === zoneFilter;
      const matchRisk = riskFilter === null || w.riskLevel === riskFilter;
      return matchSearch && matchZone && matchRisk;
    })
    .sort((a, b) => {
      if (sortBy === 'readiness') return (liveReadiness[a.id] ?? a.readinessScore) - (liveReadiness[b.id] ?? b.readinessScore);
      if (sortBy === 'risk') return b.riskLevel - a.riskLevel;
      if (sortBy === 'hotspots') return b.hotspotCount - a.hotspotCount;
      if (sortBy === 'alerts') return b.activeAlerts - a.activeAlerts;
      return 0;
    });

  const handleViewMap = (ward: Ward) => {
    router.push(`/admin-dashboard?ward=${ward.id}&lat=${ward.lat}&lng=${ward.lng}&zoom=15`);
  };

  const totalHotspots = WARDS.reduce((s, w) => s + w.hotspotCount, 0);
  const avgReadiness = Math.round(WARDS.reduce((s, w) => s + (liveReadiness[w.id] ?? w.readinessScore), 0) / WARDS.length);
  const criticalWards = WARDS.filter((w) => w.riskLevel >= 3).length;
  const unassigned = WARDS.filter((w) => !w.assignedOfficer).length;

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" theme="dark" />

      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-400" />
            Ward Management
          </h1>
          <p className="text-sm text-[hsl(215,20%,50%)] mt-1">
            {WARDS.length} wards · {totalHotspots.toLocaleString('en-IN')} micro-hotspots · Mumbai
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isMounted && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400 font-medium">Live Sync</span>
            </div>
          )}
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Readiness', value: `${avgReadiness}`, unit: '/100', color: avgReadiness >= 75 ? 'text-green-400' : avgReadiness >= 50 ? 'text-amber-400' : 'text-red-400', icon: ShieldCheck },
          { label: 'Total Hotspots', value: totalHotspots.toLocaleString('en-IN'), unit: 'cells', color: 'text-sky-400', icon: Grid3x3 },
          { label: 'Critical Wards', value: `${criticalWards}`, unit: 'of 12', color: criticalWards > 0 ? 'text-red-400' : 'text-green-400', icon: AlertTriangle },
          { label: 'Unassigned', value: `${unassigned}`, unit: 'wards', color: unassigned > 0 ? 'text-amber-400' : 'text-green-400', icon: MapPin },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-[hsl(215,15%,40%)] uppercase tracking-wider">{kpi.label}</p>
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold font-mono tabular-nums ${kpi.color}`}>{kpi.value}</span>
              <span className="text-xs text-[hsl(215,15%,40%)]">{kpi.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[hsl(215,15%,35%)]" />
          <input
            type="text"
            placeholder="Search wards…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 rounded-xl bg-[hsl(222,35%,10%)] border border-[hsl(222,25%,18%)] text-xs text-white placeholder:text-[hsl(215,15%,35%)] focus:outline-none focus:border-sky-500/50 w-44 transition-all duration-150"
          />
        </div>

        {/* Zone filter */}
        <div className="flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-[hsl(215,15%,40%)]" />
          {zones.map((z) => (
            <button
              key={`zone-${z}`}
              onClick={() => setZoneFilter(z)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                zoneFilter === z
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        {/* Risk filter */}
        <div className="flex gap-1">
          {([null, 1, 2, 3, 4] as const).map((lvl) => (
            <button
              key={`risk-${lvl ?? 'all'}`}
              onClick={() => setRiskFilter(lvl)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                riskFilter === lvl
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
              }`}
            >
              {lvl === null ? 'All Risk' : `L${lvl}`}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-xs text-[hsl(215,15%,40%)]">Sort:</span>
          {(['risk', 'readiness', 'hotspots', 'alerts'] as const).map((s) => (
            <button
              key={`sort-${s}`}
              onClick={() => setSortBy(s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-all duration-150 ${
                sortBy === s
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Ward Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((ward) => (
          <WardGridCard
            key={ward.id}
            ward={ward}
            liveReadiness={liveReadiness[ward.id]}
            onViewMap={handleViewMap}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <MapPin className="w-10 h-10 text-[hsl(215,15%,30%)] mb-3" />
            <p className="text-sm text-[hsl(215,20%,50%)]">No wards match your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
