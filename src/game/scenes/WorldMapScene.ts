import Phaser from 'phaser';
import {
  GAME,
  ZONE_COLORS,
  ZoneId,
  getZoneByXp,
} from '../utils/Constants';
import { GameState } from '../Game';
import { MockData } from './MockData';

export class WorldMapScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private playerSprite!: Phaser.GameObjects.Sprite;
  private encounterCooldown = 0;

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor('#0a0a0f');

    const zone = getZoneByXp(GameState.player.xp);
    GameState.player.zone = zone;
    const zoneColor = ZONE_COLORS[zone];

    this.createMap(zone);
    this.createPlayer();
    this.setupInput();

    // Zone name badge (top left, inside grass)
    this.add.text(28, 20, zoneColor.name.toUpperCase(), {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '8px',
      color: zoneColor.text,
    }).setDepth(100);

    // Control hint (bottom left, inside grass)
    this.add.text(28, this.scale.height - 36, 'Arrow Keys or WASD to move', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '6px',
      color: '#a0a0b0',
    }).setDepth(100);
  }

  private createMap(zone: ZoneId) {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const zoneColor = ZONE_COLORS[zone];

    // --- GRASS AREA ---
    // Centered rounded-ish grass "island" — dark border all around
    const margin = 80;
    const grassX = margin;
    const grassY = margin;
    const grassW = sw - margin * 2;
    const grassH = sh - margin * 2;
    const cornerRadius = 16;

    // Outer glow / shadow
    const shadowGfx = this.add.graphics();
    shadowGfx.fillStyle(zoneColor.dark, 0.3);
    shadowGfx.fillRoundedRect(grassX + 4, grassY + 4, grassW, grassH, cornerRadius);

    // Main grass fill
    const grassGfx = this.add.graphics();
    grassGfx.fillStyle(zoneColor.primary, 1);
    grassGfx.fillRoundedRect(grassX, grassY, grassW, grassH, cornerRadius);

    // Subtle grass texture — sparse dots
    grassGfx.fillStyle(zoneColor.bright, 0.25);
    const dots: [number, number][] = [
      [40, 60], [120, 40], [200, 80], [300, 50], [380, 70],
      [60, 150], [180, 130], [280, 160], [400, 140],
      [50, 250], [150, 230], [260, 270], [360, 240],
      [80, 350], [200, 330], [320, 370], [420, 340],
    ];
    for (const [x, y] of dots) {
      grassGfx.fillRect(grassX + x, grassY + y, 2, 2);
    }

    // Grass border
    grassGfx.lineStyle(3, zoneColor.dark, 1);
    grassGfx.strokeRoundedRect(grassX, grassY, grassW, grassH, cornerRadius);

    // --- WINDING PATH ---
    // A single continuous winding dirt path from bottom-left to top-right
    const pathGfx = this.add.graphics();
    pathGfx.fillStyle(0x8b7355, 1);

    // Build a smooth winding path using rectangles at angles
    const pathSegs = [
      // Bottom-left entry
      { cx: margin + 60, cy: sh - margin - 60, w: 120, h: 36, angle: -35 },
      // Middle section winding up
      { cx: margin + 160, cy: sh - margin - 160, w: 100, h: 36, angle: -55 },
      { cx: margin + 280, cy: sh - margin - 260, w: 90, h: 36, angle: -65 },
      { cx: sw / 2, cy: sh / 2 + 20, w: 80, h: 36, angle: -75 },
      { cx: sw - margin - 260, cy: margin + 200, w: 90, h: 36, angle: -60 },
      { cx: sw - margin - 120, cy: margin + 120, w: 100, h: 36, angle: -40 },
    ];

    for (const seg of pathSegs) {
      pathGfx.fillRoundedRect(seg.cx - seg.w / 2, seg.cy - seg.h / 2, seg.w, seg.h, 8);
    }

    // Path texture — small speckles
    pathGfx.fillStyle(0x7a6245, 0.5);
    for (const seg of pathSegs) {
      for (let i = 0; i < 15; i++) {
        const px = seg.cx + (Math.random() - 0.5) * seg.w;
        const py = seg.cy + (Math.random() - 0.5) * seg.h;
        pathGfx.fillRect(px, py, 2, 2);
      }
    }

    // Path outline
    pathGfx.lineStyle(2, 0x6a5235, 0.4);
    for (const seg of pathSegs) {
      pathGfx.strokeRoundedRect(seg.cx - seg.w / 2, seg.cy - seg.h / 2, seg.w, seg.h, 8);
    }

    // --- TREES ---
    // Place trees neatly around the grass perimeter
    const treePositions: [number, number][] = [
      // Top row
      [grassX + 30, grassY + 20],
      [grassX + grassW * 0.3, grassY + 16],
      [grassX + grassW * 0.6, grassY + 16],
      [grassX + grassW - 30, grassY + 20],
      // Left column
      [grassX + 16, grassY + grassH * 0.3],
      [grassX + 16, grassY + grassH * 0.65],
      // Right column
      [grassX + grassW - 16, grassY + grassH * 0.35],
      [grassX + grassW - 16, grassY + grassH * 0.6],
      // Bottom row
      [grassX + 40, grassY + grassH - 24],
      [grassX + grassW * 0.35, grassY + grassH - 20],
      [grassX + grassW * 0.65, grassY + grassH - 20],
      [grassX + grassW - 40, grassY + grassH - 24],
    ];

    for (const [tx, ty] of treePositions) {
      const tree = this.add.sprite(tx, ty, 'tree');
      tree.setDepth(5);
      tree.setTint(zoneColor.primary);
    }

    // Camera bounds
    this.cameras.main.setBounds(0, 0, sw, sh);
  }

  private createPlayer() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    // Start in the center of the grass area
    const startX = sw / 2;
    const startY = sh / 2 + 20;

    this.playerSprite = this.add.sprite(startX, startY, 'player');
    this.playerSprite.setDepth(10);
    this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);

    // Idle bob
    this.tweens.add({
      targets: this.playerSprite,
      y: startY - 4,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private setupInput() {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  update() {
    this.handleMovement();
  }

  private handleMovement() {
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = 1;

    if (vx !== 0 || vy !== 0) {
      const speed = GAME.PLAYER_SPEED / 60;
      const newX = this.playerSprite.x + vx * speed;
      const newY = this.playerSprite.y + vy * speed;

      this.playerSprite.x = Phaser.Math.Clamp(newX, 32, this.scale.width - 32);
      this.playerSprite.y = Phaser.Math.Clamp(newY, 32, this.scale.height - 32);
      this.playerSprite.setFlipX(vx < 0);

      this.tweens.killTweensOf(this.playerSprite);
      this.checkEncounter();
    } else {
      if (!this.tweens.isTweening(this.playerSprite)) {
        this.tweens.add({
          targets: this.playerSprite,
          y: this.playerSprite.y - 4,
          duration: 700,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }
  }

  private checkEncounter() {
    if (this.encounterCooldown > 0) { this.encounterCooldown--; return; }
    if (Math.random() < GAME.ENCOUNTER_RATE) {
      this.encounterCooldown = 10;
      this.triggerBattle();
    }
  }

  private triggerBattle() {
    const zone = GameState.player.zone;
    const opponent = MockData.getRandomOpponent(zone);
    if (!opponent) return;

    GameState.player.hp = GameState.player.maxHp;
    const questions = MockData.getQuestions(zone, 'easy');
    if (questions.length === 0) return;

    GameState.opponent = opponent;
    GameState.questions = questions;
    GameState.currentQuestionIndex = 0;
    GameState.correctCount = 0;

    this.cameras.main.fade(GAME.ANIM_SHORT, 0, 0, 0);
    this.time.delayedCall(GAME.ANIM_SHORT, () => {
      this.scene.start('BattleScene');
    });
  }
}
