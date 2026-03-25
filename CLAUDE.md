# LennyRPG — Project Context

## What This Is
A Pokémon-style RPG that transforms Lenny's 349 newsletter issues into a playable adventure. Built with Phaser 3 + Supabase + Vercel.

## Source Content
- Newsletters: `/Users/kenshin/obsidian_workspace/Resources/newsletters/lenny/02-newsletters/` (349 MD files)
- Podcast guests: `/Users/kenshin/obsidian_workspace/Resources/newsletters/lenny/03-podcasts/` (~200 guest files)

## Plan Documents
- CEO Plan: `.gstack/projects/lennyrpg/ceo-plans/2026-03-25-lennyrpg.md`
- Design Spec: `docs/design-spec.md`
- Test Plan: `docs/test-plan.md`

## Architecture
- **Game:** Phaser 3 (top-down 2D pixel exploration)
- **Backend:** Supabase (anonymous auth, players, leaderboard, questions, opponents)
- **Deployment:** Vercel (static frontend)
- **AI Pipeline:** OpenAI API → quiz generation CLI; DALL-E 3 → pixel art pipeline

## Milestones
- **M1 (Ship First):** Core loop, 1 zone, 10 articles, 5s polling leaderboard
- **M2:** 5 zones, 349 articles, realtime leaderboard
- **M3:** 200 pixel avatars, SFX/BGM, difficulty tiers

## Key Design Decisions
- No battle timer (learning-friendly)
- Sound off by default
- Full-screen touch on mobile (no D-pad)
- apply_xp_delta() DB function for XP security (no absolute XP values from client)

## Design System
Always read DESIGN.md before making any visual or UI decisions.
All font choices, colors, spacing, and aesthetic direction are defined there.
Do not deviate without explicit user approval.
In QA mode, flag any code that doesn't match DESIGN.md.

## Tech Stack References
- Lenny's original: https://github.com/lennyrpg/lennyrpg
- Supabase JS: https://supabase.com/docs
- Phaser 3: https://phaser.io/phaser3
