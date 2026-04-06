-- RLS Migration — run this in Supabase SQL editor
-- Safe to run multiple times (uses IF NOT EXISTS / DROP IF EXISTS)

-- ─────────────────────────────────────────────
-- exercises
-- ─────────────────────────────────────────────
alter table exercises enable row level security;

drop policy if exists "Users can manage their own exercises" on exercises;
create policy "Users can manage their own exercises"
  on exercises for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- workout_logs
-- ─────────────────────────────────────────────
alter table workout_logs enable row level security;

drop policy if exists "Users can manage their own workout logs" on workout_logs;
create policy "Users can manage their own workout logs"
  on workout_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
