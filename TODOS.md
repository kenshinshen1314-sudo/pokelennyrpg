# LennyRPG TODOS
Generated from /plan-ceo-review and /plan-eng-review on 2026-03-25

## M1 TODOs (Ship First)

### Architecture
- [ ] **TODO-1:** `apply_xp_delta()` DB function — delta must be ≥0, enforced in SQL. Prevents XP client manipulation.
  - Why: Security — current plan allows client to set arbitrary XP values
  - Pros: Eliminates XP manipulation attack vector
  - Cons: Breaking API change if old client version shipped
  - Effort: S
  - Priority: P1
  - Depends on: Supabase schema setup

- [ ] **TODO-2:** Daily answer cap — max 100 battles/day per player
  - Why: Without cap, bots can farm leaderboard
  - Pros: Leaderboard integrity, fair play
  - Cons: Slight UX friction for power users
  - Effort: M
  - Priority: P2
  - Depends on: players table

### Performance
- [ ] **TODO-3:** DB indexes — `article_questions(zone, difficulty)`, `opponents(zone)`, `players(xp DESC)`
  - Why: Leaderboard query without index will be slow at scale
  - Pros: Query performance at scale
  - Cons: Slight schema complexity
  - Effort: S
  - Priority: P2
  - Depends on: Supabase schema

### Data Model
- [ ] **TODO-4:** Normalize `players.collection JSONB` → `player_opponents` join table
  - Why: JSONB arrays degrade >100 items. Full collection = slow reads.
  - Pros: Queryable, supports aggregation (count by zone)
  - Cons: Migration complexity
  - Effort: L
  - Priority: P3
  - Depends on: v2 — defer until MVP validates core loop

- [ ] **TODO-5:** Config-driven zone thresholds via `game_config` table
  - Why: Hardcoded thresholds require code changes to tune
  - Pros: Game designers can tune without engineering
  - Cons: Slight added complexity
  - Effort: S
  - Priority: P3
  - Depends on: v2

## M2 TODOs (Post-M1)
- [ ] Realtime leaderboard subscriptions (replace polling)
- [ ] Full 349 article quiz seed
- [ ] All 5 zones populated with opponents
- [ ] Opponents table: `zone_id` + `spawn_weight` columns

## M3 TODOs (Final Polish)
- [ ] Full 200+ pixel art avatars (DALL-E 3 → Sharp → Supabase Storage)
- [ ] SFX + BGM integration
- [ ] Difficulty tiers by player level (Easy/Med/Hard selection)
- [ ] Article bookmark system (blocked: content URL source TBD)

## Not Yet Scheduled
- PvP asynchronous battle (requires social graph design)
- Dark mode aesthetic (post-launch)
- Admin CMS for questions (CLI + direct DB only for v1)
- Mobile app (responsive web only for v1)
