-- Run this in the Supabase SQL editor. Row Level Security is mandatory.
create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.learner_progress enable row level security;

drop policy if exists "Learners can read their own progress" on public.learner_progress;
create policy "Learners can read their own progress"
  on public.learner_progress for select
  using (auth.uid() = user_id);

drop policy if exists "Learners can insert their own progress" on public.learner_progress;
create policy "Learners can insert their own progress"
  on public.learner_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "Learners can update their own progress" on public.learner_progress;
create policy "Learners can update their own progress"
  on public.learner_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
