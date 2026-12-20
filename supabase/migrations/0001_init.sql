-- CãoCalmo MVP — Initial database schema
-- Strictly aligned with docs/SPEC.md Section 6

create extension if not exists pgcrypto;

-- Trigger helper for updated_at columns
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles (id = auth.users.id)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

-- 2. entitlements (additive flags; mutated strictly server-side via service_role)
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  has_core boolean not null default false,
  has_bump_toys boolean not null default false,
  has_upsell_chef boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger trg_entitlements_updated_at
  before update on public.entitlements
  for each row
  execute function public.set_updated_at();

-- 3. dogs
create table public.dogs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  size text not null check (size in ('small', 'medium', 'large')),
  age_stage text not null check (age_stage in ('puppy', 'adult', 'senior')),
  main_issue text not null check (main_issue in ('potty', 'barking', 'separation')),
  hours_alone integer not null check (hours_alone between 0 and 24),
  created_at timestamptz not null default now()
);

-- 4. daily_plans (day_number 1..7)
create table public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dog_id uuid not null references public.dogs(id) on delete cascade,
  day_number smallint not null check (day_number between 1 and 7),
  tasks jsonb not null default '[]'::jsonb,
  completed_task_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (dog_id, day_number)
);

-- 5. potty_logs
create table public.potty_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dog_id uuid not null references public.dogs(id) on delete cascade,
  status text not null check (status in ('hit', 'miss')),
  period text not null check (period in ('manha', 'tarde', 'noite', 'madrugada')),
  note text,
  occurred_at timestamptz not null default now()
);

-- 6. exit_timer_sessions
create table public.exit_timer_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dog_id uuid not null references public.dogs(id) on delete cascade,
  target_seconds integer not null check (target_seconds >= 10),
  actual_seconds integer not null check (actual_seconds >= 0),
  reaction text not null check (reaction in ('calm', 'restless', 'barked')),
  next_recommended_seconds integer not null check (next_recommended_seconds >= 10),
  created_at timestamptz not null default now()
);

-- 7. webhook_events (idempotent log; service_role only)
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null unique,
  event_type text not null,
  product_sku text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

-- 8. ai_usage_logs (rate limit & auditing; writes server-side via service_role)
create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null,
  tokens_in integer not null default 0 check (tokens_in >= 0),
  tokens_out integer not null default 0 check (tokens_out >= 0),
  created_at timestamptz not null default now()
);

-- Indexes
create index idx_dogs_user_id on public.dogs (user_id);

create index idx_daily_plans_user_id on public.daily_plans (user_id);
create index idx_daily_plans_dog_id on public.daily_plans (dog_id);

create index idx_potty_logs_user_id on public.potty_logs (user_id);
create index idx_potty_logs_dog_id on public.potty_logs (dog_id);
create index idx_potty_logs_occurred_at on public.potty_logs (occurred_at desc);
create index idx_potty_logs_dog_occurred_at on public.potty_logs (dog_id, occurred_at desc);

create index idx_exit_timer_sessions_user_id on public.exit_timer_sessions (user_id);
create index idx_exit_timer_sessions_dog_id on public.exit_timer_sessions (dog_id);

create index idx_ai_usage_logs_user_id on public.ai_usage_logs (user_id);
create index idx_ai_usage_logs_user_created_at on public.ai_usage_logs (user_id, created_at desc);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.dogs enable row level security;
alter table public.daily_plans enable row level security;
alter table public.potty_logs enable row level security;
alter table public.exit_timer_sessions enable row level security;
alter table public.webhook_events enable row level security;
alter table public.ai_usage_logs enable row level security;

-- profiles policies
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- entitlements policies (read-only for users; mutations only via service_role)
create policy "entitlements_select_own"
  on public.entitlements for select
  to authenticated
  using (auth.uid() = user_id);

-- dogs policies
create policy "dogs_select_own"
  on public.dogs for select
  to authenticated
  using (auth.uid() = user_id);

create policy "dogs_insert_own"
  on public.dogs for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "dogs_update_own"
  on public.dogs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "dogs_delete_own"
  on public.dogs for delete
  to authenticated
  using (auth.uid() = user_id);

-- daily_plans policies
create policy "daily_plans_select_own"
  on public.daily_plans for select
  to authenticated
  using (auth.uid() = user_id);

create policy "daily_plans_insert_own"
  on public.daily_plans for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "daily_plans_update_own"
  on public.daily_plans for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily_plans_delete_own"
  on public.daily_plans for delete
  to authenticated
  using (auth.uid() = user_id);

-- potty_logs policies
create policy "potty_logs_select_own"
  on public.potty_logs for select
  to authenticated
  using (auth.uid() = user_id);

create policy "potty_logs_insert_own"
  on public.potty_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "potty_logs_update_own"
  on public.potty_logs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "potty_logs_delete_own"
  on public.potty_logs for delete
  to authenticated
  using (auth.uid() = user_id);

-- exit_timer_sessions policies
create policy "exit_timer_sessions_select_own"
  on public.exit_timer_sessions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "exit_timer_sessions_insert_own"
  on public.exit_timer_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "exit_timer_sessions_update_own"
  on public.exit_timer_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "exit_timer_sessions_delete_own"
  on public.exit_timer_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- ai_usage_logs policies (read-only for users; writes only via service_role)
create policy "ai_usage_logs_select_own"
  on public.ai_usage_logs for select
  to authenticated
  using (auth.uid() = user_id);

-- webhook_events: strictly service_role only (no policies for anon/authenticated)
revoke all on public.webhook_events from anon, authenticated;
