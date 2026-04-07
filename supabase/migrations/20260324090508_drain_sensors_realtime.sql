-- Migration: drain_sensors_realtime
-- Adds drain_sensors table for Ward 05 sensor data and enables realtime on alerts

-- 1. Create drain_sensors table
CREATE TABLE IF NOT EXISTS public.drain_sensors (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_code   TEXT NOT NULL UNIQUE,
  ward_id       TEXT NOT NULL,
  sector_label  TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'clear',
  flow_rate     NUMERIC NOT NULL DEFAULT 0,
  last_reading  TEXT NOT NULL DEFAULT '',
  lat           NUMERIC,
  lng           NUMERIC,
  updated_at    TIMESTAMPTZ DEFAULT now()
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_drain_sensors_ward_id ON public.drain_sensors(ward_id);

-- 3. Enable RLS
ALTER TABLE public.drain_sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies — public read for operational dashboard (no auth required for sensor reads)
DROP POLICY IF EXISTS "public_read_drain_sensors" ON public.drain_sensors;
CREATE POLICY "public_read_drain_sensors"
  ON public.drain_sensors FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_read_alerts" ON public.alerts;
CREATE POLICY "public_read_alerts"
  ON public.alerts FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_update_alerts" ON public.alerts;
CREATE POLICY "public_update_alerts"
  ON public.alerts FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_actions" ON public.actions;
CREATE POLICY "public_read_actions"
  ON public.actions FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_update_actions" ON public.actions;
CREATE POLICY "public_update_actions"
  ON public.actions FOR UPDATE TO public USING (true) WITH CHECK (true);

-- 5. Enable Realtime publication for these tables
DO $$
BEGIN
  -- drain_sensors
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'drain_sensors'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.drain_sensors;
  END IF;

  -- alerts
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'alerts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
  END IF;

  -- actions
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'actions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.actions;
  END IF;
END $$;

-- 6. Seed Ward 05 drain sensor data
INSERT INTO public.drain_sensors (sensor_code, ward_id, sector_label, status, flow_rate, last_reading, lat, lng)
VALUES
  ('ds-w05-001', 'ward-05', 'Sector 1 — Main Nala',       'blocked', 0.3, '08:42', 19.057, 72.861),
  ('ds-w05-002', 'ward-05', 'Sector 2 — Market Drain',    'partial', 2.1, '08:41', 19.054, 72.857),
  ('ds-w05-003', 'ward-05', 'Sector 3 — Residential A',   'clear',   8.7, '08:43', 19.052, 72.863),
  ('ds-w05-004', 'ward-05', 'Sector 4 — Junction Point',  'blocked', 0.0, '08:39', 19.058, 72.855),
  ('ds-w05-005', 'ward-05', 'Sector 5 — Industrial Belt', 'offline', 0.0, '08:12', 19.051, 72.852),
  ('ds-w05-006', 'ward-05', 'Sector 6 — Eastern Outfall', 'partial', 3.4, '08:42', 19.056, 72.867),
  ('ds-w05-007', 'ward-05', 'Sector 7 — School Zone',     'clear',   9.2, '08:43', 19.053, 72.860),
  ('ds-w05-008', 'ward-05', 'Sector 8 — Pump Station 2',  'partial', 4.1, '08:40', 19.059, 72.858)
ON CONFLICT (sensor_code) DO NOTHING;

-- 7. Seed Ward 05 alerts (map to existing alerts table schema)
INSERT INTO public.alerts (alert_type, ward, message, acknowledged)
VALUES
  ('critical', 'ward-05', 'Zero flow at Sector 4 Junction — complete blockage confirmed by sensor', false),
  ('warning',  'ward-05', 'Rainfall intensity crossed 40mm/hr threshold — current 41.2mm/hr and rising', false),
  ('warning',  'ward-05', 'Pump Station 2 efficiency dropped to 72% — degraded classification triggered', true),
  ('info',     'ward-05', 'Drain sensor ds-w05-005 (Industrial Belt) offline — last reading 08:12', true),
  ('warning',  'ward-05', 'IMD forecast: 55-65mm/hr rainfall expected 10:00-12:00 IST — prepare barriers', false)
ON CONFLICT DO NOTHING;

-- 8. Seed Ward 05 actions (map to existing actions table schema)
INSERT INTO public.actions (action_code, action_type, title, description, ward, location, priority, action_status, assigned_to, deadline)
VALUES
  ('task-w05-001', 'drain_clear',   'Clear Blocked Drain — Sector 4 Junction',
   'Complete blockage detected at Sector 4 junction point. Zero flow rate. Debris accumulation reported. Immediate manual clearance required.',
   'ward-05', 'Sector 4 — Junction Point, Ward 05', 'critical', 'pending', 'Priya Nair', '09:00'),
  ('task-w05-002', 'pump_deploy',   'Inspect Pump Station 2 Degraded Output',
   'Pump Station 2 operating at 72% capacity. Check impeller and inlet screen. Report fault code to central maintenance.',
   'ward-05', 'Sector 8 — Pump Station 2, Ward 05', 'high', 'assigned', 'Priya Nair', '09:30'),
  ('task-w05-003', 'drain_clear',   'Clear Partial Blockage — Sector 1 Main Nala',
   'Flow rate at 0.3 L/s vs normal 9+ L/s. Partial blockage upstream. Requires rod and flush.',
   'ward-05', 'Sector 1 — Main Nala, Ward 05', 'high', 'in-progress', 'Priya Nair', '10:00'),
  ('task-w05-004', 'sensor_check',  'Restore Offline Sensor — Sector 5',
   'Sensor ds-w05-005 at Industrial Belt offline since 08:12. Last reading before outage showed 61mm/hr. Power or comms fault.',
   'ward-05', 'Sector 5 — Industrial Belt, Ward 05', 'moderate', 'pending', 'Priya Nair', '11:00'),
  ('task-w05-005', 'barrier_setup', 'Deploy Flood Barrier — Market Area',
   'Rainfall forecast exceeds 45mm/hr in next 2 hours. Pre-position 3x Type-B barriers at Market Drain entry points.',
   'ward-05', 'Sector 2 — Market Drain, Ward 05', 'high', 'pending', 'Priya Nair', '09:45'),
  ('task-w05-006', 'evacuation',    'Resident Advisory — School Zone',
   'Issue flood advisory to 3 residential blocks adjacent to School Zone drain. Water level rising. Coordinate with ward councillor.',
   'ward-05', 'Sector 7 — School Zone, Ward 05', 'moderate', 'assigned', 'Priya Nair', '10:30'),
  ('task-w05-007', 'inspection',    'Post-Rain Inspection — Eastern Outfall',
   'Eastern Outfall showing partial flow. Schedule inspection after rain subsides. Document debris type for quarterly report.',
   'ward-05', 'Sector 6 — Eastern Outfall, Ward 05', 'low', 'pending', 'Priya Nair', '14:00')
ON CONFLICT (action_code) DO NOTHING;
