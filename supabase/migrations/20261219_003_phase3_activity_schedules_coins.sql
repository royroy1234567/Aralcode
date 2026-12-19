-- ============================================================================
-- Aralcade GO — Phase 3: Study Activity, Study Schedules & Server-Validated Coins
-- Run this SQL in your Supabase Dashboard -> SQL Editor (after Phase 1 & Phase 2)
-- ============================================================================

-- 1. Study Sessions (powers the Study Activity Calendar & Streaks)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_key text not null,
  study_date date not null default current_date,
  deck_id uuid references public.decks(id) on delete set null,
  deck_title text not null,
  game_id text not null,
  cards_reviewed integer not null default 0 check (cards_reviewed >= 0),
  cards_mastered integer not null default 0 check (cards_mastered >= 0),
  accuracy integer not null default 0 check (accuracy between 0 and 100),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, session_key)
);

create index if not exists idx_study_sessions_user_date
  on public.study_sessions (user_id, study_date desc);

alter table public.study_sessions enable row level security;

create policy "Users can view own study sessions"
  on public.study_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own study sessions"
  on public.study_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 2. Study Schedules (Calendar Study Plans)
create table if not exists public.study_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  scheduled_date date not null,
  scheduled_time text not null,
  deck_id uuid references public.decks(id) on delete cascade,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_study_schedules_user_date
  on public.study_schedules (user_id, scheduled_date, scheduled_time);

alter table public.study_schedules enable row level security;

create policy "Users can view own study schedules"
  on public.study_schedules
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own study schedules"
  on public.study_schedules
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own study schedules"
  on public.study_schedules
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own study schedules"
  on public.study_schedules
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_study_schedules_updated_at on public.study_schedules;
create trigger trg_study_schedules_updated_at
  before update on public.study_schedules
  for each row execute function public.set_updated_at();

-- 3. Authoritative Game Pricing Catalog (easy to configure on backend)
create table if not exists public.game_catalog_prices (
  game_id text primary key,
  coin_price integer not null check (coin_price >= 0)
);

alter table public.game_catalog_prices enable row level security;

create policy "Authenticated users can read game prices"
  on public.game_catalog_prices
  for select
  to authenticated
  using (true);

insert into public.game_catalog_prices (game_id, coin_price) values
  ('flashcard-review', 0),
  ('multiple-choice', 0),
  ('true-or-false', 0),
  ('matching-game', 100),
  ('fill-in-the-blank', 120),
  ('word-scramble', 150),
  ('hidden-clues', 150),
  ('typing-challenge', 180),
  ('memory-match', 180),
  ('quiz-maze', 200),
  ('detective-mode', 220),
  ('timed-quiz', 220),
  ('crossword-challenge', 250)
on conflict (game_id) do update set coin_price = excluded.coin_price;

-- 4. User Wallets (read-only via RLS; mutated only by atomic RPCs)
create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 240 check (balance >= 0),
  daily_reward_date date not null default current_date,
  daily_reward_total integer not null default 0 check (daily_reward_total >= 0),
  updated_at timestamptz not null default now()
);

alter table public.wallets enable row level security;

create policy "Users can view own wallet"
  on public.wallets
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_wallets_updated_at on public.wallets;
create trigger trg_wallets_updated_at
  before update on public.wallets
  for each row execute function public.set_updated_at();

-- 5. Permanently Unlocked Games (read-only via RLS; mutated only by atomic RPC)
create table if not exists public.unlocked_games (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, game_id)
);

alter table public.unlocked_games enable row level security;

