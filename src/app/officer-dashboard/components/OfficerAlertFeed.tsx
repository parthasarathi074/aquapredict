'use client';

import React from 'react';
import { Bell, AlertTriangle, Radio, CloudRain, CheckCircle, ChevronRight } from 'lucide-react';
import { useRealtimeAlerts, type DbAlert } from '@/lib/useRealtimeSensors';
import { toast } from 'sonner';

const ALERT_TYPE_ICONS = {
  critical: CloudRain,
  warning: AlertTriangle,
  info: Radio,
  resolved: CheckCircle,
};

const SEVERITY_CONFIG = {
  critical: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', dot: 'bg-red-400' },
  warning: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', dot: 'bg-orange-400' },
  info: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', dot: 'bg-amber-400' },
  resolved: { text: 'text-[hsl(215,20%,55%)]', bg: 'bg-[hsl(222,30%,14%)]', border: 'border-[hsl(222,25%,20%)]', dot: 'bg-[hsl(215,15%,40%)]' },
};

export default function OfficerAlertFeed() {
  const { alerts, loading, acknowledgeAlert } = useRealtimeAlerts('ward-05');

  const handleAcknowledge = async (id: string) => {
    const err = await acknowledgeAlert(id);
    if (!err) {
      toast.success('Alert acknowledged');
    } else {
      toast.error('Failed to acknowledge alert');
    }
  };

  const handleEscalate = (alert: DbAlert) => {
    toast.warning(`Alert escalated to Admin: ${alert.message.substring(0, 50)}…`);
  };

  const unacked = alerts?.filter((a) => !a?.acknowledged)?.length ?? 0;

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">Live Alerts</h3>
          {unacked > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold">
              {unacked}
            </span>
          )}
        </div>
        <span className="text-xs text-[hsl(215,15%,40%)] font-mono">Ward 05</span>
      </div>

      {/* Alert list */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="divide-y divide-[hsl(222,25%,13%)]">
          {alerts?.map((alert) => {
            const alertTypeKey = (alert?.alert_type ?? 'info') as keyof typeof SEVERITY_CONFIG;
            const cfg = SEVERITY_CONFIG?.[alertTypeKey] ?? SEVERITY_CONFIG.info;
            const AlertIcon = ALERT_TYPE_ICONS?.[alertTypeKey] ?? AlertTriangle;
            return (
              <div
                key={`alert-item-${alert?.id}`}
                className={`flex items-start gap-3 px-4 py-3 transition-colors duration-100 ${
                  !alert?.acknowledged ? 'hover:bg-[hsl(222,30%,13%)]' : 'opacity-60'
                }`}
              >
                {/* Icon */}
                <div className={`mt-0.5 p-1.5 rounded-lg flex-shrink-0 ${cfg?.bg} border ${cfg?.border}`}>
                  <AlertIcon className={`w-3 h-3 ${cfg?.text}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1 ${alert?.acknowledged ? 'bg-[hsl(215,15%,30%)]' : cfg?.dot + (alert?.alert_type === 'critical' ? ' animate-pulse' : '')}`} />
                    <p className="text-xs text-[hsl(215,20%,70%)] leading-relaxed">{alert?.message}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-3.5">
                    <span className="text-xs font-mono text-[hsl(215,15%,35%)]">
                      {new Date(alert?.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
                    </span>
                    {alert?.acknowledged && (
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <CheckCircle className="w-3 h-3" />
                        Acknowledged
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {!alert?.acknowledged && (
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleAcknowledge(alert?.id)}
                      className="p-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 transition-all duration-150"
                      title="Acknowledge this alert"
                    >
                      <CheckCircle className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleEscalate(alert)}
                      className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all duration-150"
                      title="Escalate to Admin"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}