import Phaser from 'phaser';
import { GameState } from '../Game';
import { MockData } from './MockData';

export class WorldMapScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private player!: { sprite: Phaser.GameObjects.Sprite; tileX: number; tileY: number; direction: string };
  private map!: Phaser.Tilemaps.Tilemap;
  private worldLayer!: Phaser.Tilemaps.TilemapLayer;
  private belowLayer!: Phaser.Tilemaps.TilemapLayer | null;
  private aboveLayer!: Phaser.Tilemaps.TilemapLayer | null;
  private npcs: any[] = [];
  private nearestNPC: any = null;
  private moveDelay = 200;
  private lastMoveTime = 0;
  private battleActive = false;
  private playerName = 'Player';

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  preload() {
    // Load tilemap and tileset
    this.load.image('tiles', '/assets/tuxmon-sample-32px-extruded.png');
    this.load.tilemapTiledJSON('large-map', '/assets/pokelenny-large-map.json');

    // Load player sprites
    this.load.image('main-front', '/assets/main-front.png');
    this.load.image('main-back', '/assets/main-back.png');
    this.load.image('main-left', '/assets/main-left.png');
    this.load.image('main-right', '/assets/main-right.png');
  }

  create() {
    // Create the tilemap
    this.map = this.make.tilemap({ key: 'large-map' });
    const tileset = this.map.addTilesetImage('tuxmon-sample-32px-extruded', 'tiles');

    if (!tileset) {
      console.error('Failed to load tileset');
      return;
    }

    // Create layers (matching the original layer names)
    this.belowLayer = this.map.createLayer('Below Player', tileset);
    this.worldLayer = this.map.createLayer('World', tileset)!;
    this.aboveLayer = this.map.createLayer('Above Player', tileset);

    // Set collision on World layer
    this.worldLayer.setCollisionByProperty({ collides: true });

    // Set layer depths
    if (this.aboveLayer) {
      this.aboveLayer.setDepth(10);
    }

    // Initialize player position
    this.player = {
      sprite: null as any,
      tileX: 6,
      tileY: 4,
      direction: 'down'
    };

    // Create player
    this.createPlayer();

    // Create NPCs
    this.createNPCs();

    // Set up camera
    this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    this.cameras.main.startFollow(this.player.sprite, true, 0.09, 0.09);
    this.cameras.main.setZoom(1.2);

    // Create minimap
    this.createMinimap();

    // Set up controls
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // Open collection on C
    this.input.keyboard!.on('keydown-C', () => {
      (window as any).showCollection?.();
    });

    console.log('[WorldMapScene] Created with Tiled map:', this.map.width, 'x', this.map.height);
  }

  private createPlayer() {
    const px = this.player.tileX * 32 + 16;
    const py = this.player.tileY * 32 + 16;

    this.player.sprite = this.add.sprite(px, py, 'main-front');
    this.player.sprite.setScale(0.15);
    this.player.sprite.setDepth(5);
  }

  private createNPCs() {
    // Clear existing NPCs
    this.npcs.forEach(npc => {
      if (npc.sprite) npc.sprite.destroy();
    });
    this.npcs = [];

    // Spawn 4 NPCs at random valid positions
    const spawnableTiles = this.getSpawnableTiles();
    const zone = GameState.player.zone;

    for (let i = 0; i < 4; i++) {
      if (spawnableTiles.length === 0) break;

      const idx = Phaser.Math.Between(0, spawnableTiles.length - 1);
      const pos = spawnableTiles.splice(idx, 1)[0];
      const opp = MockData.getRandomOpponent(zone);
      if (!opp) continue;

      const npc = {
        id: `npc-${i}`,
        name: opp.name,
        tileX: pos.x,
        tileY: pos.y,
        sprite: this.add.sprite(pos.x * 32 + 16, pos.y * 32 + 16, 'opponent'),
        challenged: false,
        defeated: false
      };
      npc.sprite.setScale(0.8);
      npc.sprite.setDepth(5);
      this.npcs.push(npc);
    }
  }

  private getSpawnableTiles(): { x: number; y: number }[] {
    const tiles: { x: number; y: number }[] = [];
    const mapWidth = this.map.width;
    const mapHeight = this.map.height;

    for (let y = 4; y < mapHeight - 4; y++) {
      for (let x = 4; x < mapWidth - 4; x++) {
        if (this.isSpawnableTile(x, y)) {
          tiles.push({ x, y });
        }
      }
    }
    return tiles;
  }

  private isSpawnableTile(x: number, y: number): boolean {
    const surfaceLayer = this.belowLayer || this.worldLayer;
    if (!surfaceLayer) return false;

    const surfaceTile = surfaceLayer.getTileAt(x, y);
    if (!surfaceTile) return false;

    const worldTile = this.worldLayer.getTileAt(x, y);
    if (worldTile && worldTile.collides) return false;

    if (this.aboveLayer) {
      const aboveTile = this.aboveLayer.getTileAt(x, y);
      if (aboveTile) return false;
    }

    // Check distance from player
    const dist = Math.abs(x - this.player.tileX) + Math.abs(y - this.player.tileY);
    if (dist < 3) return false;

    return true;
  }

  private createMinimap() {
    const minimapSize = 200;
    const minimapPadding = 10;
    const minimapX = this.scale.width - minimapSize - minimapPadding;
    const minimapY = this.scale.height - minimapSize - minimapPadding;

    const minimap = this.cameras.add(minimapX, minimapY, minimapSize, minimapSize)
      .setZoom(0.15)
      .setName('minimap')
      .setBackgroundColor(0x002b36)
      .setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    minimap.startFollow(this.player.sprite, false, 0.1, 0.1);

    // Minimap border
    const border = this.add.graphics();
    border.lineStyle(4, 0xFFD700, 1);
    border.strokeRect(minimapX - 2, minimapY - 2, minimapSize + 4, minimapSize + 4);
    border.setScrollFactor(0);
    border.setDepth(1000);

    // Minimap label
    this.add.text(minimapX + 5, minimapY + 5, 'MAP', {
      fontSize: '10px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 }
    }).setScrollFactor(0).setDepth(1001);
  }

  update(time: number) {
    if (this.battleActive) return;
    if (time - this.lastMoveTime < this.moveDelay) return;

    let dx = 0;
    let dy = 0;

    if (this.cursors.up.isDown || this.wasd.W.isDown) dy = -1;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) dy = 1;
    else if (this.cursors.left.isDown || this.wasd.A.isDown) dx = -1;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) dx = 1;

    if (dx !== 0 || dy !== 0) {
      this.movePlayer(dx, dy);
      this.lastMoveTime = time;
    }

    this.updateInteractionPrompt();
  }

  private movePlayer(dx: number, dy: number) {
    const newX = this.player.tileX + dx;
    const newY = this.player.tileY + dy;

    if (this.isWalkable(newX, newY)) {
      this.player.tileX = newX;
      this.player.tileY = newY;

      // Update sprite direction
      if (dy < 0) {
        this.player.direction = 'up';
        this.player.sprite.setTexture('main-back');
      } else if (dy > 0) {
        this.player.direction = 'down';
        this.player.sprite.setTexture('main-front');
      } else if (dx < 0) {
        this.player.direction = 'left';
        this.player.sprite.setTexture('main-right');
      } else if (dx > 0) {
        this.player.direction = 'right';
        this.player.sprite.setTexture('main-left');
      }

      // Animate movement
      this.tweens.add({
        targets: this.player.sprite,
        x: newX * 32 + 16,
        y: newY * 32 + 16,
        duration: this.moveDelay - 50,
        ease: 'Linear'
      });
    }
  }

  private isWalkable(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.map.width || y >= this.map.height) {
      return false;
    }

    // Check for NPCs
    if (this.npcs.some(npc => npc.tileX === x && npc.tileY === y && !npc.defeated)) {
      return false;
    }

    const tile = this.worldLayer.getTileAt(x, y);
    return !tile || !tile.collides;
  }

  private updateInteractionPrompt() {
    const interactionRange = 2;
    let nearestNPC: any = null;
    let nearestDistance = Infinity;

    this.npcs.forEach(npc => {
      if (!npc.challenged && !npc.defeated) {
        const dx = Math.abs(npc.tileX - this.player.tileX);
        const dy = Math.abs(npc.tileY - this.player.tileY);
        const distance = dx + dy;

        if (distance <= interactionRange && distance < nearestDistance) {
          nearestNPC = npc;
          nearestDistance = distance;
        }
      }
    });

    if (nearestNPC && (!this.nearestNPC || this.nearestNPC.id !== nearestNPC.id)) {
      this.nearestNPC = nearestNPC;
      console.log('Found NPC:', nearestNPC.name);

      // Auto-trigger battle when adjacent
      if (nearestDistance <= 1) {
        this.startBattle(nearestNPC);
      }
    } else if (!nearestNPC && this.nearestNPC) {
      this.nearestNPC = null;
    }
  }

  private startBattle(npc: any) {
    if (this.battleActive) return;
    this.battleActive = true;
    npc.challenged = true;

    const zone = GameState.player.zone;
    const questions = MockData.getQuestions(zone, 'easy');
    if (questions.length === 0) {
      this.battleActive = false;
      return;
    }

    // Create proper OpponentData object
    GameState.player.hp = GameState.player.maxHp;
    GameState.opponent = {
      id: npc.id,
      name: npc.name,
      type: 'guest',
      articleId: null,
      pixelArtUrl: null,
      zone: zone,
      hp: 100,
      maxHp: 100
    };
    GameState.questions = questions;
    GameState.currentQuestionIndex = 0;
    GameState.correctCount = 0;

    this.cameras.main.fade(300, 0, 0, 0);
    this.time.delayedCall(300, () => {
      this.scene.start('BattleScene');
    });
  }
}
