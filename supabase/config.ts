import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,  // anonymous sessions, no persistence needed
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 1,  // throttle to avoid rate limits
    },
  },
});

// ============================================================
// TYPE DEFINITIONS
// ============================================================
export type ZoneId = 'zone_1' | 'zone_2' | 'zone_3' | 'zone_4' | 'zone_5';
export type OpponentType = 'guest' | 'concept';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface Player {
  id: string;
  username: string;
  xp: number;
  level: number;
  zone: ZoneId;
  hp: number;
  max_hp: number;
  collection: CollectionItem[];
  created_at: string;
  updated_at: string;
}

export interface CollectionItem {
  opponent_id: string;
  captured_at: string;
}

export interface Opponent {
  id: string;
  name: string;
  type: OpponentType;
  article_id: string | null;
  article_title: string | null;
  pixel_art_url: string | null;
  zone: ZoneId;
  zone_unlock_required: number;
  spawn_weight: number;
}

export interface Question {
  q: string;
  options: [string, string, string, string];
  correct: number;  // index 0-3
  hint?: string;
}

export interface ArticleQuestion {
  id: string;
  article_id: string;
  title: string;
  difficulty: QuestionDifficulty;
  questions: Question[];
  zone: ZoneId;
}

export interface LeaderboardEntry {
  player_id: string;
  username: string;
  total_xp: number;
  battles_won: number;
  perfect_kills: number;
  level: number;
  zone: ZoneId;
  rank: number;
}

export interface GameConfig {
  zone_thresholds: Record<ZoneId, number>;
  zone_names: Record<ZoneId, string>;
  encounter_rate: Record<ZoneId, number>;
  xp_perfect_kill_bonus: Record<ZoneId, number>;
  max_daily_battles: { limit: number };
}

// ============================================================
// API FUNCTIONS
// ============================================================

/**
 * Create a new anonymous player with auto-generated username.
 * Called once on first visit.
 */
export async function createPlayer(): Promise<Player> {
  const username = `Player_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  const { data, error } = await supabase
    .from('players')
    .insert({ username })
    .select()
    .single();

  if (error) throw new Error(`Failed to create player: ${error.message}`);
  return data;
}

/**
 * Get or create player. Returns existing player if anon auth session exists.
 */
export async function getOrCreatePlayer(): Promise<Player> {
  // Check for existing session
  const { data: { session } } = await supabase.auth.getSession();

  if (session?.user) {
    const { data, error } = await supabase
      .from('players')
      .select()
      .eq('id', session.user.id)
      .single();

    if (data && !error) return data;
  }

  // Create new player with anonymous auth
  const { data: authData, error: authError } = await supabase.auth.signInAnonymously();
  if (authError) throw new Error(`Auth failed: ${authError.message}`);

  const player = await createPlayer();
  return player;
}

/**
 * Apply XP delta (server-computed, never client-absolute).
 * Security: negative deltas are rejected by the DB function.
 */
export async function applyXpDelta(delta: number): Promise<number> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .rpc('apply_xp_delta', {
      p_player_id: session.user.id,
      p_xp_delta: delta,
    });

  if (error) throw new Error(`XP update failed: ${error.message}`);
  return data as number;
}

/**
 * Apply HP delta (can be negative for damage).
 */
export async function applyHpDelta(delta: number): Promise<number> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .rpc('apply_hp_delta', {
      p_player_id: session.user.id,
      p_hp_delta: delta,
    });

  if (error) throw new Error(`HP update failed: ${error.message}`);
  return data as number;
}

/**
 * Record battle outcome and sync leaderboard.
 */
export async function recordBattle(
  battlesWon: boolean,
  perfectKill: boolean,
  xpEarned: number
): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('Not authenticated');

  const { error } = await supabase.rpc('record_battle', {
    p_player_id: session.user.id,
    p_battles_won: battlesWon,
    p_perfect_kill: perfectKill,
    p_xp_earned: xpEarned,
  });

  if (error) throw new Error(`Record battle failed: ${error.message}`);
}

/**
 * Get top 100 leaderboard entries.
 */
export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from('top_leaderboard')
    .select('*');

  if (error) throw new Error(`Leaderboard fetch failed: ${error.message}`);
  return data || [];
}

/**
 * Get questions for a specific zone and difficulty.
 * Server samples 3 random questions for the battle.
 */
export async function getQuestions(
  zone: ZoneId,
  difficulty: QuestionDifficulty
): Promise<Question[]> {
  const { data, error } = await supabase
    .from('article_questions')
    .select('questions')
    .eq('zone', zone)
    .eq('difficulty', difficulty)
    .limit(5);  // fetch pool, client picks 3 randomly

  if (error) throw new Error(`Questions fetch failed: ${error.message}`);
  if (!data || data.length === 0) return [];

  // Client-side: pick 3 random from the pool
  const allQuestions = data.flatMap((d: { questions: Question[] }) => d.questions);
  const shuffled = allQuestions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

/**
 * Get a random opponent for the player's current zone.
 */
export async function getRandomOpponent(zone: ZoneId, playerXp: number): Promise<Opponent | null> {
  const { data, error } = await supabase
    .from('opponents')
    .select('*')
    .eq('zone', zone)
    .lte('zone_unlock_required', playerXp)
    .orderBy('spawn_weight', { ascending: false });

  if (error) throw new Error(`Opponent fetch failed: ${error.message}`);
  if (!data || data.length === 0) return null;

  // Weighted random selection
  const totalWeight = data.reduce((sum: number, o: Opponent) => sum + o.spawn_weight, 0);
  let random = Math.random() * totalWeight;
  for (const opponent of data) {
    random -= opponent.spawn_weight;
    if (random <= 0) return opponent;
  }
  return data[0];
}

/**
 * Get game configuration.
 */
export async function getGameConfig(): Promise<GameConfig | null> {
  const { data, error } = await supabase
    .from('game_config')
    .select('key, value');

  if (error) throw new Error(`Config fetch failed: ${error.message}`);
  if (!data) return null;

  const config: Partial<GameConfig> = {};
  for (const row of data) {
    (config as Record<string, unknown>)[row.key] = row.value;
  }
  return config as GameConfig;
}

/**
 * Get player's current zone thresholds and next zone info.
 */
export function getZoneInfo(xp: number, config: GameConfig): {
  currentZone: ZoneId;
  nextZone: ZoneId | null;
  xpToNextZone: number;
} {
  const thresholds = config.zone_thresholds;
  const zones: ZoneId[] = ['zone_1', 'zone_2', 'zone_3', 'zone_4', 'zone_5'];

  let currentZone: ZoneId = 'zone_1';
  for (const zone of zones) {
    if (xp >= thresholds[zone]) {
      currentZone = zone;
    }
  }

  const currentIndex = zones.indexOf(currentZone);
  const nextZone = currentIndex < zones.length - 1 ? zones[currentIndex + 1] : null;
  const xpToNextZone = nextZone ? Math.max(0, thresholds[nextZone] - xp) : 0;

  return { currentZone, nextZone, xpToNextZone };
}
