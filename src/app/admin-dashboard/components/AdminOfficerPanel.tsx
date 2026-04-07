'use client';

import React, { useState } from 'react';
import { Users, CheckCircle, AlertCircle, Clock, UserPlus, Phone } from 'lucide-react';
import { WARDS } from '@/lib/mockData';
import { toast } from 'sonner';
import OfficerWorkModal from './OfficerWorkModal';

interface Officer {
  id: string;
  name: string;
  initials: string;
  ward: string;
  wardId: string;
  status: 'on-duty' | 'responding' | 'off-duty';
  tasksOpen: number;
  lastPing: string;
  phone: string;
}

const OFFICERS: Officer[] = [
  { id: 'off-001', name: 'Priya Nair', initials: 'PN', ward: 'Ward 05', wardId: 'ward-05', status: 'responding', tasksOpen: 5, lastPing: '08:43', phone: '+91 98765 00001' },
  { id: 'off-002', name: 'Deepak Rao', initials: 'DR', ward: 'Ward 04', wardId: 'ward-04', status: 'responding', tasksOpen: 4, lastPing: '08:41', phone: '+91 98765 00002' },
  { id: 'off-003', name: 'Ramesh Gupta', initials: 'RG', ward: 'Ward 11', wardId: 'ward-11', status: 'responding', tasksOpen: 7, lastPing: '08:39', phone: '+91 98765 00003' },
  { id: 'off-004', name: 'Fatima Sheikh', initials: 'FS', ward: 'Ward 09', wardId: 'ward-09', status: 'responding', tasksOpen: 3, lastPing: '08:42', phone: '+91 98765 00004' },
  { id: 'off-005', name: 'Ravi Kumar', initials: 'RK', ward: 'Ward 01', wardId: 'ward-01', status: 'on-duty', tasksOpen: 1, lastPing: '08:40', phone: '+91 98765 00005' },
  { id: 'off-006', name: 'Sunita Patil', initials: 'SP', ward: 'Ward 02', wardId: 'ward-02', status: 'on-duty', tasksOpen: 0, lastPing: '08:38', phone: '+91 98765 00006' },
  { id: 'off-007', name: 'Mohan Singh', initials: 'MS', ward: 'Ward 06', wardId: 'ward-06', status: 'on-duty', tasksOpen: 1, lastPing: '08:41', phone: '+91 98765 00007' },
  { id: 'off-008', name: 'Kavitha Iyer', initials: 'KI', ward: 'Ward 07', wardId: 'ward-07', status: 'on-duty', tasksOpen: 0, lastPing: '08:43', phone: '+91 98765 00008' },
  { id: 'off-009', name: 'Anand Verma', initials: 'AV', ward: 'Ward 08', wardId: 'ward-08', status: 'on-duty', tasksOpen: 1, lastPing: '08:39', phone: '+91 98765 00009' },
  { id: 'off-010', name: 'Suresh Pillai', initials: 'SP2', ward: 'Ward 10', wardId: 'ward-10', status: 'on-duty', tasksOpen: 0, lastPing: '08:42', phone: '+91 98765 00010' },
  { id: 'off-011', name: 'Nalini Das', initials: 'ND', ward: 'Ward 12', wardId: 'ward-12', status: 'on-duty', tasksOpen: 0, lastPing: '08:40', phone: '+91 98765 00011' },
];

const STATUS_CONFIG = {
  'on-duty': { color: 'bg-green-500', text: 'text-green-400', bg: 'bg-green-500/10', label: 'On Duty' },
  'responding': { color: 'bg-sky-500 animate-pulse', text: 'text-sky-400', bg: 'bg-sky-500/10', label: 'Responding' },
  'off-duty': { color: 'bg-[hsl(215,15%,30%)]', text: 'text-[hsl(215,15%,40%)]', bg: 'bg-[hsl(222,30%,14%)]', label: 'Off Duty' },
};

