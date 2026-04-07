'use client';

import React, { useState } from 'react';
import { CheckSquare, Clock, AlertTriangle, Droplets, Zap, Users, Search, ChevronDown, Loader2, ArrowUpCircle } from 'lucide-react';
import { useRealtimeActions, type DbAction } from '@/lib/useRealtimeSensors';
import { toast } from 'sonner';

const PRIORITY_CONFIG = {
  critical: { text: 'text-red-400', bg: 'bg-red-500/15', border: 'border-red-500/25', label: 'Critical' },
  high: { text: 'text-orange-400', bg: 'bg-orange-500/15', border: 'border-orange-500/25', label: 'High' },
  moderate: { text: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/25', label: 'Medium' },
  low: { text: 'text-[hsl(215,20%,55%)]', bg: 'bg-[hsl(222,30%,14%)]', border: 'border-[hsl(222,25%,20%)]', label: 'Low' },
};

const STATUS_CONFIG = {
  pending: { text: 'text-red-400', bg: 'bg-red-500/10', label: 'Open' },
  assigned: { text: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Acknowledged' },
  'in-progress': { text: 'text-sky-400', bg: 'bg-sky-500/10', label: 'In Progress' },
  resolved: { text: 'text-green-400', bg: 'bg-green-500/10', label: 'Completed' },
  overdue: { text: 'text-red-400', bg: 'bg-red-500/10', label: 'Overdue' },
};

const ACTION_TYPE_ICONS: Record<string, React.ElementType> = {
  drain_clear: Droplets,
  pump_deploy: Zap,
  evacuation: Users,
  inspection: Search,
  sensor_check: Search,
  barrier_setup: AlertTriangle,
};

function TaskCard({
  action,
  onStatusChange,
  onEscalate,
}: {
  action: DbAction;
  onStatusChange: (id: string, status: DbAction['action_status']) => Promise<unknown>;
  onEscalate: (id: string, title: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [escalating, setEscalating] = useState(false);

  const priorityKey = (action?.priority ?? 'low') as keyof typeof PRIORITY_CONFIG;
  const statusKey = (action?.action_status ?? 'pending') as keyof typeof STATUS_CONFIG;
  const priorityCfg = PRIORITY_CONFIG?.[priorityKey] ?? PRIORITY_CONFIG.low;
  const statusCfg = STATUS_CONFIG?.[statusKey] ?? STATUS_CONFIG.pending;
  const CategoryIcon = ACTION_TYPE_ICONS?.[action?.action_type] ?? AlertTriangle;

  const isCompleted = action?.action_status === 'resolved';

  const handleAcknowledge = async () => {
    if (action?.action_status !== 'pending') return;
    setUpdating(true);
    await onStatusChange(action?.id, 'assigned');
    toast.success(`Task acknowledged: ${action?.title?.substring(0, 40)}…`);
    setUpdating(false);
  };

  const handleStartWork = async () => {
    if (action?.action_status !== 'assigned') return;
    setUpdating(true);
    await onStatusChange(action?.id, 'in-progress');
    toast.success(`Started: ${action?.title?.substring(0, 40)}…`);
    setUpdating(false);
  };

  const handleComplete = async () => {
    if (action?.action_status !== 'in-progress') return;
    setUpdating(true);
    await onStatusChange(action?.id, 'resolved');
    toast.success(`Task completed! Ward readiness updated.`);
    setUpdating(false);
  };

  const handleEscalate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (action?.escalated || action?.priority === 'critical') return;
    setEscalating(true);
    await onEscalate(action?.id, action?.title ?? '');
    setEscalating(false);
  };

  return (
    <div
      className={`rounded-xl border transition-all duration-200 ${
        isCompleted
          ? 'border-[hsl(222,25%,16%)] bg-[hsl(222,35%,9%)] opacity-60'
          : action?.priority === 'critical' ?'border-red-500/20 bg-red-500/5'
          : action?.priority === 'high' ?'border-orange-500/20 bg-orange-500/5' :'border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)]'
      }`}
    >
      {/* Card header */}
      <div
        className="flex items-start gap-3 p-4 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Category icon */}
        <div className={`mt-0.5 p-2 rounded-lg flex-shrink-0 ${priorityCfg?.bg} border ${priorityCfg?.border}`}>
          <CategoryIcon className={`w-3.5 h-3.5 ${priorityCfg?.text}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h4 className={`text-sm font-semibold leading-tight ${isCompleted ? 'line-through text-[hsl(215,15%,40%)]' : 'text-white'}`}>
              {action?.title}
            </h4>
            <ChevronDown
              className={`w-4 h-4 text-[hsl(215,15%,40%)] flex-shrink-0 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${priorityCfg?.bg} ${priorityCfg?.border} ${priorityCfg?.text}`}>
              {priorityCfg?.label}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${statusCfg?.bg} ${statusCfg?.text}`}>
              {statusCfg?.label}
            </span>
            {action?.deadline && (
              <div className="flex items-center gap-1 text-xs text-[hsl(215,15%,40%)]">
                <Clock className="w-3 h-3" />
                <span className="font-mono">Due {action?.deadline}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 fade-in">
          <div className="pt-3 border-t border-[hsl(222,25%,15%)]">
            {action?.description && (
              <p className="text-xs text-[hsl(215,20%,60%)] leading-relaxed mb-3">{action?.description}</p>
            )}
            {action?.location && (
              <div className="flex items-center gap-1.5 text-xs text-[hsl(215,15%,40%)] mb-4">
                <Search className="w-3 h-3" />
                <span>{action?.location}</span>
              </div>
            )}

            {/* Action buttons */}
            {!isCompleted && (
              <div className="flex gap-2 flex-wrap">
                {action?.action_status === 'pending' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleAcknowledge(); }}
                    disabled={updating}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/25 text-amber-400 text-xs font-medium hover:bg-amber-500/25 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                  >
                    {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckSquare className="w-3 h-3" />}
                    Acknowledge
                  </button>
                )}
                {action?.action_status === 'assigned' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStartWork(); }}
                    disabled={updating}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/25 text-sky-400 text-xs font-medium hover:bg-sky-500/25 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                  >
                    {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                    Start Work
                  </button>
                )}
                {action?.action_status === 'in-progress' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleComplete(); }}
                    disabled={updating}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/15 border border-green-500/25 text-green-400 text-xs font-medium hover:bg-green-500/25 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                  >
                    {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckSquare className="w-3 h-3" />}
                    Mark Complete
                  </button>
                )}
                {/* Escalation button — shown for non-critical, non-resolved tasks */}
                {action?.priority !== 'critical' && !action?.escalated && (
                  <button
                    onClick={handleEscalate}
                    disabled={escalating}
                    title="Escalate to Admin — marks this task as Critical priority"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                  >
                    {escalating ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowUpCircle className="w-3 h-3" />}
                    Escalate
                  </button>
                )}
                {action?.escalated && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium opacity-60 cursor-default">
                    <ArrowUpCircle className="w-3 h-3" />
                    Escalated
                  </span>
                )}
              </div>
            )}

            {isCompleted && (
              <div className="flex items-center gap-1.5 text-xs text-green-400">
                <CheckSquare className="w-3 h-3" />
                <span>Completed successfully</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OfficerActionCards() {
  const { actions, loading, updateActionStatus, escalateAction } = useRealtimeActions('ward-05');
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'resolved'>('all');

  const filtered = actions?.filter((t) =>
    filter === 'all' ? true : t?.action_status === filter
  ) ?? [];

  const openCount = actions?.filter((t) => t?.action_status === 'pending')?.length ?? 0;
  const inProgressCount = actions?.filter((t) => t?.action_status === 'in-progress')?.length ?? 0;
  const completedCount = actions?.filter((t) => t?.action_status === 'resolved')?.length ?? 0;

  const handleEscalate = async (id: string, title: string) => {
    const err = await escalateAction(id);
    if (!err) {
      toast.error(`🚨 Escalated to Admin: ${title?.substring(0, 45)}…`, {
        duration: 5000,
        description: 'Priority upgraded to Critical. Admin has been notified.',
      });
    } else {
      toast.error('Escalation failed. Please try again.');
    }
  };

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Action Cards — Ward 05</h3>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">Tap a card to expand and action</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-red-400 font-mono font-semibold">{openCount} open</span>
            <span className="text-sky-400 font-mono font-semibold">{inProgressCount} active</span>
            <span className="text-green-400 font-mono font-semibold">{completedCount} done</span>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1">
          {(['all', 'pending', 'in-progress', 'resolved'] as const).map((f) => (
            <button
              key={`task-filter-${f}`}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
                filter === f
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/25' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
              }`}
            >
              {f === 'all' ? 'All' : f === 'in-progress' ? 'In Progress' : f === 'pending' ? 'Open' : 'Completed'}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3" style={{ maxHeight: 520 }}>
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckSquare className="w-8 h-8 text-[hsl(215,15%,30%)] mb-3" />
            <p className="text-sm font-medium text-[hsl(215,20%,55%)]">No tasks in this category</p>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-1">All tasks for Ward 05 have been addressed</p>
          </div>
        ) : (
          filtered?.map((action) => (
            <TaskCard
              key={`action-card-${action?.id}`}
              action={action}
              onStatusChange={updateActionStatus}
              onEscalate={handleEscalate}
            />
          ))
        )}
      </div>
    </div>
  );
}