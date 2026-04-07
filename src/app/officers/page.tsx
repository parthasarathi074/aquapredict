'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser, clearAuth } from '@/lib/auth';
import AdminTopbar from '@/app/admin-dashboard/components/AdminTopbar';
import OfficerOperationsClient from './components/OfficerOperationsClient';

export default function OfficersPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [lastRefresh, setLastRefresh] = useState('');

  useEffect(() => {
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
      <AdminTopbar lastRefresh={lastRefresh} onLogout={handleLogout} activePage="officers" />
      <main className="flex-1 px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 max-w-screen-2xl mx-auto w-full">
        <OfficerOperationsClient />
      </main>
    </div>
  );
}
