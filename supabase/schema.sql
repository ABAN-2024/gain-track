-- GainTrack Database Schema & RLS Policies (Supabase PostgreSQL)
-- Run this script in the Supabase SQL Editor.

-- ============================================================
-- 1. Shared updated_at trigger function
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================
-- 2. P0 Tables
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric(5,1) not null check (height_cm >= 50 and height_cm <= 300),
  starting_weight_kg numeric(5,2) not null check (starting_weight_kg >= 20 and starting_weight_kg <= 500),
  target_weight_kg numeric(5,2) not null check (target_weight_kg >= 20 and target_weight_kg <= 500),
  goal_type text not null check (goal_type in ('gain', 'lose', 'maintain')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_kg numeric(5,2) not null check (weight_kg >= 20 and weight_kg <= 500),
  recorded_at date not null,
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint weight_logs_user_date_unique unique (user_id, recorded_at)
);

create index if not exists idx_weight_logs_user_recorded_at
  on public.weight_logs (user_id, recorded_at desc);

drop trigger if exists on_weight_logs_updated on public.weight_logs;
create trigger on_weight_logs_updated
  before update on public.weight_logs
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 3. Row Level Security (RLS) for P0 Tables
-- ============================================================
alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.profiles;
create policy "Users can delete own profile"
  on public.profiles for delete
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can view own weight logs" on public.weight_logs;
create policy "Users can view own weight logs"
  on public.weight_logs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own weight logs" on public.weight_logs;
create policy "Users can insert own weight logs"
  on public.weight_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own weight logs" on public.weight_logs;
create policy "Users can update own weight logs"
  on public.weight_logs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own weight logs" on public.weight_logs;
create policy "Users can delete own weight logs"
  on public.weight_logs for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================
-- 4. Optional P1 Tables (Ready for Phase 2)
-- ============================================================
-- Uncomment to provision body_measurements and fitness_journal:
/*
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null,
  chest_cm numeric(5,1) check (chest_cm > 0 and chest_cm <= 300),
  waist_cm numeric(5,1) check (waist_cm > 0 and waist_cm <= 300),
  arms_cm numeric(5,1) check (arms_cm > 0 and arms_cm <= 150),
  thighs_cm numeric(5,1) check (thighs_cm > 0 and thighs_cm <= 200),
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint body_measurements_user_date_unique unique (user_id, recorded_at)
);

alter table public.body_measurements enable row level security;

create policy "Users can manage own body measurements"
  on public.body_measurements for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.fitness_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null,
  workout_completed boolean not null default false,
  energy_level smallint check (energy_level between 1 and 5),
  appetite_level smallint check (appetite_level between 1 and 5),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint fitness_journal_user_date_unique unique (user_id, recorded_at)
);

alter table public.fitness_journal enable row level security;

create policy "Users can manage own fitness journal"
  on public.fitness_journal for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
*/
