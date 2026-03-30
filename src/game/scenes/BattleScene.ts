import Phaser from 'phaser';
import {
  GAME,
  ZONE_COLORS,
  SEMANTIC_COLORS,
} from '../utils/Constants';
import { GameState } from '../Game';
import { GameAudioManager } from '../GameAudioManager';
import { EventBus } from '../EventBus';

export class BattleScene extends Phaser.Scene {
  private opponentSprite!: Phaser.GameObjects.Sprite;
  private opponentHpBar!: Phaser.GameObjects.Graphics;
  private playerHpBar!: Phaser.GameObjects.Graphics;
  private answerBtns: Phaser.GameObjects.Container[] = [];
  private feedbackText!: Phaser.GameObjects.Text;
  private opponentHp = 99;
  private maxOpponentHp = 99;
  private currentQuestion = '';

  constructor() {
    super({ key: 'BattleScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor('#0a0a1a');
    this.opponentHp = GameState.opponent?.hp ?? 99;
    this.maxOpponentHp = this.opponentHp;

    // Initialize audio manager and emit events for music control
    GameAudioManager.initialize(this);
    EventBus.emit('start-battle');
    EventBus.emit('play-battle-music');

    this.createBattleLayout();
    this.createOpponent();
    this.createPlayerHUD();
    this.showQuestion();

    this.cameras.main.fadeIn(GAME.ANIM_SHORT);
  }

  private createBattleLayout() {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const zoneColor = ZONE_COLORS[GameState.player.zone].primary;

    // Zone-tinted background
    this.cameras.main.setBackgroundColor(zoneColor);

    // Ground
    this.add.rectangle(sw / 2, sh * 0.45, sw, sh * 0.5, 0x0a0a15).setDepth(0);
  }

  private createOpponent() {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const opponent = GameState.opponent!;
    const zoneColor = ZONE_COLORS[GameState.player.zone].primary;

    // Sprite
    this.opponentSprite = this.add.sprite(sw / 2, sh * 0.22, 'opponent').setDepth(5);
    this.opponentSprite.setTint(zoneColor);

    // Drop-in animation
    this.opponentSprite.y = -50;
    this.tweens.add({
      targets: this.opponentSprite,
      y: sh * 0.22,
      duration: 400,
      ease: 'Bounce.easeOut',
    });

    // Name
    this.add.text(sw / 2, sh * 0.07, opponent.name.toUpperCase(), {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '11px',
      color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(10);

    // HP bar
    this.opponentHpBar = this.add.graphics().setDepth(10);
    this.drawOpponentHpBar();

    this.add.text(sw - 20, sh * 0.12, 'HP', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#a0a0b0',
    }).setOrigin(1, 0).setDepth(10);
  }

  private createPlayerHUD() {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const hudY = sw < 768 ? sh * 0.62 : sh * 0.65;

    this.add.rectangle(sw / 2, hudY + 16, 200, 12, SEMANTIC_COLORS.panelBg)
      .setStrokeStyle(2, SEMANTIC_COLORS.panelBorder).setDepth(10);

    this.playerHpBar = this.add.graphics().setDepth(10);
    this.drawPlayerHpBar();

    this.add.text(sw / 2, hudY + 30, `${GameState.player.hp}/${GameState.player.maxHp}`, {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#f0f0f0',
    }).setOrigin(0.5).setDepth(10).setName('playerHpText');

    this.add.text(sw / 2, hudY + 44, 'YOUR HP', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '8px', color: '#a0a0b0',
    }).setOrigin(0.5).setDepth(10);

    this.feedbackText = this.add.text(sw / 2, sh * 0.56, '', {
      fontFamily: GAME.FONT_FAMILY, fontSize: '12px',
    }).setOrigin(0.5).setDepth(20).setAlpha(0);
  }

  private showQuestion() {
    const sw = this.scale.width;
    const sh = this.scale.height;
    const questions = GameState.questions;
    const idx = GameState.currentQuestionIndex;

    if (idx >= questions.length) {
      this.endBattle();
      return;
    }

    const q = questions[idx];
    this.currentQuestion = q.q; // Store for copy functionality
    const panelW = Math.min(360, sw - 32);
    const panelH = 120;
    const panelX = sw / 2;
    const panelY = sw < 768 ? sh * 0.38 : sh * 0.40;

    // Parchment-style panel using nine-slice
    this.add.nineslice(panelX, panelY, 'panel', undefined, panelW, panelH, 4, 4, 4, 4).setDepth(15);

    // Question text
    this.add.text(sw / 2, panelY - panelH / 2 + 16, `[Q${idx + 1}] ${q.q}`, {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '9px',
      color: '#f0f0f0',
      wordWrap: { width: panelW - 32 },
      align: 'center',
    }).setOrigin(0.5, 0).setDepth(16);

    // Copy button (top-right corner of panel)
    const copyBtnX = panelX + panelW / 2 - 20;
    const copyBtnY = panelY - panelH / 2 + 14;

    // Copy icon (two overlapping rectangles)
    const copyIcon = this.add.graphics().setDepth(17);
    copyIcon.lineStyle(1.5, 0xf0c040, 1);
    // Back rectangle (offset)
    copyIcon.strokeRect(2, 2, 10, 10);
    // Front rectangle
    copyIcon.fillStyle(0x1a1a2e, 1);
    copyIcon.fillRect(0, 0, 10, 10);
    copyIcon.lineStyle(1.5, 0xf0c040, 1);
    copyIcon.strokeRect(0, 0, 10, 10);

    // Copy button hit area
    const copyBtn = this.add.rectangle(copyBtnX, copyBtnY, 20, 20, 0xffffff, 0)
      .setDepth(18)
      .setInteractive({ useHandCursor: true });

    copyBtn.on('pointerover', () => {
      copyIcon.clear();
      copyIcon.lineStyle(2, 0xffd700, 1);
      copyIcon.strokeRect(2, 2, 10, 10);
      copyIcon.fillStyle(0x2a2a4e, 1);
      copyIcon.fillRect(0, 0, 10, 10);
      copyIcon.lineStyle(2, 0xffd700, 1);
      copyIcon.strokeRect(0, 0, 10, 10);
    });

    copyBtn.on('pointerout', () => {
      copyIcon.clear();
      copyIcon.lineStyle(1.5, 0xf0c040, 1);
      copyIcon.strokeRect(2, 2, 10, 10);
      copyIcon.fillStyle(0x1a1a2e, 1);
      copyIcon.fillRect(0, 0, 10, 10);
      copyIcon.lineStyle(1.5, 0xf0c040, 1);
      copyIcon.strokeRect(0, 0, 10, 10);
    });

    copyBtn.on('pointerdown', () => {
      this.copyQuestionToClipboard(q.q);
      this.showCopyFeedback(copyBtnX, copyBtnY);
    });

    // Answer buttons
    this.createAnswerButtons(q.options, panelY + 20);
  }

  private copyQuestionToClipboard(text: string) {
    // Use the Clipboard API to copy text
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(err => {
        console.warn('[BattleScene] Failed to copy to clipboard:', err);
        // Fallback for older browsers
        this.fallbackCopyToClipboard(text);
      });
    } else {
      this.fallbackCopyToClipboard(text);
    }
  }

  private fallbackCopyToClipboard(text: string) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      console.warn('[BattleScene] Fallback copy failed:', err);
    }
    document.body.removeChild(textArea);
  }

  private showCopyFeedback(x: number, y: number) {
    // Show "Copied!" feedback near the button
    const feedback = this.add.text(x, y - 15, 'COPIED!', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '8px',
      color: '#4CAF50',
    }).setOrigin(0.5).setDepth(50);

    this.tweens.add({
      targets: feedback,
      y: y - 30,
      alpha: 0,
      duration: 800,
      ease: 'Cubic.easeOut',
      onComplete: () => feedback.destroy(),
    });
  }

  private createAnswerButtons(options: [string, string, string, string], baseY: number) {
    const sw = this.scale.width;
    const btnW = Math.min(320, sw - 48);
    const btnH = 40;
    const gap = 8;

    this.answerBtns = [];

    options.forEach((option, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = sw / 2 + (col - 0.5) * (btnW + gap);
      const y = baseY + row * (btnH + gap);

      const btn = this.add.container(x, y).setDepth(20);

      const bg = this.add.rectangle(0, 0, btnW, btnH, SEMANTIC_COLORS.panelBg)
        .setStrokeStyle(2, SEMANTIC_COLORS.panelBorder);
      btn.add(bg);

      const label = this.add.text(0, 0, `${['A', 'B', 'C', 'D'][i]}. ${option}`, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: '8px',
        color: '#f0f0f0',
        wordWrap: { width: btnW - 24 },
      }).setOrigin(0.5).setDepth(1);
      btn.add(label);

      const hitArea = this.add.rectangle(0, 0, btnW, btnH, 0xffffff, 0).setDepth(2);
      btn.add(hitArea);
      hitArea.setInteractive({ useHandCursor: true });

      hitArea.on('pointerdown', () => this.selectAnswer(i));

      this.answerBtns.push(btn);
    });
  }

  private selectAnswer(index: number) {
    for (const btn of this.answerBtns) {
      (btn.list[2] as Phaser.GameObjects.Rectangle).removeInteractive();
    }

    const q = GameState.questions[GameState.currentQuestionIndex];
    const isCorrect = index === q.correct;

    this.flashAnswer(index, isCorrect, q.correct);

    if (isCorrect) {
      GameState.correctCount++;
      GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + GAME.HP_PER_CORRECT);
      const xpGain = GAME.XP_PER_CORRECT;
      GameState.player.xp += xpGain;
      GameState.player.level = Math.floor(GameState.player.xp / 500) + 1;
      this.showFeedback('CORRECT!', SEMANTIC_COLORS.success);
      this.animateXpFloat(`+${xpGain} XP`);
    } else {
      GameState.player.hp = Math.max(0, GameState.player.hp - GAME.HP_DAMAGE_PER_WRONG);
      this.showFeedback('WRONG!', SEMANTIC_COLORS.error);
      this.screenShake();
    }

    this.drawPlayerHpBar();
    GameState.currentQuestionIndex++;

    this.time.delayedCall(1200, () => {
      if (GameState.player.hp <= 0) {
        this.playerDefeated();
      } else if (GameState.currentQuestionIndex >= GameState.questions.length) {
        this.endBattle();
      } else {
        this.showQuestion();
      }
    });
  }

  private flashAnswer(selected: number, isCorrect: boolean, correct: number) {
    const btn = this.answerBtns[selected];
    const bg = btn.list[0] as Phaser.GameObjects.Rectangle;

    if (isCorrect) {
      bg.setFillStyle(SEMANTIC_COLORS.success);
    } else {
      bg.setFillStyle(SEMANTIC_COLORS.error);
      const correctBtn = this.answerBtns[correct];
      (correctBtn.list[0] as Phaser.GameObjects.Rectangle).setFillStyle(SEMANTIC_COLORS.success);
    }

    if (!isCorrect) {
      for (let i = 0; i < this.answerBtns.length; i++) {
        if (i !== selected && i !== correct) {
          (this.answerBtns[i].list[1] as Phaser.GameObjects.Text).setAlpha(0.4);
        }
      }
    }
  }

  private showFeedback(text: string, color: number) {
    const hex = '#' + color.toString(16).padStart(6, '0');
    this.feedbackText.setText(text).setColor(hex).setAlpha(1);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      duration: 800,
      delay: 400,
    });
  }

  private animateXpFloat(text: string) {
    const float = this.add.text(this.scale.width / 2, this.scale.height * 0.5, text, {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '14px',
      color: '#f0c040',
    }).setOrigin(0.5).setDepth(50);

    this.tweens.add({
      targets: float,
      y: this.scale.height * 0.4,
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.easeOut',
      onComplete: () => float.destroy(),
    });
  }

  private screenShake() {
    this.cameras.main.shake(100, 0.005);
  }

  private drawOpponentHpBar() {
    const sw = this.scale.width;
    const barW = 150;
    const barH = 10;
    const x = sw / 2 - barW / 2;
    const y = this.scale.height * 0.14;

    this.opponentHpBar.clear();
    this.opponentHpBar.fillStyle(0x2a2a4e, 1).fillRect(x, y, barW, barH);
    this.opponentHpBar.fillStyle(SEMANTIC_COLORS.error, 1)
      .fillRect(x, y, barW * (this.opponentHp / this.maxOpponentHp), barH);
  }

  private drawPlayerHpBar() {
    const sw = this.scale.width;
    const hudY = sw < 768 ? this.scale.height * 0.62 : this.scale.height * 0.65;
    const x = sw / 2 - 100;
    const y = hudY + 10;
    const barW = 200;
    const barH = 10;

    this.playerHpBar.clear();
    this.playerHpBar.fillStyle(0x2a2a4e, 1).fillRect(x, y, barW, barH);
    this.playerHpBar.fillStyle(SEMANTIC_COLORS.success, 1)
      .fillRect(x, y, barW * (GameState.player.hp / GameState.player.maxHp), barH);

    // Update HP text
    const hpTxt = this.children.getByName('playerHpText') as Phaser.GameObjects.Text;
    if (hpTxt) hpTxt.setText(`${GameState.player.hp}/${GameState.player.maxHp}`);
  }

  private playerDefeated() {
    this.cameras.main.fade(200, 120, 0, 0);

    // Play defeat sound when player retreats
    EventBus.emit('play-defeat-sound');

    const text = this.add.text(this.scale.width / 2, this.scale.height / 2, 'RETREATED...', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '14px',
      color: '#c94a4a',
    }).setOrigin(0.5).setDepth(200).setAlpha(0);

    this.tweens.add({
      targets: text,
      alpha: 1,
      duration: 300,
      onComplete: () => {
        this.time.delayedCall(1500, () => {
          this.cameras.main.fade(300, 0, 0, 0);
          this.time.delayedCall(300, () => {
            GameState.player.hp = GameState.player.maxHp;
            EventBus.emit('stop-battle-music');
            EventBus.emit('battle-ended');
            this.scene.start('WorldMapScene');
          });
        });
      },
    });
  }

  private endBattle() {
    const perfectKill = GameState.correctCount === GameState.questions.length;

    if (perfectKill) {
      this.showPerfectKill();
    } else {
      this.showVictory();
    }

    this.time.delayedCall(2000, () => {
      GameState.player.hp = GameState.player.maxHp;
      this.cameras.main.fade(300, 0, 0, 0);
      this.time.delayedCall(300, () => {
        EventBus.emit('stop-battle-music');
        EventBus.emit('battle-ended');
        this.scene.start('WorldMapScene');
      });
    });
  }

  private showPerfectKill() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    // Gold particles
    for (let i = 0; i < 20; i++) {
      const particle = this.add.rectangle(
        sw / 2 + Phaser.Math.Between(-40, 40),
        sh * 0.25 + Phaser.Math.Between(-20, 20),
        4, 4, SEMANTIC_COLORS.perfect
      ).setDepth(50);

      this.tweens.add({
        targets: particle,
        y: particle.y + Phaser.Math.Between(80, 160),
        alpha: 0,
        duration: Phaser.Math.Between(400, 800),
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy(),
      });
    }

    // PERFECT banner
    const perfectText = this.add.text(sw / 2, sh * 0.45, 'PERFECT!', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '20px',
      color: '#f0c040',
    }).setOrigin(0.5).setDepth(60).setAlpha(0);

    this.tweens.add({
      targets: perfectText,
      alpha: 1,
      scale: { from: 0.5, to: 1 },
      duration: 300,
      yoyo: true,
      hold: 800,
    });
  }

  private showVictory() {
    const sw = this.scale.width;
    const sh = this.scale.height;

    const text = this.add.text(sw / 2, sh / 2, 'VICTORY!', {
      fontFamily: GAME.FONT_FAMILY,
      fontSize: '16px',
      color: '#4a7c59',
    }).setOrigin(0.5).setDepth(50).setAlpha(0);

    this.tweens.add({ targets: text, alpha: 1, duration: 300 });
  }
}
