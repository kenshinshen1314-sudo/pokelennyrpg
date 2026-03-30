import Phaser from 'phaser';
import { EventBus } from '../EventBus';
import { GlobalMusicManager } from '../GlobalMusicManager';

export class MainMenuScene extends Phaser.Scene {
  private playerName = '';
  private nameInputText!: Phaser.GameObjects.Text;
  private nameInputCursor!: Phaser.GameObjects.Text;
  private isInputFocused = false;
  private cursorBlinkTimer: Phaser.Time.TimerEvent | null = null;
  private nameInputBg!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    // Initialize global music manager
    GlobalMusicManager.initialize(this);

    // Play menu music (will respect mute state)
    GlobalMusicManager.play('menu');

    // Background gradient
    const graphics = this.add.graphics();
    graphics.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    graphics.fillRect(0, 0, this.scale.width, this.scale.height);

    // Add some ambient particles
    this.createParticles();

    // Title
    const title = this.add.text(this.scale.width / 2, 120, 'LENNY RPG', {
      fontSize: '36px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 6
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(this.scale.width / 2, 170, 'CAPTURE LENNY\'S PODCAST GUESTS', {
      fontSize: '11px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3
    });
    subtitle.setOrigin(0.5);

    // Name input label
    this.add.text(this.scale.width / 2, 260, 'ENTER YOUR NAME:', {
      fontSize: '12px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    // Input background
    const inputX = this.scale.width / 2;
    const inputY = 300;
    const inputWidth = 300;
    const inputHeight = 50;

    this.nameInputBg = this.add.graphics();
    this.updateInputBackground(false);

    // Input text
    this.nameInputText = this.add.text(inputX, inputY, '', {
      fontSize: '16px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#BBBBBB',
      letterSpacing: 3
    }).setOrigin(0.5);

    // Cursor
    this.nameInputCursor = this.add.text(inputX, inputY, '|', {
      fontSize: '16px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFD700',
      letterSpacing: 3
    }).setOrigin(0.5);
    this.nameInputCursor.setVisible(false);

    // Make input area interactive
    const inputZone = this.add.rectangle(inputX, inputY, inputWidth, inputHeight, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    inputZone.on('pointerdown', () => {
      this.focusInput();
    });

    // Click outside to blur
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x < inputX - inputWidth / 2 ||
          pointer.x > inputX + inputWidth / 2 ||
          pointer.y < inputY - inputHeight / 2 ||
          pointer.y > inputY + inputHeight / 2) {
        this.blurInput();
      }
    });

    // Keyboard handling
    this.input.keyboard!.on('keydown', this.handleKeyDown, this);

    // Start button
    const buttonY = 420;
    const buttonWidth = 280;
    const buttonHeight = 50;

    // Button glow
    const buttonGlow = this.add.graphics();
    buttonGlow.fillStyle(0xFFD700, 0.2);
    buttonGlow.fillRoundedRect(this.scale.width / 2 - buttonWidth / 2 - 4, buttonY - buttonHeight / 2 - 4, buttonWidth + 8, buttonHeight + 8, 14);

    // Button background
    const buttonBg = this.add.graphics();
    buttonBg.fillStyle(0x4CAF50, 1);
    buttonBg.fillRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);
    buttonBg.lineStyle(4, 0xFFD700, 1);
    buttonBg.strokeRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);

