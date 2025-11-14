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
  private scoreText?: Phaser.GameObjects.Text;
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
    const centerX = this.game.config.width as number / 2;
    const centerY = this.game.config.height as number / 2;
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
    // 当前字母显示
    this.letterText = this.add.text(
      this.game.config.width as number / 2,
      50,
      '',
      {
        fontSize: '48px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5);

    // 分数显示
    this.scoreText = this.add.text(
      20,
      20,
      '',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff'
      }
    );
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
      this.game.config.width as number / 2,
      this.game.config.height as number / 2,
      this.game.config.width as number,
      this.game.config.height as number,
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
      this.game.config.width as number / 2,
      this.game.config.height as number / 2,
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
    const centerX = this.game.config.width as number / 2;
    const centerY = this.game.config.height as number / 2;
    this.snake = new Snake(this, centerX, centerY);
    
    resetCooldown();
    this.generateNewLetter();
    this.updateGameState();
    this.clearCountdown();
  }

  private updateGameState(): void {
    if (this.scoreText) {
      this.scoreText.setText(`Score: ${this.gameState.score} | Length: ${this.gameState.snakeLength}`);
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
