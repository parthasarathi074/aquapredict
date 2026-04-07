'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle, Download, ArrowLeft, Clock, CheckCircle2,
  XCircle, Loader2, Filter, ChevronDown, Activity,
  Shield, MapPin, User, Zap, TrendingUp, Radio
} from 'lucide-react';
import { WARDS } from '@/lib/mockData';

// ─── Types ───────────────────────────────────────────────────────────────────

interface EscalatedEvent {
  id: string;
  wardId: string;
  wardName: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium';
  category: 'drain' | 'pump' | 'flood' | 'sensor' | 'evacuation';
  escalatedAt: string;
  escalatedBy: string;
  status: 'open' | 'acknowledged' | 'resolved';
  responseTime: number | null; // minutes
  officer: string;
}

interface WardTimelineEvent {
  time: string;
  event: string;
  type: 'alert' | 'action' | 'escalation' | 'resolution';
}

interface WardTimeline {
  wardId: string;
  wardName: string;
  zone: string;
  riskLevel: 1 | 2 | 3 | 4;
  events: WardTimelineEvent[];
}

interface OfficerStatus {
  name: string;
  wardId: string;
  wardName: string;
  status: 'responding' | 'on-duty' | 'off-duty';
  tasksOpen: number;
  tasksResolved: number;
  escalations: number;
  lastActivity: string;
  avgResponseMin: number;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ESCALATED_EVENTS: EscalatedEvent[] = [
  {
    id: 'esc-001', wardId: 'ward-11', wardName: 'Ward 11', title: 'Complete Pump Station Failure',
    description: 'Both primary and backup pumps offline. Floodwater rising at 2cm/min. Immediate intervention required.',
    severity: 'critical', category: 'pump', escalatedAt: '08:37', escalatedBy: 'Ramesh Gupta',
    status: 'open', responseTime: null, officer: 'Ramesh Gupta',
  },
  {
    id: 'esc-002', wardId: 'ward-03', wardName: 'Ward 03', title: 'Unassigned Ward — Critical Risk Level',
    description: 'Ward 03 has no assigned officer. Drain blockage at 78%. 9 active alerts unacknowledged.',
    severity: 'critical', category: 'flood', escalatedAt: '08:38', escalatedBy: 'System Auto-Escalation',
    status: 'acknowledged', responseTime: 4, officer: 'Unassigned',
  },
  {
    id: 'esc-003', wardId: 'ward-05', wardName: 'Ward 05', title: 'Sector 4 Junction — Zero Flow Blockage',
    description: 'Complete blockage at Sector 4 junction. Sensor confirms 0 L/s flow. Debris accumulation critical.',
    severity: 'critical', category: 'drain', escalatedAt: '08:39', escalatedBy: 'Priya Nair',
    status: 'acknowledged', responseTime: 6, officer: 'Priya Nair',
  },
  {
    id: 'esc-004', wardId: 'ward-04', wardName: 'Ward 04', title: 'Pump Degraded — 68% Capacity',
    description: 'Pump Station 1 operating at 68.5% capacity during peak rainfall. Risk of overflow in 45 mins.',
    severity: 'high', category: 'pump', escalatedAt: '08:42', escalatedBy: 'Deepak Rao',
    status: 'acknowledged', responseTime: 8, officer: 'Deepak Rao',
  },
  {
    id: 'esc-005', wardId: 'ward-09', wardName: 'Ward 09', title: 'Rainfall Spike — 35mm/hr Rising',
    description: 'IMD forecast indicates 50mm/hr within 30 mins. Drain capacity at 44% blockage. Pre-emptive barriers needed.',
    severity: 'high', category: 'flood', escalatedAt: '08:39', escalatedBy: 'Fatima Sheikh',
    status: 'resolved', responseTime: 12, officer: 'Fatima Sheikh',
  },
  {
    id: 'esc-006', wardId: 'ward-11', wardName: 'Ward 11', title: 'Sensor Grid Offline — 6 Units',
    description: '6 of 8 drain sensors offline in Ward 11. Blind spots across 75% of ward. Manual inspection dispatched.',
    severity: 'high', category: 'sensor', escalatedAt: '08:37', escalatedBy: 'Ramesh Gupta',
    status: 'open', responseTime: null, officer: 'Ramesh Gupta',
  },
  {
    id: 'esc-007', wardId: 'ward-05', wardName: 'Ward 05', title: 'Resident Advisory Delayed — School Zone',
    description: 'Flood advisory for 3 residential blocks overdue by 20 mins. Water level rising near school.',
    severity: 'medium', category: 'evacuation', escalatedAt: '08:25', escalatedBy: 'Priya Nair',
    status: 'resolved', responseTime: 18, officer: 'Priya Nair',
  },
];

const WARD_TIMELINES: WardTimeline[] = WARDS.slice(0, 8).map((ward) => ({
  wardId: ward.id,
  wardName: ward.name,
  zone: ward.zone,
  riskLevel: ward.riskLevel,
  events: generateWardEvents(ward.id, ward.riskLevel),
}));

function generateWardEvents(wardId: string, risk: number): WardTimelineEvent[] {
  const base: Record<string, WardTimelineEvent[]> = {
    'ward-11': [
      { time: '06:00', event: 'Monitoring started — risk L2', type: 'action' },
      { time: '07:15', event: 'Rainfall crossed 40mm/hr threshold', type: 'alert' },
      { time: '07:48', event: 'Pump Station offline — escalated', type: 'escalation' },
      { time: '08:10', event: 'Backup pump failure confirmed', type: 'alert' },
      { time: '08:37', event: 'Risk upgraded to L4 — critical', type: 'escalation' },
    ],
    'ward-03': [
      { time: '06:30', event: 'Officer unassigned — flagged', type: 'alert' },
      { time: '07:00', event: 'Drain blockage at 60% — alert sent', type: 'alert' },
      { time: '08:00', event: 'Blockage reached 78% — escalated', type: 'escalation' },
      { time: '08:38', event: 'System auto-escalation triggered', type: 'escalation' },
    ],
    'ward-05': [
      { time: '07:00', event: 'Priya Nair on duty — patrol started', type: 'action' },
      { time: '07:30', event: 'Sector 1 partial blockage detected', type: 'alert' },
      { time: '08:05', event: 'Resident advisory issued — School Zone', type: 'action' },
      { time: '08:39', event: 'Sector 4 zero-flow escalated', type: 'escalation' },
      { time: '08:43', event: 'Barrier deployment in progress', type: 'action' },
    ],
    'ward-04': [
      { time: '07:20', event: 'Deepak Rao on duty', type: 'action' },
      { time: '08:00', event: 'Pump efficiency drop to 68%', type: 'alert' },
      { time: '08:42', event: 'Pump degradation escalated', type: 'escalation' },
    ],
    'ward-09': [
      { time: '07:45', event: 'Fatima Sheikh on duty', type: 'action' },
      { time: '08:15', event: 'Rainfall spike — 35mm/hr', type: 'alert' },
      { time: '08:39', event: 'Escalation raised — barriers requested', type: 'escalation' },
      { time: '08:51', event: 'Barriers deployed — resolved', type: 'resolution' },
    ],
  };
  if (base[wardId]) return base[wardId];
  if (risk <= 1) return [
    { time: '07:00', event: 'Routine monitoring — all clear', type: 'action' },
    { time: '08:40', event: 'Status confirmed normal', type: 'resolution' },
  ];
  return [
    { time: '07:30', event: 'Elevated rainfall detected', type: 'alert' },
    { time: '08:00', event: 'Officer patrol dispatched', type: 'action' },
    { time: '08:41', event: 'Situation stable — monitoring', type: 'action' },
  ];
}

const OFFICER_STATUSES: OfficerStatus[] = [
  { name: 'Ramesh Gupta', wardId: 'ward-11', wardName: 'Ward 11', status: 'responding', tasksOpen: 8, tasksResolved: 2, escalations: 2, lastActivity: '08:37', avgResponseMin: 6 },
  { name: 'Priya Nair', wardId: 'ward-05', wardName: 'Ward 05', status: 'responding', tasksOpen: 4, tasksResolved: 3, escalations: 2, lastActivity: '08:43', avgResponseMin: 9 },
  { name: 'Deepak Rao', wardId: 'ward-04', wardName: 'Ward 04', status: 'responding', tasksOpen: 3, tasksResolved: 2, escalations: 1, lastActivity: '08:42', avgResponseMin: 11 },
  { name: 'Fatima Sheikh', wardId: 'ward-09', wardName: 'Ward 09', status: 'responding', tasksOpen: 2, tasksResolved: 4, escalations: 1, lastActivity: '08:51', avgResponseMin: 8 },
  { name: 'Ravi Kumar', wardId: 'ward-01', wardName: 'Ward 01', status: 'on-duty', tasksOpen: 1, tasksResolved: 5, escalations: 0, lastActivity: '08:41', avgResponseMin: 7 },
  { name: 'Sunita Patil', wardId: 'ward-02', wardName: 'Ward 02', status: 'on-duty', tasksOpen: 0, tasksResolved: 3, escalations: 0, lastActivity: '08:40', avgResponseMin: 5 },
  { name: 'Mohan Singh', wardId: 'ward-06', wardName: 'Ward 06', status: 'on-duty', tasksOpen: 1, tasksResolved: 4, escalations: 0, lastActivity: '08:41', avgResponseMin: 10 },
  { name: 'Kavitha Iyer', wardId: 'ward-07', wardName: 'Ward 07', status: 'on-duty', tasksOpen: 0, tasksResolved: 6, escalations: 0, lastActivity: '08:40', avgResponseMin: 4 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const RISK_COLORS: Record<number, string> = {
  1: 'text-green-400 bg-green-500/10 border-green-500/20',
  2: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  3: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  4: 'text-red-400 bg-red-500/10 border-red-500/20',
};

const SEV_COLORS: Record<string, string> = {
  critical: 'text-red-400 bg-red-500/10 border-red-500/25',
  high: 'text-orange-400 bg-orange-500/10 border-orange-500/25',
  medium: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
};

const STATUS_COLORS: Record<string, string> = {
  open: 'text-red-400 bg-red-500/10 border-red-500/20',
  acknowledged: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  resolved: 'text-green-400 bg-green-500/10 border-green-500/20',
};

const TIMELINE_TYPE_STYLES: Record<string, string> = {
  alert: 'bg-red-500/20 border-red-500/40 text-red-400',
  escalation: 'bg-orange-500/20 border-orange-500/40 text-orange-400',
  action: 'bg-sky-500/20 border-sky-500/40 text-sky-400',
  resolution: 'bg-green-500/20 border-green-500/40 text-green-400',
};

function exportToCSV(events: EscalatedEvent[]) {
  const headers = ['ID', 'Ward', 'Title', 'Severity', 'Category', 'Escalated At', 'Escalated By', 'Status', 'Response Time (min)', 'Officer'];
  const rows = events.map((e) => [
    e.id, e.wardName, `"${e.title}"`, e.severity, e.category,
    e.escalatedAt, `"${e.escalatedBy}"`, e.status,
    e.responseTime !== null ? e.responseTime : 'N/A', `"${e.officer}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `incident_report_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function IncidentReportClient() {
  const router = useRouter();
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'acknowledged' | 'resolved'>('all');
  const [selectedWard, setSelectedWard] = useState<string>('all');
  const [expandedTimeline, setExpandedTimeline] = useState<string | null>('ward-11');

  const filteredEvents = useMemo(() => {
    return ESCALATED_EVENTS.filter((e) => {
      if (severityFilter !== 'all' && e.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (selectedWard !== 'all' && e.wardId !== selectedWard) return false;
      return true;
    });
  }, [severityFilter, statusFilter, selectedWard]);

  const stats = useMemo(() => ({
    total: ESCALATED_EVENTS.length,
    open: ESCALATED_EVENTS.filter((e) => e.status === 'open').length,
    acknowledged: ESCALATED_EVENTS.filter((e) => e.status === 'acknowledged').length,
    resolved: ESCALATED_EVENTS.filter((e) => e.status === 'resolved').length,
    avgResponse: Math.round(
      ESCALATED_EVENTS.filter((e) => e.responseTime !== null)
        .reduce((sum, e) => sum + (e.responseTime ?? 0), 0) /
      ESCALATED_EVENTS.filter((e) => e.responseTime !== null).length
    ),
  }), []);

  return (
    <div className="min-h-screen bg-[hsl(222,47%,6%)] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[hsl(222,25%,14%)] bg-[hsl(222,47%,6%)]/95 backdrop-blur-sm">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin-dashboard')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[hsl(215,20%,55%)] hover:text-white hover:bg-[hsl(222,35%,14%)] transition-all text-xs font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <div className="w-px h-4 bg-[hsl(222,25%,18%)]" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                <AlertTriangle className="w-3 h-3 text-red-400" />
              </div>
              <span className="text-sm font-semibold text-white">Incident Report</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-xs text-red-400 font-medium">{stats.open} Open</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[hsl(215,15%,40%)] hidden md:block font-mono">
              {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
            </span>
            <button
              onClick={() => exportToCSV(filteredEvents)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/25 text-sky-400 hover:bg-sky-500/25 transition-all text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-6 lg:px-8 py-6 space-y-6">

        {/* KPI Summary Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Total Escalations', value: stats.total, icon: Activity, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
            { label: 'Open', value: stats.open, icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
            { label: 'Acknowledged', value: stats.acknowledged, icon: Loader2, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
            { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
            { label: 'Avg Response', value: `${stats.avgResponse}m`, icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
          ].map((kpi) => (
            <div key={kpi.label} className={`rounded-xl border ${kpi.bg} p-4 flex items-center gap-3`}>
              <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center flex-shrink-0`}>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-white leading-none">{kpi.value}</p>
                <p className="text-xs text-[hsl(215,15%,45%)] mt-0.5">{kpi.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Left: Escalated Events Log (2/3 width) */}
          <div className="xl:col-span-2 space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-[hsl(215,15%,45%)]">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </div>
              {/* Severity */}
              <div className="flex items-center gap-1">
                {(['all', 'critical', 'high', 'medium'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSeverityFilter(s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      severityFilter === s
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,35%,14%)] border border-transparent'
                    }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
              <div className="w-px h-4 bg-[hsl(222,25%,18%)]" />
              {/* Status */}
              <div className="flex items-center gap-1">
                {(['all', 'open', 'acknowledged', 'resolved'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      statusFilter === s
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,35%,14%)] border border-transparent'
                    }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
              <div className="ml-auto text-xs text-[hsl(215,15%,40%)]">{filteredEvents.length} events</div>
            </div>

            {/* Events Table */}
            <div className="rounded-xl border border-[hsl(222,25%,14%)] bg-[hsl(222,35%,9%)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[hsl(222,25%,14%)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-red-400" />
                  <span className="text-sm font-semibold text-white">Escalated Events Log</span>
                </div>
                <span className="text-xs text-[hsl(215,15%,40%)]">Sorted by time ↓</span>
              </div>
              <div className="divide-y divide-[hsl(222,25%,12%)]">
                {filteredEvents.length === 0 ? (
                  <div className="py-12 text-center text-[hsl(215,15%,40%)] text-sm">No events match the selected filters</div>
                ) : (
                  filteredEvents.map((event) => (
                    <div key={event.id} className="px-4 py-3.5 hover:bg-[hsl(222,35%,11%)] transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${SEV_COLORS[event.severity]}`}>
                            {event.severity.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-white leading-snug">{event.title}</p>
                            <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${STATUS_COLORS[event.status]}`}>
                              {event.status === 'open' && <XCircle className="w-3 h-3" />}
                              {event.status === 'acknowledged' && <Loader2 className="w-3 h-3" />}
                              {event.status === 'resolved' && <CheckCircle2 className="w-3 h-3" />}
                              {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                            </span>
                          </div>
                          <p className="text-xs text-[hsl(215,15%,45%)] mt-1 leading-relaxed">{event.description}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-2">
                            <span className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)]">
                              <MapPin className="w-3 h-3" />{event.wardName}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)]">
                              <User className="w-3 h-3" />{event.officer}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)]">
                              <Clock className="w-3 h-3" />{event.escalatedAt}
                            </span>
                            {event.responseTime !== null ? (
                              <span className="flex items-center gap-1 text-xs text-green-400">
                                <TrendingUp className="w-3 h-3" />Response: {event.responseTime}m
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-red-400">
                                <Radio className="w-3 h-3 animate-pulse" />Awaiting response
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Officer Response Status */}
          <div className="space-y-4">
            <div className="rounded-xl border border-[hsl(222,25%,14%)] bg-[hsl(222,35%,9%)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[hsl(222,25%,14%)] flex items-center gap-2">
                <Shield className="w-4 h-4 text-sky-400" />
                <span className="text-sm font-semibold text-white">Officer Response Status</span>
              </div>
              <div className="divide-y divide-[hsl(222,25%,12%)]">
                {OFFICER_STATUSES.map((officer) => (
                  <div key={officer.name} className="px-4 py-3 hover:bg-[hsl(222,35%,11%)] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          officer.status === 'responding' ? 'bg-red-400 animate-pulse' :
                          officer.status === 'on-duty' ? 'bg-green-400' : 'bg-[hsl(215,15%,30%)]'
                        }`} />
                        <span className="text-xs font-semibold text-white">{officer.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                        officer.status === 'responding' ? 'text-red-400 bg-red-500/10 border-red-500/20' :
                        officer.status === 'on-duty'? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-[hsl(215,15%,40%)] bg-[hsl(222,25%,14%)] border-[hsl(222,25%,18%)]'
                      }`}>
                        {officer.status === 'responding' ? 'Responding' : officer.status === 'on-duty' ? 'On Duty' : 'Off Duty'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)] mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>{officer.wardName}</span>
                      <span className="mx-1">·</span>
                      <Clock className="w-3 h-3" />
                      <span>{officer.lastActivity}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="rounded-lg bg-[hsl(222,35%,12%)] px-2 py-1.5 text-center">
                        <p className="text-sm font-bold text-amber-400">{officer.tasksOpen}</p>
                        <p className="text-xs text-[hsl(215,15%,40%)] leading-none mt-0.5">Open</p>
                      </div>
                      <div className="rounded-lg bg-[hsl(222,35%,12%)] px-2 py-1.5 text-center">
                        <p className="text-sm font-bold text-green-400">{officer.tasksResolved}</p>
                        <p className="text-xs text-[hsl(215,15%,40%)] leading-none mt-0.5">Done</p>
                      </div>
                      <div className="rounded-lg bg-[hsl(222,35%,12%)] px-2 py-1.5 text-center">
                        <p className={`text-sm font-bold ${officer.escalations > 0 ? 'text-red-400' : 'text-[hsl(215,15%,50%)]'}`}>{officer.escalations}</p>
                        <p className="text-xs text-[hsl(215,15%,40%)] leading-none mt-0.5">Esc.</p>
                      </div>
                    </div>
                    {officer.avgResponseMin > 0 && (
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-[hsl(215,15%,40%)]">Avg response</span>
                        <span className="text-xs font-medium text-sky-400">{officer.avgResponseMin} min</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ward-wise Timeline */}
        <div className="rounded-xl border border-[hsl(222,25%,14%)] bg-[hsl(222,35%,9%)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[hsl(222,25%,14%)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <span className="text-sm font-semibold text-white">Ward-wise Incident Timeline</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {[
                { type: 'alert', label: 'Alert' },
                { type: 'escalation', label: 'Escalation' },
                { type: 'action', label: 'Action' },
                { type: 'resolution', label: 'Resolved' },
              ].map((t) => (
                <span key={t.type} className={`flex items-center gap-1 px-2 py-0.5 rounded-md border ${TIMELINE_TYPE_STYLES[t.type]}`}>
                  {t.label}
                </span>
              ))}
            </div>
          </div>
          <div className="divide-y divide-[hsl(222,25%,12%)]">
            {WARD_TIMELINES.map((wt) => (
              <div key={wt.wardId}>
                <button
                  onClick={() => setExpandedTimeline(expandedTimeline === wt.wardId ? null : wt.wardId)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[hsl(222,35%,11%)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${RISK_COLORS[wt.riskLevel]}`}>
                      L{wt.riskLevel}
                    </span>
                    <span className="text-sm font-medium text-white">{wt.wardName}</span>
                    <span className="text-xs text-[hsl(215,15%,40%)]">{wt.zone} Zone</span>
                    <span className="text-xs text-[hsl(215,15%,35%)]">· {wt.events.length} events</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-[hsl(215,15%,40%)] transition-transform ${expandedTimeline === wt.wardId ? 'rotate-180' : ''}`} />
                </button>
                {expandedTimeline === wt.wardId && (
                  <div className="px-4 pb-4">
                    <div className="relative pl-4 border-l border-[hsl(222,25%,18%)] space-y-3 ml-2">
                      {wt.events.map((ev, idx) => (
                        <div key={idx} className="relative flex items-start gap-3">
                          <div className={`absolute -left-[1.15rem] top-1 w-2.5 h-2.5 rounded-full border-2 ${
                            ev.type === 'escalation' ? 'bg-orange-500 border-orange-400' :
                            ev.type === 'alert' ? 'bg-red-500 border-red-400' :
                            ev.type === 'resolution'? 'bg-green-500 border-green-400' : 'bg-sky-500 border-sky-400'
                          }`} />
                          <span className="text-xs font-mono text-[hsl(215,15%,40%)] flex-shrink-0 w-10">{ev.time}</span>
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs border flex-shrink-0 ${TIMELINE_TYPE_STYLES[ev.type]}`}>
                            {ev.type}
                          </span>
                          <span className="text-xs text-[hsl(215,20%,65%)]">{ev.event}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
