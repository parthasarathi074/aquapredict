// Backend integration point: Replace all exports with API calls to /api/v1/...

export interface Ward {
  id: string;
  name: string;
  zone: string;
  riskLevel: 1 | 2 | 3 | 4;
  rainfallMmHr: number;
  rainfallTrend: 'rising' | 'stable' | 'falling';
  pumpStatus: 'operational' | 'degraded' | 'offline';
  pumpUptime: number;
  drainBlockageRate: number;
  hotspotCount: number;
  activeAlerts: number;
  assignedOfficer: string | null;
  officerStatus: 'on-duty' | 'responding' | 'off-duty' | 'unassigned';
  readinessScore: number;
  lastUpdated: string;
  lat: number;
  lng: number;
}

export interface Hotspot {
  id: string;
  wardId: string;
  lat: number;
  lng: number;
  riskLevel: 1 | 2 | 3 | 4;
  label: string;
  waterDepthCm: number;
}

export interface ActionTask {
  id: string;
  wardId: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'acknowledged' | 'in-progress' | 'completed';
  category: 'drain' | 'pump' | 'evacuation' | 'inspection' | 'barrier';
  location: string;
  assignedTo: string;
  createdAt: string;
  dueBy: string;
}

export interface Alert {
  id: string;
  wardId: string;
  type: 'flood-warning' | 'sensor-offline' | 'pump-failure' | 'drain-blocked' | 'rainfall-spike';
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface DrainSensor {
  id: string;
  wardId: string;
  sectorLabel: string;
  status: 'clear' | 'partial' | 'blocked' | 'offline';
  flowRate: number;
  lastReading: string;
  lat: number;
  lng: number;
}

export interface RainfallDataPoint {
  time: string;
  mmHr: number;
  forecast: number;
}

export const WARDS: Ward[] = [
  {
    id: 'ward-01', name: 'Ward 01', zone: 'North',
    riskLevel: 2, rainfallMmHr: 18.4, rainfallTrend: 'stable',
    pumpStatus: 'operational', pumpUptime: 97.2, drainBlockageRate: 12,
    hotspotCount: 34, activeAlerts: 2, assignedOfficer: 'Ravi Kumar',
    officerStatus: 'on-duty', readinessScore: 78, lastUpdated: '08:41',
    lat: 19.076, lng: 72.877,
  },
  {
    id: 'ward-02', name: 'Ward 02', zone: 'North',
    riskLevel: 1, rainfallMmHr: 8.1, rainfallTrend: 'falling',
    pumpStatus: 'operational', pumpUptime: 99.1, drainBlockageRate: 4,
    hotspotCount: 18, activeAlerts: 0, assignedOfficer: 'Sunita Patil',
    officerStatus: 'on-duty', readinessScore: 91, lastUpdated: '08:40',
    lat: 19.082, lng: 72.865,
  },
  {
    id: 'ward-03', name: 'Ward 03', zone: 'Central',
    riskLevel: 4, rainfallMmHr: 52.7, rainfallTrend: 'rising',
    pumpStatus: 'offline', pumpUptime: 41.3, drainBlockageRate: 78,
    hotspotCount: 112, activeAlerts: 9, assignedOfficer: null,
    officerStatus: 'unassigned', readinessScore: 23, lastUpdated: '08:38',
    lat: 19.069, lng: 72.884,
  },
  {
    id: 'ward-04', name: 'Ward 04', zone: 'Central',
    riskLevel: 3, rainfallMmHr: 38.9, rainfallTrend: 'rising',
    pumpStatus: 'degraded', pumpUptime: 68.5, drainBlockageRate: 51,
    hotspotCount: 67, activeAlerts: 5, assignedOfficer: 'Deepak Rao',
    officerStatus: 'responding', readinessScore: 44, lastUpdated: '08:42',
    lat: 19.063, lng: 72.879,
  },
  {
    id: 'ward-05', name: 'Ward 05', zone: 'West',
    riskLevel: 3, rainfallMmHr: 41.2, rainfallTrend: 'rising',
    pumpStatus: 'degraded', pumpUptime: 72.1, drainBlockageRate: 63,
    hotspotCount: 89, activeAlerts: 6, assignedOfficer: 'Priya Nair',
    officerStatus: 'responding', readinessScore: 38, lastUpdated: '08:43',
    lat: 19.055, lng: 72.859,
  },
  {
    id: 'ward-06', name: 'Ward 06', zone: 'West',
    riskLevel: 2, rainfallMmHr: 22.3, rainfallTrend: 'stable',
    pumpStatus: 'operational', pumpUptime: 94.7, drainBlockageRate: 19,
    hotspotCount: 41, activeAlerts: 1, assignedOfficer: 'Mohan Singh',
    officerStatus: 'on-duty', readinessScore: 71, lastUpdated: '08:41',
    lat: 19.048, lng: 72.851,
  },
  {
    id: 'ward-07', name: 'Ward 07', zone: 'South',
    riskLevel: 1, rainfallMmHr: 5.6, rainfallTrend: 'falling',
    pumpStatus: 'operational', pumpUptime: 99.8, drainBlockageRate: 2,
    hotspotCount: 9, activeAlerts: 0, assignedOfficer: 'Kavitha Iyer',
    officerStatus: 'on-duty', readinessScore: 96, lastUpdated: '08:40',
    lat: 19.041, lng: 72.862,
  },
  {
    id: 'ward-08', name: 'Ward 08', zone: 'South',
    riskLevel: 2, rainfallMmHr: 19.8, rainfallTrend: 'stable',
    pumpStatus: 'operational', pumpUptime: 91.3, drainBlockageRate: 24,
    hotspotCount: 28, activeAlerts: 2, assignedOfficer: 'Anand Verma',
    officerStatus: 'on-duty', readinessScore: 74, lastUpdated: '08:42',
    lat: 19.037, lng: 72.875,
  },
  {
    id: 'ward-09', name: 'Ward 09', zone: 'East',
    riskLevel: 3, rainfallMmHr: 35.4, rainfallTrend: 'rising',
    pumpStatus: 'degraded', pumpUptime: 61.8, drainBlockageRate: 44,
    hotspotCount: 58, activeAlerts: 4, assignedOfficer: 'Fatima Sheikh',
    officerStatus: 'responding', readinessScore: 51, lastUpdated: '08:39',
    lat: 19.072, lng: 72.896,
  },
  {
    id: 'ward-10', name: 'Ward 10', zone: 'East',
    riskLevel: 2, rainfallMmHr: 16.2, rainfallTrend: 'stable',
    pumpStatus: 'operational', pumpUptime: 96.4, drainBlockageRate: 15,
    hotspotCount: 22, activeAlerts: 1, assignedOfficer: 'Suresh Pillai',
    officerStatus: 'on-duty', readinessScore: 82, lastUpdated: '08:41',
    lat: 19.079, lng: 72.901,
  },
  {
    id: 'ward-11', name: 'Ward 11', zone: 'North',
    riskLevel: 4, rainfallMmHr: 61.8, rainfallTrend: 'rising',
    pumpStatus: 'offline', pumpUptime: 28.9, drainBlockageRate: 89,
    hotspotCount: 134, activeAlerts: 11, assignedOfficer: 'Ramesh Gupta',
    officerStatus: 'responding', readinessScore: 17, lastUpdated: '08:37',
    lat: 19.088, lng: 72.871,
  },
  {
    id: 'ward-12', name: 'Ward 12', zone: 'Central',
    riskLevel: 1, rainfallMmHr: 7.3, rainfallTrend: 'falling',
    pumpStatus: 'operational', pumpUptime: 98.6, drainBlockageRate: 6,
    hotspotCount: 14, activeAlerts: 0, assignedOfficer: 'Nalini Das',
    officerStatus: 'on-duty', readinessScore: 89, lastUpdated: '08:40',
    lat: 19.062, lng: 72.869,
  },
];

export const WARD_05_DRAIN_SENSORS: DrainSensor[] = [
  { id: 'ds-w05-001', wardId: 'ward-05', sectorLabel: 'Sector 1 — Main Nala', status: 'blocked', flowRate: 0.3, lastReading: '08:42', lat: 19.057, lng: 72.861 },
  { id: 'ds-w05-002', wardId: 'ward-05', sectorLabel: 'Sector 2 — Market Drain', status: 'partial', flowRate: 2.1, lastReading: '08:41', lat: 19.054, lng: 72.857 },
  { id: 'ds-w05-003', wardId: 'ward-05', sectorLabel: 'Sector 3 — Residential A', status: 'clear', flowRate: 8.7, lastReading: '08:43', lat: 19.052, lng: 72.863 },
  { id: 'ds-w05-004', wardId: 'ward-05', sectorLabel: 'Sector 4 — Junction Point', status: 'blocked', flowRate: 0.0, lastReading: '08:39', lat: 19.058, lng: 72.855 },
  { id: 'ds-w05-005', wardId: 'ward-05', sectorLabel: 'Sector 5 — Industrial Belt', status: 'offline', flowRate: 0.0, lastReading: '08:12', lat: 19.051, lng: 72.852 },
  { id: 'ds-w05-006', wardId: 'ward-05', sectorLabel: 'Sector 6 — Eastern Outfall', status: 'partial', flowRate: 3.4, lastReading: '08:42', lat: 19.056, lng: 72.867 },
  { id: 'ds-w05-007', wardId: 'ward-05', sectorLabel: 'Sector 7 — School Zone', status: 'clear', flowRate: 9.2, lastReading: '08:43', lat: 19.053, lng: 72.860 },
  { id: 'ds-w05-008', wardId: 'ward-05', sectorLabel: 'Sector 8 — Pump Station 2', status: 'partial', flowRate: 4.1, lastReading: '08:40', lat: 19.059, lng: 72.858 },
];

export const WARD_05_TASKS: ActionTask[] = [
  {
    id: 'task-w05-001', wardId: 'ward-05',
    title: 'Clear Blocked Drain — Sector 4 Junction',
    description: 'Complete blockage detected at Sector 4 junction point. Zero flow rate. Debris accumulation reported. Immediate manual clearance required.',
    priority: 'critical', status: 'open', category: 'drain',
    location: 'Sector 4 — Junction Point, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '07:15', dueBy: '09:00',
  },
  {
    id: 'task-w05-002', wardId: 'ward-05',
    title: 'Inspect Pump Station 2 Degraded Output',
    description: 'Pump Station 2 operating at 72% capacity. Check impeller and inlet screen. Report fault code to central maintenance.',
    priority: 'high', status: 'acknowledged', category: 'pump',
    location: 'Sector 8 — Pump Station 2, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '07:45', dueBy: '09:30',
  },
  {
    id: 'task-w05-003', wardId: 'ward-05',
    title: 'Clear Partial Blockage — Sector 1 Main Nala',
    description: 'Flow rate at 0.3 L/s vs normal 9+ L/s. Partial blockage upstream. Requires rod and flush.',
    priority: 'high', status: 'in-progress', category: 'drain',
    location: 'Sector 1 — Main Nala, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '07:30', dueBy: '10:00',
  },
  {
    id: 'task-w05-004', wardId: 'ward-05',
    title: 'Restore Offline Sensor — Sector 5',
    description: 'Sensor ds-w05-005 at Industrial Belt offline since 08:12. Last reading before outage showed 61mm/hr. Power or comms fault.',
    priority: 'medium', status: 'open', category: 'inspection',
    location: 'Sector 5 — Industrial Belt, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '08:15', dueBy: '11:00',
  },
  {
    id: 'task-w05-005', wardId: 'ward-05',
    title: 'Deploy Flood Barrier — Market Area',
    description: 'Rainfall forecast exceeds 45mm/hr in next 2 hours. Pre-position 3x Type-B barriers at Market Drain entry points.',
    priority: 'high', status: 'open', category: 'barrier',
    location: 'Sector 2 — Market Drain, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '08:20', dueBy: '09:45',
  },
  {
    id: 'task-w05-006', wardId: 'ward-05',
    title: 'Resident Advisory — School Zone',
    description: 'Issue flood advisory to 3 residential blocks adjacent to School Zone drain. Water level rising. Coordinate with ward councillor.',
    priority: 'medium', status: 'acknowledged', category: 'evacuation',
    location: 'Sector 7 — School Zone, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '08:05', dueBy: '10:30',
  },
  {
    id: 'task-w05-007', wardId: 'ward-05',
    title: 'Post-Rain Inspection — Eastern Outfall',
    description: 'Eastern Outfall showing partial flow. Schedule inspection after rain subsides. Document debris type for quarterly report.',
    priority: 'low', status: 'open', category: 'inspection',
    location: 'Sector 6 — Eastern Outfall, Ward 05',
    assignedTo: 'Priya Nair', createdAt: '08:00', dueBy: '14:00',
  },
];

export const WARD_05_ALERTS: Alert[] = [
  { id: 'alrt-w05-001', wardId: 'ward-05', type: 'drain-blocked', severity: 'critical', message: 'Zero flow at Sector 4 Junction — complete blockage confirmed by sensor', timestamp: '08:39', acknowledged: false },
  { id: 'alrt-w05-002', wardId: 'ward-05', type: 'rainfall-spike', severity: 'high', message: 'Rainfall intensity crossed 40mm/hr threshold — current 41.2mm/hr and rising', timestamp: '08:35', acknowledged: false },
  { id: 'alrt-w05-003', wardId: 'ward-05', type: 'pump-failure', severity: 'high', message: 'Pump Station 2 efficiency dropped to 72% — degraded classification triggered', timestamp: '07:48', acknowledged: true },
  { id: 'alrt-w05-004', wardId: 'ward-05', type: 'sensor-offline', severity: 'medium', message: 'Drain sensor ds-w05-005 (Industrial Belt) offline — last reading 08:12', timestamp: '08:14', acknowledged: true },
  { id: 'alrt-w05-005', wardId: 'ward-05', type: 'flood-warning', severity: 'high', message: 'IMD forecast: 55-65mm/hr rainfall expected 10:00-12:00 IST — prepare barriers', timestamp: '08:30', acknowledged: false },
];

export const WARD_05_RAINFALL_24H: RainfallDataPoint[] = [
  { time: '08:00', mmHr: 2.1, forecast: 3.0 },
  { time: '09:00', mmHr: 5.4, forecast: 6.0 },
  { time: '10:00', mmHr: 8.9, forecast: 10.0 },
  { time: '11:00', mmHr: 14.3, forecast: 14.0 },
  { time: '12:00', mmHr: 22.7, forecast: 20.0 },
  { time: '13:00', mmHr: 31.2, forecast: 28.0 },
  { time: '14:00', mmHr: 28.4, forecast: 32.0 },
  { time: '15:00', mmHr: 35.6, forecast: 38.0 },
  { time: '16:00', mmHr: 38.1, forecast: 42.0 },
  { time: '17:00', mmHr: 41.2, forecast: 45.0 },
  { time: '18:00', mmHr: 0, forecast: 55.0 },
  { time: '19:00', mmHr: 0, forecast: 62.0 },
  { time: '20:00', mmHr: 0, forecast: 58.0 },
  { time: '21:00', mmHr: 0, forecast: 48.0 },
  { time: '22:00', mmHr: 0, forecast: 35.0 },
  { time: '23:00', mmHr: 0, forecast: 22.0 },
];

export const CITY_RAINFALL_24H: RainfallDataPoint[] = [
  { time: '08:00', mmHr: 4.2, forecast: 5.0 },
  { time: '09:00', mmHr: 9.8, forecast: 11.0 },
  { time: '10:00', mmHr: 15.3, forecast: 16.0 },
  { time: '11:00', mmHr: 21.7, forecast: 22.0 },
  { time: '12:00', mmHr: 29.4, forecast: 28.0 },
  { time: '13:00', mmHr: 34.1, forecast: 35.0 },
  { time: '14:00', mmHr: 31.8, forecast: 38.0 },
  { time: '15:00', mmHr: 38.9, forecast: 42.0 },
  { time: '16:00', mmHr: 42.3, forecast: 46.0 },
  { time: '17:00', mmHr: 39.7, forecast: 50.0 },
  { time: '18:00', mmHr: 0, forecast: 52.0 },
  { time: '19:00', mmHr: 0, forecast: 48.0 },
  { time: '20:00', mmHr: 0, forecast: 41.0 },
  { time: '21:00', mmHr: 0, forecast: 32.0 },
  { time: '22:00', mmHr: 0, forecast: 24.0 },
  { time: '23:00', mmHr: 0, forecast: 15.0 },
];

// Generate hotspot cluster data for map — 2500+ points across all wards
export function generateHotspots(): Hotspot[] {
  const spots: Hotspot[] = [];
  const riskLabels = ['Drain overflow', 'Low-lying area', 'Underpass flooding', 'Nala overflow', 'Road depression', 'Culvert blockage'];
  WARDS.forEach((ward) => {
    const count = ward.hotspotCount;
    for (let i = 0; i < count; i++) {
      const latOffset = (i % 10) * 0.002 - 0.009 + (Math.floor(i / 10) * 0.001);
      const lngOffset = (i % 7) * 0.003 - 0.009 + (Math.floor(i / 7) * 0.001);
      const riskVariance = [1, 1, 2, 2, 2, 3, 3, ward.riskLevel, ward.riskLevel, 4];
      const risk = riskVariance[i % riskVariance.length] as 1 | 2 | 3 | 4;
      spots.push({
        id: `hs-${ward.id}-${String(i + 1).padStart(3, '0')}`,
        wardId: ward.id,
        lat: ward.lat + latOffset,
        lng: ward.lng + lngOffset,
        riskLevel: risk,
        label: riskLabels[i % riskLabels.length],
        waterDepthCm: risk === 1 ? 5 + (i % 8) : risk === 2 ? 15 + (i % 20) : risk === 3 ? 35 + (i % 30) : 65 + (i % 40),
      });
    }
  });
  return spots;
}