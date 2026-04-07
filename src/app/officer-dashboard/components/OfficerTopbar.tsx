'use client';

import React, { useState } from 'react';
import { Droplets, LogOut, ChevronDown, MapPin, Radio, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface OfficerTopbarProps {
  currentTime: string;
  onLogout: () => void;
}

export default function OfficerTopbar({ currentTime, onLogout }: OfficerTopbarProps) {
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-[hsl(222,25%,14%)] bg-[hsl(222,47%,6%)]/95 backdrop-blur-sm">
      <div className="max-w-screen-2xl mx-auto px-4 lg:px-6 xl:px-8 2xl:px-10 h-14 flex items-center justify-between gap-4">
        {/* Left: Logo + Ward badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="text-sm font-semibold text-white hidden sm:block">AquaPredict</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/25">
            <MapPin className="w-3 h-3 text-orange-400" />
            <span className="text-xs font-semibold text-orange-300">Ward 05</span>
            <span className="hidden sm:inline text-xs text-orange-400/60">— West Zone</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="text-xs font-medium text-red-400">L3 High Risk</span>
          </div>
        </div>

        {/* Center: Status */}
        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,18%)]">
            <Radio className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-xs text-[hsl(215,20%,65%)]">Field Active</span>
            <span className="text-xs font-mono text-white">{currentTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">Sensors Online</span>
          </div>
        </div>

        {/* Right: User */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,18%)]">
            <Shield className="w-3 h-3 text-sky-400" />
            <span className="text-xs text-[hsl(215,15%,45%)] font-mono">OFFICER</span>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowMenu((v) => !v)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-[hsl(222,35%,14%)] transition-all duration-150"
            >
              <div className="w-6 h-6 rounded-full bg-sky-500/25 border border-sky-500/35 flex items-center justify-center">
                <span className="text-xs font-semibold text-sky-300">PN</span>
              </div>
              <span className="text-xs font-medium text-[hsl(215,20%,70%)] hidden sm:block">Priya Nair</span>
              <ChevronDown className="w-3 h-3 text-[hsl(215,15%,40%)]" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,18%)] shadow-xl shadow-black/40 py-1 z-50 fade-in">
                <div className="px-3 py-2 border-b border-[hsl(222,25%,16%)]">
                  <p className="text-xs font-semibold text-white">Priya Nair</p>
                  <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">Ward 05 Officer</p>
                </div>
                <button
                  onClick={() => { setShowMenu(false); router.push('/admin-dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs text-[hsl(215,20%,60%)] hover:text-white hover:bg-[hsl(222,30%,16%)] transition-colors"
                >
                  Switch to Admin View
                </button>
                <button
                  onClick={() => { setShowMenu(false); onLogout(); }}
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