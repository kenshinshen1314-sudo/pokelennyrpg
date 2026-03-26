import Phaser from 'phaser';
import { WorldMapScene } from './scenes/WorldMapScene';
import { BattleScene } from './scenes/BattleScene';
import { CollectionScene } from './scenes/CollectionScene';
import { LeaderboardScene } from './scenes/LeaderboardScene';

export class Game extends Phaser.Game {
  constructor() {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      backgroundColor: '#0a0a0f',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.innerWidth,
        height: window.innerHeight,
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

    // Register scenes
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
        // player - cute green frog (top-down view, 64x64)
        const c1 = 0x4a7c59, c2 = 0x6b9b6b, c3 = 0x8fbc8f, dk = 0x2d5a3a;
        // Head (round, white)
        for (let x = 5; x <= 10; x++) px(x, 3, 1, W);
        for (let x = 4; x <= 11; x++) { px(x, 4, 1, W); px(x, 5, 1, W); }
        for (let x = 3; x <= 12; x++) { px(x, 6, 1, W); px(x, 7, 1, W); }
        for (let x = 4; x <= 11; x++) { px(x, 8, 1, W); px(x, 9, 1, W); }
        for (let x = 5; x <= 10; x++) px(x, 10, 1, W);
        // Eyes (big round)
        for (let x = 4; x <= 6; x++) { px(x, 4, 1, W); px(x, 5, 1, W); }
        for (let x = 9; x <= 11; x++) { px(x, 4, 1, W); px(x, 5, 1, W); }
        // Pupils (dark)
        px(5, 4, 1, dk); px(5, 5, 1, dk);
        px(10, 4, 1, dk); px(10, 5, 1, dk);
        // Smile
        px(6, 7, 1, dk); px(7, 8, 1, dk); px(8, 8, 1, dk); px(9, 7, 1, dk);
        // Body (green)
        for (let x = 4; x <= 11; x++) { px(x, 11, 1, c1); px(x, 12, 1, c1); }
        for (let x = 3; x <= 12; x++) { px(x, 13, 1, c1); px(x, 14, 1, c1); }
        for (let x = 4; x <= 11; x++) { px(x, 15, 1, c1); px(x, 16, 1, c1); }
        // Belly (lighter green)
        for (let x = 6; x <= 9; x++) { px(x, 12, 1, c3); px(x, 13, 1, c3); px(x, 14, 1, c3); }
        // Legs/feet
        for (let x = 2; x <= 4; x++) { px(x, 15, 1, c1); px(x, 16, 1, c1); px(x, 17, 1, c1); }
        for (let x = 11; x <= 13; x++) { px(x, 15, 1, c1); px(x, 16, 1, c1); px(x, 17, 1, c1); }
        // Backpack (orange-ish, top-left visible)
        px(3, 9, 1, 0xe8a85c); px(3, 10, 1, 0xe8a85c);
        px(4, 9, 1, 0xe8a85c); px(4, 10, 1, 0xe8a85c);
        px(2, 9, 1, 0xc97b3d); px(2, 10, 1, 0xc97b3d);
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
        // grass - green park texture (32x32)
        g.fillStyle(0x4a7c59, 1); g.fillRect(0, 0, 32, 32);
        // grass highlights
        for (const [x, y] of [[2,4],[8,2],[14,8],[20,3],[26,7],[5,12],[11,14],[18,11],[24,13],[7,20],[15,18],[22,19],[3,26],[10,24],[17,23],[25,25]]) {
          g.fillStyle(0x5a9e73, 1); g.fillRect(x, y, 2, 2);
        }
        // grass shadows
        for (const [x, y] of [[4,6],[10,5],[16,10],[6,16],[12,12],[20,16],[8,22],[16,20],[24,22]]) {
          g.fillStyle(0x3d6b4f, 1); g.fillRect(x, y, 2, 2);
        }
        g.generateTexture('grass', 32, 32); g.clear();
        // tree - small pine tree (32x48)
        g.fillStyle(0x2d5a3a, 1); g.fillRect(14, 36, 4, 12); // trunk
        g.fillStyle(0x4a7c59, 1); g.fillRect(6, 20, 20, 18); // bottom tier
        g.fillStyle(0x5a9e73, 1); g.fillRect(4, 16, 24, 6); // mid tier
        g.fillStyle(0x6b9b6b, 1); g.fillRect(8, 8, 16, 10); // top tier
        g.fillStyle(0x8fbc8f, 1); g.fillRect(10, 6, 12, 4); // tip
        g.generateTexture('tree', 32, 48); g.clear();
        // panel
        g.fillStyle(0x1a1a2e, 1); g.fillRect(0, 0, 200, 100);
        g.fillStyle(0x2a2a4e, 1);
        g.fillRect(0, 0, 200, 4); g.fillRect(0, 96, 200, 4);
        g.fillRect(0, 0, 4, 100); g.fillRect(196, 0, 4, 100);
        g.fillStyle(0x3a3a6e, 1); g.fillRect(4, 4, 192, 1); g.fillRect(4, 4, 1, 92);
        g.generateTexture('panel', 200, 100);
        g.destroy();
        this.scene.stop();
        this.scene.start('WorldMapScene');
      }
    }
    this.scene.add('__TexGen', TexGenScene, true);
    // Register other scenes (not auto-started) - use string ref to avoid duplicate
    this.scene.add('CollectionScene', undefined, false);
    this.scene.add('LeaderboardScene', undefined, false);
    // TexGenScene.create() will stop itself and start WorldMapScene

    // Handle resize
    window.addEventListener('resize', () => {
      this.scale.resize(window.innerWidth, window.innerHeight);
    });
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
