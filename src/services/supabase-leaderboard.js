// Supabase leaderboard - global, real-time, free
// Uses Row Level Security (RLS) for safe public access

import { supabase, isSupabaseEnabled } from '../lib/supabase';

function ensureSupabase() {
  if (!isSupabaseEnabled || !supabase) {
    return false;
  }
  return true;
}

export const leaderboardService = {
  // Get top 50 players
  async getLeaderboard() {
    if (!ensureSupabase()) return [];
    const { data, error } = await supabase
      .from('anonymous_leaderboard')
      .select('*')
      .order('level', { ascending: false })
      .order('xp', { ascending: false })
      .order('captured', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data;
  },

  // Save player score
  async saveScore(playerData) {
    console.log('[Leaderboard Service] saveScore called with:', playerData);
    if (!ensureSupabase()) {
      console.log('[Leaderboard Service] Supabase not enabled');
      return null;
    }

    // Use upsert to update same session or create new entry
    console.log('[Leaderboard Service] Upserting to anonymous_leaderboard...');
    const { data, error } = await supabase
      .from('anonymous_leaderboard')
      .upsert([{
        session_id: playerData.sessionId,
        player_name: playerData.name,
        level: playerData.level,
        xp: playerData.xp,
        max_hp: playerData.maxHp,
        captured: playerData.captured,
        total: playerData.total,
        accuracy: playerData.accuracy,
        correct: playerData.correct,
        wrong: playerData.wrong,
        updated_at: new Date().toISOString()
      }], {
        onConflict: 'session_id',
        ignoreDuplicates: false
      });

    if (error) {
      console.error('[Leaderboard Service] Error:', error);
      throw error;
    }
    console.log('[Leaderboard Service] Success:', data);
    return data;
  },

  // Get player rank
  async getPlayerRank(playerName) {
    if (!ensureSupabase()) return null;
    const { data, error } = await supabase
      .from('leaderboard')
      .select('player_name, level, xp, captured')
      .order('level', { ascending: false })
      .order('xp', { ascending: false })
      .order('captured', { ascending: false });

    if (error) throw error;

    const index = data.findIndex(p => p.player_name === playerName);
    return index >= 0 ? index + 1 : null;
  },

  // Subscribe to real-time updates (optional)
  subscribeToLeaderboard(callback) {
    if (!ensureSupabase()) return { unsubscribe: () => {} };
    return supabase
      .channel('leaderboard_changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'leaderboard' },
        callback
      )
      .subscribe();
  }
};
