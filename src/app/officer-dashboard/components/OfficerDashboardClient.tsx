'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster } from 'sonner';
import { getStoredUser, clearAuth } from '@/lib/auth';
import OfficerTopbar from './OfficerTopbar';
import OfficerKPIGrid from './OfficerKPIGrid';
import OfficerMapPanel from './OfficerMapPanel';
import OfficerActionCards from './OfficerActionCards';
import OfficerAlertFeed from './OfficerAlertFeed';
import OfficerSensorGrid from './OfficerSensorGrid';
import OfficerRainfallChart from './OfficerRainfallChart';
import OfficerFieldApp from './OfficerFieldApp';

export default function OfficerDashboardClient() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const user = getStoredUser();
    if (!user || user?.role !== 'OFFICER') {
      router?.replace('/login');
      return;
    }
    setAuthorized(true);
    setCurrentTime(new Date()?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  }, [router]);

  useEffect(() => {
    if (!authorized) return;
    const interval = setInterval(() => {
      setCurrentTime(new Date()?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(interval);
  }, [authorized]);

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
      <OfficerTopbar currentTime={currentTime} onLogout={handleLogout} />

      <main className="flex-1 px-4 lg:px-6 xl:px-8 2xl:px-10 py-5 max-w-screen-2xl mx-auto w-full">
        {/* Top: KPIs */}
        <OfficerKPIGrid />

        {/* Field App — mobile-responsive, full width on small screens */}
        <div className="mt-5">
          <OfficerFieldApp />
        </div>

        {/* Middle: Map + Alerts */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-5">
          <div className="xl:col-span-2">
            <OfficerMapPanel />
          </div>
          <div className="flex flex-col gap-5">
            <OfficerAlertFeed />
            <OfficerRainfallChart />
          </div>
        </div>

        {/* Bottom: Action Cards + Sensor Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-5">
          <OfficerActionCards />
          <OfficerSensorGrid />
        </div>
      </main>
    </div>
  );
}