'use client';

import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { WARD_05_RAINFALL_24H } from '@/lib/mockData';
import { CloudRain } from 'lucide-react';

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,20%)] rounded-xl px-3 py-2.5 shadow-xl">
      <p className="text-xs text-[hsl(215,15%,45%)] mb-1.5 font-mono">{label} IST</p>
      {payload.map((entry) => (
        <div key={`ward05-tt-${entry.name}`} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[hsl(215,20%,65%)]">{entry.name}:</span>
          <span className="font-semibold font-mono tabular-nums text-white">{entry.value.toFixed(1)} mm/hr</span>
        </div>
      ))}
    </div>
  );
}

export default function OfficerRainfallChart() {
  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">Rainfall — Ward 05</h3>
        </div>
        <span className="text-xs font-mono text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full">
          41.2 mm/hr now
        </span>
      </div>

      <div style={{ height: 140 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={WARD_05_RAINFALL_24H} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
            <defs>
              <linearGradient id="gradW05Actual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(199,89%,48%)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="hsl(199,89%,48%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradW05Forecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(38,92%,50%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(38,92%,50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222,25%,16%)" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 9, fill: 'hsl(215,15%,38%)', fontFamily: 'IBM Plex Mono' }}
              tickLine={false}
              axisLine={false}
              interval={3}
            />
            <YAxis
              tick={{ fontSize: 9, fill: 'hsl(215,15%,38%)', fontFamily: 'IBM Plex Mono' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={35} stroke="hsl(38,92%,50%)" strokeDasharray="4 4" strokeOpacity={0.4} strokeWidth={1} />
            <ReferenceLine y={50} stroke="hsl(0,84%,60%)" strokeDasharray="4 4" strokeOpacity={0.4} strokeWidth={1} />
            <Area
              type="monotone"
              dataKey="mmHr"
              name="Actual"
              stroke="hsl(199,89%,48%)"
              strokeWidth={2}
              fill="url(#gradW05Actual)"
              dot={false}
              activeDot={{ r: 3, fill: 'hsl(199,89%,48%)' }}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              name="Forecast"
              stroke="hsl(38,92%,50%)"
              strokeWidth={1.5}
              strokeDasharray="5 3"
              fill="url(#gradW05Forecast)"
              dot={false}
              activeDot={{ r: 3, fill: 'hsl(38,92%,50%)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-sky-500 rounded" />
          <span className="text-xs text-[hsl(215,15%,40%)]">Actual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-amber-500 rounded" style={{ borderTop: '1px dashed' }} />
          <span className="text-xs text-[hsl(215,15%,40%)]">IMD Forecast</span>
        </div>
        <div className="ml-auto text-xs text-red-400 font-medium">Peak 19:00 IST</div>
      </div>
    </div>
  );
}