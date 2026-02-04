-- Migration: Add water tracking and streaks
-- Run this SQL in your Supabase SQL Editor AFTER the initial schema

-- Water entries table
create table if not exists water_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  amount_ml integer not null default 250,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create index for water entries
create index if not exists water_entries_user_date_idx on water_entries(user_id, date);

-- Enable RLS on water_entries
alter table water_entries enable row level security;

-- Water entries policies
create policy "Users can view own water entries"
  on water_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own water entries"
  on water_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own water entries"
  on water_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own water entries"
  on water_entries for delete
  using (auth.uid() = user_id);

-- Add water goal to profiles
alter table profiles add column if not exists target_water_ml integer default 2500;
