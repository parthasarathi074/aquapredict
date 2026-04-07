-- Migration: actions_escalation
-- Adds escalated column to actions table for escalation tracking

ALTER TABLE public.actions
  ADD COLUMN IF NOT EXISTS escalated BOOLEAN NOT NULL DEFAULT false;

-- Allow public insert on actions for escalation notifications
DROP POLICY IF EXISTS "public_insert_actions" ON public.actions;
CREATE POLICY "public_insert_actions"
  ON public.actions FOR INSERT TO public WITH CHECK (true);
