-- GRIT App - Supabase Schema
-- Run this in your Supabase SQL editor at https://app.supabase.com

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- exercises table
-- ─────────────────────────────────────────────
create table if not exists exercises (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  category text not null,
  type text not null default 'weight_reps',
  notes text,
  difficulty integer,
  sub_type text,
  youtube_url text,
  created_at timestamptz default now()
);

alter table exercises enable row level security;

drop policy if exists "Users can manage their own exercises" on exercises;
create policy "Users can manage their own exercises"
  on exercises for all
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- workout_logs table
-- ─────────────────────────────────────────────
create table if not exists workout_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date timestamptz not null,
  exercise_id text not null,
  sets jsonb not null default '[]',
  total_volume numeric not null default 0,
  duration_seconds integer,
  notes text,
  created_at timestamptz default now()
);

alter table workout_logs enable row level security;

drop policy if exists "Users can manage their own workout logs" on workout_logs;
create policy "Users can manage their own workout logs"
  on workout_logs for all
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- indexes for performance
-- ─────────────────────────────────────────────
create index if not exists idx_workout_logs_user_date on workout_logs(user_id, date desc);
create index if not exists idx_workout_logs_exercise on workout_logs(user_id, exercise_id);
create index if not exists idx_exercises_user on exercises(user_id);