    const startButton = this.add.rectangle(this.scale.width / 2, buttonY, buttonWidth, buttonHeight, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    const startText = this.add.text(this.scale.width / 2, buttonY, 'START GAME', {
      fontSize: '16px',
      fontFamily: 'Press Start 2P, monospace',
      color: '#FFFFFF',
      letterSpacing: 2,
      stroke: '#2E7D32',
      strokeThickness: 2
    }).setOrigin(0.5);

    startButton.on('pointerover', () => {
      buttonBg.clear();
      buttonBg.fillStyle(0x66BB6A, 1);
      buttonBg.fillRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);
      buttonBg.lineStyle(4, 0xFFE082, 1);
      buttonBg.strokeRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);
      startText.setScale(1.05);
    });

    startButton.on('pointerout', () => {
      buttonBg.clear();
      buttonBg.fillStyle(0x4CAF50, 1);
      buttonBg.fillRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);
      buttonBg.lineStyle(4, 0xFFD700, 1);
      buttonBg.strokeRoundedRect(this.scale.width / 2 - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 12);
      startText.setScale(1);
    });

    startButton.on('pointerdown', () => {
      this.startGame();
    });

    // Version
    this.add.text(this.scale.width / 2, 600, 'v0.1 • LENNY RPG', {
      fontSize: '8px',
      fontFamily: 'Press Start 2P, monospace',
      color: 'rgba(255,255,255,0.4)'
    }).setOrigin(0.5);

    // Emit ready event
    EventBus.emit('current-scene-ready', this);

    // Auto focus input after a short delay
    this.time.delayedCall(300, () => {
      this.focusInput();
    });
  }

  private createParticles() {
    const colors = [0xFFD700, 0x4CAF50, 0x87CEEB, 0xFFFFFF];

    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(0, this.scale.width);
      const y = Phaser.Math.Between(0, this.scale.height);
      const size = Phaser.Math.FloatBetween(2, 4);
      const color = Phaser.Math.RND.pick(colors);

      const particle = this.add.circle(x, y, size, color, 0.3);

      this.tweens.add({
        targets: particle,
        y: y - Phaser.Math.Between(100, 200),
        alpha: { from: 0.3, to: 0 },
        duration: Phaser.Math.Between(4000, 8000),
        delay: Phaser.Math.Between(0, 4000),
        repeat: -1,
        onRepeat: () => {
          particle.y = this.scale.height + 10;
          particle.x = Phaser.Math.Between(0, this.scale.width);
        }
      });
    }
  }

  private updateInputBackground(isFocused: boolean) {
    this.nameInputBg.clear();

    const inputX = this.scale.width / 2;
    const inputY = 300;
    const inputWidth = 300;
    const inputHeight = 50;

    // Outer glow when focused
    if (isFocused) {
      this.nameInputBg.fillStyle(0xFFD700, 0.3);
      this.nameInputBg.fillRoundedRect(inputX - inputWidth / 2 - 6, inputY - inputHeight / 2 - 6, inputWidth + 12, inputHeight + 12, 16);
    }

    // Background
    this.nameInputBg.fillStyle(0x2E4A3E, 1);
    this.nameInputBg.fillRoundedRect(inputX - inputWidth / 2, inputY - inputHeight / 2, inputWidth, inputHeight, 14);

    // Border
    this.nameInputBg.lineStyle(3, isFocused ? 0xFFD700 : 0x4CAF50, 1);
    this.nameInputBg.strokeRoundedRect(inputX - inputWidth / 2, inputY - inputHeight / 2, inputWidth, inputHeight, 14);
  }

  private focusInput() {
    this.isInputFocused = true;
    this.updateInputBackground(true);
    if (this.playerName === '') {
      this.nameInputText.setText('');
    }
    this.startCursorBlink();
  }

  private blurInput() {
    this.isInputFocused = false;
    this.updateInputBackground(false);
    this.nameInputText.setColor(this.playerName ? '#FFFFFF' : '#BBBBBB');
    if (this.playerName === '') {
      this.nameInputText.setText('');
    }
    this.nameInputCursor.setVisible(false);
    if (this.cursorBlinkTimer) {
      this.cursorBlinkTimer.remove();
      this.cursorBlinkTimer = null;
    }
  }

  private startCursorBlink() {
    if (!this.isInputFocused) return;

    if (this.cursorBlinkTimer) {
      this.cursorBlinkTimer.remove();
    }

    this.nameInputCursor.setVisible(true);
    this.updateCursorPosition();

    this.cursorBlinkTimer = this.time.addEvent({
      delay: 500,
      callback: () => {
        if (this.nameInputCursor) {
          this.nameInputCursor.setVisible(!this.nameInputCursor.visible);
        }
      },
      loop: true
    });
  }

  private updateCursorPosition() {
    if (!this.nameInputText || !this.nameInputCursor) return;

    const textWidth = this.nameInputText.width;
    const inputX = this.scale.width / 2;
    const cursorX = inputX + textWidth / 2 + 4;
    this.nameInputCursor.setX(cursorX);
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!this.isInputFocused) return;

    // Handle Enter key
    if (event.keyCode === 13) {
      this.startGame();
      return;
    }

    // Handle Backspace
    if (event.keyCode === 8) {
      if (this.playerName.length > 0) {
        this.playerName = this.playerName.slice(0, -1);
        this.updateInputText();
      }
      return;
    }

    // Handle regular character input
    if (event.keyCode >= 32 && event.keyCode <= 126) {
      const char = event.key;
      if (/^[A-Za-z0-9 ]$/.test(char) && this.playerName.length < 12) {
        this.playerName += char.toUpperCase();
        this.updateInputText();
      }
    }
  }

  private updateInputText() {
    if (this.playerName === '') {
      this.nameInputText.setText('');
      this.nameInputText.setColor('#BBBBBB');
    } else {
      this.nameInputText.setText(this.playerName);
      this.nameInputText.setColor(this.isInputFocused ? '#FFD700' : '#FFFFFF');
    }
    this.updateCursorPosition();
  }

  private startGame() {
    const finalName = this.playerName.trim() || 'PLAYER';

    // Save to game state (use window.__gameState if exists)
    if ((window as any).__gameState) {
      (window as any).__gameState.playerName = finalName;
    }

    // Emit player name set event
    EventBus.emit('player-name-set', finalName);

    // Stop this scene and start WorldMapScene
    this.scene.stop('MainMenuScene');
    this.scene.start('WorldMapScene', { playerName: finalName });
  }
}
