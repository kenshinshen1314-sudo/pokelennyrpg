/**
 * GuestData.js
 * Handles loading and processing guest data from questions.json and avatar images
 */

import { STAGE_CONFIG, STAGE_NAME_ALIASES } from './StageConfig';
import { cleanGuestName, getGuestAvatarAssetPath } from './assets';

interface Guest {
  id: string;
  name: string;
  episode: string;
  episodeUrl: string;
  questions: any[];
  avatarKey: string;
  sprite: any;
  difficulty: string;
  captured: boolean;
}

interface QuestionsData {
  episodes?: Array<{
    guest?: string;
    title: string;
    url?: string;
    questions?: any[];
  }>;
}

class GuestDataManager {
  allGuests: Guest[] = [];
  selectedGuests: Guest[] = [];

  constructor() {}

  /**
   * Load and process questions.json data
   * @param {Object} questionsData - Parsed JSON from questions.json
   * @returns {Array} Array of all available guests with their data
   */
  loadQuestionsData(questionsData: QuestionsData): Guest[] {
    const guests: Guest[] = [];

    if (!questionsData || !questionsData.episodes) {
      console.error('Invalid questions data format');
      return guests;
    }

    questionsData.episodes.forEach((episode: any, index: number) => {
      const guestName = episode.guest || episode.title;

      const excludedEpisodes = new Set([
        'EOY Review',
        'Interview Q Compilation',
        'Teaser_2021'
      ]);
      if (excludedEpisodes.has(guestName)) {
        console.warn(`Skipping non-person episode: ${guestName}`);
        return;
      }

      // Check if guest has questions
      if (!episode.questions || episode.questions.length === 0) {
        console.warn(`Guest ${guestName} has no questions, skipping`);
        return;
      }

      // Create guest object
      const guest = {
        id: String(index + 1).padStart(3, '0'),
        name: guestName,
        episode: episode.title,
        episodeUrl: episode.url || '',
        questions: episode.questions,
        avatarKey: this.generateAvatarKey(guestName),
        sprite: null, // Default sprite icon handled in UI
        difficulty: this.calculateDifficulty(episode.questions.length),
        captured: false
      };

      guests.push(guest);
    });

    this.allGuests = guests;
    console.log(`Loaded ${guests.length} guests from questions.json`);
    return guests;
  }

  /**
   * Generate asset key for avatar image
   * @param {string} guestName - Name of the guest
   * @returns {string} Asset key for Phaser loader
   */
  generateAvatarKey(guestName: string): string {
    // Clean the name first (remove version numbers, etc.)
    const cleanName = this.cleanGuestName(guestName);
    // Convert "Ada Chen Rekhi" to "ada-chen-rekhi" for asset key
    // Also clean up special characters
    return `avatar-${cleanName.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[&+]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')}`;
  }

  /**
   * Clean guest name for avatar file matching
   * @param {string} guestName - Name of the guest
   * @returns {string} Cleaned name
   */
  cleanGuestName(guestName: string): string {
    return cleanGuestName(guestName);
  }

  /**
   * Generate file path for avatar image
   * @param {string} guestName - Name of the guest
   * @returns {string} Path to avatar file
   */
  generateAvatarPath(guestName: string): string {
    return getGuestAvatarAssetPath(guestName, { leadingSlash: false }) || '';
  }

  /**
   * Calculate difficulty based on number of questions
   * @param {number} questionCount - Number of questions for this guest
   * @returns {string} Difficulty level
   */
  calculateDifficulty(questionCount: number): string {
    if (questionCount <= 3) return 'Easy';
    if (questionCount <= 6) return 'Medium';
    return 'Hard';
  }

  /**
   * Top 20 most famous/popular guests that should always appear
   */
  getTopGuests() {
    return [
      'Elena Verna',
      'Shreyas Doshi',
      'Casey Winters',
      'April Dunford',
      'Marty Cagan',
      'Julie Zhuo',
      'Nir Eyal',
      'Des Traynor',
      'Melissa Perri',
      'Lenny Rachitsky',
      'Reforge',
      'Adam Fishman',
      'Bangaly Kaba',
      'Fareed Mosavat',
      'Gokul Rajaram',
      'Ken Norton',
      'Merci Grace',
      'Ravi Mehta',
      'Jackie Bavaro',
      'Hubert Palan'
    ];
  }

