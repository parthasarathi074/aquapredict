'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

// ─── Types matching the DB schema ────────────────────────────────────────────

export interface DbDrainSensor {
  id: string;
  sensor_code: string;
  ward_id: string;
  sector_label: string;
  status: 'clear' | 'partial' | 'blocked' | 'offline';
  flow_rate: number;
  last_reading: string;
  lat: number | null;
  lng: number | null;
  updated_at: string;
}

export interface DbAlert {
  id: string;
  alert_type: 'critical' | 'warning' | 'info' | 'resolved';
  ward: string;
  message: string;
  acknowledged: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbAction {
  id: string;
  action_code: string;
  action_type: string;
  title: string;
  description: string | null;
  ward: string;
  location: string | null;
  priority: 'critical' | 'high' | 'moderate' | 'low';
  action_status: 'pending' | 'assigned' | 'in-progress' | 'resolved' | 'overdue';
  assigned_to: string | null;
  deadline: string | null;
  escalated: boolean;
  created_at: string;
  updated_at: string;
}

// ─── Sensors hook ─────────────────────────────────────────────────────────────

export function useRealtimeSensors(wardId: string) {
  const [sensors, setSensors] = useState<DbDrainSensor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSensors = useCallback(async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from('drain_sensors')
      .select('*')
      .eq('ward_id', wardId)
      .order('sensor_code', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setSensors((data as DbDrainSensor[]) ?? []);
    }
    setLoading(false);
  }, [wardId]);

  useEffect(() => {
    fetchSensors();

    const supabase = createClient();
    const channel = supabase
      .channel(`drain_sensors_${wardId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'drain_sensors',
          filter: `ward_id=eq.${wardId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setSensors((prev) => [...prev, payload.new as DbDrainSensor]);
          } else if (payload.eventType === 'UPDATE') {
            setSensors((prev) =>
              prev.map((s) =>
                s.id === (payload.new as DbDrainSensor).id
                  ? (payload.new as DbDrainSensor)
                  : s
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setSensors((prev) =>
              prev.filter((s) => s.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [wardId, fetchSensors]);

  return { sensors, loading, error };
}

// ─── Alerts hook ──────────────────────────────────────────────────────────────

export function useRealtimeAlerts(wardId: string) {
  const [alerts, setAlerts] = useState<DbAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from('alerts')
      .select('*')
      .eq('ward', wardId)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setAlerts((data as DbAlert[]) ?? []);
    }
    setLoading(false);
  }, [wardId]);

  const acknowledgeAlert = useCallback(async (id: string) => {
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('alerts')
      .update({ acknowledged: true, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (!updateError) {
      // Optimistic update — real-time will confirm
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
      );
    }
    return updateError;
  }, []);

  useEffect(() => {
    fetchAlerts();

    const supabase = createClient();
    const channel = supabase
      .channel(`alerts_${wardId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts',
          filter: `ward=eq.${wardId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setAlerts((prev) => [payload.new as DbAlert, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setAlerts((prev) =>
              prev.map((a) =>
                a.id === (payload.new as DbAlert).id
                  ? (payload.new as DbAlert)
                  : a
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setAlerts((prev) =>
              prev.filter((a) => a.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [wardId, fetchAlerts]);

  return { alerts, loading, error, acknowledgeAlert };
}

// ─── Actions hook ─────────────────────────────────────────────────────────────

export function useRealtimeActions(wardId: string) {
  const [actions, setActions] = useState<DbAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActions = useCallback(async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from('actions')
      .select('*')
      .eq('ward', wardId)
      .order('created_at', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setActions((data as DbAction[]) ?? []);
    }
    setLoading(false);
  }, [wardId]);

  const updateActionStatus = useCallback(
    async (id: string, status: DbAction['action_status']) => {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from('actions')
        .update({ action_status: status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (!updateError) {
        setActions((prev) =>
          prev.map((a) => (a.id === id ? { ...a, action_status: status } : a))
        );
      }
      return updateError;
    },
    []
  );

  const escalateAction = useCallback(
    async (id: string) => {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from('actions')
        .update({ priority: 'critical', escalated: true, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (!updateError) {
        setActions((prev) =>
          prev.map((a) =>
            a.id === id ? { ...a, priority: 'critical' as const, escalated: true } : a
          )
        );
      }
      return updateError;
    },
    []
  );

  useEffect(() => {
    fetchActions();

    const supabase = createClient();
    const channel = supabase
      .channel(`actions_${wardId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'actions',
          filter: `ward=eq.${wardId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setActions((prev) => [...prev, payload.new as DbAction]);
          } else if (payload.eventType === 'UPDATE') {
            setActions((prev) =>
              prev.map((a) =>
                a.id === (payload.new as DbAction).id
                  ? (payload.new as DbAction)
                  : a
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setActions((prev) =>
              prev.filter((a) => a.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [wardId, fetchActions]);

  return { actions, loading, error, updateActionStatus, escalateAction };
}
