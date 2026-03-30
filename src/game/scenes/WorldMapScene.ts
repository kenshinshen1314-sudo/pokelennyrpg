import Phaser from 'phaser';
import { GameState, Question } from '../Game';
import guestDataManager from '../GuestData';
import { getStageOpponents } from '../StageConfig';
import { EventBus } from '../EventBus';
import {
  WORLD_CONFIGS,
  getWorldConfig,
  getWorldAndSegmentForLevel,
  getLevelForWorldAndSegment
} from '../WorldConfig';
import { GameAudioManager } from '../GameAudioManager';

interface NPC {
  id: string;
  name: string;
  tileX: number;
  tileY: number;
  direction: string;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text | null;
  challenged: boolean;
  defeated: boolean;
  episode?: string;
  difficulty?: string;
  guestData?: any; // Full guest object for Vue dialog
}

interface WorldSceneData {
  playerName?: string;
  level?: number;
  unlockedLevel?: number;
  spawnX?: number;
  spawnY?: number;
  spawnEdge?: 'north' | 'south';
}

export class WorldMapScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private player!: { sprite: Phaser.GameObjects.Sprite; tileX: number; tileY: number; direction: string; nameText: Phaser.GameObjects.Text };
  private map!: Phaser.Tilemaps.Tilemap;
  private worldLayer!: Phaser.Tilemaps.TilemapLayer;
  private belowLayer!: Phaser.Tilemaps.TilemapLayer | null;
  private aboveLayer!: Phaser.Tilemaps.TilemapLayer | null;
  private npcs: NPC[] = [];
  private nearestNPC: NPC | null = null;
  private moveDelay = 180;
  private lastMoveTime = 0;
  private battleActive = false;
  private playerName = 'Player';

  // Multi-world state
  private currentWorld = 0;
  private currentSegment = 0;
  private currentLevel = 1;
  private unlockedLevel = 1;
  private worldConfig = WORLD_CONFIGS[0];
  private isTransitioning = false;
  private segmentHeight = 40;
  private segmentWidth = 80;
  private _lastDebugTime = 0;

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  init(data: WorldSceneData = {}) {
    this.isTransitioning = false;

    if (data.playerName) {
      this.playerName = data.playerName;
    }

    if (typeof data.level === 'number') {
      this.currentLevel = data.level;
    }
    if (typeof data.unlockedLevel === 'number') {
      this.unlockedLevel = data.unlockedLevel;
    }

    // Calculate world and segment from level
    const derived = getWorldAndSegmentForLevel(this.currentLevel);
    this.currentWorld = derived.worldIndex;
    this.currentSegment = derived.segmentIndex;
    this.worldConfig = getWorldConfig(this.currentWorld);

    // Set spawn position
    if (typeof data.spawnX === 'number') {
      this.player = {
        sprite: null as any,
        tileX: data.spawnX,
        tileY: data.spawnY ?? 4,
        direction: 'down',
        nameText: null as any
      };
    }

    console.log('[WorldMapScene] init:', {
      world: this.currentWorld,
      segment: this.currentSegment,
      level: this.currentLevel,
      unlockedLevel: this.unlockedLevel
    });
  }

  preload() {
    // Load tileset
    this.load.image('tiles', '/assets/tuxmon-sample-32px-extruded.png');

    // Load main map (shared across all worlds)
    this.load.tilemapTiledJSON('pokelenny-large-map', '/assets/pokelenny-large-map.json');

    // Load player sprites
    this.load.image('main-front', '/assets/main-front.png');
    this.load.image('main-back', '/assets/main-back.png');
    this.load.image('main-left', '/assets/main-left.png');
    this.load.image('main-right', '/assets/main-right.png');

    // Load questions data
    this.load.json('questions-data', '/assets/questions.json');
  }

  create() {
    // Load questions data
    const questionsData = this.cache.json.get('questions-data');
    if (questionsData) {
      guestDataManager.loadQuestionsData(questionsData);
      guestDataManager.selectAllGuestsForFixedStages();
      // Emit event so Vue components know guests are loaded
      EventBus.emit('guests-loaded');
      console.log('Guests loaded, emitting guests-loaded event');
    } else {
      console.error('Failed to load questions data');
    }

    // Initialize player position if not set
    if (!this.player) {
      this.player = {
        sprite: null as any,
        tileX: 6,
        tileY: 4,
        direction: 'down',
        nameText: null as any
      };
    }

    // Set segment dimensions
    this.segmentHeight = this.worldConfig.segmentHeight;
    this.segmentWidth = 80; // Map width

    // Create the tilemap
    this.createMap();

    // Create player
    this.createPlayer();

    // Create NPCs for current segment
    this.createNPCs();

    // Set up camera
    this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    this.cameras.main.startFollow(this.player.sprite, true, 0.09, 0.09);
    this.cameras.main.setZoom(1.2);

    // Create UI
    this.createMinimap();
    this.createSegmentUI();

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

    // Open leaderboard on L
    this.input.keyboard!.on('keydown-L', () => {
      (window as any).showLeaderboard?.();
    });

    // Handle interaction on SPACE
    this.input.keyboard!.on('keydown-SPACE', () => {
      this.handleInteraction();
    });

    // Listen for battle-ended event from EventBus (emitted by BattleScene)
    EventBus.on('battle-ended', () => {
      this.battleActive = false;
      // Reset challenged status so player can encounter same NPC again
      const previousNPC = this.nearestNPC;
      this.nearestNPC = null;
      if (previousNPC) {
        previousNPC.challenged = false;
      }
      console.log('[WorldMapScene] Battle ended, input re-enabled');
    });

    // Listen for battle-rejected event (player walked away)
    EventBus.on('battle-rejected', () => {
      console.log('[WorldMapScene] Battle rejected, clearing nearest NPC');
      this.nearestNPC = null;
      this.battleActive = false;
    });

    // Listen for remove-npc event (guest captured)
    EventBus.on('remove-npc', (guestId: string) => {
      console.log('[WorldMapScene] Removing NPC:', guestId);
      this.hideNPC(guestId);
    });

    // Listen for restore-captured-guests event (game loaded)
    EventBus.on('restore-captured-guests', (capturedGuestIds: string[]) => {
      console.log('[WorldMapScene] Restoring captured guests:', capturedGuestIds);
      if (Array.isArray(capturedGuestIds)) {
        capturedGuestIds.forEach((guestId: string) => {
          this.hideNPC(guestId);
        });
      }
    });

    console.log('[WorldMapScene] Created:', {
      map: this.worldConfig.key,
      world: this.currentWorld,
      segment: this.currentSegment,
      level: this.currentLevel
    });

    // Initialize and play music
    GameAudioManager.initialize(this);
    GameAudioManager.playMapMusic('overworld');
  }

  private createMap() {
    const mapKey = this.worldConfig.key;

    // Check if map exists, fall back to first world if not
    if (!this.cache.tilemap.exists(mapKey)) {
      console.warn(`Map "${mapKey}" not found, falling back to world 0`);
      this.currentWorld = 0;
      this.worldConfig = WORLD_CONFIGS[0];
    }

    this.map = this.make.tilemap({ key: this.worldConfig.key });
    const tileset = this.map.addTilesetImage(
      this.worldConfig.tilesetName,
      this.worldConfig.tilesKey
    );

    if (!tileset) {
      console.error('Failed to load tileset');
      return;
    }

    // Create layers
    const layers = this.worldConfig.layers;
    this.belowLayer = layers.below
      ? this.map.createLayer(layers.below, tileset)
      : null;
    this.worldLayer = this.map.createLayer(layers.world, tileset)!;
    this.aboveLayer = layers.above
      ? this.map.createLayer(layers.above, tileset)
      : null;

    // Set collision
    this.worldLayer.setCollisionByProperty({ collides: true });

    // Set layer depths
    if (this.aboveLayer) {
      this.aboveLayer.setDepth(10);
    }
  }

  private createPlayer() {
    const px = this.player.tileX * 32 + 16;
    const py = this.player.tileY * 32 + 16;

    this.player.sprite = this.add.sprite(px, py, 'main-front');
    // 原版设置
    this.player.sprite.setScale(0.15);
    this.player.sprite.setDepth(5);

    // Player name label above sprite (moved higher to not block avatar)
    this.player.nameText = this.add.text(px, py - 37, this.playerName, {
      fontSize: '10px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 2,
      backgroundColor: '#000000aa',
      padding: { x: 4, y: 2 }
    });
    this.player.nameText.setOrigin(0.5);
    this.player.nameText.setDepth(6);
  }

  private createNPCs() {
    this.clearAllNPCs();
    this.loadStageAvatars(this.currentLevel, () => this.spawnNPCsForLevel());
  }

  private loadStageAvatars(stageNumber: number, onComplete: () => void) {
    const allGuests = guestDataManager.getSelectedGuests();
    const opponents = getStageOpponents(stageNumber) || [];
    const guestsToLoad = allGuests.filter((guest) =>
      opponents.includes(guest.name)
      && guest.avatarKey
      && !this.textures.exists(guest.avatarKey)
    );

    if (guestsToLoad.length === 0) {
      onComplete();
      return;
    }

    const onLoadError = (file: any) => {
      console.warn(`Avatar not found: ${file.src}`);
    };
    this.load.once('complete', () => {
      this.load.off('loaderror', onLoadError);
      onComplete();
    });
    this.load.on('loaderror', onLoadError);

    // Load avatar images using correct path
    guestsToLoad.forEach((guest) => {
      const avatarPath = guestDataManager.generateAvatarPath(guest.name);
      this.load.image(guest.avatarKey, avatarPath);
    });
    this.load.start();
  }

  private spawnNPCsForLevel() {
    const stageNumber = this.currentLevel;
    const stageOpponents = getStageOpponents(stageNumber);
    if (!stageOpponents || stageOpponents.length === 0) {
      console.log('No opponents defined for this stage!');
      return;
    }

    const allGuests = guestDataManager.getSelectedGuests();
    if (allGuests.length === 0) {
      console.error('No guests loaded! NPCs will not be created.');
      return;
    }

    // Match stage opponents with guest data (skip captured)
    const guestsToSpawn = [];
    for (const opponentName of stageOpponents) {
      const guest = allGuests.find(g => g.name === opponentName);
      if (guest && !guest.captured) {
        guestsToSpawn.push(guest);
      } else if (!guest) {
        console.warn(`Opponent "${opponentName}" not found in guest data`);
      }
    }

    if (guestsToSpawn.length === 0) {
      console.error('No matching guests found for this stage!');
      return;
    }

    console.log(`Spawning ${guestsToSpawn.length} NPCs for Level ${stageNumber} (Tier ${stageNumber})`);

    // Calculate segment bounds
    const segmentStartY = this.currentSegment * this.segmentHeight;
    const segmentEndY = segmentStartY + this.segmentHeight - 1;

    console.log(`Segment: ${this.currentSegment}, bounds: y=${segmentStartY}-${segmentEndY}`);
    console.log(`Player position: (${this.player.tileX}, ${this.player.tileY})`);
    const minSpacing = 4;
    const maxAttempts = 2000;

    let npcCount = 0;
    let attempts = 0;
    const placedIds = new Set<string>();
    const npcPositions: { x: number; y: number }[] = [];

    const isValidPosition = (x: number, y: number, existingPositions: { x: number; y: number }[]) => {
      // Check bounds within segment
      if (x < 2 || x >= this.segmentWidth - 2) return false;
      if (y < segmentStartY + 3 || y > segmentEndY - 3) return false;

      // Check if tile is spawnable
      if (!this.isSpawnableTile(x, y)) return false;

      // Check spacing from existing NPCs
      for (const pos of existingPositions) {
        const distance = Math.abs(pos.x - x) + Math.abs(pos.y - y);
        if (distance < minSpacing) return false;
      }

      return true;
    };

    const createNpcSprite = (guest: any, x: number, y: number, isFallback = false) => {
      const avatarKey = guest.avatarKey;
      const npc: NPC = {
        id: guest.id,
        name: guest.name,
        tileX: x,
        tileY: y,
        direction: ['down', 'up', 'left', 'right'][Math.floor(Math.random() * 4)],
        sprite: null as any,
        nameText: null,
        challenged: false,
        defeated: false,
        episode: guest.episode || guest.name,
        difficulty: guest.difficulty || 'Medium',
        guestData: guest // Store full guest reference for Vue dialog
      };

      let sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;

      if (this.textures.exists(avatarKey)) {
        sprite = this.add.sprite(x * 32 + 16, y * 32 + 16, avatarKey);
        sprite.setDisplaySize(72, 72);
      } else {
        console.warn(`Avatar not found for ${guest.name}, using fallback`);
        const colors = [0xFF69B4, 0x87CEEB, 0x98D982, 0xFFD700, 0xFF6B6B, 0x9B59B6];
        sprite = this.add.rectangle(
          x * 32 + 16, y * 32 + 16,
          72, 72,
          colors[npcCount % colors.length]
        );
        sprite.setStrokeStyle(2, 0x000000);
      }
      sprite.setDepth(5);

      // Add name label above NPC
      npc.nameText = this.add.text(x * 32 + 16, y * 32 + 16 - 37, guest.name, {
        fontSize: '10px',
        fontFamily: 'Press Start 2P, monospace',
        color: '#FFFFFF',
        stroke: '#000000',
        strokeThickness: 2,
        backgroundColor: '#000000aa',
        padding: { x: 4, y: 2 }
      });
      npc.nameText.setOrigin(0.5);
      npc.nameText.setDepth(6);

      npc.sprite = sprite;
      this.npcs.push(npc);
      npcPositions.push({ x, y });
      placedIds.add(guest.id);
      npcCount++;

      const logSuffix = isFallback ? ' (fallback)' : '';
      console.log(`✓ ${guest.name}${logSuffix} at (${x}, ${y})`);
    };

    // Spawn first NPC near player for level 1
    if (this.currentLevel === 1 && guestsToSpawn.length > 0) {
      const x = this.player.tileX + Phaser.Math.Between(-4, 4);
      const y = this.player.tileY + Phaser.Math.Between(2, 6);
      const clampedX = Math.max(2, Math.min(this.segmentWidth - 2, x));
      const clampedY = Math.max(segmentStartY + 3, Math.min(segmentEndY - 3, y));

      if (isValidPosition(clampedX, clampedY, npcPositions)) {
        createNpcSprite(guestsToSpawn[0], clampedX, clampedY);
      }
    }

    // Place remaining NPCs
    let remainingIndex = guestsToSpawn.findIndex(g => !placedIds.has(g.id));
    while (npcCount < guestsToSpawn.length && remainingIndex >= 0 && attempts < maxAttempts * guestsToSpawn.length) {
      attempts++;

      const x = Phaser.Math.Between(3, this.segmentWidth - 4);
      const y = Phaser.Math.Between(segmentStartY + 4, segmentEndY - 4);

      if (isValidPosition(x, y, npcPositions)) {
        createNpcSprite(guestsToSpawn[remainingIndex], x, y);
        remainingIndex = guestsToSpawn.findIndex(g => !placedIds.has(g.id));
      }
    }

    // Fallback pass
    let fallbackAttempts = 0;
    while (npcCount < guestsToSpawn.length && remainingIndex >= 0 && fallbackAttempts < 5000) {
      fallbackAttempts++;

      const x = Phaser.Math.Between(2, this.segmentWidth - 2);
      const y = Phaser.Math.Between(segmentStartY + 2, segmentEndY - 2);

      if (!this.isSpawnableTile(x, y)) continue;

      const isOccupied = npcPositions.some(pos => pos.x === x && pos.y === y);
      if (isOccupied) continue;

      createNpcSprite(guestsToSpawn[remainingIndex], x, y, true);
      remainingIndex = guestsToSpawn.findIndex(g => !placedIds.has(g.id));
    }

    console.log(`✓ Placed ${npcCount}/${guestsToSpawn.length} NPCs`);

    // Debug: list all placed NPCs
    console.log('Placed NPCs:', this.npcs.map(n => `${n.name} at (${n.tileX}, ${n.tileY})`));
  }

  private clearAllNPCs() {
    this.npcs.forEach(npc => {
      if (npc.sprite) npc.sprite.destroy();
      if (npc.nameText) npc.nameText.destroy();
    });
    this.npcs = [];
  }

  private hideNPC(guestId: string) {
    const npc = this.npcs.find(n => n.id === guestId);
    if (npc) {
      npc.defeated = true;
      if (npc.sprite) {
        npc.sprite.setVisible(false);
        npc.sprite.disableInteractive();
      }
      if (npc.nameText) {
        npc.nameText.setVisible(false);
      }
      console.log('[WorldMapScene] NPC hidden:', npc.name);
    }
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

    return true;
  }

  private createMinimap() {
    const minimapSize = 160;
    const padding = 10;
    const x = this.scale.width - minimapSize - padding;
    const y = this.scale.height - minimapSize - padding;

    const minimap = this.cameras.add(x, y, minimapSize, minimapSize)
      .setZoom(0.08)
      .setName('minimap')
      .setBackgroundColor(0x002b36)
      .setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    minimap.startFollow(this.player.sprite, false, 0.1, 0.1);

    // Border
    const border = this.add.graphics();
    border.lineStyle(3, 0xFFD700, 1);
    border.strokeRect(x - 2, y - 2, minimapSize + 4, minimapSize + 4);
    border.setScrollFactor(0);
    border.setDepth(1000);
  }

  private createSegmentUI() {
    const tierName = `Tier ${this.currentLevel}`;
    const worldName = `World ${this.currentWorld + 1}`;

    // Level indicator
    this.add.text(10, 10, `${worldName} - ${tierName}`, {
      fontSize: '14px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(1000);

    // Progress indicator
    this.add.text(10, 40, `Progress: ${this.currentSegment + 1}/${this.worldConfig.segmentsPerWorld}`, {
      fontSize: '10px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFFFFF',
      backgroundColor: '#333333',
      padding: { x: 6, y: 3 }
    }).setScrollFactor(0).setDepth(1000);
  }

  update(time: number) {
    if (this.battleActive || this.isTransitioning) return;
    if (time - this.lastMoveTime < this.moveDelay) {
      // Still call updateInteractionPrompt even during movement delay
      this.updateInteractionPrompt();
      return;
    }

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

    const segmentStartY = this.currentSegment * this.segmentHeight;
    const segmentEndY = segmentStartY + this.segmentHeight;

    // Handle segment transitions
    if (dy < 0 && this.player.tileY <= segmentStartY) {
      // Moving north - go to previous segment
      this.transitionToPreviousSegment();
      return;
    }

    if (dy > 0 && this.player.tileY >= segmentEndY - 1) {
      // Moving south - go to next segment
      this.transitionToNextSegment();
      return;
    }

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
        duration: this.moveDelay - 40,
        ease: 'Linear'
      });

      // Also animate name text (higher offset to not block avatar)
      this.tweens.add({
        targets: this.player.nameText,
        x: newX * 32 + 16,
        y: newY * 32 + 16 - 37,
        duration: this.moveDelay - 40,
        ease: 'Linear'
      });
    }
  }

  private transitionToPreviousSegment() {
    const prevLevel = this.currentLevel - 1;
    if (prevLevel < 1) {
      // At the very top, show locked message
      this.showLockedMessage('Keep going! Defeat more guests to progress.');
      return;
    }

    this.isTransitioning = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);

    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.currentLevel = prevLevel;
      const derived = getWorldAndSegmentForLevel(this.currentLevel);

      if (derived.worldIndex !== this.currentWorld) {
        // World transition
        this.scene.restart({
          playerName: this.playerName,
          level: this.currentLevel,
          unlockedLevel: this.unlockedLevel,
          spawnX: this.player.tileX,
          spawnY: -1,
          spawnEdge: 'south'
        });
      } else {
        // Same world, different segment
        this.currentSegment = derived.segmentIndex;
        this.clearAllNPCs();
        this.player.tileY = (this.currentSegment + 1) * this.segmentHeight - 2;
        this.createNPCs();
        this.cameras.main.fadeIn(200, 0, 0, 0);
        this.isTransitioning = false;
      }
    });
  }

  private transitionToNextSegment() {
    const nextLevel = this.currentLevel + 1;

    // Check if next level is unlocked
    if (nextLevel > this.unlockedLevel) {
      // Need to defeat more guests
      this.showLockedMessage(`Defeat all guests to unlock Tier ${nextLevel}`);
      return;
    }

    this.isTransitioning = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);

    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.currentLevel = nextLevel;
      const derived = getWorldAndSegmentForLevel(this.currentLevel);

      if (derived.worldIndex !== this.currentWorld) {
        // World transition
        this.scene.restart({
          playerName: this.playerName,
          level: this.currentLevel,
          unlockedLevel: this.unlockedLevel,
          spawnX: this.player.tileX,
          spawnY: 1,
          spawnEdge: 'north'
        });
      } else {
        // Same world, different segment
        this.currentSegment = derived.segmentIndex;
        this.clearAllNPCs();
        this.player.tileY = this.currentSegment * this.segmentHeight + 2;
        this.createNPCs();
        this.cameras.main.fadeIn(200, 0, 0, 0);
        this.isTransitioning = false;
      }
    });
  }

  private showLockedMessage(message: string) {
    const text = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      message,
      {
        fontSize: '12px',
        fontFamily: 'Press Start 2P, monospace',
        color: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 12, y: 8 },
        align: 'center'
      }
    );
    text.setOrigin(0.5);
    text.setDepth(2000);

    this.tweens.add({
      targets: text,
      alpha: 0,
      delay: 2000,
      duration: 500,
      onComplete: () => text.destroy()
    });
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
    let foundNPC: NPC | null = null;
    let foundDistance = Infinity;

    for (const npc of this.npcs) {
      if (!npc.challenged && !npc.defeated) {
        const dx = Math.abs(npc.tileX - this.player.tileX);
        const dy = Math.abs(npc.tileY - this.player.tileY);
        const distance = dx + dy;

        if (distance <= interactionRange && distance < foundDistance) {
          foundNPC = npc;
          foundDistance = distance;
        }
      }
    }

    if (foundNPC && (!this.nearestNPC || this.nearestNPC.id !== foundNPC.id)) {
      this.nearestNPC = foundNPC;
      console.log('Found NPC:', foundNPC.name, 'distance:', foundDistance);
      this.showEncounterDialog(foundNPC);
    } else if (!foundNPC && this.nearestNPC) {
      this.hideEncounterDialog();
      this.nearestNPC = null;
    }
  }

  private showEncounterDialog(npc: NPC) {
    this.hideEncounterDialog();

    // Emit Vue EventBus event so EncounterDialog.vue shows
    EventBus.emit('show-encounter-dialog', npc.guestData || { id: npc.id, name: npc.name });
  }

  private hideEncounterDialog() {
    // Emit Vue EventBus event so EncounterDialog.vue hides
    EventBus.emit('hide-encounter-dialog');
  }

  private handleInteraction() {
    if (this.nearestNPC) {
      console.log('>>> STARTING BATTLE with:', this.nearestNPC.name);
      this.startBattle(this.nearestNPC);
    }
  }

  private startBattle(npc: NPC) {
    if (this.battleActive) return;
    this.battleActive = true;
    npc.challenged = true;

    // Hide encounter dialog and emit battle start event
    // The Vue BattleScreen will handle the battle UI
    EventBus.emit('hide-encounter-dialog');
    EventBus.emit('start-battle', {
      guestId: npc.id,
      guestName: npc.name
    });

    console.log('>>> BATTLE STARTED with:', npc.name);

    // Check if this was the last guest in this segment
    const defeatedCount = this.npcs.filter(n => n.challenged).length;
    if (defeatedCount >= getStageOpponents(this.currentLevel).length) {
      // All guests defeated - unlock next segment
      if (this.currentLevel >= this.unlockedLevel) {
        this.unlockedLevel = Math.min(this.unlockedLevel + 1, 8);
        console.log(`✓ Tier ${this.currentLevel} complete! Unlocked up to Tier ${this.unlockedLevel}`);
      }
    }
  }
}
