/**
 * Mock data layer — used for local development without Supabase.
 * In production, replace these with actual Supabase API calls.
 */
import { GameState } from '../Game';
import type { ZoneId } from '../utils/Constants';
import { ZONE_COLORS } from '../utils/Constants';

const MOCK_QUESTIONS: Record<ZoneId, { q: string; options: [string, string, string, string]; correct: number }[]> = {
  zone_1: [
    { q: 'What is the first step in building a habit loop?', options: ['Cue', 'Reward', 'Routine', 'Belief'], correct: 0 },
    { q: 'Which framework helps identify your most important tasks?', options: ['Eisenhower Matrix', 'SWOT Analysis', 'SMART Goals', 'Pareto Rule'], correct: 0 },
    { q: 'What does "Ruthless Prioritization" mean?', options: ['Doing everything', 'Saying no to most things', 'Multitasking', 'Delegating everything'], correct: 1 },
    { q: 'How many habits did James Clear identify as core to behavior change?', options: ['1', '4', '7', '12'], correct: 1 },
    { q: 'What is an "implementation intention"?', options: ['A vague goal', 'A specific plan with time and place', 'A daily to-do list', 'A weekly review'], correct: 1 },
    { q: 'Which is NOT part of the habit loop?', options: ['Cue', 'Routine', 'Reward', 'Punishment'], correct: 3 },
    { q: 'What does "habit stacking" involve?', options: ['Stacking habits on top of each other physically', 'Tying a new habit to an existing one', 'Doing habits in sequence', 'Repeating habits multiple times a day'], correct: 1 },
    { q: 'What is "environment design" in habit formation?', options: ['Making your space organized', 'Making good choices easier and bad choices harder', 'Designing your workspace', 'Following a schedule'], correct: 1 },
  ],
  zone_2: [
    { q: 'What does a PM primarily focus on?', options: ['Writing code', 'Product strategy and execution', 'Marketing', 'Sales'], correct: 1 },
    { q: 'What is a product requirement document (PRD)?', options: ['A technical specification', 'A document describing product goals and requirements', 'A project timeline', 'A bug report'], correct: 1 },
    { q: 'What is the "ship" mentality?', options: ['Delaying release', 'Getting products out fast and iterating', 'Waiting for perfect', 'Avoiding feedback'], correct: 1 },
    { q: 'Which metric measures user engagement?', options: ['DAU/MAU ratio', 'Revenue', 'Page views only', 'Bounce rate only'], correct: 0 },
    { q: 'What is OKR?', options: ['Objective Key Result', 'Operational Knowledge Review', 'Output Key Requirement', 'Overall Key Roadmap'], correct: 0 },
  ],
  zone_3: [
    { q: 'What is a key growth mechanic?', options: ['User referral', 'Slow release', 'No updates', 'Fixed pricing'], correct: 0 },
    { q: 'What does "retention" measure?', options: ['How many leave', 'How many return', 'Revenue', 'Page views'], correct: 1 },
    { q: 'What is a north star metric?', options: ['The main competitor', 'The key measure of product value', 'A goal post', 'A warning sign'], correct: 1 },
    { q: 'What does "funnel analysis" reveal?', options: ['User drop-off points', 'Revenue paths', 'Team structure', 'Feature usage'], correct: 0 },
  ],
  zone_4: [
    { q: 'What is technical debt?', options: ['Money owed to developers', 'Future cost of fixing shortcuts now', 'A budget item', 'A hiring plan'], correct: 1 },
    { q: 'What does "scope creep" mean?', options: ['Shrinking requirements', 'Uncontrolled feature expansion', 'Fast delivery', 'Clean code'], correct: 1 },
    { q: 'What is a sprint?', options: ['A running exercise', 'A time-boxed development iteration', 'A bug fix', 'A release'], correct: 1 },
  ],
  zone_5: [
    { q: 'What distinguishes an expert from a novice?', options: ['More information', 'Pattern recognition and mental models', 'Longer hours', 'More tools'], correct: 1 },
    { q: 'What is "deliberate practice"?', options: ['Repeating tasks', 'Purposeful, focused improvement', 'Learning speed', 'Study time'], correct: 1 },
  ],
};

