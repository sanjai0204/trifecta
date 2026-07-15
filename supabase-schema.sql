-- ============================================================
-- TRIFECTA DATABASE SCHEMA
-- Paste this whole file into Supabase's SQL Editor and click "Run"
-- (Dashboard → SQL Editor → New Query → paste → Run)
-- ============================================================

-- 1. MONEY LOGS
-- One row per expense the user logs
create table money_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  amount numeric(10, 2) not null,
  category text not null,          -- e.g. 'Food', 'Transport', 'Shopping'
  note text,                       -- optional free-text note
  logged_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- 2. HEALTH LOGS
-- One row per day of health data (a user should only log once per day,
-- so we enforce that with a unique constraint below)
create table health_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  sleep_hours numeric(4, 1),       -- e.g. 7.5
  steps integer,                   -- e.g. 8500
  mood integer check (mood between 1 and 5),  -- 1 = worst, 5 = best
  logged_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, logged_date)    -- one health entry per user per day
);

-- 3. TIME LOGS
-- One row per focus session
create table time_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  task_name text not null,
  duration_minutes integer not null,
  logged_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- 4. USER SETTINGS
-- Stores each user's monthly budget (used to calculate "Budget Left")
create table user_settings (
  user_id uuid primary key references auth.users(id) not null,
  monthly_budget numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- This is CRITICAL — without it, any logged-in user could read or edit
-- everyone else's data. These policies say: "a user can only see and
-- change their own rows."
-- ============================================================

alter table money_logs enable row level security;
alter table health_logs enable row level security;
alter table time_logs enable row level security;
alter table user_settings enable row level security;

-- Money logs policies
create policy "Users can view their own money logs"
  on money_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own money logs"
  on money_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own money logs"
  on money_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own money logs"
  on money_logs for delete using (auth.uid() = user_id);

-- Health logs policies
create policy "Users can view their own health logs"
  on health_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own health logs"
  on health_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own health logs"
  on health_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own health logs"
  on health_logs for delete using (auth.uid() = user_id);

-- Time logs policies
create policy "Users can view their own time logs"
  on time_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own time logs"
  on time_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own time logs"
  on time_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own time logs"
  on time_logs for delete using (auth.uid() = user_id);

-- User settings policies
create policy "Users can view their own settings"
  on user_settings for select using (auth.uid() = user_id);
create policy "Users can insert their own settings"
  on user_settings for insert with check (auth.uid() = user_id);
create policy "Users can update their own settings"
  on user_settings for update using (auth.uid() = user_id);
