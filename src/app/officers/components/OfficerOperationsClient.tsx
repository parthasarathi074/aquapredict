'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Users, CheckCircle, AlertTriangle, Clock, Radio, Zap, Droplets, Shield, Search, Camera, CheckCircle2, Activity, Phone, ChevronDown, ChevronRight, FileText, Upload } from 'lucide-react';
import { WARDS, WARD_05_TASKS, type ActionTask } from '@/lib/mockData';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Toaster } from 'sonner';
import OfficerWorkModal from '@/app/admin-dashboard/components/OfficerWorkModal';

interface Officer {
  id: string;
  name: string;
  initials: string;
  ward: string;
  wardId: string;
  status: 'on-duty' | 'responding' | 'off-duty';
  tasksOpen: number;
  lastPing: string;
  phone: string;
  color: string;
}

interface IncidentReport {
  id: string;
  officerId: string;
  officerName: string;
  wardId: string;
  wardName: string;
  type: 'task_complete' | 'photo_upload' | 'drain_cleared' | 'pump_deployed';
  message: string;
  timestamp: string;
  readinessImpact: number;
}

const OFFICERS: Officer[] = [
  { id: 'off-001', name: 'Priya Nair', initials: 'PN', ward: 'Ward 05', wardId: 'ward-05', status: 'responding', tasksOpen: 5, lastPing: '08:43', phone: '+91 98765 00001', color: 'bg-sky-500' },
  { id: 'off-002', name: 'Deepak Rao', initials: 'DR', ward: 'Ward 04', wardId: 'ward-04', status: 'responding', tasksOpen: 4, lastPing: '08:41', phone: '+91 98765 00002', color: 'bg-purple-500' },
  { id: 'off-003', name: 'Ramesh Gupta', initials: 'RG', ward: 'Ward 11', wardId: 'ward-11', status: 'responding', tasksOpen: 7, lastPing: '08:39', phone: '+91 98765 00003', color: 'bg-red-500' },
  { id: 'off-004', name: 'Fatima Sheikh', initials: 'FS', ward: 'Ward 09', wardId: 'ward-09', status: 'responding', tasksOpen: 3, lastPing: '08:42', phone: '+91 98765 00004', color: 'bg-amber-500' },
  { id: 'off-005', name: 'Ravi Kumar', initials: 'RK', ward: 'Ward 01', wardId: 'ward-01', status: 'on-duty', tasksOpen: 1, lastPing: '08:40', phone: '+91 98765 00005', color: 'bg-green-500' },
  { id: 'off-006', name: 'Sunita Patil', initials: 'SP', ward: 'Ward 02', wardId: 'ward-02', status: 'on-duty', tasksOpen: 0, lastPing: '08:38', phone: '+91 98765 00006', color: 'bg-teal-500' },
  { id: 'off-007', name: 'Mohan Singh', initials: 'MS', ward: 'Ward 06', wardId: 'ward-06', status: 'on-duty', tasksOpen: 1, lastPing: '08:41', phone: '+91 98765 00007', color: 'bg-indigo-500' },
  { id: 'off-008', name: 'Kavitha Iyer', initials: 'KI', ward: 'Ward 07', wardId: 'ward-07', status: 'on-duty', tasksOpen: 0, lastPing: '08:43', phone: '+91 98765 00008', color: 'bg-pink-500' },
  { id: 'off-009', name: 'Anand Verma', initials: 'AV', ward: 'Ward 08', wardId: 'ward-08', status: 'on-duty', tasksOpen: 1, lastPing: '08:39', phone: '+91 98765 00009', color: 'bg-orange-500' },
  { id: 'off-010', name: 'Suresh Pillai', initials: 'SP2', ward: 'Ward 10', wardId: 'ward-10', status: 'on-duty', tasksOpen: 0, lastPing: '08:42', phone: '+91 98765 00010', color: 'bg-cyan-500' },
  { id: 'off-011', name: 'Nalini Das', initials: 'ND', ward: 'Ward 12', wardId: 'ward-12', status: 'on-duty', tasksOpen: 0, lastPing: '08:40', phone: '+91 98765 00011', color: 'bg-violet-500' },
];

