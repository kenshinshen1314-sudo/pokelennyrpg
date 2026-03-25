# Design System — LennyRPG

## Product Context
- **What this is:** A Pokémon-style RPG that transforms Lenny's newsletter into a playable adventure. Players explore a pixel world, battle opponents by answering quiz questions from actual newsletter content, capture opponents into a collection, earn XP and level up, and compete on a global leaderboard.
- **Who it's for:** Newsletter readers who want a fun, game-like way to engage with and retain newsletter content.
- **Space/industry:** Edutainment / Quiz RPG / Newsletter community
- **Project type:** Web game (Phaser 3) with Supabase backend

## Aesthetic Direction
- **Direction:** Retro-Futuristic Pixel
- **Decoration level:** Expressive — layered depth, pixel-art chrome, zone-specific color identities
- **Mood:** Nostalgic 16-bit RPG nostalgia meets modern game UI clarity. The world feels lived-in; every screen has warmth and personality. The pixel aesthetic is authentic, not ironic.
- **Reference sites:** Classic Game Boy Color RPGs, modern pixel art games (Celeste, Shovel Knight), Lenny's own site aesthetic

## Typography
- **Display/Hero:** Press Start 2P — Google Fonts. All in-game text uses this. No substitutes (pixel bitmap font, non-negotiable for authenticity).
- **Body:** Press Start 2P (same as display — bitmap fonts don't have a separate body variant)
- **UI/Labels:** Press Start 2P
- **Data/Tables:** Press Start 2P with tabular-nums rendering (CSS `font-variant-numeric: tabular-nums`)
- **Code:** N/A (no code in UI)
- **Loading:** Press Start 2P 12px minimum enforced at all viewport sizes
- **Scale:**
  - Display: 24px (hero titles, zone names)
  - Heading: 16px (screen titles, opponent names)
  - Body: 12px (question text, descriptions)
  - UI: 10px (labels, metadata, button text)
  - Micro: 8px (timestamps, small badges)

## Color

### Zone Palettes (primary identity — each zone has a distinct color story)
| Zone | Primary | Mid | Light | Usage |
|------|---------|-----|-------|-------|
| Zone 1: The Inbox | `#4a7c59` | `#6b9b6b` | `#8fbc8f` | Warm greens — email/inbox theme |
| Zone 2: PM Playground | `#4a6fa5` | `#6b8cba` | `#a0c4e8` | Blues — project management |
| Zone 3: Growth Lab | `#c97b3d` | `#e8a85c` | `#f5c896` | Oranges — growth/publisher |
| Zone 4: Builder's Dojo | `#7b5ea7` | `#a67bc5` | `#c9a8e0` | Purples — building/construction |
| Zone 5: Mastery Summit | `#d4a017` | `#f0c040` | `#f8d878` | Gold — achievement/mastery |

### UI Chrome
- **Panel background:** `#1a1a2e` @ 85% opacity — dark blue-black panels
- **Panel border:** `#2a2a4e` — subtle stepped pixel border
- **Text primary:** `#f0f0f0` — off-white
- **Text secondary:** `#a0a0b0` — muted gray
- **Text accent:** `#f0c040` — gold for XP, scores

### Semantic
- **Success:** `#4a7c59` (green — correct answer)
- **Error/Wrong:** `#c94a4a` (red — wrong answer, HP damage)
- **Warning:** `#c97b3d` (orange — low HP)
- **Info:** `#4a6fa5` (blue — neutral info)
- **Perfect:** `#f0c040` (gold — perfect kill)

## Spacing
- **Base unit:** 4px — all spacing is a multiple of 4
- **Density:** Comfortable — pixel art breathes; tight spacing kills the aesthetic
- **Scale:**
  - `4xs`: 2px
  - `3xs`: 4px
  - `2xs`: 8px
  - `xs`: 12px
  - `sm`: 16px
  - `md`: 24px
  - `lg`: 32px
  - `xl`: 48px
  - `2xl`: 64px
  - `3xl`: 96px

## Layout
- **Approach:** Hybrid — game canvas is full-screen (no chrome), UI overlays use pixel-art panels
- **Grid:** 32×32px world tiles, 64×64px character sprites, 4px base spacing unit
- **Max content width:** Full viewport (game-first, no max-width constraint)
- **Border radius:** Hierarchical — 0px on game elements (pixel-perfect), 4px on UI panels (stepped corners, not rounded), 0px on buttons (authentic pixel)
- **UI Chrome:** Dark semi-transparent panels with 4px stepped pixel borders

## Motion
- **Approach:** Expressive — every interaction has choreographed feedback
- **Easing:**
  - Enter: `ease-out` (elements arrive with momentum)
  - Exit: `ease-in` (elements leave quickly)
  - Move: `ease-in-out` (camera, sprites)
- **Duration:**
  - Micro: 50–100ms (button press feedback)
  - Short: 150–250ms (HP bar changes, answer feedback)
  - Medium: 250–400ms (scene transitions, panel reveals)
  - Long: 400–700ms (zone transitions, perfect kill)
- **Battle animations:**
  - Correct answer: HP bar decreases with red flash, "+XP" floats up
  - Wrong answer: Screen shake (2px, 100ms), player HP decreases
  - Perfect kill: Gold particle burst, "PERFECT!" banner with glow
  - Player defeated: Screen fade to red tint (200ms), "Retreated..." auto-return after 1.5s
  - Opponent captured: Spin animation on sprite, "Added!" toast (2s auto-dismiss)
  - Zone transition: 500ms fade through black with centered zone name
  - Battle transition: 200ms fade, enemy sprite drops in from top

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-25 | Initial design system created | Created by /design-consultation |
| 2026-03-25 | Press Start 2P as only font | Pixel art authenticity — no substitute viable |
| 2026-03-25 | 5-zone color palette | Each zone has distinct identity, reinforces content themes |
| 2026-03-25 | 4px base spacing | Pixel-art grid alignment, authentic retro feel |
| 2026-03-25 | Stepped borders (4px) | Pixel art style — no rounded corners on game elements |
| 2026-03-25 | No battle timer (M1) | Learning-friendly; no pressure — design spec principle |
| 2026-03-25 | Sound default off | "Tap to enable sound" on first load — opt-in |
| 2026-03-25 | Full-screen touch (mobile) | Tap-to-walk, no D-pad — cleaner mobile experience |
| 2026-03-25 | Leaderboard in-place updates | Reduces visual distraction vs. row reordering |
| 2026-03-25 | 12-char max username | Auto-generated "Player_XXXX" is 11 chars — consistent |
