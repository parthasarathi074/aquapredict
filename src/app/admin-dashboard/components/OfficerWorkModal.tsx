'use client';

import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, Clock, Zap, Droplets, Search, Shield, Radio, MapPin, TrendingUp, Activity } from 'lucide-react';
import { useRealtimeActions, useRealtimeAlerts, useRealtimeSensors, type DbAction, type DbAlert, type DbDrainSensor } from '@/lib/useRealtimeSensors';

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
}

interface OfficerWorkModalProps {
  officer: Officer;
  onClose: () => void;
}

const ACTION_ICONS: Record<string, React.ElementType> = {
  drain_clear: Droplets,
  pump_deploy: Zap,
  evacuation: Shield,
  inspection: Search,
  sensor_check: Search,
  barrier_setup: AlertTriangle,
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-red-400 bg-red-500/10 border-red-500/20',
  assigned: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  'in-progress': 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  resolved: 'text-green-400 bg-green-500/10 border-green-500/20',
  overdue: 'text-red-400 bg-red-500/10 border-red-500/20',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  assigned: 'Acknowledged',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
  overdue: 'Overdue',
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high: 'text-orange-400',
  moderate: 'text-amber-400',
  low: 'text-[hsl(215,20%,50%)]',
};

const SENSOR_STATUS_COLORS: Record<string, string> = {
  clear: 'text-green-400 bg-green-500/10',
  partial: 'text-amber-400 bg-amber-500/10',
  blocked: 'text-red-400 bg-red-500/10',
  offline: 'text-[hsl(215,15%,40%)] bg-[hsl(222,30%,14%)]',
};

const OFFICER_STATUS_CONFIG = {
  'on-duty': { color: 'bg-green-500', text: 'text-green-400', label: 'On Duty' },
  'responding': { color: 'bg-sky-500 animate-pulse', text: 'text-sky-400', label: 'Responding' },
  'off-duty': { color: 'bg-[hsl(215,15%,30%)]', text: 'text-[hsl(215,15%,40%)]', label: 'Off Duty' },
};

