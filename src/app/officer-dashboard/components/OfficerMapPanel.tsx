'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Map, Navigation } from 'lucide-react';

const LeafletOfficerMap = dynamic(() => import('./LeafletOfficerMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[hsl(222,40%,8%)] rounded-xl">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
        <p className="text-xs text-[hsl(215,15%,40%)]">Loading Ward 05 map…</p>
      </div>
    </div>
  ),
});

export default function OfficerMapPanel() {
  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-5 flex flex-col" style={{ minHeight: 420 }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Map className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Ward 05 — Live Map</h3>
          </div>
          <p className="text-xs text-[hsl(215,15%,40%)]">89 hotspots · 8 drain sensors · West Zone</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <Navigation className="w-3 h-3 text-orange-400" />
            <span className="text-xs text-orange-400 font-medium">L3 High</span>
          </div>
        </div>
      </div>
      {/* Legend */}
      <div className="flex items-center gap-4 mb-3 flex-wrap">
        {[
          { color: 'bg-red-500', label: 'Blocked drain' },
          { color: 'bg-amber-500', label: 'Partial blockage' },
          { color: 'bg-green-500', label: 'Clear' },
          { color: 'bg-[hsl(215,15%,35%)]', label: 'Sensor offline' },
          { color: 'bg-sky-500', label: 'Pump station' },
        ]?.map((item) => (
          <div key={`officer-map-legend-${item?.label}`} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${item?.color}`} />
            <span className="text-xs text-[hsl(215,15%,40%)]">{item?.label}</span>
          </div>
        ))}
      </div>
      <div className="flex-1 rounded-xl overflow-hidden" style={{ minHeight: 320 }}>
        <LeafletOfficerMap />
      </div>
    </div>
  );
}