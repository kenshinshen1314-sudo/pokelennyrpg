-- ============================================================
-- LennyRPG Supabase Schema
-- Created: 2026-03-25
-- M1: Core loop - 1 zone, 10 articles, 5s polling leaderboard
-- ============================================================

-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================
create type opponent_type as enum ('guest', 'concept');
create type question_difficulty as enum ('easy', 'medium', 'hard');
create type zone_id as enum ('zone_1', 'zone_2', 'zone_3', 'zone_4', 'zone_5');

-- ============================================================
-- TABLES
-- ============================================================

-- players: one row per anonymous player (created on first visit)
create table players (
  id          uuid primary key default gen_random_uuid(),
  username    text not null check (length(username) <= 12),
  xp          integer not null default 0 check (xp >= 0),
  level       integer not null default 1 check (level >= 1),
  zone        zone_id not null default 'zone_1',
  hp          integer not null default 100 check (hp >= 0),
  max_hp      integer not null default 100 check (max_hp > 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- collection stored as JSONB for v1 (normalized in v2)
  collection  jsonb not null default '[]'
);

-- player_opponents: normalized collection (replaces JSONB in v2)
create table player_opponents (
  id            uuid primary key default gen_random_uuid(),
  player_id     uuid not null references players(id) on delete cascade,
  opponent_id   uuid not null,  -- references opponents(id) below
  captured_at   timestamptz not null default now(),
  times_battled integer not null default 0,

  unique (player_id, opponent_id)
);

-- opponents: NPC/enemy definitions (populated from newsletter content)
create table opponents (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  type                 opponent_type not null,
  article_id           text,  -- source newsletter ID (NULL for concept characters)
  article_title        text,  -- denormalized for display without join
  pixel_art_url        text,
  zone                 zone_id not null default 'zone_1',
  zone_unlock_required integer not null default 0,  -- XP required to encounter this opponent
  spawn_weight         integer not null default 1 check (spawn_weight > 0),
  created_at           timestamptz not null default now()
);

-- article_questions: quiz questions generated from newsletter content
create table article_questions (
  id            uuid primary key default gen_random_uuid(),
  article_id    text not null,
  title         text not null,
  difficulty    question_difficulty not null,
  questions     jsonb not null,  -- array of {q, options, correct, hint?}
  zone          zone_id not null default 'zone_1',
  generated_at  timestamptz not null default now(),

  unique (article_id, difficulty)
);

-- leaderboard: materialized player stats for fast reads
create table leaderboard (
  player_id      uuid primary key references players(id) on delete cascade,
  total_xp       integer not null default 0,
  battles_won    integer not null default 0,
  perfect_kills  integer not null default 0,
  updated_at     timestamptz not null default now()
);

-- player_daily_battles: tracks battles per player per day (for TODO-2: 100/day cap)
create table player_daily_battles (
  player_id   uuid not null references players(id) on delete cascade,
  battle_date date not null default current_date,
  battle_count integer not null default 0,
  primary key (player_id, battle_date)
);

-- check_daily_battle_cap(): returns true if player can battle, false if cap reached
create or replace function check_daily_battle_cap(p_player_id uuid)
returns boolean
language plpgsql
security definer
as $$
declare
  v_today_count integer;
  v_cap integer;
begin
  v_cap := (select value->>'limit' from game_config where key = 'max_daily_battles')::integer;
  if v_cap is null then v_cap := 100; end if;

  select battle_count into v_today_count
  from player_daily_battles
  where player_id = p_player_id and battle_date = current_date;

  return coalesce(v_today_count, 0) < v_cap;
end;
$$;

-- record_daily_battle(): increment today's battle count (called after each battle)
create or replace function record_daily_battle(p_player_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  insert into player_daily_battles (player_id, battle_date, battle_count)
  values (p_player_id, current_date, 1)
  on conflict (player_id, battle_date)
  do update set battle_count = player_daily_battles.battle_count + 1;
end;
$$;

-- game_config: tunable game parameters (zone thresholds, XP curves)
create table game_config (
  key   text primary key,
  value jsonb not null
);

-- ============================================================
-- SECURITY: apply_xp_delta()
-- Delta-based XP update to prevent client manipulation.
-- Delta MUST be >= 0. Client NEVER sends absolute XP values.
-- Returns the new XP total. Throws on invalid input.
-- ============================================================
create or replace function apply_xp_delta(
  p_player_id   uuid,
  p_xp_delta    integer  -- must be >= 0
)
returns integer
language plpgsql
security definer
as $$
declare
  v_new_xp integer;
begin
  if p_xp_delta < 0 then
    raise exception 'XP delta must be non-negative (got: %)', p_xp_delta;
  end if;

  if p_xp_delta = 0 then
    return (select xp from players where id = p_player_id);
  end if;

  update players
  set
    xp         = xp + p_xp_delta,
    updated_at = now()
  where id = p_player_id
  returning xp into v_new_xp;

  -- sync leaderboard
  insert into leaderboard (player_id, total_xp, updated_at)
  values (p_player_id, v_new_xp, now())
  on conflict (player_id) do update
    set total_xp = v_new_xp, updated_at = now();

  return v_new_xp;
end;
$$;

-- ============================================================
-- SECURITY: apply_hp_delta()
-- Delta-based HP update (can be negative for damage).
-- Returns the new HP total.
-- ============================================================
create or replace function apply_hp_delta(
  p_player_id   uuid,
  p_hp_delta    integer  -- can be negative
)
returns integer
language plpgsql
security definer
as $$
declare
  v_new_hp   integer;
  v_max_hp   integer;
begin
  update players
  set hp = greatest(0, LEAST(hp + p_hp_delta, max_hp)),
      updated_at = now()
  where id = p_player_id
  returning hp into v_new_hp;

  return v_new_hp;
end;
$$;

-- ============================================================
-- SECURITY: record_battle()
-- Called after each battle. Updates player stats and leaderboard.
-- Returns void.
-- ============================================================
create or replace function record_battle(
  p_player_id       uuid,
  p_battles_won     boolean,
  p_perfect_kill    boolean,
  p_xp_earned       integer  -- must be >= 0
)
returns void
language plpgsql
security definer
as $$
begin
  -- Update leaderboard
  insert into leaderboard (player_id, total_xp, battles_won, perfect_kills, updated_at)
  values (
    p_player_id,
    (select xp from players where id = p_player_id),
    case when p_battles_won then 1 else 0 end,
    case when p_perfect_kill then 1 else 0 end,
    now()
  )
  on conflict (player_id) do update
    set total_xp       = (select xp from players where id = p_player_id),
        battles_won    = leaderboard.battles_won + case when p_battles_won then 1 else 0 end,
        perfect_kills  = leaderboard.perfect_kills + case when p_perfect_kill then 1 else 0 end,
        updated_at     = now();
end;
$$;

-- ============================================================
-- TRIGGER: auto-update leaderboard on player XP change
-- ============================================================
create or replace function sync_leaderboard_on_xp_change()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into leaderboard (player_id, total_xp, updated_at)
  values (NEW.id, NEW.xp, now())
  on conflict (player_id) do update
    set total_xp = NEW.xp, updated_at = now();
  return NEW;
end;
$$;

create trigger trg_sync_leaderboard
  after insert or update of xp on players
  for each row execute function sync_leaderboard_on_xp_change();

-- ============================================================
-- INDEXES (TODO-3: performance at scale)
-- ============================================================
create index idx_article_questions_zone_difficulty
  on article_questions(zone, difficulty);

create index idx_opponents_zone
  on opponents(zone);

create index idx_opponents_zone_spawn
  on opponents(zone, spawn_weight);

create index idx_players_xp_desc
  on players(xp desc);

create index idx_leaderboard_total_xp
  on leaderboard(total_xp desc);

create index idx_player_opponents_player
  on player_opponents(player_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table players enable row level security;
alter table player_opponents enable row level security;
alter table leaderboard enable row level security;
alter table opponents enable row level security;
alter table article_questions enable row level security;
alter table game_config enable row level security;

-- players: can only read/write own row
create policy "players_self_rw"
  on players for all
  using (auth.uid() = id);

-- player_opponents: can only read/write own collection
create policy "player_opponents_self_rw"
  on player_opponents for all
  using (exists (
    select 1 from players where id = player_id and auth.uid() = id
  ));

-- leaderboard: publicly readable, only writable by owner
create policy "leaderboard_public_read"
  on leaderboard for select using (true);

create policy "leaderboard_self_write"
  on leaderboard for all
  using (auth.uid() = player_id);

-- opponents: publicly readable (read-only for players)
create policy "opponents_public_read"
  on opponents for select using (true);

-- article_questions: publicly readable
create policy "article_questions_public_read"
  on article_questions for select using (true);

-- game_config: publicly readable
create policy "game_config_public_read"
  on game_config for select using (true);

-- ============================================================
-- SEED DATA: game_config (TODO-5: config-driven thresholds)
-- ============================================================
insert into game_config (key, value) values
(
  'zone_thresholds',
  '{"zone_1": 0, "zone_2": 1000, "zone_3": 3000, "zone_4": 6000, "zone_5": 10000}'::jsonb
),
(
  'zone_names',
  jsonb_build_object(
    'zone_1', 'The Inbox',
    'zone_2', 'PM Playground',
    'zone_3', 'Growth Lab',
    'zone_4', 'Builder''s Dojo',
    'zone_5', 'Mastery Summit'
  )
),
(
  'encounter_rate',
  '{"zone_1": 0.10, "zone_2": 0.12, "zone_3": 0.15, "zone_4": 0.15, "zone_5": 0.18}'::jsonb
),
(
  'xp_perfect_kill_bonus',
  '{"zone_1": 10, "zone_2": 20, "zone_3": 30, "zone_4": 40, "zone_5": 50}'::jsonb
),
(
  'max_daily_battles',
  '{"limit": 100}'::jsonb
);

-- ============================================================
-- SEED DATA: starter opponents (Zone 1 - The Inbox)
-- 5 concept characters for M1, guest opponents added after quiz generation
-- ============================================================
insert into opponents (name, type, article_id, article_title, zone, zone_unlock_required, spawn_weight) values
  ('The Inbox Gatekeeper', 'concept', NULL, 'Welcome to The Inbox', 'zone_1', 0, 10),
  ('Habit Hunter',         'concept', NULL, 'Habit Frameworks',   'zone_1', 0, 8),
  ('Framework Dragon',     'concept', NULL, 'PM Frameworks',       'zone_1', 0, 6),
  ('Growth Golem',         'concept', NULL, 'Growth Tactics',      'zone_1', 200, 5),
  ('Builder Bard',        'concept', NULL, 'Builder''s Dojo',      'zone_1', 500, 3);

-- ============================================================
-- HELPER VIEW: top_leaderboard (used by client)
-- ============================================================
create or replace view top_leaderboard as
select
  l.player_id,
  p.username,
  l.total_xp,
  l.battles_won,
  l.perfect_kills,
  p.level,
  p.zone,
  rank() over (order by l.total_xp desc) as rank
from leaderboard l
join players p on p.id = l.player_id
order by l.total_xp desc
limit 100;
