// ============================================================
// LennyRPG — Game Constants
// Sourced from DESIGN.md (2026-03-25)
// ============================================================

export const GAME = {
  // Canvas
  TILE_SIZE: 32,
  SPRITE_SIZE: 64,
  WORLD_WIDTH: 40,  // tiles
  WORLD_HEIGHT: 40, // tiles

  // Player
  PLAYER_SPEED: 160,  // pixels/sec
  ENCOUNTER_RATE: 0.15,  // 15% per step in unlocked zones
  INITIAL_HP: 100,
  INITIAL_MAX_HP: 100,

  // Battle
  QUESTIONS_PER_BATTLE: 3,
  HP_DAMAGE_PER_WRONG: 20,
  HP_PER_CORRECT: 33,  // 3 correct = 99 ≈ opponent HP

  // Progression
  XP_PER_CORRECT: 10,
  XP_PERFECT_KILL_BONUS: 15,

  // UI
  FONT_FAMILY: '"Press Start 2P"',
  MIN_FONT_SIZE: 8,
  PANEL_BG: 'rgba(26, 26, 46, 0.85)',
  PANEL_BORDER: '#2a2a4e',

  // Animation durations (ms)
  ANIM_MICRO: 100,
  ANIM_SHORT: 200,
  ANIM_MEDIUM: 350,
  ANIM_LONG: 500,

  // Viewport
  MOBILE_BREAKPOINT: 768,
} as const;

export const ZONE_COLORS = {
  zone_1: { primary: 0x4a7c59, mid: 0x6b9b6b, light: 0x8fbc8f, name: 'The Inbox' },
  zone_2: { primary: 0x4a6fa5, mid: 0x6b8cba, light: 0xa0c4e8, name: 'PM Playground' },
  zone_3: { primary: 0xc97b3d, mid: 0xe8a85c, light: 0xf5c896, name: 'Growth Lab' },
  zone_4: { primary: 0x7b5ea7, mid: 0xa67bc5, light: 0xc9a8e0, name: 'Builder\'s Dojo' },
  zone_5: { primary: 0xd4a017, mid: 0xf0c040, light: 0xf8d878, name: 'Mastery Summit' },
} as const;

export const ZONE_THRESHOLDS: Record<ZoneId, number> = {
  zone_1: 0,
  zone_2: 1000,
  zone_3: 3000,
  zone_4: 6000,
  zone_5: 10000,
};

export const SEMANTIC_COLORS = {
  success: 0x4a7c59,
  error: 0xc94a4a,
  warning: 0xc97b3d,
  info: 0x4a6fa5,
  perfect: 0xf0c040,
  textPrimary: 0xf0f0f0,
  textSecondary: 0xa0a0b0,
  textAccent: 0xf0c040,
  panelBg: 0x1a1a2e,
  panelBorder: 0x2a2a4e,
} as const;

export type ZoneId = 'zone_1' | 'zone_2' | 'zone_3' | 'zone_4' | 'zone_5';

export const ZONES: ZoneId[] = ['zone_1', 'zone_2', 'zone_3', 'zone_4', 'zone_5'];

export function getZoneByXp(xp: number): ZoneId {
  let current = 'zone_1' as ZoneId;
  for (const zone of ZONES) {
    if (xp >= ZONE_THRESHOLDS[zone]) current = zone;
  }
  return current;
}

export function getXpForNextZone(zone: ZoneId): number | null {
  const idx = ZONES.indexOf(zone);
  if (idx === ZONES.length - 1) return null;
  return ZONE_THRESHOLDS[ZONES[idx + 1]];
}