create policy "Users can view own unlocked games"
  on public.unlocked_games
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Coin Transaction Ledger (read-only via RLS; mutated only by atomic RPCs)
create table if not exists public.coin_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_key text,
  tx_type text not null check (tx_type in ('game-reward', 'flashcard-review-reward', 'game-unlock-purchase')),
  amount integer not null,
  title text not null,
  subtitle text not null default '',
  balance_after integer not null check (balance_after >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_coin_transactions_user_created
  on public.coin_transactions (user_id, created_at desc);

create unique index if not exists idx_coin_transactions_user_session
  on public.coin_transactions (user_id, session_key)
  where session_key is not null;

alter table public.coin_transactions enable row level security;

create policy "Users can view own coin transactions"
  on public.coin_transactions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 7. Atomic RPC: Unlock a Game with Coins (prevents race conditions & negative balances)
create or replace function public.unlock_game_with_coins(
  p_game_id text,
  p_game_title text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_price integer;
  v_balance integer;
  v_next_balance integer;
  v_already_unlocked boolean;
  v_tx_id uuid;
begin
  if v_uid is null then
    return jsonb_build_object('success', false, 'error', 'Authentication required.');
  end if;

  select coin_price into v_price
  from public.game_catalog_prices
  where game_id = p_game_id;

  if v_price is null then
    return jsonb_build_object('success', false, 'error', 'Unknown game mode.');
  end if;

  if v_price = 0 then
    return jsonb_build_object('success', false, 'error', 'This game is already free.');
  end if;

  -- Ensure wallet row exists and lock it for atomic update
  insert into public.wallets (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select balance into v_balance
  from public.wallets
  where user_id = v_uid
  for update;

  select exists(
    select 1 from public.unlocked_games
    where user_id = v_uid and game_id = p_game_id
  ) into v_already_unlocked;

  if v_already_unlocked then
    return jsonb_build_object('success', false, 'error', p_game_title || ' is already unlocked.');
  end if;

  if v_balance < v_price then
    return jsonb_build_object(
      'success', false,
      'error', 'Not enough coins. You need ' || (v_price - v_balance) || ' more coins.'
    );
  end if;

  v_next_balance := v_balance - v_price;

  update public.wallets
  set balance = v_next_balance
  where user_id = v_uid;

  insert into public.unlocked_games (user_id, game_id)
  values (v_uid, p_game_id);

  insert into public.coin_transactions (user_id, tx_type, amount, title, subtitle, balance_after)
  values (
    v_uid,
    'game-unlock-purchase',
    -v_price,
    'Unlocked ' || p_game_title,
    'Permanent game mode unlock',
    v_next_balance
  )
  returning id into v_tx_id;

  return jsonb_build_object(
    'success', true,
    'balance', v_next_balance,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.unlock_game_with_coins(text, text) from public, anon;
grant execute on function public.unlock_game_with_coins(text, text) to authenticated;

-- 8. Atomic RPC: Award Study Session Coins (prevents duplicate rewards & enforces daily cap)
create or replace function public.award_study_session_coins(
  p_session_key text,
  p_game_id text,
  p_deck_title text,
  p_correct_count integer,
  p_total_count integer,
  p_accuracy integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_daily_cap constant integer := 300;
  v_wallet public.wallets%rowtype;
  v_today date := current_date;
  v_used_today integer;
  v_remaining integer;
  v_base_reward integer := 0;
  v_awarded integer := 0;
  v_next_balance integer;
  v_tx_type text;
  v_title text;
  v_subtitle text;
begin
  if v_uid is null then
    return jsonb_build_object('coins_awarded', 0, 'error', 'Authentication required.');
  end if;

  if p_total_count <= 0 then
    return jsonb_build_object('coins_awarded', 0, 'duplicate', false, 'capped', false);
  end if;

  -- Prevent duplicate rewards for the same session
  if exists (
    select 1 from public.coin_transactions
    where user_id = v_uid and session_key = p_session_key
  ) then
    select balance into v_next_balance from public.wallets where user_id = v_uid;
    return jsonb_build_object(
      'coins_awarded', 0,
      'balance', coalesce(v_next_balance, 240),
      'duplicate', true,
      'capped', false
    );
  end if;

  -- Lock wallet
  insert into public.wallets (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_wallet
  from public.wallets
  where user_id = v_uid
  for update;

  v_used_today := case when v_wallet.daily_reward_date = v_today then v_wallet.daily_reward_total else 0 end;
  v_remaining := greatest(0, v_daily_cap - v_used_today);

  if v_remaining = 0 then
    return jsonb_build_object(
      'coins_awarded', 0,
      'balance', v_wallet.balance,
      'duplicate', false,
      'capped', true
    );
  end if;

  -- Authoritative server-side reward calculation
  if p_game_id = 'flashcard-review' then
    v_base_reward := least(35, greatest(5, 5 + p_correct_count * 3 + least(p_total_count, 10)));
    v_tx_type := 'flashcard-review-reward';
    v_title := 'Flashcard Review Reward';
    v_subtitle := p_deck_title || ' · ' || p_total_count || ' cards reviewed';
  else
    if p_accuracy < 30 and p_correct_count = 0 then
      v_base_reward := 0;
    else
      v_base_reward := least(
        60,
        greatest(
          8,
          10 + round(p_accuracy * 0.25)::integer + least(p_correct_count, 10) * 2
        )
      );
    end if;
    v_tx_type := 'game-reward';
    v_title := 'Game Completion Reward';
    v_subtitle := p_deck_title || ' · ' || p_accuracy || '% accuracy';
  end if;

  v_awarded := least(v_base_reward, v_remaining);
  v_next_balance := v_wallet.balance + v_awarded;

  if v_awarded > 0 then
    update public.wallets
    set
      balance = v_next_balance,
      daily_reward_date = v_today,
      daily_reward_total = v_used_today + v_awarded
    where user_id = v_uid;

    insert into public.coin_transactions (
      user_id, session_key, tx_type, amount, title, subtitle, balance_after
    ) values (
      v_uid, p_session_key, v_tx_type, v_awarded, v_title, v_subtitle, v_next_balance
    );
  end if;

  return jsonb_build_object(
    'coins_awarded', v_awarded,
    'balance', v_next_balance,
    'duplicate', false,
    'capped', v_awarded < v_base_reward
  );
end;
$$;

revoke all on function public.award_study_session_coins(text, text, text, integer, integer, integer) from public, anon;
grant execute on function public.award_study_session_coins(text, text, text, integer, integer, integer) to authenticated;
