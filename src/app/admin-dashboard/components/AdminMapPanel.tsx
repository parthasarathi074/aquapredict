'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Map, Layers, ZoomIn, RefreshCw } from 'lucide-react';

// Dynamic import with ssr: false to avoid hydration errors
const LeafletMap = dynamic(() => import('./LeafletAdminMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[hsl(222,40%,8%)] rounded-xl">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
        <p className="text-xs text-[hsl(215,15%,40%)]">Loading city map…</p>
      </div>
    </div>
  ),
});

export default function AdminMapPanel() {
  const [activeLayer, setActiveLayer] = useState<'hotspots' | 'rainfall' | 'wards'>('hotspots');

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-5 flex flex-col" style={{ minHeight: 480 }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Map className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">City Flood Risk Map</h3>
          </div>
          <p className="text-xs text-[hsl(215,15%,40%)]">2,647 hotspots · 12 wards · Live sensor overlay</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-[hsl(222,25%,20%)] overflow-hidden">
            {(['hotspots', 'rainfall', 'wards'] as const).map((layer) => (
              <button
                key={`layer-${layer}`}
                onClick={() => setActiveLayer(layer)}
                className={`px-3 py-1.5 text-xs font-medium transition-all duration-150 capitalize ${
                  activeLayer === layer
                    ? 'bg-sky-500/20 text-sky-400' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>
          <button className="p-2 rounded-lg border border-[hsl(222,25%,20%)] text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)] transition-all duration-150">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Map legend */}
      <div className="flex items-center gap-4 mb-3">
        {[
          { color: 'bg-green-500', label: 'L1 Low' },
          { color: 'bg-amber-500', label: 'L2 Moderate' },
          { color: 'bg-orange-500', label: 'L3 High' },
          { color: 'bg-red-500', label: 'L4 Critical' },
        ].map((item) => (
          <div key={`map-legend-${item.label}`} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
            <span className="text-xs text-[hsl(215,15%,40%)]">{item.label}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5">
          <Layers className="w-3 h-3 text-[hsl(215,15%,40%)]" />
          <span className="text-xs text-[hsl(215,15%,40%)]">RainViewer overlay</span>
        </div>
      </div>

      {/* Map container */}
      <div className="flex-1 rounded-xl overflow-hidden relative" style={{ minHeight: 360 }}>
        <LeafletMap activeLayer={activeLayer} />
        {/* Zoom hint */}
        <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[hsl(222,40%,8%)]/90 border border-[hsl(222,25%,18%)] backdrop-blur-sm">
            <ZoomIn className="w-3 h-3 text-[hsl(215,15%,40%)]" />
            <span className="text-xs text-[hsl(215,15%,40%)]">Click ward to zoom</span>
          </div>
        </div>
      </div>
    </div>
  );
}