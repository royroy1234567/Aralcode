-- ============================================================================
-- Aralcade GO — Phase 2: Decks & Flashcards
-- Run this SQL in your Supabase Dashboard -> SQL Editor (after Phase 1)
-- ============================================================================

-- 1. Decks table
create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'General',
  last_studied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_decks_user_id_created
  on public.decks (user_id, created_at desc);

alter table public.decks enable row level security;

create policy "Users can view own decks"
  on public.decks
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own decks"
  on public.decks
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own decks"
  on public.decks
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own decks"
  on public.decks
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_decks_updated_at on public.decks;
create trigger trg_decks_updated_at
  before update on public.decks
  for each row execute function public.set_updated_at();

-- 2. Cards table (Term/Question & Definition/Answer)
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.decks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  answer text not null,
  wrong_answers text[] not null default '{}',
  status text not null default 'due' check (status in ('due', 'learning', 'mastered')),
  source text check (source in ('manual', 'paste', 'upload')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cards_deck_id_pos
  on public.cards (deck_id, position, created_at desc);

create index if not exists idx_cards_user_id_status
  on public.cards (user_id, status);

alter table public.cards enable row level security;

create policy "Users can view own cards"
  on public.cards
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own cards"
  on public.cards
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.decks d
      where d.id = deck_id and d.user_id = (select auth.uid())
    )
  );

create policy "Users can update own cards"
  on public.cards
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own cards"
  on public.cards
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_cards_updated_at on public.cards;
create trigger trg_cards_updated_at
  before update on public.cards
  for each row execute function public.set_updated_at();
