import * as Phaser from 'phaser';
import { Snake } from './Snake';
import { pushCooldownWord, resetCooldown } from '@/utils/words';

export interface GameState {
  score: number;
  currentLetter: string;
  snakeLength: number;
  gameStatus: 'waiting' | 'playing' | 'gameOver';
  countdownSeconds: number;
}

export class GameScene extends Phaser.Scene {
  private snake?: Snake;
  private currentLetter: string = '';
  private letterText?: Phaser.GameObjects.Text;
  private letterContainer?: Phaser.GameObjects.Container;
  private letterGlass?: Phaser.GameObjects.Graphics;
  private letterGradientImage?: Phaser.GameObjects.Image;
  private readonly gradientKey: string = 'letter-gradient';
  private countdownEvent?: Phaser.Time.TimerEvent;
  private readonly countdownMs: number = 30000;
  private countdownRemainingMs: number = 0;
  private gameState: GameState = {
    score: 0,
    currentLetter: '',
    snakeLength: 2,
    gameStatus: 'waiting',
    countdownSeconds: 0
  };

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    // 设置背景
    this.cameras.main.setBackgroundColor('#1a1a2e');
    
    // 创建蛇
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;
    this.snake = new Snake(this, centerX, centerY);
    
    // 创建UI文本
    this.createUI();
    
    // 生成初始字母
    this.generateNewLetter();
    
    // 重置冷却队列
    resetCooldown();

