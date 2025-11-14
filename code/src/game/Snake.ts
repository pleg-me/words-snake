import * as Phaser from 'phaser';

export interface SnakeSegment {
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Graphics;
}

export class Snake {
  private head: SnakeSegment;
  private tail: SnakeSegment;
  private body: SnakeSegment[];
  private direction: { x: number; y: number };
  private nextDirection: { x: number; y: number };
  private moveTimer: number;
  private moveDelay: number;
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private rainbowShift: number;
  private readonly segmentSize: number = 20;
  private readonly RainbowBodyLength: number = 8;
  private readonly colors = {
    head: 0x00ff00,
    bodyDanger: 0xF01617,
    bodyNormal: 0x90ee90,
    tail: 0x228b22
  };

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    
    this.head = { x, y };
    this.tail = { x: x - this.segmentSize, y };
    this.body = [];
    
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.moveTimer = 0;
    this.moveDelay = 200; // 移动延迟（毫秒）
    this.rainbowShift = 0;
    
    this.render();
  }

  update(delta: number): void {
    this.moveTimer += delta;
    this.rainbowShift = (this.rainbowShift + delta * 0.12) % 360;
    
    if (this.moveTimer >= this.moveDelay) {
      this.move();
      this.moveTimer = 0;
      
      // 随机改变方向
      if (Math.random() < 0.1) {
        this.randomizeDirection();
      }
    }
    
    this.render();
  }

  private move(): void {
    // 更新方向
    this.direction = { ...this.nextDirection };
    
    // 保存头的位置
    const oldHead = { ...this.head };
    
    // 移动头
    this.head.x += this.direction.x * this.segmentSize;
    this.head.y += this.direction.y * this.segmentSize;
    
    // 边界检测和回绕
    this.wrapAround();
    
    // 移动身体
    if (this.body.length > 0) {
      const oldBodyEnd = this.body[this.body.length - 1];
      this.tail.x = oldBodyEnd?.x || oldHead.x;
      this.tail.y = oldBodyEnd?.y || oldHead.y;
      
      // 移动身体段
      for (let i = this.body.length - 1; i > 0; i--) {
        const currentSegment = this.body[i];
        const previousSegment = this.body[i - 1];
        if (currentSegment && previousSegment) {
          currentSegment.x = previousSegment.x;
          currentSegment.y = previousSegment.y;
        }
      }
      
      if (this.body[0]) {
        this.body[0].x = oldHead.x;
        this.body[0].y = oldHead.y;
      }
    } else {
      // 没有身体时，尾巴直接跟随头
      this.tail.x = oldHead.x;
      this.tail.y = oldHead.y;
    }
  }

  private wrapAround(): void {
    const width = this.scene.game.config.width as number;
    const height = this.scene.game.config.height as number;
    
    if (this.head.x >= width) this.head.x = 0;
    if (this.head.x < 0) this.head.x = width - this.segmentSize;
    if (this.head.y >= height) this.head.y = 0;
    if (this.head.y < 0) this.head.y = height - this.segmentSize;
  }

  private randomizeDirection(): void {
    const directions = [
      { x: 1, y: 0 },   // 右
      { x: -1, y: 0 },  // 左
      { x: 0, y: 1 },   // 下
      { x: 0, y: -1 }   // 上
    ];
    
    // 避免180度转向
    const validDirections = directions.filter(d => 
      d.x !== -this.direction.x || d.y !== -this.direction.y
    );
    
    if (validDirections.length > 0) {
      const randomDirection = validDirections[
        Math.floor(Math.random() * validDirections.length)
      ];
      if (randomDirection) {
        this.nextDirection = randomDirection;
      }
    }
  }

  grow(): void {
    // 在尾巴位置添加新的身体段
    this.body.push({
      x: this.tail.x,
      y: this.tail.y
    });
  }

  shrink(): boolean {
    if (this.body.length > 0) {
      // 移除最后一个身体段
      this.body.pop();
      return true;
    }
    return false; // 无法进一步缩小
  }

  getLength(): number {
    return this.body.length + 2; // 头 + 尾 + 身体段
  }

  getBodyLength(): number {
    return this.body.length;
  }

  private renderHead(): void {
    const hx = this.head.x - 2;
    const hy = this.head.y - 2;
    const hs = this.segmentSize + 4;
    this.graphics.fillStyle(0x000000, 0.12);
    this.graphics.fillRoundedRect(hx + 2, hy + 2, hs, hs, 8);
    this.graphics.fillGradientStyle(
      this.shadeColor(this.colors.head, 0.2),
      this.colors.head,
      this.colors.head,
      this.shadeColor(this.colors.head, -0.2),
      1
    );
    this.graphics.fillRoundedRect(hx, hy, hs, hs, 8);
    this.graphics.lineStyle(2, this.shadeColor(this.colors.head, -0.3), 1);
    this.graphics.strokeRoundedRect(hx, hy, hs, hs, 8);
    this.graphics.fillStyle(0xffffff, 0.18);
    this.graphics.fillEllipse(hx + hs * 0.35, hy + hs * 0.3, hs * 0.55, hs * 0.35);

    const exOffset = this.segmentSize / 3;
    const eyeR = 3;
    const pupilR = 1;
    const dx = this.direction.x;
    const dy = this.direction.y;
    const biasX = dx * 2;
    const biasY = dy * 2;
    const eye1x = this.head.x + exOffset;
    const eye2x = this.head.x + 2 * exOffset;
    const ey = this.head.y + exOffset;
    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillCircle(eye1x, ey, eyeR);
    this.graphics.fillCircle(eye2x, ey, eyeR);
    this.graphics.lineStyle(1, 0x000000, 0.4);
    this.graphics.strokeCircle(eye1x, ey, eyeR);
    this.graphics.strokeCircle(eye2x, ey, eyeR);
    this.graphics.fillStyle(0x000000, 1);
    this.graphics.fillCircle(eye1x + biasX, ey + biasY, pupilR);
    this.graphics.fillCircle(eye2x + biasX, ey + biasY, pupilR);

    const tongueLen = 6;
    const tongueW = 2;
    this.graphics.fillStyle(0xff4d4d, 1);
    if (dx > 0) {
      this.graphics.fillRect(hx + hs + 2, this.head.y + this.segmentSize / 2 - tongueW / 2, tongueLen, tongueW);
    } else if (dx < 0) {
      this.graphics.fillRect(hx - tongueLen - 2, this.head.y + this.segmentSize / 2 - tongueW / 2, tongueLen, tongueW);
    } else if (dy > 0) {
      this.graphics.fillRect(this.head.x + this.segmentSize / 2 - tongueW / 2, hy + hs + 2, tongueW, tongueLen);
    } else if (dy < 0) {
      this.graphics.fillRect(this.head.x + this.segmentSize / 2 - tongueW / 2, hy - tongueLen - 2, tongueW, tongueLen);
    }
  }

  private renderBody(): void {
    if (this.body.length >= this.RainbowBodyLength) {
      const n = this.body.length || 1;
      this.body.forEach((segment, i) => {
        const hue = ((i / n) * 360 + this.rainbowShift) % 360;
        const color = this.hslToHex(hue, 0.7, 0.5);
        this.graphics.fillStyle(0x000000, 0.12);
        this.graphics.fillRoundedRect(
          segment.x + 2,
          segment.y + 2,
          this.segmentSize,
          this.segmentSize,
          4
        );
        this.graphics.fillStyle(color, 1);
        this.graphics.fillRoundedRect(
          segment.x,
          segment.y,
          this.segmentSize,
          this.segmentSize,
          4
        );
        this.graphics.lineStyle(1, this.shadeColor(color, -0.25), 1);
        this.graphics.strokeRoundedRect(
          segment.x,
          segment.y,
          this.segmentSize,
          this.segmentSize,
          4
        );
      });
      return;
    }

    const bodyColor = this.body.length < 3 ? this.colors.bodyDanger : this.colors.bodyNormal;
    this.body.forEach(segment => {
      this.graphics.fillStyle(0x000000, 0.12);
      this.graphics.fillRoundedRect(
        segment.x + 2,
        segment.y + 2,
        this.segmentSize,
        this.segmentSize,
        4
      );
      this.graphics.fillStyle(bodyColor, 1);
      this.graphics.fillRoundedRect(
        segment.x,
        segment.y,
        this.segmentSize,
        this.segmentSize,
        4
      );
      this.graphics.lineStyle(1, this.shadeColor(bodyColor, -0.25), 1);
      this.graphics.strokeRoundedRect(
        segment.x,
        segment.y,
        this.segmentSize,
        this.segmentSize,
        4
      );
    });
  }

  private renderTail(): void {
    this.graphics.fillRoundedRect(
      this.tail.x + 2,
      this.tail.y + 2,
      this.segmentSize,
      this.segmentSize,
      4
    );
    this.graphics.fillStyle(this.colors.tail, 1);
    this.graphics.fillRoundedRect(
      this.tail.x,
      this.tail.y,
      this.segmentSize,
      this.segmentSize,
      4
    );
    this.graphics.lineStyle(1, this.shadeColor(this.colors.tail, -0.25), 1);
    this.graphics.strokeRoundedRect(
      this.tail.x,
      this.tail.y,
      this.segmentSize,
      this.segmentSize,
      4
    );
  }

  private render(): void {
    this.graphics.clear();
    this.graphics.fillStyle(0x000000, 0.12);

    this.renderTail();

    this.renderBody();

    this.renderHead();
  }

  private shadeColor(color: number, percent: number): number {
    const r = (color >> 16) & 0xff;
    const g = (color >> 8) & 0xff;
    const b = color & 0xff;
    const t = percent < 0 ? 0 : 255;
    const p = Math.abs(percent);
    const nr = Math.round((t - r) * p) + r;
    const ng = Math.round((t - g) * p) + g;
    const nb = Math.round((t - b) * p) + b;
    return (nr << 16) | (ng << 8) | nb;
  }

  private hslToHex(h: number, s: number, l: number): number {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    const nr = Math.round((r + m) * 255);
    const ng = Math.round((g + m) * 255);
    const nb = Math.round((b + m) * 255);
    return (nr << 16) | (ng << 8) | nb;
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