const MOCK_OPPONENTS: Record<ZoneId, { name: string; type: 'guest' | 'concept' }[]> = {
  zone_1: [
    { name: 'The Inbox Gatekeeper', type: 'concept' },
    { name: 'Habit Hunter', type: 'concept' },
    { name: 'Framework Dragon', type: 'concept' },
    { name: 'Growth Golem', type: 'concept' },
    { name: 'Builder Bard', type: 'concept' },
  ],
  zone_2: [
    { name: 'PM Master', type: 'concept' },
    { name: 'Strategy Sage', type: 'concept' },
    { name: 'Roadmap Knight', type: 'concept' },
  ],
  zone_3: [
    { name: 'Growth Guardian', type: 'concept' },
    { name: 'Viral Visionary', type: 'concept' },
    { name: 'Retention Ranger', type: 'concept' },
  ],
  zone_4: [
    { name: 'Code Crafter', type: 'concept' },
    { name: 'System Architect', type: 'concept' },
    { name: 'Tech Titan', type: 'concept' },
  ],
  zone_5: [
    { name: 'Master Mentor', type: 'concept' },
    { name: 'Wisdom Warden', type: 'concept' },
  ],
};

const MOCK_LEADERBOARD = [
  { username: 'LennyFan_99', xp: 15420, battles: 142 },
  { username: 'ProductPro', xp: 12300, battles: 118 },
  { username: 'HabitHero', xp: 9800, battles: 95 },
  { username: 'PMPlayer', xp: 8700, battles: 84 },
  { username: 'GrowthGuru', xp: 7600, battles: 71 },
  { username: 'BuilderBot', xp: 6500, battles: 62 },
  { username: 'StrategyStar', xp: 5400, battles: 51 },
  { username: 'QuestQueen', xp: 4300, battles: 40 },
  { username: 'RPRookie', xp: 3200, battles: 30 },
  { username: 'Newbie_Nick', xp: 2100, battles: 18 },
];

const MOCK_COLLECTION: Record<ZoneId, { opponent: { name: string; type: string }; count: number }[]> = {
  zone_1: [
    { opponent: { name: 'Habit Hunter', type: 'concept' }, count: 3 },
    { opponent: { name: 'Framework Dragon', type: 'concept' }, count: 1 },
  ],
  zone_2: [],
  zone_3: [],
  zone_4: [],
  zone_5: [],
};

export class MockData {
  static getQuestions(zone: ZoneId, _difficulty: string) {
    return MOCK_QUESTIONS[zone] || [];
  }

  static getRandomOpponent(zone: ZoneId) {
    const opponents = MOCK_OPPONENTS[zone] || [];
    if (opponents.length === 0) return null;
    const pick = opponents[Math.floor(Math.random() * opponents.length)];
    return {
      id: Math.random().toString(36),
      name: pick.name,
      type: pick.type,
      articleId: null,
      pixelArtUrl: null,
      zone,
      hp: 99,
      maxHp: 99,
    };
  }

  static getLeaderboard() {
    const entries = [...MOCK_LEADERBOARD];

    // Inject player into the list
    const playerEntry = {
      rank: 0,
      username: GameState.player.username,
      xp: GameState.player.xp,
      battles: Math.floor(GameState.player.xp / 100),
    };

    entries.push(playerEntry);
    entries.sort((a, b) => b.xp - a.xp);

    return entries.map((e, i) => ({
      ...e,
      rank: i + 1,
      username: e.username,
    }));
  }

  static getCollection(zone: ZoneId) {
    return MOCK_COLLECTION[zone] || [];
  }
}
