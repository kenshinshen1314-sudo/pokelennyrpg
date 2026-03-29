import Phaser from 'phaser';
import { GAME, SEMANTIC_COLORS, ZONE_COLORS } from '../utils/Constants';
import { GameState } from '../Game';
import { MockData } from './MockData';

export class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LeaderboardScene' });
  }

  create() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    this.cameras.main.setBackgroundColor('#0a0a0f');

    // Header
    this.add.text(sw / 2, 24, 'GLOBAL LEADERBOARD', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '12px',
      color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(10);

    // Close button
    const closeBtn = this.add.text(sw - 20, 24, 'X', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '12px',
      color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      this.scene.stop();
      this.scene.resume('WorldMapScene');
    });

    // Leaderboard rows
    const entries = MockData.getLeaderboard();
    this.createRows(entries, sw, sh);
  }

  private createRows(entries: MockLeaderboardEntry[], sw: number, sh: number) {
    const startY = 56;
    const rowH = 36;
    const maxVisible = Math.floor((sh - startY - 60) / rowH);

    entries.slice(0, maxVisible).forEach((entry, i) => {
      const y = startY + i * rowH;
      const isYou = entry.username === GameState.player.username;
      const isTop3 = entry.rank <= 3;

      // Row bg tint for top 3
      if (isTop3) {
        const tint = entry.rank === 1 ? 0x3d3010 : entry.rank === 2 ? 0x2a2a40 : 0x3a2a20;
        this.add.rectangle(0, y, sw, rowH, tint).setOrigin(0, 0).setDepth(5).setAlpha(0.4);
      }

      // Rank medal
      let rankStr = `#${entry.rank}`;
      if (entry.rank === 1) rankStr = '🥇';
      else if (entry.rank === 2) rankStr = '🥈';
      else if (entry.rank === 3) rankStr = '🥉';

      this.add.text(16, y + rowH / 2, rankStr, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '8px',
        color: isTop3 ? '#f0c040' : '#a0a0b0',
      }).setOrigin(0, 0.5).setDepth(10);

      // Username
      const nameColor = isYou ? '#4a7c59' : '#f0f0f0';
      const namePrefix = isYou ? '[YOU] ' : '';
      this.add.text(70, y + rowH / 2, namePrefix + entry.username, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '9px',
        color: nameColor,
      }).setOrigin(0, 0.5).setDepth(10);

      // XP
      this.add.text(sw - 80, y + rowH / 2, `${entry.xp.toLocaleString()} XP`, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '8px',
        color: '#f0c040',
      }).setOrigin(0, 0.5).setDepth(10);

      // Battle count
      this.add.text(sw - 16, y + rowH / 2, `⚔ ${entry.battles}`, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '7px',
        color: '#a0a0b0',
      }).setOrigin(1, 0.5).setDepth(10);

      // Separator
      if (i < entries.length - 1) {
        this.add.rectangle(0, y + rowH, sw, 1, SEMANTIC_COLORS.panelBorder).setOrigin(0, 0).setDepth(4);
      }
    });
  }
}

interface MockLeaderboardEntry {
  rank: number;
  username: string;
  xp: number;
  battles: number;
  isYou?: boolean;
}