export default function OfficerWorkModal({ officer, onClose }: OfficerWorkModalProps) {
  const { actions, loading: actionsLoading } = useRealtimeActions(officer.wardId);
  const { alerts, loading: alertsLoading } = useRealtimeAlerts();
  const { sensors, loading: sensorsLoading } = useRealtimeSensors(officer.wardId);

  const wardAlerts = alerts.filter((a: DbAlert) => a.ward === officer.wardId || a.ward === officer.ward);

  const pending = actions.filter((a: DbAction) => a.action_status === 'pending').length;
  const inProgress = actions.filter((a: DbAction) => a.action_status === 'in-progress').length;
  const resolved = actions.filter((a: DbAction) => a.action_status === 'resolved').length;
  const escalated = actions.filter((a: DbAction) => a.escalated).length;

  const clearSensors = sensors.filter((s: DbDrainSensor) => s.status === 'clear').length;
  const blockedSensors = sensors.filter((s: DbDrainSensor) => s.status === 'blocked').length;

  const cfg = OFFICER_STATUS_CONFIG[officer.status];

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-[hsl(222,25%,20%)] bg-[hsl(222,35%,9%)] shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-[hsl(222,25%,16%)] flex-shrink-0">
          <div className={`relative w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 bg-sky-500/15 border border-[hsl(222,25%,22%)]`}>
            <span className="text-sm font-bold text-white">{officer.initials}</span>
            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[hsl(222,35%,9%)] ${cfg.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{officer.name}</h2>
              <span className={`text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
              {escalated > 0 && (
                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/20 text-red-400 text-xs font-medium">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {escalated} escalated
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-[hsl(215,15%,40%)]">
              <MapPin className="w-3 h-3" />
              <span>{officer.ward}</span>
              <span>·</span>
              <Radio className="w-3 h-3" />
              <span>Last ping {officer.lastPing}</span>
              <span>·</span>
              <span>{officer.phone}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[hsl(215,20%,45%)] hover:text-white hover:bg-[hsl(222,30%,16%)] transition-all duration-150 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-px bg-[hsl(222,25%,14%)] border-b border-[hsl(222,25%,16%)] flex-shrink-0">
          {[
            { label: 'In Progress', value: inProgress, color: 'text-sky-400', icon: Activity },
            { label: 'Pending', value: pending, color: 'text-amber-400', icon: Clock },
            { label: 'Resolved', value: resolved, color: 'text-green-400', icon: CheckCircle2 },
            { label: 'Escalated', value: escalated, color: 'text-red-400', icon: AlertTriangle },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center py-3 bg-[hsl(222,35%,9%)]">
              <stat.icon className={`w-3.5 h-3.5 ${stat.color} mb-1`} />
              <span className={`text-xl font-bold font-mono tabular-nums ${stat.color}`}>{stat.value}</span>
              <span className="text-xs text-[hsl(215,15%,40%)]">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Sensor summary */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Ward Sensor Status</h3>
              <span className="ml-auto text-xs text-[hsl(215,15%,40%)]">{sensors.length} sensors</span>
            </div>
            {sensorsLoading ? (
              <div className="flex items-center gap-2 py-2">
                <div className="w-3.5 h-3.5 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
                <span className="text-xs text-[hsl(215,15%,40%)]">Loading sensors…</span>
              </div>
            ) : sensors.length === 0 ? (
              <p className="text-xs text-[hsl(215,15%,40%)] py-2">No sensor data available for this ward.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/5 border border-green-500/15">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <div>
                    <div className="text-lg font-bold font-mono text-green-400">{clearSensors}</div>
                    <div className="text-xs text-[hsl(215,15%,40%)]">Clear drains</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/5 border border-red-500/15">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <div>
                    <div className="text-lg font-bold font-mono text-red-400">{blockedSensors}</div>
                    <div className="text-xs text-[hsl(215,15%,40%)]">Blocked drains</div>
                  </div>
                </div>
              </div>
            )}
            {!sensorsLoading && sensors.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sensors.slice(0, 8).map((s: DbDrainSensor) => (
                  <span
                    key={s.id}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono border border-transparent ${SENSOR_STATUS_COLORS[s.status]}`}
                  >
                    {s.sensor_code}
                  </span>
                ))}
                {sensors.length > 8 && (
                  <span className="text-xs text-[hsl(215,15%,40%)] self-center">+{sensors.length - 8} more</span>
                )}
              </div>
            )}
          </div>

          {/* Active alerts */}
          {!alertsLoading && wardAlerts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Active Alerts</h3>
                <span className="ml-auto text-xs text-[hsl(215,15%,40%)]">{wardAlerts.length} alerts</span>
              </div>
              <div className="space-y-2">
                {wardAlerts.slice(0, 4).map((alert: DbAlert) => (
                  <div
                    key={alert.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border ${
                      alert.alert_type === 'critical' ?'bg-red-500/5 border-red-500/20'
                        : alert.alert_type === 'warning' ?'bg-amber-500/5 border-amber-500/20' :'bg-[hsl(222,40%,11%)] border-[hsl(222,25%,17%)]'
                    }`}
                  >
                    <AlertTriangle className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${
                      alert.alert_type === 'critical' ? 'text-red-400' : alert.alert_type === 'warning' ? 'text-amber-400' : 'text-sky-400'
                    }`} />
                    <p className="text-xs text-[hsl(215,20%,70%)] leading-relaxed">{alert.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action cards */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Work Updates</h3>
              <span className="ml-auto text-xs text-[hsl(215,15%,40%)]">{actions.length} total tasks</span>
            </div>
            {actionsLoading ? (
              <div className="flex items-center gap-2 py-2">
                <div className="w-3.5 h-3.5 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
                <span className="text-xs text-[hsl(215,15%,40%)]">Loading work updates…</span>
              </div>
            ) : actions.length === 0 ? (
              <div className="flex items-center gap-2 py-3">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-xs text-green-400">No active tasks for this ward</span>
              </div>
            ) : (
              <div className="space-y-2">
                {actions.map((action: DbAction) => {
                  const ActionIcon = ACTION_ICONS[action.action_type] ?? AlertTriangle;
                  const statusStyle = STATUS_COLORS[action.action_status] ?? STATUS_COLORS['pending'];
                  return (
                    <div
                      key={action.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border ${
                        action.escalated
                          ? 'bg-red-500/5 border-red-500/20'
                          : action.action_status === 'in-progress' ?'bg-sky-500/5 border-sky-500/15'
                          : action.action_status === 'resolved' ?'bg-green-500/5 border-green-500/15' :'bg-[hsl(222,40%,11%)] border-[hsl(222,25%,17%)]'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-[hsl(222,35%,14%)] border border-[hsl(222,25%,20%)] flex-shrink-0 mt-0.5">
                        <ActionIcon className={`w-3 h-3 ${PRIORITY_COLORS[action.priority]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-xs font-medium text-white leading-tight">{action.title}</p>
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-xs font-medium border flex-shrink-0 ${statusStyle}`}>
                            {STATUS_LABELS[action.action_status] ?? action.action_status}
                          </span>
                        </div>
                        {action.description && (
                          <p className="text-xs text-[hsl(215,15%,45%)] leading-relaxed mb-1">{action.description}</p>
                        )}
                        <div className="flex items-center gap-3 flex-wrap">
                          {action.location && (
                            <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,35%)]">
                              <MapPin className="w-2.5 h-2.5" />
                              <span>{action.location}</span>
                            </div>
                          )}
                          {action.deadline && (
                            <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,35%)]">
                              <Clock className="w-2.5 h-2.5" />
                              <span className="font-mono">Due {action.deadline}</span>
                            </div>
                          )}
                          <span className={`text-xs font-medium capitalize ${PRIORITY_COLORS[action.priority]}`}>
                            {action.priority}
                          </span>
                          {action.escalated && (
                            <span className="text-xs text-red-400 font-semibold">🚨 Escalated</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[hsl(222,25%,16%)] flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-[hsl(215,15%,35%)]">Live data · Updates in real-time</p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[hsl(222,30%,16%)] border border-[hsl(222,25%,22%)] text-xs text-[hsl(215,20%,60%)] hover:text-white hover:bg-[hsl(222,30%,20%)] transition-all duration-150"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
