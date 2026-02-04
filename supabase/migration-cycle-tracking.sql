-- Migration: Add menstrual cycle tracking
-- Run this SQL in your Supabase SQL Editor

-- Period entries table (tracks each period)
create table if not exists period_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  start_date date not null,
  end_date date,
  flow_intensity text check (flow_intensity in ('light', 'medium', 'heavy', 'spotting')),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Cycle symptoms table (daily symptoms)
create table if not exists cycle_symptoms (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  symptoms text[] not null default '{}',
  symptom_severity integer check (symptom_severity between 1 and 5),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes
create index if not exists period_entries_user_date_idx on period_entries(user_id, start_date desc);
create index if not exists cycle_symptoms_user_date_idx on cycle_symptoms(user_id, date);

-- Enable RLS
alter table period_entries enable row level security;
alter table cycle_symptoms enable row level security;

-- Period entries policies
create policy "Users can view own period entries"
  on period_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own period entries"
  on period_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own period entries"
  on period_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own period entries"
  on period_entries for delete
  using (auth.uid() = user_id);

-- Cycle symptoms policies
create policy "Users can view own cycle symptoms"
  on cycle_symptoms for select
  using (auth.uid() = user_id);

create policy "Users can insert own cycle symptoms"
  on cycle_symptoms for insert
  with check (auth.uid() = user_id);

create policy "Users can update own cycle symptoms"
  on cycle_symptoms for update
  using (auth.uid() = user_id);

create policy "Users can delete own cycle symptoms"
  on cycle_symptoms for delete
  using (auth.uid() = user_id);

-- Add cycle settings to profiles
alter table profiles add column if not exists avg_cycle_length integer default 28;
alter table profiles add column if not exists avg_period_length integer default 5;
