import Phaser from 'phaser';

export class TestScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TestScene' });
  }

  create() {
    // eslint-disable-next-line no-console
    console.log('TestScene.create() running!');

    // Blue background
    this.cameras.main.setBackgroundColor('#4488ff');

    // Big red circle
    this.add.circle(400, 300, 80, 0xff0000).setDepth(100);

    // White text
    this.add.text(400, 300, 'PHASER WORKS!', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(101);

    // Green rectangle
    this.add.rectangle(200, 200, 100, 50, 0x00ff00).setDepth(100);

    // eslint-disable-next-line no-console
    console.log('TestScene.create() done');
  }
}