const INITIAL_REPORTS: IncidentReport[] = [
  { id: 'rep-001', officerId: 'off-001', officerName: 'Priya Nair', wardId: 'ward-05', wardName: 'Ward 05', type: 'drain_cleared', message: 'Sector 3 drain cleared — flow restored to 8.7 L/s', timestamp: '08:41', readinessImpact: +3 },
  { id: 'rep-002', officerId: 'off-002', officerName: 'Deepak Rao', wardId: 'ward-04', wardName: 'Ward 04', type: 'pump_deployed', message: 'Pump Station 1 back online — capacity at 94%', timestamp: '08:38', readinessImpact: +5 },
  { id: 'rep-003', officerId: 'off-003', officerName: 'Ramesh Gupta', wardId: 'ward-11', wardName: 'Ward 11', type: 'photo_upload', message: 'Photo uploaded: Sector 2 flooding — water level 45cm', timestamp: '08:35', readinessImpact: 0 },
  { id: 'rep-004', officerId: 'off-004', officerName: 'Fatima Sheikh', wardId: 'ward-09', wardName: 'Ward 09', type: 'task_complete', message: 'Barrier deployment confirmed at Junction B', timestamp: '08:30', readinessImpact: +2 },
];

const FLOOD_PROBABILITY_TASKS: (ActionTask & { floodProbability: number; officerName: string })[] = [
  { ...WARD_05_TASKS[0], floodProbability: 87, officerName: 'Priya Nair' },
  { ...WARD_05_TASKS[1], floodProbability: 72, officerName: 'Priya Nair' },
  { ...WARD_05_TASKS[4], floodProbability: 91, officerName: 'Priya Nair' },
  {
    id: 'task-w04-001', wardId: 'ward-04', title: 'Deploy pump at Junction A', description: 'High flood probability at Junction A. Deploy mobile pump immediately.', priority: 'critical', status: 'open', category: 'pump', location: 'Junction A, Ward 04', assignedTo: 'Deepak Rao', createdAt: '08:20', dueBy: '09:00',
    floodProbability: 87, officerName: 'Deepak Rao',
  },
  {
    id: 'task-w11-001', wardId: 'ward-11', title: 'Emergency drain clearance — Sector 1', description: 'Complete blockage. Immediate manual clearance required.', priority: 'critical', status: 'in-progress', category: 'drain', location: 'Sector 1, Ward 11', assignedTo: 'Ramesh Gupta', createdAt: '08:10', dueBy: '09:00',
    floodProbability: 94, officerName: 'Ramesh Gupta',
  },
  {
    id: 'task-w09-001', wardId: 'ward-09', title: 'Inspect degraded pump station', description: 'Pump at 61% capacity. Inspect and report fault code.', priority: 'high', status: 'acknowledged', category: 'pump', location: 'Pump Station 3, Ward 09', assignedTo: 'Fatima Sheikh', createdAt: '08:15', dueBy: '09:30',
    floodProbability: 68, officerName: 'Fatima Sheikh',
  },
];

const STATUS_CONFIG = {
  'on-duty': { dot: 'bg-green-500', text: 'text-green-400', bg: 'bg-green-500/10', label: 'On Duty' },
  'responding': { dot: 'bg-sky-500 animate-pulse', text: 'text-sky-400', bg: 'bg-sky-500/10', label: 'Responding' },
  'off-duty': { dot: 'bg-[hsl(215,15%,30%)]', text: 'text-[hsl(215,15%,40%)]', bg: 'bg-[hsl(222,30%,14%)]', label: 'Off Duty' },
};

const PRIORITY_CONFIG = {
  critical: 'bg-red-500/15 text-red-400 border-red-500/25',
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
  medium: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  low: 'bg-[hsl(222,30%,14%)] text-[hsl(215,20%,50%)] border-[hsl(222,25%,20%)]',
};

const REPORT_ICONS = {
  task_complete: CheckCircle2,
  photo_upload: Camera,
  drain_cleared: Droplets,
  pump_deployed: Zap,
};

const REPORT_COLORS = {
  task_complete: 'text-green-400 bg-green-500/10',
  photo_upload: 'text-sky-400 bg-sky-500/10',
  drain_cleared: 'text-blue-400 bg-blue-500/10',
  pump_deployed: 'text-amber-400 bg-amber-500/10',
};

