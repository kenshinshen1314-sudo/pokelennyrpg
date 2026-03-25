import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {}

  create() {
    console.log('[BootScene] create() running');
    try {
      this.generatePlayerTexture();
      console.log('[BootScene] player texture generated');
      this.generateOpponentTexture();
      console.log('[BootScene] opponent texture generated');
      this.generateGrassTile();
      console.log('[BootScene] grass tile generated');
      this.generatePathTile();
      console.log('[BootScene] path tile generated');
      this.generatePanelTexture();
      console.log('[BootScene] panel texture generated');

      const keys = this.textures.getTextureKeys();
      console.log('[BootScene] all texture keys:', keys);

      // Defer WorldMapScene start to next frame to avoid scene manager issues
      this.time.delayedCall(0, () => {
        console.log('[BootScene] time.delayedCall firing, starting WorldMapScene');
        this.scene.start('WorldMapScene');
      });
    } catch (e) {
      console.error('[BootScene] ERROR:', e);
    }
  }

  private makeGraphic(): Phaser.GameObjects.Graphics {
    return this.add.graphics();
  }

  private generatePlayerTexture() {
    const g = this.makeGraphic();
    const px = (x: number, y: number, s: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x * 4, y * 4, s * 4, s * 4);
    };
    const W = 0xffffff;
    const c1 = 0x4a7c59;
    const c2 = 0x6b9b6b;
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
    g.generateTexture('player', 64, 64);
    g.destroy();
  }

  private generateOpponentTexture() {
    const g = this.makeGraphic();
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

  private generateGrassTile() {
    const g = this.makeGraphic();
    g.fillStyle(0x3d6b4f, 1);
    g.fillRect(0, 0, 32, 32);
    const dots = [[4, 8], [12, 4], [20, 16], [28, 6], [8, 20], [24, 24], [16, 12]];
    for (const [x, y] of dots) {
      g.fillStyle(0x5a9e73, 1);
      g.fillRect(x, y, 2, 2);
    }
    g.generateTexture('tile_grass', 32, 32);
    g.destroy();
  }

  private generatePathTile() {
    const g = this.makeGraphic();
    g.fillStyle(0x8b7355, 1);
    g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 8; i++) {
      g.fillStyle(0x7a6245, 1);
      g.fillRect(i * 4, (i % 3) * 8, 2, 2);
    }
    g.generateTexture('tile_path', 32, 32);
    g.destroy();
  }

  private generatePanelTexture() {
    const g = this.makeGraphic();
    const w = 200;
    const h = 100;
    g.fillStyle(0x1a1a2e, 1);
    g.fillRect(0, 0, w, h);
    g.fillStyle(0x2a2a4e, 1);
    g.fillRect(0, 0, w, 4);
    g.fillRect(0, h - 4, w, 4);
    g.fillRect(0, 0, 4, h);
    g.fillRect(w - 4, 0, 4, h);
    g.fillStyle(0x3a3a6e, 1);
    g.fillRect(4, 4, w - 8, 1);
    g.fillRect(4, 4, 1, h - 8);
    g.generateTexture('panel', w, h);
    g.destroy();
  }
}