export default function AdminOfficerPanel() {
  const [filter, setFilter] = useState<'all' | 'responding' | 'on-duty'>('all');
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);

  const responding = OFFICERS.filter((o) => o.status === 'responding').length;
  const onDuty = OFFICERS.filter((o) => o.status === 'on-duty').length;
  const unassignedWards = WARDS.filter((w) => !w.assignedOfficer).length;

  const displayed = OFFICERS.filter((o) =>
    filter === 'all' ? true : o.status === filter
  );

  return (
    <div className="rounded-2xl border border-[hsl(222,25%,18%)] bg-[hsl(222,35%,10%)] flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(222,25%,16%)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Officer Deployment</h3>
          </div>
          <button
            onClick={() => toast.info('Open officer assignment panel')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium hover:bg-sky-500/20 transition-all duration-150"
          >
            <UserPlus className="w-3 h-3" />
            Assign
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: 'Responding', value: responding, icon: AlertCircle, color: 'text-sky-400' },
            { label: 'On Duty', value: onDuty, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Unassigned Wards', value: unassignedWards, icon: Clock, color: 'text-red-400' },
          ].map((s) => (
            <div key={`officer-stat-${s.label}`} className="text-center">
              <div className={`text-lg font-bold font-mono tabular-nums ${s.color}`}>{s.value}</div>
              <div className="text-xs text-[hsl(215,15%,40%)] leading-tight">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-1">
          {(['all', 'responding', 'on-duty'] as const).map((f) => (
            <button
              key={`officer-filter-${f}`}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 capitalize ${
                filter === f
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/25' :'text-[hsl(215,20%,50%)] hover:text-white hover:bg-[hsl(222,30%,16%)]'
              }`}
            >
              {f === 'all' ? 'All' : f === 'responding' ? 'Responding' : 'On Duty'}
            </button>
          ))}
        </div>
      </div>

      {/* Officer list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-[hsl(222,25%,13%)]" style={{ maxHeight: 380 }}>
        {displayed.map((officer) => {
          const cfg = STATUS_CONFIG[officer.status];
          return (
            <div
              key={`officer-item-${officer.id}`}
              className="flex items-center gap-3 px-5 py-3 hover:bg-[hsl(222,30%,13%)] transition-colors duration-100 group"
            >
              {/* Avatar */}
              <div className={`relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg} border border-[hsl(222,25%,20%)]`}>
                <span className={`text-xs font-semibold ${cfg.text}`}>{officer.initials}</span>
                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[hsl(222,35%,10%)] ${cfg.color}`} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedOfficer(officer)}
                    className="text-xs font-medium text-white truncate hover:text-sky-400 hover:underline transition-colors duration-150 text-left"
                    title={`View ${officer.name}'s work updates`}
                  >
                    {officer.name}
                  </button>
                  {officer.tasksOpen > 0 && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold flex-shrink-0">
                      {officer.tasksOpen}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-[hsl(215,15%,40%)]">{officer.ward}</span>
                  <span className="text-[hsl(215,15%,30%)] text-xs">·</span>
                  <span className={`text-xs ${cfg.text}`}>{cfg.label}</span>
                </div>
              </div>

              {/* Ping + call */}
              <div className="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                <button
                  title={`Call ${officer.name}`}
                  onClick={() => toast.success(`Calling ${officer.name} — ${officer.phone}`)}
                  className="p-1 rounded-md text-[hsl(215,20%,45%)] hover:text-green-400 hover:bg-green-500/10 transition-all duration-150"
                >
                  <Phone className="w-3 h-3" />
                </button>
                <span className="text-xs font-mono text-[hsl(215,15%,35%)]">{officer.lastPing}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Unassigned wards warning */}
      {unassignedWards > 0 && (
        <div className="px-5 py-3 border-t border-[hsl(222,25%,14%)] bg-red-500/5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
            <p className="text-xs text-red-400">
              <span className="font-semibold">{unassignedWards} ward{unassignedWards > 1 ? 's' : ''} unassigned</span>
              {' '}— assign officers immediately
            </p>
          </div>
        </div>
      )}

      {/* Officer Work Modal */}
      {selectedOfficer && (
        <OfficerWorkModal
          officer={selectedOfficer}
          onClose={() => setSelectedOfficer(null)}
        />
      )}
    </div>
  );
}