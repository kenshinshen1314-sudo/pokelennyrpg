import Phaser from 'phaser';
import { GAME, SEMANTIC_COLORS, ZONE_COLORS } from '../utils/Constants';
import { GameState } from '../Game';
import { MockData } from './MockData';

export class CollectionScene extends Phaser.Scene {
  private cards: Phaser.GameObjects.Container[] = [];
  private page = 0;
  private perPage = 8;

  constructor() {
    super({ key: 'CollectionScene' });
  }

  create() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    this.cameras.main.setBackgroundColor('#0a0a0f');

    // Header
    this.add.text(sw / 2, 24, 'YOUR COLLECTION', {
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

    // Zone filter tabs
    this.createZoneTabs(sw, sh);

    // Collection grid
    this.createCollectionGrid(sw, sh);

    // Page nav
    this.createPageNav(sw, sh);
  }

  private createZoneTabs(sw: number, sh: number) {
    const zones = Object.keys(ZONE_COLORS) as (keyof typeof ZONE_COLORS)[];
    const tabY = 56;
    const tabW = 60;
    const gap = 4;
    const startX = sw / 2 - (zones.length * (tabW + gap)) / 2;

    zones.forEach((zone, i) => {
      const x = startX + i * (tabW + gap);
      const isActive = zone === GameState.player.zone;
      const col = ZONE_COLORS[zone].primary;

      const tab = this.add.container(x, tabY).setDepth(10);

      const bg = this.add.rectangle(0, 0, tabW, 28, isActive ? col : 0x2a2a4e)
        .setStrokeStyle(isActive ? 2 : 1, isActive ? 0xffffff : 0x3a3a5e);

      const label = this.add.text(0, 0, `Z${i + 1}`, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '8px',
        color: isActive ? '#ffffff' : '#a0a0b0',
      }).setOrigin(0.5);

      tab.add([bg, label]);
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.filterByZone(zone));
    });
  }

  private filterByZone(zone: keyof typeof ZONE_COLORS) {
    this.page = 0;
    this.createCollectionGrid(this.scale.width, this.scale.height);
  }

  private createCollectionGrid(sw: number, sh: number) {
    // Destroy old cards
    for (const card of this.cards) card.destroy();
    this.cards = [];

    const collection = MockData.getCollection(GameState.player.zone);
    const startIdx = this.page * this.perPage;
    const pageItems = collection.slice(startIdx, startIdx + this.perPage);

    const cols = sw < 768 ? 2 : 4;
    const cardW = Math.min(80, (sw - 48) / cols);
    const cardH = cardW * 1.2;
    const gapX = (sw - cols * cardW) / (cols + 1);
    const gapY = 16;
    const gridY = 100;

    pageItems.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = gapX + col * (cardW + gapX);
      const y = gridY + row * (cardH + gapY);

      this.createCard(x, y, cardW, cardH, item);
    });

    // Empty state
    if (pageItems.length === 0) {
      this.add.text(sw / 2, sh / 2, 'NO OPPONENTS\nCAPTURED YET', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '10px',
        color: '#a0a0b0',
        align: 'center',
      }).setOrigin(0.5).setDepth(15).setAlpha(0.6);
    }
  }

  private createCard(x: number, y: number, w: number, h: number, item: { opponent: { name: string; type: string }; count: number }) {
    const zoneColor = ZONE_COLORS[GameState.player.zone].primary;

    const card = this.add.container(x, y).setDepth(15);

    // Card bg
    const bg = this.add.rectangle(w / 2, h / 2, w, h, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(2, zoneColor);
    card.add(bg);

    // Sprite placeholder
    const sprite = this.add.sprite(w / 2, h * 0.35, 'opponent').setScale(0.7);
    sprite.setTint(zoneColor);
    card.add(sprite);

    // Name
    const name = item.opponent.name.length > 8 ? item.opponent.name.substring(0, 7) + '..' : item.opponent.name;
    card.add(this.add.text(w / 2, h * 0.68, name, {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '6px',
      color: '#f0f0f0',
    }).setOrigin(0.5));

    // Count
    card.add(this.add.text(w / 2, h * 0.85, `x${item.count}`, {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '7px',
      color: '#f0c040',
    }).setOrigin(0.5));

    this.cards.push(card);
  }

  private createPageNav(sw: number, sh: number) {
    const navY = sh - 40;
    const totalPages = Math.ceil(MockData.getCollection(GameState.player.zone).length / this.perPage);

    if (totalPages <= 1) return;

    const prevBtn = this.add.text(40, navY, '<', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '12px',
      color: this.page > 0 ? '#f0f0f0' : '#3a3a5e',
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true });

    const nextBtn = this.add.text(sw - 40, navY, '>', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '12px',
      color: this.page < totalPages - 1 ? '#f0f0f0' : '#3a3a5e',
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true });

    prevBtn.on('pointerdown', () => {
      if (this.page > 0) { this.page--; this.createCollectionGrid(sw, sh); }
    });

    nextBtn.on('pointerdown', () => {
      if (this.page < totalPages - 1) { this.page++; this.createCollectionGrid(sw, sh); }
    });
  }
}
