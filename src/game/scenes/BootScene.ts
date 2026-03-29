import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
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

    // Generate opponent texture (fallback)
    this.load.on('complete', () => {
      if (!this.textures.exists('opponent')) {
        this.generateOpponentTexture();
      }
    });
  }

  create() {
    console.log('[BootScene] Starting WorldMapScene');
    this.scene.start('WorldMapScene');
  }

  private generateOpponentTexture() {
    const g = this.add.graphics();
    const px = (x: number, y: number, s: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x * 4, y * 4, s * 4, s * 4);
    };
    const W = 0xffffff;
    const c1 = 0xc94a4a;
    const c2 = 0xe8a85c;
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
    g.generateTexture('opponent', 64, 64);
    g.destroy();
  }
}