    // 更新游戏状态
    this.updateGameState();
  }

  update(time: number, delta: number): void {
    if (this.snake && this.gameState.gameStatus === 'playing') {
      this.snake.update(delta);
      if (this.countdownEvent) {
        this.countdownRemainingMs = Math.max(0, this.countdownRemainingMs - delta);
        this.gameState.countdownSeconds = Math.ceil(this.countdownRemainingMs / 1000);
      }
    }
  }

  private createUI(): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    this.letterContainer = this.add.container(cx, cy);
    this.letterGlass = this.add.graphics();
    const s = Phaser.Math.Clamp(Math.min(this.scale.width, this.scale.height) * 0.25, 120, 220);
    this.letterGlass.setPosition(-s / 2, -s / 2);
    this.drawGlass(s, s);
    this.letterText = this.add.text(0, 0, '', {
      fontSize: '64px',
      fontFamily: 'Arial, sans-serif',
      color: 'rgba(25, 207, 107, 1)',
      stroke: '#424242ff',
      strokeThickness: 6
    }).setOrigin(0.5);
    this.letterText.setShadow(0, 6, '#222222ff', 12, true, true);
    this.letterContainer.add([this.letterGlass, this.letterText]);
    this.tweens.add({
      targets: this.letterContainer,
      scale: { from: 1, to: 1.03 },
      duration: 1000,
      yoyo: true,
      repeat: -1
    });
    this.scale.on('resize', this.onResize, this);
  }

  generateNewLetter(nextLetter?: string): void {
    if (nextLetter && nextLetter.length > 0) {
      this.currentLetter = nextLetter.toUpperCase();
    } else {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const randomIndex = Math.floor(Math.random() * letters.length);
      this.currentLetter = letters[randomIndex] || 'A';
    }
    
    if (this.letterText) {
      this.letterText.setText(this.currentLetter);
    }

    this.gameState.currentLetter = this.currentLetter;
    this.resetCountdownIfPlaying();
    this.updateLetterGradient();
  }

  checkWord(word: string): boolean {
    if (!word || word.length === 0) return false;
    
    const firstLetter = word[0]?.toUpperCase();
    return firstLetter === this.currentLetter;
  }

  onCorrectWord(word: string): void {
    this.gameState.score += 10;
    this.snake?.grow();
    this.gameState.snakeLength = this.snake?.getLength() || 2;
    pushCooldownWord(word);
    const lastLetter = word?.[word.length - 1]?.toUpperCase() || this.currentLetter;
    this.generateNewLetter(lastLetter);
    this.updateGameState();
    
    // 添加视觉效果
    this.addVisualEffect(true);
  }

  onWrongWord(): void {
    const canShrink = this.snake?.shrink() || false;
    this.gameState.snakeLength = this.snake?.getLength() || 2;
    
    if (!canShrink || this.gameState.snakeLength <= 0) {
      this.gameOver();
    }
    
    this.updateGameState();
    
    // 添加视觉效果
    this.addVisualEffect(false);
  }

  private addVisualEffect(isCorrect: boolean): void {
    const color = isCorrect ? 0x00ff00 : 0xff0000;
    const alpha = 0.3;
    
    const flash = this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      this.scale.width,
      this.scale.height,
      color,
      alpha
    );
    
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 500,
      onComplete: () => {
        flash.destroy();
      }
    });
  }

  private gameOver(): void {
    this.gameState.gameStatus = 'gameOver';
    this.clearCountdown();
    this.gameState.countdownSeconds = 0;
    
    // 显示游戏结束文本
    const gameOverText = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2,
      'GAME OVER',
      {
        fontSize: '64px',
        fontFamily: 'Arial, sans-serif',
        color: '#ff0000',
        stroke: '#ffffff',
        strokeThickness: 6
      }
    ).setOrigin(0.5);
    
    // 添加闪烁效果
    this.tweens.add({
      targets: gameOverText,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  startGame(): void {
    this.gameState.gameStatus = 'playing';
    if (!this.countdownEvent) {
      this.resetCountdownIfPlaying();
    }
  }

  restartGame(): void {
    this.gameState = {
      score: 0,
      currentLetter: '',
      snakeLength: 2,
      gameStatus: 'waiting',
      countdownSeconds: 0
    };
    
    this.snake?.destroy();
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;
    this.snake = new Snake(this, centerX, centerY);
    
    resetCooldown();
    this.generateNewLetter();
    this.updateGameState();
    this.clearCountdown();
  }

  private updateGameState(): void {
    
  }

  private onResize(): void {
    if (this.letterContainer) {
      this.letterContainer.setPosition(this.scale.width / 2, this.scale.height / 2);
      if (this.letterGlass) {
        const s = Phaser.Math.Clamp(Math.min(this.scale.width, this.scale.height) * 0.25, 120, 220);
        this.letterGlass.setPosition(-s / 2, -s / 2);
        this.drawGlass(s, s);
      }
      this.updateLetterGradient();
    }
  }

  private drawGlass(w: number, h: number): void {
    if (!this.letterGlass) return;
    const g = this.letterGlass;
    g.clear();
    g.fillStyle(0xffffff, 0.18);
    g.fillRoundedRect(0, 0, w, h, 24);
    g.lineStyle(6, 0xffffff, 0.35);
    g.strokeRoundedRect(0, 0, w, h, 24);
    g.fillStyle(0xffffff, 0.12);
    g.fillRect(w * 0.06, h * 0.08, w * 0.55, h * 0.18);
    g.fillStyle(0xffffff, 0.08);
    g.fillRect(w * 0.42, h * 0.66, w * 0.45, h * 0.12);
  }

  private updateLetterGradient(): void {
    if (!this.letterText || !this.letterContainer) return;
    const w = Math.max(16, Math.ceil(this.letterText.width + 24));
    const h = Math.max(16, Math.ceil(this.letterText.height + 24));
    let tex = this.textures.get(this.gradientKey) as Phaser.Textures.CanvasTexture | undefined;
    if (!tex) {
      this.textures.createCanvas(this.gradientKey, w, h);
      tex = this.textures.get(this.gradientKey) as Phaser.Textures.CanvasTexture;
    } else if ((tex as any).width !== w || (tex as any).height !== h) {
      this.textures.remove(this.gradientKey);
      this.textures.createCanvas(this.gradientKey, w, h);
      tex = this.textures.get(this.gradientKey) as Phaser.Textures.CanvasTexture;
    }
    const ctx = (tex as Phaser.Textures.CanvasTexture).getContext();
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#4ecdc4');
    grad.addColorStop(0.5, '#45b7d1');
    grad.addColorStop(1, '#ff6b6b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    (tex as Phaser.Textures.CanvasTexture).refresh();

    if (!this.letterGradientImage) {
      this.letterGradientImage = this.add.image(0, 0, this.gradientKey).setOrigin(0.5);
      this.letterContainer.addAt(this.letterGradientImage, 1);
      const mask = this.letterText.createBitmapMask();
      this.letterGradientImage.setMask(mask);
    } else {
      this.letterGradientImage.setTexture(this.gradientKey);
    }
  }

  getGameState(): GameState {
    return { ...this.gameState };
  }

  private resetCountdownIfPlaying(): void {
    this.clearCountdown();
    if (this.gameState.gameStatus === 'playing') {
      this.countdownRemainingMs = this.countdownMs;
      this.gameState.countdownSeconds = Math.ceil(this.countdownRemainingMs / 1000);
      this.countdownEvent = this.time.delayedCall(this.countdownMs, () => {
        this.onWrongWord();
      });
    }
  }

  private clearCountdown(): void {
    if (this.countdownEvent) {
      this.countdownEvent.remove(false);
      this.countdownEvent = undefined;
    }
  }
}
