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
        // player
        const c1 = 0x4a7c59, c2 = 0x6b9b6b;
        for (let x = 5; x <= 10; x++) px(x, 2, 1, W);
        for (let x = 4; x <= 11; x++) { px(x, 3, 1, W); px(x, 4, 1, W); }
        for (let x = 5; x <= 10; x++) { px(x, 5, 1, W); px(x, 6, 1, W); }
        for (let x = 6; x <= 9; x++) px(x, 7, 1, W);
        px(6, 4, 1, c1); px(9, 4, 1, c1);
        for (let x = 5; x <= 10; x++) px(x, 8, 1, c1);
        for (let x = 4; x <= 11; x++) { px(x, 9, 1, c1); px(x, 10, 1, c1); }
        for (let x = 5; x <= 10; x++) px(x, 11, 1, c1);
        for (let x = 5; x <= 6; x++) px(x, 12, 1, c2);
        for (let x = 9; x <= 10; x++) px(x, 12, 1, c2);
        for (let x = 4; x <= 6; x++) { px(x, 13, 1, c2); px(x, 14, 1, c2); }
        for (let x = 9; x <= 11; x++) { px(x, 13, 1, c2); px(x, 14, 1, c2); }
        g.generateTexture('player', 64, 64); g.clear();
        // opponent
        const c1o = 0xc94a4a, c2o = 0xe8a85c;
        for (let x = 5; x <= 10; x++) px(x, 2, 1, W);
        for (let x = 4; x <= 11; x++) { px(x, 3, 1, W); px(x, 4, 1, W); }
        for (let x = 5; x <= 10; x++) { px(x, 5, 1, W); px(x, 6, 1, W); }
        for (let x = 6; x <= 9; x++) px(x, 7, 1, W);
        px(6, 4, 1, c1o); px(9, 4, 1, c1o);
        for (let x = 5; x <= 10; x++) px(x, 8, 1, c1o);
        for (let x = 4; x <= 11; x++) { px(x, 9, 1, c1o); px(x, 10, 1, c1o); }
        for (let x = 5; x <= 10; x++) px(x, 11, 1, c1o);
        for (let x = 5; x <= 6; x++) px(x, 12, 1, c2o);
        for (let x = 9; x <= 10; x++) px(x, 12, 1, c2o);
        for (let x = 4; x <= 6; x++) { px(x, 13, 1, c2o); px(x, 14, 1, c2o); }
        for (let x = 9; x <= 11; x++) { px(x, 13, 1, c2o); px(x, 14, 1, c2o); }
        g.generateTexture('opponent', 64, 64); g.clear();
        // tile_grass
        g.fillStyle(0x3d6b4f, 1); g.fillRect(0, 0, 32, 32);
        for (const [x, y] of [[4,8],[12,4],[20,16],[28,6],[8,20],[24,24],[16,12]]) {
          g.fillStyle(0x5a9e73, 1); g.fillRect(x, y, 2, 2);
        }
        g.generateTexture('tile_grass', 32, 32); g.clear();
        // tile_path
        g.fillStyle(0x8b7355, 1); g.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 8; i++) { g.fillStyle(0x7a6245, 1); g.fillRect(i * 4, (i % 3) * 8, 2, 2); }
        g.generateTexture('tile_path', 32, 32); g.clear();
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
