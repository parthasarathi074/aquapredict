'use client';

import React, { useState } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronsUpDown, MoreHorizontal, UserPlus, Eye, Bell } from 'lucide-react';
import { WARDS, type Ward } from '@/lib/mockData';
import { toast } from 'sonner';


type SortKey = 'name' | 'riskLevel' | 'rainfallMmHr' | 'readinessScore' | 'pumpUptime' | 'drainBlockageRate' | 'activeAlerts' | 'hotspotCount';
type SortDir = 'asc' | 'desc';

function RiskBadge({ level }: { level: 1 | 2 | 3 | 4 }) {
  const configs = {
    1: 'bg-green-500/15 text-green-400 border-green-500/25',
    2: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    3: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    4: 'bg-red-500/15 text-red-400 border-red-500/25',
  };
  const labels = { 1: 'L1 Low', 2: 'L2 Moderate', 3: 'L3 High', 4: 'L4 Critical' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium font-mono ${configs[level]}`}>
      {labels[level]}
    </span>
  );
}

function PumpBadge({ status }: { status: Ward['pumpStatus'] }) {
  const configs = {
    operational: 'bg-green-500/10 text-green-400',
    degraded: 'bg-amber-500/10 text-amber-400',
    offline: 'bg-red-500/10 text-red-400',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${configs[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'operational' ? 'bg-green-400' : status === 'degraded' ? 'bg-amber-400 animate-pulse' : 'bg-red-400'}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function OfficerBadge({ officer, status }: { officer: string | null; status: Ward['officerStatus'] }) {
  if (!officer) return (
    <span className="text-xs text-red-400 font-medium">Unassigned</span>
  );
  const colors = {
    'on-duty': 'text-green-400',
    'responding': 'text-sky-400',
    'off-duty': 'text-[hsl(215,15%,40%)]',
    'unassigned': 'text-red-400',
  };
  return (
    <div>
      <div className="text-xs text-white font-medium truncate max-w-[100px]">{officer}</div>
      <div className={`text-xs ${colors[status]}`}>{status.replace('-', ' ')}</div>
    </div>
  );
}

function TrendIcon({ trend }: { trend: Ward['rainfallTrend'] }) {
  if (trend === 'rising') return <ChevronUp className="w-3.5 h-3.5 text-red-400 inline" />;
  if (trend === 'falling') return <ChevronDown className="w-3.5 h-3.5 text-green-400 inline" />;
  return <span className="text-[hsl(215,15%,40%)] text-xs">—</span>;
}

export default function AdminWardTable() {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('riskLevel');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [riskFilter, setRiskFilter] = useState<number | null>(null);
  const [actionRowId, setActionRowId] = useState<string | null>(null);
  const [wardListModalId, setWardListModalId] = useState<string | null>(null);

  const filtered = WARDS
    .filter((w) => {
      const q = search.toLowerCase();
      return (
        (w.name.toLowerCase().includes(q) || w.zone.toLowerCase().includes(q) || (w.assignedOfficer?.toLowerCase().includes(q) ?? false)) &&
        (riskFilter === null || w.riskLevel === riskFilter)
      );
    })
    .sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronsUpDown className="w-3 h-3 text-[hsl(215,15%,35%)]" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-sky-400" />
      : <ChevronDown className="w-3 h-3 text-sky-400" />;
  };

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div>
          <h3 className="text-sm font-semibold text-white">Ward Risk Status</h3>
          <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">{filtered.length} of {WARDS.length} wards · Updated 08:43 IST</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Risk filter */}
          <div className="flex gap-1">
            {([null, 1, 2, 3, 4] as const).map((lvl) => (
              <button
                key={`filter-risk-${lvl ?? 'all'}`}
                onClick={() => setRiskFilter(lvl)}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
                  riskFilter === lvl
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
                }`}
              >
                {lvl === null ? 'All' : `L${lvl}`}
              </button>
            ))}
          </div>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[hsl(215,15%,35%)]" />
            <input
              type="text"
              placeholder="Search wards…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[hsl(222,30%,14%)] border border-[hsl(222,25%,20%)] text-xs text-white placeholder:text-[hsl(215,15%,35%)] focus:outline-none focus:border-sky-500/50 w-40 transition-all duration-150"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-[hsl(222,25%,14%)]">
              {[
                { key: 'name' as SortKey, label: 'Ward' },
                { key: 'riskLevel' as SortKey, label: 'Risk Level' },
                { key: 'rainfallMmHr' as SortKey, label: 'Rainfall' },
                { key: 'pumpUptime' as SortKey, label: 'Pump Status' },
                { key: 'drainBlockageRate' as SortKey, label: 'Drain Block %' },
                { key: 'activeAlerts' as SortKey, label: 'Alerts' },
                { key: 'hotspotCount' as SortKey, label: 'Hotspots' },
                { key: 'readinessScore' as SortKey, label: 'Readiness' },
              ].map((col) => (
                <th
                  key={`th-${col.key}`}
                  onClick={() => handleSort(col.key)}
                  className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider cursor-pointer hover:text-white transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    <SortIcon col={col.key} />
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Officer</th>
              <th className="px-4 py-3 w-12" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(222,25%,13%)]">
            {filtered.map((ward) => (
              <tr
                key={`ward-row-${ward.id}`}
                className="group hover:bg-[hsl(222,30%,13%)] transition-colors duration-100"
              >
                <td className="px-4 py-3">
                  <div
                    className="text-sm font-medium text-white hover:text-sky-400 cursor-pointer transition-colors duration-150 underline-offset-2 hover:underline"
                    onClick={() => setWardListModalId(ward.id)}
                    title="Click to view all wards"
                  >
                    {ward.name}
                  </div>
                  <div className="text-xs text-[hsl(215,15%,40%)]">{ward.zone} Zone</div>
                </td>
                <td className="px-4 py-3">
                  <RiskBadge level={ward.riskLevel} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-mono tabular-nums text-white">{ward.rainfallMmHr}</span>
                    <span className="text-xs text-[hsl(215,15%,40%)]">mm/hr</span>
                    <TrendIcon trend={ward.rainfallTrend} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <PumpBadge status={ward.pumpStatus} />
                  <div className="text-xs text-[hsl(215,15%,40%)] mt-0.5 font-mono">{ward.pumpUptime}%</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden w-16">
                      <div
                        className={`h-full rounded-full ${ward.drainBlockageRate > 60 ? 'bg-red-500' : ward.drainBlockageRate > 30 ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${ward.drainBlockageRate}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-white">{ward.drainBlockageRate}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {ward.activeAlerts > 0 ? (
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold font-mono ${ward.activeAlerts >= 8 ? 'bg-red-500/20 text-red-400' : ward.activeAlerts >= 4 ? 'bg-orange-500/20 text-orange-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {ward.activeAlerts}
                    </span>
                  ) : (
                    <span className="text-xs text-[hsl(215,15%,35%)]">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-mono tabular-nums text-white">{ward.hotspotCount}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden w-12">
                      <div
                        className={`h-full rounded-full ${ward.readinessScore >= 75 ? 'bg-green-500' : ward.readinessScore >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${ward.readinessScore}%` }}
                      />
                    </div>
                    <span className={`text-xs font-mono tabular-nums font-semibold ${ward.readinessScore >= 75 ? 'text-green-400' : ward.readinessScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                      {ward.readinessScore}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <OfficerBadge officer={ward.assignedOfficer} status={ward.officerStatus} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      title="View ward detail"
                      onClick={() => toast.info(`Opening Ward ${ward.name} detail view`)}
                      className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-sky-400 hover:bg-sky-500/10 transition-all duration-150"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      title="Send alert to ward officer"
                      onClick={() => toast.success(`Alert sent to ${ward.assignedOfficer ?? 'ward'}`)}
                      className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-amber-400 hover:bg-amber-500/10 transition-all duration-150"
                    >
                      <Bell className="w-3.5 h-3.5" />
                    </button>
                    {!ward.assignedOfficer && (
                      <button
                        title="Assign officer to this ward"
                        onClick={() => toast.info(`Open officer assignment for ${ward.name}`)}
                        className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-green-400 hover:bg-green-500/10 transition-all duration-150"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      title="More actions"
                      onClick={() => setActionRowId(actionRowId === ward.id ? null : ward.id)}
                      className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,18%)] transition-all duration-150"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Search className="w-8 h-8 text-[hsl(215,15%,30%)] mb-3" />
            <p className="text-sm font-medium text-[hsl(215,20%,55%)]">No wards match your search</p>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-1">Try a different ward name, zone, or officer name</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-[hsl(222,25%,14%)]">
        <p className="text-xs text-[hsl(215,15%,40%)]">
          Showing <span className="text-white font-medium">{filtered.length}</span> of <span className="text-white font-medium">{WARDS.length}</span> wards
        </p>
        <div className="flex items-center gap-2 text-xs text-[hsl(215,15%,40%)]">
          <span>Last sync: 08:43:12 IST</span>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
        </div>
      </div>
    </div>
  );
}