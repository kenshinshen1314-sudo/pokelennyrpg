import Phaser from 'phaser';
import {
  GAME,
  ZONE_COLORS,
  SEMANTIC_COLORS,
  ZoneId,
  getZoneByXp,
  getXpForNextZone,
  ZONE_THRESHOLDS,
} from '../utils/Constants';
import { GameState } from '../Game';
import { MockData } from './MockData';

export class WorldMapScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private zoneNameText!: Phaser.GameObjects.Text;
  private hud!: HUD;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private floorTiles: Phaser.GameObjects.Sprite[] = [];

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor('#0a0a0f');

    const zone = getZoneByXp(GameState.player.xp);
    GameState.player.zone = zone;

    this.createMap(zone);
    this.createPlayer();
    this.createHUD();
    this.createButtons();
    this.setupInput();

    // Zone name
    this.zoneNameText = this.add.text(16, 16, ZONE_COLORS[zone].name.toUpperCase(), {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '10px',
      color: '#f0f0f0',
    }).setDepth(100);

    this.prefetchQuestions(zone);
  }

  private createMap(zone: ZoneId) {
    const tileSize = GAME.TILE_SIZE;
    const worldW = GAME.WORLD_WIDTH;
    const worldH = GAME.WORLD_HEIGHT;

    // Build CSV string for tilemap
    const rows: string[] = [];
    for (let y = 0; y < worldH; y++) {
      const row: number[] = [];
      for (let x = 0; x < worldW; x++) {
        const onPath = Math.abs(y - Math.floor(worldH / 2)) < 2 && x % 5 !== 0;
        const onCrossV = Math.abs(x - Math.floor(worldW / 2)) < 2 && y % 7 !== 0;
        const onCrossH = Math.abs(y - Math.floor(worldH * 0.3)) < 1 && x % 6 !== 0;
        row.push(onPath || onCrossV || onCrossH ? 1 : 0);
      }
      rows.push(row.join(','));
    }
    const csvData = rows.join('\n');

    // Create tilemap from CSV data (no key - creates from data directly)
    const map = this.make.tilemap({ data: csvData, tileWidth: tileSize, tileHeight: tileSize });

    // Add tilesets (using texture keys generated in TexGenScene)
    map.addTilesetImage('tile_grass', 'tile_grass', tileSize, tileSize);
    map.addTilesetImage('tile_path', 'tile_path', tileSize, tileSize);

    // Create blank layer and fill with grass, then draw paths
    const layer = map.createBlankLayer('world', ['tile_grass', 'tile_path']);
    if (layer) {
      layer.fill(0);
      for (let y = 0; y < worldH; y++) {
        for (let x = 0; x < worldW; x++) {
          const tile = parseInt(rows[y].split(',')[x], 10);
          if (tile === 1) {
            layer.putTileAt(1, x, y);
          }
        }
      }
    }

    // Set camera bounds to world size
    this.cameras.main.setBounds(0, 0, worldW * tileSize, worldH * tileSize);
  }

  private createPlayer() {
    const startX = GAME.WORLD_WIDTH * GAME.TILE_SIZE / 2;
    const startY = GAME.WORLD_HEIGHT * GAME.TILE_SIZE / 2;

    this.playerSprite = this.add.sprite(startX, startY, 'player');
    this.playerSprite.setDepth(10);
    this.cameras.main.startFollow(this.playerSprite, true, 0.1, 0.1);

    // Idle bob
    this.tweens.add({
      targets: this.playerSprite,
      y: startY - 3,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createHUD() {
    this.hud = new HUD(this);
  }

  private createButtons() {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const btnSize = 44;
    const bottomY = sh - 40;

    // Menu
    const menuBg = this.add.rectangle(50, bottomY, btnSize, btnSize, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(2, SEMANTIC_COLORS.panelBorder).setDepth(100).setInteractive({ useHandCursor: true });
    this.add.text(50, bottomY, 'M', { fontFamily: GAME.FONT_FAMILY, fontSize: '10px', color: '#f0f0f0' })
      .setOrigin(0.5).setDepth(101);
    menuBg.on('pointerdown', () => this.showMenu());

    // Collection
    const collBg = this.add.rectangle(sw - 90, bottomY, btnSize, btnSize, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(2, SEMANTIC_COLORS.panelBorder).setDepth(100).setInteractive({ useHandCursor: true });
    this.add.text(sw - 90, bottomY, 'C', { fontFamily: GAME.FONT_FAMILY, fontSize: '10px', color: '#f0f0f0' })
      .setOrigin(0.5).setDepth(101);
    collBg.on('pointerdown', () => this.scene.launch('CollectionScene'));

    // Leaderboard
    const lbBg = this.add.rectangle(sw - 40, bottomY, btnSize, btnSize, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(2, SEMANTIC_COLORS.panelBorder).setDepth(100).setInteractive({ useHandCursor: true });
    this.add.text(sw - 40, bottomY, 'L', { fontFamily: GAME.FONT_FAMILY, fontSize: '10px', color: '#f0f0f0' })
      .setOrigin(0.5).setDepth(101);
    lbBg.on('pointerdown', () => this.scene.launch('LeaderboardScene'));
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

  private encounterCooldown = 0;

  private handleMovement() {
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = 1;

    if (vx !== 0 || vy !== 0) {
      const speed = GAME.PLAYER_SPEED / 60;
      const newX = Phaser.Math.Clamp(
        this.playerSprite.x + vx * speed,
        GAME.TILE_SIZE,
        (GAME.WORLD_WIDTH - 1) * GAME.TILE_SIZE
      );
      const newY = Phaser.Math.Clamp(
        this.playerSprite.y + vy * speed,
        GAME.TILE_SIZE,
        (GAME.WORLD_HEIGHT - 1) * GAME.TILE_SIZE
      );

      this.playerSprite.x = newX;
      this.playerSprite.y = newY;
      this.playerSprite.setFlipX(vx < 0);

      // Stop bob while moving
      this.tweens.killTweensOf(this.playerSprite);
      this.playerSprite.y = newY;

      this.checkEncounter();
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

  private showMenu() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    const overlay = this.add.rectangle(sw / 2, sh / 2, sw, sh, 0x000000, 0.7).setDepth(200);
    const panel = this.add.rectangle(sw / 2, sh / 2, 200, 140, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(4, SEMANTIC_COLORS.panelBorder).setDepth(201);

    this.add.text(sw / 2, sh / 2 - 45, 'PAUSED', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '12px', color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(202);

    const resumeText = this.add.text(sw / 2, sh / 2, 'RESUME', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '10px', color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(202).setInteractive({ useHandCursor: true });

    resumeText.on('pointerdown', () => {
      overlay.destroy();
      panel.destroy();
      resumeText.destroy();
    });
  }

  private prefetchQuestions(zone: ZoneId) {
    MockData.getQuestions(zone, 'easy');
    MockData.getQuestions(zone, 'medium');
  }
}

// ============================================================
// HUD
// ============================================================
class HUD {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.create();
  }

  private create() {
    const sw = this.scene.scale.width;
    const sc = this.scene;

    const hpBar = sc.add.graphics().setDepth(100);
    const xpBar = sc.add.graphics().setDepth(100);

    sc.add.text(sw - 16, 16, 'HP', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#a0a0b0',
    }).setOrigin(1, 0).setDepth(100);

    sc.add.text(sw - 16, 52, 'XP', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#a0a0b0',
    }).setOrigin(1, 0).setDepth(100);

    sc.add.text(16, 36, 'LV 1', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#f0c040',
    }).setDepth(100).setName('levelText');

    sc.add.text(sw - 16, 36, `${GameState.player.hp}/${GameState.player.maxHp}`, {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#f0f0f0',
    }).setOrigin(1, 0).setDepth(100).setName('hpText');

    sc.add.text(sw - 16, 60, `${GameState.player.xp}`, {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#f0c040',
    }).setOrigin(1, 0).setDepth(100).setName('xpText');

    this.drawHpBar(hpBar);
    this.drawXpBar(xpBar);

    // Update on a timer
    sc.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => {
        this.drawHpBar(hpBar);
        this.drawXpBar(xpBar);
        const hpTxt = sc.children.getByName('hpText') as Phaser.GameObjects.Text;
        const xpTxt = sc.children.getByName('xpText') as Phaser.GameObjects.Text;
        const lvTxt = sc.children.getByName('levelText') as Phaser.GameObjects.Text;
        if (hpTxt) hpTxt.setText(`${GameState.player.hp}/${GameState.player.maxHp}`);
        if (xpTxt) xpTxt.setText(`${GameState.player.xp}`);
        if (lvTxt) lvTxt.setText(`LV ${GameState.player.level}`);
      },
    });
  }

  private drawHpBar(g: Phaser.GameObjects.Graphics) {
    const sw = this.scene.scale.width;
    const x = sw - 136;
    const y = 28;
    const w = 120;
    const h = 8;
    g.clear();
    g.fillStyle(0x2a2a4e, 1).fillRect(x, y, w, h);
    const pct = GameState.player.hp / GameState.player.maxHp;
    const col = pct > 0.5 ? SEMANTIC_COLORS.success : pct > 0.25 ? SEMANTIC_COLORS.warning : SEMANTIC_COLORS.error;
    g.fillStyle(col, 1).fillRect(x, y, w * pct, h);
  }

  private drawXpBar(g: Phaser.GameObjects.Graphics) {
    const sw = this.scene.scale.width;
    const x = sw - 136;
    const y = 46;
    const w = 120;
    const h = 6;
    g.clear();
    g.fillStyle(0x2a2a4e, 1).fillRect(x, y, w, h);
    const zone = GameState.player.zone;
    const nextXp = getXpForNextZone(zone);
    if (nextXp === null) {
      g.fillStyle(SEMANTIC_COLORS.perfect, 1).fillRect(x, y, w, h);
    } else {
      const start = ZONE_THRESHOLDS[zone];
      const progress = (GameState.player.xp - start) / (nextXp - start);
      g.fillStyle(ZONE_COLORS[zone].primary, 1).fillRect(x, y, w * Math.min(1, progress), h);
    }
  }
}
