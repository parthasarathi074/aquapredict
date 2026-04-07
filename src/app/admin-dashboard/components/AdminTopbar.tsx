'use client';

import React, { useState } from 'react';
import { Droplets, Bell, RefreshCw, LogOut, ChevronDown, MapPin, Settings } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

interface AdminTopbarProps {
  lastRefresh: string;
  onLogout: () => void;
  activePage?: string;
}

export default function AdminTopbar({ lastRefresh, onLogout, activePage }: AdminTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems = [
    { label: 'Overview', href: '/admin-dashboard', key: 'overview' },
    { label: 'Wards', href: '/wards', key: 'wards' },
    { label: 'Officers', href: '/officers', key: 'officers' },
    { label: 'Sensors', href: '/admin-dashboard', key: 'sensors' },
    { label: 'Incidents', href: '/incident-report', key: 'incidents' },
  ];

  const getActive = (item: typeof navItems[0]) => {
    if (activePage) return activePage === item.key;
    return pathname === item.href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[hsl(222,25%,14%)] bg-[hsl(222,47%,6%)]/95 backdrop-blur-sm">
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-8 xl:px-10 2xl:px-12 h-14 flex items-center justify-between gap-4">
        {/* Left: Logo + city */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="text-sm font-semibold text-white hidden sm:block">AquaPredict</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,18%)]">
            <MapPin className="w-3 h-3 text-sky-400" />
            <span className="text-xs font-medium text-[hsl(215,20%,75%)]">Mumbai — All Wards</span>
            <ChevronDown className="w-3 h-3 text-[hsl(215,15%,40%)]" />
          </div>
        </div>

        {/* Center: Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={`nav-${item.key}`}
              onClick={() => router.push(item.href)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                getActive(item)
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/20' :'text-[hsl(215,20%,55%)] hover:text-[hsl(215,20%,80%)] hover:bg-[hsl(222,35%,12%)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {lastRefresh && (
            <div className="hidden md:flex items-center gap-1.5 text-xs text-[hsl(215,15%,40%)]">
              <RefreshCw className="w-3 h-3" />
              <span className="font-mono">{lastRefresh}</span>
            </div>
          )}

          {/* Live indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400 font-medium">Live</span>
          </div>

          {/* Alerts bell */}
          <button className="relative p-2 rounded-lg text-[hsl(215,20%,55%)] hover:text-white hover:bg-[hsl(222,35%,14%)] transition-all duration-150">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border border-[hsl(222,47%,6%)]" />
          </button>

          {/* Settings */}
          <button className="p-2 rounded-lg text-[hsl(215,20%,55%)] hover:text-white hover:bg-[hsl(222,35%,14%)] transition-all duration-150">
            <Settings className="w-4 h-4" />
          </button>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu((v) => !v)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-[hsl(222,35%,14%)] transition-all duration-150"
            >
              <div className="w-6 h-6 rounded-full bg-purple-500/30 border border-purple-500/40 flex items-center justify-center">
                <span className="text-xs font-semibold text-purple-300">AM</span>
              </div>
              <span className="text-xs font-medium text-[hsl(215,20%,70%)] hidden sm:block">Arjun Mehta</span>
              <ChevronDown className="w-3 h-3 text-[hsl(215,15%,40%)]" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,18%)] shadow-xl shadow-black/40 py-1 z-50 fade-in">
                <div className="px-3 py-2 border-b border-[hsl(222,25%,16%)]">
                  <p className="text-xs font-semibold text-white">Arjun Mehta</p>
                  <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">Administrator</p>
                </div>
                <button
                  onClick={() => { setShowUserMenu(false); router.push('/officer-dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs text-[hsl(215,20%,60%)] hover:text-white hover:bg-[hsl(222,30%,16%)] transition-colors"
                >
                  Switch to Officer View
                </button>
                <button
                  onClick={() => { setShowUserMenu(false); onLogout(); }}
                  className="w-full text-left px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-3 h-3" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}