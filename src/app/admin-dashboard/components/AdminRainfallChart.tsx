'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,  } from 'recharts';
import { CITY_RAINFALL_24H } from '@/lib/mockData';
import { CloudRain } from 'lucide-react';

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[hsl(222,35%,12%)] border border-[hsl(222,25%,20%)] rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs text-[hsl(215,15%,45%)] mb-2 font-mono">{label} IST</p>
      {payload.map((entry) => (
        <div key={`tt-${entry.name}`} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[hsl(215,20%,65%)]">{entry.name}:</span>
          <span className="font-semibold font-mono tabular-nums text-white">{entry.value.toFixed(1)} mm/hr</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminRainfallChart() {
  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <CloudRain className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">24-Hour Rainfall Trend</h3>
          </div>
          <p className="text-xs text-[hsl(215,15%,40%)]">City average · Actual vs IMD Forecast</p>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium">Today</span>
      </div>

      {/* Threshold legend */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-0.5 bg-amber-500/60 rounded" />
          <span className="text-xs text-[hsl(215,15%,40%)]">Heavy (35mm/hr)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-0.5 bg-red-500/60 rounded" />
          <span className="text-xs text-[hsl(215,15%,40%)]">Extreme (50mm/hr)</span>
        </div>
      </div>

      <div className="flex-1 min-h-0" style={{ minHeight: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={CITY_RAINFALL_24H} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(199,89%,48%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(199,89%,48%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(38,92%,50%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(38,92%,50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222,25%,16%)" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: 'hsl(215,15%,40%)', fontFamily: 'IBM Plex Mono' }}
              tickLine={false}
              axisLine={false}
              interval={3}
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'hsl(215,15%,40%)', fontFamily: 'IBM Plex Mono' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={35} stroke="hsl(38,92%,50%)" strokeDasharray="4 4" strokeOpacity={0.5} strokeWidth={1} />
            <ReferenceLine y={50} stroke="hsl(0,84%,60%)" strokeDasharray="4 4" strokeOpacity={0.5} strokeWidth={1} />
            <Area
              type="monotone"
              dataKey="mmHr"
              name="Actual"
              stroke="hsl(199,89%,48%)"
              strokeWidth={2}
              fill="url(#gradActual)"
              dot={false}
              activeDot={{ r: 4, fill: 'hsl(199,89%,48%)' }}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              name="Forecast"
              stroke="hsl(38,92%,50%)"
              strokeWidth={1.5}
              strokeDasharray="5 3"
              fill="url(#gradForecast)"
              dot={false}
              activeDot={{ r: 3, fill: 'hsl(38,92%,50%)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}