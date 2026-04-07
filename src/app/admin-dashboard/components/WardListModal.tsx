'use client';

import React from 'react';
import { X, MapPin, User, AlertTriangle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { WARDS, type Ward } from '@/lib/mockData';

interface WardListModalProps {
  selectedWardId: string;
  onClose: () => void;
}

function RiskBadge({ level }: { level: 1 | 2 | 3 | 4 }) {
  const configs = {
    1: 'bg-green-500/15 text-green-400 border-green-500/25',
    2: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    3: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    4: 'bg-red-500/15 text-red-400 border-red-500/25',
  };
  const labels = { 1: 'L1 Low', 2: 'L2 Moderate', 3: 'L3 High', 4: 'L4 Critical' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium font-mono ${configs[level]}`}>
      {labels[level]}
    </span>
  );
}

function TrendIcon({ trend }: { trend: Ward['rainfallTrend'] }) {
  if (trend === 'rising') return <ChevronUp className="w-3 h-3 text-red-400" />;
  if (trend === 'falling') return <ChevronDown className="w-3 h-3 text-green-400" />;
  return <span className="w-3 h-3 inline-block text-center text-[hsl(215,15%,40%)] text-xs leading-none">—</span>;
}

export default function WardListModal({ selectedWardId, onClose }: WardListModalProps) {
  const zones = Array.from(new Set(WARDS.map((w) => w.zone))).sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-[hsl(222,25%,20%)] bg-[hsl(222,35%,9%)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[hsl(222,25%,16%)] flex-shrink-0">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" />
              All Wards Under Admin Control
            </h2>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">
              {WARDS.length} wards across {zones.length} zones
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,18%)] transition-all duration-150"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Zone summary pills */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-[hsl(222,25%,14%)] flex-shrink-0 flex-wrap">
          {zones.map((zone) => {
            const count = WARDS.filter((w) => w.zone === zone).length;
            return (
              <span
                key={zone}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(222,30%,14%)] border border-[hsl(222,25%,20%)] text-xs text-[hsl(215,20%,65%)]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                {zone} Zone
                <span className="text-[hsl(215,15%,40%)]">({count})</span>
              </span>
            );
          })}
        </div>

        {/* Ward list */}
        <div className="overflow-y-auto flex-1 px-4 py-3 space-y-2 scrollbar-thin">
          {zones.map((zone) => (
            <div key={zone}>
              {/* Zone header */}
              <div className="px-2 py-1.5 mb-1">
                <span className="text-xs font-semibold text-[hsl(215,15%,45%)] uppercase tracking-widest">
                  {zone} Zone
                </span>
              </div>

              {/* Wards in zone */}
              {WARDS.filter((w) => w.zone === zone).map((ward) => {
                const isSelected = ward.id === selectedWardId;
                return (
                  <div
                    key={ward.id}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-all duration-150 mb-1.5 ${
                      isSelected
                        ? 'border-sky-500/40 bg-sky-500/8' :'border-[hsl(222,25%,16%)] bg-[hsl(222,30%,11%)] hover:bg-[hsl(222,30%,13%)] hover:border-[hsl(222,25%,22%)]'
                    }`}
                  >
                    {/* Ward name + selected indicator */}
                    <div className="flex items-center gap-2 min-w-[110px]">
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0" />
                      )}
                      <div>
                        <div className={`text-sm font-semibold ${isSelected ? 'text-sky-300' : 'text-white'}`}>
                          {ward.name}
                        </div>
                        <div className="text-xs text-[hsl(215,15%,40%)]">{ward.zone} Zone</div>
                      </div>
                    </div>

                    {/* Risk badge */}
                    <div className="flex-shrink-0">
                      <RiskBadge level={ward.riskLevel} />
                    </div>

                    {/* Rainfall */}
                    <div className="flex items-center gap-1 min-w-[70px]">
                      <span className="text-xs font-mono tabular-nums text-white">{ward.rainfallMmHr}</span>
                      <span className="text-xs text-[hsl(215,15%,40%)]">mm/hr</span>
                      <TrendIcon trend={ward.rainfallTrend} />
                    </div>

                    {/* Readiness */}
                    <div className="flex items-center gap-2 min-w-[80px]">
                      <div className="flex-1 h-1.5 rounded-full bg-[hsl(222,30%,18%)] overflow-hidden w-12">
                        <div
                          className={`h-full rounded-full ${ward.readinessScore >= 75 ? 'bg-green-500' : ward.readinessScore >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${ward.readinessScore}%` }}
                        />
                      </div>
                      <span className={`text-xs font-mono font-semibold ${ward.readinessScore >= 75 ? 'text-green-400' : ward.readinessScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                        {ward.readinessScore}
                      </span>
                    </div>

                    {/* Alerts */}
                    <div className="flex items-center gap-1 min-w-[60px]">
                      {ward.activeAlerts > 0 ? (
                        <>
                          <AlertTriangle className={`w-3.5 h-3.5 ${ward.activeAlerts >= 8 ? 'text-red-400' : 'text-amber-400'}`} />
                          <span className={`text-xs font-mono ${ward.activeAlerts >= 8 ? 'text-red-400' : 'text-amber-400'}`}>
                            {ward.activeAlerts}
                          </span>
                        </>
                      ) : (
                        <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                      )}
                    </div>

                    {/* Officer */}
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <User className="w-3.5 h-3.5 text-[hsl(215,15%,40%)] flex-shrink-0" />
                      {ward.assignedOfficer ? (
                        <span className="text-xs text-[hsl(215,20%,65%)] truncate">{ward.assignedOfficer}</span>
                      ) : (
                        <span className="text-xs text-red-400">Unassigned</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[hsl(222,25%,14%)] flex-shrink-0">
          <p className="text-xs text-[hsl(215,15%,40%)]">
            <span className="text-white font-medium">{WARDS.length}</span> total wards under admin control
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[hsl(222,30%,16%)] border border-[hsl(222,25%,22%)] text-xs text-[hsl(215,20%,65%)] hover:text-white hover:bg-[hsl(222,30%,20%)] transition-all duration-150"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
