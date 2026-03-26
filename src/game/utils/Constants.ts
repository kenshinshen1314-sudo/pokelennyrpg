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

export const ZONE_COLORS: Record<ZoneId, {
  primary: number; bright: number; dark: number; mid: number;
  text: string; name: string;
}> = {
  zone_1: { primary: 0x4a7c59, bright: 0x6b9b6b, dark: 0x2d5a3a, mid: 0x5a9e73, text: '#c8f0c8', name: 'The Inbox' },
  zone_2: { primary: 0x4a6fa5, bright: 0x6b8cba, dark: 0x2a4a7a, mid: 0x5a8fc8, text: '#c8e0f0', name: 'PM Playground' },
  zone_3: { primary: 0xc97b3d, bright: 0xe8a85c, dark: 0x8a4a1a, mid: 0xe8a040, text: '#f8e8c8', name: 'Growth Lab' },
  zone_4: { primary: 0x7b5ea7, bright: 0xa67bc5, dark: 0x4a2a7a, mid: 0x9060b8, text: '#e0c8f0', name: 'Builder\'s Dojo' },
  zone_5: { primary: 0xd4a017, bright: 0xf0c040, dark: 0x8a6000, mid: 0xe8a820, text: '#f8f0c0', name: 'Mastery Summit' },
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
