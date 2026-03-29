/**
 * GuestData.ts
 * Handles loading and processing guest data from questions.json
 */

import { STAGE_CONFIG, STAGE_NAME_ALIASES } from './StageConfig';

export interface Guest {
  id: string;
  name: string;
  episode: string;
  episodeUrl: string;
  questions: Question[];
  avatarKey: string;
  difficulty: string;
  captured: boolean;
}

export interface Question {
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  difficulty: string;
}

interface EpisodeData {
  title: string;
  guest: string;
  category: string;
  questions: Question[];
  url: string;
}

interface QuestionsData {
  episodes: EpisodeData[];
}

class GuestDataManager {
  private allGuests: Guest[] = [];
  private selectedGuests: Guest[] = [];

  /**
   * Load and process questions.json data
   */
  loadQuestionsData(questionsData: QuestionsData): Guest[] {
    const guests: Guest[] = [];

    if (!questionsData || !questionsData.episodes) {
      console.error('Invalid questions data format');
      return guests;
    }

    questionsData.episodes.forEach((episode, index) => {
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

      const guest: Guest = {
        id: String(index + 1).padStart(3, '0'),
        name: guestName,
        episode: episode.title,
        episodeUrl: episode.url || '',
        questions: episode.questions,
        avatarKey: this.generateAvatarKey(guestName),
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
   * Generate asset key for avatar image (matches filename pattern)
   */
  generateAvatarKey(guestName: string): string {
    const cleanName = this.cleanGuestName(guestName);
    // Convert "Brian Chesky" -> "Brian-Chesky"
    return cleanName
      .replace(/\s+/g, '-')
      .replace(/[&+]/g, '-')
      .replace(/-+/g, '-');
  }

  /**
   * Generate the file path for an avatar image
   */
  generateAvatarPath(guestName: string): string {
    const key = this.generateAvatarKey(guestName);
    // File naming pattern: "Brian-Chesky_pixel_art.webp"
    return `/assets/avatars/${key}_pixel_art.webp`;
  }

  /**
   * Clean guest name
   */
  cleanGuestName(guestName: string): string {
    return guestName
      .replace(/\s+\d+\.\d+$/, '')
      .replace(/_$/, '')
      .trim();
  }

  /**
   * Calculate difficulty based on number of questions
   */
  calculateDifficulty(questionCount: number): string {
    if (questionCount <= 3) return 'Easy';
    if (questionCount <= 6) return 'Medium';
    return 'Hard';
  }

  /**
   * Select guests for fixed stages based on StageConfig
   */
  selectAllGuestsForFixedStages(): Guest[] {
    if (this.allGuests.length === 0) {
      console.error('No guests loaded. Call loadQuestionsData first.');
      return [];
    }

    const stageNames = STAGE_CONFIG.flat();
    const guestsByName = new Map(this.allGuests.map(g => [g.name, g]));
    const normalize = (value: string) => value
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^a-z0-9]/g, '');

    const guestsByNormalized = new Map<string, Guest>();
    this.allGuests.forEach(guest => {
      const key = normalize(guest.name);
      if (!guestsByNormalized.has(key)) {
        guestsByNormalized.set(key, guest);
      }
    });

    const selected: Guest[] = [];
    const selectedIds = new Set<string>();
    const missing: string[] = [];
    const duplicates: Array<{ name: string; guest: string; id: string }> = [];

    stageNames.forEach(name => {
      let guest = guestsByName.get(name);
      if (!guest) {
        const alias = STAGE_NAME_ALIASES[name];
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
    console.log(`Selected ${this.selectedGuests.length} guests for fixed stage system`);
    return this.selectedGuests;
  }

  /**
   * Get random questions for a specific guest
   */
  getRandomQuestions(guestId: string, count = 5): Question[] {
    const guest = this.selectedGuests.find(g => g.id === guestId);

    if (!guest || !guest.questions || guest.questions.length === 0) {
      console.error(`No questions found for guest ${guestId}`);
      return [];
    }

    if (guest.questions.length <= count) {
      return [...guest.questions];
    }

    const shuffled = [...guest.questions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Get a random question for a specific guest
   */
  getRandomQuestion(guestId: string): Question | null {
    const questions = this.getRandomQuestions(guestId, 1);
    return questions.length > 0 ? questions[0] : null;
  }

  /**
   * Get guest by ID
   */
  getGuest(guestId: string): Guest | undefined {
    return this.selectedGuests.find(g => g.id === guestId);
  }

  /**
   * Get guest by name
   */
  getGuestByName(name: string): Guest | undefined {
    return this.selectedGuests.find(g => g.name === name);
  }

  /**
   * Get all loaded guests
   */
  getAllGuests(): Guest[] {
    return this.allGuests;
  }

  /**
   * Get selected guests for stages
   */
  getSelectedGuests(): Guest[] {
    return this.selectedGuests;
  }

  /**
   * Mark guest as captured/defeated
   */
  captureGuest(guestId: string): void {
    const guest = this.selectedGuests.find(g => g.id === guestId);
    if (guest) {
      guest.captured = true;
    }
  }

  /**
   * Reset all captures
   */
  reset(): void {
    this.selectedGuests.forEach(g => g.captured = false);
  }
}

// Create singleton instance
const guestDataManager = new GuestDataManager();

export default guestDataManager;
