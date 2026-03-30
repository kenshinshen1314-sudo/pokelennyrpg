// Game Save Service - Save/Load full game state to Supabase
import { supabase, isSupabaseEnabled } from '../lib/supabase';

export const gameSaveService = {
  // Save game state
  async saveGame(saveData) {
    if (!isSupabaseEnabled || !supabase) {
      console.log('[GameSave] Supabase not enabled, skipping save');
      return null;
    }

    console.log('[GameSave] Saving game:', saveData);
    const { data, error } = await supabase
      .from('game_saves')
      .upsert([{
        session_id: saveData.sessionId,
        player_name: saveData.playerName,
        level: saveData.level,
        xp: saveData.xp,
        hp: saveData.hp,
        max_hp: saveData.maxHp,
        captured_guests: JSON.stringify(saveData.capturedGuests || []),
        battle_stats: JSON.stringify(saveData.battleStats || { correct: 0, wrong: 0, total: 0 }),
        current_level: saveData.currentLevel || 1,
        updated_at: new Date().toISOString()
      }], {
        onConflict: 'session_id'
      });

    if (error) {
      console.error('[GameSave] Error saving game:', error);
      throw error;
    }
    console.log('[GameSave] Game saved successfully');
    return data;
  },

  // Load game state
  async loadGame(sessionId) {
    if (!isSupabaseEnabled || !supabase) {
      console.log('[GameSave] Supabase not enabled, skipping load');
      return null;
    }

    console.log('[GameSave] Loading game for session:', sessionId);
    const { data, error } = await supabase
      .from('game_saves')
      .select('*')
      .eq('session_id', sessionId)
      .single();

    if (error) {
      console.log('[GameSave] No saved game found or error:', error.message);
      return null;
    }

    console.log('[GameSave] Game loaded:', data);

    // Parse JSON fields
    let capturedGuests = [];
    let battleStats = { correct: 0, wrong: 0, total: 0 };

    try {
      capturedGuests = typeof data.captured_guests === 'string'
        ? JSON.parse(data.captured_guests)
        : (data.captured_guests || []);
    } catch (e) {
      console.warn('[GameSave] Failed to parse captured_guests:', e);
    }

    try {
      battleStats = typeof data.battle_stats === 'string'
        ? JSON.parse(data.battle_stats)
        : (data.battle_stats || { correct: 0, wrong: 0, total: 0 });
    } catch (e) {
      console.warn('[GameSave] Failed to parse battle_stats:', e);
    }

    return {
      session_id: data.session_id,
      player_name: data.player_name,
      level: data.level,
      xp: data.xp,
      hp: data.hp,
      max_hp: data.max_hp,
      captured_guests: capturedGuests,
      battle_stats: battleStats,
      current_level: data.current_level,
      unlocked_level: data.unlocked_level,
      last_played: data.last_played
    };
  }
};
