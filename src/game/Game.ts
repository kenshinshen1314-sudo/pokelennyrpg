import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene';
import { WorldMapScene } from './scenes/WorldMapScene';
import { BattleScene } from './scenes/BattleScene';
import { CollectionScene } from './scenes/CollectionScene';
import { LeaderboardScene } from './scenes/LeaderboardScene';

export class Game extends Phaser.Game {
  constructor(parent?: string) {
    const parentId = (window as any).__gameContainerParent || parent || 'game-container';
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: parentId,
      backgroundColor: '#0a0a0f',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 960,
        height: 640,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0, x: 0 },
          debug: false,
        },
      },
      pixelArt: true,
      antialias: false,
      scene: [],
    };

    super(config);

    // Store game instance globally for event communication (after super())
    (window as any).__game = this;

    // Register scenes
    this.scene.add('MainMenuScene', MainMenuScene, false);
    this.scene.add('WorldMapScene', WorldMapScene, false);
    this.scene.add('BattleScene', BattleScene, false);
    this.scene.add('CollectionScene', CollectionScene, false);
    this.scene.add('LeaderboardScene', LeaderboardScene, false);

    // Generate all procedural textures in a one-shot scene, then chain to WorldMapScene
    class TexGenScene extends Phaser.Scene {
      constructor() { super({ key: '__TexGen' }); }
      create() {
        const g = this.add.graphics();
        const px = (x: number, y: number, s: number, c: number) => {
          g.fillStyle(c, 1); g.fillRect(x * 4, y * 4, s * 4, s * 4);
        };
        const W = 0xffffff;
        // player - cute backpack character (top-down, 64x64)
        const B = 0xe8a85c; // backpack orange
        const D = 0xc97b3d; // backpack dark
        const G = 0x4a7c59; // shirt green
        const SK = 0xf5deb3; // skin
        // Head
        for (let x = 6; x <= 9; x++) px(x, 4, 1, W);
        for (let x = 5; x <= 10; x++) { px(x, 5, 1, W); px(x, 6, 1, W); }
        for (let x = 4; x <= 11; x++) { px(x, 7, 1, W); px(x, 8, 1, W); }
        for (let x = 5; x <= 10; x++) { px(x, 9, 1, W); px(x, 10, 1, W); }
        for (let x = 6; x <= 9; x++) px(x, 11, 1, W);
        // Eyes
        px(6, 6, 1, 0x222222); px(8, 6, 1, 0x222222);
        // Backpack (left side)
        px(3, 7, 1, B); px(3, 8, 1, B); px(3, 9, 1, B);
        px(4, 6, 1, B); px(4, 7, 1, B); px(4, 8, 1, B); px(4, 9, 1, B);
        px(2, 7, 1, D); px(2, 8, 1, D); px(2, 9, 1, D);
        // Body/shirt
        for (let x = 5; x <= 10; x++) { px(x, 12, 1, G); px(x, 13, 1, G); }
        for (let x = 4; x <= 11; x++) { px(x, 14, 1, G); px(x, 15, 1, G); }
        for (let x = 5; x <= 10; x++) { px(x, 16, 1, G); px(x, 17, 1, G); }
        // Arms/hands
        px(3, 12, 1, SK); px(3, 13, 1, SK);
        px(12, 12, 1, SK); px(12, 13, 1, SK);
        // Pants/legs
        for (let x = 5; x <= 6; x++) { px(x, 18, 1, 0x4a4a6e); px(x, 19, 1, 0x4a4a6e); }
        for (let x = 9; x <= 10; x++) { px(x, 18, 1, 0x4a4a6e); px(x, 19, 1, 0x4a4a6e); }
        // Feet
        px(4, 20, 1, 0x2a2a3e); px(5, 20, 1, 0x2a2a3e); px(6, 20, 1, 0x2a2a3e);
        px(9, 20, 1, 0x2a2a3e); px(10, 20, 1, 0x2a2a3e); px(11, 20, 1, 0x2a2a3e);
        g.generateTexture('player', 64, 64); g.clear();
        // opponent - red/orange dragon-like creature
        const c1o = 0xc94a4a, c2o = 0xe8a85c, c3o = 0xf0c040;
        // Horns
        for (let x = 4; x <= 5; x++) px(x, 1, 1, c1o);
        for (let x = 10; x <= 11; x++) px(x, 1, 1, c1o);
        for (let x = 3; x <= 6; x++) px(x, 2, 1, c1o);
        for (let x = 9; x <= 12; x++) px(x, 2, 1, c1o);
        // Head (white face)
        for (let x = 4; x <= 11; x++) px(x, 3, 1, W);
        for (let x = 3; x <= 12; x++) { px(x, 4, 1, W); px(x, 5, 1, W); }
        for (let x = 4; x <= 11; x++) { px(x, 6, 1, W); px(x, 7, 1, W); }
        // Eyes (white + black pupils)
        px(5, 3, 1, W); px(6, 3, 1, W);
        px(8, 3, 1, W); px(9, 3, 1, W);
        px(5, 4, 1, c1o); px(9, 4, 1, c1o);
        // Orange body
        for (let x = 3; x <= 12; x++) px(x, 8, 1, c1o);
        for (let x = 2; x <= 13; x++) { px(x, 9, 1, c1o); px(x, 10, 1, c1o); }
        for (let x = 3; x <= 12; x++) { px(x, 11, 1, c1o); px(x, 12, 1, c1o); }
        for (let x = 4; x <= 11; x++) px(x, 13, 1, c1o);
        // Body fill (orange)
        for (let x = 4; x <= 11; x++) { px(x, 9, 1, c2o); px(x, 10, 1, c2o); }
        for (let x = 4; x <= 11; x++) { px(x, 11, 1, c2o); px(x, 12, 1, c2o); }
        // Belly (gold)
        for (let x = 5; x <= 10; x++) { px(x, 10, 1, c3o); px(x, 11, 1, c3o); }
        // Feet/claws
        for (let x = 2; x <= 5; x++) px(x, 14, 1, c1o);
        for (let x = 10; x <= 13; x++) px(x, 14, 1, c1o);
        for (let x = 1; x <= 3; x++) { px(x, 13, 1, c1o); px(x, 14, 1, c1o); }
        for (let x = 12; x <= 14; x++) { px(x, 13, 1, c1o); px(x, 14, 1, c1o); }
        g.generateTexture('opponent', 64, 64); g.clear();
        // grass tile - pixel grid pattern (32x32)
        g.fillStyle(0x2d5a3a, 1); g.fillRect(0, 0, 32, 32);
        // grass top layer
        g.fillStyle(0x4a7c59, 1); g.fillRect(1, 1, 30, 30);
        // grid lines (darker)
        g.fillStyle(0x2d5a3a, 1);
        g.fillRect(15, 0, 2, 32); // vertical center
        g.fillRect(0, 15, 32, 2); // horizontal center
        // corner dots
        g.fillStyle(0x3d6b4f, 1);
        g.fillRect(0, 0, 2, 2); g.fillRect(30, 0, 2, 2);
        g.fillRect(0, 30, 2, 2); g.fillRect(30, 30, 2, 2);
        g.generateTexture('grass', 32, 32); g.clear();
        // shrub - short round bush (32x20)
        g.fillStyle(0x2d5a3a, 1); g.fillRect(13, 14, 6, 6); // stem
        g.fillStyle(0x4a7c59, 1); g.fillRect(4, 4, 24, 12); // base
        g.fillStyle(0x5a9e73, 1); g.fillRect(6, 2, 20, 6); // top bump
        g.fillStyle(0x6b9b6b, 1); g.fillRect(8, 0, 16, 4); // tip
        g.fillStyle(0x3d6b4f, 1); g.fillRect(4, 14, 4, 2); // bottom shade
        g.fillRect(24, 14, 4, 2);
        g.generateTexture('shrub', 32, 20); g.clear();
        // panel
        g.fillStyle(0x1a1a2e, 1); g.fillRect(0, 0, 200, 100);
        g.fillStyle(0x2a2a4e, 1);
        g.fillRect(0, 0, 200, 4); g.fillRect(0, 96, 200, 4);
        g.fillRect(0, 0, 4, 100); g.fillRect(196, 0, 4, 100);
        g.fillStyle(0x3a3a6e, 1); g.fillRect(4, 4, 192, 1); g.fillRect(4, 4, 1, 92);
        g.generateTexture('panel', 200, 100);
        g.destroy();
        this.scene.stop();
        this.scene.start('MainMenuScene');
      }
    }
    this.scene.add('__TexGen', TexGenScene, true);
    // TexGenScene.create() will stop itself and start WorldMapScene

    // Canvas is fixed at 960x640 inside a responsive wrapper; no window resize needed
  }
}

// Global game state accessible from any scene
export interface Player {
  id: string;
  username: string;
  xp: number;
  level: number;
  zone: ZoneId;
  hp: number;
  maxHp: number;
}

export const GameState = {
  player: {
    id: '',
    username: 'Player_XXXX',
    xp: 0,
    level: 1,
    zone: 'zone_1' as ZoneId,
    hp: 100 as number,
    maxHp: 100 as number,
  } as Player,
  opponent: null as OpponentData | null,
  questions: [] as Question[],
  currentQuestionIndex: 0,
  correctCount: 0,
  pendingSync: [] as BattleResult[],
};

export interface OpponentData {
  id: string;
  name: string;
  type: 'guest' | 'concept';
  articleId: string | null;
  pixelArtUrl: string | null;
  zone: ZoneId;
  hp: number;
  maxHp: number;
}

export interface Question {
  q: string;
  options: [string, string, string, string];
  correct: number;  // index 0-3
  hint?: string;
}

export interface BattleResult {
  battleId: string;
  opponentId: string;
  questionsAnswered: number;
  correctCount: number;
  xpEarned: number;
  perfectKill: boolean;
  timestamp: number;
}

import type { ZoneId } from './utils/Constants';