function FloodProbabilityBadge({ probability }: { probability: number }) {
  const color = probability >= 85 ? 'bg-red-500/20 text-red-400 border-red-500/30' : probability >= 70 ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-bold font-mono ${color}`}>
      <Activity className="w-2.5 h-2.5" />
      {probability}% flood prob.
    </span>
  );
}

export default function OfficerOperationsClient() {
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'responding' | 'on-duty'>('all');
  const [expandedOfficer, setExpandedOfficer] = useState<string | null>(null);
  const [reports, setReports] = useState<IncidentReport[]>(INITIAL_REPORTS);
  const [wardReadiness, setWardReadiness] = useState<Record<string, number>>({});
  const [isMounted, setIsMounted] = useState(false);
  const [liveTime, setLiveTime] = useState('');

  useEffect(() => {
    setIsMounted(true);
    setLiveTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    const t = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Real-time Supabase subscription for action completions
  useEffect(() => {
    if (!isMounted) return;
    const supabase = createClient();
    const channel = supabase
      .channel('officer_ops_actions')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'actions' },
        (payload) => {
          const action = payload.new as { action_status?: string; ward?: string; title?: string; assigned_to?: string; ward_id?: string };
          if (action?.action_status === 'resolved') {
            const newReport: IncidentReport = {
              id: `rep-live-${Date.now()}`,
              officerId: 'live',
              officerName: action.assigned_to ?? 'Officer',
              wardId: action.ward_id ?? '',
              wardName: action.ward ?? 'Unknown Ward',
              type: 'task_complete',
              message: `Task completed: ${action.title ?? 'Action resolved'}`,
              timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              readinessImpact: +3,
            };
            setReports((prev) => [newReport, ...prev.slice(0, 19)]);
            // Update ward readiness
            if (action.ward_id) {
              setWardReadiness((prev) => ({
                ...prev,
                [action.ward_id!]: Math.min(100, (prev[action.ward_id!] ?? 50) + 3),
              }));
            }
            toast.success(`✅ Task completed by ${action.assigned_to ?? 'Officer'} — ${action.ward ?? 'Ward'} readiness updated`);
          }
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isMounted]);

  const handleConfirmTask = useCallback((task: typeof FLOOD_PROBABILITY_TASKS[0]) => {
    const newReport: IncidentReport = {
      id: `rep-confirm-${Date.now()}`,
      officerId: task.assignedTo,
      officerName: task.officerName,
      wardId: task.wardId,
      wardName: WARDS.find((w) => w.id === task.wardId)?.name ?? task.wardId,
      type: task.category === 'drain' ? 'drain_cleared' : task.category === 'pump' ? 'pump_deployed' : 'task_complete',
      message: `Confirmed: ${task.title}`,
      timestamp: isMounted ? new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '--:--',
      readinessImpact: task.priority === 'critical' ? +5 : task.priority === 'high' ? +3 : +1,
    };
    setReports((prev) => [newReport, ...prev.slice(0, 19)]);
    setWardReadiness((prev) => ({
      ...prev,
      [task.wardId]: Math.min(100, (prev[task.wardId] ?? WARDS.find((w) => w.id === task.wardId)?.readinessScore ?? 50) + newReport.readinessImpact),
    }));
    toast.success(`✅ Task confirmed — ${newReport.wardName} readiness +${newReport.readinessImpact}`);
  }, [isMounted]);

  const filteredOfficers = OFFICERS.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch = o.name.toLowerCase().includes(q) || o.ward.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const responding = OFFICERS.filter((o) => o.status === 'responding').length;
  const onDuty = OFFICERS.filter((o) => o.status === 'on-duty').length;
  const totalTasks = OFFICERS.reduce((s, o) => s + o.tasksOpen, 0);

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" theme="dark" />

      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            Officer Operations
          </h1>
          <p className="text-sm text-[hsl(215,20%,50%)] mt-1">
            {OFFICERS.length} active officers · {WARDS.length} wards covered · Mumbai
          </p>
        </div>
        {isMounted && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400 font-medium">Live</span>
            </div>
            <span className="text-xs font-mono text-[hsl(215,15%,40%)]">{liveTime}</span>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Responding', value: responding, color: 'text-sky-400', icon: Radio },
          { label: 'On Duty', value: onDuty, color: 'text-green-400', icon: CheckCircle },
          { label: 'Open Tasks', value: totalTasks, color: 'text-amber-400', icon: Clock },
          { label: 'Reports Today', value: reports.length, color: 'text-purple-400', icon: FileText },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-[hsl(215,15%,40%)] uppercase tracking-wider">{kpi.label}</p>
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
            </div>
            <span className={`text-2xl font-bold font-mono tabular-nums ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </div>

      {/* Main Grid: Officer Table + Action Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Officer Tracking Table */}
        <div className="xl:col-span-2 rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
          <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Officer Tracking</h2>
              <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">{filteredOfficers.length} officers · click name to view work</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[hsl(215,15%,35%)]" />
                <input
                  type="text"
                  placeholder="Search officers…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-[hsl(222,30%,14%)] border border-[hsl(222,25%,20%)] text-xs text-white placeholder:text-[hsl(215,15%,35%)] focus:outline-none focus:border-sky-500/50 w-36 transition-all duration-150"
                />
              </div>
              <div className="flex gap-1">
                {(['all', 'responding', 'on-duty'] as const).map((f) => (
                  <button
                    key={`filter-${f}`}
                    onClick={() => setStatusFilter(f)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                      statusFilter === f
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
                    }`}
                  >
                    {f === 'all' ? 'All' : f === 'responding' ? 'Responding' : 'On Duty'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-[hsl(222,25%,14%)]">
                  <th className="px-5 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Officer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Ward</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Tasks</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Readiness</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[hsl(215,15%,40%)] uppercase tracking-wider">Last Ping</th>
                  <th className="px-4 py-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(222,25%,13%)]">
                {filteredOfficers.map((officer) => {
                  const cfg = STATUS_CONFIG[officer.status];
                  const ward = WARDS.find((w) => w.id === officer.wardId);
                  const readiness = wardReadiness[officer.wardId] ?? ward?.readinessScore ?? 0;
                  const readinessColor = readiness >= 75 ? 'text-green-400' : readiness >= 50 ? 'text-amber-400' : 'text-red-400';
                  const isExpanded = expandedOfficer === officer.id;

                  return (
                    <React.Fragment key={`officer-row-${officer.id}`}>
                      <tr className="group hover:bg-[hsl(222,30%,13%)] transition-colors duration-100">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className={`relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${officer.color}/20 border border-[hsl(222,25%,22%)]`}>
                              <span className="text-xs font-bold text-white">{officer.initials}</span>
                              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[hsl(222,35%,10%)] ${cfg.dot}`} />
                            </div>
                            <button
                              onClick={() => setSelectedOfficer(officer)}
                              className="text-sm font-medium text-white hover:text-sky-400 hover:underline transition-colors duration-150 text-left"
                            >
                              {officer.name}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-[hsl(215,20%,65%)]">{officer.ward}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg ${cfg.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            <span className={`text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {officer.tasksOpen > 0 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">{officer.tasksOpen}</span>
                          ) : (
                            <span className="text-xs text-green-400 font-medium">Clear</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden">
                              <div className={`h-full rounded-full ${readiness >= 75 ? 'bg-green-500' : readiness >= 50 ? 'bg-amber-500' : 'bg-red-500'} transition-all duration-500`} style={{ width: `${readiness}%` }} />
                            </div>
                            <span className={`text-xs font-mono font-semibold ${readinessColor}`}>{readiness}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-mono text-[hsl(215,15%,40%)]">{officer.lastPing}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                            <button
                              onClick={() => setExpandedOfficer(isExpanded ? null : officer.id)}
                              className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-sky-400 hover:bg-sky-500/10 transition-all duration-150"
                              title="Expand tasks"
                            >
                              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => toast.success(`Calling ${officer.name} — ${officer.phone}`)}
                              className="p-1.5 rounded-lg text-[hsl(215,20%,50%)] hover:text-green-400 hover:bg-green-500/10 transition-all duration-150"
                              title={`Call ${officer.name}`}
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`officer-expanded-${officer.id}`}>
                          <td colSpan={7} className="px-5 py-3 bg-[hsl(222,30%,12%)]">
                            <div className="text-xs text-[hsl(215,20%,55%)] space-y-1.5">
                              <p className="font-semibold text-white mb-2">Active tasks for {officer.name} — {officer.ward}</p>
                              {FLOOD_PROBABILITY_TASKS.filter((t) => t.officerName === officer.name).length > 0 ? (
                                FLOOD_PROBABILITY_TASKS.filter((t) => t.officerName === officer.name).map((t) => (
                                  <div key={`expanded-task-${t.id}`} className="flex items-center justify-between gap-3 py-1.5 border-b border-[hsl(222,25%,16%)] last:border-0">
                                    <span className="text-[hsl(215,20%,65%)]">{t.title}</span>
                                    <FloodProbabilityBadge probability={t.floodProbability} />
                                  </div>
                                ))
                              ) : (
                                <p className="text-[hsl(215,15%,35%)]">No active high-priority tasks</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Card Queue */}
        <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
          <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Live Action Queue</h2>
                <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">{FLOOD_PROBABILITY_TASKS.length} active cards</p>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20">
                <AlertTriangle className="w-3 h-3 text-red-400" />
                <span className="text-xs text-red-400 font-medium">{FLOOD_PROBABILITY_TASKS.filter((t) => t.floodProbability >= 85).length} critical</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-[hsl(222,25%,13%)]" style={{ maxHeight: 480 }}>
            {FLOOD_PROBABILITY_TASKS.sort((a, b) => b.floodProbability - a.floodProbability).map((task) => {
              const CategoryIcon = task.category === 'drain' ? Droplets : task.category === 'pump' ? Zap : task.category === 'evacuation' ? Shield : AlertTriangle;
              return (
                <div key={`action-card-${task.id}`} className="p-4 hover:bg-[hsl(222,30%,13%)] transition-colors duration-100">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${task.floodProbability >= 85 ? 'bg-red-500/15' : 'bg-amber-500/15'}`}>
                        <CategoryIcon className={`w-3.5 h-3.5 ${task.floodProbability >= 85 ? 'text-red-400' : 'text-amber-400'}`} />
                      </div>
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-xs font-medium ${PRIORITY_CONFIG[task.priority]}`}>
                        {task.priority}
                      </span>
                    </div>
                    <FloodProbabilityBadge probability={task.floodProbability} />
                  </div>

                  <p className="text-xs font-semibold text-white mb-1 leading-snug">{task.title}</p>
                  <p className="text-xs text-[hsl(215,15%,40%)] mb-2">{task.location}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[hsl(215,20%,55%)]">{task.officerName}</span>
                    <button
                      onClick={() => handleConfirmTask(task)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium hover:bg-green-500/20 transition-all duration-150"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Confirm
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Incident Reports Feed */}
      <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
        <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              Incident Reports Feed
            </h2>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">Officer confirmations & ground-truth updates · dynamically updates ward readiness</p>
          </div>
          <button
            onClick={() => toast.info('Photo upload feature — officers submit via field app')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium hover:bg-purple-500/20 transition-all duration-150"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Photo
          </button>
        </div>

        <div className="divide-y divide-[hsl(222,25%,13%)]">
          {reports.map((report) => {
            const ReportIcon = REPORT_ICONS[report.type];
            const iconColor = REPORT_COLORS[report.type];
            return (
              <div key={`report-${report.id}`} className="flex items-start gap-3 px-5 py-3.5 hover:bg-[hsl(222,30%,13%)] transition-colors duration-100">
                <div className={`p-2 rounded-xl flex-shrink-0 ${iconColor}`}>
                  <ReportIcon className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-white">{report.officerName}</span>
                    <span className="text-xs text-[hsl(215,15%,40%)]">·</span>
                    <span className="text-xs text-[hsl(215,20%,55%)]">{report.wardName}</span>
                    {report.readinessImpact > 0 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold">
                        +{report.readinessImpact} readiness
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[hsl(215,20%,60%)]">{report.message}</p>
                </div>
                <span className="text-xs font-mono text-[hsl(215,15%,35%)] flex-shrink-0">{report.timestamp}</span>
              </div>
            );
          })}
          {reports.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="w-8 h-8 text-[hsl(215,15%,30%)] mb-2" />
              <p className="text-sm text-[hsl(215,20%,50%)]">No reports yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Officer Work Modal */}
      {selectedOfficer && (
        <OfficerWorkModal
          officer={selectedOfficer}
          onClose={() => setSelectedOfficer(null)}
        />
      )}
    </div>
  );
}
