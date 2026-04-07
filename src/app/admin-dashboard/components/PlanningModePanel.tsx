'use client';

import React, { useState, useCallback } from 'react';
import { Leaf, Plus, Trash2, RefreshCw, TreePine, Waves, BarChart3, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { WARDS } from '@/lib/mockData';
import Icon from '@/components/ui/AppIcon';


interface GreenInfraItem {
  id: string;
  type: 'park' | 'permeable_surface' | 'rain_garden' | 'bioswale';
  wardId: string;
  areaM2: number;
  absorptionRate: number; // mm/hr absorbed
}

const GI_TYPES = {
  park: { label: 'Urban Park', icon: TreePine, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', absorptionPerM2: 0.0008, description: 'Reduces surface runoff by 40-60%' },
  permeable_surface: { label: 'Permeable Surface', icon: Waves, color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20', absorptionPerM2: 0.0012, description: 'Allows water infiltration through pavement' },
  rain_garden: { label: 'Rain Garden', icon: Leaf, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', absorptionPerM2: 0.0020, description: 'Bioretention cells with high absorption' },
  bioswale: { label: 'Bioswale', icon: Waves, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20', absorptionPerM2: 0.0015, description: 'Vegetated channels for stormwater' },
};

const AREA_PRESETS = [500, 1000, 2500, 5000, 10000];

function calculateNewRisk(ward: typeof WARDS[0], items: GreenInfraItem[]): { score: number; riskLevel: 1 | 2 | 3 | 4; reduction: number } {
  const wardItems = items.filter((i) => i.wardId === ward.id);
  const totalAbsorption = wardItems.reduce((sum, item) => sum + item.absorptionRate, 0);
  const reductionFactor = Math.min(totalAbsorption / ward.rainfallMmHr, 0.65); // max 65% reduction
  const newRainfall = ward.rainfallMmHr * (1 - reductionFactor);
  const newBlockage = Math.max(ward.drainBlockageRate * (1 - reductionFactor * 0.7), 5);
  
  // Composite risk score (0-100, lower = better)
  const rainfallScore = Math.min(newRainfall / 65, 1) * 40;
  const blockageScore = (newBlockage / 100) * 35;
  const pumpScore = ward.pumpStatus === 'offline' ? 25 : ward.pumpStatus === 'degraded' ? 15 : 0;
  const compositeScore = rainfallScore + blockageScore + pumpScore;
  
  const riskLevel: 1 | 2 | 3 | 4 = compositeScore < 25 ? 1 : compositeScore < 50 ? 2 : compositeScore < 75 ? 3 : 4;
  const reduction = Math.round(reductionFactor * 100);
  
  return { score: Math.round(compositeScore), riskLevel, reduction };
}

export default function PlanningModePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<GreenInfraItem[]>([]);
  const [selectedWard, setSelectedWard] = useState(WARDS[0].id);
  const [selectedType, setSelectedType] = useState<GreenInfraItem['type']>('park');
  const [selectedArea, setSelectedArea] = useState(2500);
  const [showResults, setShowResults] = useState(false);

  const addItem = useCallback(() => {
    const typeCfg = GI_TYPES[selectedType];
    const absorptionRate = selectedArea * typeCfg.absorptionPerM2;
    const newItem: GreenInfraItem = {
      id: `gi-${Date.now()}`,
      type: selectedType,
      wardId: selectedWard,
      areaM2: selectedArea,
      absorptionRate,
    };
    setItems((prev) => [...prev, newItem]);
    setShowResults(true);
  }, [selectedWard, selectedType, selectedArea]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const resetAll = useCallback(() => {
    setItems([]);
    setShowResults(false);
  }, []);

  const affectedWards = WARDS.filter((w) => items.some((i) => i.wardId === w.id));

  return (
    <div className="rounded-2xl border border-green-500/20 bg-[hsl(222,35%,10%)] overflow-hidden">
      {/* Header toggle */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-green-500/5 transition-colors duration-150"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-green-500/15 border border-green-500/20">
            <Leaf className="w-4 h-4 text-green-400" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">Planning Mode</h3>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/15 text-green-400 border border-green-500/20">
                Virtual Simulation
              </span>
              {items.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/20">
                  {items.length} GI placed
                </span>
              )}
            </div>
            <p className="text-xs text-[hsl(215,15%,40%)] mt-0.5">
              Virtually add Green Infrastructure and see AI-recalculated risk scores
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-[hsl(215,15%,40%)]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[hsl(215,15%,40%)]" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-green-500/10 px-5 pb-5">
          {/* Controls */}
          <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Ward selector */}
            <div>
              <label className="block text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-2">
                Target Ward
              </label>
              <select
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="w-full bg-[hsl(222,40%,12%)] border border-[hsl(222,25%,22%)] text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-green-500/40 focus:ring-1 focus:ring-green-500/20"
              >
                {WARDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} — L{w.riskLevel} ({w.zone})
                  </option>
                ))}
              </select>
            </div>

            {/* GI Type */}
            <div>
              <label className="block text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-2">
                Infrastructure Type
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.entries(GI_TYPES) as [GreenInfraItem['type'], typeof GI_TYPES[keyof typeof GI_TYPES]][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedType(key)}
                      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all duration-150 ${
                        selectedType === key
                          ? `${cfg.bg} ${cfg.border} ${cfg.color}`
                          : 'bg-[hsl(222,40%,12%)] border-[hsl(222,25%,20%)] text-[hsl(215,20%,50%)] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Area */}
            <div>
              <label className="block text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-2">
                Area (m²)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {AREA_PRESETS.map((a) => (
                  <button
                    key={a}
                    onClick={() => setSelectedArea(a)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all duration-150 ${
                      selectedArea === a
                        ? 'bg-green-500/15 border-green-500/25 text-green-400' :'bg-[hsl(222,40%,12%)] border-[hsl(222,25%,20%)] text-[hsl(215,20%,50%)] hover:text-white'
                    }`}
                  >
                    {a >= 1000 ? `${a / 1000}k` : a}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={addItem}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold hover:bg-green-500/30 transition-all duration-150 active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Place GI
                </button>
                {items.length > 0 && (
                  <button
                    onClick={resetAll}
                    className="px-3 py-2.5 rounded-xl bg-[hsl(222,40%,12%)] border border-[hsl(222,25%,20%)] text-[hsl(215,20%,50%)] hover:text-red-400 hover:border-red-500/20 transition-all duration-150"
                    title="Reset all placements"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Placed items */}
          {items.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium text-[hsl(215,15%,45%)] uppercase tracking-wider mb-2">Placed Infrastructure</p>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => {
                  const cfg = GI_TYPES[item.type];
                  const Icon = cfg.icon;
                  const ward = WARDS.find((w) => w.id === item.wardId);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${cfg.bg} ${cfg.border}`}
                    >
                      <Icon className={`w-3 h-3 ${cfg.color}`} />
                      <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                      <span className="text-xs text-[hsl(215,15%,40%)]">
                        {item.areaM2 >= 1000 ? `${item.areaM2 / 1000}k` : item.areaM2}m² · {ward?.name}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-1 text-[hsl(215,15%,35%)] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Risk Recalculation Results */}
          {showResults && affectedWards.length > 0 && (
            <div className="rounded-xl border border-green-500/15 bg-green-500/5 p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-green-400" />
                <h4 className="text-sm font-semibold text-white">AI Risk Recalculation</h4>
                <div className="flex items-center gap-1 ml-auto">
                  <Info className="w-3 h-3 text-[hsl(215,15%,40%)]" />
                  <span className="text-xs text-[hsl(215,15%,40%)]">Simulated — not applied to live data</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {affectedWards.map((ward) => {
                  const result = calculateNewRisk(ward, items);
                  const improved = result.riskLevel < ward.riskLevel;
                  const same = result.riskLevel === ward.riskLevel;
                  const riskColors: Record<number, string> = { 1: 'text-green-400', 2: 'text-amber-400', 3: 'text-orange-400', 4: 'text-red-400' };
                  const riskBgs: Record<number, string> = { 1: 'bg-green-500/10 border-green-500/20', 2: 'bg-amber-500/10 border-amber-500/20', 3: 'bg-orange-500/10 border-orange-500/20', 4: 'bg-red-500/10 border-red-500/20' };
                  return (
                    <div key={ward.id} className={`rounded-lg border p-3 ${riskBgs[result.riskLevel]}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-white">{ward.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-mono ${riskColors[ward.riskLevel]} line-through opacity-50`}>L{ward.riskLevel}</span>
                          <span className="text-xs text-[hsl(215,15%,40%)]">→</span>
                          <span className={`text-sm font-bold font-mono ${riskColors[result.riskLevel]}`}>L{result.riskLevel}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[hsl(215,15%,40%)]">Risk score</span>
                          <span className={`font-mono font-semibold ${riskColors[result.riskLevel]}`}>{result.score}/100</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-[hsl(215,15%,40%)]">Runoff reduction</span>
                          <span className={`font-mono font-semibold ${result.reduction > 0 ? 'text-green-400' : 'text-[hsl(215,20%,55%)]'}`}>
                            {result.reduction > 0 ? `−${result.reduction}%` : '0%'}
                          </span>
                        </div>
                      </div>
                      <div className={`mt-2 text-xs font-medium ${improved ? 'text-green-400' : same ? 'text-amber-400' : 'text-red-400'}`}>
                        {improved ? `✓ Risk reduced by ${ward.riskLevel - result.riskLevel} level${ward.riskLevel - result.riskLevel > 1 ? 's' : ''}` : same ? '→ No level change yet' : '↑ Insufficient GI coverage'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[hsl(222,40%,12%)] border border-[hsl(222,25%,18%)]">
              <Leaf className="w-4 h-4 text-green-400/50 flex-shrink-0" />
              <p className="text-xs text-[hsl(215,15%,40%)]">
                Select a ward, choose infrastructure type and area, then click <strong className="text-green-400">Place GI</strong> to see AI-recalculated risk scores.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
