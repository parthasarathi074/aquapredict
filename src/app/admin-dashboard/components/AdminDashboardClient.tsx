'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster, toast } from 'sonner';
import { getStoredUser, clearAuth } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';
import AdminTopbar from './AdminTopbar';
import AdminKPIGrid from './AdminKPIGrid';
import AdminRainfallChart from './AdminRainfallChart';
import AdminWardTable from './AdminWardTable';
import AdminOfficerPanel from './AdminOfficerPanel';
import AdminMapPanel from './AdminMapPanel';
import PlanningModePanel from './PlanningModePanel';
import TeamTrackingPanel from './TeamTrackingPanel';

export default function AdminDashboardClient() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [lastRefresh, setLastRefresh] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const user = getStoredUser();
    if (!user || user?.role !== 'ADMIN') {
      router?.replace('/login');
      return;
    }
    setAuthorized(true);
    setLastRefresh(new Date()?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  }, [router]);

  useEffect(() => {
    if (!authorized) return;
    const interval = setInterval(() => {
      setLastRefresh(new Date()?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 60000);
    return () => clearInterval(interval);
  }, [authorized]);

  // Subscribe to escalation events from officers
  useEffect(() => {
    if (!authorized || !isMounted) return;
    const supabase = createClient();
    const channel = supabase
      .channel('admin_escalation_watch')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'actions',
          filter: 'escalated=eq.true',
        },
        (payload) => {
          const action = payload.new as { title?: string; ward?: string; location?: string; escalated?: boolean };
          if (action?.escalated) {
            toast.error(`🚨 Escalation Alert — ${action?.title ?? 'Task'}`, {
              duration: 8000,
              description: `Ward: ${action?.ward ?? '—'} · ${action?.location ?? 'Unknown location'} · Priority upgraded to Critical by field officer.`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authorized, isMounted]);

  const handleLogout = () => {
    clearAuth();
    router?.replace('/login');
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[hsl(222,47%,6%)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-[hsl(215,20%,55%)] text-sm">Verifying access…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(222,47%,6%)] flex flex-col">
      <Toaster position="bottom-right" theme="dark" />
      <AdminTopbar lastRefresh={isMounted ? lastRefresh : ''} onLogout={handleLogout} activePage="overview" />

      <main className="flex-1 px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 max-w-screen-2xl mx-auto w-full space-y-6">
        {/* KPI Bento Grid */}
        <AdminKPIGrid />

        {/* Planning Mode — full width */}
        <PlanningModePanel />

        {/* Map + Rainfall Chart row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <AdminMapPanel />
          </div>
          <div>
            <AdminRainfallChart />
          </div>
        </div>

        {/* Ward Table + Team Tracking row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <AdminWardTable />
          </div>
          <div className="flex flex-col gap-6">
            <TeamTrackingPanel />
            <AdminOfficerPanel />
          </div>
        </div>
      </main>
    </div>
  );
}