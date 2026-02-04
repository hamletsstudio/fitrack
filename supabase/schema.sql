-- Health Tracker Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  target_calories integer default 2000,
  target_weight decimal(5,1),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Food entries table
create table food_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  food_name text not null,
  calories integer not null default 0,
  protein decimal(6,1),
  carbs decimal(6,1),
  fat decimal(6,1),
  serving_size text,
  barcode text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Custom foods table (user's personal food database)
create table custom_foods (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  calories integer not null default 0,
  protein decimal(6,1),
  carbs decimal(6,1),
  fat decimal(6,1),
  serving_size text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Exercise entries table
create table exercise_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  exercise_type text not null,
  duration_minutes integer not null,
  calories_burned integer,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Weight entries table
create table weight_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  weight decimal(5,1) not null,
  unit text not null default 'lbs' check (unit in ('lbs', 'kg')),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Mood entries table
create table mood_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  mood integer not null check (mood >= 1 and mood <= 5),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Medication entries table (for semiglutide injections)
create table medication_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null default current_date,
  dosage decimal(4,2) not null,
  unit text not null default 'mg',
  injection_site text not null check (injection_site in ('abdomen', 'thigh_left', 'thigh_right', 'arm_left', 'arm_right')),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for better query performance
create index food_entries_user_date_idx on food_entries(user_id, date);
create index exercise_entries_user_date_idx on exercise_entries(user_id, date);
create index weight_entries_user_date_idx on weight_entries(user_id, date);
create index mood_entries_user_date_idx on mood_entries(user_id, date);
create index medication_entries_user_date_idx on medication_entries(user_id, date);
create index custom_foods_user_idx on custom_foods(user_id);

-- Row Level Security (RLS) policies
-- Enable RLS on all tables
alter table profiles enable row level security;
alter table food_entries enable row level security;
alter table custom_foods enable row level security;
alter table exercise_entries enable row level security;
alter table weight_entries enable row level security;
alter table mood_entries enable row level security;
alter table medication_entries enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- Food entries policies
create policy "Users can view own food entries"
  on food_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own food entries"
  on food_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own food entries"
  on food_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own food entries"
  on food_entries for delete
  using (auth.uid() = user_id);

-- Custom foods policies
create policy "Users can view own custom foods"
  on custom_foods for select
  using (auth.uid() = user_id);

create policy "Users can insert own custom foods"
  on custom_foods for insert
  with check (auth.uid() = user_id);

create policy "Users can update own custom foods"
  on custom_foods for update
  using (auth.uid() = user_id);

create policy "Users can delete own custom foods"
  on custom_foods for delete
  using (auth.uid() = user_id);

-- Exercise entries policies
create policy "Users can view own exercise entries"
  on exercise_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own exercise entries"
  on exercise_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own exercise entries"
  on exercise_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own exercise entries"
  on exercise_entries for delete
  using (auth.uid() = user_id);

-- Weight entries policies
create policy "Users can view own weight entries"
  on weight_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own weight entries"
  on weight_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own weight entries"
  on weight_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own weight entries"
  on weight_entries for delete
  using (auth.uid() = user_id);

-- Mood entries policies
create policy "Users can view own mood entries"
  on mood_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own mood entries"
  on mood_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own mood entries"
  on mood_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own mood entries"
  on mood_entries for delete
  using (auth.uid() = user_id);

-- Medication entries policies
create policy "Users can view own medication entries"
  on medication_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own medication entries"
  on medication_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own medication entries"
  on medication_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own medication entries"
  on medication_entries for delete
  using (auth.uid() = user_id);
