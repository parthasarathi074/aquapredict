'use client';

import React, { useState } from 'react';
import { Users, CheckCircle2, Clock, AlertTriangle, Zap, Droplets, Search, Shield, ChevronRight, Radio } from 'lucide-react';
import { useRealtimeActions, type DbAction } from '@/lib/useRealtimeSensors';
import Icon from '@/components/ui/AppIcon';
import OfficerWorkModal from './OfficerWorkModal';


const OFFICERS = [
  { id: 'off-001', name: 'Priya Nair', initials: 'PN', ward: 'Ward 05', wardId: 'ward-05', status: 'responding' as const, tasksOpen: 5, lastPing: '08:43', phone: '+91 98765 00001', color: 'bg-sky-500' },
  { id: 'off-002', name: 'Deepak Rao', initials: 'DR', ward: 'Ward 04', wardId: 'ward-04', status: 'responding' as const, tasksOpen: 4, lastPing: '08:41', phone: '+91 98765 00002', color: 'bg-purple-500' },
  { id: 'off-003', name: 'Ramesh Gupta', initials: 'RG', ward: 'Ward 11', wardId: 'ward-11', status: 'responding' as const, tasksOpen: 7, lastPing: '08:39', phone: '+91 98765 00003', color: 'bg-red-500' },
  { id: 'off-004', name: 'Fatima Sheikh', initials: 'FS', ward: 'Ward 09', wardId: 'ward-09', status: 'responding' as const, tasksOpen: 3, lastPing: '08:42', phone: '+91 98765 00004', color: 'bg-amber-500' },
];

const ACTION_ICONS: Record<string, React.ElementType> = {
  drain_clear: Droplets,
  pump_deploy: Zap,
  evacuation: Shield,
  inspection: Search,
  sensor_check: Search,
  barrier_setup: AlertTriangle,
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-red-400',
  assigned: 'text-amber-400',
  'in-progress': 'text-sky-400',
  resolved: 'text-green-400',
  overdue: 'text-red-400',
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high: 'text-orange-400',
  moderate: 'text-amber-400',
  low: 'text-[hsl(215,20%,50%)]',
};

function OfficerRow({ officer, onViewWork }: { officer: typeof OFFICERS[0]; onViewWork: (officer: typeof OFFICERS[0]) => void }) {
  const [expanded, setExpanded] = useState(false);
  const { actions, loading } = useRealtimeActions(officer.wardId);

  const active = actions.filter((a) => a.action_status !== 'resolved');
  const inProgress = actions.filter((a) => a.action_status === 'in-progress');
  const escalated = actions.filter((a) => a.escalated);

  return (
    <div className="border-b border-[hsl(222,25%,13%)] last:border-0">
      <div
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-[hsl(222,30%,13%)] transition-colors duration-100 text-left cursor-pointer"
      >
        {/* Avatar */}
        <div className={`relative w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${officer.color}/20 border border-[hsl(222,25%,22%)]`}>
          <span className="text-xs font-bold text-white">{officer.initials}</span>
          <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[hsl(222,35%,10%)] ${inProgress.length > 0 ? 'bg-sky-500 animate-pulse' : 'bg-green-500'}`} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <button
              onClick={(e) => { e.stopPropagation(); onViewWork(officer); }}
              className="text-sm font-semibold text-white hover:text-sky-400 hover:underline transition-colors duration-150"
              title={`View ${officer.name}'s work updates`}
            >
              {officer.name}
            </button>
            <span className="text-xs text-[hsl(215,15%,40%)]">·</span>
            <span className="text-xs text-[hsl(215,15%,40%)]">{officer.wardLabel ?? officer.ward}</span>
            {escalated.length > 0 && (
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/20 text-red-400 text-xs font-medium">
                <AlertTriangle className="w-2.5 h-2.5" />
                {escalated.length} escalated
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs">
            {loading ? (
              <span className="text-[hsl(215,15%,35%)]">Loading tasks…</span>
            ) : (
              <>
                <span className="text-sky-400 font-mono font-semibold">{inProgress.length} active</span>
                <span className="text-amber-400 font-mono">{active.length - inProgress.length} queued</span>
                <span className="text-green-400 font-mono">{actions.length - active.length} done</span>
              </>
            )}
          </div>
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-2">
          {inProgress.length > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20">
              <Radio className="w-3 h-3 text-sky-400 animate-pulse" />
              <span className="text-xs text-sky-400 font-medium">Responding</span>
            </div>
          )}
          <ChevronRight className={`w-4 h-4 text-[hsl(215,15%,35%)] transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </div>

      {/* Expanded action cards */}
      {expanded && (
        <div className="px-5 pb-4 space-y-2">
          {loading && (
            <div className="flex items-center gap-2 py-2">
              <div className="w-4 h-4 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
              <span className="text-xs text-[hsl(215,15%,40%)]">Loading action cards…</span>
            </div>
          )}
          {!loading && active.length === 0 && (
            <div className="flex items-center gap-2 py-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-xs text-green-400">All tasks completed for this ward</span>
            </div>
          )}
          {active.slice(0, 5).map((action: DbAction) => {
            const Icon = ACTION_ICONS[action.action_type] ?? AlertTriangle;
            return (
              <div
                key={action.id}
                className={`flex items-start gap-3 p-3 rounded-xl border ${
                  action.escalated
                    ? 'bg-red-500/5 border-red-500/20'
                    : action.action_status === 'in-progress' ?'bg-sky-500/5 border-sky-500/15' :'bg-[hsl(222,40%,11%)] border-[hsl(222,25%,17%)]'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-[hsl(222,35%,14%)] border border-[hsl(222,25%,20%)] flex-shrink-0 mt-0.5">
                  <Icon className={`w-3 h-3 ${PRIORITY_COLORS[action.priority]}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white leading-tight mb-1 truncate">{action.title}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-medium ${STATUS_COLORS[action.action_status]}`}>
                      {action.action_status === 'in-progress' ? 'In Progress' : action.action_status === 'assigned' ? 'Acknowledged' : 'Pending'}
                    </span>
                    {action.deadline && (
                      <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,35%)]">
                        <Clock className="w-2.5 h-2.5" />
                        <span className="font-mono">Due {action.deadline}</span>
                      </div>
                    )}
                    {action.escalated && (
                      <span className="text-xs text-red-400 font-semibold">🚨 Escalated</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {active.length > 5 && (
            <p className="text-xs text-[hsl(215,15%,40%)] pl-1">+{active.length - 5} more tasks…</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function TeamTrackingPanel() {
  const [selectedOfficer, setSelectedOfficer] = useState<typeof OFFICERS[0] | null>(null);

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">Team Tracking</h3>
          <span className="ml-auto flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20">
            <Radio className="w-2.5 h-2.5 text-sky-400 animate-pulse" />
            <span className="text-xs text-sky-400 font-medium">Live</span>
          </span>
        </div>
        <p className="text-xs text-[hsl(215,15%,40%)]">Officers responding to action cards — click name to view work updates</p>
      </div>

      {/* Officer rows */}
      <div className="divide-y divide-[hsl(222,25%,13%)]">
        {OFFICERS.map((officer) => (
          <OfficerRow key={officer.id} officer={officer} onViewWork={setSelectedOfficer} />
        ))}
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