  /**
   * Select ALL guests without any filtering (for fixed stage system)
   * @returns {Array} Array of all guests
   */
  selectAllGuestsForFixedStages(): Guest[] {
    if (this.allGuests.length === 0) {
      console.error('No guests loaded. Call loadQuestionsData first.');
      return [];
    }

    const stageNames = STAGE_CONFIG.flat();
    const guestsByName = new Map(this.allGuests.map(guest => [guest.name, guest]));
    const normalize = (value: string) => value
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^a-z0-9]/g, '');
    const guestsByNormalized = new Map<string, Guest>();
    this.allGuests.forEach((guest: Guest) => {
      const key = normalize(guest.name);
      if (!guestsByNormalized.has(key)) {
        guestsByNormalized.set(key, guest);
      }
    });

    const selected: Guest[] = [];
    const selectedIds = new Set<string>();
    const missing: string[] = [];
    const duplicates: Array<{ name: string; guest: string; id: string }> = [];

    stageNames.forEach((name: string) => {
      let guest = guestsByName.get(name);
      if (!guest) {
        const alias = STAGE_NAME_ALIASES[name as keyof typeof STAGE_NAME_ALIASES];
        if (alias) {
          guest = guestsByName.get(alias) || guestsByNormalized.get(normalize(alias));
        }
      }
      if (!guest) {
        guest = guestsByNormalized.get(normalize(name));
      }
      if (!guest) {
        missing.push(name);
        return;
      }
      if (selectedIds.has(guest.id)) {
        duplicates.push({ name, guest: guest.name, id: guest.id });
        return;
      }
      selectedIds.add(guest.id);
      selected.push({ ...guest });
    });

    this.selectedGuests = selected;

    if (missing.length > 0) {
      console.warn(`StageConfig names not found in questions data (${missing.length}):`, missing);
    }
    if (duplicates.length > 0) {
      console.warn(`StageConfig names mapped to duplicate guests (${duplicates.length}):`, duplicates);
    }
    console.log(`Selected ${this.selectedGuests.length} guests for fixed stage system (from ${stageNames.length} stage names)`);
    return this.selectedGuests;
  }

  /**
   * Select N random guests from all available guests
   * Top 20 most famous guests are always included
   * @param {number} count - Number of guests to select (default 30)
   * @returns {Array} Array of selected guests
   */
  selectRandomGuests(count = 30): Guest[] {
    if (this.allGuests.length === 0) {
      console.error('No guests loaded. Call loadQuestionsData first.');
      return [];
    }

    const selected: Guest[] = [];
    const topGuestNames = this.getTopGuests();

    // First, add the top 20 famous guests
    const topGuests = this.allGuests.filter((guest: Guest) =>
      topGuestNames.some(name => guest.name.includes(name))
    );

    console.log(`Found ${topGuests.length} top guests from list of ${topGuestNames.length}`);

    // Find Elena and ensure she's first
    const elenaIndex = topGuests.findIndex((g: Guest) => g.name.includes('Elena Verna'));
    if (elenaIndex > -1) {
      // Remove Elena from her current position
      const elena = topGuests.splice(elenaIndex, 1)[0];
      // Add Elena first
      selected.push({ ...elena });
    }

    // Add remaining top guests
    topGuests.forEach((guest: Guest) => {
      selected.push({ ...guest });
    });

    // Calculate how many more guests we need
    const remainingCount = count - selected.length;

    if (remainingCount > 0) {
      // Get guests that are NOT in the top list
      const otherGuests = this.allGuests.filter((guest: Guest) =>
        !topGuestNames.some(name => guest.name.includes(name))
      );

      // Shuffle and select random guests from the remaining pool
      const shuffled = [...otherGuests].sort(() => Math.random() - 0.5);
      const randomGuests = shuffled.slice(0, Math.min(remainingCount, shuffled.length));

      randomGuests.forEach((guest: Guest) => {
        selected.push({ ...guest });
      });
    }

    // Reassign IDs based on selection order
    selected.forEach((guest: Guest, index: number) => {
      guest.id = String(index + 1).padStart(3, '0');
    });

    this.selectedGuests = selected;
    console.log(`Selected ${selected.length} guests: ${topGuests.length + 1} top guests (Elena first) + ${selected.length - topGuests.length - 1} random guests`);
    return selected;
  }

  /**
   * Get list of avatar paths to preload
   * @returns {Array} Array of {key, path} objects for Phaser loader
   */
  getAvatarsToLoad(): Array<{ key: string; path: string; guestName: string }> {
    return this.selectedGuests
      .map((guest: Guest) => ({
        key: guest.avatarKey,
        path: this.generateAvatarPath(guest.name),
        guestName: guest.name
      }))
      .filter((avatar: { key: string; path: string; guestName: string }) => avatar.path !== null); // Skip guests without avatars
  }

  /**
   * Get random questions for a specific guest
   * @param {string} guestId - ID of the guest
   * @param {number} count - Number of questions to get (default 5)
   * @returns {Array} Array of question objects
   */
  getRandomQuestions(guestId: string, count = 5): any[] {
    const guest = this.selectedGuests.find((g: Guest) => g.id === guestId);

    if (!guest || !guest.questions || guest.questions.length === 0) {
      console.error(`No questions found for guest ${guestId}`);
      return [];
    }

    // If guest has fewer questions than requested, return all
    if (guest.questions.length <= count) {
      return [...guest.questions];
    }

    // Randomly select 'count' questions
    const shuffled = [...guest.questions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Get a random question for a specific guest (single question)
   * @param {string} guestId - ID of the guest
   * @returns {Object} Question object with question, options, and answer
   */
  getRandomQuestion(guestId: string): any | null {
    const questions = this.getRandomQuestions(guestId, 1);
    return questions.length > 0 ? questions[0] : null;
  }

  /**
   * Get guest data by ID
   * @param {string} guestId - ID of the guest
   * @returns {Object} Guest object
   */
  getGuest(guestId: string): Guest | undefined {
    return this.selectedGuests.find((g: Guest) => g.id === guestId);
  }

  /**
   * Get all loaded guests (all 283 from questions.json)
   * @returns {Array} Array of all guest objects
   */
  getAllGuests(): Guest[] {
    return this.allGuests;
  }

  /**
   * Get all selected guests
   * @returns {Array} Array of selected guest objects
   */
  getSelectedGuests(): Guest[] {
    return this.selectedGuests;
  }

  /**
   * Reset the selection (for new game)
   */
  reset() {
    this.selectedGuests = [];
  }
}

// Create singleton instance
const guestDataManager = new GuestDataManager();

export default guestDataManager;
